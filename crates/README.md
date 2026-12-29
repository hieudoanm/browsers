# crates/ — browserverless Rust workspace

The Rust workspace behind the browser engine and shell — parsing, layout, paint
and networking pipelines plus CLI/headless front-ends.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                                                 | Kind                                | Purpose                                                                     |
| ----------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| [`browserverless-cli`](browserverless-cli/)           | library + binary (`browserverless`) | Serverless browser CLI powered by Servo                                     |
| [`browserverless-core`](browserverless-core/)         | library                             | Servo-based browser integration layer                                       |
| [`browserverless-css`](browserverless-css/)           | library                             | CSS parser and cascade: stylesheets, selectors, specificity, computed style |
| [`browserverless-dom`](browserverless-dom/)           | library                             | DOM tree data structures and mutation APIs shared across the engine         |
| [`browserverless-gui`](browserverless-gui/)           | library                             | Native windowing and event loop integration for the browser shell           |
| [`browserverless-headless`](browserverless-headless/) | library                             | Headless browser rendering and screenshots                                  |
| [`browserverless-html`](browserverless-html/)         | library                             | HTML tokenizer and tree builder producing the DOM                           |
| [`browserverless-layout`](browserverless-layout/)     | library                             | Layout tree construction: box model, block/inline layout, positioning       |
| [`browserverless-network`](browserverless-network/)   | library                             | HTTP fetching, caching and URL resolution                                   |
| [`browserverless-paint`](browserverless-paint/)       | library                             | Paint pipeline: display lists and rasterisation of layout output            |
| [`browserverless-renderer`](browserverless-renderer/) | library                             | Compositor driving layout/paint frames onto the window surface              |
| [`browserverless-style`](browserverless-style/)       | library                             | Style resolution: matching computed CSS values onto DOM nodes               |

## Layering

```
browserverless-cli      ──┐
browserverless-headless ──┘
```

`browserverless-core` owns the shared logic; consumers stay thin shells over it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browserverless-cli   # run the CLI
```
