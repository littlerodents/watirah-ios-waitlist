# Watirah iOS Waitlist Deployment Guide

Local preview server runs at `http://127.0.0.1:8798/`. Read live local waitlist counts and pricing-intent clicks anytime with:

```bash
cd /Users/evander/Labs/watirah-ios-waitlist && python3 server.py --stats
```

---

## Option A: Cloudflare Workers + KV (Recommended, full funnel analytics + `/api/stats`)

1. Refresh Cloudflare OAuth session (never inline secrets in files):
   ```bash
   cd /Users/evander/Labs/watirah-ios-waitlist && npx wrangler login
   ```
2. Create the KV namespace for waitlist signups and pricing click events:
   ```bash
   npx wrangler kv namespace create WAITLIST_KV
   ```
   Copy the returned `id` into `wrangler.jsonc` replacing `REPLACE_WITH_KV_NAMESPACE_ID`.
3. Set a strong admin token for `/api/stats` (entered interactively, never saved to git):
   ```bash
   npx wrangler secret put ADMIN_TOKEN
   ```
4. Deploy the static page and Worker API together:
   ```bash
   npx wrangler deploy
   ```
5. Verify live health and inspect live funnel stats:
   ```bash
   curl -sS https://watirah-ios-waitlist.<your-subdomain>.workers.dev/health
   curl -sS -H "Authorization: Bearer YOUR_ADMIN_TOKEN" https://watirah-ios-waitlist.<your-subdomain>.workers.dev/api/stats
   ```

---

## Option B: GitHub Pages + External Form Endpoint (Zero Cloudflare setup)

1. Point `window.WATIRAH_WAITLIST_ENDPOINT` in `public/index.html` to a Formspree or Web3Forms form URL before `<script src="./app.js"></script>`.
2. Create a public GitHub repository and push `main`:
   ```bash
   cd /Users/evander/Labs/watirah-ios-waitlist && gh repo create watirah-ios-waitlist --public --source=. --remote=origin --push
   ```
3. In GitHub repository Settings -> Pages, publish `public/` (via GitHub Actions artifact upload of `./public`), then share your live URL with `?src=` tags.
