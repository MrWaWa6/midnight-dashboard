'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Crown, FlaskConical, RefreshCw, Shield, Wallet } from 'lucide-react';
import { AlertsModal } from '@/components/AlertsModal';
import { MarketTable } from '@/components/MarketTable';
import { Navbar } from '@/components/Navbar';
import { NetworkPulseBar } from '@/components/NetworkPulseBar';
import { PairDetailView } from '@/components/PairDetailView';
import { PortfolioPanel } from '@/components/PortfolioPanel';
import { ProModal } from '@/components/ProModal';
import { WalletModal } from '@/components/WalletModal';
import { WhaleFeedPanel } from '@/components/WhaleFeedPanel';
import { useWallet } from '@/context/WalletContext';
import {
  activeDexAdapter,
  fetchNetworkPulse,
  fetchNightMarketQuote,
} from '@/lib/adapters';
import type {
  AlertRule,
  NetworkPulseData,
  PoolPair,
  WhaleEvent,
} from '@/types/midnight';

const WATCHLIST_STORAGE_KEY = 'midnightpulse:watchlist:v1';
const ALERTS_STORAGE_KEY = 'midnightpulse:alerts:v1';

export default function DashboardPage() {
  const { wallet, openModal, enableDemoMode, updateNightPrice } = useWallet();
  const [pulse, setPulse] = useState<NetworkPulseData | null>(null);
  const [pools, setPools] = useState<PoolPair[]>([]);
  const [whaleEvents, setWhaleEvents] = useState<WhaleEvent[]>([]);
  const [adapterName, setAdapterName] = useState<string>('');
  const [loadingPulse, setLoadingPulse] = useState(true);
  const [loadingMarkets, setLoadingMarkets] = useState(true);
  const [selectedPool, setSelectedPool] = useState<PoolPair | null>(null);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(['night-usdc-nightshade']);
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [isAlertsOpen, setIsAlertsOpen] = useState(false);
  const [isProOpen, setIsProOpen] = useState(false);

  // Hydrate persisted watchlist & alerts
  useEffect(() => {
    try {
      const savedWatchlist = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (savedWatchlist) {
        const parsed = JSON.parse(savedWatchlist);
        if (Array.isArray(parsed)) setWatchlistIds(parsed);
      }
      const savedAlerts = localStorage.getItem(ALERTS_STORAGE_KEY);
      if (savedAlerts) {
        const parsed = JSON.parse(savedAlerts);
        if (Array.isArray(parsed)) setAlerts(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleWatchlist = useCallback((poolId: string) => {
    setWatchlistIds((prev) => {
      const next = prev.includes(poolId)
        ? prev.filter((id) => id !== poolId)
        : [...prev, poolId];
      try {
        localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const addAlert = useCallback((rule: Omit<AlertRule, 'id' | 'createdAt'>) => {
    setAlerts((prev) => {
      const next: AlertRule[] = [
        {
          ...rule,
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
      try {
        localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const toggleAlert = useCallback((id: string) => {
    setAlerts((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a));
      try {
        localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const deleteAlert = useCallback((id: string) => {
    setAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      try {
        localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const loadData = useCallback(async () => {
    setLoadingPulse(true);
    setLoadingMarkets(true);

    try {
      const [pulseRes, marketsRes] = await Promise.all([
        fetch(`/api/network-pulse?network=${wallet.networkId}`, { cache: 'no-store' }),
        fetch(`/api/markets?network=${wallet.networkId}`, { cache: 'no-store' }),
      ]);

      if (pulseRes.ok) {
        const pulseJson = (await pulseRes.json()) as NetworkPulseData;
        setPulse(pulseJson);
        updateNightPrice(pulseJson.nightPriceUsd);
      } else {
        const clientPulse = await fetchNetworkPulse(wallet.networkId);
        setPulse(clientPulse);
        updateNightPrice(clientPulse.nightPriceUsd);
      }

      if (marketsRes.ok) {
        const marketsJson = (await marketsRes.json()) as {
          pools: PoolPair[];
          whaleEvents?: WhaleEvent[];
          adapter?: string;
        };
        setPools(marketsJson.pools ?? []);
        setWhaleEvents(marketsJson.whaleEvents ?? []);
        if (marketsJson.adapter) {
          setAdapterName(marketsJson.adapter);
        }
      } else {
        const quote = await fetchNightMarketQuote();
        const clientPools = await activeDexAdapter.listPools(
          wallet.networkId,
          quote.priceUsd,
          quote.change24h
        );
        const clientWhales = activeDexAdapter.listWhaleEvents
          ? await activeDexAdapter.listWhaleEvents(wallet.networkId, clientPools)
          : [];
        setPools(clientPools);
        setWhaleEvents(clientWhales);
        setAdapterName(activeDexAdapter.name);
      }
    } catch {
      try {
        const clientPulse = await fetchNetworkPulse(wallet.networkId);
        const clientPools = await activeDexAdapter.listPools(
          wallet.networkId,
          clientPulse.nightPriceUsd,
          clientPulse.nightChange24h
        );
        const clientWhales = activeDexAdapter.listWhaleEvents
          ? await activeDexAdapter.listWhaleEvents(wallet.networkId, clientPools)
          : [];
        setPulse(clientPulse);
        updateNightPrice(clientPulse.nightPriceUsd);
        setPools(clientPools);
        setWhaleEvents(clientWhales);
        setAdapterName(activeDexAdapter.name);
      } catch {
        // Retain previous state if offline
      }
    } finally {
      setLoadingPulse(false);
      setLoadingMarkets(false);
    }
  }, [wallet.networkId, updateNightPrice]);

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 20_000);
    return () => clearInterval(timer);
  }, [loadData]);

  const dustPercent = wallet.dustCapacity
    ? Math.min(
        100,
        Math.round(
          (wallet.dustCapacity.balance / Math.max(wallet.dustCapacity.cap, 1)) * 100
        )
      )
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#06080f]">
      <NetworkPulseBar pulse={pulse} isLoading={loadingPulse} />
      <Navbar
        alertsCount={alerts.filter((a) => a.enabled).length}
        onOpenAlerts={() => setIsAlertsOpen(true)}
        onOpenPro={() => setIsProOpen(true)}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-5 px-4 py-5 sm:px-6">
        {/* Portfolio or Connect Prompt */}
        {wallet.status === 'connected' ? (
          <PortfolioPanel />
        ) : (
          <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-gradient-to-r from-[#0c101b] via-[#101526] to-[#0c101b] p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/30">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-slate-100 sm:text-base">
                  Midnight Shielded &amp; Public Portfolio Tracker
                </h1>
                <p className="mt-0.5 text-xs text-slate-400">
                  Connect Lace or 1AM via <code className="text-cyan-400">@midnightntwrk/dapp-connector-api</code> to
                  view Shielded, Unshielded, and DUST capacity balances — or preview instantly with Demo Mode.
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={enableDemoMode}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-500/20"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Preview Demo Wallet
              </button>
              <button
                type="button"
                onClick={openModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
              >
                <Wallet className="h-3.5 w-3.5" />
                Connect Wallet
              </button>
            </div>
          </section>
        )}

        {/* Section Header for DexScreener Table */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-100 sm:text-lg">
              Midnight Ecosystem Tokens &amp; Liquidity Pools
            </h2>
            <p className="text-xs text-slate-400">
              Click any pair row for interactive TradingView OHLCV charts, Swap &amp; DUST estimator,
              and public ledger interactions.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {adapterName && (
              <span className="hidden rounded-lg border border-slate-800 bg-[#0c101b] px-2.5 py-1 text-[11px] text-slate-400 md:inline-block">
                Feed: {adapterName}
              </span>
            )}
            <button
              type="button"
              onClick={loadData}
              disabled={loadingMarkets}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0c101b] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingMarkets ? 'animate-spin text-cyan-400' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Market Table */}
        <MarketTable
          pools={pools}
          selectedPoolId={selectedPool?.id ?? null}
          onSelectPool={setSelectedPool}
          watchlistIds={watchlistIds}
          onToggleWatchlist={toggleWatchlist}
          isLoading={loadingMarkets}
        />

        {/* Whale & ZK Activity Feed */}
        <WhaleFeedPanel
          events={whaleEvents}
          pools={pools}
          onSelectPool={setSelectedPool}
        />
      </main>

      <footer className="border-t border-slate-800/70 bg-[#06080f] px-4 py-5 text-xs text-slate-500 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 sm:flex-row">
          <div>
            MidnightPulse • Powered by Midnight Indexer, CoinGecko &amp; Modular DEX Adapters
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsAlertsOpen(true)}
              className="text-slate-400 transition hover:text-cyan-300"
            >
              Price &amp; DUST Alerts
            </button>
            <button
              type="button"
              onClick={() => setIsProOpen(true)}
              className="inline-flex items-center gap-1 font-medium text-amber-300 transition hover:text-amber-200"
            >
              <Crown className="h-3.5 w-3.5" />
              Upgrade to Pro / List Token
            </button>
          </div>
        </div>
      </footer>

      <WalletModal />
      <PairDetailView
        pool={selectedPool}
        networkId={wallet.networkId}
        onClose={() => setSelectedPool(null)}
      />
      <AlertsModal
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
        alerts={alerts}
        onAddAlert={addAlert}
        onToggleAlert={toggleAlert}
        onDeleteAlert={deleteAlert}
        pools={pools}
        dustPercent={dustPercent}
        onOpenPro={() => setIsProOpen(true)}
      />
      <ProModal isOpen={isProOpen} onClose={() => setIsProOpen(false)} />
    </div>
  );
}
