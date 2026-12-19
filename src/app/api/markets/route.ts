import { NextRequest, NextResponse } from 'next/server';
import { activeDexAdapter, fetchNightMarketQuote } from '@/lib/adapters';
import type { MidnightNetworkId } from '@/types/midnight';

const VALID_NETWORKS = new Set<MidnightNetworkId>(['mainnet', 'preprod', 'preview']);

export async function GET(request: NextRequest) {
  const networkParam = request.nextUrl.searchParams.get('network') ?? 'mainnet';
  const poolId = request.nextUrl.searchParams.get('poolId');
  const networkId: MidnightNetworkId = VALID_NETWORKS.has(networkParam as MidnightNetworkId)
    ? (networkParam as MidnightNetworkId)
    : 'mainnet';

  const quote = await fetchNightMarketQuote();

  if (poolId) {
    const pool = await activeDexAdapter.getPoolById(
      poolId,
      networkId,
      quote.priceUsd,
      quote.change24h
    );
    if (!pool) {
      return NextResponse.json({ error: 'Pool not found' }, { status: 404 });
    }
    return NextResponse.json(
      {
        pool,
        nightQuote: quote,
        adapter: activeDexAdapter.name,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  const pools = await activeDexAdapter.listPools(
    networkId,
    quote.priceUsd,
    quote.change24h
  );
  const whaleEvents = activeDexAdapter.listWhaleEvents
    ? await activeDexAdapter.listWhaleEvents(networkId, pools)
    : [];

  return NextResponse.json(
    {
      pools,
      whaleEvents,
      nightQuote: quote,
      adapter: activeDexAdapter.name,
      updatedAt: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}
