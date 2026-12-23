# TrueIdle wegame port status and phase-by-phase plan

This file keeps the completed-work summary and the full bit-by-bit editing plan
for porting the Kotlin TrueIdle codebase in `D:/noob21` to the
TypeScript + Rust workspace in `D:/noob21-wegame`.

The plan is written in one place so the next sessions can follow it in order.

## Workspace layout

- `D:/noob21-wegame/` — project root for the new port.
- `D:/noob21-wegame/trueidle-engine/` — Rust library crate for pure game logic.
- `D:/noob21-wegame/trueidle-ts/` — TypeScript web game, Vite + cyberpunk UI.
- `D:/noob21/` — Kotlin source, used only as reference.

## What is done

Rust engine crate (`trueidle-engine`):
- The crate compiles.
- It has model types, core math, XP curves, combat math, balance, stage hierarchy,
  saturating math, loot tables, formatting, tier config, equipment helpers, training caps,
  and engine shells.
- The build is green with only warnings.

TypeScript project (`trueidle-ts`):
- It has a model file, core modules, engine shell, format helpers, and a UI shell.
- Earlier work removed several TS errors, but the project still does not typecheck cleanly.

Reference Kotlin source:
- The Kotlin code under `D:/noob21/app/src/main/java/com/aistudio/trueidle` is still the
  source of truth for subsystem behavior, constants, and save shape.

## Current state of the two builds

Rust:
- `cargo build` in `trueidle-engine` currently passes.
- Engine subsystems for combat resolution and offline simulation are still stubs.

TypeScript:
- `npx tsc --noEmit` in `trueidle-ts` currently fails.
- The remaining errors are in small files, not in the whole project.

## What looks wrong in TypeScript right now

`src/ui/util_format.ts`:
- It has duplicate function implementations.
- It has a bad call in `radialValue`.
- It has names used before they are declared or reused in a broken way.
- This file is causing most of the current TS errors.

`src/ui/GameUI.ts`:
- It imports `./format`, but that module path does not resolve cleanly in the
  current project layout.
- It uses `onclick` on a generic `Element`, which TypeScript rejects.
- It uses `combatSpeedSanitize` without importing or defining it.
- It uses `upgrades`, `currency`, and `currencyField` before they are assigned in the
  upgrade-button handler.
- It still carries a stale placeholder-style constructor area and some temporary scaffolding
  that should be cleaned up.

`src/format.ts`:
- It tries to re-export from `./core/BigNumberFormatter` and `./ui/util_format`.
- That re-export arrangement is not matching the trueidle-ts module layout as it currently stands.

`src/core/Balance.ts`:
- It imports named XP/combat helpers from `./XpCurves`, but then uses them through a
  placeholder `xpCurves` object in some places.
- That mismatch needs to be resolved so the file uses the real exported functions.

`tsconfig.json`:
- It points at `src/ts/**/*.ts`.
- The actual TS source is under `trueidle-ts/src/`, not `src/ts/`.
- That mismatch is likely part of why module resolution is fragile.

## What needs to be fixed in TypeScript

1. Rewrite `src/ui/util_format.ts` cleanly.
   - Remove duplicate functions.
   - Fix `radialValue`.
   - Keep only the helpers the project actually uses.

2. Fix `src/format.ts` so the project formatting helpers resolve correctly.
   - Make it import from the real existing formatter and from the cleaned `util_format.ts`.
   - Do not keep broken re-exports.

3. Fix `src/ui/GameUI.ts`.
   - Import formatting helpers from the correct path.
   - Replace `onclick` usage with typed button handlers.
   - Import `combatSpeedSanitize`.
   - Initialize `upgrades`, `currency`, and `currencyField` before use in the upgrade handler.
   - Remove any remaining duplicate constructor block and stale fields.

4. Fix `src/core/Balance.ts`.
   - Use the real named XP/combat helpers from `XpCurves` instead of a placeholder object
     where the code expects one.

5. Fix `tsconfig.json` so the TS compiler actually sees the real source tree.
   - Make `include` and `rootDir` match where the TS files actually live.

6. Rerun `npx tsc --noEmit` until it passes.

## What was removed

- `src/ui/GameUI_top_clean.ts` was a temporary placeholder. It has been removed.

## Rust side: what is still missing for combat resolution

Even though the crate compiles, the combat and offline subsystems are not yet ported
same-to-same. They are shells.

