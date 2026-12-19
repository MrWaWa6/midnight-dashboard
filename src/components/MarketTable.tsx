'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BadgeCheck,
  BarChart3,
  Droplets,
  Flame,
  Lock,
  Search,
  Shield,
  Star,
  Terminal,
} from 'lucide-react';
import {
  formatCompactNumber,
  formatPercent,
  formatUsd,
} from '@/lib/format';
import type { DexProtocol, PoolCategory, PoolPair } from '@/types/midnight';
import { Sparkline } from './Sparkline';

type SortField =
  | 'pairLabel'
  | 'priceUsd'
  | 'change24h'
  | 'volume24h'
  | 'netLiquidity'
  | 'publicContractActions24h';

type SortDirection = 'asc' | 'desc';

interface MarketTableProps {
  pools: PoolPair[];
  selectedPoolId: string | null;
  onSelectPool: (pool: PoolPair) => void;
  watchlistIds: string[];
  onToggleWatchlist: (poolId: string) => void;
  isLoading: boolean;
}

const DEX_FILTERS: Array<'All' | DexProtocol> = ['All', 'Nightshade', 'Ascend', 'GalaxySwap'];
const CATEGORY_FILTERS: PoolCategory[] = ['All', 'Watchlist', 'Trending', 'ZK Native', 'Stables'];

const DEX_BADGE_STYLES: Record<DexProtocol, string> = {
  Nightshade: 'border-violet-500/30 bg-violet-500/15 text-violet-300',
  Ascend: 'border-cyan-500/30 bg-cyan-500/15 text-cyan-300',
  GalaxySwap: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
};

