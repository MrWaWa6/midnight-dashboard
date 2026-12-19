'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  DiscoveredWallet,
  MidnightNetworkId,
  WalletPortfolioState,
} from '@/types/midnight';
import {
  buildDemoPortfolio,
  connectMidnightWallet,
  scanMidnightWallets,
} from '@/lib/wallet/midnightConnector';

interface WalletContextValue {
  wallet: WalletPortfolioState;
  discoveredWallets: DiscoveredWallet[];
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  rescanWallets: () => DiscoveredWallet[];
  connectWallet: (walletKey: string) => Promise<void>;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  toggleDemoMode: () => void;
  disconnect: () => void;
  setNetworkId: (networkId: MidnightNetworkId) => void;
  updateNightPrice: (priceUsd: number) => void;
}

const INITIAL_STATE: WalletPortfolioState = {
  status: 'disconnected',
  isDemoMode: false,
  walletKey: null,
  walletName: null,
  walletIcon: null,
  networkId: 'mainnet',
  shieldedAddress: null,
  unshieldedAddress: null,
  dustAddress: null,
  shieldedBalances: [],
  unshieldedBalances: [],
  dustCapacity: null,
  error: null,
};

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [wallet, setWallet] = useState<WalletPortfolioState>(INITIAL_STATE);
  const [discoveredWallets, setDiscoveredWallets] = useState<DiscoveredWallet[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nightPriceUsd, setNightPriceUsd] = useState(0.0842);

  const rescanWallets = useCallback(() => {
    const found = scanMidnightWallets();
    setDiscoveredWallets(found);
    return found;
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      rescanWallets();
    }, 150);
    return () => clearTimeout(timer);
  }, [rescanWallets]);

  const openModal = useCallback(() => {
    rescanWallets();
    setIsModalOpen(true);
  }, [rescanWallets]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const connectWallet = useCallback(
    async (walletKey: string) => {
      setWallet((prev) => ({
        ...prev,
        status: 'connecting',
        isDemoMode: false,
        walletKey,
        error: null,
      }));

      try {
        const snapshot = await connectMidnightWallet(walletKey, wallet.networkId, nightPriceUsd);
        setWallet((prev) => ({
          ...prev,
          status: 'connected',
          isDemoMode: false,
          walletKey,
          walletName: snapshot.walletName,
          walletIcon: snapshot.walletIcon,
          shieldedAddress: snapshot.shieldedAddress,
          unshieldedAddress: snapshot.unshieldedAddress,
          dustAddress: snapshot.dustAddress,
          shieldedBalances: snapshot.shieldedBalances,
          unshieldedBalances: snapshot.unshieldedBalances,
          dustCapacity: snapshot.dustCapacity,
          error: null,
        }));
        setIsModalOpen(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Wallet authorization rejected.';
        setWallet((prev) => ({
          ...prev,
          status: 'error',
          error: message,
        }));
      }
    },
    [nightPriceUsd, wallet.networkId]
  );

  const enableDemoMode = useCallback(() => {
    const demo = buildDemoPortfolio(wallet.networkId, nightPriceUsd);
    setWallet((prev) => ({
      ...prev,
      status: 'connected',
      isDemoMode: true,
      walletKey: 'demo-midnight-wallet',
      walletName: demo.walletName,
      walletIcon: null,
      shieldedAddress: demo.shieldedAddress,
      unshieldedAddress: demo.unshieldedAddress,
      dustAddress: demo.dustAddress,
      shieldedBalances: demo.shieldedBalances,
      unshieldedBalances: demo.unshieldedBalances,
      dustCapacity: demo.dustCapacity,
      error: null,
    }));
    setIsModalOpen(false);
  }, [nightPriceUsd, wallet.networkId]);

  const disconnect = useCallback(() => {
    setWallet((prev) => ({
      ...INITIAL_STATE,
      networkId: prev.networkId,
    }));
  }, []);

  const disableDemoMode = useCallback(() => {
    disconnect();
  }, [disconnect]);

  const toggleDemoMode = useCallback(() => {
    if (wallet.isDemoMode) {
      disableDemoMode();
    } else {
      enableDemoMode();
    }
  }, [disableDemoMode, enableDemoMode, wallet.isDemoMode]);

  const setNetworkId = useCallback(
    (networkId: MidnightNetworkId) => {
      setWallet((prev) => {
        if (prev.isDemoMode) {
          const demo = buildDemoPortfolio(networkId, nightPriceUsd);
          return {
            ...prev,
            networkId,
            shieldedAddress: demo.shieldedAddress,
            unshieldedAddress: demo.unshieldedAddress,
            dustAddress: demo.dustAddress,
          };
        }
        return { ...prev, networkId };
      });
    },
    [nightPriceUsd]
  );

  const updateNightPrice = useCallback((priceUsd: number) => {
    if (priceUsd > 0) {
      setNightPriceUsd(priceUsd);
    }
  }, []);

  return (
    <WalletContext.Provider
      value={{
        wallet,
        discoveredWallets,
        isModalOpen,
        openModal,
        closeModal,
        rescanWallets,
        connectWallet,
        enableDemoMode,
        disableDemoMode,
        toggleDemoMode,
        disconnect,
        setNetworkId,
        updateNightPrice,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return ctx;
}
