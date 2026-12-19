import { MockMidnightDexAdapter, type DexPoolAdapter } from './dexPools';

export { fetchNightMarketQuote } from './coingecko';
export { fetchNetworkPulse } from './midnightIndexer';
export type { DexPoolAdapter } from './dexPools';

/**
 * Swap in a live GraphQL DEX adapter implementing `DexPoolAdapter` here
 * once specific Midnight DEX subgraph endpoints are configured.
 */
export const activeDexAdapter: DexPoolAdapter = new MockMidnightDexAdapter();
