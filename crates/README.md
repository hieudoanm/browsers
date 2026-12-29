# crates/ — browserverless Rust workspace

The Rust implementation behind Browserverless. The production runtime uses Servo
through three workspace crates; the remaining crates are an experimental
pure-Rust engine prototype and are intentionally outside the root workspace.

## Workspace members

| Crate                                                 | Kind                                | Purpose                                             |
| ----------------------------------------------------- | ----------------------------------- | --------------------------------------------------- |
| [`browserverless-cli`](browserverless-cli/)           | library + binary (`browserverless`) | Serverless browser CLI, HTTP API, and MCP server    |
| [`browserverless-core`](browserverless-core/)         | library                             | Servo-based browser integration layer               |
| [`browserverless-headless`](browserverless-headless/) | library                             | Headless browser rendering, screenshots, and scrape |

## Experimental prototype crates

These crates are preserved for reference, are **not** workspace members, and are
not part of the production Servo runtime path:

| Crate                                                 | Purpose                                                                     |
| ----------------------------------------------------- | --------------------------------------------------------------------------- |
| [`browserverless-css`](browserverless-css/)           | CSS parser and cascade: stylesheets, selectors, specificity, computed style |
| [`browserverless-dom`](browserverless-dom/)           | DOM tree data structures and mutation APIs                                  |
| [`browserverless-gui`](browserverless-gui/)           | Native windowing and event-loop integration prototype                       |
| [`browserverless-html`](browserverless-html/)         | HTML tokenizer and tree builder producing the DOM                           |
| [`browserverless-layout`](browserverless-layout/)     | Layout tree construction: box model, block/inline layout, positioning       |
| [`browserverless-network`](browserverless-network/)   | HTTP fetching, caching, and URL resolution                                  |
| [`browserverless-paint`](browserverless-paint/)       | Paint pipeline: display lists and rasterisation of layout output            |
| [`browserverless-renderer`](browserverless-renderer/) | Compositor driving layout/paint frames onto a window surface                |
| [`browserverless-style`](browserverless-style/)       | Style resolution: matching computed CSS values onto DOM nodes               |

## Layering

```text
browserverless-cli
├── headed shell ───────────┐
├── HTTP/MCP server ────────┤
└── browserverless-headless ┘
                            ↓
                  browserverless-core
                            ↓
                          Servo
```

`browserverless-core` owns the Servo boundary; consumers stay thin shells over
it and do not reimplement browser logic.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browserverless-cli -- --help
```
