# Strategy Replicator

> Describe a trading strategy in plain English. Get a runnable Python backtest using free public OHLCV data.

**Public, open-source, no-data-stored experiment. Use at your own risk. Not financial advice.**

---

## What it does

You type something like:

> *Buy gold (GC=F) when its 50-day SMA crosses above the 200-day SMA. Sell when it crosses below. Backtest from 2010 to today.*

The app sends that to an LLM with a strict system prompt that constrains output to:

- A single runnable Python file
- Free public OHLCV data only (Yahoo Finance via `yfinance`, Stooq via `pandas-datareader`)
- Open-source libraries only (`pandas`, `numpy`, `matplotlib`, optionally `vectorbt`)
- A standard metrics block (CAGR, Sharpe, Max Drawdown, Win Rate, total trades)
- An equity-curve PNG

You **download or copy** the script and **run it locally**. The server never executes generated code.

---

## Two modes

| Mode | LLM | Daily limit | Cost |
|---|---|---|---|
| **Free tier** | Gemini 2.5 Flash | 2 req / day per IP | Free |
| **BYOK** | Your own Claude (Opus 4.7) or OpenAI key | Unlimited | Whatever your account is billed |

BYOK keys are sent over HTTPS, used once, and discarded. Never stored, never logged.

---

## Privacy at a glance

- **No accounts, no analytics, no third-party trackers.**
- **No prompt or output is stored.**
- The free tier rate-limit uses a SHA-256 hash of your IP with a daily-rotating salt, stored in Redis with a 24h TTL. Cannot be reversed; cannot be linked across days.
- BYOK keys are never persisted.

Full policy: [/privacy](app/privacy/page.tsx) · [/terms](app/terms/page.tsx) · [SECURITY.md](SECURITY.md)

---

## Self-host / deploy

### 1. Get free credentials

- **Gemini key (free):** https://aistudio.google.com/apikey
- **Upstash Redis (free tier):** https://upstash.com → create a Redis DB → copy REST URL + token

### 2. Configure environment

Copy `.env.example` to `.env.local` for local dev, or set these on your host (Vercel recommended):

```env
GEMINI_API_KEY=...
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
RATELIMIT_SALT=$(openssl rand -hex 32)
DEFAULT_DAILY_QUOTA=2
```

If you leave `GEMINI_API_KEY` or the Upstash vars empty, the free tier is **disabled** (fail-safe). The app still works in BYOK-only mode.

### 3. Run

```bash
npm install
npm run dev
```

### 4. Deploy

```bash
# Vercel
npx vercel --prod
```

Set the env vars in Vercel's project settings before the first deploy.

---

## Architecture

```
Browser ──[HTTPS]──> Next.js API route /api/generate
                          │
                          ├─ validate prompt (length, type)
                          ├─ rate-limit (hashed IP + 24h TTL)  ← free tier only
                          └─ adapter
                                ├─ Gemini  (server env key)     [free tier]
                                ├─ Claude  (user-supplied key)  [BYOK]
                                └─ OpenAI  (user-supplied key)  [BYOK]
```

Code execution happens **on the user's machine**, never on the server.

---

## Security model

See [SECURITY.md](SECURITY.md) for the full threat model. Highlights:

- API keys are **never** in the repo, never sent to the browser, never logged.
- BYOK keys are scrubbed from memory after the upstream call.
- Strict CSP, HSTS, no inline scripts, same-origin API.
- Input validation: 4 KB max prompt, 16 KB max body, 60s request timeout.
- Generated code is **never executed server-side**.
- No telemetry, no third-party JS.
- Pre-commit secret scan; `npm audit` and CodeQL in CI.

---

## Stack

- Next.js 15 (App Router) · TypeScript · Tailwind CSS
- Upstash Redis (rate limiter)
- Provider SDKs: direct REST calls (no extra deps for keys to leak through)

---

## License

[MIT](LICENSE) · Author: [@asim266](https://github.com/asim266)
