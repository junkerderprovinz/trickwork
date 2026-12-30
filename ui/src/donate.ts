// The give routes, the addresses behind the crypto window and the marks the
// About card draws, shared with ArrowLoop (web/src/lib/donate.ts) and the
// KnightLoader extension.
//
// Every network a donor can pick carries its own address, so no chain can be
// offered without a wallet that lives on it.

export const COFFEE_WIDGET = 'https://buymeacoffee.com/widget/page/junkerderprovinz?description=&color=%23FFDD00'
/** The PayPal page, for where the PayPal window cannot open. */
export const PAYPAL_PAGE = 'https://www.paypal.com/donate/?hosted_button_id=76FVV52TKXTUS'

/**
 * The live PayPal app behind the PayPal window. Each plan costs 1 EUR a unit,
 * and a recurring donation subscribes to it with the amount as the quantity.
 */
export const PAYPAL_GIVING = {
  clientId: 'BAAbFqgNYfuCIBT_gwVE64oqj-E-jmxFiLaoR1yMIF9KK-CW16x5Pt2bSjBloqbTF4TvjFYw3ZTLnRP8_U',
  plans: { month: 'P-2ND5083133959702RNK2375A', year: 'P-2FN843952N550243RNK2375A' },
  currency: 'EUR',
}

export const REPO = 'https://github.com/junkerderprovinz/trickwork'
export const POMMELPORTER_REPO = 'https://github.com/junkerderprovinz/pommelporter'
/** The invite to TrickWork's forum on the house Discord server. */
export const DISCORD = 'https://discord.gg/sZCnbuY2CH'

export interface CryptoNetwork {
  id: string
  name: string
  address: string
  /** Something a donor has to know about this address. */
  noteKey?: 'about.cryptoNoTag'
}

export interface CryptoCoin {
  id: string
  symbol: string
  name: string
  networks: CryptoNetwork[]
}

const BTC = 'bc1q078lt57t4n5zq5md3knz3ythum0w78zmjw5eda'
/** One address for every EVM chain: the same key controls it on all of them. */
const EVM = '0xFF6726C5bd76C8FD6b6bE7Ea5CEd4621fde5e841'
const SOL = 'GrTyhSbZVArdaZAr3TqWDrkEGahomLtNZJ41qPLm3dHd'
const SUI = '0xa76677f71d107c9a957c2d1814b68027cbd4ad9dbf28d911a97fad5d2fc3a414'
const XRP = 'rwMK2nXqChT4JYWVypMypnpctDcM9jgWmG'
/** A Lightning address (name@domain): the donor's wallet asks this domain for an invoice. */
const LN = 'junkerderprovinz@cake.cash'

const ETHEREUM = { id: 'ethereum', name: 'Ethereum', address: EVM }
const BASE = { id: 'base', name: 'Base', address: EVM }
const OPTIMISM = { id: 'optimism', name: 'Optimism', address: EVM }
const BSC = { id: 'bsc', name: 'BNB Smart Chain', address: EVM }
const SOLANA = { id: 'solana', name: 'Solana', address: SOL }

export const CRYPTO_COINS: CryptoCoin[] = [
  {
    id: 'btc',
    symbol: 'BTC',
    name: 'Bitcoin',
    networks: [
      { id: 'bitcoin', name: 'Bitcoin', address: BTC },
      { id: 'lightning', name: 'Lightning', address: LN },
    ],
  },
  // Native ETH only. ETH on BNB Smart Chain is a bridged token.
  { id: 'eth', symbol: 'ETH', name: 'Ethereum', networks: [ETHEREUM, BASE, OPTIMISM] },
  { id: 'usdt', symbol: 'USDT', name: 'Tether', networks: [ETHEREUM, BSC, SOLANA] },
  { id: 'usdc', symbol: 'USDC', name: 'USD Coin', networks: [ETHEREUM, BASE, SOLANA] },
  { id: 'bnb', symbol: 'BNB', name: 'BNB', networks: [BSC] },
  { id: 'sol', symbol: 'SOL', name: 'Solana', networks: [SOLANA] },
  { id: 'sui', symbol: 'SUI', name: 'Sui', networks: [{ id: 'sui', name: 'Sui', address: SUI }] },
  {
    id: 'xrp',
    symbol: 'XRP',
    name: 'XRP',
    // Exchanges often require a destination tag; this self-custody account does
    // not, and the window says so beside it.
    networks: [{ id: 'xrpl', name: 'XRP Ledger', address: XRP, noteKey: 'about.cryptoNoTag' }],
  },
]

