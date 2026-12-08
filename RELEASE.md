# Browserverless — latest build

A lightweight browser built on the Servo engine: one Rust codebase, two
execution modes — headed desktop browser and headless rendering
(screenshots, automation, server API). Servo is the only browser engine —
never Chromium, CEF, Gecko, WebKit, Electron, Tauri WebView, or Playwright/
Puppeteer as the engine.

## Download

| Platform            | Asset                                    |
| ------------------- | ---------------------------------------- |
| Linux x86_64        | `cli-browsers-x86_64-unknown-linux-gnu`  |
| Linux ARM64         | `cli-browsers-aarch64-unknown-linux-gnu` |
| macOS Apple Silicon | `cli-browsers-aarch64-apple-darwin`      |
| macOS Intel         | `cli-browsers-x86_64-apple-darwin`       |

## Install from source

```sh
git clone https://github.com/hieudoanm/browsers
cd browsers
make build          # cargo build --workspace
cargo build -p browsers-cli   # binary: target/release/browserverless
```

## Quick start

```sh
browserverless https://example.com          # headed mode
browserverless --headless https://example.com -o shot.png
browserverless-server --bind 0.0.0.0:8080   # render API
```

## Repository layout

- `crates/browsers-core` — Servo embedding boundary (`BrowserConfig`,
  `BrowserContext`, `Page`, `PageDelegate`)
- `crates/browsers-headless` — offscreen rendering wrapper
  (`HeadlessBrowser`, `ScrapeResult`, `ScreenshotResult`)
- `crates/browsers-cli` — `browserverless` binary: headed shell (winit),
  HTTP server (`serve`), MCP server (`mcp`)
- `crates/browsers-{css,dom,gui,html,layout,network,paint,renderer,style}` —
  pure-Rust engine prototype (not workspace members)
- `packages/landing` — Next.js static site + docs → GitHub Pages
- `docs/` — full design guide (vision, product, technology, modes, features,
  testing, operations, development, phases, platform, agent workflow)
- `Makefile` — `build`/`test`/`clippy`/`screenshot`/`gui`/`bench` targets

## Commands

```bash
make build          # cargo build --workspace
make test           # cargo test --workspace
make clippy         # clippy -D warnings
make check          # test + clippy + fmt-check
make screenshot     # headless screenshot of a fixture page
make gui            # headed browser on a fixture page
```

## Documentation

- [README](https://github.com/hieudoanm/browsers#readme)
- [Docs site](https://hieudoanm.github.io/browsers/docs/)

## Contributing

- `make check` (test + clippy + fmt-check) before committing
- Rendering changes need golden/screenshot tests in `docs/testing.md`
- Exactly one `BrowserContext` per process (Servo is process-global)
- Server mode is a thin layer over headless mode and must use Servo
