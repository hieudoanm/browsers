# AGENTS.md — browserverless-core

Library crate that owns the Servo embedding boundary. Everything Servo-shaped
lives here; consumers (`browserverless-headless`, `browserverless-cli`) never
import `servo` types directly.

## Layout

- `src/lib.rs` — `BrowserError`, `BrowserConfig`, `BrowserContext`, `Page`,
  `PageDelegate`, `PageHandle` (single file by design; the Servo surface is
  small but subtle).

## Commands

```bash
cargo build -p browserverless-core
cargo test -p browserverless-core
```

## Conventions

- Keep this crate free of CLI/HTTP concerns — no clap, no tiny_http, no
  process-level config. It is a library, not an application.
- Errors are explicit via `BrowserError` (`thiserror`); never `unwrap()` in
  library code paths.
- The initial navigation URL **must** be passed to `WebViewBuilder::url()` — do
  not "fix" this by calling `webview.load()` later; that race is documented in
  `https://hieudoanm.github.io/browserverless/docs/project/architecture/`.

## Validation

- `cargo test -p browserverless-core`. Servo is process-global: assume exactly
  one `BrowserContext` exists per process. Tests that need a browser must share
  one test function.
