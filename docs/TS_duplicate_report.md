# Duplicate report — TypeScript tree

This report lists files/symbols in `trueidle-ts` that exist as duplicate or parallel content, with the verification status and whether they are candidates for removal.

## 1. Duplicate formatter wrappers

### Pair
- `trueidle-ts/src/format.ts`
- `trueidle-ts/src/core/format.ts`

### What I verified
- Both files re-export the same `BigNumberFormatter` names (`format as fmt`, `formatLong` / `fmtLong`, `short as fmtShort`) and the same `ui/util_format` names (`barWidth`, `barHeight`, `radialValue`, `roundPercent`).
- The two wrapper files differ only in documentation line and export aliases:
  - `src/format.ts` exports `formatLong`
  - `src/core/format.ts` exports `formatLong as fmtLong`
  - `src/format.ts` re-exports from `"./core/BigNumberFormatter"` and `"./ui/util_format"`
  - `src/core/format.ts` re-exports from `"../core/BigNumberFormatter"` and `"../ui/util_format"`
- I checked the import graph for `".../format"` / `".../core/format"` across `trueidle-ts/src`.
- The app currently uses both surfaces:
  - `"../../core/format"` is the dominant import path in `src/ui/` and `src/ui/screens/`
  - `"../../format"` and `"../format"` are used by a few files such as `StableNumber.ts`, `GameUI.ts`, and `SectionCalendarCards.ts`

### Verdict
- These two wrapper files are duplicates in purpose and almost identical in content.
- Because both are imported, removal is not a single-file deletion. One wrapper can stay, but the other must be folded into the staying file or its imports must be redirected first.
- The cleaner removal path is to keep one canonical wrapper and make all imports point at it.

### Action
- Choose the canonical wrapper.
- Redirect the imports that use the non-canonical path to the canonical path.
- Remove the non-canonical wrapper file.
- Run a TS check to confirm no import breaks.

---

## 2. Duplicate number-formatting intent

### Pair
- `trueidle-ts/src/core/BigNumberFormatter.ts`
- `trueidle-engine/src/core/formatting.rs`

### What I verified
- These are not identical copies; they are two implementations of the same large-number formatting feature.
- Both define mode types, a default config with the same intent, and equivalent formatting paths (`GROUPED`, `SCIENTIFIC`, `COMPACT`, `ALPHABETIC`-style suffix modes).
- Both are the authoritative formatter for their own tree.

### Verdict
- Same-purpose duplication across trees, not a same-project duplicate to delete.
- Keep both, but do not let either drift independently from the shared intent.

---

## 3. Dev/sandbox actions

### Pair
- `trueidle-ts/src/engine/DevTools.ts`
- `trueidle-engine/src/engine/dev_tools.rs`

### What I verified, line by line for overlapping actions
- Overlapping exported action families:
  - speed: `setSpeed` / `set_speed`
  - currency add/set: `addCurrency`/`setCurrency` / `add_currency`/`set_currency`
  - progression: `unlockAll`, `levelHero`, `maxAllClassLevels`, `maxSmite`, `maxTrainingNodes`, `resetTrainingNodes`, `resetTalents`
  - harvest helpers: `fillAllPlots`, `fillAllVeins`, `autoQueueAll`
  - army: `grantMinions`, `levelMinionsToMax`, `clearArmy`, `clearBeasts`, `grantFiveStarBeasts`
  - slayer: `completeSlayerTask`, `maxAllBeasts`, `spawnCustomBeast`, `spawnCustomMinion`, `setSlayerLevel`
  - equipment: `generateCustomEquipment`, `grantGearSet`, `grantMaxTierGear`
  - combined presets: `grantMaxArmyAndBeasts`, `clearUnequippedInventory`, `grantResourceStockpile`, `grantPotionStockpile`, `grantRandomEpicGear`, `sellAllJunk`
  - stage navigation: `jumpToFloor`, `jumpToStage`
  - combat helpers: `resetCooldowns`, `fullHeal`
  - currencies: `maxAllCurrencies`
  - achievements: `completeAllAchievements`, `claimAllAchievements`
  - scenarios: `runScenario`
  - quests: `completeAllQuests`, `resetQuestBoard`
  - console parsing: `parseAmount` + `runCommand` / `HELP_TEXT` vs Rust `dev_run_command` and `help_text`
- Overlapping constants checked:
  - `DEV_MIN_SPEED = 1`, `DEV_MAX_SPEED = 100`, `DEV_MAX_CURRENCY = 10_000_000_000_000`, `DEV_MAX_CLASS_LEVEL = 100`, `MAX_LEVEL`, `MAX_STAGE` all exist in both trees.
  - Rust also has `DEV_MAX_SLAYER_POINTS = 1_000_000` and `DEV_DEFAULT_TALENT_POINTS = 50`.
  - TS does not have `DEV_MAX_SLAYER_POINTS` or `DEV_DEFAULT_TALENT_POINTS`; its `resetTalents` computes a refund instead.
