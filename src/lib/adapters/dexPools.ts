import type {
  ContractInteraction,
  DexProtocol,
  InteractionAction,
  MidnightNetworkId,
  OhlcvPoint,
  PoolPair,
  WhaleEvent,
} from '@/types/midnight';

export interface DexPoolAdapter {
  readonly id: string;
  readonly name: string;
  listPools(
    networkId: MidnightNetworkId,
    nightPriceUsd: number,
    nightChange24h: number
  ): Promise<PoolPair[]>;
  getPoolById(
    poolId: string,
    networkId: MidnightNetworkId,
    nightPriceUsd: number,
    nightChange24h: number
  ): Promise<PoolPair | null>;
  listWhaleEvents?(
    networkId: MidnightNetworkId,
    pools: PoolPair[]
  ): Promise<WhaleEvent[]>;
}

interface PoolSeed {
  id: string;
  baseSymbol: string;
  quoteSymbol: string;
  baseName: string;
  dex: DexProtocol;
  poolAddress: string;
  priceFactorToNight?: number; // If anchored to NIGHT price
  fixedPriceUsd?: number; // For stable or BTC-pegged pairs
  changeOffset: number;
  volume24h: number;
  netLiquidity: number;
  fdv: number;
  publicContractActions24h: number;
  shieldedRatio: number;
  buys24h: number;
  sells24h: number;
  poolAge: string;
  feeTier: string;
  isTrending: boolean;
  isZkNative: boolean;
  isStablePair: boolean;
}

