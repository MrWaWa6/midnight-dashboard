import type { ConnectedAPI, InitialAPI, TokenType } from '@midnightntwrk/dapp-connector-api';
import type {
  DiscoveredWallet,
  DustCapacity,
  MidnightNetworkId,
  WalletTokenBalance,
} from '@/types/midnight';

interface LegacyInitialAPI {
  name?: string;
  icon?: string;
  apiVersion?: string;
  rdns?: string;
  enable?: () => Promise<Record<string, unknown>>;
}

const KNOWN_TOKEN_META: Record<string, { symbol: string; name: string; decimals: number; priceFactor?: number; fixedUsd?: number }> = {
  night: { symbol: 'NIGHT', name: 'Midnight Native', decimals: 6, priceFactor: 1 },
  '0000000000000000000000000000000000000000000000000000000000000000': {
    symbol: 'NIGHT',
    name: 'Midnight Native',
    decimals: 6,
    priceFactor: 1,
  },
  zkusd: { symbol: 'zkUSD', name: 'Midnight Shielded USD', decimals: 6, fixedUsd: 1 },
  shade: { symbol: 'SHADE', name: 'Nightshade Protocol', decimals: 6, priceFactor: 5.42 },
  usdc: { symbol: 'USDC', name: 'USD Coin (Bridged)', decimals: 6, fixedUsd: 1 },
  wada: { symbol: 'wADA', name: 'Wrapped Cardano ADA', decimals: 6, fixedUsd: 0.78 },
};

export function scanMidnightWallets(): DiscoveredWallet[] {
  if (typeof window === 'undefined' || !window.midnight) {
    return [];
  }

  const wallets: DiscoveredWallet[] = [];
  for (const [key, raw] of Object.entries(window.midnight)) {
    if (!raw || typeof raw !== 'object') continue;
    const candidate = raw as Partial<InitialAPI> & LegacyInitialAPI;
    if (typeof candidate.connect === 'function' || typeof candidate.enable === 'function') {
      wallets.push({
        key,
        name: typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name : key,
        rdns: typeof candidate.rdns === 'string' && candidate.rdns ? candidate.rdns : `network.midnight.${key}`,
        icon: typeof candidate.icon === 'string' ? candidate.icon : undefined,
        apiVersion: typeof candidate.apiVersion === 'string' ? candidate.apiVersion : 'unknown',
      });
    }
  }

  return wallets;
}

function normalizeTokenRecord(
  record: Record<TokenType, bigint> | undefined,
  isShielded: boolean,
  nightPriceUsd: number
): WalletTokenBalance[] {
  if (!record) return [];

  return Object.entries(record).map(([tokenId, rawAmount]) => {
    const normalizedKey = tokenId.toLowerCase();
    const meta = KNOWN_TOKEN_META[normalizedKey];
    const decimals = meta?.decimals ?? 6;
    const amount = Number(rawAmount) / 10 ** decimals;
    const unitPrice = meta?.fixedUsd ?? (meta?.priceFactor ? nightPriceUsd * meta.priceFactor : nightPriceUsd);
    const shortId = tokenId.length > 8 ? `${tokenId.slice(0, 6).toUpperCase()}` : tokenId.toUpperCase();

    return {
      tokenId,
      symbol: meta?.symbol ?? shortId,
      name: meta?.name ?? `Midnight Asset (${shortId})`,
      amount,
      usdValue: Number((amount * unitPrice).toFixed(2)),
      isShielded,
    };
  });
}

export interface ConnectedWalletSnapshot {
  walletName: string;
  walletIcon: string | null;
  shieldedAddress: string | null;
  unshieldedAddress: string | null;
  dustAddress: string | null;
  shieldedBalances: WalletTokenBalance[];
  unshieldedBalances: WalletTokenBalance[];
  dustCapacity: DustCapacity;
}

