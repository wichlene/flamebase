import { NextRequest, NextResponse } from 'next/server'
import { withX402 } from '@x402/next'
import {
  getX402Server,
  builderCodeExtension,
  X402_PAY_TO,
  X402_NETWORK,
  x402SyncOnStart,
} from '../../../lib/x402'
import { safeJson } from '../../../lib/safeJson'
import { labelFor } from '../../../lib/protocolLabels'

const BS_V2 = 'https://base.blockscout.com/api/v2'
const BS_COMPAT = 'https://base.blockscout.com/api'

async function bsV2(path: string) {
  try {
    const res = await fetch(`${BS_V2}${path}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 120 },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

// First few transactions in ascending order — used to find the funding
// source (who sent the wallet its first ETH) rather than just a timestamp.
async function earliestTxs(address: string, count = 5): Promise<any[]> {
  try {
    const qs = new URLSearchParams({
      module: 'account', action: 'txlist', address,
      startblock: '0', endblock: '99999999', page: '1', offset: String(count), sort: 'asc',
    }).toString()
    const res = await fetch(`${BS_COMPAT}?${qs}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return []
    const d = await safeJson<any>(res)
    return Array.isArray(d?.result) ? d.result : []
  } catch {
    return []
  }
}

// Walks outgoing transactions to tally which contracts the wallet has used,
// labeling the ones we recognize and counting the rest as "unlabeled".
async function protocolActivity(address: string, maxPages = 10) {
  const lc = address.toLowerCase()
  const counts = new Map<string, number>()
  let next = ''
  for (let i = 0; i < maxPages; i++) {
    let d = await bsV2(`/addresses/${address}/transactions${next}`)
    if (d === null) d = await bsV2(`/addresses/${address}/transactions${next}`)
    const items: any[] = Array.isArray(d?.items) ? d.items : []
    if (items.length === 0) break
    for (const tx of items) {
      const from = tx.from?.hash?.toLowerCase()
      const to = tx.to?.hash?.toLowerCase()
      if (from === lc && to && tx.to?.is_contract) counts.set(to, (counts.get(to) || 0) + 1)
    }
    const np = d?.next_page_params
    if (!np) break
    next = `?${new URLSearchParams(np as Record<string, string>).toString()}`
  }

  const labeled: { name: string; category: string; address: string; txCount: number }[] = []
  let unlabeledContracts = 0
  let unlabeledTxCount = 0
  for (const [addr, txCount] of counts) {
    const label = labelFor(addr)
    if (label) labeled.push({ ...label, address: addr, txCount })
    else { unlabeledContracts++; unlabeledTxCount += txCount }
  }
  labeled.sort((a, b) => b.txCount - a.txCount)
  return { labeled, unlabeledContracts, unlabeledTxCount }
}

async function currentHoldings(address: string) {
  const [tokenData, nftData] = await Promise.all([
    bsV2(`/addresses/${address}/token-balances`),
    bsV2(`/addresses/${address}/nft/collections?type=ERC-721,ERC-1155`),
  ])

  const tokens: { symbol: string; name: string; balance: string; usd: number | null }[] = []
  if (Array.isArray(tokenData)) {
    for (const row of tokenData) {
      const decimals = parseInt(row?.token?.decimals ?? '18', 10) || 18
      const raw = row?.value
      if (!raw || raw === '0') continue
      let bal = 0
      try { bal = Number(BigInt(raw)) / 10 ** decimals } catch { continue }
      if (bal <= 0) continue
      const usdPrice = row?.token?.exchange_rate ? parseFloat(row.token.exchange_rate) : null
      tokens.push({
        symbol: row?.token?.symbol || '?',
        name: row?.token?.name || 'Unknown token',
        balance: bal < 0.0001 ? bal.toExponential(2) : bal.toFixed(4),
        usd: usdPrice ? Math.round(bal * usdPrice * 100) / 100 : null,
      })
    }
    tokens.sort((a, b) => (b.usd ?? 0) - (a.usd ?? 0))
  }

  let nftCount = 0, nftCollections = 0
  const nftList: { name: string; symbol: string; count: number }[] = []
  if (Array.isArray(nftData?.items)) {
    nftCollections = nftData.items.length
    for (const col of nftData.items) {
      const n = parseInt(col.amount ?? col.value ?? '1', 10)
      nftCount += isNaN(n) ? 1 : n
      nftList.push({ name: col.token?.name || 'Unknown NFT', symbol: col.token?.symbol || '', count: isNaN(n) ? 1 : n })
    }
  }

  return { tokens: tokens.slice(0, 25), nftCount, nftCollections, nftList: nftList.slice(0, 25) }
}

async function fundingSource(address: string) {
  const txs = await earliestTxs(address, 5)
  const lc = address.toLowerCase()
  // First tx where this address is the RECEIVER — that counterparty funded it.
  const incoming = txs.find(tx => tx.to?.toLowerCase() === lc)
  if (!incoming) return null
  const from = incoming.from as string
  const info = await bsV2(`/addresses/${from}`)
  return {
    address: from,
    isContract: Boolean(info?.is_contract),
    label: labelFor(from)?.name || null,
  }
}

// A quality score built from THIS report's own real data (protocols
// actually used, what the wallet actually holds, where its funds actually
// came from) — distinct from the free score card's score, which is based
// on raw tx/age counters alone.
function qualityScore(
  activity: { labeled: { category: string }[]; unlabeledContracts: number },
  holdings: { tokens: { usd: number | null }[]; nftCount: number },
  funding: { isContract: boolean; label: string | null } | null,
): { score: number; tier: string } {
  let score = 0

  // Protocol usage (0-40): more recognized, more varied protocols = higher.
  const categories = new Set(activity.labeled.map(p => p.category))
  score += Math.min(activity.labeled.length * 6, 24)
  score += Math.min(categories.size * 4, 16)
  if (activity.labeled.length === 0 && activity.unlabeledContracts > 0) score += 4 // still used *some* contracts

  // Holdings (0-30): real, valued token holdings and NFTs beat an empty wallet.
  const valuedTokens = holdings.tokens.filter(t => (t.usd ?? 0) > 0).length
  score += Math.min(valuedTokens * 5, 20)
  if (holdings.nftCount > 0) score += 10

  // Funding legitimacy (0-30): funded by a labeled protocol or any contract
  // (bridge/exchange withdrawal) reads as a normal, real account; funded by
  // a plain wallet is still fine but scores a bit lower; no funding tx found
  // at all (brand-new, no real history) scores lowest.
  if (funding?.label) score += 30
  else if (funding?.isContract) score += 22
  else if (funding) score += 14

  score = Math.min(Math.round(score), 100)
  const tier = score >= 80 ? 'S' : score >= 60 ? 'A' : score >= 40 ? 'B' : score >= 20 ? 'C' : 'D'
  return { score, tier }
}

async function handler(request: NextRequest): Promise<NextResponse> {
  try {
    const { address } = await request.json()
    if (!address || !/^0x[0-9a-fA-F]{40}$/.test(address)) {
      return NextResponse.json({ error: 'Invalid address' }, { status: 400 })
    }

    const [activity, holdings, funding] = await Promise.all([
      protocolActivity(address),
      currentHoldings(address),
      fundingSource(address),
    ])

    const quality = qualityScore(activity, holdings, funding)

    return NextResponse.json({
      address,
      protocolsUsed: activity.labeled,
      unlabeledContracts: activity.unlabeledContracts,
      unlabeledTxCount: activity.unlabeledTxCount,
      holdings,
      fundingSource: funding,
      qualityScore: quality.score,
      qualityTier: quality.tier,
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Request failed' }, { status: 500 })
  }
}

// $0.50 x402-gated deep wallet report — protocol usage, current holdings,
// and funding source. Separate from the free /api/wallet-check score card
// (which stays free and doesn't need payment infra for its simpler output).
export const POST = withX402(
  handler,
  {
    accepts: {
      scheme: 'exact',
      payTo: X402_PAY_TO,
      price: '$0.50',
      network: X402_NETWORK,
    },
    description: 'FlameBase Wallet Intelligence Report — protocols used, current holdings, funding source',
    mimeType: 'application/json',
    extensions: builderCodeExtension(),
  },
  getX402Server(),
  undefined,
  undefined,
  x402SyncOnStart,
)
