# Adding the CI workflow

The CI workflow is not included in this initial commit because the `gh` CLI
token used to create the repo did not have the `workflow` scope.

To add it, run **one** of the following:

## Option A — refresh `gh` and push the workflow

```bash
gh auth refresh -s workflow -h github.com
# (approve in the browser)

cat > .github/workflows/ci.yml <<'YAML'
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run build
        env:
          GEMINI_API_KEY: ""
          UPSTASH_REDIS_REST_URL: ""
          UPSTASH_REDIS_REST_TOKEN: ""
          RATELIMIT_SALT: ""

  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm audit --audit-level=high --omit=dev || true

  secret-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

  codeql:
    runs-on: ubuntu-latest
    permissions:
      security-events: write
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with:
          languages: javascript-typescript
      - uses: github/codeql-action/analyze@v3
YAML

git add .github/workflows/ci.yml
git commit -m "Add CI workflow (build, audit, gitleaks, CodeQL)"
git push
```

## Option B — paste it via the GitHub web UI

1. Go to https://github.com/asim266/strategy-replicator/actions/new
2. Paste the YAML from Option A's heredoc
3. Commit through the UI

After the workflow is added, **delete this file** (`.github/ADD_WORKFLOW.md`) — it's only needed once.