Missing pieces:
- A mutable frame model that mirrors Kotlin `Frame`.
- Combat resolution behavior that mirrors Kotlin `CombatResolution.tick`, kill path,
  death path, stage advancement, slayer progress, faith and essence grants, beast and
  minion combat XP, bone essence, batch kills, and boss first-clear rewards.
- The same constants Kotlin uses for combat and offline behavior.
- Engine tick ordering that mirrors Kotlin `GameEngine.tick`.
- A real derived-stats contract that matches what Kotlin `DerivedStats` computes for combat.

## Constants that must match Kotlin for same-to-same combat/offline

From Kotlin:
- `OfflineEngine.AEGIS_DRAIN_PER_SEC = 0.5`
- `Balance.AEGIS_DRAIN_PER_SEC = 0.5`
- `Balance.AUTO_POTION_COOLDOWN_SECONDS = 1.0`
- `Balance.RECOVERY_SECONDS = 3.0`
- `Balance.RESPAWN_GAP_SECONDS = 0.5`
- `Balance.OFFLINE_EFFICIENCY = 0.65`
- `Balance.OFFLINE_CAP_MS = 8 * 3600_000`
- `OfflineEngine.SAFETY = 1.25`
- `OfflineEngine.MAX_OFFLINE_STAGES = 20_000`
- Offline binomial approximation and floor retreat logic
- Quest re-account interval, forge automation interval, forge craft interval
- Retreat failure threshold and recovery behavior on death

Rust currently does not carry all of these in the same way Kotlin does, so combat and
offline cannot be considered same-to-same yet.

## Remaining Kotlin systems to port same-to-same

Still outstanding after combat resolution and offline simulation:
- Harvest system
- Smelting, bar merge, forge automation, and crafting recipes
- Slayer automation controller
- Quests
- Achievements
- Essence subsystem behavior
- Training subsystem behavior
- Promotion subsystem behavior
- Save codec, migrations, and sanitizer behavior
- Runtime services such as autosave and background mode handling
- Full equipment catalog mirrors where Kotlin uses authored names

## Full phase-by-phase bit-by-bit editing plan

### Phase 1 — TypeScript cleanup

Step 1.1
- Rewrite `trueidle-ts/src/ui/util_format.ts` cleanly.
- Keep only the helpers the project actually uses.
- Remove duplicate functions.
- Fix `radialValue`.

Step 1.2
- Fix `trueidle-ts/src/format.ts`.
- Make it import from the real formatter and the cleaned `util_format.ts`.
- Do not keep broken re-exports.

Step 1.3
- Fix `trueidle-ts/src/ui/GameUI.ts`.
- Import formatting helpers from the correct path.
- Replace `onclick` usage with typed button handlers.
- Import `combatSpeedSanitize`.
- Initialize `upgrades`, `currency`, and `currencyField` before use.
- Remove the duplicate constructor block and stale fields.

Step 1.4
- Fix `trueidle-ts/src/core/Balance.ts`.
- Use the real named XP/combat helpers from `XpCurves`.
- Remove the placeholder `xpCurves` object usage where the code expects one.

Step 1.5
- Fix `trueidle-ts/tsconfig.json`.
- Make `include` and `rootDir` match the real TS source tree under `trueidle-ts/src/`.

Step 1.6
- Rerun `npx tsc --noEmit` in `trueidle-ts`.
- Repeat only if needed.
- Stop when the output shows no errors.

### Phase 2 — TypeScript confirmation

Step 2.1
- Run `npx tsc --noEmit` again.
- Read only the error list.
- If it is clean, move to Rust.

Step 2.2
- Keep one clean TS state recorded in this file.
- Do not start Rust changes before this is clean.

### Phase 3 — Rust model alignment for combat

Step 3.1
- Add a mutable frame model in Rust.
- Mirror the Kotlin `Frame` fields.
- Include the same live fields Kotlin uses during a tick.
- Include the derived-cache and invalidate behavior.

Step 3.2
- Add the missing combat/offline constants to Rust.
- Use the same values Kotlin uses.
- Put them in the right module so combat and offline both use one source.

Step 3.3
- Add a Kotlin-aligned derived stats contract in Rust.
- Keep it close to what Kotlin `DerivedStats` returns for combat.
- Do not invent a different stat layout.

Step 3.4
- Add the frame commit and view behavior.
- Keep log capping the same way Kotlin does.
- Keep id and inventory handling aligned where combat touches them.

