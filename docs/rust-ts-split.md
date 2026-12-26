# Rust and TypeScript split and plan

## Current split

### Rust side that is now cleaner

- `LogEntry`
- `LootItem`
- `OfflineLoot`
- `CraftCelebration`
- `Achievement`

These now have one canonical home in `model.rs`.

`logs.rs` is now only a re-export file. `lib.rs` no longer declares `pub mod logs;`.

I also removed the stray alias `pub use crate::logs::LogEntry as LogEntry_from_logs` that I had added during cleanup.

### Rust side still needs a decision

- `CombatResolution`
  - `engine/combat_res.rs` vs `engine/combat_resolution.rs`
  - they are different structs with the same name
  - the crate currently uses `engine/combat_resolution::CombatResolution` for the `GameEngine.combat` field and for `tick`
  - I did not delete `combat_res.rs` because I first want to decide whether it is a stale copy or a separate type

- settings structs
  - `DisplaySettings`
  - `AutomationSettings`
  - `PotionSettings`
  - `DevSettings`
  - `DailyLoginState`
  - these appear in both `model.rs` and `settings.rs`
  - I did not delete them yet because they may be intentionally separate runtime vs saved types

### TypeScript side

The TS public surface I checked from the working entry point is small:
- `barHeight`, `barWidth`, `fmt`, `fmtShort`, `formatLong`, `radialValue`, `roundPercent`

I did not find a duplicate in that surface.

## What I changed

- Removed duplicate definitions for the five log/data types
- Replaced `logs.rs` with a re-export
- Removed `pub mod logs;` from `lib.rs`
- Removed the stray alias in `model.rs`

## What still needs to happen

1. Decide what to do with `engine/combat_res.rs`.
2. Decide whether the `settings.rs` copies are duplicates or separate types.
3. Remove or rename the remaining duplicates one at a time, with Kotlin as the updated source of truth.
4. Run `cargo check --lib` after each change.
5. Continue the RS-to-TS mapping after the Rust surface is cleaner.
6. Run API Extractor again after Rust is healthy and continue parity checks.

## Notes on the build

Cargo is installed, but `cargo test --lib` is currently blocked because only Git's `link.exe` is available (no MSVC linker).