const POOL_SEEDS: PoolSeed[] = [
  {
    id: 'night-usdc-nightshade',
    baseSymbol: 'NIGHT',
    quoteSymbol: 'USDC',
    baseName: 'Midnight Network',
    dex: 'Nightshade',
    poolAddress: 'mn_contract1nsh9x4q7w2e8r5t6y3u0i9o2p4a7s8d5f6g3h',
    priceFactorToNight: 1,
    changeOffset: 0,
    volume24h: 8_420_000,
    netLiquidity: 14_650_000,
    fdv: 2_020_800_000,
    publicContractActions24h: 4_812,
    shieldedRatio: 64,
    buys24h: 2_910,
    sells24h: 1_902,
    poolAge: '42d',
    feeTier: '0.30%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'dust-night-nightshade',
    baseSymbol: 'DUST',
    quoteSymbol: 'NIGHT',
    baseName: 'Midnight DUST Resource',
    dex: 'Nightshade',
    poolAddress: 'mn_contract1dst7k2m4n9p3q6r8s1t5v7w9x2y4z6a8c0e',
    priceFactorToNight: 0.165,
    changeOffset: 4.35,
    volume24h: 3_190_000,
    netLiquidity: 5_480_000,
    fdv: 312_000_000,
    publicContractActions24h: 6_240,
    shieldedRatio: 78,
    buys24h: 3_880,
    sells24h: 2_360,
    poolAge: '38d',
    feeTier: '0.05%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'night-wada-ascend',
    baseSymbol: 'NIGHT',
    quoteSymbol: 'wADA',
    baseName: 'Midnight Network',
    dex: 'Ascend',
    poolAddress: 'mn_contract1asc4v6b8n2m9k3j5h7g1f4d6s8a0q2w4e6r',
    priceFactorToNight: 1.002,
    changeOffset: -0.22,
    volume24h: 5_140_000,
    netLiquidity: 9_840_000,
    fdv: 2_024_800_000,
    publicContractActions24h: 3_205,
    shieldedRatio: 52,
    buys24h: 1_790,
    sells24h: 1_415,
    poolAge: '40d',
    feeTier: '0.30%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'shade-night-nightshade',
    baseSymbol: 'SHADE',
    quoteSymbol: 'NIGHT',
    baseName: 'Nightshade Protocol',
    dex: 'Nightshade',
    poolAddress: 'mn_contract1shd9z8x7c6v5b4n3m2k1j9h8g7f6d5s4a3q',
    priceFactorToNight: 5.42,
    changeOffset: 11.6,
    volume24h: 2_670_000,
    netLiquidity: 4_120_000,
    fdv: 45_600_000,
    publicContractActions24h: 2_490,
    shieldedRatio: 83,
    buys24h: 1_640,
    sells24h: 850,
    poolAge: '29d',
    feeTier: '0.30%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'asnd-night-ascend',
    baseSymbol: 'ASND',
    quoteSymbol: 'NIGHT',
    baseName: 'Ascend Exchange',
    dex: 'Ascend',
    poolAddress: 'mn_contract1asd2w3e4r5t6y7u8i9o0p1a2s3d4f5g6h7j',
    priceFactorToNight: 3.18,
    changeOffset: -4.9,
    volume24h: 1_490_000,
    netLiquidity: 2_890_000,
    fdv: 26_700_000,
    publicContractActions24h: 1_512,
    shieldedRatio: 47,
    buys24h: 690,
    sells24h: 822,
    poolAge: '33d',
    feeTier: '0.30%',
    isTrending: false,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'glxy-night-galaxyswap',
    baseSymbol: 'GLXY',
    quoteSymbol: 'NIGHT',
    baseName: 'GalaxySwap Governance',
    dex: 'GalaxySwap',
    poolAddress: 'mn_contract1glx5t6y7u8i9o0p1q2w3e4r5t6y7u8i9o0p',
    priceFactorToNight: 2.09,
    changeOffset: 7.45,
    volume24h: 1_830_000,
    netLiquidity: 3_340_000,
    fdv: 35_200_000,
    publicContractActions24h: 1_890,
    shieldedRatio: 61,
    buys24h: 1_195,
    sells24h: 695,
    poolAge: '24d',
    feeTier: '0.25%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'zkusd-usdc-galaxyswap',
    baseSymbol: 'zkUSD',
    quoteSymbol: 'USDC',
    baseName: 'Midnight Shielded USD',
    dex: 'GalaxySwap',
    poolAddress: 'mn_contract1zku8i9o0p1a2s3d4f5g6h7j8k9l0z1x2c3v',
    fixedPriceUsd: 0.9994,
    changeOffset: -6.82,
    volume24h: 4_760_000,
    netLiquidity: 11_920_000,
    fdv: 84_500_000,
    publicContractActions24h: 2_980,
    shieldedRatio: 91,
    buys24h: 1_510,
    sells24h: 1_470,
    poolAge: '36d',
    feeTier: '0.01%',
    isTrending: false,
    isZkNative: true,
    isStablePair: true,
  },
  {
    id: 'zkbtc-night-nightshade',
    baseSymbol: 'zkBTC',
    quoteSymbol: 'NIGHT',
    baseName: 'Wrapped Shielded BTC',
    dex: 'Nightshade',
    poolAddress: 'mn_contract1zkb7n8m9k0j1h2g3f4d5s6a7q8w9e0r1t2y',
    fixedPriceUsd: 94_280,
    changeOffset: -4.1,
    volume24h: 3_680_000,
    netLiquidity: 7_950_000,
    fdv: 188_560_000,
    publicContractActions24h: 1_140,
    shieldedRatio: 86,
    buys24h: 640,
    sells24h: 500,
    poolAge: '19d',
    feeTier: '0.15%',
    isTrending: true,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'priv-usdc-ascend',
    baseSymbol: 'PRIV',
    quoteSymbol: 'USDC',
    baseName: 'Midnight Privacy Index',
    dex: 'Ascend',
    poolAddress: 'mn_contract1prv3e4r5t6y7u8i9o0p1a2s3d4f5g6h7j8k',
    priceFactorToNight: 14.8,
    changeOffset: -8.9,
    volume24h: 790_000,
    netLiquidity: 1_640_000,
    fdv: 18_400_000,
    publicContractActions24h: 814,
    shieldedRatio: 74,
    buys24h: 360,
    sells24h: 454,
    poolAge: '14d',
    feeTier: '0.30%',
    isTrending: false,
    isZkNative: true,
    isStablePair: false,
  },
  {
    id: 'dust-usdc-galaxyswap',
    baseSymbol: 'DUST',
    quoteSymbol: 'USDC',
    baseName: 'Midnight DUST Resource',
    dex: 'GalaxySwap',
    poolAddress: 'mn_contract1duc9v8b7n6m5k4j3h2g1f0d9s8a7q6w5e4r',
    priceFactorToNight: 0.164,
    changeOffset: 3.9,
    volume24h: 2_120_000,
    netLiquidity: 3_760_000,
    fdv: 310_000_000,
    publicContractActions24h: 4_110,
    shieldedRatio: 72,
    buys24h: 2_490,
    sells24h: 1_620,
    poolAge: '31d',
    feeTier: '0.05%',
    isTrending: false,
    isZkNative: true,
    isStablePair: false,
  },
];

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function generateSparkline(currentPrice: number, change24h: number, seedKey: string): number[] {
  const rand = seededRandom(hashString(seedKey));
  const points = 24;
  const startPrice = currentPrice / (1 + change24h / 100);
  const series: number[] = [];

  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const trend = startPrice + (currentPrice - startPrice) * progress;
    const volatility = currentPrice * 0.018 * (rand() - 0.48);
    const val = i === points - 1 ? currentPrice : Math.max(currentPrice * 0.7, trend + volatility);
    series.push(Number(val.toPrecision(6)));
  }

  return series;
}

