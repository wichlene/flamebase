'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import { isAddress } from 'viem'

const WalletChecker = dynamic(() => import('./WalletChecker'), { ssr: false, loading: () => <div className="p-3 text-center text-[#5B6271] text-xs">Loading…</div> })

// Public, read-only wallet lookup: anyone can paste ANY address and see its
// on-chain analysis — no wallet connection, no signature, ever. This is the
// "Wallet Scanner" surface; WalletChecker itself never writes to chain.
export default function WalletScanner() {
  const [input, setInput] = useState('')
  const [target, setTarget] = useState<string | null>(null)
  const [err, setErr] = useState('')

  const submit = () => {
    const addr = input.trim()
    if (!isAddress(addr)) { setErr('Enter a valid 0x… Base address.'); return }
    setErr('')
    setTarget(addr)
  }

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div>
        <h1 className="text-xl font-black text-[#0A0B0D]">🔍 Wallet Scanner</h1>
        <p className="text-xs text-[#8A919E] mt-1">Read-only. Paste any Base address — no wallet connection or signature required.</p>
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="0x…"
          spellCheck={false}
          className="flex-1 min-w-0 border border-[#E4E7EB] rounded-xl px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[#0052FF]"
        />
        <button
          onClick={submit}
          className="bg-[#0052FF] hover:bg-[#1652F0] text-white font-bold px-4 py-2.5 rounded-xl text-sm transition-colors flex-shrink-0"
        >
          Analyze
        </button>
      </div>
      {err && <div className="bg-red-50 border border-red-200 rounded-xl p-2 text-xs text-red-600">❌ {err}</div>}

      {target && (
        <div className="border border-[#E4E7EB] rounded-2xl overflow-hidden">
          <WalletChecker key={target} targetAddress={target} />
        </div>
      )}
    </div>
  )
}
