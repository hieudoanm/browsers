# Browserverless — latest build

A browser for serverless workloads built on the Servo engine: one Rust codebase,
two execution modes — headed desktop browser and headless rendering
(screenshots, automation, server API). Servo is the only browser engine — never
Chromium, CEF, Gecko, WebKit, Electron, Tauri WebView, or Playwright/ Puppeteer
as the engine.

## Download

| Platform            | Asset                                          |
| ------------------- | ---------------------------------------------- |
| Linux x86_64        | `cli-browserverless-x86_64-unknown-linux-gnu`  |
| Linux ARM64         | `cli-browserverless-aarch64-unknown-linux-gnu` |
| macOS Apple Silicon | `cli-browserverless-aarch64-apple-darwin`      |
| macOS Intel         | `cli-browserverless-x86_64-apple-darwin`       |

## Install from source

```sh
git clone https://github.com/hieudoanm/browserverless
cd browserverless
make build          # cargo build --workspace
cargo build --release -p browserverless   # binary: target/release/browserverless
```

## Quick start

```sh
browserverless open https://example.com                  # headed mode
browserverless screenshot https://example.com -o shot.png
browserverless serve --bind 0.0.0.0:8080                # render API
```

## Documentation

- [README](https://github.com/hieudoanm/browserverless#readme)
- [Docs site](https://hieudoanm.github.io/browserverless/docs/)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).
