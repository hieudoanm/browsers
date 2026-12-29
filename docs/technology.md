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

Prefer a small workspace.

Start with:

```text
.
├── AGENTS.md
├── Cargo.toml
├── Cargo.lock
├── README.md
│
├── crates/
│   ├── browser/
│   ├── shell/
│   ├── headless/
│   ├── server/
│   └── cli/
│
├── tests/
│   ├── fixtures/
│   ├── rendering/
│   └── integration/
│
├── docs/
│   ├── architecture.md
│   ├── compatibility.md
│   └── development.md
│
└── tasks/
    ├── 000-bootstrap.md
    ├── 001-servo-embedding.md
    ├── 002-headed-navigation.md
    ├── 003-headless-rendering.md
    └── ...
```

Do NOT create a crate for every small concept.

Split a crate only when it has:

- independent ownership,
- a meaningful public API,
- separate dependencies,
- separate tests,
- or a clear architectural boundary.

---

# 7. Recommended Responsibilities

## `browser`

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

## `shell`

Own the interactive desktop experience:

- window creation
- input events
- keyboard shortcuts
- navigation controls
- URL/address bar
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

## `server`

Own:

- HTTP API
- request validation
- authentication if eventually required
- concurrency
- request cancellation
- browser context lifecycle
- resource limits

The server must call `browser`/`headless`.

---

## `cli`

Own:

- command parsing
- configuration loading
- process startup
- exit codes
- human-readable errors

The CLI should not contain browser logic.

---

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

For example:

```text
crates/browserverless-core/src/servo/
├── mod.rs
├── browser.rs
├── webview.rs
├── delegate.rs
├── events.rs
├── rendering.rs
└── input.rs
```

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
