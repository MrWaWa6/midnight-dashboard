import { NextRequest, NextResponse } from 'next/server';
import { fetchNetworkPulse } from '@/lib/adapters';
import type { MidnightNetworkId } from '@/types/midnight';

const VALID_NETWORKS = new Set<MidnightNetworkId>(['mainnet', 'preprod', 'preview']);

export async function GET(request: NextRequest) {
  const networkParam = request.nextUrl.searchParams.get('network') ?? 'mainnet';
  const networkId: MidnightNetworkId = VALID_NETWORKS.has(networkParam as MidnightNetworkId)
    ? (networkParam as MidnightNetworkId)
    : 'mainnet';

  const pulse = await fetchNetworkPulse(networkId);
  return NextResponse.json(pulse, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
