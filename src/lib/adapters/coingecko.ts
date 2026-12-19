export interface NightMarketQuote {
  priceUsd: number;
  change24h: number;
  volume24h: number;
  adaPriceUsd: number;
  isLive: boolean;
  fetchedAt: number;
}

const FALLBACK_QUOTE: NightMarketQuote = {
  priceUsd: 0.0842,
  change24h: 6.84,
  volume24h: 18_420_000,
  adaPriceUsd: 0.78,
  isLive: false,
  fetchedAt: 0,
};

const CACHE_TTL_MS = 60_000;
let cachedQuote: NightMarketQuote | null = null;

export async function fetchNightMarketQuote(): Promise<NightMarketQuote> {
  const now = Date.now();
  if (cachedQuote && now - cachedQuote.fetchedAt < CACHE_TTL_MS) {
    return cachedQuote;
  }

  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=midnight-3,cardano&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true',
      {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(4000),
        cache: 'no-store',
      }
    );

    if (!res.ok) {
      throw new Error(`CoinGecko HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      'midnight-3'?: {
        usd?: number;
        usd_24h_change?: number;
        usd_24h_vol?: number;
      };
      cardano?: {
        usd?: number;
      };
    };

    const night = data['midnight-3'];
    const ada = data.cardano;
    if (night && typeof night.usd === 'number' && night.usd > 0) {
      cachedQuote = {
        priceUsd: night.usd,
        change24h: typeof night.usd_24h_change === 'number' ? night.usd_24h_change : 0,
        volume24h: typeof night.usd_24h_vol === 'number' ? night.usd_24h_vol : FALLBACK_QUOTE.volume24h,
        adaPriceUsd: typeof ada?.usd === 'number' && ada.usd > 0 ? ada.usd : FALLBACK_QUOTE.adaPriceUsd,
        isLive: true,
        fetchedAt: now,
      };
      return cachedQuote;
    }

    throw new Error('CoinGecko payload missing midnight-3 price');
  } catch {
    if (cachedQuote) {
      return { ...cachedQuote, isLive: false };
    }
    return { ...FALLBACK_QUOTE, fetchedAt: now };
  }
}