const TIMEFRAME_SECONDS: Record<'15m' | '1H' | '4H' | '1D' | '7D', number> = {
  '15m': 900,
  '1H': 3600,
  '4H': 14400,
  '1D': 86400,
  '7D': 604800,
};

function generateOhlcv(
  currentPrice: number,
  change24h: number,
  volume24h: number,
  timeframe: '15m' | '1H' | '4H' | '1D' | '7D',
  seedKey: string
): OhlcvPoint[] {
  const stepSec = TIMEFRAME_SECONDS[timeframe];
  const bars = 64;
  const nowSec = Math.floor(Date.now() / 1000);
  const alignedEnd = Math.floor(nowSec / stepSec) * stepSec;
  const rand = seededRandom(hashString(`${seedKey}-${timeframe}`));
  const startPrice = currentPrice / (1 + (change24h * (timeframe === '7D' ? 1.8 : 1)) / 100);

  const candles: OhlcvPoint[] = [];
  let prevClose = startPrice;
  const volBase = Math.max(500, volume24h / 24);

  for (let i = 0; i < bars; i++) {
    const time = alignedEnd - (bars - 1 - i) * stepSec;
    const progress = i / (bars - 1);
    const target = startPrice + (currentPrice - startPrice) * progress;
    const drift = (target - prevClose) * 0.28;
    const swing = currentPrice * (timeframe === '15m' ? 0.008 : 0.016) * (rand() - 0.48);

    const open = prevClose;
    const close = i === bars - 1 ? currentPrice : Math.max(currentPrice * 0.5, open + drift + swing);
    const wickHigh = Math.max(open, close) * (1 + rand() * 0.011);
    const wickLow = Math.min(open, close) * (1 - rand() * 0.011);
    const volume = Number((volBase * (0.45 + rand() * 1.35)).toFixed(2));

    candles.push({
      time,
      open: Number(open.toPrecision(6)),
      high: Number(wickHigh.toPrecision(6)),
      low: Number(wickLow.toPrecision(6)),
      close: Number(close.toPrecision(6)),
      volume,
    });

    prevClose = close;
  }

  return candles;
}