Step 3.5
- Run `cargo build` in `rust-engine`.
- Confirm the crate still compiles before adding combat logic.

### Phase 4 — Rust combat resolution, bit by bit

Step 4.1
- Port the combat tick damage application first.
- Mirror Kotlin damage split and shield/HP application order.
- Keep potion cooldown decay and potion trigger logic.

Step 4.2
- Port the kill path first.
- Mirror XP and gold gain with saturating math.
- Mirror level-up logic and stat reset on level up.
- Mirror batch kill rules and boss skip protection.

Step 4.3
- Port the death path next.
- Mirror retreat logic, recovery time, and respawn gap.
- Mirror monster respawn on the new stage.

Step 4.4
- Port stage advancement.
- Mirror first-clear boss diamond rewards.
- Mirror max stage tracking and auto-advance behavior.

Step 4.5
- Port slayer progress, faith, essence XP, beast combat XP, minion combat XP, and bone essence.
- Mirror Kotlin grant helpers where they exist.
- Keep log messages aligned.

Step 4.6
- Wire combat resolution into the engine tick model.
- Keep the same subsystem ordering Kotlin uses.
- Do not mix combat logic into the wrong tick branch.

Step 4.7
- Run `cargo build` again.
- Confirm the crate still compiles after each combat change.

### Phase 5 — Rust offline simulation, bit by bit

Step 5.1
- Port trusted away-time calculation first.
- Mirror Kotlin wall/elapsed/boot-count rules.
- Mirror the same cap behavior.

Step 5.2
- Port floor retreat and survivable-check logic.
- Mirror Kotlin `stats`/`FloorStats` behavior.
- Keep the same coarse-to-fine retreat steps.

Step 5.3
- Port offline kill, gold, XP, faith, boss kills, and slayer kills.
- Mirror the same XP multiplier rule Kotlin uses.
- Keep same loot chance and binomial behavior.

Step 5.4
- Port offline loot buckets: equipment, ore, herbs, trophies.
- Mirror same sorting and same item naming rule Kotlin uses.
- Keep same taming and bone essence rule.

Step 5.5
- Port the offline report shape.
- Match the Kotlin `OfflineLoot` fields.
- Keep the same timeline and summary text rules.

Step 5.6
- Run `cargo build` again.
- Confirm the crate still compiles after each offline change.

### Phase 6 — Remaining subsystems, one at a time

Step 6.1
- Harvest system.
- Port plot and vein tick, auto-collect, yield, proficiency, and skill XP.

Step 6.2
- Smelting, bar merge, forge automation, and crafting recipes.
- Port smelting tick, batch start logic, merge logic, and forge automation timing.
- Add the catalog mirrors Kotlin uses for bars, recipes, and upgrade effects.

Step 6.3
- Slayer automation controller.
- Port contract selection, reroll behavior, and automation pacing.

Step 6.4
- Quests.
- Port period baselines, progress, re-account timing, and rollover behavior.

Step 6.5
- Achievements.
- Port evaluation triggers and progress tracking.

Step 6.6
- Essence, training, and promotion behavior.
- Port the missing progression rules, not just the data shapes.

Step 6.7
- Save codec, migrations, and sanitizer behavior.
- Port the same JSON handling and migration steps Kotlin uses.

Step 6.8
- Runtime services.
- Port autosave, background mode handling, and settings application where they exist.

## Editing rules for the whole plan

- Change one small thing at a time.
- Keep each change compileable or typecheckable before the next one.
- Do not bundle unrelated fixes in one edit.
- If a file needs cleanup, clean it fully before using it as a base for more logic.
- If a constant matters to Kotlin parity, add it in the same place the Kotlin code treats it as authoritative.
- If a model field matters to combat or offline, add it before the logic that reads it.
- If a test or build fails, stop and fix the cause before continuing.
- Do not skip the phase checkpoints.

## Checkpoints

Checkpoint A
- TypeScript typecheck passes after Phase 1 and Phase 2.

Checkpoint B
- Rust crate still compiles after the frame and constant changes in Phase 3.

Checkpoint C
- Rust combat resolution compiles and is wired to the frame model after Phase 4.

Checkpoint D
- Rust offline simulation compiles and uses the same constants after Phase 5.

Checkpoint E
- Each remaining subsystem compiles after it is added in Phase 6.

## Verification this plan is correct for the current workspace

I verified this plan against the current workspace state before writing it.