export async function connectMidnightWallet(
  walletKey: string,
  networkId: MidnightNetworkId,
  nightPriceUsd: number
): Promise<ConnectedWalletSnapshot> {
  if (typeof window === 'undefined' || !window.midnight) {
    throw new Error('window.midnight is unavailable. Install Lace or 1AM Midnight wallet, or enable Demo Mode.');
  }

  const rawWallet = window.midnight[walletKey] as (InitialAPI & LegacyInitialAPI) | undefined;
  if (!rawWallet) {
    throw new Error(`Wallet "${walletKey}" was not found under window.midnight.`);
  }

  const walletName = rawWallet.name || walletKey;
  const walletIcon = rawWallet.icon || null;

  if (typeof rawWallet.connect === 'function') {
    const connected: ConnectedAPI = await rawWallet.connect(networkId);

    if (typeof connected.hintUsage === 'function') {
      try {
        await connected.hintUsage([
          'getShieldedBalances',
          'getUnshieldedBalances',
          'getDustBalance',
          'getShieldedAddresses',
          'getUnshieldedAddress',
          'getDustAddress',
        ]);
      } catch {
        // Optional hint; proceed with granular reads
      }
    }

    const [
      shieldedBalRes,
      unshieldedBalRes,
      dustBalRes,
      shieldedAddrRes,
      unshieldedAddrRes,
      dustAddrRes,
    ] = await Promise.allSettled([
      connected.getShieldedBalances(),
      connected.getUnshieldedBalances(),
      connected.getDustBalance(),
      connected.getShieldedAddresses(),
      connected.getUnshieldedAddress(),
      connected.getDustAddress(),
    ]);

    const shieldedBalances =
      shieldedBalRes.status === 'fulfilled'
        ? normalizeTokenRecord(shieldedBalRes.value, true, nightPriceUsd)
        : [];
    const unshieldedBalances =
      unshieldedBalRes.status === 'fulfilled'
        ? normalizeTokenRecord(unshieldedBalRes.value, false, nightPriceUsd)
        : [];

    const dustRaw =
      dustBalRes.status === 'fulfilled'
        ? dustBalRes.value
        : { balance: BigInt(0), cap: BigInt(1_000_000) };

    const dustCapacity: DustCapacity = {
      balance: Number(dustRaw.balance) / 1_000_000,
      cap: Math.max(1, Number(dustRaw.cap) / 1_000_000),
      generationRatePerHour: 12.4,
    };

    return {
      walletName,
      walletIcon,
      shieldedAddress:
        shieldedAddrRes.status === 'fulfilled' ? shieldedAddrRes.value.shieldedAddress : null,
      unshieldedAddress:
        unshieldedAddrRes.status === 'fulfilled' ? unshieldedAddrRes.value.unshieldedAddress : null,
      dustAddress: dustAddrRes.status === 'fulfilled' ? dustAddrRes.value.dustAddress : null,
      shieldedBalances,
      unshieldedBalances,
      dustCapacity,
    };
  }

  // Fallback for legacy pre-CAIP-372 Midnight wallet extensions using enable()
  if (typeof rawWallet.enable === 'function') {
    const legacyApi = await rawWallet.enable();
    const stateFn = legacyApi.state as (() => Promise<{ address?: string }>) | undefined;
    const legacyState = typeof stateFn === 'function' ? await stateFn() : {};
    return {
      walletName,
      walletIcon,
      shieldedAddress: legacyState.address ?? null,
      unshieldedAddress: legacyState.address ?? null,
      dustAddress: null,
      shieldedBalances: [],
      unshieldedBalances: [],
      dustCapacity: { balance: 0, cap: 100, generationRatePerHour: 0 },
    };
  }

  throw new Error(`${walletName} does not expose a compatible connect() or enable() API.`);
}

export function buildDemoPortfolio(
  networkId: MidnightNetworkId,
  nightPriceUsd: number
): ConnectedWalletSnapshot {
  const netPrefix = networkId === 'mainnet' ? 'mn' : `mn_${networkId}`;
  const shadePrice = nightPriceUsd * 5.42;

  return {
    walletName: 'Demo Lace Wallet',
    walletIcon: null,
    shieldedAddress: `${netPrefix}_shield-addr1qq8x9k4m2p7v5n8c3z6x0a4s7d9f2g5h8j1k3l6p9`,
    unshieldedAddress: `${netPrefix}_addr1qy7m4p9r2t6v8x0z3c5b7n9m1k4j6h8g2f5d7s`,
    dustAddress: `${netPrefix}_dust1qd3v8r6t4y2u9i7o5p3a1s9d7f5g3h1j8k6l4m`,
    shieldedBalances: [
      {
        tokenId: 'night-shielded',
        symbol: 'NIGHT',
        name: 'Midnight Native (Shielded)',
        amount: 18_450,
        usdValue: Number((18_450 * nightPriceUsd).toFixed(2)),
        isShielded: true,
      },
      {
        tokenId: 'zkusd-shielded',
        symbol: 'zkUSD',
        name: 'Midnight Shielded USD',
        amount: 4_820.5,
        usdValue: 4_820.5,
        isShielded: true,
      },
      {
        tokenId: 'shade-shielded',
        symbol: 'SHADE',
        name: 'Nightshade Governance',
        amount: 1_640,
        usdValue: Number((1_640 * shadePrice).toFixed(2)),
        isShielded: true,
      },
    ],
    unshieldedBalances: [
      {
        tokenId: 'night-unshielded',
        symbol: 'NIGHT',
        name: 'Midnight Native (Public)',
        amount: 6_500,
        usdValue: Number((6_500 * nightPriceUsd).toFixed(2)),
        isShielded: false,
      },
      {
        tokenId: 'wada-unshielded',
        symbol: 'wADA',
        name: 'Wrapped Cardano ADA',
        amount: 3_200,
        usdValue: 2_496,
        isShielded: false,
      },
      {
        tokenId: 'usdc-unshielded',
        symbol: 'USDC',
        name: 'USD Coin (Bridged)',
        amount: 1_450,
        usdValue: 1_450,
        isShielded: false,
      },
    ],
    dustCapacity: {
      balance: 842.6,
      cap: 1200,
      generationRatePerHour: 18.5,
    },
  };
}
