# AGENTS.md — browserverless-prototype

Educational toy browser engine based on Matt Brubeck's "Let's build a browser
engine!" (`robinson`) series.

## Scope

- This crate is isolated learning/reference code. It is **not** the production
  browser and must not be used by `crates/browserverless`, server mode, MCP, or
  browser-extension code.
- Do not use this crate as evidence that production rendering may bypass Servo.
  Servo remains the only production browser engine.
- Keep the implementation small, dependency-light, and close to the article
  pipeline: DOM → HTML parsing → CSS parsing → style → layout → paint.

## Commands

```bash
cargo test -p browserverless-prototype
cargo clippy -p browserverless-prototype --all-targets -- -D warnings
cargo fmt --all -- --check
cargo run -p browserverless-prototype -- \
  crates/browserverless-prototype/examples/rainbow.html \
  crates/browserverless-prototype/examples/rainbow.css \
  /tmp/browserverless-rainbow.png 240 240
```

## Conventions

- Prefer explicit parse/layout errors over silent repair; HTML5-grade error
  recovery and browser compatibility are non-goals.
- Keep unsupported web-platform features documented as limitations in
  `README.md` rather than silently adding partial compatibility.
- `network` means local file loading only; do not add HTTP fetching.
- End-to-end behavior belongs in `tests/pipeline.rs`; pixel assertions should
  use `Canvas::pixel_at` rather than image snapshots unless image comparison
  infrastructure is intentionally added.
