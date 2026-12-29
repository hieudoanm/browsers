# AGENTS.md — browserverless-renderer

Experimental renderer crate of the pure-Rust browser engine prototype
(originally specified in task docs 002–018, since removed). It is **not** a
Cargo workspace member and is not compiled by `cargo build --workspace`.

## Layout

- `src/` — prototype engine sources.
- `Cargo.toml` / `README.md` — crate manifest and notes.

## Commands

None — not a workspace member; see the root `AGENTS.md` for workspace builds.

## Conventions

- When this crate is eventually wired in, follow the workspace conventions:
  edition 2021, exact-pinned deps via the root `[workspace.dependencies]`,
  `thiserror` for errors, tests in `tests/` (not inline `#[cfg(test)]`).
- Crate-to-crate references use the `browserverless_*` names; keep path deps
  pointed at `../browserverless-<name>`.
- Do not add Servo or winit dependencies here — the prototype engine is
  deliberately independent of the Servo embedder in
  `crates/browserverless/src/core.rs`.

## Validation

None until the crate is wired into the workspace.
