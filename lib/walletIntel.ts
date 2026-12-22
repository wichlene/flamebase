'use client'

import { x402Client, wrapFetchWithPayment } from '@x402/fetch'
import { ExactEvmScheme } from '@x402/evm/exact/client'

type WalletLike = {
  account?: { address: `0x${string}` } | undefined
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  signTypedData: (args: any) => Promise<`0x${string}`>
}

export type WalletIntelResult = {
  address: string
  protocolsUsed: { name: string; category: string; address: string; txCount: number }[]
  unlabeledContracts: number
  unlabeledTxCount: number
  holdings: {
    tokens: { symbol: string; name: string; balance: string; usd: number | null }[]
    nftCount: number
    nftCollections: number
    nftList: { name: string; symbol: string; count: number }[]
  }
  fundingSource: { address: string; isContract: boolean; label: string | null } | null
  qualityScore: number
  qualityTier: string
}

// Mirrors lib/premiumAI.ts's pattern for the $0.50 Wallet Intelligence
// Report — same guarded signer (only ever authorizes a payment to
// FlameBase's own payout wallet, capped at the advertised fee).
const X402_PAY_TO = (process.env.NEXT_PUBLIC_X402_PAY_TO || '0xa77A5D4D37d6F39C20C2441295da9fA60Ab9fD69').toLowerCase()
const MAX_FEE_UNITS = 600000n // $0.60 slack over the advertised $0.50 (USDC, 6 decimals)

export async function fetchWalletIntel(
  walletClient: WalletLike,
  address: string,
): Promise<{ data?: WalletIntelResult; error?: string }> {
  const account = walletClient.account
  if (!account) return { error: 'Wallet not connected' }
  if (account.address.toLowerCase() === X402_PAY_TO) {
    return { error: "this wallet is FlameBase's own payout wallet — it can't pay itself." }
  }

  const signer = {
    address: account.address,
    signTypedData: (msg: {
      domain: Record<string, unknown>
      types: Record<string, unknown>
      primaryType: string
      message: Record<string, unknown>
    }) => {
      const m = msg.message as { to?: unknown; value?: unknown }
      if (typeof m?.to === 'string' && m.to.toLowerCase() !== X402_PAY_TO) {
        throw new Error('Payment blocked: unexpected recipient.')
      }
      if (m?.value !== undefined) {
        let v: bigint
        try { v = BigInt(m.value as string | number | bigint) } catch { throw new Error('Payment blocked: unreadable amount.') }
        if (v > MAX_FEE_UNITS) throw new Error('Payment blocked: amount exceeds the advertised fee.')
      }
      return walletClient.signTypedData({
        account, domain: msg.domain, types: msg.types, primaryType: msg.primaryType, message: msg.message,
      })
    },
  }

  const client = new x402Client()
  client.register('eip155:*', new ExactEvmScheme(signer))
  const fetchWithPay = wrapFetchWithPayment(fetch, client)

  try {
    const res = await fetchWithPay('/api/wallet-intel', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) return { error: (data && data.error) || `Request failed (HTTP ${res.status})` }
    return { data }
  } catch (e: any) {
    return { error: e?.message || 'Payment failed' }
  }
}