export function MarketTable({
  pools,
  selectedPoolId,
  onSelectPool,
  watchlistIds,
  onToggleWatchlist,
  isLoading,
}: MarketTableProps) {
  const [search, setSearch] = useState('');
  const [dexFilter, setDexFilter] = useState<'All' | DexProtocol>('All');
  const [categoryFilter, setCategoryFilter] = useState<PoolCategory>('All');
  const [sortField, setSortField] = useState<SortField>('volume24h');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const filteredPools = useMemo(() => {
    const q = search.trim().toLowerCase();

    return pools
      .filter((pool) => {
        if (dexFilter !== 'All' && pool.dex !== dexFilter) return false;
        if (categoryFilter === 'Watchlist' && !watchlistIds.includes(pool.id)) return false;
        if (categoryFilter === 'Trending' && !pool.isTrending) return false;
        if (categoryFilter === 'ZK Native' && !pool.isZkNative) return false;
        if (categoryFilter === 'Stables' && !pool.isStablePair) return false;

        if (!q) return true;
        return (
          pool.pairLabel.toLowerCase().includes(q) ||
          pool.baseSymbol.toLowerCase().includes(q) ||
          pool.quoteSymbol.toLowerCase().includes(q) ||
          pool.baseName.toLowerCase().includes(q) ||
          pool.dex.toLowerCase().includes(q) ||
          pool.poolAddress.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const dir = sortDirection === 'asc' ? 1 : -1;
        if (sortField === 'pairLabel') {
          return a.pairLabel.localeCompare(b.pairLabel) * dir;
        }
        return (a[sortField] - b[sortField]) * dir;
      });
  }, [pools, search, dexFilter, categoryFilter, watchlistIds, sortField, sortDirection]);

  const kpis = useMemo(() => {
    const totalVolume = pools.reduce((acc, p) => acc + p.volume24h, 0);
    const totalLiquidity = pools.reduce((acc, p) => acc + p.netLiquidity, 0);
    const totalActions = pools.reduce((acc, p) => acc + p.publicContractActions24h, 0);
    const avgShielded =
      pools.length > 0
        ? Math.round(pools.reduce((acc, p) => acc + p.shieldedRatio, 0) / pools.length)
        : 0;
    return { totalVolume, totalLiquidity, totalActions, avgShielded };
  }, [pools]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 text-slate-600" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3 w-3 text-violet-400" />
    ) : (
      <ArrowDown className="h-3 w-3 text-violet-400" />
    );
  };

  return (
    <div className="space-y-4">
      {/* Ecosystem KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>24h DEX Volume</span>
            <BarChart3 className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-50 sm:text-xl">
            {formatUsd(kpis.totalVolume, true)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Net Pool Liquidity</span>
            <Droplets className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-50 sm:text-xl">
            {formatUsd(kpis.totalLiquidity, true)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Public Contract Actions</span>
            <Terminal className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-1.5 text-lg font-bold tabular-nums text-slate-50 sm:text-xl">
            {formatCompactNumber(kpis.totalActions)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Shielded ZK Ratio</span>
            <Lock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-lg font-bold tabular-nums text-slate-50 sm:text-xl">
              {kpis.avgShielded}%
            </span>
            <span className="text-[11px] text-slate-500">Private proofs</span>
          </div>
        </div>
      </div>

      {/* Main Market Table Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0c101b] shadow-2xl shadow-black/40">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-800/80 p-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search $NIGHT, DUST, pool or DEX..."
              aria-label="Search Midnight tokens and pools"
              className="w-full rounded-xl border border-slate-800 bg-[#080b12] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Category Tabs */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/90 bg-[#080b12] p-1">
              {CATEGORY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    categoryFilter === cat
                      ? 'bg-violet-600/25 text-violet-200 ring-1 ring-violet-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat === 'Watchlist' && (
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  )}
                  {cat === 'Trending' && <Flame className="h-3 w-3 text-amber-400" />}
                  {cat === 'ZK Native' && <Shield className="h-3 w-3 text-cyan-400" />}
                  {cat}
                  {cat === 'Watchlist' && watchlistIds.length > 0 && (
                    <span className="ml-0.5 rounded bg-slate-800 px-1 text-[10px] text-slate-200">
                      {watchlistIds.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* DEX Filter */}
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800/90 bg-[#080b12] p-1">
              {DEX_FILTERS.map((dex) => (
                <button
                  key={dex}
                  type="button"
                  onClick={() => setDexFilter(dex)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    dexFilter === dex
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {dex === 'All' ? 'All DEXs' : dex}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-800/80 bg-[#090d16] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3 pl-4 pr-3">
                  <button
                    type="button"
                    onClick={() => handleSort('pairLabel')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-200"
                  >
                    Token / Pair
                    {renderSortIcon('pairLabel')}
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('priceUsd')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-200"
                  >
                    Price
                    {renderSortIcon('priceUsd')}
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('change24h')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-200"
                  >
                    24h Change %
                    {renderSortIcon('change24h')}
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('volume24h')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-200"
                  >
                    24h Volume
                    {renderSortIcon('volume24h')}
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('netLiquidity')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-200"
                  >
                    Net Liquidity
                    {renderSortIcon('netLiquidity')}
                  </button>
                </th>
                <th className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('publicContractActions24h')}
                    className="inline-flex items-center justify-end gap-1.5 hover:text-slate-200"
                  >
                    Public Actions
                    {renderSortIcon('publicContractActions24h')}
                  </button>
                </th>
                <th className="py-3 pl-3 pr-4 text-right">24h Chart</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 text-xs">
              {isLoading && pools.length === 0 ? (
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-7 rounded-lg bg-slate-800/60" />
                    </td>
                  </tr>
                ))
              ) : filteredPools.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-400">
                    No Midnight pools match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredPools.map((pool, idx) => {
                  const isPositive = pool.change24h >= 0;
                  const isSelected = selectedPoolId === pool.id;

                  return (
                    <tr
                      key={pool.id}
                      onClick={() => onSelectPool(pool)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectPool(pool);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Inspect ${pool.pairLabel} on ${pool.dex}`}
                      className={`group cursor-pointer transition ${
                        isSelected
                          ? 'bg-violet-500/15 hover:bg-violet-500/20'
                          : 'hover:bg-[#131a2a]'
                      }`}
                    >
                      {/* Token / Pair */}
                      <td className="py-3.5 pl-4 pr-3">
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWatchlist(pool.id);
                            }}
                            aria-label={
                              watchlistIds.includes(pool.id)
                                ? `Remove ${pool.pairLabel} from watchlist`
                                : `Add ${pool.pairLabel} to watchlist`
                            }
                            className="rounded p-1 text-slate-600 transition hover:bg-slate-800 hover:text-amber-400"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                watchlistIds.includes(pool.id)
                                  ? 'fill-amber-400 text-amber-400'
                                  : ''
                              }`}
                            />
                          </button>
                          <span className="w-4 font-mono text-[11px] text-slate-500">
                            {idx + 1}
                          </span>
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/25 to-cyan-500/20 font-mono text-[11px] font-bold text-slate-100 ring-1 ring-slate-700/80">
                            {pool.baseSymbol.slice(0, 2)}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-slate-100 group-hover:text-violet-300">
                                {pool.baseSymbol}
                              </span>
                              <span className="text-slate-500">/ {pool.quoteSymbol}</span>
                              {pool.isVerified && (
                                <span title="Verified Midnight Pool">
                                  <BadgeCheck className="h-3.5 w-3.5 text-cyan-400" />
                                </span>
                              )}
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${DEX_BADGE_STYLES[pool.dex]}`}
                              >
                                {pool.dex}
                              </span>
                              {pool.featuredBadge && (
                                <span className="hidden rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 xl:inline-block">
                                  {pool.featuredBadge}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                              <span>{pool.baseName}</span>
                              <span>•</span>
                              <span>Fee {pool.feeTier}</span>
                              <span>•</span>
                              <span>Age {pool.poolAge}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                        <div className="font-semibold text-slate-100">
                          {formatUsd(pool.priceUsd)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {pool.quoteSymbol === 'NIGHT'
                            ? `${pool.priceInQuote} NIGHT`
                            : pool.quoteSymbol}
                        </div>
                      </td>

                      {/* 24h Change % */}
                      <td className="px-3 py-3.5 text-right tabular-nums">
                        <span
                          className={`inline-block rounded-md px-2 py-1 font-mono text-[11px] font-semibold ${
                            isPositive
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-rose-500/15 text-rose-400'
                          }`}
                        >
                          {formatPercent(pool.change24h)}
                        </span>
                      </td>

                      {/* 24h Volume */}
                      <td className="px-3 py-3.5 text-right font-mono font-medium tabular-nums text-slate-200">
                        {formatUsd(pool.volume24h, true)}
                      </td>

                      {/* Net Liquidity */}
                      <td className="px-3 py-3.5 text-right font-mono font-medium tabular-nums text-slate-200">
                        {formatUsd(pool.netLiquidity, true)}
                      </td>

                      {/* Public Contract Actions */}
                      <td className="px-3 py-3.5 text-right tabular-nums">
                        <div className="font-mono font-medium text-slate-100">
                          {pool.publicContractActions24h.toLocaleString()}
                        </div>
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-violet-300">
                          <Lock className="h-2.5 w-2.5" />
                          <span>{pool.shieldedRatio}% ZK</span>
                        </div>
                      </td>

                      {/* Sparkline */}
                      <td className="py-3.5 pl-3 pr-4">
                        <div className="flex justify-end">
                          <Sparkline data={pool.sparkline} positive={isPositive} />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
