# Contributing

Thanks for the interest! This is a small public project — issues and PRs are welcome.

## Ground rules

- **Never commit a real API key.** `.env*` is git-ignored; `gitleaks` runs in CI. If you suspect you committed one, rotate it immediately and force-push a clean history (open an issue first).
- **No telemetry, no analytics, no third-party JS.** That is a hard constraint, not a preference.
- **No server-side execution of LLM-generated code.** Don't add it.
- Keep the dependency surface small. Every new dep is a key-leak vector.

## Dev loop

```bash
npm install
cp .env.example .env.local   # fill in or leave blank for BYOK-only
npm run dev
```

## Before opening a PR

```bash
npm run typecheck
npm run lint
npm run build
```

## Reporting security issues

See [SECURITY.md](SECURITY.md). Please do not file public issues for vulnerabilities.
