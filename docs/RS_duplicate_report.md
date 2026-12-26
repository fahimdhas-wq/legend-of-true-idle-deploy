# Duplicate report — Rust tree

This report lists files/symbols in `trueidle-engine` that exist as duplicate or parallel content, with the verification status and whether they are candidates for removal.

## 1. Duplicate formatter intent

### Pair
- `trueidle-engine/src/core/formatting.rs`
- `trueidle-ts/src/core/BigNumberFormatter.ts`

### What I verified
- Both implement the same large-number formatting feature for their own runtime.
- Both define equivalent mode types, default config intent, and the same formatting paths (`GROUPED`, `SCIENTIFIC`, `COMPACT`, `ALPHABETIC`-style suffix modes).
- Both are the authoritative formatter for their own tree.

### Verdict
- Same-purpose duplication across trees, not a same-project duplicate to delete.
- Keep both, but keep them aligned to the shared contract.

---

## 2. Dev/sandbox actions

### Pair
- `trueidle-engine/src/engine/dev_tools.rs`
- `trueidle-ts/src/engine/DevTools.ts`

### What I verified, line by line for overlapping actions
- Overlapping exported action families:
  - speed: `set_speed` / `setSpeed`
  - currency add/set: `add_currency`/`set_currency` / `addCurrency`/`setCurrency`
  - progression: `unlock_all`, `level_hero`, `max_all_class_levels`, `max_smite`, `max_training_nodes`, `reset_training_nodes`, `reset_talents`
  - harvest helpers: `fill_all_plots`, `fill_all_veins`, `auto_queue_all`
  - army: `grant_minions`, `level_minions_to_max`, `clear_army`, `clear_beasts`, `grant_five_star_beasts`
  - slayer: `complete_slayer_task`, `dev_max_all_beasts`, `dev_spawn_custom_beast`, `dev_spawn_custom_minion`, `dev_set_slayer_level`
  - equipment: `dev_generate_custom_equipment`, `grant_gear_set`, `grant_max_tier_gear`
  - combined presets: `grant_max_army_and_beasts`, `clear_unequipped_inventory`, `grant_resource_stockpile`, `grant_potion_stockpile`, `grant_random_epic_gear`, `sell_all_junk`
  - stage navigation: `jump_to_floor`, `jump_to_stage`
  - combat helpers: `reset_cooldowns`, `full_heal`
  - currencies: `max_all_currencies`
  - achievements: `dev_complete_all_achievements`, `dev_claim_all_achievements`
  - scenarios: `dev_run_scenario`
  - quests: `dev_complete_all_quests`, `dev_reset_quest_board`
  - slayer extras: `dev_complete_all_slayer_tasks`
  - console parsing: `dev_run_command` + `help_text` vs TS `runCommand` and `HELP_TEXT`
- Overlapping constants checked:
  - `DEV_MIN_SPEED = 1`, `DEV_MAX_SPEED = 100`, `DEV_MAX_CURRENCY = 10_000_000_000_000`, `DEV_MAX_CLASS_LEVEL = 100`, `MAX_LEVEL`, `MAX_STAGE` all exist in both trees.
  - Rust also has `DEV_MAX_SLAYER_POINTS = 1_000_000` and `DEV_DEFAULT_TALENT_POINTS = 50`.
  - Rust `reset_talents` uses `DEV_DEFAULT_TALENT_POINTS`; TS `resetTalents` computes a refund instead.
- Internal shape checked for the shared areas:
  - currency kinds match (`GOLD`, `DIAMONDS`, `FAITH`, `BONES`, `SLAYER`, `TALENT`)
  - quest reset exists in both, but Rust has a simpler reset path today than TS
  - scenario sets overlap but are not identical strings or branches
  - console language overlaps on a shared subset, but Rust `dev_run_command` is currently smaller than TS `runCommand`

