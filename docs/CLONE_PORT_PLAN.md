# Clone port plan — Kotlin reference to TypeScript

## Objective

Clone the Kotlin idle game into the TypeScript tree (`trueidle-ts/`) so the web build matches the Kotlin source behavior. Work one subsystem at a time. Re-check the gates after each step.

## Current readiness

### What is ready now
- Rust gate: `cargo` is installed, but `cargo test --lib` is currently blocked by a linker conflict.
- TypeScript gate clean: `npx tsc --noEmit` passes, 0 errors; `npm run build` passes.
- TS vectors pass: `TS_VECTORS_OK checks=305`.
- Live web page serving: `https://fahimdhas-wq.github.io/legend-of-true-idle-deploy/` on `gh-pages`.
- TS source tree restored on the local `source` branch.
- Kotlin tree reachable: `kotlin-source` remote added, `kotlin-source/main` fetched, `kotlin-reference/` checked out from `idle-v1`, 283 Kotlin files on disk.

### What is not ready
- The TS Arsenal files were started, but the import and type errors are not fixed yet.
- The Arsenal screen is not fully wired into the shell yet.
- The rest of the Kotlin UI surface is not yet in TS.
- Parity is not claimed as complete until the remaining UI surface is brought in and re-verified.

## Port order

Port in this order. One subsystem at a time. Re-check both gates after each step.

### 1. Model and data shapes — DONE
- Game state envelope, save shape, player model, beast model, resource model.
- Kotlin source: `kotlin-reference/model/`, `kotlin-reference/data/`.
- Save envelope, CRC, migrations, sanitizer aligned across Kotlin, Rust, TS.
- TS vectors passed: `TS_VECTORS_OK checks=305`.
- Status: read, code-aligned, runtime-verified.

### 2. Core formulas — DONE
- Stage hierarchy and stage rules.
- Balance numbers, XP curves, training caps, derived stats.
- Combat math and combat speed.
- TS vectors assert the key values: `classXp`, `player`, `beastLvlXp`, `minionLvlXp`, `talentProficiency`, `proficiencyYieldMultiplier`, `stageCreditMultiplier`, `dropChance`.
- TS vectors ran end to end: `TS_VECTORS_OK checks=305`.
- Status: read, code-aligned, runtime-verified.

### 3. Engine systems — DONE
- Combat resolution.
- Offline simulation.
- Forge, alchemy, harvest, economy.
- Progression, slayer automation, talent system.
- Achievements, quests, daily login rewards.
- TS vectors assert combat, offline, slayer, talents, quests, achievements, daily login, and save round-trip.
- TS vectors ran end to end: `TS_VECTORS_OK checks=305`.
- Status: read, code-aligned, runtime-verified where the vectors cover it.

### 4. Arsenal UI — IN PROGRESS
- Kotlin source: `kotlin-reference/ui/screens/arsenal/`.
- TS start: `trueidle-ts/src/ui/screens/arsenal/`.
- Files started:
  - `index.ts` — Arsenal vocabulary and tab constants.
  - `Grid.ts` — grid tile HTML helpers.
  - `ArsenalScreen.ts` — Arsenal screen body.
- Wired into: `GameUI.ts` as a tab body.
- What is left in this piece:
  - Fix the current TS errors on the Arsenal files.
  - Fix the two callable-object errors in `ArsenalScreen.ts`.
  - Keep imports correct for `src/ui/screens/arsenal/`.
  - Wire inspect, unequip, equip, sell, use, and merge handlers cleanly.
  - Add any missing Arsenal sub-view HTML if the Kotlin Arsenal screen needs it.
- Gate check for this piece:
  - `npx tsc --noEmit`
  - `npm run build`
  - `node .verify-dist/test_vectors.js`
  - `cargo test --lib`
- Status: started, not done.

### 5. Remaining UI layers — NOT DONE
Work through the Kotlin UI tree one piece at a time.

Priority order for the UI pieces:
- Arsenal sub-views and helpers, if still missing after the Arsenal piece.
- Genesis sub-tabs and sub-screens.
- Forge sub-tabs and sub-screens.
- Harvest sub-tabs and sub-screens.
- Settings sub-tabs and sub-screens.
- Slayer sub-tabs and sub-screens.
- Stats sub-tabs and sub-screens.
- Training sub-tabs and sub-screens.
- Combat sub-screens.
- Forge sub-screens.
- DevPanel and dev chrome.
- LaunchLoadingScreen and boot overlays.
- Motion, stage visuals, and battery/power support if the Kotlin app has them.

For each UI piece:
1. Read the Kotlin source for that piece.
2. Decide whether it already exists in TS.
3. If it is missing or wrong, add or fix the TS files.
4. Keep the shell wiring up to date.
5. Run the gate check for that piece.
6. Record the result in the parity record.

## Gate check for every piece

After each subsystem or UI piece:
1. `cd trueidle-ts && npx tsc --noEmit`
2. `cd trueidle-ts && npm run build`
3. `cd trueidle-ts && npx tsc -p tsconfig.verify.json && node .verify-dist/test_vectors.js`
4. `cd trueidle-engine && cargo test --lib`

All four must be green before the piece is marked done.

## Parity record

For each subsystem, record in `docs/PARITY_REPORT.md`:
- Kotlin source file.
- Rust file, if any.
- TS file, if any.
- Status: matched, partial, missing, or unreachable.
- Gaps: what is not yet the same.

Do not claim a subsystem is done until the Kotlin source for it has been read and compared.

## Rules

- Do not batch many subsystems and then check. Check after each one.
- Keep the live Pages build serving.
- Keep `docs/` honest with the current state.
- Do not overclaim Kotlin parity before the Kotlin tree is reachable and the remaining UI surface is brought in and re-verified.
- Pick one deploy path and finish it. Do not try both repos at once.
- Tell the user which remote and which deployment target to use.

## What this plan does not promise

- It does not promise Kotlin parity before the Kotlin tree is reachable.
- It does not promise the Kotlin tree is recoverable from this workspace.
- It does not promise a full UI clone before the component tree exists.
- It does not promise the port is already started.

## Immediate next action

Fix the current TS errors on the Arsenal files, then wire the Arsenal screen cleanly into the shell, then run the gate check for the Arsenal piece.

After that, move to the next UI piece in the priority order above.
