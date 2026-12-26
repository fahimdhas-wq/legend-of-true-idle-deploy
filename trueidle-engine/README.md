# trueidle-engine

Pure game logic library for the TrueIdle wegame port.

## What it owns

- The serializable save model (`model::GameState`)
- Core math and subsystems
- Engine shell and simulation modules
- Save contract and migrations

It does not depend on browser APIs, rendering, or loop scheduling.

## Current state

- The crate compiles with `cargo` installed.
- `cargo test --lib` is currently blocked by a linker conflict (only Git's `link.exe` is available).
- `cargo build` emits warnings.

## Source tree

### Core

- `balance.rs`
- `combat_math.rs`
- `combat_speed.rs`
- `content_catalog.rs`
- `daily_login.rs`
- `derived_stats.rs`
- `equipment.rs`
- `forging_catalog.rs`
- `formatting.rs`
- `item_catalog.rs`
- `loot_tables.rs`
- `math.rs`
- `potions.rs`
- `saturating_math.rs`
- `slayer_math.rs`
- `stage_hierarchy.rs`
- `stage_rules.rs`
- `state_sanitizer.rs`
- `talent_math.rs`
- `tier_config.rs`
- `training_caps.rs`
- `xp_curves.rs`

### Engine

- `game_engine.rs`
- `frame.rs`
- `combat_resolution.rs`
- `offline_engine.rs`
- `forge.rs`
- `alchemy.rs`
- `harvest_system.rs`
- `economy_system.rs`
- `progression_system.rs`
- `slayer_system.rs`
- `slayer_automation.rs`
- `talent_system.rs`
- `potion_system.rs`
- `achievements.rs`
- `loot_system.rs`
- `dev_tools.rs`

### Support

- `lib.rs`
- `model.rs`
- `save_contract.rs`
- `migrations.rs`
- `settings.rs`
- `logs.rs`
- `core.rs`
- `mod.rs`
- `tests/`

## Kotlin truth source

The Kotlin source of truth is available in `kotlin-reference/` (283 files).

Use it to confirm constants and formulas before changing them.
