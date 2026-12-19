'use client';

import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Flame,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { useWallet } from '@/context/WalletContext';
import { formatTokenAmount, formatUsd, truncateAddress } from '@/lib/format';

export function PortfolioPanel() {
  const { wallet, disconnect } = useWallet();
  const [hideBalances, setHideBalances] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (wallet.status !== 'connected') {
    return null;
  }

  const totalShieldedUsd = wallet.shieldedBalances.reduce((acc, b) => acc + b.usdValue, 0);
  const totalUnshieldedUsd = wallet.unshieldedBalances.reduce((acc, b) => acc + b.usdValue, 0);
  const totalUsd = totalShieldedUsd + totalUnshieldedUsd;

  const dustBalance = wallet.dustCapacity?.balance ?? 0;
  const dustCap = wallet.dustCapacity?.cap ?? 1;
  const dustPercent = Math.min(100, Math.round((dustBalance / Math.max(dustCap, 1)) * 100));

  const primaryAddress = wallet.shieldedAddress || wallet.unshieldedAddress || wallet.dustAddress;

  const handleCopy = async (key: string, value: string | null) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Network', 'Category', 'Symbol', 'Name', 'Amount', 'USD Value', 'Address'],
      ...wallet.shieldedBalances.map((b) => [
        wallet.networkId,
        'Shielded (ZK)',
        b.symbol,
        b.name,
        String(b.amount),
        String(b.usdValue),
        wallet.shieldedAddress ?? '',
      ]),
      ...wallet.unshieldedBalances.map((b) => [
        wallet.networkId,
        'Unshielded (Public)',
        b.symbol,
        b.name,
        String(b.amount),
        String(b.usdValue),
        wallet.unshieldedAddress ?? '',
      ]),
      [
        wallet.networkId,
        'DUST Fee Capacity',
        'DUST',
        `Cap ${dustCap}`,
        String(dustBalance),
        '0',
        wallet.dustAddress ?? '',
      ],
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `midnight-portfolio-${wallet.networkId}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="My Midnight Portfolio"
      className="rounded-2xl border border-slate-800/80 bg-[#0c101b]/95 p-4 shadow-xl shadow-black/40 sm:p-5"
    >
      {/* Portfolio Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800/80 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/25 to-cyan-500/20 text-violet-300 ring-1 ring-violet-500/30">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-100">My Portfolio</h2>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                {wallet.walletName}
              </span>
              {wallet.isDemoMode && (
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                  <Sparkles className="h-3 w-3" />
                  Demo Wallet Mode
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Connected Address:</span>
              <code className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-200">
                {truncateAddress(primaryAddress, 14, 8)}
              </code>
              <button
                type="button"
                onClick={() => handleCopy('primary', primaryAddress)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[11px] text-slate-300 transition hover:border-violet-500/50 hover:text-white"
                title="Copy connected Midnight address"
              >
                {copiedKey === 'primary' ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              {wallet.unshieldedAddress && wallet.unshieldedAddress !== primaryAddress && (
                <button
                  type="button"
                  onClick={() => handleCopy('unshielded', wallet.unshieldedAddress)}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
                  title="Copy Unshielded Bech32m address"
                >
                  {copiedKey === 'unshielded' ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Public: {truncateAddress(wallet.unshieldedAddress, 8, 5)}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-left sm:text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Total Net Worth
            </div>
            <div className="text-xl font-bold tabular-nums text-slate-50">
              {hideBalances ? '••••••' : formatUsd(totalUsd)}
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#121826] px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-cyan-200"
            title="Download CSV portfolio snapshot"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setHideBalances((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#121826] px-2.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            aria-label={hideBalances ? 'Show balances' : 'Hide balances'}
          >
            {hideBalances ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{hideBalances ? 'Show' : 'Mask'}</span>
          </button>

          <button
            type="button"
            onClick={disconnect}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-2.5 py-2 text-xs font-medium text-rose-300 transition hover:border-rose-500/50 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {/* 3-Column Portfolio Breakdown: Shielded | Unshielded | DUST Capacity */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {/* Shielded Balances */}
        <div className="rounded-xl border border-violet-500/25 bg-[#121826]/80 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-violet-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                Shielded (ZK Private)
              </span>
            </div>
            <span className="text-sm font-semibold tabular-nums text-slate-100">
              {hideBalances ? '••••' : formatUsd(totalShieldedUsd)}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {wallet.shieldedBalances.length > 0 ? (
              wallet.shieldedBalances.map((asset) => (
                <div
                  key={asset.tokenId}
                  className="flex items-center justify-between rounded-lg bg-[#0b101b] px-2.5 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-100">{asset.symbol}</div>
                    <div className="text-[11px] text-slate-500">{asset.name}</div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-medium text-slate-100">
                      {hideBalances ? '••••' : formatTokenAmount(asset.amount)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {hideBalances ? '•••' : formatUsd(asset.usdValue)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-slate-500">
                No shielded notes found on {wallet.networkId}.
              </p>
            )}
          </div>
        </div>

        {/* Unshielded Balances */}
        <div className="rounded-xl border border-slate-800 bg-[#121826]/80 p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Unlock className="h-4 w-4 text-cyan-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Unshielded (Public)
              </span>
            </div>
            <span className="text-sm font-semibold tabular-nums text-slate-100">
              {hideBalances ? '••••' : formatUsd(totalUnshieldedUsd)}
            </span>
          </div>

          <div className="mt-3 space-y-2">
            {wallet.unshieldedBalances.length > 0 ? (
              wallet.unshieldedBalances.map((asset) => (
                <div
                  key={asset.tokenId}
                  className="flex items-center justify-between rounded-lg bg-[#0b101b] px-2.5 py-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-100">{asset.symbol}</div>
                    <div className="text-[11px] text-slate-500">{asset.name}</div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-medium text-slate-100">
                      {hideBalances ? '••••' : formatTokenAmount(asset.amount)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {hideBalances ? '•••' : formatUsd(asset.usdValue)}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-4 text-center text-xs text-slate-500">
                No public token balances on {wallet.networkId}.
              </p>
            )}
          </div>
        </div>

        {/* DUST Capacity */}
        <div className="flex flex-col justify-between rounded-xl border border-amber-500/25 bg-[#121826]/80 p-3.5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  DUST Fee Capacity
                </span>
              </div>
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-amber-300">
                {dustPercent}% Charged
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between">
              <div className="text-2xl font-bold tabular-nums text-slate-50">
                {hideBalances ? '••••' : formatTokenAmount(dustBalance)}
                <span className="ml-1 text-xs font-medium text-amber-400">DUST</span>
              </div>
              <div className="text-xs tabular-nums text-slate-400">
                Cap: {hideBalances ? '••••' : formatTokenAmount(dustCap)}
              </div>
            </div>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-cyan-400 transition-all duration-500"
                style={{ width: `${dustPercent}%` }}
              />
            </div>
          </div>

          <div className="mt-4 space-y-1.5 rounded-lg bg-[#0b101b] p-2.5 text-[11px] text-slate-400">
            <div className="flex items-center justify-between">
              <span>NIGHT Generation Rate</span>
              <span className="font-mono font-medium text-emerald-400">
                +{wallet.dustCapacity?.generationRatePerHour ?? 0} DUST/hr
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>DUST Address</span>
              <span className="font-mono text-slate-300">
                {truncateAddress(wallet.dustAddress, 9, 5)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
