# Privacy

This is a mirror of the in-app `/privacy` page for visibility on GitHub.

## What we do not store

- Prompts, outputs, BYOK keys, IP addresses, user accounts, analytics events.

## What we temporarily store

To enforce the free-tier daily quota, the server stores:

```
key:   "rl:<UTC-date>:<sha256(ip + "|" + salt + ":" + UTC-date)[0..32]>"
value: integer count
TTL:   86400 seconds
```

- The hash is irreversible.
- The salt rotates daily, so identifiers cannot be linked across days.
- Redis (Upstash) destroys the key after 24 hours.
- BYOK requests do not touch the rate limiter.

## Upstream providers

When you generate code, your prompt is forwarded once to **one of**:

- Google Gemini (free tier)
- Anthropic Claude (BYOK)
- OpenAI (BYOK)

Their privacy policies govern handling on their side. We are not responsible for those.

## Source of truth

If this document and the source code disagree, the **code** is authoritative.
The relevant files:

- [`lib/ratelimit.ts`](lib/ratelimit.ts) — exactly what is hashed and stored
- [`app/api/generate/route.ts`](app/api/generate/route.ts) — request flow
- [`lib/llm/*.ts`](lib/llm/) — upstream calls

Open an issue if you find a divergence.