### Verdict
- There is real overlap between these two files.
- They are parallel implementations for two runtimes, so some overlap is expected and useful.
- Rust dev_tools also has extra actions not present in TS `DevTools`:
  - `fast_forward`, `instant_kill`, `toggle_god_mode`, `toggle_one_shot`, `toggle_infinite_mana`, `respawn_now`, `spawn_fresh_monster`, `dev_complete_slayer_task(task_id)`, `dev_complete_all_slayer_tasks`, `dev_run_command`, `fill`

### Candidates for removal/cleanup
- Only if the Rust dev console is meant to match TS:
  - reduce Rust `dev_run_command` to the shared subset, or
  - keep Rust as a simpler internal helper and accept the difference
- Do not remove the whole file; it is the Rust dev action surface.

---

## 3. Save envelope and CRC

### Pair
- `trueidle-engine/src/save_contract.rs`
- `trueidle-ts/src/save/adapter.ts` + `trueidle-ts/src/save/migrations.ts`

### What I verified
- Both define the same envelope shape intent: `format = "true-idle"`, `schema`, `savedWallMs`/`saved_wall_ms`, `crc32`, `payload`.
- Both use IEEE CRC-32 over UTF-8 text and write it as 8 lowercase hex digits.
- Both reject future schemas and validate CRC before trusting the payload.
- Both accept a bare legacy state shape as schema 0 and run migration steps before decode.
- Rust has the same compatibility intent and reuses its own migration chain for load compatibility.

### Verdict
- Same contract, implemented separately for each runtime.
- This is expected cross-tree parity, not a same-project duplicate to delete.

---

## 4. Re-exports through `core.rs` and `lib.rs`

### What I verified
- `core.rs` re-exports `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS` from `state_sanitizer`.
- The crate surface uses `pub use formatting::*`-style re-exports for the formatter.
- Dev_tools functions stay in the private `engine/dev_tools` module and are not re-exported as `core::*` based on the current grep results.

### Verdict
- This is a normal re-export layout, not a redundant duplicate file.
- Watch the constant parity gap:
  - TS is missing `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS`.

---

## 5. Tests

### What I verified
- `trueidle-engine/src/tests/dev_tools_test.rs` exercises many shared dev actions and console paths.
- It confirms shared behaviors like currency add/set, speed clamping, unlock/achievement state, scenario behavior, quest completion, talent reset behavior, and command parsing.

### Verdict
- Tests are not a duplicate to delete.
- They are the parity guard for the shared dev surface.

---

## Removal-ready duplicates

- Nothing in the Rust tree is a same-project duplicate worth removal based on the verification done here.
- The real duplication risk is cross-tree: dev_tools vs DevTools, formatting vs BigNumberFormatter, and the save contract vs save adapter/migrations. Those are parallel implementations, not same-project copies.

---

## Remaining items still needing deeper parity before removal work

- Quest reset parity: Rust `dev_reset_quest_board` vs TS `resetQuestBoard`.
- Scenario parity: Rust `dev_run_scenario` vs TS `runScenario`.
- Console parity: Rust `dev_run_command` vs TS `runCommand`.
- Constant parity: TS side is missing `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS`.

## Quick verification artifacts used

- `scripts/repeat_audit.sh` now resolves paths from the working folder and lists TS format importers, TS dev/sandbox surface, TS dev/sandbox constants, TS format surface, TS format file diff, TS save surface, RS dev/sandbox constants, RS save surface, and RS test files.
- TS side has no `DEV_MAX_SLAYER_POINTS` and no `DEV_DEFAULT_TALENT_POINTS` in `StateSanitizer.ts` or `DevTools.ts` (confirmed by grep).
- Rust side re-exports `DEV_MAX_SLAYER_POINTS` and `DEV_DEFAULT_TALENT_POINTS` from `core.rs` into the crate surface.
- Rust `dev_run_command` is a smaller console helper than TS `runCommand`; TS `runScenario` and Rust `dev_run_scenario` also differ in shape.
- The TS format wrapper diff shows the two wrapper files are almost identical; the only real difference is the `formatLong` vs `formatLong as fmtLong` export alias and the wrapper comment.
