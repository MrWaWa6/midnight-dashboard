# MidnightPulse — Midnight Network Analytics & ZK Portfolio Dashboard

A dark-mode DexScreener-style analytics terminal and portfolio tracker built specifically for the **Midnight Network** ecosystem.

## Core Capabilities
- **Midnight Wallet Connector (`@midnightntwrk/dapp-connector-api`)**: Scans `window.midnight` for Lace, 1AM, and CAIP-372 Midnight wallets, reads Shielded, Unshielded, and DUST capacity balances, and includes a built-in **Demo Wallet Mode** for instant previews.
- **Live Network Pulse Bar**: Real-time `$NIGHT` & `$wADA` CoinGecko pricing plus Midnight Explorer / Indexer GraphQL telemetry with resilient fallbacks.
- **DexScreener-Style Pool Explorer**: Filterable, sortable pools across Nightshade, Ascend, and GalaxySwap with star-to-watchlist persistence, sparklines, and a **Live Whale & ZK Activity Feed**.
- **Interactive Pair Detail Drawer**: TradingView `lightweight-charts` candlestick/line + volume charts (`15m`, `1H`, `4H`, `1D`, `7D`), **Swap & DUST Fee Estimator**, buy/sell & ZK shielded ratios, and a public contract interaction feed with explicit zero-knowledge privacy boundaries.
- **Power-User Tools**: One-click **Portfolio CSV Export**, local **Price & DUST Alerts**, and a **MidnightPulse Pro** tier blueprint ready for Stripe/crypto monetization.

---

## Deploying to Vercel for Free (and Connecting a Custom Domain)

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial MidnightPulse release"
git branch -M main
git remote add origin https://github.com/<your-username>/midnight-analytics.git
git push -u origin main
```

### 2. Deploy on Vercel ($0 Hobby Tier)
1. Sign in at [vercel.com](https://vercel.com) with GitHub.
2. Click **Add New → Project** and select `midnight-analytics`.
3. (Optional) Add environment variables from `.env.example` under **Environment Variables** (`MIDNIGHT_INDEXER_URL`, `BLOCKFROST_PROJECT_ID`, `MIDNIGHT_EXPLORER_API_KEY`).
4. Click **Deploy**. You will receive a live `.vercel.app` URL automatically.

### 3. Connect Your Custom Subdomain (e.g., `analytics.midnightnews.com`)
1. In Vercel, open your project → **Settings → Domains** and enter `analytics.midnightnews.com`.
2. Vercel will display a **CNAME** DNS record (typically pointing `analytics` → `cname.vercel-dns.com`).
3. In your domain registrar's DNS settings (Namecheap, Cloudflare, GoDaddy, etc.), add that CNAME record.
4. Once propagated, Vercel provisions free SSL/HTTPS automatically.

---

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.
