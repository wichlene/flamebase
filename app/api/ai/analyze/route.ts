import { NextResponse } from 'next/server'
import { safeJson } from '../../../../lib/safeJson'
import { checkRateLimit, getClientIp } from '../../../../lib/rateLimit'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Groq deprecated llama-3.3-70b-versatile (2026-06-17); openai/gpt-oss-120b is its replacement.
const MODEL = process.env.GROQ_MODEL || 'openai/gpt-oss-120b'

// Same Redis REST pattern as wallet-check's cache — a token's on-chain
// stats barely move minute to minute, so repeat analyses of the same
// address within the window are free instead of re-billing Groq.
const REDIS_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || ''
const REDIS_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || ''
const useRedis = Boolean(REDIS_URL && REDIS_TOKEN)
const CACHE_TTL_SECONDS = 10 * 60

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function redis(cmd: (string | number)[]): Promise<any> {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
    cache: 'no-store',
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok || (data && data.error)) throw new Error((data && data.error) || `redis ${res.status}`)
  return data.result
}

async function getCached(addr: string): Promise<unknown | null> {
  if (!useRedis) return null
  try {
    const raw = await redis(['GET', `fb:aianalyze:${addr.toLowerCase()}`])
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

async function setCached(addr: string, result: unknown): Promise<void> {
  if (!useRedis) return
  try {
    await redis(['SET', `fb:aianalyze:${addr.toLowerCase()}`, JSON.stringify(result), 'EX', CACHE_TTL_SECONDS])
  } catch { /* cache is an optimization, not a requirement */ }
}

export async function POST(request: Request) {
  if (!process.env.GROQ_API_KEY) {
    return NextResponse.json({ error: 'GROQ_API_KEY not configured' }, { status: 500 })
  }

  try {
    const { address } = await request.json()
    if (!address) return NextResponse.json({ error: 'No address provided' }, { status: 400 })
    const addr = String(address).trim()
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) {
      return NextResponse.json({ error: 'Invalid token address' }, { status: 400 })
    }

    const cached = await getCached(addr)
    if (cached) return NextResponse.json(cached)

    const ip = getClientIp(request)
    const allowed = await checkRateLimit('ai-analyze', ip, 30, 3600)
    if (!allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded, try again later' }, { status: 429 })
    }

    const dexRes = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${encodeURIComponent(addr)}`, {
      headers: { Accept: 'application/json' },
    })
    const dexData = await dexRes.json()

    if (!dexData.pairs || dexData.pairs.length === 0) {
      return NextResponse.json({ error: 'Token not found. Make sure it has a trading pair on a DEX.' }, { status: 404 })
    }

    // Most liquid pair
    const pair = [...dexData.pairs].sort((a: any, b: any) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0))[0]

    const tokenInfo = {
      name: pair.baseToken?.name || 'Unknown',
      symbol: pair.baseToken?.symbol || '?',
      price: pair.priceUsd || '0',
      priceChange1h: pair.priceChange?.h1 ?? null,
      priceChange24h: pair.priceChange?.h24 ?? null,
      volume24h: pair.volume?.h24 || 0,
      liquidity: pair.liquidity?.usd || 0,
      fdv: pair.fdv || 0,
      marketCap: pair.marketCap || 0,
      chain: pair.chainId || 'unknown',
      dex: pair.dexId || 'unknown',
      pairAddress: pair.pairAddress || '',
    }

    const mcFdvRatio = tokenInfo.fdv > 0 ? ((tokenInfo.marketCap / tokenInfo.fdv) * 100).toFixed(1) : 'N/A'
    const liqMcRatio = tokenInfo.marketCap > 0 ? ((tokenInfo.liquidity / tokenInfo.marketCap) * 100).toFixed(1) : 'N/A'

    const prompt = `You are an on-chain data analyst. Explain what this token's public on-chain metrics
indicate, as neutral, educational analysis — not a recommendation to buy, sell, or hold.

TOKEN DATA:
- Name: ${tokenInfo.name} ($${tokenInfo.symbol})
- Chain: ${tokenInfo.chain} | DEX: ${tokenInfo.dex}
- Price: $${Number(tokenInfo.price).toFixed(8)}
- 1h Change: ${tokenInfo.priceChange1h !== null ? tokenInfo.priceChange1h + '%' : 'N/A'}
- 24h Change: ${tokenInfo.priceChange24h !== null ? tokenInfo.priceChange24h + '%' : 'N/A'}
- 24h Volume: $${Number(tokenInfo.volume24h).toLocaleString()}
- Liquidity: $${Number(tokenInfo.liquidity).toLocaleString()}
- Market Cap: $${Number(tokenInfo.marketCap).toLocaleString()}
- FDV (Fully Diluted Valuation): $${Number(tokenInfo.fdv).toLocaleString()}
- MC/FDV Ratio: ${mcFdvRatio}% (how much of total supply is circulating)
- Liquidity/MC Ratio: ${liqMcRatio}%

EXPLAIN these 4 areas factually, without a verdict or sentiment label:
1. 💰 Supply structure: what the MC/FDV ratio implies about locked/unlocked supply
2. 💧 Liquidity depth: what the liquidity figure implies about slippage on a typical trade size
3. 📊 Volume/liquidity ratio: what it implies about organic activity vs. wash-trading patterns
4. 📈 Recent price moves: describe the 1h/24h changes factually, with no implied direction to act on

Do NOT output a bullish/bearish/neutral verdict or any buy/sell/hold suggestion. End with one line:
"This is informational only, not financial advice."

Be concise, use emojis, max 180 words.`

    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 400,
        temperature: 0.7,
      }),
      signal: AbortSignal.timeout(20000),
    })

    const data = await safeJson<any>(response)
    if (!response.ok) {
      return NextResponse.json({ error: data?.error?.message || 'AI error' }, { status: 500 })
    }

    const result = {
      analysis: data.choices?.[0]?.message?.content || '',
      tokenInfo,
    }
    await setCached(addr, result)
    return NextResponse.json(result)
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Request failed' }, { status: 500 })
  }
}
