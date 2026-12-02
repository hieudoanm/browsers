# 08 — Tech Stack

| Layer        | Technology                                   |
| ------------ | -------------------------------------------- |
| Language     | Rust (Cargo workspace, `crates/*`)           |
| Engine       | Servo + WebRender (embedder API only)        |
| Windowing    | Platform window/event integration (winit-class) |
| HTTP server  | axum-class server library for `server` mode  |
| CLI          | clap-style argument parsing                  |
| Screenshot   | PNG framebuffer output                       |
| CI           | GitHub Actions (fmt, clippy, tests)          |

Forbidden: any non-Servo browser engine (Chromium, CEF, Gecko, WebKit,
Electron, Tauri). See [`technology.md`](technology.md).
