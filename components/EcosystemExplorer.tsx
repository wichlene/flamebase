'use client'

// Read-only, curated showcase of real projects across Base, Farcaster and
// Zora. No prices, no trade links, no on-chain calls — just a directory.
// Entries are picked editorially (not pulled from a live feed) since none
// of these networks expose a single reliable "trending projects" API; this
// keeps the list accurate without pretending it's a live ranking.

type Lang = 'en' | 'tr' | 'ru' | 'es' | 'pt'

type EcoEntry = {
  key: string
  url: string
  tagKey: 'network' | 'defi' | 'identity' | 'protocol' | 'client'
}

const BASE_PROJECTS: EcoEntry[] = [
  { key: 'base', url: 'https://base.org', tagKey: 'network' },
  { key: 'aerodrome', url: 'https://aerodrome.finance', tagKey: 'defi' },
  { key: 'moonwell', url: 'https://moonwell.fi', tagKey: 'defi' },
  { key: 'talentProtocol', url: 'https://talentprotocol.com', tagKey: 'identity' },
  { key: 'basenames', url: 'https://base.org/names', tagKey: 'identity' },
]

const FARCASTER_PROJECTS: EcoEntry[] = [
  { key: 'farcaster', url: 'https://farcaster.xyz', tagKey: 'protocol' },
  { key: 'warpcast', url: 'https://warpcast.com', tagKey: 'client' },
  { key: 'baseApp', url: 'https://base.app', tagKey: 'client' },
]

const ZORA_PROJECTS: EcoEntry[] = [
  { key: 'zora', url: 'https://zora.co', tagKey: 'protocol' },
]

