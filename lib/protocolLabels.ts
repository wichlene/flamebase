// Curated address → protocol-name dictionary for the Wallet Intelligence
// report. The chain only stores addresses, never names — without this list
// a report can only say "sent to 0x1234…", not "used Aerodrome". Addresses
// here are verified against each protocol's own docs/security page or
// FlameBase's own deployment records; anything not listed here is shown as
// a plain, linkable address instead of a guess. Grow this list over time
// rather than inventing unverified entries.
export const PROTOCOL_LABELS: Record<string, { name: string; category: string }> = {
  '0x4200000000000000000000000000000000000006': { name: 'WETH (Base)', category: 'Token' },
  '0x2626664c2603336e57b271c5c0b26f421741e481': { name: 'Uniswap V3 Router', category: 'DEX' },
  '0x3d4e44eb1374240ce5f1b871ab261cd16335b76a': { name: 'Uniswap V3 Quoter', category: 'DEX' },
  '0xcf77a3ba9a5ca399b7c97c74d54e5b1beb874e43': { name: 'Aerodrome Router', category: 'DEX' },
  '0xfbb21d0380bee3312b33c4353c8936a0f13ef26c': { name: 'Moonwell Comptroller', category: 'Lending' },
  '0xca11bde05977b3631167028862be2a173976ca11': { name: 'Multicall3', category: 'Infra' },
  '0xb20f000000000000000000000000000000000000': { name: 'Base B20 Factory', category: 'Infra' },
  '0x7bac408402421005917d63a1a269c902b4c9485c': { name: 'FlameBase Social', category: 'FlameBase' },
  '0xe73f594e02c6a8643a9ad45ed624d1a44501b0d4': { name: 'FlameBase Tools', category: 'FlameBase' },
  '0xcb528a016fbe8f90c03738dbc7f3eb3ec1ac1f93': { name: 'FlameBase Token Factory', category: 'FlameBase' },
  '0x784f44faf09e19563ebc98c69a5c547f82570217': { name: 'FlameBase NFT Factory', category: 'FlameBase' },
  '0xc6c3f383a77a3a03c30a95ecea7666aca9d29c79': { name: 'FlameBase DAO', category: 'FlameBase' },
}

export function labelFor(address: string): { name: string; category: string } | null {
  return PROTOCOL_LABELS[address.toLowerCase()] || null
}
