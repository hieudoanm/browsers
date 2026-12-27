# crates/ — browsers Rust workspace

The Rust workspace behind the browser engine and shell — parsing, layout, paint
and networking pipelines plus CLI/headless front-ends.

Members of the root Cargo workspace. Clients (CLI, desktop, extensions, landing)
never reimplement shared logic — they consume these crates.

| Crate                                     | Kind                                | Purpose                                                                     |
| ----------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------- |
| [`browsers-cli`](browsers-cli/)           | library + binary (`browserverless`) | Lightweight browser CLI powered by Servo                                    |
| [`browsers-core`](browsers-core/)         | library                             | Servo-based browser integration layer                                       |
| [`browsers-css`](browsers-css/)           | library                             | CSS parser and cascade: stylesheets, selectors, specificity, computed style |
| [`browsers-dom`](browsers-dom/)           | library                             | DOM tree data structures and mutation APIs shared across the engine         |
| [`browsers-gui`](browsers-gui/)           | library                             | Native windowing and event loop integration for the browser shell           |
| [`browsers-headless`](browsers-headless/) | library                             | Headless browser rendering and screenshots                                  |
| [`browsers-html`](browsers-html/)         | library                             | HTML tokenizer and tree builder producing the DOM                           |
| [`browsers-layout`](browsers-layout/)     | library                             | Layout tree construction: box model, block/inline layout, positioning       |
| [`browsers-network`](browsers-network/)   | library                             | HTTP fetching, caching and URL resolution                                   |
| [`browsers-paint`](browsers-paint/)       | library                             | Paint pipeline: display lists and rasterisation of layout output            |
| [`browsers-renderer`](browsers-renderer/) | library                             | Compositor driving layout/paint frames onto the window surface              |
| [`browsers-style`](browsers-style/)       | library                             | Style resolution: matching computed CSS values onto DOM nodes               |

## Layering

```
browsers-cli      ──┐
browsers-headless ──┘
```

`browsers-core` owns the shared logic; consumers stay thin shells over it.

## Commands

```bash
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browsers-cli   # run the CLI
```