const COPY: Record<Lang, {
  title: string
  subtitle: string
  tags: Record<EcoEntry['tagKey'], string>
  names: Record<string, string>
  descs: Record<string, string>
}> = {
  en: {
    title: '🧭 Ecosystem Explorer',
    subtitle: "A curated, informational directory — not a live feed, not investment advice. Links go to each project's own site.",
    tags: { network: 'Network', defi: 'DeFi', identity: 'Identity', protocol: 'Protocol', client: 'Client' },
    names: { base: 'Base', aerodrome: 'Aerodrome', moonwell: 'Moonwell', talentProtocol: 'Talent Protocol', basenames: 'Basenames', farcaster: 'Farcaster', warpcast: 'Warpcast', baseApp: 'Base App', zora: 'Zora' },
    descs: {
      base: 'The L2 this app runs on — docs, bridge, and ecosystem directory.',
      aerodrome: 'The largest liquidity hub on Base, built on a ve(3,3) model.',
      moonwell: 'Open lending/borrowing markets on Base.',
      talentProtocol: 'Onchain reputation & Builder Score, used on FlameBase profiles.',
      basenames: 'Human-readable .base.eth names for Base addresses.',
      farcaster: 'The open, sufficiently-decentralized social protocol FlameBase integrates with.',
      warpcast: 'The flagship Farcaster client.',
      baseApp: "Coinbase's consumer app with a built-in Farcaster mini-app surface.",
      zora: 'Onchain media/creator-coin protocol — mint and collect posts as tokens.',
    },
  },
  tr: {
    title: '🧭 Ekosistem Kaşifi',
    subtitle: 'Küratörlü, bilgilendirici bir dizin — canlı bir akış ya da yatırım tavsiyesi değildir. Linkler her projenin kendi sitesine gider.',
    tags: { network: 'Ağ', defi: 'DeFi', identity: 'Kimlik', protocol: 'Protokol', client: 'İstemci' },
    names: { base: 'Base', aerodrome: 'Aerodrome', moonwell: 'Moonwell', talentProtocol: 'Talent Protocol', basenames: 'Basenames', farcaster: 'Farcaster', warpcast: 'Warpcast', baseApp: 'Base App', zora: 'Zora' },
    descs: {
      base: 'Bu uygulamanın üzerinde çalıştığı L2 — dokümanlar, köprü ve ekosistem dizini.',
      aerodrome: "Base'teki en büyük likidite merkezi, ve(3,3) modeli üzerine kurulu.",
      moonwell: "Base üzerinde açık borç verme/alma piyasaları.",
      talentProtocol: "Zincir üstü itibar ve Builder Score, FlameBase profillerinde kullanılıyor.",
      basenames: "Base adresleri için okunabilir .base.eth isimleri.",
      farcaster: "FlameBase'in entegre olduğu açık, yeterince merkeziyetsiz sosyal protokol.",
      warpcast: 'Farcaster\'ın amiral gemisi istemcisi.',
      baseApp: "Coinbase'in, içinde Farcaster mini-app yüzeyi barındıran tüketici uygulaması.",
      zora: 'Zincir üstü medya/creator-coin protokolü — postları token olarak mint edip topla.',
    },
  },
  ru: {
    title: '🧭 Исследователь экосистемы',
    subtitle: 'Курируемый информационный каталог — не живая лента и не инвестиционный совет. Ссылки ведут на сайты самих проектов.',
    tags: { network: 'Сеть', defi: 'DeFi', identity: 'Идентичность', protocol: 'Протокол', client: 'Клиент' },
    names: { base: 'Base', aerodrome: 'Aerodrome', moonwell: 'Moonwell', talentProtocol: 'Talent Protocol', basenames: 'Basenames', farcaster: 'Farcaster', warpcast: 'Warpcast', baseApp: 'Base App', zora: 'Zora' },
    descs: {
      base: 'L2-сеть, на которой работает это приложение — документация, мост и каталог экосистемы.',
      aerodrome: 'Крупнейший центр ликвидности на Base, построенный на модели ve(3,3).',
      moonwell: 'Открытые рынки кредитования/заимствования на Base.',
      talentProtocol: 'Ончейн-репутация и Builder Score, используется в профилях FlameBase.',
      basenames: 'Человекочитаемые имена .base.eth для адресов Base.',
      farcaster: 'Открытый, достаточно децентрализованный социальный протокол, с которым интегрируется FlameBase.',
      warpcast: 'Флагманский клиент Farcaster.',
      baseApp: 'Потребительское приложение Coinbase со встроенным мини-приложением Farcaster.',
      zora: 'Ончейн-протокол медиа/creator-coin — чекань и собирай посты как токены.',
    },
  },
  es: {
    title: '🧭 Explorador del ecosistema',
    subtitle: 'Un directorio informativo y curado — no es un feed en vivo ni asesoría de inversión. Los enlaces llevan al sitio de cada proyecto.',
    tags: { network: 'Red', defi: 'DeFi', identity: 'Identidad', protocol: 'Protocolo', client: 'Cliente' },
    names: { base: 'Base', aerodrome: 'Aerodrome', moonwell: 'Moonwell', talentProtocol: 'Talent Protocol', basenames: 'Basenames', farcaster: 'Farcaster', warpcast: 'Warpcast', baseApp: 'Base App', zora: 'Zora' },
    descs: {
      base: 'La L2 sobre la que corre esta app — documentación, puente y directorio del ecosistema.',
      aerodrome: 'El mayor centro de liquidez en Base, construido sobre un modelo ve(3,3).',
      moonwell: 'Mercados abiertos de préstamo en Base.',
      talentProtocol: 'Reputación onchain y Builder Score, usado en los perfiles de FlameBase.',
      basenames: 'Nombres legibles .base.eth para direcciones de Base.',
      farcaster: 'El protocolo social abierto y suficientemente descentralizado con el que se integra FlameBase.',
      warpcast: 'El cliente insignia de Farcaster.',
      baseApp: 'La app de consumo de Coinbase con una mini-app de Farcaster integrada.',
      zora: 'Protocolo onchain de medios/creator-coin — acuña y colecciona publicaciones como tokens.',
    },
  },
  pt: {
    title: '🧭 Explorador do ecossistema',
    subtitle: 'Um diretório informativo e curado — não é um feed ao vivo nem aconselhamento de investimento. Os links levam ao site de cada projeto.',
    tags: { network: 'Rede', defi: 'DeFi', identity: 'Identidade', protocol: 'Protocolo', client: 'Cliente' },
    names: { base: 'Base', aerodrome: 'Aerodrome', moonwell: 'Moonwell', talentProtocol: 'Talent Protocol', basenames: 'Basenames', farcaster: 'Farcaster', warpcast: 'Warpcast', baseApp: 'Base App', zora: 'Zora' },
    descs: {
      base: 'A L2 em que este app roda — documentação, ponte e diretório do ecossistema.',
      aerodrome: 'O maior hub de liquidez na Base, construído sobre um modelo ve(3,3).',
      moonwell: 'Mercados abertos de empréstimo na Base.',
      talentProtocol: 'Reputação onchain e Builder Score, usado nos perfis do FlameBase.',
      basenames: 'Nomes legíveis .base.eth para endereços Base.',
      farcaster: 'O protocolo social aberto e suficientemente descentralizado com o qual o FlameBase se integra.',
      warpcast: 'O cliente principal do Farcaster.',
      baseApp: 'O app de consumo da Coinbase com uma superfície de mini-app do Farcaster integrada.',
      zora: 'Protocolo onchain de mídia/creator-coin — cunhe e colecione publicações como tokens.',
    },
  },
}

function Section({ title, emoji, items, copy }: { title: string; emoji: string; items: EcoEntry[]; copy: typeof COPY[Lang] }) {
  return (
    <div>
      <h2 className="text-sm font-black text-[#0A0B0D] mb-2 flex items-center gap-1.5">
        <span>{emoji}</span>{title}
      </h2>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {items.map(p => (
          <a
            key={p.key}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block border border-[#E4E7EB] rounded-xl p-3 hover:border-[#0052FF] hover:bg-[#F8FAFF] transition-colors"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-bold text-sm text-[#0A0B0D]">{copy.names[p.key]}</span>
              <span className="text-[9px] font-black uppercase tracking-wide text-[#0052FF] bg-[#E6EEFF] px-1.5 py-0.5 rounded-full flex-shrink-0">{copy.tags[p.tagKey]}</span>
            </div>
            <p className="text-xs text-[#5B6271] leading-snug">{copy.descs[p.key]}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export default function EcosystemExplorer({ lang = 'en' }: { lang?: Lang }) {
  const copy = COPY[lang] || COPY.en
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-xl font-black text-[#0A0B0D]">{copy.title}</h1>
        <p className="text-xs text-[#8A919E] mt-1">{copy.subtitle}</p>
      </div>
      <Section title="Base" emoji="🔵" items={BASE_PROJECTS} copy={copy} />
      <Section title="Farcaster" emoji="🟣" items={FARCASTER_PROJECTS} copy={copy} />
      <Section title="Zora" emoji="⚫" items={ZORA_PROJECTS} copy={copy} />
    </div>
  )
}
