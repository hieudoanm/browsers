# Browserverless Companion

A browser extension workspace for
[Browserverless](https://github.com/hieudoanm/browserverless). It connects
Chromium-, Firefox-, and Safari-family browsers to a locally running
`browserverless serve` instance and can download the active page as rendered
HTML or a PNG screenshot.

The TypeScript package is intentionally small and dependency-free at runtime.
The workspace isolates WebExtension build ownership from Safari packaging:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## Features

- Manifest V3 build in `typescript/dist/v3` for current Chrome, Edge, and
  Firefox.
- Manifest V2 build in `typescript/dist/v2` for legacy Firefox/Chromium targets.
- Swift/Xcode Safari wrapper in `swift/`.
- Popup actions for `POST /api/v1/scrape` and `POST /api/v1/screenshot`.
- Configurable server origin, defaulting to `http://127.0.0.1:8080`.
- Least-privilege permissions: `activeTab`, `storage`, and loopback host access.
- Shared response metadata surfaced from `x-browserverless-*` headers.
- Vitest coverage with 80% thresholds for statements, branches, functions, and
  lines.

## Develop

Run from `packages/extensions/browsers`:

```bash
make typecheck       # tsc --noEmit
make test            # vitest
make test-coverage   # vitest with coverage thresholds
make lint-check      # eslint
make format-check    # prettier
make build           # Vite build + assemble typescript/dist/v2 and dist/v3
make package         # zip + xpi + crx → download/
make safari          # macOS: refresh dist/v3 and package the Safari wrapper
```

The same package commands are available through pnpm:

```bash
pnpm --filter @browserverless/browser typecheck
pnpm --filter @browserverless/browser test
pnpm --filter @browserverless/browser lint:check
pnpm --filter @browserverless/browser build
pnpm --filter @browserverless/browser package
```

Run the local API server separately:

```bash
cargo run -p browserverless-cli -- serve --bind 127.0.0.1:8080
```

## Install for development

- Chrome/Edge: open `chrome://extensions`, enable Developer mode, choose "Load
  unpacked", and select `packages/extensions/browsers/typescript/dist/v3`.
- Firefox: open `about:debugging`, choose "This Firefox" → "Load Temporary
  Add-on", and select
  `packages/extensions/browsers/typescript/dist/v2/manifest.json`.
- Safari: run `make safari`, open the packaged app once, then enable the
  extension in Safari → Settings → Extensions.

## Package

```bash
make package
```

Artifacts are written to `packages/extensions/browsers/download/`:

- `browserverless-companion-v2.zip`
- `browserverless-companion-v2.xpi`
- `browserverless-companion-v2.crx`
- `browserverless-companion-v3.zip`
- `browserverless-companion-v3.xpi`
- `browserverless-companion-v3.crx`

`make safari` additionally writes `browserverless-companion-safari.zip`. CRX
packaging uses the locally installed Chrome binary when available. Store
distribution should use the zip/xpi artifacts instead.

## Structure

```text
typescript/
  Makefile               MV2/MV3 build + zip/xpi/crx packaging
  vite.config.mts        ENTRY=background plus popup/options UI builds
  vitest.config.mts      jsdom tests + 80% coverage thresholds
  options.html           settings entry (→ src/options/index.ts)
  popup.html             action popup entry (→ src/popup/index.ts)
  public/manifest/{v2,v3}/manifest.json
  public/icons/          extension icons generated from repository branding
  src/
    background/index.ts  runtime messaging + local render API proxying
    popup/index.ts       active-tab actions and artifact downloads
    options/index.ts     persisted server-origin settings
    shared/              typed messages, settings, API, URL/base64 helpers
    **\/__tests__/       tests beside the units they cover
  dist/v2 dist/v3        assembled extensions (gitignored)
swift/
  Makefile               Safari .app/.appex packaging
  project.yml            xcodegen source for the Xcode project
  App/                   SwiftUI host app
  Handler/               SafariWebExtensionHandler
  Resources/             generated copy of typescript/dist/v3 — do not edit
download/                final shared artifacts (gitignored)
```

Dependency direction is one-way and artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.