function generateInteractions(pool: PoolSeed, priceUsd: number): ContractInteraction[] {
  const rand = seededRandom(hashString(pool.id + '-txs'));
  const actions: InteractionAction[] = [
    'Swap',
    'ZK Shield',
    'Swap',
    'Add Liquidity',
    'Contract Call',
    'ZK Unshield',
    'Swap',
    'Remove Liquidity',
  ];

  return actions.map((action, idx) => {
    const isShielded =
      action === 'ZK Shield' ||
      action === 'ZK Unshield' ||
      rand() * 100 < pool.shieldedRatio;
    const minutesAgo = idx * 4 + Math.floor(rand() * 4) + 1;
    const hex = Math.floor(rand() * 0xffffffff)
      .toString(16)
      .padStart(8, '0');
    const callerHex = Math.floor(rand() * 0xffffffff)
      .toString(16)
      .padStart(8, '0');
    const amount = Number((420 + rand() * 28_500).toFixed(2));
    const tokenQty = Number((amount / Math.max(priceUsd, 0.0001)).toFixed(1));

    return {
      id: `${pool.id}-tx-${idx}`,
      txHash: `0x${hex}${pool.id.slice(0, 4)}...${callerHex.slice(0, 6)}`,
      timestamp: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
      action,
      amountUsd: isShielded ? null : amount,
      tokenSummary: isShielded
        ? `Private ZK Proof • ${pool.baseSymbol}/${pool.quoteSymbol}`
        : `${tokenQty.toLocaleString()} ${pool.baseSymbol} ↔ ${pool.quoteSymbol}`,
      callerAddress: isShielded
        ? 'ZK-Prover (Shielded Nullifier)'
        : `mn_addr1${callerHex}k9m2p4q7`,
      isShielded,
      privacyNote: isShielded
        ? 'Shielded amounts, sender, & note outputs remain private via Midnight ZK circuit.'
        : 'Public contract state transition verified on Midnight ledger.',
    };
  });
}

const NETWORK_SCALE: Record<MidnightNetworkId, number> = {
  mainnet: 1,
  preprod: 0.24,
  preview: 0.09,
};

export class MockMidnightDexAdapter implements DexPoolAdapter {
  readonly id = 'midnight-mock-dex';
  readonly name = 'Midnight DEX Aggregator (Nightshade / Ascend / GalaxySwap)';

  async listPools(
    networkId: MidnightNetworkId,
    nightPriceUsd: number,
    nightChange24h: number
  ): Promise<PoolPair[]> {
    const scale = NETWORK_SCALE[networkId];

    return POOL_SEEDS.map((seed, idx) => {
      const priceUsd =
        seed.fixedPriceUsd !== undefined
          ? seed.fixedPriceUsd
          : Number((nightPriceUsd * (seed.priceFactorToNight ?? 1)).toPrecision(5));
      const priceInQuote =
        seed.quoteSymbol === 'NIGHT'
          ? Number((priceUsd / Math.max(nightPriceUsd, 0.0001)).toPrecision(5))
          : priceUsd;
      const change24h = Number((nightChange24h + seed.changeOffset).toFixed(2));
      const volume24h = Math.round(seed.volume24h * scale);
      const netLiquidity = Math.round(seed.netLiquidity * scale);

      return {
        id: seed.id,
        pairLabel: `${seed.baseSymbol}/${seed.quoteSymbol}`,
        baseSymbol: seed.baseSymbol,
        quoteSymbol: seed.quoteSymbol,
        baseName: seed.baseName,
        dex: seed.dex,
        poolAddress: seed.poolAddress,
        priceUsd,
        priceInQuote,
        change24h,
        volume24h,
        netLiquidity,
        fdv: Math.round(seed.fdv * (seed.priceFactorToNight ? nightPriceUsd / 0.0842 : 1)),
        publicContractActions24h: Math.max(25, Math.round(seed.publicContractActions24h * scale)),
        shieldedRatio: seed.shieldedRatio,
        buys24h: Math.max(12, Math.round(seed.buys24h * scale)),
        sells24h: Math.max(10, Math.round(seed.sells24h * scale)),
        poolAge: seed.poolAge,
        feeTier: seed.feeTier,
        sparkline: generateSparkline(priceUsd, change24h, `${seed.id}-${networkId}`),
        isTrending: seed.isTrending,
        isZkNative: seed.isZkNative,
        isStablePair: seed.isStablePair,
        isVerified: idx < 7,
        featuredBadge: idx === 0 ? 'Flagship Pool' : idx === 1 ? 'DUST Hub' : undefined,
      };
    });
  }

