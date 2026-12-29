# AGENTS.md — browserverless

Single Rust crate producing the `browserverless` executable and containing the
Servo embedding boundary, headless renderer, HTTP server, and MCP server as
library modules.

## Layout

- `src/core.rs` — `BrowserError`, `BrowserConfig`, `BrowserContext`, `Page`,
  `PageDelegate`, `PageHandle`. Everything Servo-shaped lives here; other
  modules must consume project-level types rather than raw Servo types.
- `src/headless.rs` — `HeadlessError`, `HeadlessConfig`, `HeadlessBrowser`,
  `ScrapeResult`, `ScreenshotResult`. Keep this module free of CLI/socket
  concerns.
- `src/main.rs` — clap `Cli`/`Commands`/`McpCommand` + dispatch. Keep the
  entrypoint thin: parse flags, build `HeadlessConfig`, call into library
  modules.
- `src/headed.rs` — headed mode (winit + `WindowRenderingContext`).
- `src/serve.rs` — HTTP server on `tiny_http`: routing, JSON body parsing (64
  KiB cap), `x-browserverless-*` metadata headers, request logging.
- `src/mcp/` — MCP server: `protocol.rs` (JSON-RPC types), `transport.rs`
  (`FrameReader`, 8 MiB cap, EOF-without-newline tolerance), `tools.rs`
  (`browserverless_scrape|screenshot|version`), `handlers.rs` (`Renderer`
  trait + `ServeRenderer` holding `Mutex<Option<HeadlessBrowser>>`), `http.rs`.
- `tests/` — `serve_api.rs`, `mcp.rs`, `mcp_render.rs`, `headless_rendering.rs`;
  `tests/fixtures/` — HTML pages for manual runs.
- `prototype/` — archived pure-Rust engine prototype sources. They are inert,
  uncompiled, and must not be reintroduced into the production runtime.

## Commands

```bash
cargo build --release -p browserverless   # binary: target/release/browserverless
cargo test -p browserverless
```

## Conventions

- `[[bin]] name = "browserverless"` and package name `browserverless` are
  product contracts.
- Keep Servo types inside `core.rs`. Errors are explicit via `thiserror`; never
  `unwrap()` in library code paths.
- The initial navigation URL **must** be passed to `WebViewBuilder::url()` — do
  not call `webview.load()` later; that race is documented in the architecture
  docs.
- `render_url_best_effort` is the shared internal path for scrape/screenshot —
  route new render consumers through it rather than duplicating the
  navigate→wait→settle sequence.
- MCP transport rules are contractual: stdout carries only protocol frames,
  diagnostics go to stderr; frames cap at 8 MiB; requests without `id` are
  notifications and must never be answered; tool failures return `isError`,
  protocol failures return JSON-RPC errors.
- One `HeadlessBrowser` per process — `ServeRenderer` builds it lazily behind a
  mutex; do not construct a second one per tool call (Servo panics on re-init).
- HTTP API: only `http`/`https` URLs, JSON error bodies, metadata headers on
  200s. New endpoints must preserve the `x-browserverless-*` header contract.

## Validation

- `cargo test -p browserverless`. Tests that need a real browser are
  consolidated into single integration tests per file (Servo is process-global).
