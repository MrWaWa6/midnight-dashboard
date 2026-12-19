'use client';

import React from 'react';
import {
  AlertCircle,
  FlaskConical,
  Loader2,
  RefreshCw,
  Shield,
  Wallet,
  X,
} from 'lucide-react';
import { useWallet } from '@/context/WalletContext';

export function WalletModal() {
  const {
    wallet,
    discoveredWallets,
    isModalOpen,
    closeModal,
    rescanWallets,
    connectWallet,
    enableDemoMode,
  } = useWallet();

  if (!isModalOpen) return null;

  const isConnecting = wallet.status === 'connecting';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={closeModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-800/90 bg-[#0c101b] p-5 shadow-2xl shadow-violet-950/30"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30">
              <Wallet className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 id="wallet-modal-title" className="text-base font-semibold text-slate-100">
                Connect Midnight Wallet
              </h2>
              <p className="text-xs text-slate-400">
                Scanning <code className="text-cyan-400">window.midnight</code> on{' '}
                <span className="uppercase text-slate-200">{wallet.networkId}</span>
              </p>
            </div>
          </div>

          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            aria-label="Close wallet modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {wallet.status === 'error' && wallet.error && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{wallet.error}</span>
          </div>
        )}

        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Detected Extensions ({discoveredWallets.length})
            </span>
            <button
              type="button"
              onClick={() => rescanWallets()}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-cyan-400 transition hover:bg-cyan-500/10"
            >
              <RefreshCw className="h-3 w-3" />
              Rescan
            </button>
          </div>

          {discoveredWallets.length > 0 ? (
            <div className="space-y-2">
              {discoveredWallets.map((item) => {
                const activeAttempt = isConnecting && wallet.walletKey === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={isConnecting}
                    onClick={() => connectWallet(item.key)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-[#121826] px-3.5 py-3 text-left transition hover:border-violet-500/50 hover:bg-[#171f31] disabled:opacity-60"
                  >
                    <div className="flex items-center gap-3">
                      {item.icon ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.icon}
                          alt={item.name}
                          className="h-8 w-8 rounded-lg border border-slate-700 bg-slate-900 object-contain"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                          <Shield className="h-4 w-4" />
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-slate-100">{item.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {item.rdns} • API v{item.apiVersion}
                        </div>
                      </div>
                    </div>

                    {activeAttempt ? (
                      <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                    ) : (
                      <span className="rounded-md bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-300">
                        Connect
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#090d16] p-4 text-center">
              <p className="text-xs font-medium text-slate-300">
                No Midnight browser wallet detected in <code className="text-cyan-400">window.midnight</code>
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Install and unlock Lace (Midnight) or 1AM Wallet, then click Rescan — or preview
                the full portfolio experience using Demo Wallet Mode below.
              </p>
            </div>
          )}
        </div>

        <div className="mt-5 border-t border-slate-800/80 pt-4">
          <button
            type="button"
            onClick={enableDemoMode}
            className="flex w-full items-center justify-between rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-transparent px-4 py-3 text-left transition hover:border-cyan-400/50 hover:from-cyan-500/20"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                <FlaskConical className="h-4 w-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-100">
                  Launch Demo / Mock Wallet Mode
                </div>
                <div className="text-[11px] text-slate-400">
                  Preview Shielded, Unshielded & DUST balances without an extension
                </div>
              </div>
            </div>
            <span className="rounded-md bg-cyan-500/20 px-2.5 py-1 text-xs font-semibold text-cyan-300">
              Preview
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
