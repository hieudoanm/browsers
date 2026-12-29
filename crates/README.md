# crates/ — browserverless Rust crate

The Rust implementation behind Browserverless lives in one workspace crate:
[`browserverless`](browserverless/). It contains the Servo integration boundary,
headless renderer, CLI, HTTP API, and MCP server.

## Layout

```text
crates/browserverless/
├── src/core.rs       # Servo embedding boundary
├── src/headless.rs   # offscreen rendering and screenshots/scrapes
├── src/main.rs       # browserverless CLI entry point
├── src/serve.rs      # HTTP API
├── src/mcp/          # MCP server
└── prototype/        # archived pure-Rust engine prototype sources (inert)
```

`prototype/` is not compiled, is not a workspace crate, and must not be used as
a second browser engine. Servo is the only production engine.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browserverless -- --help
```