Verified facts:
- `trueidle-ts/src/` contains the real TS source files.
- `trueidle-ts/tsconfig.json` points at `src/ts/**/*.ts`, which does not match the real source tree.
- `trueidle-ts/src/ui/util_format.ts` exists and still has the duplicate-function errors.
- `trueidle-ts/src/ui/GameUI.ts` exists and still has the import, `onclick`, `combatSpeedSanitize`, and uninitialized-variable errors.
- `trueidle-ts/src/format.ts` exists and still has the broken re-export setup.
- `trueidle-ts/src/core/Balance.ts` exists and still uses the placeholder `xpCurves` object in places.
- `trueidle-ts/src/ui/GameUI_top_clean.ts` is no longer present.
- `trueidle-engine` compiles.
- `trueidle-engine/src/engine/combat_resolution.rs` is still a stub shell.
- `trueidle-engine/src/engine/offline_engine.rs` is still a stub shell.
- `trueidle-engine/src/engine/frame.rs` is still a shallow read-only view.
- `trueidle-engine/src/engine/game_engine.rs` `tick` is still empty.
- `trueidle-engine/src/model.rs` already has most of the data shapes needed.
- `trueidle-engine/src/core/balance.rs`, `core/combat_math.rs`, `core/derived_stats.rs`, `core/xp_curves.rs`, `core/stage_hierarchy.rs`, and `core/saturating_math.rs` already exist.

Why this plan is complete enough to start:
- It starts with the smallest fixable TypeScript problems first.
- It fixes the tsconfig mismatch before relying on typecheck results.
- It confirms TypeScript is clean before touching Rust logic.
- It adds the Rust frame model and constants before combat logic.
- It ports combat and offline in small ordered steps, not as one big change.
- It leaves the remaining subsystems for later phases, one at a time.

Why this plan is not bigger than it needs to be:
- It does not promise full UI screens, full runtime services, or full save migration in this session.
- It does not try to finish all remaining subsystems now.
- It keeps the next immediate work narrow: TypeScript cleanup, then Rust frame + constants, then combat resolution.

## Files read for this status and plan write

- `D:/noob21-wegame/trueidle-engine/src/model.rs`
- `D:/noob21-wegame/trueidle-engine/src/engine/frame.rs`
- `D:/noob21-wegame/trueidle-engine/src/engine/game_engine.rs`
- `D:/noob21-wegame/trueidle-engine/src/engine/combat_resolution.rs`
- `D:/noob21-wegame/trueidle-engine/src/engine/offline_engine.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/combat_math.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/derived_stats.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/balance.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/xp_curves.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/stage_hierarchy.rs`
- `D:/noob21-wegame/trueidle-engine/src/core/saturating_math.rs`
- `D:/noob21-wegame/trueidle-engine/src/core.rs`
- `D:/noob21-wegame/trueidle-engine/src/lib.rs`
- `D:/noob21-wegame/trueidle-engine/Cargo.toml`
- `D:/noob21-wegame/trueidle-ts/src/ui/util_format.ts`
- `D:/noob21-wegame/trueidle-ts/src/format.ts`
- `D:/noob21-wegame/trueidle-ts/src/ui/GameUI.ts`
- `D:/noob21-wegame/trueidle-ts/src/core/Balance.ts`
- `D:/noob21-wegame/trueidle-ts/src/core/XpCurves.ts`
- `D:/noob21-wegame/trueidle-ts/src/core/BigNumberFormatter.ts`
- `D:/noob21-wegame/trueidle-ts/src/model/GameState.ts`
- `D:/noob21-wegame/trueidle-ts/src/engine/Engine.ts`
- `D:/noob21-wegame/trueidle-ts/tsconfig.json`
- `D:/noob21-wegame/package.json`
- `D:/noob21-wegame/ARCHITECTURE_PLAN.md`
- `D:/noob21-wegame/PORT_STATUS.md`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/CombatResolution.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/Frame.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/GameEngine.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/OfflineEngine.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/HarvestSystem.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/engine/SmeltingSystem.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/ForgingCatalog.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/ContentCatalog.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/Equipment.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/TierConfig.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/ItemCatalog.kt`
- `D:/noob21/app/src/main/java/com/aistudio/trueidle/core/EquipmentVisualCatalogue.kt`

## Note

This is the current working plan, not a completion report.
The next action is Phase 1, Step 1.1: rewrite `ts-game/src/ui/util_format.ts` cleanly.
