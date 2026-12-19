'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  CandlestickChart,
  Check,
  Copy,
  Flame,
  LineChart,
  Lock,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { activeDexAdapter, fetchNightMarketQuote } from '@/lib/adapters';
import {
  formatPercent,
  formatRelativeTime,
  formatUsd,
  truncateAddress,
} from '@/lib/format';
import type { MidnightNetworkId, PoolPair } from '@/types/midnight';
import { PairChart } from './PairChart';

type Timeframe = '15m' | '1H' | '4H' | '1D' | '7D';

interface PairDetailViewProps {
  pool: PoolPair | null;
  networkId: MidnightNetworkId;
  onClose: () => void;
}

export function PairDetailView({ pool, networkId, onClose }: PairDetailViewProps) {
  const { wallet } = useWallet();
  const [detail, setDetail] = useState<PoolPair | null>(pool);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [timeframe, setTimeframe] = useState<Timeframe>('1H');
  const [chartMode, setChartMode] = useState<'candles' | 'line'>('candles');
  const [copiedAddr, setCopiedAddr] = useState(false);
  const [swapInput, setSwapInput] = useState('1000');
  const [isBaseToQuote, setIsBaseToQuote] = useState(true);
  const [useShieldedRoute, setUseShieldedRoute] = useState(true);

  useEffect(() => {
    if (!pool) {
      setDetail(null);
      return;
    }

    let cancelled = false;
    setDetail(pool);
    setLoadingDetail(true);

    fetch(`/api/markets?network=${networkId}&poolId=${encodeURIComponent(pool.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(async (json: { pool?: PoolPair } | null) => {
        if (!cancelled && json?.pool) {
          setDetail(json.pool);
          return;
        }
        const quote = await fetchNightMarketQuote();
        const localPool = await activeDexAdapter.getPoolById(
          pool.id,
          networkId,
          quote.priceUsd,
          quote.change24h
        );
        if (!cancelled && localPool) {
          setDetail(localPool);
        }
      })
      .catch(async () => {
        try {
          const quote = await fetchNightMarketQuote();
          const localPool = await activeDexAdapter.getPoolById(
            pool.id,
            networkId,
            quote.priceUsd,
            quote.change24h
          );
          if (!cancelled && localPool) {
            setDetail(localPool);
          }
        } catch {
          // Retain base pool metadata if detail fetch fails
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pool, networkId]);

  useEffect(() => {
    if (!pool) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pool, onClose]);

  if (!pool || !detail) return null;

  const isPositive = detail.change24h >= 0;
  const candles = detail.ohlcvByTimeframe?.[timeframe] ?? [];
  const totalTx = Math.max(1, detail.buys24h + detail.sells24h);
  const buyPct = Math.round((detail.buys24h / totalTx) * 100);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(detail.poolAddress);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${detail.pairLabel} pair analytics`}
    >
      <aside
        className="flex h-full w-full max-w-3xl flex-col overflow-y-auto border-l border-slate-800 bg-[#080b13] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-800/80 bg-[#080b13]/95 p-4 backdrop-blur-md sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold text-slate-50">{detail.pairLabel}</span>
              <span className="rounded-md border border-violet-500/30 bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-300">
                {detail.dex}
              </span>
              <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                Fee {detail.feeTier}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{detail.baseName}</span>
              <span>•</span>
              <code className="font-mono text-[11px] text-slate-300">
                {truncateAddress(detail.poolAddress, 12, 6)}
              </code>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-cyan-400 hover:bg-cyan-500/10"
              >
                {copiedAddr ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedAddr ? 'Copied' : 'Copy Contract'}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-800 bg-[#0c101b] p-2 text-slate-400 transition hover:border-slate-700 hover:text-white"
            aria-label="Close pair details"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-4 sm:p-6">
          {/* Price & Chart Controls */}
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs text-slate-400">Spot Price (USD)</div>
              <div className="mt-0.5 flex items-center gap-2.5">
                <span className="font-mono text-2xl font-bold tabular-nums text-slate-50">
                  {formatUsd(detail.priceUsd)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                    isPositive
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-rose-500/15 text-rose-400'
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  {formatPercent(detail.change24h)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Timeframe */}
              <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0c101b] p-1">
                {(['15m', '1H', '4H', '1D', '7D'] as Timeframe[]).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      timeframe === tf
                        ? 'bg-violet-600/30 text-violet-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              {/* Chart Mode */}
              <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#0c101b] p-1">
                <button
                  type="button"
                  onClick={() => setChartMode('candles')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    chartMode === 'candles'
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CandlestickChart className="h-3.5 w-3.5" />
                  Candles
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode('line')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                    chartMode === 'line'
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <LineChart className="h-3.5 w-3.5" />
                  Line
                </button>
              </div>
            </div>
          </div>

          {/* Interactive TradingView Chart */}
          {candles.length > 0 ? (
            <PairChart data={candles} mode={chartMode} positive={isPositive} />
          ) : (
            <div className="flex h-[300px] items-center justify-center rounded-xl border border-slate-800 bg-[#090d16] text-xs text-slate-400">
              {loadingDetail ? 'Loading OHLCV price & volume series...' : 'No chart data available.'}
            </div>
          )}

          {/* Pool Depth Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3">
              <div className="text-[11px] text-slate-400">Net Liquidity</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-100">
                {formatUsd(detail.netLiquidity, true)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3">
              <div className="text-[11px] text-slate-400">24h Volume</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-100">
                {formatUsd(detail.volume24h, true)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3">
              <div className="text-[11px] text-slate-400">Est. FDV</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-100">
                {formatUsd(detail.fdv, true)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3">
              <div className="text-[11px] text-slate-400">Public Actions (24h)</div>
              <div className="mt-1 font-mono text-sm font-bold tabular-nums text-slate-100">
                {detail.publicContractActions24h.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Orderflow & ZK Privacy Split */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-400">
                  Buys: {detail.buys24h.toLocaleString()} ({buyPct}%)
                </span>
                <span className="font-medium text-rose-400">
                  Sells: {detail.sells24h.toLocaleString()} ({100 - buyPct}%)
                </span>
              </div>
              <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-rose-500/40">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${buyPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/25 bg-[#0c101b] p-3.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-violet-300">
                  <Lock className="h-3.5 w-3.5" />
                  Shielded ZK Proof Calls
                </span>
                <span className="font-mono font-semibold text-slate-100">
                  {detail.shieldedRatio}%
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                  style={{ width: `${detail.shieldedRatio}%` }}
                />
              </div>
            </div>
          </div>

          {/* Swap & DUST Fee Estimator */}
          <div className="rounded-xl border border-slate-800/80 bg-[#0c101b] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
                <ArrowLeftRight className="h-3.5 w-3.5 text-cyan-400" />
                Swap &amp; DUST Fee Estimator
              </h3>
              <button
                type="button"
                onClick={() => setUseShieldedRoute((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  useShieldedRoute
                    ? 'border-violet-500/40 bg-violet-500/15 text-violet-200'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                <Lock className="h-3 w-3" />
                {useShieldedRoute ? 'ZK Shielded Route' : 'Unshielded Public Route'}
              </button>
            </div>

            {(() => {
              const amount = Math.max(0, Number(swapInput) || 0);
              const feeRate = Number.parseFloat(detail.feeTier) / 100 || 0.003;
              const unitRate =
                detail.quoteSymbol === 'NIGHT' ? detail.priceInQuote : detail.priceUsd;
              const tradeUsd = isBaseToQuote ? amount * detail.priceUsd : amount;
              const priceImpactPct = Math.min(
                15,
                (tradeUsd / Math.max(detail.netLiquidity, 1)) * 100
              );
              const netMultiplier = Math.max(0.5, 1 - feeRate - priceImpactPct / 200);
              const outputAmount = isBaseToQuote
                ? amount * unitRate * netMultiplier
                : (amount / Math.max(unitRate, 0.000001)) * netMultiplier;
              const estimatedDustBurn = useShieldedRoute ? 2.45 : 0.85;
              const userDust = wallet.dustCapacity?.balance ?? null;

              return (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-5">
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Pay ({isBaseToQuote ? detail.baseSymbol : detail.quoteSymbol})
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={swapInput}
                      onChange={(e) => setSwapInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-[#080b12] px-3 py-2 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex justify-center sm:col-span-2 sm:pt-4">
                    <button
                      type="button"
                      onClick={() => setIsBaseToQuote((v) => !v)}
                      className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 transition hover:border-violet-500/50 hover:text-white"
                      aria-label="Flip swap direction"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="sm:col-span-5">
                    <div className="mb-1 text-[11px] text-slate-400">
                      Est. Receive ({isBaseToQuote ? detail.quoteSymbol : detail.baseSymbol})
                    </div>
                    <div className="rounded-lg border border-slate-800 bg-[#080b12] px-3 py-2 font-mono text-xs font-semibold text-emerald-400">
                      {outputAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5 text-[11px] text-slate-400 sm:col-span-12">
                    <span>
                      LP Fee ({detail.feeTier}) • Est. Impact:{' '}
                      <strong className="text-slate-200">{priceImpactPct.toFixed(3)}%</strong>
                    </span>
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Flame className="h-3 w-3" />
                      Est. Gas: {estimatedDustBurn} DUST
                      {userDust !== null && (
                        <span className="text-slate-400">
                          (Wallet: {userDust.toFixed(1)} DUST)
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Privacy Architecture Callout */}
          <div className="flex items-start gap-2.5 rounded-xl border border-violet-500/25 bg-violet-500/10 p-3 text-xs text-violet-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
            <p className="leading-relaxed">
              <span className="font-semibold">Zero-Knowledge Privacy Boundary:</span> Public
              Midnight contract transitions (pool state updates, timestamps, and proof
              verifications) are indexed below, while shielded note amounts, sender identities,
              and private outputs remain cryptographically hidden.
            </p>
          </div>

          {/* Public Contract Interactions Feed */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Activity className="h-4 w-4 text-cyan-400" />
                Recent Public Contract Interactions
              </h3>
              <span className="text-[11px] text-slate-500">
                {detail.recentInteractions?.length ?? 0} latest ledger events
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-800/80 bg-[#0c101b]">
              <div className="divide-y divide-slate-800/70">
                {(detail.recentInteractions ?? []).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex flex-col gap-2 px-3.5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                            tx.isShielded
                              ? 'bg-violet-500/20 text-violet-300'
                              : 'bg-cyan-500/15 text-cyan-300'
                          }`}
                        >
                          {tx.action}
                        </span>
                        <span className="font-mono text-[11px] text-slate-300">
                          {tx.txHash}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatRelativeTime(tx.timestamp)}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400">
                        {tx.tokenSummary} • Caller:{' '}
                        <span className="font-mono text-slate-300">{tx.callerAddress}</span>
                      </div>
                      {tx.isShielded && (
                        <div className="inline-flex items-center gap-1 text-[11px] text-violet-300/90">
                          <Lock className="h-3 w-3 shrink-0" />
                          <span>{tx.privacyNote}</span>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 text-left font-mono sm:text-right">
                      {tx.amountUsd !== null ? (
                        <span className="font-semibold text-slate-100">
                          {formatUsd(tx.amountUsd)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300">
                          <Lock className="h-3 w-3" />
                          Shielded Private
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
