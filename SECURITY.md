# Security Policy

## Reporting a vulnerability

Open a **private security advisory** on GitHub:
https://github.com/asim266/strategy-replicator/security/advisories/new

Or open a regular issue tagged `security` if the issue is low-severity.

Please do **not** disclose vulnerabilities publicly until they have been addressed.

---

## Threat model

The hosted instance is a free, public, best-effort service. The threat model below documents what the service tries to defend against and what it explicitly does *not*.

### In scope (defended)

| # | Threat | Mitigation |
|---|---|---|
| T1 | Default Gemini key extraction by client | Key only in server env; never sent to browser; not in source. |
| T2 | BYOK key leakage via logs / storage | Keys never written to disk. Not in request logs. Not held beyond the upstream call. UI clears the input on success. |
| T3 | Prompt log harvesting | API route does not log request bodies. Only error type/code is logged. |
| T4 | Free-tier abuse / quota exhaustion | Per-IP rate limit (default 2/day). Hashed IP + daily-rotating salt. 24h Redis TTL. Fail-safe: if Upstash is unconfigured, default tier is disabled. |
| T5 | XSS via generated code rendered in UI | Code rendered inside `<pre><code>` text node — never `dangerouslySetInnerHTML`, never `eval`. CSP blocks inline scripts. |
| T6 | Server-side execution of attacker-crafted Python | The server **never** executes generated code. Only LLM text is returned. |
| T7 | Body-size DoS | 16 KB max body, 4 KB max prompt, JSON content-type required. |
| T8 | Long-running upstream calls | 60-second AbortController timeout on every LLM call. |
| T9 | Clickjacking / mixed content / sniffing | `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, HSTS, strict CSP. |
| T10 | Credential commit to repo | `.gitignore` blocks `.env*`; CI runs `gitleaks` on every push and PR. |
| T11 | Vulnerable dependencies | `npm audit` + Dependabot + CodeQL in CI. |
| T12 | Cross-site request from another origin | API only accepts `application/json`; same-origin via Next.js defaults; no CORS allow-list. |

### Out of scope

- **Malicious prompts that elicit malicious code.** The system prompt restricts output to backtests of public data and refuses out-of-scope requests, but LLMs are not a security boundary. Treat all generated code as untrusted — review before running.
- **Trading losses, financial damages.** This is a code-generation tool. See [TERMS](app/terms/page.tsx).
- **Network-level DDoS.** Mitigation depends on the host (Vercel / Cloudflare).
- **Determined free-tier evasion** (rotating IPs, residential proxies). Quota exists for casual fairness, not as a paywall.

### Cryptographic notes

- Rate-limit hashing: `SHA-256(ip + "|" + salt + ":" + UTC_DATE)`, truncated to 32 hex chars. The salt is loaded from `RATELIMIT_SALT` (≥ 32 random bytes). Because the salt is concatenated with the date, hashes do not correlate across days.
- The salt itself **must not** be committed. Rotate it periodically by changing the env var.

### Operational hygiene

- Use Vercel project-scoped env vars (or your host's secret store). Do not export secrets to client-side `NEXT_PUBLIC_*` vars.
- Rotate `GEMINI_API_KEY` and `RATELIMIT_SALT` if you suspect exposure.
- Pin dependencies and review Dependabot PRs before merging.

---

## Hardening checklist for self-hosters

- [ ] `.env.local` exists locally and is in `.gitignore` (verify with `git check-ignore .env.local`).
- [ ] Real keys live only in your hosting platform's secret store, never in commits.
- [ ] `RATELIMIT_SALT` is ≥ 32 bytes random (`openssl rand -hex 32`).
- [ ] `gitleaks` workflow passes on every push.
- [ ] CSP headers verified after deploy (`curl -I https://your-domain | grep -i content-security`).
- [ ] No analytics or third-party scripts re-introduced.
