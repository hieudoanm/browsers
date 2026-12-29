# 5. Technology Policy

## Required

- Rust
- Cargo
- Servo
- Servo's WebView/embedder APIs
- Servo/WebRender rendering stack
- A platform window/event integration appropriate for the supported target
- CLI argument parsing
- HTTP server library for server mode

## Strong preference

Use Servo's existing abstractions instead of duplicating them.

Use small Rust dependencies for:

- CLI
- HTTP
- serialization
- configuration
- logging
- testing

## Forbidden as browser engines

Do not introduce:

- Chromium
- CEF
- Electron
- Gecko
- Firefox embedding
- WebKit
- WebKitGTK
- WKWebView
- WebView2
- Tauri WebView
- Playwright as the rendering engine
- Puppeteer as the rendering engine

Playwright/Puppeteer may be used only for external compatibility experiments if
explicitly approved; they must never become runtime dependencies of the browser.

---

# 6. Repository Architecture

Use one production Rust crate with explicit internal modules, plus the isolated
educational prototype crate:

```text
.
├── AGENTS.md
├── Cargo.toml
├── Cargo.lock
├── README.md
│
├── crates/
│   ├── browserverless/
│   │   ├── src/
│   │   │   ├── core.rs
│   │   │   ├── headless.rs
│   │   │   ├── headed.rs
│   │   │   ├── serve.rs
│   │   │   ├── mcp/
│   │   │   ├── lib.rs
│   │   │   └── main.rs
│   │   └── tests/
│   │       └── fixtures/
│   └── browserverless-prototype/
│       ├── src/
│       ├── tests/
│       └── examples/
│
└── docs/
```

Do NOT create a crate for every small concept. The production Servo embedder is
intentionally consolidated in `crates/browserverless`; use modules for internal
ownership boundaries. `crates/browserverless-prototype` is the sole deliberate
exception: it is a self-contained educational implementation of Matt Brubeck's
toy browser-engine series, with no coupling to production code.

Split functionality into another crate only when it has:

- independent ownership,
- a meaningful public API,
- separate dependencies,
- separate tests,
- and a clear architectural boundary that cannot be expressed as a module.

---

# 7. Recommended Responsibilities

## `core`

Own application-level browser concepts:

- Browser
- BrowserContext
- Page
- Navigation
- Viewport
- Browser configuration
- lifecycle
- Servo integration boundary

It should NOT know about:

- terminal UI
- HTTP server routing
- desktop toolbar widgets

---

## `headed`

Own the interactive desktop experience:

- window creation
- input events
- keyboard shortcuts
- navigation controls
- viewport management
- page display

It should call the browser core.

---

## `headless`

Own:

- offscreen execution
- rendering requests
- screenshot capture
- deterministic execution
- wait conditions
- resource limits

It should not contain a second browser engine.

---

## `serve`

Own:

- HTTP API
- request validation
- authentication if eventually required
- concurrency
- request cancellation
- browser context lifecycle
- resource limits

The server must call `core`/`headless`.

---

## CLI entrypoint

Own:

- command parsing
- configuration loading
- process startup
- exit codes
- human-readable errors

The CLI should not contain browser logic.

# 8. Core Domain Model

Use concepts similar to:

```text
Browser
  |
  +-- BrowserContext
        |
        +-- Page
              |
              +-- WebView / Servo integration
```

Possible public API:

```rust
Browser::new(config)
Browser::new_context(options)
BrowserContext::new_page()
Page::goto(url)
Page::reload()
Page::go_back()
Page::go_forward()
Page::screenshot(options)
Page::evaluate(script)
Page::close()
```

The exact API is not fixed.

Before inventing APIs, inspect the current Servo embedding API and adapt to it.

Do not create a large abstraction layer that merely renames every Servo method.

---

# 9. Servo Integration Layer

Create one clear integration boundary.

The current boundary is `crates/browserverless/src/core.rs`. If it grows too
large, it may be split into a `core/` module directory, but it must remain one
boundary inside the single production crate.

The rest of the application should depend primarily on project-level types.

Avoid:

```rust
pub fn foo(webview: servo::WebView)
```

throughout unrelated modules.

Prefer:

```rust
pub fn foo(page: &Page)
```

and keep the Servo object inside the browser implementation where possible.

---