/** Each coin's own colour and the ink that holds on it, which its tile lights
 *  up in under the pointer: white wherever white reaches 2:1 ("Brand tiles"). */
export const COIN_TILES: Record<string, { color: string; ink: string }> = {
  btc: { color: '#f7931a', ink: '#ffffff' },
  eth: { color: '#627eea', ink: '#ffffff' },
  usdt: { color: '#26a17b', ink: '#ffffff' },
  usdc: { color: '#2775ca', ink: '#ffffff' },
  bnb: { color: '#f0b90b', ink: '#161616' },
  sol: { color: '#9945ff', ink: '#ffffff' },
  sui: { color: '#4da2ff', ink: '#ffffff' },
  xrp: { color: '#23292f', ink: '#ffffff' },
}

interface Mark {
  box: string
  d: string
}

// Simple Icons, CC0 1.0.
const BTC_MARK: Mark = {
  box: '0 0 24 24',
  d: 'M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.362 9.105 1.962 2.67 8.475-1.243 14.9.358c6.43 1.605 10.342 8.115 8.738 14.548v-.002zm-6.35-4.613c.24-1.59-.974-2.45-2.64-3.03l.54-2.153-1.315-.33-.525 2.107c-.345-.087-.705-.167-1.064-.25l.526-2.127-1.32-.33-.54 2.165c-.285-.067-.565-.132-.84-.2l-1.815-.45-.35 1.407s.975.225.955.236c.535.136.63.486.615.766l-1.477 5.92c-.075.166-.24.406-.614.314.015.02-.96-.24-.96-.24l-.66 1.51 1.71.426.93.242-.54 2.19 1.32.327.54-2.17c.36.1.705.19 1.05.273l-.51 2.154 1.32.33.545-2.19c2.24.427 3.93.257 4.64-1.774.57-1.637-.03-2.58-1.217-3.196.854-.193 1.5-.76 1.68-1.93h.01zm-3.01 4.22c-.404 1.64-3.157.75-4.05.53l.72-2.9c.896.23 3.757.67 3.33 2.37zm.41-4.24c-.37 1.49-2.662.735-3.405.55l.654-2.64c.744.18 3.137.524 2.75 2.084v.006z',
}

/** Bitcoin's letterform with the disc cut away, for the button that opens the
 *  window: at 14px the disc would read as an orange dot rather than a letter. */
const BTC_LETTER: Mark = {
  box: '3.961 4.178 15.2 15.2',
  d: BTC_MARK.d.slice(BTC_MARK.d.indexOf('m-6.35-4.613')).replace('m-6.35-4.613', 'M17.288 10.291'),
}

// PayPal and Discord from Simple Icons, CC0 1.0, on a 24-unit grid;
// GitHub's Octicon "mark-github", which GitHub publishes for this use.
const PAYPAL: Mark = {
  box: '0 0 24 24',
  d: 'M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86' +
  'm6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949' +
  'a5.24 5.24 0 0 1 2.848 4.686M9.653 5.546h6.408c.907 0 1.942.222 2.363.541-.195 2.741-2.655 5.483-6.441 5.483H8.714Z',
}
const GITHUB: Mark = {
  box: '0 0 16 16',
  d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49' +
  '-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82' +
  '.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15' +
  '-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27' +
  '1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95' +
  '.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z',
}
const DISCORD_MARK: Mark = {
  box: '0 0 24 24',
  d: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.' +
  '0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.79' +
  '33 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.' +
  '8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
}
export function markSvg(mark: Mark): string {
  return `<svg viewBox="${mark.box}" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="${mark.d}"/></svg>`
}

export const GLYPHS = {
  paypal: markSvg(PAYPAL),
  bitcoin: markSvg(BTC_LETTER),
  github: markSvg(GITHUB),
  discord: markSvg(DISCORD_MARK),
}
