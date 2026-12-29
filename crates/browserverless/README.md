# browserverless

The single Rust crate behind Browserverless. It produces the `browserverless`
binary and exposes the core, headless, HTTP-server, and MCP-server library
modules used by that binary.

## Layout

- `src/core.rs` — Servo embedding boundary: `BrowserError`, `BrowserConfig`,
  `BrowserContext`, `Page`, `PageDelegate`, and `PageHandle`.
- `src/headless.rs` — offscreen rendering wrapper: `HeadlessError`,
  `HeadlessConfig`, `HeadlessBrowser`, `ScrapeResult`, `ScreenshotResult`.
- `src/main.rs` — clap definition + subcommand dispatch (`open`, `headless`,
  `screenshot`, `scrape`, `memory`, `serve`, `mcp serve`).
- `src/headed.rs` — winit window + `WindowRenderingContext` headed mode.
- `src/serve.rs` — `tiny_http` server: `/api/v1/health`, `/version`,
  `/openapi.json`, `/docs`, `POST /api/v1/scrape`, `POST /api/v1/screenshot`.
- `src/mcp/` — newline-delimited JSON-RPC 2.0 over stdio and streamable HTTP:
  `protocol.rs`, `transport.rs`, `tools.rs`, `handlers.rs`, `http.rs`.
- `tests/` — integration tests plus `fixtures/` HTML pages used by
  `make screenshot`/`make gui`.
- `prototype/` — inert archived sources from the abandoned pure-Rust engine
  prototype. These files are not compiled and are not part of the Servo runtime.

## Commands

```bash
cargo build --release -p browserverless   # binary: target/release/browserverless
cargo test -p browserverless

browserverless screenshot <url> [--output f.png] [--width 1280] [--height 720] [--timeout 30000]
browserverless scrape <url> [-o page.html] [--timeout 30000]
browserverless headless <url> [--timeout 30000] [--wait 3000]
browserverless memory <url> [--timeout 30000] [--observe 5000]
browserverless serve [--bind 127.0.0.1:8080] [--port 8080] [--timeout 30000]
browserverless mcp serve [--timeout 30000]
browserverless open    # headed window (currently example.com)
```

## Notes

- Servo is process-global → the server and MCP server each own exactly one
  `HeadlessBrowser`, built lazily and serialized.
- **One `BrowserContext` per process.** Servo options are process-global and
  panic on second initialization.
- **Initial URL goes through `WebViewBuilder::url()`.** Navigating with
  `webview.load()` after build races the constellation and can produce blank
  screenshots.
- One page per context is the supported model; multi-page is unreliable.
- URL policy: only absolute `http`/`https`/`file` targets; the HTTP API
  additionally restricts to `http`/`https`.
