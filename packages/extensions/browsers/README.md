# Browserverless Companion

A browser extension scaffold for [Browserverless](https://github.com/hieudoanm/browsers).
It connects Chromium- and Firefox-family browsers to a locally running
`browserverless serve` instance and can download the active page as rendered HTML
or a PNG screenshot.

The package is intentionally small and dependency-free at runtime. It provides the
cross-browser plumbing that is easy to get wrong — dual Manifest V2/V3 builds,
background messaging, synced settings, popup/options surfaces, tests, linting,
formatting, and release packaging — so product features can be added on top.

## Features

- Manifest V3 build in `dist/v3` for current Chrome, Edge, and Firefox.
- Manifest V2 build in `dist/v2` for legacy Firefox/Chromium targets.
- Popup actions for `POST /api/v1/scrape` and `POST /api/v1/screenshot`.
- Configurable server origin, defaulting to `http://127.0.0.1:8080`.
- Least-privilege permissions: `activeTab`, `storage`, and loopback host access.
- Shared response metadata surfaced from `x-browserverless-*` headers.
- Vitest coverage for pure URL, filename, message, and base64 helpers.

## Develop

```bash
pnpm install                 # from the repository root
pnpm --filter @browsers/browser typecheck
pnpm --filter @browsers/browser test
pnpm --filter @browsers/browser lint:check
pnpm --filter @browsers/browser build
```

Run the local API server separately:

```bash
cargo run -p browsers-cli -- serve --bind 127.0.0.1:8080
```

## Install for development

- Chrome/Edge: open `chrome://extensions`, enable Developer mode, choose
  "Load unpacked", and select `packages/extensions/browsers/dist/v3`.
- Firefox: open `about:debugging`, choose "This Firefox" → "Load Temporary
  Add-on", and select `packages/extensions/browsers/dist/v3/manifest.json`.

## Package

```bash
pnpm --filter @browsers/browser package
```

Artifacts are written to `packages/extensions/browsers/download/`:

- `browserverless-companion-v2.zip`
- `browserverless-companion-v2.xpi`
- `browserverless-companion-v3.zip`
- `browserverless-companion-v3.xpi`
- `browserverless-companion-v3.crx`

Use `make lint` inside this package to run `web-ext lint` against both builds.
Both variants should report zero errors; MV3 may carry Firefox's informational
warning that `background.service_worker` is ignored in favor of the cross-browser
`background.scripts` fallback. The CRX is self-signed for local distribution;
store distribution should use the zip/xpi artifacts instead.

## Structure

```text
public/manifest/v2|v3/  browser-specific manifests
public/icons/           extension icons generated from repository branding
public/popup.html       action popup
public/options.html     extension options page
src/background/         health checks and render API proxying
src/popup/              active-tab actions and downloads
src/options/            persisted server-origin settings
src/shared/             typed messages, settings, URL/API helpers, tests
scripts/make-crx.py     self-signed CRX3 packager
Makefile                build, package, web-ext lint, clean
```
