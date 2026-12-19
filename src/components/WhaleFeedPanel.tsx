'use client';

import React from 'react';
import { ArrowUpRight, Lock, Radio, Waves } from 'lucide-react';
import { formatRelativeTime, formatUsd } from '@/lib/format';
import type { PoolPair, WhaleEvent } from '@/types/midnight';

interface WhaleFeedPanelProps {
  events: WhaleEvent[];
  pools: PoolPair[];
  onSelectPool: (pool: PoolPair) => void;
}

export function WhaleFeedPanel({ events, pools, onSelectPool }: WhaleFeedPanelProps) {
  if (events.length === 0) return null;

  const poolMap = new Map(pools.map((p) => [p.id, p]));

  return (
    <section
      aria-label="Live Whale and ZK Activity Feed"
      className="rounded-2xl border border-slate-800/80 bg-[#0c101b] p-4 shadow-xl shadow-black/30"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Waves className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Live Whale &amp; ZK Activity Feed
            </h3>
            <p className="text-[11px] text-slate-400">
              High-value swaps, concentrated liquidity adds, and ZK shielded nullifier proofs
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
          <Radio className="h-3 w-3 animate-pulse" />
          Streaming Ledger Events
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-5">
        {events.map((event) => {
          const targetPool = poolMap.get(event.poolId);
          return (
            <button
              key={event.id}
              type="button"
              onClick={() => {
                if (targetPool) onSelectPool(targetPool);
              }}
              className="group flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#090d16] p-3 text-left transition hover:border-violet-500/40 hover:bg-[#111727]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      event.isShielded
                        ? 'bg-violet-500/20 text-violet-300'
                        : 'bg-cyan-500/15 text-cyan-300'
                    }`}
                  >
                    {event.action}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {formatRelativeTime(event.timestamp)}
                  </span>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-100 group-hover:text-violet-300">
                    {event.pairLabel}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-violet-300" />
                </div>

                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-400">
                  {event.summary}
                </p>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/60 pt-2 text-[11px]">
                <span className="text-slate-500">{event.dex}</span>
                {event.amountUsd !== null ? (
                  <span className="font-mono font-semibold text-emerald-400">
                    {formatUsd(event.amountUsd, true)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-violet-300">
                    <Lock className="h-2.5 w-2.5" />
                    ZK Private
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