  async listWhaleEvents(
    _networkId: MidnightNetworkId,
    pools: PoolPair[]
  ): Promise<WhaleEvent[]> {
    const byId = new Map(pools.map((p) => [p.id, p]));
    const templates: Array<{
      poolId: string;
      action: InteractionAction;
      amountUsd: number | null;
      isShielded: boolean;
      minutesAgo: number;
      summary: string;
    }> = [
      {
        poolId: 'night-usdc-nightshade',
        action: 'Swap',
        amountUsd: 48_250,
        isShielded: false,
        minutesAgo: 2,
        summary: 'Large public USDC → NIGHT accumulation executed via Nightshade router',
      },
      {
        poolId: 'dust-night-nightshade',
        action: 'ZK Shield',
        amountUsd: null,
        isShielded: true,
        minutesAgo: 5,
        summary: 'High-capacity ZK shielded DUST allocation verified in Midnight ledger',
      },
      {
        poolId: 'night-wada-ascend',
        action: 'Add Liquidity',
        amountUsd: 92_400,
        isShielded: false,
        minutesAgo: 9,
        summary: 'LP added concentrated NIGHT/wADA depth on Ascend Exchange',
      },
      {
        poolId: 'zkbtc-night-nightshade',
        action: 'ZK Shield',
        amountUsd: null,
        isShielded: true,
        minutesAgo: 14,
        summary: 'Private zkBTC vault swap settled via zero-knowledge nullifier proof',
      },
      {
        poolId: 'glxy-night-galaxyswap',
        action: 'Swap',
        amountUsd: 21_700,
        isShielded: false,
        minutesAgo: 19,
        summary: 'Public GLXY/NIGHT momentum swap on GalaxySwap',
      },
    ];

    return templates
      .map((item, index) => {
        const pool = byId.get(item.poolId);
        if (!pool) return null;
        return {
          id: `whale-${index}-${pool.id}`,
          poolId: pool.id,
          pairLabel: pool.pairLabel,
          dex: pool.dex,
          action: item.action,
          amountUsd: item.amountUsd,
          isShielded: item.isShielded,
          timestamp: new Date(Date.now() - item.minutesAgo * 60_000).toISOString(),
          summary: item.summary,
        } satisfies WhaleEvent;
      })
      .filter((x): x is WhaleEvent => x !== null);
  }

  async getPoolById(
    poolId: string,
    networkId: MidnightNetworkId,
    nightPriceUsd: number,
    nightChange24h: number
  ): Promise<PoolPair | null> {
    const pools = await this.listPools(networkId, nightPriceUsd, nightChange24h);
    const pool = pools.find((p) => p.id === poolId);
    const seed = POOL_SEEDS.find((s) => s.id === poolId);
    if (!pool || !seed) return null;

    return {
      ...pool,
      ohlcvByTimeframe: {
        '15m': generateOhlcv(pool.priceUsd, pool.change24h, pool.volume24h, '15m', pool.id),
        '1H': generateOhlcv(pool.priceUsd, pool.change24h, pool.volume24h, '1H', pool.id),
        '4H': generateOhlcv(pool.priceUsd, pool.change24h, pool.volume24h, '4H', pool.id),
        '1D': generateOhlcv(pool.priceUsd, pool.change24h, pool.volume24h, '1D', pool.id),
        '7D': generateOhlcv(pool.priceUsd, pool.change24h, pool.volume24h, '7D', pool.id),
      },
      recentInteractions: generateInteractions(seed, pool.priceUsd),
    };
  }
}
