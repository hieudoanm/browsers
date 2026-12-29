# 11 — Deployment

- **Build:** `cargo build --release` per platform; CI produces binaries.
- **Distribution:** GitHub Releases via `install.sh`/`install-local.sh`
  conventions used across `hieudoanm/*` repos.
- **Server mode:** run `browserverless serve` as a long-lived process behind a
  reverse proxy; it is stateless per request (contexts are created and destroyed
  per render).
- **Pages/docs:** `packages/landing` is a static Next.js site deployed to GitHub
  Pages.
