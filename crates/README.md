# crates/ — browserverless Rust crate

The production Rust implementation behind Browserverless lives in
[`browserverless`](browserverless/). It contains the Servo integration boundary,
headless renderer, CLI, HTTP API, and MCP server. A separate educational
workspace crate, [`browserverless-prototype`](browserverless-prototype/),
contains the rebuilt toy rendering pipeline from Matt Brubeck's `robinson`
series.

## Layout

```text
crates/browserverless/
├── src/core.rs       # Servo embedding boundary
├── src/headless.rs   # offscreen rendering and screenshots/scrapes
├── src/main.rs       # browserverless CLI entry point
├── src/serve.rs      # HTTP API
└── src/mcp/          # MCP server
```

`crates/browserverless-prototype/` is compiled and tested as an isolated
educational crate, but it is never part of the production rendering path. Servo
is the only production engine.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browserverless -- --help
```
