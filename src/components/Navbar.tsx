'use client';

import React from 'react';
import {
  Bell,
  ChevronDown,
  Crown,
  FlaskConical,
  LogOut,
  MoonStar,
  Wallet,
} from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { truncateAddress } from '@/lib/format';
import type { MidnightNetworkId } from '@/types/midnight';

const NETWORK_OPTIONS: { id: MidnightNetworkId; label: string }[] = [
  { id: 'mainnet', label: 'Mainnet' },
  { id: 'preprod', label: 'Preprod' },
  { id: 'preview', label: 'Preview' },
];

interface NavbarProps {
  alertsCount: number;
  onOpenAlerts: () => void;
  onOpenPro: () => void;
}

export function Navbar({ alertsCount, onOpenAlerts, onOpenPro }: NavbarProps) {
  const { wallet, openModal, toggleDemoMode, disconnect, setNetworkId } = useWallet();

  const connectedAddress = wallet.shieldedAddress || wallet.unshieldedAddress;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#06080f]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-600/25">
            <MoonStar className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-50">
                Midnight<span className="text-violet-400">Pulse</span>
              </span>
              <span className="hidden rounded border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300 sm:inline-block">
                ZK Analytics
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              DEX Screener &amp; Shielded Portfolio Intelligence
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Pro Plan */}
          <button
            type="button"
            onClick={onOpenPro}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-2.5 py-2 text-xs font-semibold text-amber-300 transition hover:border-amber-400/60 hover:bg-amber-500/20"
            title="View MidnightPulse Pro & Verified Listings"
          >
            <Crown className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Pro</span>
          </button>

          {/* Alerts */}
          <button
            type="button"
            onClick={onOpenAlerts}
            className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#0c101b] px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            title="Configure Price & DUST Alerts"
            aria-label="Configure Price and DUST Alerts"
          >
            <Bell className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Alerts</span>
            {alertsCount > 0 && (
              <span className="rounded-full bg-violet-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                {alertsCount}
              </span>
            )}
          </button>

          {/* Network Selector */}
          <div className="relative">
            <select
              aria-label="Select Midnight Network"
              value={wallet.networkId}
              onChange={(e) => setNetworkId(e.target.value as MidnightNetworkId)}
              className="appearance-none rounded-xl border border-slate-800 bg-[#0c101b] py-2 pl-3 pr-8 text-xs font-medium text-slate-200 transition hover:border-slate-700 focus:border-violet-500 focus:outline-none"
            >
              {NETWORK_OPTIONS.map((net) => (
                <option key={net.id} value={net.id}>
                  Midnight {net.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          {/* Demo / Mock Wallet Mode Toggle */}
          <button
            type="button"
            onClick={toggleDemoMode}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
              wallet.isDemoMode
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200 shadow-sm shadow-cyan-500/10'
                : 'border-slate-800 bg-[#0c101b] text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
            title="Preview portfolio UI without an unlocked Midnight browser wallet"
          >
            <FlaskConical className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Demo Wallet</span>
            <span
              className={`ml-0.5 inline-flex h-2 w-2 rounded-full ${
                wallet.isDemoMode ? 'bg-cyan-400' : 'bg-slate-600'
              }`}
            />
          </button>

          {/* Connect / Connected Wallet Button */}
          {wallet.status === 'connected' ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-500/15 p-1 pl-3">
              <button
                type="button"
                onClick={openModal}
                className="flex items-center gap-2 text-xs font-medium text-slate-100"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="font-mono">{truncateAddress(connectedAddress, 8, 4)}</span>
              </button>
              <button
                type="button"
                onClick={disconnect}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-300"
                title="Disconnect wallet"
                aria-label="Disconnect wallet"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openModal}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500"
            >
              <Wallet className="h-3.5 w-3.5" />
              <span>Connect Wallet</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
