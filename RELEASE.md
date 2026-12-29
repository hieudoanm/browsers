# Browserverless — latest build

A browser for serverless workloads built on the Servo engine: one Rust codebase,
two execution modes — headed desktop browser and headless rendering
(screenshots, automation, server API). Servo is the only browser engine — never
Chromium, CEF, Gecko, WebKit, Electron, Tauri WebView, or Playwright/ Puppeteer
as the engine.

## Download

| Platform            | Asset                                          |
| ------------------- | ---------------------------------------------- |
| Linux x86_64        | `cli-browserverless-x86_64-unknown-linux-gnu`  |
| Linux ARM64         | `cli-browserverless-aarch64-unknown-linux-gnu` |
| macOS Apple Silicon | `cli-browserverless-aarch64-apple-darwin`      |
| macOS Intel         | `cli-browserverless-x86_64-apple-darwin`       |

## Install from source

```sh
git clone https://github.com/hieudoanm/browserverless
cd browserverless
make build          # cargo build --workspace
cargo build --release -p browserverless-cli   # binary: target/release/browserverless
```

## Quick start

```sh
browserverless open https://example.com                  # headed mode
browserverless screenshot https://example.com -o shot.png
browserverless serve --bind 0.0.0.0:8080                # render API
```

## Repository layout

- `crates/browserverless-core` — Servo embedding boundary (`BrowserConfig`,
  `BrowserContext`, `Page`, `PageDelegate`)
- `crates/browserverless-headless` — offscreen rendering wrapper
  (`HeadlessBrowser`, `ScrapeResult`, `ScreenshotResult`)
- `crates/browserverless-cli` — `browserverless` binary: headed shell (winit),
  HTTP server (`serve`), MCP server (`mcp`)
- `crates/browserverless-{css,dom,gui,html,layout,network,paint,renderer,style}`
  — pure-Rust engine prototype (not workspace members)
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

- [README](https://github.com/hieudoanm/browserverless#readme)
- [Docs site](https://hieudoanm.github.io/browserverless/docs/)

## Contributing

- `make check` (test + clippy + fmt-check) before committing
- Rendering changes need golden/screenshot tests in `docs/testing.md`
- Exactly one `BrowserContext` per process (Servo is process-global)
- Server mode is a thin layer over headless mode and must use Servo
