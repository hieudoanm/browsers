# Vision — Serverless Servo Browser

## 0. Mission

This repository builds a **browser for serverless workloads powered by Servo**.

The project is intentionally **Servo-only as its browser engine**:

- Do not build a browser engine from scratch.
- Do not embed Chromium, CEF, Gecko, WebKit, WebKitGTK, WebView2, Electron, or
  Tauri WebView as an alternative engine.
- Use Servo's embedding API and Servo's own crates where appropriate.
- Build the browser product, shell, CLI, server interface, configuration,
  storage policy, and user experience around Servo.

The defining product requirement is:

> **One Rust codebase, one browser engine, two execution modes: headed and
> headless.**

### Headed mode

```text
browserverless open https://example.com
```

Opens an interactive desktop browser.

### Headless mode

```text
browserverless headless https://example.com
```

Runs without an interactive browser window and can be used for:

- screenshots
- rendering
- automation
- testing
- extraction
- server/API workloads
- future PDF output

### Server mode

```text
browserverless serve --bind 0.0.0.0:8080
```

The server uses the same Servo browser core as the desktop application.

---

# 1. Critical Architectural Decision

## Servo is the browser engine

Do not recreate:

- HTML parsing
- CSS parsing
- DOM implementation
- JavaScript engine
- layout engine
- browser rendering engine
- Web platform implementation

Servo already provides these capabilities.

The application should primarily be an **embedder/browser shell**.

Conceptually:

```text
                         Browser Application
                                |
                     +----------+----------+
                     |                     |
                 Headed Shell          Headless Shell
                     |                     |
                     +----------+----------+
                                |
                         Browser Runtime
                                |
                              Servo
                                |
             +------------------+------------------+
             |                  |                  |
            DOM                JS               Layout
             |                  |                  |
             +------------------+------------------+
                                |
                           WebRender
                                |
                    +-----------+-----------+
                    |                       |
              Window target          Offscreen target
                    |                       |
                  Desktop                Image/API
```

The application MUST NOT maintain two independent rendering implementations.

---

# 2. Important Servo Reality

Servo is an actively evolving embeddable browser engine.

At the time this document was written, Servo provides a `servo` crate intended
for embedding, but its embedding API is still pre-1.0 and can change between
releases.

Therefore:

1. Pin the Servo version.
2. Keep Servo integration isolated.
3. Do not scatter Servo-specific types throughout the entire application.
4. Create a small internal adapter layer around Servo.
5. Upgrade Servo deliberately.
6. Run the complete browser test suite after every Servo upgrade.

Prefer the current stable/LTS Servo release when appropriate rather than
tracking an arbitrary Git revision.

The project should not assume Servo's API is permanently stable.

---
