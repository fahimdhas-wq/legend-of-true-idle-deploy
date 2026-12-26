# Rust situation report - 2026-12-26

## What my latest check found

- CARGO_HOME = `D:\htmlbase\.toolchain\cargo`
- RUSTUP_HOME = `D:\htmlbase\.toolchain\rustup`
- PATH contains:
  - `D:\htmlbase\.toolchain\cargo\bin`
  - `D:\htmlbase\.toolchain\binaryen\bin`
- All these exe names exist under `D:\htmlbase\.toolchain\cargo\bin`:
  - cargo, cargo-clippy, cargo-fmt, cargo-miri
  - clippy-driver
  - rls, rust-analyzer
  - rust-gdb, rust-gdbgui
  - rust-lldb
  - rustc, rustdoc, rustfmt
  - rustup
- This agent confirmed:
  - `cargo 1.101.0 (6b5fa4792 2026-12-16)`
  - `rustc 1.101.0 (4fe83d837 2026-12-22)`
  - `cargo test --lib` is currently blocked because only Git's `link.exe` is available (no MSVC linker).
- The only real file in that bin folder is `rustup.exe`, ~10,017,792 bytes. All the other names there exist only through `rustup.exe` proxy behavior.

## What was not yet usable before the latest check

- Before the latest check, this agent had not yet seen a clean successful `cargo --version` and `rustc --version` from this environment.
- The Chocolatey/Python/VS leftover removal was not done by the agent; the locations were reported to you for manual cleanup instead.

## What changed now

- Rust is now confirmed usable from this agent session:
  - `cargo --version` works
  - `rustc --version` works
- That means the parity-work tooling path is now open. The next step is to keep using this rustup-managed install, not to re-run `D:\CODE\rustup-init.exe` unnecessarily.

## What I checked for duplicates

- I ran a symbol scan over `trueidle-engine/src`.
- Those counts are the public top-level item counts, not a duplicate count:
  - `338 fn`
  - `150 const`
  - `74 struct`
  - `8 enum`
- My first duplicate scan treated `pub fn foo` and `pub const foo` as the same name, so it produced many false positives. That was a scanning bug, not a real duplicate finding.
- After that bug, the scan for Rust public top-level symbol names only flagged `enum` as appearing 8 times, which is expected since there are 8 distinct enums.

## What still needs to be done

- Run a real duplicate scan that separates symbol kind from symbol name.
- Decide the Rust public surface boundary: internal `pub` items vs the items meant for TS interop / FFI / shared behavior.
- Cross-check the Rust public surface against `kotlin-reference/symbols_inventory.json` as the updated source of truth.
- Then map RS public symbols to TS public symbols and report mismatches.

## Files already produced locally

- `trueidle-ts/api-extractor.json`
- `trueidle-ts/temp/trueidle-wgame.api.json`
- `trueidle-ts/etc/trueidle-wgame.api.md`
- `trueidle-ts/dist/trueidle-wgame.d.ts`
- `trueidle-ts/tsdoc-metadata.json`
- `docs/TOOLS_FOUND.md`
- `docs/TOOLS_STATE.md`
- `docs/RUST_STATE.md`
- `docs/TOOLS/README.md`
