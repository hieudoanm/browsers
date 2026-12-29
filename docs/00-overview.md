# 00 — Overview

Product vision and scope for Browserverless.

- **What it is:** a serverless browser shell built on the Servo engine — one
  Rust codebase, two rendering modes (headed + headless), plus CLI, HTTP, and
  MCP interfaces for programmatic rendering.
- **Why it exists:** a small, hackable, Rust-native browser for serverless
  workloads rather than wrapping an existing engine or depending on a hosted
  browser service.
- **Scope boundary:** Servo is the _only_ permitted engine — no
  Chromium/CEF/Gecko/WebKit/Tauri embedding, ever. Non-goals for MVP:
  extensions, profiles, downloads manager, DRM, WebGPU.
