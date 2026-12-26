# AGENTS.md — packages/extensions/browsers

Browserverless Companion browser extension. TypeScript, dual Manifest V2/V3
builds, esbuild bundling, vitest, eslint, and web-ext packaging. Follow the
repository-level `AGENTS.md` first.

## Structure

- `src/background/index.ts` — runtime message router; performs local
  Browserverless health/scrape/screenshot requests.
- `src/popup/index.ts` — active-tab URL detection, server health display, and
  HTML/PNG downloads.
- `src/options/index.ts` — persisted server-origin configuration.
- `src/shared/server.ts` — DOM-free URL, filename, and base64 helpers; keep it
  unit-testable.
- `src/shared/messages.ts` — runtime message contracts and type guards; never
  use string-literal actions outside this file.
- `src/shared/settings.ts` — `chrome.storage.sync` access.
- `src/shared/api.ts` — HTTP calls to `/api/v1/health`, `/scrape`, and
  `/screenshot`.
- `public/manifest/v2|v3/` — per-variant manifests. Keep name, version,
  description, permissions, and Gecko metadata deliberately in sync, allowing
  only manifest-format differences.

## Commands

```bash
pnpm --filter @browsers/browser typecheck
pnpm --filter @browsers/browser test
pnpm --filter @browsers/browser lint:check
pnpm --filter @browsers/browser format:check
pnpm --filter @browsers/browser build
pnpm --filter @browsers/browser package
make lint     # web-ext lint both dist variants, from this directory
```

## Conventions

- Runtime code stays dependency-free; use Web Extension APIs and browser
  primitives only. Do not add remote code, analytics, or telemetry.
- Keep permissions least-privilege. Loopback hosts are declared so the default
  local server works; do not broaden to `<all_urls>` without an explicit product
  requirement.
- Content scripts are intentionally absent. Prefer `activeTab` and explicit user
  actions until a page integration is actually needed.
- The server API contract mirrors the root README: scrape returns HTML,
  screenshot returns PNG, and metadata is carried in `x-browserverless-*`
  headers.
- Artifact names in `download/` are fixed as
  `browserverless-companion-v{2,3}.{zip,xpi}` and
  `browserverless-companion-v3.crx`.
- Do not commit `.build/`, `dist/`, `download/`, `coverage/`, or CRX key material.

## Validation

Run typecheck, tests, lint, format check, build, and `make lint` before
committing changes to this package. `web-ext lint` should have zero errors; the
MV3 fallback `background.scripts` entry may produce Firefox's informational
service-worker warning. Packaging should produce all five release artifacts.
