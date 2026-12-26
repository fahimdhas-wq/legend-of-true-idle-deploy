# Tools found

## Rust tools

I found and confirmed Rust in this agent session.
- `cargo 1.101.0 (6b5fa4792 2026-12-16)`
- `rustc 1.101.0 (4fe83d837 2026-12-22)`

I used these for:
- checking the Rust crate
- scanning for duplicate public symbols
- comparing against the Kotlin reference

## TypeScript tools

These are installed in `trueidle-ts/node_modules/@microsoft/`:
- `@microsoft/api-extractor`
- `@microsoft/api-extractor-model`

I used API Extractor to check the TS public surface from the working entry point.

## Build problem I had to fix

`cargo check` failed at the link step because the C++ linker was missing.

The C++ build tools are not available in this environment. Only Git's `link.exe` is available, so `cargo test --lib` is currently blocked.

Note on the current PATH: the only `link.exe` found under `C:\Program Files` was the Git one, so I needed to make sure the crate uses the MSVC linker, not the Git linker.

## Duplicate scan result

The Rust crate has duplicate public names. The main ones are:
- `CombatResolution`
- `LogEntry`
- `LootItem`
- `OfflineLoot`
- `CraftCelebration`
- `Achievement`
- `DisplaySettings`
- `AutomationSettings`
- `PotionSettings`
- `DevSettings`
- `DailyLoginState`

I removed the confirmed duplicates for:
- `LogEntry`
- `LootItem`
- `OfflineLoot`
- `CraftCelebration`
- `Achievement`

I kept one canonical copy in `model.rs` and made `logs.rs` into a re-export only.

I did not remove the rest yet because they are not clearly identical duplicates. Some may be stale copies. Some may be separate types.

## Kotlin reference

I treated `kotlin-reference/` as the updated source of truth.
The Kotlin inventory lists public symbols across:
- `core` 147
- `engine` 52
- `model` 41
- `runtime` 8
- `viewmodel` 21

I used that to decide which surface to trust when Rust and TypeScript looked similar.

## What this means

The duplicate scan is not finished.
The safe removals are done.
The remaining duplicates still need a decision.
The TypeScript public surface I checked looks small and clean so far.
