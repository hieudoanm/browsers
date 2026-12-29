# AGENTS.md — packages/extensions/browsers

Browserverless Companion browser-extension workspace. The WebExtension is Vite +
TypeScript with dual Manifest V2/V3 builds; the Safari wrapper is Swift/Xcode.
Follow the repository-level `AGENTS.md` first.

## Structure

- `typescript/` — WebExtension package, Vite builds, tests, and manifests.
- `typescript/src/background/index.ts` — runtime message router; performs local
  Browserverless health/scrape/screenshot requests.
- `typescript/src/popup/index.ts` — active-tab URL detection, server health
  display, and HTML/PNG downloads.
- `typescript/src/options/index.ts` — persisted server-origin configuration.
- `typescript/src/shared/server.ts` — DOM-free URL, filename, and base64
  helpers; keep it unit-testable.
- `typescript/src/shared/messages.ts` — runtime message contracts and type
  guards; never use string-literal actions outside this file.
- `typescript/src/shared/settings.ts` — `chrome.storage.sync` access.
- `typescript/src/shared/api.ts` — HTTP calls to `/api/v1/health`, `/scrape`,
  and `/screenshot`.
- `typescript/public/manifest/v2|v3/` — per-variant manifests. Keep name,
  version, description, permissions, and Gecko metadata deliberately in sync,
  allowing only manifest-format differences.
- `swift/` — SwiftUI host app, Safari web-extension handler, Xcode project, and
  Safari-specific packaging Makefile.
- `swift/Resources/` — generated copy of `typescript/dist/v3`; do not edit it.
- `download/` — final shared artifacts.

Dependency direction is artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## Commands

Run from `packages/extensions/browsers`:

```bash
make build          # TypeScript Vite build + assemble typescript/dist/v2 + dist/v3
make package        # + download/browserverless-companion-v{2,3}.{zip,xpi,crx}
make safari         # refresh TypeScript build, copy to swift/Resources, xcodebuild
make typecheck
make test
make test-coverage
make lint-check
make format-check
```

TypeScript package commands may also run inside `typescript/` or through pnpm:

```bash
pnpm --filter @browserverless/browser typecheck
pnpm --filter @browserverless/browser test
pnpm --filter @browserverless/browser lint:check
pnpm --filter @browserverless/browser format:check
pnpm --filter @browserverless/browser build
pnpm --filter @browserverless/browser package
```

## Conventions

- Strict TypeScript, no runtime dependencies; use Web Extension APIs and browser
  primitives only. Do not add remote code, analytics, or telemetry.
- Tests live in a `__tests__/` directory beside the unit they cover.
- Keep permissions least-privilege. Loopback hosts are declared so the default
  local server works; do not broaden to `<all_urls>` without an explicit product
  requirement.
- Content scripts are intentionally absent. Prefer `activeTab` and explicit user
  actions until a page integration is actually needed.
- The server API contract mirrors the root README: scrape returns HTML,
  screenshot returns PNG, and metadata is carried in `x-browserverless-*`
  headers.
- Artifact names in `download/` are fixed as
  `browserverless-companion-v{2,3}.{zip,xpi,crx}` and
  `browserverless-companion-safari.zip`.
- Swift packaging consumes only `typescript/dist/v3`. Do not make Xcode depend
  on TypeScript sources, and do not edit generated `swift/Resources` files.
- Do not commit `.build/`, `dist/`, `download/`, `coverage/`, Safari `build/`,
  or signing key material.

## Validation

Run typecheck, coverage-enabled tests, lint, format check, build, and package
before committing changes to this package. Coverage thresholds are 80% for
statements, branches, functions, and lines. `web-ext lint` should have zero
errors; the MV3 fallback `background.scripts` entry may produce Firefox's
informational service-worker warning. On macOS, run `make safari` before
publishing artifacts.
