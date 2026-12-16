'use client'

// Read-only, curated showcase of real projects across Base, Farcaster and
// Zora. No prices, no trade links, no on-chain calls — just a directory.
// Entries are picked editorially (not pulled from a live feed) since none
// of these networks expose a single reliable "trending projects" API; this
// keeps the list accurate without pretending it's a live ranking.

type EcoEntry = {
  name: string
  desc: string
  url: string
  tag: string
}

const BASE_PROJECTS: EcoEntry[] = [
  { name: 'Base', desc: 'The L2 this app runs on — docs, bridge, and ecosystem directory.', url: 'https://base.org', tag: 'Network' },
  { name: 'Aerodrome', desc: 'The largest liquidity hub on Base, built on a ve(3,3) model.', url: 'https://aerodrome.finance', tag: 'DeFi' },
  { name: 'Moonwell', desc: 'Open lending/borrowing markets on Base.', url: 'https://moonwell.fi', tag: 'DeFi' },
  { name: 'Talent Protocol', desc: 'Onchain reputation & Builder Score, used on FlameBase profiles.', url: 'https://talentprotocol.com', tag: 'Identity' },
  { name: 'Basenames', desc: 'Human-readable .base.eth names for Base addresses.', url: 'https://base.org/names', tag: 'Identity' },
]

const FARCASTER_PROJECTS: EcoEntry[] = [
  { name: 'Farcaster', desc: 'The open, sufficiently-decentralized social protocol FlameBase integrates with.', url: 'https://farcaster.xyz', tag: 'Protocol' },
  { name: 'Warpcast', desc: 'The flagship Farcaster client.', url: 'https://warpcast.com', tag: 'Client' },
  { name: 'Base App', desc: "Coinbase's consumer app with a built-in Farcaster mini-app surface.", url: 'https://base.app', tag: 'Client' },
]

const ZORA_PROJECTS: EcoEntry[] = [
  { name: 'Zora', desc: 'Onchain media/creator-coin protocol — mint and collect posts as tokens.', url: 'https://zora.co', tag: 'Protocol' },
]

function Section({ title, emoji, items }: { title: string; emoji: string; items: EcoEntry[] }) {
  return (
    <div>
      <h2 className="text-sm font-black text-[#0A0B0D] mb-2 flex items-center gap-1.5">
        <span>{emoji}</span>{title}
      </h2>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {items.map(p => (
          <a
            key={p.name}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block border border-[#E4E7EB] rounded-xl p-3 hover:border-[#0052FF] hover:bg-[#F8FAFF] transition-colors"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-sm text-[#0A0B0D]">{p.name}</span>
              <span className="text-[9px] font-black uppercase tracking-wide text-[#0052FF] bg-[#E6EEFF] px-1.5 py-0.5 rounded-full flex-shrink-0">{p.tag}</span>
            </div>
            <p className="text-xs text-[#5B6271] leading-snug">{p.desc}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function EcosystemExplorer() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#0A0B0D]">🧭 Ecosystem Explorer</h1>
        <p className="text-xs text-[#8A919E] mt-1">
          A curated, informational directory — not a live feed, not investment advice. Links go to each project&apos;s own site.
        </p>
      </div>
      <Section title="Base" emoji="🔵" items={BASE_PROJECTS} />
      <Section title="Farcaster" emoji="🟣" items={FARCASTER_PROJECTS} />
      <Section title="Zora" emoji="⚫" items={ZORA_PROJECTS} />
    </div>
  )
}
