# trueidle-engine

Pure game logic library for the TrueIdle Kotlin → TypeScript + Rust port.

## Purpose

This crate is the **authoritative logic library** for the port. It owns:
- The serializable save model (`model::GameState`)
- All pure game logic: math, curves, balance, stage hierarchy, combat resolution, offline simulation, save contract
- The `GameEngine` shell that drives the simulation

It does **not** depend on browser APIs, rendering, or loop scheduling. Those belong to the TypeScript side.

## Kotlin truth source

The Kotlin source of truth lives at `../kotlin-reference/`. Read it before changing constants or formulas.

## Workspace layout

```
rust-engine/
├── Cargo.toml
├── src/
│   ├── lib.rs          # Public entry, re-exports model and engine
│   ├── model.rs        # All saveable state types (mirrors Kotlin model/)
│   ├── core/           # Core subsystems: math, curves, balance, stage, etc.
│   │   ├── balance.rs      # Stage generation, monster creation, balance constants
│   │   ├── combat_math.rs  # DPS, mitigation, derived stats math
│   │   ├── combat_speed.rs # Combat speed unlocks and sanitize
│   │   ├── derived_stats.rs# Computed derived stats from GameState
│   │   ├── stage_hierarchy.rs# Encounter coordinate system
│   │   ├── xp_curves.rs    # XP and skill curves
│   │   ├── saturating_math.rs# Saturating arithmetic
│   │   ├── loot_tables.rs  # Drop tables and tier mapping
│   │   ├── formatting.rs   # Large-number notation
│   │   ├── tier_config.rs  # Tier table constants (109 tiers)
│   │   ├── equipment.rs    # Equipment slot and stat helpers
│   │   ├── training_caps.rs# Training node totals and caps
│   │   ├── forging_catalog.rs# Smelting/merge constants
│   │   ├── content_catalog.rs# Forge recipes, extras, reconcile
│   │   ├── item_catalog.rs # Potion definitions (20 brews)
│   │   ├── state_sanitizer.rs# Hostile/legacy state clamping
│   │   ├── daily_login.rs  # Daily reward catalog + detector
│   │   ├── talent_math.rs  # Talent rank/cost/duration math
│   │   ├── slayer_math.rs  # Slayer task generation and XP
│   │   ├── stage_rules.rs  # Stage credit multiplier, guardian rules
│   │   ├── potions.rs      # Bar/resource helpers
│   │   └── ...
│   ├── engine/           # Engine shell and simulation subsystems
│   │   ├── game_engine.rs# Engine shell, tick ordering, all actions
│   │   ├── frame.rs      # Per-tick mutable frame buffer
│   │   ├── combat_resolution.rs# Kill/death resolution, stage advance
│   │   ├── offline_engine.rs    # Offline simulation
│   │   ├── forge.rs      # Smelting, bar merge, auto-craft
│   │   ├── alchemy.rs    # Potion brewing
│   │   ├── harvest_system.rs   # Growth, auto-collect, XP, levels
│   │   ├── economy_system.rs   # Equip/sell/unequip/dismantle/merge
│   │   ├── progression_system.rs# Training, beasts, minions, essence
│   │   ├── slayer_system.rs    # Reroll, complete with diamonds
│   │   ├── slayer_automation.rs# Automation policy + controller
│   │   ├── talent_system.rs    # Activate, upgrade, auto-trigger, timers
│   │   ├── potion_system.rs    # Use, deploy, auto-potion
│   │   ├── achievements.rs     # Counter-mapped achievement evaluation
│   │   ├── loot_system.rs      # Taming, loot drops, trophies, auto-merge
│   │   ├── dev_tools.rs        # Sandbox/console dev actions
│   │   └── ...
│   ├── save_contract.rs # Envelope, encode/decode, CRC, schema gate
│   └── migrations.rs    # Kotlin migrations port (v0 → v1)
```

## Build

```bash
cd trueidle-engine
cargo test --lib    # Run all tests (91 pass)
cargo build         # Build the library
```

## Public API

```rust
use trueidle_engine::{GameState, GameEngine};

let state = GameState::default();
let mut engine = GameEngine::new(state);
engine.tick(16.0);  // 16ms tick
```

## Responsibility

- **Rust owns**: model, core math, engine frame, combat resolution, offline simulation, save contract, migrations, state sanitizer.
- **TS owns**: browser runtime, loop scheduling, UI rendering, user input, boot flow, save adapter.

See `../docs/rust-ts-split.md` for the full split.
