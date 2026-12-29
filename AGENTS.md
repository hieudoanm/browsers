# AGENTS.md — browserverless

Serverless browser application powered by Servo — one production Rust codebase,
one production browser engine, two execution modes: headed and headless. This
file is the agent entry point; the full design guide lives in `docs/` (see the
index at the bottom).

## Layout

- `crates/browserverless` — the production Rust crate: `src/core.rs` is the
  Servo embedding boundary (`BrowserConfig`, `BrowserContext`, `Page`),
  `src/headless.rs` is the offscreen rendering wrapper, and the binary/library
  modules provide the headed shell (winit), HTTP server (`serve`), and MCP
  server (`mcp`).
- `crates/browserverless-prototype/` — isolated educational toy rendering
  pipeline rebuilt from Matt Brubeck's `robinson` series; never used by the
  production browser.
- `packages/landing` — Next.js static site + docs → GitHub Pages.
- `docs/` — the full design guide, split by topic (index below).
- `Makefile` — `build`/`test`/`clippy`/`screenshot`/`gui`/`bench` targets.

## Commands

```bash
make build          # cargo build --workspace
make test           # cargo test --workspace
make clippy         # clippy -D warnings
make check          # test + clippy + fmt-check
make screenshot     # headless screenshot of a fixture page
make gui            # headed browser on a fixture page
cargo build --release -p browserverless   # binary: target/release/browserverless
```

## Conventions

- Servo is the **only** browser engine — never embed Chromium, CEF, Gecko,
  WebKit, Electron, Tauri WebView, or use Playwright/Puppeteer as the engine.
- Servo integration stays inside `crates/browserverless/src/core.rs`; the rest
  of the app depends on project-level types (`Page`, `BrowserContext`), never
  raw Servo types.
- Servo is process-global: exactly one `BrowserContext` per process; tests that
  need a browser share a single test function.
- Server mode is a thin layer over headless mode and must use Servo — never a
  custom HTML renderer. Remote URLs are security-sensitive (SSRF); see
  `docs/features.md` §21 for the URL policy.
- Binary name `browserverless` is a product contract; MCP transport rules
  (stdout = frames only, 8 MiB cap) are contractual — see
  `crates/browserverless/AGENTS.md`.

## Validation

- `make check` (test + clippy + fmt-check) before committing.
- Rendering changes need the golden/screenshot tests in `docs/testing.md`.

## Design guide index (`docs/`)

| File                     | Covers                                                        |
| ------------------------ | ------------------------------------------------------------- |
| `docs/vision.md`         | Mission, headed/headless/server modes, Servo reality          |
| `docs/product.md`        | Product scope, non-goals, GUI, tabs, profiles                 |
| `docs/technology.md`     | Technology policy, repo architecture, domain model, Servo API |
| `docs/modes.md`          | Headed/headless/server architecture, isolation, concurrency   |
| `docs/features.md`       | Navigation, waiting, screenshots, JS, security, URL policy    |
| `docs/testing.md`        | Testing strategy, golden tests, fixtures, server tests        |
| `docs/12-operations.md`  | Errors, logging, performance, resource limits, CLI, API docs  |
| `docs/development.md`    | Servo versioning, agent workflow, task system                 |
| `docs/phases.md`         | Development phases, MVP acceptance, definition of done, git   |
| `docs/platform.md`       | Platform strategy, accessibility, media, licensing, deps      |
| `docs/agent-workflow.md` | Agent loop, task prioritization, success criteria             |
