# 00 — Overview

Product vision and scope for Browserverless.

- **What it is:** a browser shell built on the Servo engine — one Rust
  codebase, two execution modes (headed + headless), plus an HTTP server
  mode for programmatic rendering.
- **Why it exists:** a small, hackable, Rust-native browser runtime rather
  than wrapping an existing engine.
- **Scope boundary:** Servo is the *only* permitted engine — no
  Chromium/CEF/Gecko/WebKit/Tauri embedding, ever. Non-goals for MVP:
  extensions, profiles, downloads manager, DRM, WebGPU.
