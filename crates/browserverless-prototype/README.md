# browserverless-prototype

An educational toy browser rendering pipeline rebuilt from Matt Brubeck's
["Let's build a browser engine!"](https://limpet.net/mbrubeck/2014/08/08/toy-layout-engine-1.html)
series (the `robinson` project).

This crate is **not** the production Browserverless browser. It is an isolated,
deliberately small learning implementation kept next to the Servo embedder for
experimentation and comparison. The production CLI, HTTP server, and MCP server
in `crates/browserverless` continue to render exclusively through Servo.

## Pipeline

```text
HTML string ──parse──▶ DOM ──┐
                             ├──▶ style tree ─▶ layout tree ─▶ display list ─▶ canvas ─▶ PNG
CSS string ───parse──▶ rules ┘
```

The modules follow the article series:

| Module     | Responsibility                                          |
| ---------- | ------------------------------------------------------- |
| `dom`      | DOM nodes, elements, attributes, text, comments         |
| `html`     | small strict HTML parser                                |
| `css`      | simple selectors, declarations, px lengths, hex colors  |
| `style`    | selector matching and specificity-based cascade         |
| `layout`   | block box construction and block width/position solving |
| `paint`    | display-list construction and software rasterization    |
| `renderer` | end-to-end HTML+CSS pipeline and PNG encoding           |
| `network`  | local text-file loading only; no HTTP/networking        |

## Deliberate limitations

This is a teaching engine, not a web-compatible engine. It intentionally does
not implement the HTML5 error-recovery algorithm, document type declarations,
entities, CSS comments or combinators, shorthand expansion, inheritance,
inline/text layout, JavaScript, images, fonts, networking, or security
isolation.

Malformed input returns parse errors instead of being repaired. Inline boxes use
the same coarse layout approximation as the tutorial. Do not use this crate for
production rendering, untrusted input, or the serverless browser API.

## Run the example

From the repository root:

```bash
cargo run -p browserverless-prototype -- \
  crates/browserverless-prototype/examples/rainbow.html \
  crates/browserverless-prototype/examples/rainbow.css \
  /tmp/browserverless-rainbow.png \
  240 240
```

The output is a 240×240 PNG containing the nested rainbow rectangles used in the
tutorial series.

CLI usage:

```text
browserverless-prototype <input.html> <input.css> <output.png> [width height]
```

The default viewport is 800×600. Input files are local UTF-8 text files; the
prototype intentionally has no URL fetching.

## Library example

```rust
use browserverless_prototype::renderer;

let canvas = renderer::render(
    "<div class=\"box\"></div>",
    ".box { display: block; width: 100px; height: 100px; background: #ff0000; }",
    240,
    240,
)?;
# Ok::<(), browserverless_prototype::renderer::RenderError>(())
```

## Validation

```bash
cargo test -p browserverless-prototype
cargo clippy -p browserverless-prototype --all-targets -- -D warnings
cargo fmt --all -- --check
```