- Internal shape checked for the shared areas:
  - currency kinds match (`GOLD`, `DIAMONDS`, `FAITH`, `BONES`, `SLAYER`, `TALENT`)
  - quest reset shapes exist in both, but TS keeps baseline/period detail while Rust has a simpler reset path today
  - scenario sets overlap (`NEAR_DEATH`, `ZERO_CURRENCIES`/`empty`-style, `FLOOD_INVENTORY`, `EMPTY_ROSTERS`, `ENDGAME_PEAK`/`power_up`-style, `MAX_FLOOR`) but are not identical strings or branches
  - console language overlaps on `help`/`?`, `gold`, `diamonds`, `faith`, `bones`, `slayer`, `talent`, `add`, `speed`, `floor`, `stage`, `hero`, `slayer.level`, `slayer.max`, `slayer.target`, `slayer.complete`, `quests.fill`, `achievements.unlock`, `achievements.claim`, `heal`, `kill`, `respawn`, `gear.max`, `beasts.max`, `army.max`, `sound`, `motion`, `battery`, `profile`, `scenario`, `unlockall`, `notation`, `reset`
  - Rust `dev_run_command` is currently a smaller, simpler helper than TS `runCommand`

### Verdict
- There is real overlap between these two files.
- They are parallel implementations for two runtimes, so some overlap is expected and useful.
- There is also duplicated dev-language surface that can be reduced if the Rust dev console is meant to stay close to TS.

### Candidates for removal/cleanup
- Only if the Rust dev console is meant to match TS:
  - reduce Rust `dev_run_command` to the shared subset, or
  - keep Rust as a simpler internal helper and accept the difference
- Do not remove either full file; they are the dev action surfaces for their own trees.

---

## 4. Save envelope and CRC

### Pair
- `trueidle-ts/src/save/adapter.ts` + `trueidle-ts/src/save/migrations.ts`
- `trueidle-engine/src/save_contract.rs`

### What I verified
- Both define the same envelope shape intent: `format = "true-idle"`, `schema`, `savedWallMs`/`saved_wall_ms`, `crc32`, `payload`.
- Both use IEEE CRC-32 over UTF-8 text and write it as 8 lowercase hex digits.
- Both reject future schemas and validate CRC before trusting the payload.
- Both accept a bare legacy state shape as schema 0 and run migration steps before decode.
- TS migrations cover: block renames, crafted-equipment stat recomputation, training key renames, slayer automation folding, forge seed, stage hierarchy folding, boot identity repair.
- Rust has the same compatibility intent and reuses the same migration chain through its own `migrations` module.

### Verdict
- Same contract, implemented separately for each runtime.
- This is expected cross-tree parity, not a same-project duplicate to delete.

---

## 5. Shared constants re-exported from dev/cap files

### Pair
- `trueidle-ts/src/core/StateSanitizer.ts`
- `trueidle-engine/src/core/state_sanitizer.rs` and `trueidle-engine/src/core.rs`

### What I verified
- TS re-exports dev constants from `StateSanitizer`.
- Rust re-exports `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS` through `core.rs` from `state_sanitizer`.
- The Rust dev_tools functions use `state_sanitizer::*` directly.

### Verdict
- This is a normal re-export pattern, not a redundant duplicate file.
- Watch the constant parity gap:
  - TS is missing `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS`.

---

## Removal-ready duplicates

- **Remove one of the two formatter wrapper files** (`src/format.ts` or `src/core/format.ts`) after confirming which one is canonical.
- Nothing else in the TypeScript tree is a same-project duplicate worth removal based on the verification done here.

---

## Final removal-ready duplicate list

### Confirmed duplicates worth removing

- `trueidle-ts/src/format.ts` and `trueidle-ts/src/core/format.ts` are redundant formatter wrappers.
  - They export the same helpers.
  - They differ only in the wrapper comment and the `formatLong` vs `formatLong as fmtLong` export alias.
  - Both are imported today, so removal is not a blind delete.
  - Removal plan: keep one canonical wrapper, redirect the other path’s imports to it, then delete the non-canonical file.

### Confirmed duplicates worth keeping

- `trueidle-ts/src/core/BigNumberFormatter.ts` and `trueidle-engine/src/core/formatting.rs` are parallel formatters for two runtimes.
- `trueidle-ts/src/engine/DevTools.ts` and `trueidle-engine/src/engine/dev_tools.rs` are parallel dev/sandbox surfaces for two runtimes.
- `trueidle-ts/src/save/adapter.ts` + `save/migrations.ts` and `trueidle-engine/src/save_contract.rs` are parallel save contracts for two runtimes.

### Confirmed parity gaps that block simple removal

- TS is missing `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS`.
- TS `resetTalents` computes a refund; Rust `reset_talents` uses `DEV_DEFAULT_TALENT_POINTS`.
- Rust `dev_run_command` is smaller than TS `runCommand`.
- TS `runScenario` and Rust `dev_run_scenario` differ in shape.
- TS `resetQuestBoard` and Rust `dev_reset_quest_board` differ in shape.

## Quick verification artifacts used

- `scripts/repeat_audit.sh` now resolves paths from the working folder and lists TS format importers, TS dev/sandbox surface, TS dev/sandbox constants, TS format surface, TS format file diff, TS save surface, RS dev/sandbox constants, RS save surface, and RS test files.
- TS side has no `DEV_MAX_SLAYER_POINTS` and no `DEV_DEFAULT_TALENT_POINTS` in `StateSanitizer.ts` or `DevTools.ts` (confirmed by grep).
- Rust side re-exports `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS` from `core.rs` into the crate surface.
- Rust `dev_run_command` is a smaller console helper than TS `runCommand`; TS `runScenario` and Rust `dev_run_scenario` also differ in shape.
- The TS format wrapper diff shows the two wrapper files are almost identical; the only real difference is the `formatLong` vs `formatLong as fmtLong` export alias and the wrapper comment.
