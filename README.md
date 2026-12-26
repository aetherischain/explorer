# Aetheris Block Explorer

Official blockchain explorer for **Aetheris (`AETH`)**, built on eIquidus (`1.103.0`) with custom dark UI, live **Node Core** version telemetry, **QuTrade (`AETH/USDT`)** price integration, claimed/pool address directory, and automatic block/peer syncing.

- **Live Explorer:** https://aetherischain.go.ro/
- **Website:** https://aetherischain.com/
- **Discord:** https://discord.gg/PykGYppcDy
- **X:** https://x.com/aetherischain
- **Core Source:** https://github.com/aetherischain/aetheris-source

---

## Features

- **Dark Mempool-Inspired Theme:** Styled via `public/css/custom.scss` + `public/js/custom.js` with responsive transaction tables, relative timestamps, shortened hashes, and a live Node Core version banner (`getnetworkinfo`).
- **QuTrade Market Sync:** Tracks live `AETH/USDT` market data (`lib/markets/qutrade.js`) and displays USD/USDT pricing in the header.
- **Claimed & Pool Addresses Directory:** Displays verified official ecosystem, DevFund, liquidity, and mining pool addresses alongside live balances on `/claimaddress` (`routes/index.js`, `lib/database.js`, `views/claim_address.pug`).
- **Hybrid PoW / PoS & Peer Discovery:** Syncs Scrypt PoW & PoS blocks, richlist (`TXOUTSET`), and connected network peers.

---

## Setup & Installation

### Requirements
- Node.js `>= 20.9`
- MongoDB `6.x+`
- Running `aetherisd` node with `txindex=1` and RPC enabled (`rpcport=25197`)

### 1. Install dependencies
```bash
git clone https://github.com/aetherischain/explorer.git
cd explorer
npm install --omit=dev
```

### 2. Configure `settings.json`
Copy the sanitized template and fill in your local credentials:
```bash
cp settings.json.template settings.json
chmod 600 settings.json
```
Replace all `<...>` placeholders in `settings.json`:
- `dbsettings.user` / `dbsettings.password` — MongoDB credentials for `explorerdb`
- `wallet.username` / `wallet.password` — matching `rpcuser` / `rpcpassword` from `aetheris.conf`
- `plugins.plugin_secret_code` — random secret string (`openssl rand -hex 24`)

*(Never commit `settings.json` — it is excluded by `.gitignore`.)*

### 3. Initial Sync & Start
```bash
node --stack-size=10000 scripts/sync.js index update
npm run sync-markets
npm run sync-peers
npm run start-pm2
```

### 4. Cron Sync (Recommended)
```cron
* * * * * cd /path/to/explorer && /usr/bin/flock -n /tmp/aeth_blocks.lock npm run sync-blocks > /dev/null 2>&1
*/2 * * * * cd /path/to/explorer && /usr/bin/flock -n /tmp/aeth_markets.lock npm run sync-markets > /dev/null 2>&1
*/5 * * * * cd /path/to/explorer && /usr/bin/flock -n /tmp/aeth_peers.lock npm run sync-peers > /dev/null 2>&1
```

---

## License

MIT License — see [LICENSE](./LICENSE). Based on [eIquidus](https://github.com/team-exor/eiquidus).
