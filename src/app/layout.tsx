import type { Metadata } from 'next';
import { WalletProvider } from '@/context/WalletContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'MidnightPulse — Midnight Network Analytics & ZK Portfolio',
  description:
    'Real-time DexScreener-style liquidity pool explorer and Midnight Network portfolio tracker with Shielded, Unshielded, and DUST telemetry.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#06080f] font-sans text-slate-100 antialiased selection:bg-violet-500/30 selection:text-violet-100">
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
