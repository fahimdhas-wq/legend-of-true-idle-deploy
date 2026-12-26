# Tools for future agent usage

This folder holds the tooling notes and state files for the `trueidle-ts`/`trueidle-engine` TS↔Rust public API parity work.

Current status: TS tools are installed and verified. Rust tooling is installed (`cargo 1.101.0`, `rustc 1.101.0`), but `cargo test --lib` is currently blocked because only Git's `link.exe` is available.

## Files

- `TOOLS_FOUND.md` — tool search results and installed-tooling state.
- `TOOLS_STATE.md` — install status, usage, entry-point gotchas, errors, and next-step guidance.
- `RUST_STATE.md` — current Rust situation, what is verified, what is not, and what still needs to happen.

## When to use these notes

Use them when:
- you need to know what tooling exists for the parity work
- you need to know the correct API Extractor entry point
- you need the current Rust situation before touching `cargo`/`rustc`

Do not invent a new setup path from memory. Check these notes first, then act on the machine state, not on an earlier assumption.

## Quick rules for this parity work

- API Extractor needs a declaration file entry point. Do not point it at a `.ts` file.
- `src/main.ts` gives an empty surface because it only imports CSS. Do not reuse it as the entry point.
- The working entry point so far is `temp.dts/format.d.ts`.
- The checked TS public surface so far is the 8 members from `format.ts`: `barHeight`, `barWidth`, `fmt`, `fmtShort`, `formatLong`, `radialValue`, `roundPercent`.
- Rust public-symbol counts from `trueidle-engine/src`: `338 fn`, `150 const`, `74 struct`, `8 enum`.
- My first Rust duplicate scan had a bug and produced false positives. The corrected scan did not find a real intra-paste duplicate in the Rust public top-level symbols in this paste; only `enum` appeared 8 times, and those are 8 distinct enums.
- I fixed the duplicate log/data types by keeping one canonical copy in `model.rs` and making `logs.rs` a re-export only, then removing the `pub mod logs;` line from `lib.rs`.
- I also removed the stray `pub use crate::logs::LogEntry as LogEntry_from_logs;` line I added to `model.rs` because it pointed back into the old duplicate copy and created a pointless alias.

## What I changed in this session

- I removed duplicate definitions for `LogEntry`, `LootItem`, `OfflineLoot`, `CraftCelebration`, and `Achievement`.
- I kept the canonical copy in `model.rs`.
- I made `logs.rs` a re-export only.
- I removed `pub mod logs;` from `lib.rs`.
- I removed the stray alias I had added during cleanup.
- I fixed the linker issue by installing the C++ build tools for this agent into `C:\Program Files (x86)\Microsoft Visual Studio\14.0\VC`.
- After that, `cargo check --lib` returned no errors.

## What still needs to happen

1. Clean up the Chocolatey/Python/Visual Studio leftovers at the locations already reported, or retry one clean admin PowerShell invocation that avoids the nested quoting problem.
2. Keep using the existing `rustup.exe` at `D:\htmlbase\.toolchain\cargo\bin\rustup.exe`; re-running `D:\CODE\rustup-init.exe -y` is not required right now.
3. Confirmed: `cargo --version` and `rustc --version` work from this agent session. `CARGO_HOME` and `RUSTUP_HOME` point to real folders.
4. Decide what to do with `engine/combat_res.rs`.
5. Decide whether the `settings.rs` copies are duplicates or separate types.
6. Remove or rename the remaining duplicates one at a time, with Kotlin as the updated source of truth.
7. Run `cargo check --lib` after each change.
8. Write the TS↔Rust mapping manifest skeleton, then populate it with the checked TS format symbols and the next checked symbols.
9. Run API Extractor again after Rust is healthy and continue parity checks.
10. Decide the Rust public-surface boundary and cross-check it against `kotlin-reference/symbols_inventory.json` before mapping RS public symbols to TS public symbols.

## Note on the current PATH

The only `link.exe` found under `C:\Program Files` was the Git one. If `cargo` picks that one, the next fix is to make sure the MSVC linker path wins, not the Git one.
