export type MidnightNetworkId = 'mainnet' | 'preprod' | 'preview';

export type DexProtocol = 'Nightshade' | 'Ascend' | 'GalaxySwap';

export type PoolCategory = 'All' | 'Watchlist' | 'Trending' | 'ZK Native' | 'Stables';

export interface NetworkPulseData {
  networkId: MidnightNetworkId;
  blockHeight: number;
  blockHash: string;
  blockTimestamp: string;
  epoch: number;
  epochProgress: number; // 0..100
  slotsRemaining: number;
  activePools: number;
  tps: number;
  status: 'live' | 'degraded' | 'fallback';
  source: string;
  priceSource: 'CoinGecko Live' | 'Fallback Quote';
  nightPriceUsd: number;
  nightChange24h: number;
  nightVolume24h: number;
  adaPriceUsd: number;
  updatedAt: string;
}

export interface OhlcvPoint {
  time: number; // UNIX timestamp in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type InteractionAction =
  | 'Swap'
  | 'Add Liquidity'
  | 'Remove Liquidity'
  | 'ZK Shield'
  | 'ZK Unshield'
  | 'Contract Call';

export interface ContractInteraction {
  id: string;
  txHash: string;
  timestamp: string;
  action: InteractionAction;
  amountUsd: number | null; // null when shielded amount is private
  tokenSummary: string;
  callerAddress: string;
  isShielded: boolean;
  privacyNote: string;
}

export interface WhaleEvent {
  id: string;
  poolId: string;
  pairLabel: string;
  dex: DexProtocol;
  action: InteractionAction;
  amountUsd: number | null;
  isShielded: boolean;
  timestamp: string;
  summary: string;
}

export interface PoolPair {
  id: string;
  pairLabel: string;
  baseSymbol: string;
  quoteSymbol: string;
  baseName: string;
  dex: DexProtocol;
  poolAddress: string;
  priceUsd: number;
  priceInQuote: number;
  change24h: number;
  volume24h: number;
  netLiquidity: number;
  fdv: number;
  publicContractActions24h: number;
  shieldedRatio: number; // 0..100% of calls using ZK shielded proofs
  buys24h: number;
  sells24h: number;
  poolAge: string;
  feeTier: string;
  sparkline: number[];
  isTrending: boolean;
  isZkNative: boolean;
  isStablePair: boolean;
  isVerified: boolean;
  featuredBadge?: string;
  ohlcvByTimeframe?: Record<'15m' | '1H' | '4H' | '1D' | '7D', OhlcvPoint[]>;
  recentInteractions?: ContractInteraction[];
}

export interface WalletTokenBalance {
  tokenId: string;
  symbol: string;
  name: string;
  amount: number;
  usdValue: number;
  isShielded: boolean;
}

export interface DustCapacity {
  balance: number;
  cap: number;
  generationRatePerHour: number;
}

export interface DiscoveredWallet {
  key: string;
  name: string;
  rdns: string;
  icon?: string;
  apiVersion: string;
}

export type WalletConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'error';

export interface WalletPortfolioState {
  status: WalletConnectionStatus;
  isDemoMode: boolean;
  walletKey: string | null;
  walletName: string | null;
  walletIcon: string | null;
  networkId: MidnightNetworkId;
  shieldedAddress: string | null;
  unshieldedAddress: string | null;
  dustAddress: string | null;
  shieldedBalances: WalletTokenBalance[];
  unshieldedBalances: WalletTokenBalance[];
  dustCapacity: DustCapacity | null;
  error: string | null;
}

export type AlertMetric = 'price_above' | 'price_below' | 'dust_below';

export interface AlertRule {
  id: string;
  symbol: string;
  poolId?: string;
  metric: AlertMetric;
  threshold: number;
  enabled: boolean;
  createdAt: string;
}
