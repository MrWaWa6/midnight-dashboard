'use client';

import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Crown,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { formatUsd } from '@/lib/format';
import type { AlertMetric, AlertRule, PoolPair } from '@/types/midnight';

interface AlertsModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: AlertRule[];
  onAddAlert: (rule: Omit<AlertRule, 'id' | 'createdAt'>) => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  pools: PoolPair[];
  dustPercent: number | null;
  onOpenPro: () => void;
}

export function AlertsModal({
  isOpen,
  onClose,
  alerts,
  onAddAlert,
  onToggleAlert,
  onDeleteAlert,
  pools,
  dustPercent,
  onOpenPro,
}: AlertsModalProps) {
  const [symbol, setSymbol] = useState('NIGHT');
  const [metric, setMetric] = useState<AlertMetric>('price_above');
  const [threshold, setThreshold] = useState('0.05');

  if (!isOpen) return null;

  const uniqueSymbols = Array.from(new Set(pools.map((p) => p.baseSymbol)));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(threshold);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    const matchingPool = pools.find((p) => p.baseSymbol === symbol);
    onAddAlert({
      symbol: metric === 'dust_below' ? 'DUST' : symbol,
      poolId: matchingPool?.id,
      metric,
      threshold: numeric,
      enabled: true,
    });
  };

  const isTriggered = (rule: AlertRule): boolean => {
    if (!rule.enabled) return false;
    if (rule.metric === 'dust_below') {
      return dustPercent !== null && dustPercent <= rule.threshold;
    }
    const pool = pools.find((p) => p.baseSymbol === rule.symbol);
    if (!pool) return false;
    return rule.metric === 'price_above'
      ? pool.priceUsd >= rule.threshold
      : pool.priceUsd <= rule.threshold;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Midnight Price and DUST Alerts"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0c101b] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30">
              <Bell className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Price &amp; DUST Alerts
              </h2>
              <p className="text-xs text-slate-400">
                Monitor token breakouts and low DUST capacity in real time
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close alerts modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Create Alert Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#080b12] p-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Condition
              </label>
              <select
                value={metric}
                onChange={(e) => {
                  const next = e.target.value as AlertMetric;
                  setMetric(next);
                  setThreshold(next === 'dust_below' ? '25' : '0.05');
                }}
                className="w-full rounded-lg border border-slate-800 bg-[#0c101b] px-2.5 py-2 text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
              >
                <option value="price_above">Price Above ($)</option>
                <option value="price_below">Price Below ($)</option>
                <option value="dust_below">DUST Below (%)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                Asset
              </label>
              <select
                value={metric === 'dust_below' ? 'DUST' : symbol}
                disabled={metric === 'dust_below'}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0c101b] px-2.5 py-2 text-xs text-slate-100 disabled:opacity-60 focus:border-violet-500 focus:outline-none"
              >
                {metric === 'dust_below' ? (
                  <option value="DUST">DUST Capacity</option>
                ) : (
                  (uniqueSymbols.length > 0 ? uniqueSymbols : ['NIGHT', 'DUST', 'SHADE']).map(
                    (sym) => (
                      <option key={sym} value={sym}>
                        {sym}
                      </option>
                    )
                  )
                )}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-400">
                {metric === 'dust_below' ? 'Threshold (%)' : 'Target USD'}
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#0c101b] px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Alert Rule
          </button>
        </form>

        {/* Active Rules */}
        <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
          {alerts.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              No alert rules configured yet. Add one above to monitor live Midnight markets.
            </p>
          ) : (
            alerts.map((rule) => {
              const triggered = isTriggered(rule);
              return (
                <div
                  key={rule.id}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs ${
                    triggered
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-slate-800 bg-[#121826]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {triggered ? (
                      <BellRing className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-slate-500" />
                    )}
                    <div>
                      <div className="font-medium text-slate-100">
                        {rule.symbol}{' '}
                        {rule.metric === 'price_above'
                          ? `≥ ${formatUsd(rule.threshold)}`
                          : rule.metric === 'price_below'
                            ? `≤ ${formatUsd(rule.threshold)}`
                            : `Capacity ≤ ${rule.threshold}%`}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {triggered ? 'Condition met right now' : 'Watching live feed'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleAlert(rule.id)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium ${
                        rule.enabled
                          ? 'bg-violet-500/20 text-violet-300'
                          : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      {rule.enabled ? 'On' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAlert(rule.id)}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      aria-label="Delete alert"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pro Webhook Upsell */}
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-violet-500/30 bg-gradient-to-r from-violet-500/10 to-cyan-500/10 p-3 text-xs">
          <div>
            <div className="font-semibold text-slate-100">
              Want Telegram, Discord &amp; Email delivery?
            </div>
            <div className="text-[11px] text-slate-400">
              Upgrade to MidnightPulse Pro for background 24/7 webhook alerts.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPro();
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110"
          >
            <Crown className="h-3.5 w-3.5" />
            Go Pro
          </button>
        </div>
      </div>
    </div>
  );
}
