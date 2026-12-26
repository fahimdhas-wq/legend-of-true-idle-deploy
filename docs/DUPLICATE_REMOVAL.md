# Duplicate removal log

## What I removed

- `LogEntry`
- `LootItem`
- `OfflineLoot`
- `CraftCelebration`
- `Achievement`

I kept one canonical copy of each in `model.rs`.

I also:
- turned `logs.rs` into a re-export file
- removed `pub mod logs;` from `lib.rs`
- removed the stray alias I had added in `model.rs`

## Current state

The crate now has one active home for those five types.

No other file in `trueidle-engine/src` currently references `combat_res` by that exact token, and nothing references the old `pub mod logs;` path anymore.

`logs.rs` is now:
- a small re-export file only
- not the place where the types are defined

## What still needs to happen

1. Decide what to do with `engine/combat_res.rs`.
2. Decide whether the `settings.rs` copies are duplicates or separate types.
3. Remove or rename the remaining duplicates one at a time.
4. Run `cargo check --lib` after each change.

## Notes

Cargo is installed, but `cargo test --lib` is currently blocked because only Git's `link.exe` is available (no MSVC linker).
