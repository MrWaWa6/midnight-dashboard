'use client';

import React, { useState } from 'react';
import {
  BadgeCheck,
  Check,
  Crown,
  Rocket,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProModal({ isOpen, onClose }: ProModalProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="MidnightPulse Pro Membership"
    >
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0b0f1a] p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                MidnightPulse <span className="text-amber-400">Pro</span> &amp; Ecosystem Listings
              </h2>
              <p className="text-xs text-slate-400">
                Unlock automated ZK alerts, whale intelligence, and verified token profiles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close Pro modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Tiers */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Free */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0f1523] p-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Explorer
              </div>
              <div className="mt-1.5 text-2xl font-bold text-slate-50">
                $0 <span className="text-xs font-normal text-slate-400">/ month</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Everything needed to browse Midnight DEX pools &amp; connect Lace / 1AM.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Live Network Pulse &amp; Pool Screener
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Shielded, Unshielded &amp; DUST View
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Portfolio CSV Export
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Browser Watchlist &amp; Local Alerts
                </li>
              </ul>
            </div>
            <div className="mt-5 rounded-lg border border-slate-700 py-2 text-center text-xs font-semibold text-slate-300">
              Current Plan
            </div>
          </div>

          {/* Pro */}
          <div className="flex flex-col justify-between rounded-xl border border-violet-500/50 bg-gradient-to-b from-violet-950/35 to-[#0f1523] p-4 ring-1 ring-violet-500/20">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  Trader Pro
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200">
                  <Sparkles className="h-2.5 w-2.5" />
                  Most Popular
                </span>
              </div>
              <div className="mt-1.5 text-2xl font-bold text-slate-50">
                $19 <span className="text-xs font-normal text-slate-400">/ mo or $NIGHT</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-300">
                Built for active Midnight LPs, traders, and power wallets.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  24/7 Telegram &amp; Discord Whale Alerts
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  Low-DUST Auto-Refill Warnings
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  Multi-Wallet Net Worth Aggregation
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-cyan-400" />
                  Full Ledger CSV Tax History &amp; API
                </li>
              </ul>
            </div>
            <div className="mt-5 rounded-lg bg-violet-600/25 py-2 text-center text-xs font-semibold text-violet-200">
              Early Access Below
            </div>
          </div>

          {/* B2B Verified Listing */}
          <div className="flex flex-col justify-between rounded-xl border border-amber-500/30 bg-[#0f1523] p-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <BadgeCheck className="h-3.5 w-3.5" />
                Project Listing
              </div>
              <div className="mt-1.5 text-2xl font-bold text-slate-50">
                $299 <span className="text-xs font-normal text-slate-400">/ verified pool</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                For Midnight DEXs &amp; protocols launching liquidity pools.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-slate-300">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-amber-400" />
                  Verified Token Badge &amp; Metadata
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-amber-400" />
                  Sponsored Spotlight on Midnight News
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-amber-400" />
                  Custom Contract Action Labels
                </li>
              </ul>
            </div>
            <div className="mt-5 rounded-lg border border-amber-500/30 bg-amber-500/10 py-2 text-center text-xs font-semibold text-amber-300">
              Partner Inquiries
            </div>
          </div>
        </div>

        {/* Waitlist / Checkout Hook */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-[#080b12] p-4">
          {submitted ? (
            <div className="flex items-center gap-2.5 text-xs text-emerald-300">
              <Shield className="h-4 w-4 shrink-0" />
              <span>
                You&apos;re on the MidnightPulse Pro early-access list ({email}). Ready to wire
                Stripe / crypto billing when live indexer keys are connected.
              </span>
            </div>
          ) : (
            <form onSubmit={handleJoin} className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="flex-1">
                <div className="text-xs font-semibold text-slate-100">
                  Reserve MidnightPulse Pro Early Access
                </div>
                <div className="text-[11px] text-slate-400">
                  Connect Stripe or `$NIGHT` checkout here once live DEX subgraphs are enabled.
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@midnightnews.com"
                  className="w-full rounded-lg border border-slate-700 bg-[#0c101b] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none sm:w-52"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:brightness-110"
                >
                  <Rocket className="h-3.5 w-3.5" />
                  Notify Me
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
