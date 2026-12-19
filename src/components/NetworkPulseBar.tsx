'use client';

import React from 'react';
import { Activity, Boxes, Layers, Radio, TrendingDown, TrendingUp } from 'lucide-react';
import { formatPercent, formatUsd } from '@/lib/format';
import type { NetworkPulseData } from '@/types/midnight';

interface NetworkPulseBarProps {
  pulse: NetworkPulseData | null;
  isLoading: boolean;
}

export function NetworkPulseBar({ pulse, isLoading }: NetworkPulseBarProps) {
  const statusStyles =
    pulse?.status === 'live'
      ? { dot: 'bg-emerald-400', text: 'text-emerald-400', label: 'Live' }
      : pulse?.status === 'degraded'
        ? { dot: 'bg-amber-400', text: 'text-amber-400', label: 'Degraded' }
        : { dot: 'bg-cyan-400', text: 'text-cyan-300', label: 'Fallback Feed' };

  const isPositive = (pulse?.nightChange24h ?? 0) >= 0;

  return (
    <div className="border-b border-slate-800/80 bg-[#090c15] text-xs text-slate-300">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2 sm:px-6">
        {/* Left metrics */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
          {/* Status */}
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${statusStyles.dot}`}
              />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${statusStyles.dot}`} />
            </span>
            <span className={`font-semibold ${statusStyles.text}`}>
              {isLoading && !pulse ? 'Syncing...' : statusStyles.label}
            </span>
            {pulse && (
              <span className="hidden text-[11px] text-slate-500 xl:inline">
                ({pulse.source})
              </span>
            )}
          </div>

          {/* Block Height */}
          <div className="flex items-center gap-1.5">
            <Boxes className="h-3.5 w-3.5 text-violet-400" />
            <span className="text-slate-400">Block:</span>
            <span className="font-mono font-semibold tabular-nums text-slate-100">
              {pulse ? `#${pulse.blockHeight.toLocaleString()}` : '—'}
            </span>
          </div>

          {/* Epoch Progress */}
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-cyan-400" />
            <span className="text-slate-400">
              Epoch {pulse ? pulse.epoch : '—'}:
            </span>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-500"
                  style={{ width: `${pulse?.epochProgress ?? 0}%` }}
                />
              </div>
              <span className="font-mono text-[11px] font-medium tabular-nums text-slate-200">
                {pulse ? `${pulse.epochProgress}%` : '—'}
              </span>
            </div>
          </div>

          {/* Active Pools */}
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-slate-400">Active Pools:</span>
            <span className="font-mono font-semibold tabular-nums text-slate-100">
              {pulse ? pulse.activePools : '—'}
            </span>
          </div>

          {/* Throughput */}
          <div className="hidden items-center gap-1.5 md:flex">
            <Radio className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-400">Throughput:</span>
            <span className="font-mono tabular-nums text-slate-200">
              {pulse ? `${pulse.tps} tx/s` : '—'}
            </span>
          </div>
        </div>

        {/* Right NIGHT Spot Quote */}
        <div className="flex items-center gap-2.5">
          {pulse && (
            <span className="hidden rounded border border-emerald-500/25 bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 sm:inline-block">
              {pulse.priceSource}
            </span>
          )}
          <span className="text-slate-400">$NIGHT</span>
          <span className="font-mono font-semibold tabular-nums text-slate-100">
            {pulse ? formatUsd(pulse.nightPriceUsd) : '—'}
          </span>
          {pulse && (
            <span
              className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                isPositive
                  ? 'bg-emerald-500/15 text-emerald-400'
                  : 'bg-rose-500/15 text-rose-400'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {formatPercent(pulse.nightChange24h)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
