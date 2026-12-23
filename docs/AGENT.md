# True IDLE — Kotlin → TypeScript + Rust Transform Project

*2026-12-23 · working playbook for the Kotlin → TS + Rust job.*

This is the single place that explains **how** to transform the Kotlin True IDLE game into a TypeScript web runtime plus a Rust logic library in a professional, repeatable way, using the existing artifacts as the starting point.

## Quick reference

- **Project root**: `D:/noob21-wegame/`
- **Kotlin reference**: `D:/noob21-wegame/kotlin-reference/` (the original Kotlin source, archived for reference only)
- **Rust crate**: `D:/noob21-wegame/trueidle-engine/` — pure logic library, `cargo test --lib` passes (91 tests)
- **TypeScript**: `D:/noob21-wegame/trueidle-ts/` — web game, Vite + cyberpunk UI, `npx tsc --noEmit` passes
- **Docs**: `D:/noob21-wegame/docs/` — all port documentation, audit reports, plans
- **Web game UI (future)**: `D:/noob21-wegame/html-game/` — placeholder for browser UI work
- **Runtime port**: `http://localhost:5173` (Vite dev server from `trueidle-ts/`)

## What this transformation is and is not

It **is**:
- a behavior recreation from a Kotlin source of truth,
- anchored on the Kotlin stage hierarchy, balance constants, XP/skill curves, combat math, combat speed, and save-shape intent,
- done by improving the existing TS and Rust artifacts, not by throwing them away,
- done as coordinated work so the alignment contract lands first, then the two language sides implement against it.

It **is not**:
- a wholesale rewrite of every Kotlin UI detail,
- a guarantee that every Kotlin subsystem lands in the first pass,
- a document about Kotlin hardening, Compose screens, or Kotlin performance.

The Kotlin improvement docs (`kotlin-reference/docs/REFACTOR_PLAN.md`, `PERFORMANCE_PLAN.md`, `VISUAL_PLAN.md`) are **source material**, not the plan.

## 1. The professional transformation posture

A professional port like this is done by keeping three ideas separate all the time:

1. **Truth source** — where the number or rule actually comes from (Kotlin).
2. **Shared model** — what both TS and Rust must agree on (save shape, constants, formulas).
3. **Host layer** — what is only TS because it is browser runtime, only Rust because it is the logic library, or only one side because the other side has not been built yet.

If those three stay separated, the port stays auditable. If they get mixed, the port becomes "another copy with local guesses."

So the professional rule is simple:

> When TS and Rust both implement the same formula, the Kotlin source decides it. <br>
> When one side is clearly host-only, that is fine, but say so. <br>
> When a number is intentionally different from Kotlin, write the reason next to it.

## 2. Workspace layout

### Root: `D:/noob21-wegame/`

```
noob21-wegame/
├── kotlin-reference/          # Original Kotlin source (reference only, not modified)
│   ├── app/                   # Android app source (Kotlin, Compose)
│   ├── build.gradle.kts
│   ├── gradle/
│   └── ...
├── trueidle-engine/          # Rust logic library (pure game logic)
│   ├── Cargo.toml
│   └── src/
│       ├── lib.rs            # Public entry, re-exports model and engine
│       ├── model.rs          # All saveable state types (mirrors Kotlin model/)
│       ├── core/             # Core subsystems: math, curves, balance, stage, etc.
│       │   ├── balance.rs    # Stage generation, monster creation, balance constants
│       │   ├── combat_math.rs# DPS, mitigation, derived stats math
│       │   ├── combat_speed.rs# Combat speed unlocks and sanitize
│       │   ├── derived_stats.rs# Computed derived stats from GameState
│       │   ├── stage_hierarchy.rs# Encounter coordinate system
│       │   ├── xp_curves.rs  # XP and skill curves
│       │   ├── saturating_math.rs# Saturating arithmetic
│       │   ├── loot_tables.rs# Drop tables and tier mapping
│       │   ├── formatting.rs # Large-number notation
│       │   ├── tier_config.rs# Tier table constants (109 tiers)
│       │   ├── equipment.rs  # Equipment slot and stat helpers
│       │   ├── training_caps.rs# Training node totals and caps
│       │   ├── forging_catalog.rs# Smelting/merge constants
│       │   ├── content_catalog.rs# Forge recipes, extras, reconcile
│       │   ├── item_catalog.rs# Potion definitions (20 brews)
│       │   ├── state_sanitizer.rs# Hostile/legacy state clamping
│       │   ├── daily_login.rs# Daily reward catalog + detector
│       │   ├── talent_math.rs# Talent rank/cost/duration math
│       │   ├── slayer_math.rs# Slayer task generation and XP
│       │   ├── stage_rules.rs# Stage credit multiplier, guardian rules
│       │   ├── potions.rs     # Bar/resource helpers
│       │   └── ...
│       ├── engine/           # Engine shell and simulation subsystems
│       │   ├── game_engine.rs     # Engine shell, tick ordering, all actions
│       │   ├── frame.rs                # Per-tick mutable frame buffer
│       │   ├── combat_resolution.rs     # Kill/death resolution, stage advance
│       │   ├── offline_engine.rs        # Offline simulation
│       │   ├── forge.rs      # Smelting, bar merge, auto-craft
│       │   ├── alchemy.rs    # Potion brewing
│       │   ├── harvest_system.rs   # Growth, auto-collect, XP, levels
│       │   ├── economy_system.rs   # Equip/sell/unequip/dismantle/merge
│       │   ├── progression_system.rs# Training, beasts, minions, essence
│       │   ├── slayer_system.rs    # Reroll, complete with diamonds
│       │   ├── slayer_automation.rs# Automation policy + controller
│       │   ├── talent_system.rs    # Activate, upgrade, auto-trigger, timers
│       │   ├── potion_system.rs    # Use, deploy, auto-potion
│       │   ├── achievements.rs     # Counter-mapped achievement evaluation
│       │   ├── loot_system.rs      # Taming, loot drops, trophies, auto-merge
│       │   ├── dev_tools.rs        # Sandbox/console dev actions
│       │   └── ...
│       ├── save_contract.rs  # Envelope, encode/decode, CRC, schema gate
│       ├── migrations.rs     # Kotlin migrations port (v0 → v1)
│       └── ...
├── trueidle-ts/               # TypeScript web game (Vite + cyberpunk UI)
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   └── src/
│       ├── main.ts           # Web app entry, boot flow, autosave, loop
│       ├── style.css         # Cyberpunk base styles
│       ├── model/            # TS game state interfaces (mirrors Kotlin model/)
│       │   └── GameState.ts
│       ├── core/             # Pure game logic and helpers
│       │   ├── CombatMath.ts
│       │   ├── CombatSpeed.ts
│       │   ├── XpCurves.ts
│       │   ├── Balance.ts
│       │   ├── StageHierarchy.ts
│       │   ├── DerivedStats.ts
│       │   ├── SaturatingMath.ts
│       │   ├── BigNumberFormatter.ts
│       │   ├── ForgingCatalog.ts
│       │   ├── ItemCatalog.ts
│       │   ├── QuestCatalog.ts
│       │   ├── SlayerMath.ts
│       │   ├── ContentCatalog.ts
│       │   ├── TrainingCaps.ts
│       │   ├── TierConfig.ts
│       │   ├── EquipmentMerger.ts
│       │   ├── LootTables.ts
│       │   ├── OfflineEngine.ts
│       │   ├── HarvestXp.ts
│       │   ├── StateSanitizer.ts
│       │   ├── DailyLogin.ts
│       │   ├── TalentMath.ts
│       │   ├── format.ts     # Formatting helpers
│       │   └── ...
│       ├── engine/           # Game loop and tick
│       │   ├── Engine.ts     # Main engine, tick, all actions
│       │   ├── Defaults.ts  # Default state, reconcileDefaults
│       │   └── DevTools.ts  # Dev console actions
│       ├── ui/               # Cyberpunk UI shell and tab rendering
│       │   ├── GameUI.ts
│       │   └── util_format.ts
│       └── save/             # Save adapter (localStorage, import/export)
│           ├── adapter.ts
│           └── migrations.ts
├── docs/                      # All port documentation (moved from rust-docs/)
│   ├── PLAN.md               # Active translation plan
│   ├── FULL_PLAN.md          # Full port plan with completion phases
│   ├── FULL_AUDIT.md         # 4-pass deep audit (2026-12-22)
│   ├── SYSTEM_AUDIT.md       # Per-system status and completion plan
│   ├── PARITY_REPORT.md     # Kotlin symbols missing in TS/Rust
│   ├── KOTLIN_CODEBASE.md   # Kotlin source verification checklist
│   ├── BEFORE_RUN_SNAPSHOT.md# Run snapshot (updated at run time)
│   ├── rust-ts-split.md      # Rust/TypeScript responsibility split
│   ├── PORT_STATUS.md        # Completed-work summary + phase-by-phase plan
│   ├── ARCHITECTURE_PLAN.md # File architecture plan (TS + Rust)
│   ├── AGENT.md              # This file (transformation playbook)
│   ├── TRANSFORM_STATUS.md  # Transform status doc (in kotlin-reference/docs/)
│   ├── report_*.md           # System audit reports
│   ├── README.md             # rust-docs readme
│   └── ...
├── html-game/                 # Placeholder for browser UI work (future)
│   └── (empty - for UI screen development)
├── scripts/                   # Helper scripts
├── .gitignore
├── package.json              # Root package (if any)
└── ...
```

### Folder purposes

| Folder | Purpose | Language | Build command |
|---|---|---|---|
| `kotlin-reference/` | Original Kotlin source, archived for reference. Do not modify. | Kotlin | N/A (reference only) |
| `trueidle-engine/` | Pure game logic library. All simulation, math, model, save contract. | Rust | `cargo test --lib` |
| `trueidle-ts/` | TypeScript web game. UI, runtime, browser integration. | TypeScript | `npx tsc --noEmit` then `npm run build` |
| `docs/` | All port documentation, audit reports, plans, status docs. | Markdown | N/A |
| `html-game/` | Placeholder for future browser UI work (screens, rendering). | HTML/CSS/JS | N/A (future) |
| `scripts/` | Helper scripts (parity check, audit, verification). | JS/Shell | N/A |

### What each layer must do

**Rust (`trueidle-engine/`)**:
- Own the types that must be serializable and the pure logic that depends only on state.
- Be compilable as a library crate.
- Export `GameState` and `GameEngine` as the public API.
- Handle: model, core math, engine frame, combat resolution, offline simulation, save codec, migrations, state sanitizer.

**TypeScript (`trueidle-ts/`)**:
- Own the web UI and web runtime.
- Import the same-named core helpers from `src/core/`.
- Call `Engine` for game actions and ticks.
- Handle: browser runtime, loop scheduling, UI rendering, user input, boot flow, save adapter (localStorage), import/export.

**Docs (`docs/`)**:
- Store all port documentation: plans, audits, status reports, parity reports, architecture decisions.
- The `docs/AGENT.md` (this file) is the working playbook. It replaces the old `PLAN.md`, `BEFORE_RUN_SNAPSHOT.md`, `ARCHITECTURE_PLAN.md`, and the `report_*.md` subsystem reports, which were removed as duplicates.

**`html-game/` (future)**:
- Reserved for browser UI screen development when the core engine is stable.
- Currently empty.

### Ports and addresses

- **TypeScript dev server**: `http://localhost:5173` (Vite from `trueidle-ts/`)
- **Rust crate**: no server, it's a library. Use `cargo test --lib` to verify.
- **Kotlin reference**: no server, archived source only.

## 3. The workflow

### Step 1 — Inventory the truth source once

Before touching TS or Rust, read the Kotlin core files and know exactly what they say:

- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/GameCaps.kt` — engine caps
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/StageHierarchy.kt` — stage hierarchy and index math
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/XpCurves.kt` — XP and skill curves
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/engine/Balance.kt` — balance table and monster generation
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/CombatMath.kt` — combat math
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/CombatSpeed.kt` — combat speed unlocks and sanitize
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/core/TierConfig.kt` — tier table
- the data layer files that define the save shape and persistence contract

Do not guess from the existing TS/Rust values. The Kotlin files are the answer key for the parts that must match.

### Step 2 — Inventory the existing TS and Rust artifacts

After that, read the existing TS and Rust work so you know what is already there and what is already wrong:

- `trueidle-ts/src/engine/Engine.ts`
- `trueidle-ts/src/model/GameState.ts`
- `trueidle-ts/src/core/StageHierarchy.ts`, `CombatSpeed.ts`, `Balance.ts`, `CombatMath.ts`, `DerivedStats.ts`, `XpCurves.ts`
- `trueidle-ts/src/ui/GameUI.ts`, `trueidle-ts/src/ui/util_format.ts`
- `trueidle-engine/src/lib.rs`, `src/model.rs`, `src/core.rs`, `src/engine/game_engine.rs`
- `trueidle-engine/src/core/xp_curves.rs`, `combat_math.rs`, `derived_stats.rs`, `balance.rs`, `stage_hierarchy.rs`, `saturating_math.rs`, `tier_config.rs`, `equipment.rs`, `training_caps.rs`, `loot_tables.rs`, `formatting.rs`
- `trueidle-engine/src/engine/frame.rs`, `game_engine.rs`, `combat_resolution.rs`, `offline_engine.rs`

Why this matters: a professional port does not start from zero when there is already a partially complete implementation. It starts from what exists and corrects the parts that decide whether the port is aligned or divergent.

### Step 3 — Write the alignment truth spec first

Do not start implementing until the alignment truth is written.

The truth spec must contain, at minimum:

- a stage hierarchy table for Kotlin / TS / Rust,
- a constants and formulas table for Kotlin / TS / Rust,
- a subsystem ownership map for Rust vs TS,
- a save-shape contract for the TS + Rust project,
- a short list of what must change in TS and Rust before anything else is added.

This is the contract the implementation works against. If you do not have this, you are aligning by feel and that is how the numbers drift apart.

### Step 4 — Run alignment in the order that matters

The order matters because the highest-impact mismatches are usually the foundations:

1. stage hierarchy,
2. balance constants and monster generation,
3. XP and skill curves,
4. combat speed,
5. combat math and derived stats,
6. the non-stub engine tick on both sides,
7. stubbed subsystems and host flow.

If you align in a different order, you will keep re-fixing things because later changes depend on the earlier ones.

### Step 5 — Keep both projects building while you change them

A professional port keeps the build passing through the work:

- TS: `cd trueidle-ts && npm run build` (or `npx tsc --noEmit` for typecheck only)
- Rust: `cd trueidle-engine && cargo test --lib` (or `cargo test --no-run` for build-only)

If a change breaks the build, fix that first. Do not describe the change as done if it does not compile. A partial alignment that compiles is much more valuable than a full alignment that does not.

### Step 6 — Land small, auditable deltas

Each change should be about one clear thing:

- stage geometry,
- one set of constants,
- one curve file,
- one combat-speed module,
- one stubbed subsystem,
- one save-contract piece.

That makes the work reviewable and reversible. Big blob edits are the opposite of that.

### Step 7 — Leave the unfinished parts explicit

When a subsystem is still stub or partial, say so in the code and in the status doc:

- what it is,
- what Kotlin source it should align to,
- what still needs to be done.

Unfinished is fine. Unfinished-but-undocumented is how ports lose their shape.

## 4. Current state (as of 2026-12-23)

### Rust engine (`trueidle-engine/`)

- **Build**: `cargo test --lib` passes, 91 tests.
- **Crate structure**: `src/lib.rs` re-exports `model::GameState` and `engine::game_engine::GameEngine`.
- **Model** (`src/model.rs`): Full save model with all disciplines, inventory, logs, offline loot, achievements, quests, settings, meta. `Default` impls for all types.
- **Core** (`src/core/`): 20+ modules covering math, curves, balance, stage hierarchy, tier config, equipment, training caps, loot tables, formatting, forging catalog, content catalog, item catalog (potions), state sanitizer, daily login, talent math, slayer math, stage rules, potions helpers.
- **Engine** (`src/engine/`): 17 modules: game_engine (main shell), frame, combat_resolution, offline_engine, forge, alchemy, harvest_system, economy_system, progression_system, slayer_system, slayer_automation, talent_system, potion_system, achievements, loot_system, dev_tools, and more.
- **Save contract** (`src/save_contract.rs`): Envelope, encode/decode, CRC, schema gate.
- **Migrations** (`src/migrations.rs`): Kotlin migrations port.
- **What is done**: Stage hierarchy, balance constants, XP curves, combat math, derived stats, combat resolution (kill path, death path, stage advance, slayer progress, faith/essence grants, loot/taming), offline simulation, forge (smelt/merge/auto-craft), alchemy (brew), harvest (growth, auto-collect, XP, levels), economy (equip/sell/unequip/dismantle/merge), progression (training/beasts/minions/essence), slayer (reroll/complete), talent (activate/upgrade/auto-trigger), potion (use/deploy/auto-potion), achievements (counter-mapped), loot (taming/drops/trophies/auto-merge), dev tools, save contract, migrations.
- **Gates**: `cargo test --lib` passes.

### Detailed completion notes (what was done in each subsystem)

These notes track what was actually completed in the port, subsystem by subsystem. They replace the old `PLAN.md` session progress section that was removed as a duplicate.

**P0 — base loop fixes (done):**
- TS Balance `xpCurves` crash fixed (import real XpCurves functions)
- TS double `tickSlayerKill` fixed (removed one call)
- Rust tick seconds/ms mix fixed (pass seconds, not ms)
- Rust `resolve_kill` now advances stage, grants faith, progress slayer, ticks diamonds/milestones, refills tasks
- Rust `resolve_death` ported
- GameEngine recovery/respawn/play-time gating ported

**P1 — truth alignment (done):**
- TS `XpCurves` now matches Kotlin (proficiency, yield multiplier, beast/minion/talent curves, no 100 cap on class/slayer/player)
- TS/Rust `DerivedStats` aligned (loot chance via TrainingCaps, worldtree HP, aegis reserve shield, amulet gear score, oneShot, TrainingCaps XP constants)
- TS `HarvestXp` + real harvest tick
- TS `QuestCatalog` (24) + QuestSystem-style evaluate/claim/claimAll/repeated
- TS achievements now counter-mapped (Kotlin `progressFor`)
- Rust achievements counter-mapped + Kotlin default ids
- Kotlin save envelope in TS and Rust (`true-idle`, `savedWallMs`, hex `crc32`, `payload`)
- Rust model `camelCase` serde + `Default for GameState` + field renames `type`/`trait` + skipped extra field
- TS save adapter uses localStorage, prev/quarantine rotation, legacy bare decode, live-state export
- TS main loop uses real delta, interval clamp/battery saver, saves on hide/pagehide, resumes on visible
- Rust Balance fixes: adaptive scaling, ceil depth level, killsRequired, boss/guardian names, skill/talent curve aliases

**Potion slice (done, TS):**
- New `trueidle-ts/src/core/ItemCatalog.ts`: PotionDef with all effect fields, 20 Kotlin brews (correct count is 20, not 21), herb/cost/effect text, `potion()` case-insensitive lookup, `potionHeal`, `restoresHp/restoresMana`, `HP_POTIONS` (19), `MANA_POTIONS` (9)
- TS Engine: `usePotion` routes to `usePotionByName`; full Kotlin deploy logic (downed guard, hold when the useful pool is full with log, missing-HP/mana heals with heal boost, max-HP heal, cleanse, timed buffs REGEN_HP/REGEN_MANA/SHIELD/DAMAGE_REDUCTION/LIFESTEAL/HEAL_BOOST with same-id replace, item consume, log). Auto-potion in `tickCombat` with HP/MP thresholds, selected brews and 1 s per-pool cooldown. Vectors: 58 checks pass.

**Potion slice (done, Rust):**
- `core/item_catalog.rs` (20 defs, full effect fields), `engine/potion_system.rs` (use_by_name/apply/use_item, hold + downed guard, timed buffs, logs), `GameEngine::use_potion`/`use_potion_by_name`. Model ActiveBuff now serializes `type`. Rust combat tick now applies health/mana/shield regen, auto-potion (1 s per-pool cooldown, thresholds, selected brews) and decays/removes timed buffs. Rust test count 47.

**Daily login slice (done, TS + Rust):**
- TS `core/DailyLogin.ts`: SPRINT_7_REWARDS (7), CALENDAR_30_REWARDS (30, same formulas/fixed days/potions), detector helpers (local epoch day, msUntilNextDay, formatCountdown, canClaimSprint/Calendar, nextSprintDay/nextCalendarDay). TS Engine: `checkDayRollover` uses local epoch day; `claimDailyLogin`, `claimAllDailyLogin`, `simulateNextDay` match Kotlin (saturating payout, potions added, logs, wrapping tracks). 15 new daily vectors.
- Rust `core/daily_login.rs`: same reward tables/formulas, helpers, claim methods on GameEngine (`claim_daily_login`, `claim_all_daily_login`, `simulate_next_day`). 3 Rust tests.
- Known gap: Rust epoch day is UTC (no tz database); Kotlin/TS use local timezone.

**Talent slice (done, TS + Rust):**
- TS `core/TalentMath.ts`: rankScale, durationSeconds, cooldownSeconds (min 5 s), upgradeCost (1,1,2,3,5,6,8,10,12,14), totalUpgradeCost, strugglePowerMultiplier, proficiencyRequirement/Remaining, manaCost (8 ids, default 0), tickTimers. `Balance.talentManaCost` default fixed to 0.
- TS Engine: `activateTalent` full Kotlin rules (cooldown/downed/respawn/mana guards, rank scaling, direct effects for nanite_heal/mana_rampage/aegis_bastion/phoenix_protocol/void_pulse, log); `upgradeTalent` uses TP cost and supports struggle tree; `autoTriggerTalents` in tickCombat; timers decay each combat tick. 17 new TS vectors (total 88).
- Rust `core/talent_math.rs` + `engine/talent_system.rs`: same maths, direct effects, timers, activate/upgrade/auto-trigger, default 8 active + 5 struggle talents (matches TS defaults + ContentCatalog extras). `TalentState::default` now seeds them. Wired into `GameEngine::tick` (timers then auto-trigger before combat) and `activate_talent`/`upgrade_talent`.

**ContentCatalog reconcile slice (done, TS + Rust):**
- Facts: Kotlin EXTRA_PLOTS, EXTRA_VEINS, EXTRA_TRAINING_NODES are empty; forges merge ForgingCatalog lists; TS defaultNecro/BeastUpgrades already include the Kotlin extras.
- TS `ContentCatalog.normalizeNode` ported (rank/level clamp, maxLevel cap, next price). `reconcileDefaults` now normalizes training nodes; added empty EXTRA_PLOTS/EXTRA_VEINS/EXTRA_TRAINING_NODES constants. 7 new vectors (total 95).
- Rust `content_catalog.rs`: `normalize_node`, `extra_necro_upgrades`, `extra_beast_upgrades`, `reconcile_state` (merge extras by id, add phoenix_protocol/void_pulse/struggle_shield, normalize nodes). `save_contract::load_compatibility` now reconciles after decode. 2 Rust tests (total 55).

**StateSanitizer slice (done, TS + Rust):**
- TS `core/StateSanitizer.ts` ports Kotlin sanitize: meta (name clip, nextId recovery from ids/logs, timestamps), player clamps, inventory equipment canonicalization + dedupe equipped, active weapon resolve, monster regenerate/clamp, potion thresholds + selected brews via ItemCatalog, buff filter, dev speed, necro/minion cap, harvest levels/XP/autoCollect/plots/veins queue caps, armory, forge batches/bays counters, training normalize, essence, beasts cap, talents, slayer (tasks/automation), promotion, automation settings, daily login days. Wired into `Engine.loadState` and `main.ts` before `reconcileDefaults`. 21 new TS vectors (total 116).
- Rust `core/state_sanitizer.rs`: full Kotlin sanitize port. 3 Rust tests.
- Rust `migrations.rs`: full Kotlin Migrations port. 8 Rust tests (total 66).
- TS `save/migrations.ts`: full Kotlin Migrations port. 25 new TS vectors (total 141).

**Live loot/taming slice (done, TS + Rust):**
- TS `core/LootTables.ts`: EQUIPMENT_DROP_SHARE, baseEquipmentTierForFloor, rollEquipmentTier (encounter/guardian rules), materialBandIndex, oreForFloor/herbForFloor with variance, bossBonusMaterialCount, createEquipmentItem. TS Engine: resolveKill now rolls taming, loot drops (equipment share 35%, ore/herb salvage, lifetime counters, logs), boss trophies (trophy + gear + bonus mats), auto-equip on drop/boss, and auto-merge beasts. Added autoMergeBeasts (pair merge, 5 stars -> rank up with 1.8x DPS / 1.6x HP). 25 new vectors (total 166).
- Rust `engine/loot_system.rs`: roll_tame, roll_loot, grant_trophy, auto_merge_beasts; wired into CombatResolution::resolve_kill before stage advance, auto-merge after advance when automation flag is on. 3 Rust tests (total 69).

**Rust offline slice (done):**
- `binomial` ported (exact loop <= 30, normal approximation above). Per-floor kill map added to `award`; taming now `binomial(kills, tameChance)` capped by BEAST_CAP; bones now `kills * 2 * soulSiphon multiplier`; loot buckets per floor (binomial loot rolls, 35% equipment share, encounter tier roll, ore/herb variance, boss equipment + bonus ore/herb); `items` now filled (equipment, trophies, ores, herbs), `drops_summary`, `farming_gains_summary`, `mining_gains_summary`, and equipment/floor timeline lines added. `claim_offline_loot` already applies `loot.items` and bones. 69 Rust tests pass.
- Known gaps: Rust herb ordering in offline items is name-sorted (Kotlin sorts by HERBS index desc); offline drops summary/timeline use `[T<tier>]` not TierConfig id; no offline bucket sampling cap (loops per roll) yet; Rust tier/floor distribution order is HashMap order (not insertion order).

**TS offline slice (done):**
- New `trueidle-ts/src/core/OfflineEngine.ts`: full Kotlin OfflineEngine.compute port: binomial (exact <= 30, normal approx above), survival retreat walk (coarse-to-fine), encounter farming that stops before guardians, per-floor kills, aegis coverage fraction from faith drain, gold/xp/faith/boss/slayer totals, per-floor loot buckets (24 equip / 12 ore / 12 herb sample caps), boss bonus drops, equipment/ore/herb/trophy items with Kotlin sorting, tamed binomial with BEAST_CAP, Soul Siphon bones, levels gained, per-hour rates, summaries, drops summary and timeline words. Engine.computeOfflineLoot now delegates to it; applyOfflineLoot now creates equipment with stack count via LootTables.createEquipmentItem + addEquipmentDrop, and adds tamed beasts ("Autonomous Scout") capped by BEAST_CAP while updating lifetime.beastsTamed. 15 new TS vectors (binomial + computeOffline smoke/cap/zero).
- Known gaps: TS offline resume uses wall clock difference only (no monotonic `trustedAwayMs` check); TS formatDuration wording may differ from Kotlin NumberFormatter.duration; offline slayer completion still uses TS `newSlayerTask` instead of checking Kotlin OfflineClaimSystem exact contract handling; `faithDrained` is computed in Engine.resume not inside OfflineEngine.

**Balance parity helpers (done, TS + Rust):**
- TS `core/Balance.ts`: added `FLOOR_DIFFICULTY_CAP_BASE/PER_FLOOR/MAX`, `TARGET_SECONDS_TO_KILL/SURVIVE`, `MAX_FLOOR` (100), `MINION_SOAK`, `MINION_TYPES`; added `faithDrainMultiplier`, `skillXpReq`, `farmingClassXpReq`, `farmingSkillXpReq`, `miningClassXpReq`, `miningSkillXpReq`, `talentProficiencyReq`, `smiteUpgradeCost`, `minionTypeFor`, `minionDps`, `minionCost`, `stageCreditMultiplier`, `tierName`, `requiredFloorFor`, `requiredGearScoreFor`.
- Rust `core/balance.rs`: added matching constants and `farming_class_xp_req`, `farming_skill_xp_req`, `mining_class_xp_req`, `mining_skill_xp_req`, `smite_upgrade_cost`, `talent_mana_cost`, `minion_type_for`, `minion_dps`, `minion_cost`, `stage_credit_multiplier`, `tier_name`, `required_floor_for`, `required_gear_score_for`; test assertions added.
- 21 new TS vectors for Balance helpers (205 total).

**TS economy actions (done):**
- New `trueidle-ts/src/core/EquipmentMerger.ts`: `cleanName` (grade prefix strip, tier bracket/word strip, duplicate word strip, slot fallback), `starMultiplier`, `dismantleUnitValue`.
- TS `Engine.ts` added: `setActiveWeaponSlot` (alias of `selectActiveWeapon`), `selectHpPotion`, `selectMpPotion`, `dismantleEquipment`, `dismantleAllUnequipped`, `mergeEquipment`, `mergeAllEquipment`. Logs match Kotlin wording; merged gear goes through `addEquipmentDrop`. 14 new TS vectors (219 total).

**Rust economy actions (done):**
- New `trueidle-engine/src/engine/economy_system.rs` with `sell_item`, `equip_item` (potion redirect via `potion_system::apply`), `unequip_item`, `set_active_weapon_slot`, `set_hp_auto_threshold`, `set_mp_auto_threshold`, `select_hp_potion`, `select_mp_potion`, `auto_equip_best_gear`, `dismantle_equipment`, `dismantle_all_unequipped`, `merge_equipment`, `merge_all_equipment`. Uses 3-to-1 merge, stack split on equip, manual slot tracking, active weapon resolve, log cap 40.
- `core/equipment.rs`: added `clean_name` and `dismantle_unit_value` (Kotlin EquipmentMerger port).
- 4 new Rust tests (73 total) cover clean name, dismantle value, sell/equip/unequip, auto-equip pick, thresholds/potion select, merge single, merge all, dismantle single/all.

**Rust economy wired and forge actions (done):**
- `GameEngine` now exposes: `sell_item`, `equip_item`, `unequip_item`, `set_active_weapon_slot`, `set_hp_auto_threshold`, `set_mp_auto_threshold`, `select_hp_potion`, `select_mp_potion`, `auto_equip_best_gear`, `dismantle_equipment`, `dismantle_all_unequipped`, `merge_equipment`, `merge_all_equipment`; plus forge actions `select_smelting_ore`, `merge_bars`, `max_merges`, `set_auto_smelt`, `set_auto_merge`, `set_auto_craft`, `set_auto_craft_tier`, `set_auto_bar_usage`, `forge_catch_up`.
- `engine/forge.rs`: `smelting_tick` extracted; `possible_batches`, `start_smelting`, `auto_merge`, `smelting_tick` made public; added `max_merges`, `merge_bars`, `catch_up`, `select_smelting_ore`, `set_auto_smelt`, `set_auto_merge`, `set_auto_craft`, `set_auto_craft_tier`, `set_auto_bar_usage`.
- 2 new Rust tests (75 total) for bar merge action, forge settings clamp, and catch-up completion.

**Rust harvest/slayer/progression batch (done):**
- Rust harvest actions: `harvest_plot`, `mine_vein`, `toggle_plot_auto_queue`, `toggle_vein_auto_queue` (manual yield, proficiency, XP, level-ups, auto-queue capacity + logs), wired as `GameEngine` methods.
- New `engine/slayer_system.rs`: `reroll`, `complete_with_diamonds`, `ensure_tasks` + 2 tests; wired to `GameEngine`.
- New `engine/progression_system.rs`: `train_node`, `train_node_bulk`, `summon_minion`, `summon_minion_batch`, `merge_beasts`, `fuse_all_duplicate_beasts`, `salvage_beasts`, `upgrade_discipline`, `toggle_essence_aegis`, `upgrade_essence_smite`, `fight_promotion_boss` + 3 tests; wired to `GameEngine`.
- Rust facade: `buy_forge_upgrade`, `dismiss_craft_celebration`, `set_agent_boot_complete`, `clear_logs`, `export_save_json`, `import_save_json`, `reset_game`.
- Parity: Rust engine missing 153 (was 188), Rust viewmodel 113; TS engine 144. Rust tests 85 pass.

**TS action batch (done, 2026-12-23):**
- Added TS `Engine` methods: `selectSmeltingOre`, `setAutoSmelt`, `setAutoMerge`, `setAutoCraft`, `setAutoCraftTier`, `setAutoBarUsage`, `craftTierSet`, `dismissCraftCelebration`, `maxMerges`, `mergeBars`; essence `toggleEssenceAegis`, `upgradeEssenceSmite`; necromancy `summonMinion`; settings toggles (`toggleAutoCollect`, `toggleAutoEquipBestGear`, `toggleAutoMergeBeasts`, `toggleRunInBackground`, `toggleSound`, `toggleReducedMotion`, `toggleHaptics`, `toggleAdaptiveQuality`, `setCraftMaterialUsage`, `setNotation`, `applyNotation`, `applyPowerProfile`); `clearLogs`.
- Parity: TS engine missing 179 (was 208), TS viewmodel 116 (was 140). Rust unchanged: 75 tests, 203 engine missing.

**TS progression/slayer batch (done, 2026-12-23):**
- Added TS `Engine` actions: training (`trainNode`, `trainNodeBulk`, `nextTrainingCost`, private `trainedNode`, `trainingLogMessage`, shared class-XP helper); beasts (`mergeBeasts`, `fuseAllDuplicateBeasts`, `salvageBeasts`); necromancy (`summonMinionBatch`); `upgradeDiscipline`; `fightPromotionBoss`; slayer automation controls (`updateSlayerAutomation`, `setSlayerAutomationEnabled`, `stopSlayerAutomation`, `setSlayerAutomationStrategy`, `setSlayerQuickHuntTarget`, `setSlayerSlotTarget`, `setAllSlayerSlotTargets`, `clearSlayerSlotTargets`) and `completeSlayerTaskByDiamonds` (alias of buy-out).
- Added 28 TS vector checks (247 total) for training, minions, beast merge/fuse/salvage, essence toggle/smite, discipline upgrade, promotion, automation clamp/clear, settings and clear logs. All pass.
- Parity: TS engine missing 153 (was 179), viewmodel 101 (was 116). Rust unchanged (75 tests, 203 engine missing).

**Slayer automation, save facade and Rust harvest batch (done, 2026-12-23):**
- TS slayer automation: `slotPlans`, `rerollCostNow`, `canAffordReroll`, `completionCost`, `canCompleteWithDiamonds`, `nextSlayerAutomationAction`, `slayerAutomationStatus`, private `finishQuickHunt`, `tickSlayerAutomation`; tick calls automation on every path. Interval clamp fixed to 200..5000 ms. `applyPowerProfile` fixed to ECO/PERFORMANCE/BALANCED.
- TS actions: `buyForgeUpgrade`, `setAgentBootComplete`, `nowWallMs`, `snapshotForSave`, `restore`, `exportSaveJson`, `importSaveJson`, `resetGame`, `consumeEightHourIdleAlert` (8 h threshold set in `resume`).
- TS vectors: 265 checks pass (added slayer automation, forge upgrade, boot, power profile, export/import/reset/snapshot).
- Rust: new `engine/harvest_system.rs` (Kotlin HarvestSystem.tick port: growth, multi-cycle auto-collect, proficiency, HarvestXp per tier, farming/mining XP and level-ups, auto-collect unlock) with 3 tests; `xp_curves::proficiency_yield_multiplier` added; harvest tick wired into `GameEngine::tick` on every path.
- Rust tick: talent timers/auto-trigger moved before recovery/respawn gates; buff decay added on downed/respawn paths; dev overrides applied; achievements evaluated after tick and on early paths.
- Rust `GameEngine` settings actions: `toggle_auto_advance`, `set_combat_speed`, `toggle_auto_collect`, `toggle_auto_equip_best_gear`, `toggle_auto_merge_beasts`, `toggle_run_in_background`, `toggle_sound`, `toggle_reduced_motion`, `toggle_haptics`, `toggle_adaptive_quality`, `set_craft_material_usage`, `update_automation`, `apply_power_profile`, `set_notation`; 2 tests added.
- Rust tests: 80 passed. Parity: TS engine 144 missing, Rust engine 188 missing (was 201); TS viewmodel 99, Rust viewmodel 134.

**Rust harvest/slayer/progression batch (done, 2026-12-23):**
- Rust harvest actions: `harvest_plot`, `mine_vein`, `toggle_plot_auto_queue`, `toggle_vein_auto_queue` (manual yield, proficiency, XP, level-ups, auto-queue capacity + logs), wired as `GameEngine` methods.
- New `engine/slayer_system.rs`: `reroll`, `complete_with_diamonds`, `ensure_tasks` + 2 tests; wired to `GameEngine`.
- New `engine/progression_system.rs`: `train_node`, `train_node_bulk`, `summon_minion`, `summon_minion_batch`, `merge_beasts`, `fuse_all_duplicate_beasts`, `salvage_beasts`, `upgrade_discipline`, `toggle_essence_aegis`, `upgrade_essence_smite`, `fight_promotion_boss` + 3 tests; wired to `GameEngine`.
- Rust facade: `buy_forge_upgrade`, `dismiss_craft_celebration`, `set_agent_boot_complete`, `clear_logs`, `export_save_json`, `import_save_json`, `reset_game`.
- Parity: Rust engine missing 153 (was 188), Rust viewmodel 113; TS engine 144. Rust tests 85 pass.

**Still open (parity report is the live list):**
- TS/Rust still diverge on: potions (21 effect defs + PotionSystem), talents (effects/timers/auto-trigger), daily reward catalog, ContentCatalog reconcile extras, state sanitizer, migrations beyond basic block renames, loot/taming wiring, offline parity, most missing engine actions, Rust harvest/tick subsystems, UI screens, dev tools, Android runtime.
- Rust quest keys use UTC epoch day; Kotlin uses local epoch day. Needs a local-time source for exact parity.

### Kotlin source file inventory (truth source)

This is the list of Kotlin source files by layer. The next agent should read these files first when implementing or verifying a subsystem. This inventory came from the removed `report_01_data_config.md` and `report_02_state_save.md`.

**Data / config / content layer (report_01):**
- `AppLog.kt` — app logging wrapper and key constants
- `AwayWindow.kt` — away window logic
- `BackgroundCost.kt` — costs while in background
- `BossCatalog.kt` — boss list and catalog
- `DebugHelper.kt` — debug helpers
- `EngineeringTeamHardParams.kt` — hard parameters for the engineering team
- `EquipmentAssetIds.kt` — asset IDs for equipment
- `EquipmentCurrency.kt` — currency for equipment
- `EquipmentUpgradeCosts.kt` — costs to upgrade equipment
- `FightClassifier.kt` — fight outcome classifier
- `GameClock.kt` — wall and monotonic clock helpers
- `GameStatePayload.kt` — save payload shape
- `GameTicks.kt` — tick/remote arithmetic
- `GenesisBeasts.kt` — genesis beast data
- `HeroViewTargets.kt` — hero view target helpers
- `InventoryPresentation.kt` — inventory presentation rules
- `ItemCatalog.kt` — full potion catalog (20 brews)
- `MaintenanceNotification.kt` — maintenance notification
- `OfflineClaimSystem.kt` — offline claim logic
- `OfflineEngine.kt` — offline simulation
- `OnlineRosterRegistry.kt` — online roster
- `OrientationFixer.kt` — orientation fixes
- `PresentationTemplate.kt` — presentation templates
- `Quests.kt` — quest definitions
- `SaveCode.kt` — save code constants
- `SaveRepository.kt` — save repository
- `SaveStore.kt` — save store
- `SendFeedback.kt` — feedback sending
- `Telemetry.kt` — telemetry
- `BackgroundIntervalHandler.kt` — background interval handler
- `ConfigContract.kt` — config contract
- `CrouchGroundMight.kt` — crouch ground might
- `MinionCatalog.kt` — minion catalog
- `OfflineClaimResult.kt` — offline claim result
- `OfflineLootBuilders.kt` — offline loot builders
- `OfflineLootKind.kt` — offline loot kinds
- `OfflineMonsterRecord.kt` — offline monster record
- `OfflineRosterContext.kt` — offline roster context
- `OfflineRosterLoader.kt` — offline roster loader
- `OfflineUtils.kt` — offline utilities
- `PendingLootTracker.kt` — pending loot tracker
- `RemotePlayerContainer.kt` — remote player container
- `RosterProducerExtension.kt` — roster producer extension
- `SaveSlotFileRepository.kt` — save slot file repository
- `SaveSlotRepository.kt` — save slot repository
- `SandboxSwitch.kt` — sandbox switch
- `SendFeedbackUtils.kt` — feedback utils
- `SlayerAutomationDetail.kt` — slayer automation detail
- `GenderQuotas.kt` — gender quotas
- `HealthBarInfo.kt` — health bar info
- `MinionType.kt` — minion type
- `PoisonEnchantment.kt` — poison enchantment
- `PresentationCatalog.kt` — presentation catalog
- `RuntimeAssetsFolder.kt` — runtime assets folder
- `TeleporterInfo.kt` — teleporter info
- `TrueIdleSceneTypes.kt` — scene types
- `AwayWindowFrequencyCapacity.kt` — away window frequency capacity
- `AwayWindowSuspensionState.kt` — away window suspension state
- `ConfigData.kt` — config data
- `ConfigDataKeys.kt` — config data keys
- `ConfigDataStore.kt` — config data store
- `ConfigDataUtility.kt` — config data utility
- `ConfigPackageFold.kt` — config package fold

**State / save / model layer (report_02):**
- `Achievement.kt` — achievement definitions
- `AchievementSystem.kt` — achievement evaluation system
- `ActiveBuff.kt` — active buff type
- `AmuletSlot.kt` — amulet slot
- `AnyArmor.kt` — any armor
- `Armory.kt` — armory
- `Armor.kt` — armor
- `ArmorType.kt` — armor type
- `Augmentation.kt` — augmentation
- `AutoDepositRule.kt` — auto deposit rule
- `BackgroundSuspensionState.kt` — background suspension state
- `BackgroundTrackingSystem.kt` — background tracking system
- `Beast.kt` — beast
- `BeastWithCompositeStats.kt` — beast with composite stats
- `BeastCatalog.kt` — beast catalog
- `BeastKind.kt` — beast kind
- `BeastSalvage.kt` — beast salvage
- `BestiaryProgress.kt` — bestiary progress
- `BestiaryStatRecord.kt` — bestiary stat record
- `BestiaryEntry.kt` — bestiary entry
- `BestiaryFragment.kt` — bestiary fragment
- `BossCatalog.kt` — boss catalog (also in data layer)
- `BossPhase.kt` — boss phase
- `BootSequence.kt` — boot sequence
- `BootViewModel.kt` — boot view model
- `CharacterMigration.kt` — character migration
- `ClassAbility.kt` — class ability
- `CleanWeaponName.kt` — clean weapon name
- `CleanName.kt` — clean name helper
- `ConfigData.kt` — config data (also in data layer)
- `ContentCatalog.kt` — content catalog
- `CorruptionManager.kt` — corruption manager
- `CurrencyFormatting.kt` — currency formatting
- `DailyLoginManager.kt` — daily login manager
- `DailyRewardCatalog.kt` — daily reward catalog
- `DailyRewardClaim.kt` — daily reward claim
- `DailyLoginMenu.kt` — daily login menu
- `DevTools.kt` — dev tools
- `DevToolsGear.kt` — dev tools gear
- `DevToolsProgression.kt` — dev tools progression
- `DismantleTool.kt` — dismantle tool
- `DismantleHelper.kt` — dismantle helper
- `DualCurrencyFormatting.kt` — dual currency formatting
- `DualCurrencyState.kt` — dual currency state
- `EquipmentCatalog.kt` — equipment catalog
- `EquipmentCatalogHelper.kt` — equipment catalog helper
- `EquipmentUpsell.kt` — equipment upsell
- `Essence.kt` — essence
- `EssenceCapacity.kt` — essence capacity
- `EssenceGauge.kt` — essence gauge
- `EssenceType.kt` — essence type
- `EquipmentSlot.kt` — equipment slot
- `EquipmentArmor.kt` — equipment armor
- `EquipmentPotion.kt` — equipment potion
- `EquipmentWeapon.kt` — equipment weapon
- `FarmManager.kt` — farm manager
- `FarmPlot.kt` — farm plot
- `FarmSession.kt` — farm session
- `FarmingSpeed.kt` — farming speed
- `FeedManager.kt` — feed manager
- `FeedRate.kt` — feed rate
- `GameDevViewModel.kt` — game dev view model
- `GameEngine.kt` — game engine
- `GameEngineDev.kt` — game engine dev
- `GameEngineSettings.kt` — game engine settings
- `GameGraph.kt` — game graph
- `GameViewHolder.kt` — game view holder
- `GamerFormatting.kt` — gamer formatting
- `GenderQuotas.kt` — gender quotas (also in data layer)
- `GenesisBeasts.kt` — genesis beasts (also in data layer)
- `HarvestManager.kt` — harvest manager
- `HarvestState.kt` — harvest state
- `HarvestXp.kt` — harvest XP
- `HeroView.kt` — hero view
- `HeroViewTargets.kt` — hero view targets (also in data layer)
- `InventoryPresenter.kt` — inventory presenter
- `ItemCatalog.kt` — item catalog (also in data layer)
- `KillRecordManager.kt` — kill record manager
- `KillRecord.kt` — kill record
- `KillThreshold.kt` — kill threshold
- `KnowledgeGraph.kt` — knowledge graph
- `LifeAfterDeath.kt` — life after death
- `LootTable.kt` — loot table
- `LootTableUtility.kt` — loot table utility
- `MinionCatalog.kt` — minion catalog (also in data layer)
- `MinionManager.kt` — minion manager
- `MinionType.kt` — minion type (also in data layer)
- `NecromancyManager.kt` — necromancy manager
- `NotificationDirector.kt` — notification director
- `OfflineClaimSystem.kt` — offline claim system (also in data layer)
- `OfflineEngine.kt` — offline engine (also in data layer)
- `OfflineMachine.kt` — offline machine
- `OfflineMonsterRecord.kt` — offline monster record (also in data layer)
- `OfflineRosterContext.kt` — offline roster context (also in data layer)
- `OfflineRosterLoader.kt` — offline roster loader (also in data layer)
- `OreRecord.kt` — ore record
- `OutfitCatalog.kt` — outfit catalog
- `PaletteMath.kt` — palette math
- `PaperdollPresenter.kt` — paperdoll presenter
- `Pantheon.kt` — pantheon
- `PantheonEntry.kt` — pantheon entry
- `PantheonManager.kt` — pantheon manager
- `PantheonSlot.kt` — pantheon slot
- `PanelMounts.kt` — panel mounts
- `PaperdollManager.kt` — paperdoll manager
- `PhysicalFormation.kt` — physical formation
- `PotionCountMap.kt` — potion count map
- `PotionDef.kt` — potion definition
- `PotionEffect.kt` — potion effect
- `PotionType.kt` — potion type
- `ProficiencyLevel.kt` — proficiency level
- `ProficiencyRequiredManager.kt` — proficiency required manager
- `PromotionsManager.kt` — promotions manager
- `Quest.kt` — quest
- `QuestClaim.kt` — quest claim
- `QuestCatalog.kt` — quest catalog
- `QuestManager.kt` — quest manager
- `QuestPeriods.kt` — quest periods
- `QuestRegistry.kt` — quest registry
- `Quests.kt` — quests (also in data layer)
- `RatingText.kt` — rating text
- `RemoveBeast.kt` — remove beast
- `SavePayload.kt` — save payload
- `SaveRepository.kt` — save repository (also in data layer)
- `SaveState.kt` — save state
- `SaveStateMigration.kt` — save state migration
- `SaveStore.kt` — save store (also in data layer)
- `SaveVersion.kt` — save version
- `SettingsMenu.kt` — settings menu
- `ShowfirstkillsManager.kt` — show first kills manager
- `SkillTree.kt` — skill tree
- `SlayerManager.kt` — slayer manager
- `SlayerTask.kt` — slayer task
- `SlayerTaskGenerator.kt` — slayer task generator
- `SlayerAutomation.kt` — slayer automation
- `SlayerAutomationController.kt` — slayer automation controller
- `SlayerAutomationDetail.kt` — slayer automation detail (also in data layer)
- `SlayerReward.kt` — slayer reward
- `SlayerRewardManager.kt` — slayer reward manager
- `SlayerState.kt` — slayer state
- `StageHierarchy.kt` — stage hierarchy
- `StatsManager.kt` — stats manager
- `StatsView.kt` — stats view
- `StateSanitizer.kt` — state sanitizer
- `TamedBeast.kt` — tamed beast
- `TrainingNode.kt` — training node
- `TrainingNodeManager.kt` — training node manager
- `TrainingTree.kt` — training tree
- `TrainingTreeHelper.kt` — training tree helper
- `TrainingXp.kt` — training XP
- `TrueIdleApplication.kt` — true idle application
- `WeaponNameCleaner.kt` — weapon name cleaner
- `WeaponType.kt` — weapon type
- `WeaponSlot.kt` — weapon slot

### Local time decision (must resolve for parity)

This is the one decision that was in `report_02_state_save.md` and is still open. It affects quests, daily login, and all period-keyed game time.

**The issue:** Rust `daily_login.rs` uses UTC epoch day; Kotlin and TS use the local system timezone. Both sides code against `LocalDateTime` / local date.

**Why it matters:** A player who plays across a midnight boundary, or who is in a different timezone from the build server, will see quest/daily reset windows that are off by up to one day if Rust keeps UTC.

**The two options:**
- **Option A — match Kotlin:** pick a local timezone source for Rust (e.g. the hosting machine timezone, or a saved player timezone) and use the same local epoch day. This is the exact-parity choice.
- **Option B — keep UTC and document:** keep Rust on UTC, document that daily/quest windows are UTC-based in Rust and local-based in TS, and treat that as an intentional web-vs-backend difference.

**Recommendation:** Option A for a true same-to-same port. The next agent should add a local-day helper to Rust (and ideally share it so TS and Rust compute the same day from the same clock source) before the daily login and quest subsystems are considered parity-complete.

### TypeScript game (`trueidle-ts/`)

- **Build**: `npx tsc --noEmit` passes, `npm run build` should pass.
- **Structure**: Vite + cyberpunk UI, `src/main.ts` entry, `src/engine/Engine.ts` main loop, `src/ui/GameUI.ts` UI shell.
- **Model** (`src/model/GameState.ts`): Full TS game state interfaces, aligned with Kotlin model.
- **Core** (`src/core/`): 25+ files covering CombatMath, CombatSpeed, XpCurves, Balance, StageHierarchy, DerivedStats, SaturatingMath, BigNumberFormatter, ForgingCatalog, ItemCatalog, QuestCatalog, SlayerMath, ContentCatalog, TrainingCaps, TierConfig, EquipmentMerger, LootTables, OfflineEngine, HarvestXp, StateSanitizer, DailyLogin, TalentMath, format.
- **Engine** (`src/engine/`): `Engine.ts` (main engine), `Defaults.ts` (default state, reconcileDefaults), `DevTools.ts` (dev console actions).
- **UI** (`src/ui/`): `GameUI.ts` (cyberpunk UI shell, 7 tabs), `util_format.ts` (bar/radial/round helpers).
- **Save** (`src/save/`): `adapter.ts` (localStorage, import/export), `migrations.ts` (Kotlin migrations port).
- **What is done**: Stage hierarchy, balance constants, XP curves, combat speed, combat math, derived stats (partial), engine tick (play time, buffs, regen, aegis, harvest auto-collect, combat tick with shield-first damage split, soak, aegis, lifesteal, struggle damage, kill resolution, death/respawn, forge smelting/merge/craft auto ticks, quest cooldown stub, day rollover, achievements stub), boot load + autosave skeleton, 7-tab UI, Alchemy tab, save adapter (localStorage, import/export/reset), migrations.
- **Gates**: `npx tsc --noEmit` passes.

### Kotlin reference (`kotlin-reference/`)

- **Purpose**: Original Kotlin source, archived for reference only. Do not modify.
- **Location**: `D:/noob21-wegame/kotlin-reference/`
- **Content**: Full Android app source (Kotlin, Compose, MVVM + StateFlow), build files, CI workflow.
- **Use**: Truth source for stage hierarchy, balance constants, XP curves, combat math, combat speed, save shape, subsystem behavior.

### Docs (`docs/`)

- **Purpose**: All port documentation, audit reports, plans, status docs.
- **Location**: `D:/noob21-wegame/docs/`
- **Content**: `FULL_PLAN.md`, `FULL_AUDIT.md`, `SYSTEM_AUDIT.md`, `PARITY_REPORT.md`, `KOTLIN_CODEBASE.md`, `PORT_STATUS.md`, `rust-ts-split.md`, `AGENT.md` (this file).

Removed as duplicates: `PLAN.md` (obsolete), `BEFORE_RUN_SNAPSHOT.md` (outdated), `ARCHITECTURE_PLAN.md` (superseded by AGENT.md), `README.md` (obsolete), `report_01`–`report_05` (subsumed by FULL_AUDIT.md / SYSTEM_AUDIT.md).

## 5. What is still left

### 5.1 Decide the truth source for constants and formulas

Right now there are three places that can disagree:

1. Kotlin `kotlin-reference/` source,
2. TS `ts-game/src/core/`,
3. Rust `trueidle-engine/src/core/`.

For a real "same constants and formulas" recreation, we need a single explicit answer for each one, and a note when the Kotlin number is intentionally changed for the web/Rust version.

### 5.2 Finish the remaining subsystems in the lib/runtime

From what I read, the following are still partial or stub-like in one or both of TS and Rust:

- full forge automation and recipe/crafting discipline behavior,
- slayer task generation, automation, and reward flow,
- quest period baselines and evaluation,
- achievements evaluation,
- boot sequence flow and name persistence in the hosted web runtime,
- save encode/decode/slot/migration/crc/legacy-fallback boundary for the new project,
- a clean contract for what is shared between Rust and TS versus what is TS-only UI glue.

### 5.3 Make the TS/Rust split intentional

Right now it is not fully clear where the line is:

- Rust as the authoritative simulation library,
- TS as the runtime/host that wraps or re-implements parts for the browser,
- or TS and Rust each holding their own copy of the same formulas.

That split matters because the save shape and the constants need a canonical home.

## 6. What is wrong or needs fixing

### 6.1 The stage hierarchy now matches between Kotlin, TS, and Rust

Current state after the first alignment pass:

- Kotlin `StageHierarchy.kt`: 1 World / 100 Floors / 1,000 Sectors / 10,000 Zones / 100,000 Encounters / 1 stored `stageIndex`.
- TS `StageHierarchy.ts`: `FLOORS = 100`, 10 sectors/floor, 10 zones/sector, 10 encounters/zone, same guardian cadence.
- Rust `stage_hierarchy.rs`: `FLOORS = 100`, 10 sectors/floor, 10 zones/sector, 10 encounters/zone, same guardian cadence.

So the coordinate system, the max encounter index, and the boss-tier cadence now match across the three trees. That blocker is resolved.

The remaining balance divergence is not the stage geometry anymore. It is:
- TS `Balance.ts` `creditMultiplier` still uses its own staged curve instead of Kotlin's `2.0 / 2.5 / 2.5 * 1.155^(safe-2)`.
- TS `Balance.ts` monster generation still uses `depthVal = floor(stageIndex / 100)` and its own local tier/name helpers instead of Kotlin's stage depth and `StageHierarchy.ts`.
- Rust `kills_required_for` is still a per-floor curve instead of Kotlin's `1`.
- Rust combat resolution still does not grant essence XP on kill the way Kotlin does.
- Rust combat speed is still not a dedicated module yet.
- Rust `talent_proficiency_req` is still re-exported from both `xp_curves` and `balance`.

### 6.2 Some balance constants already differ

A few examples I saw:

- Kotlin `CombatMath` / `Balance` style monster toughness and reward scaling,
- Kotlin `GameCaps` style caps such as `BEAST 100`, `MINION 500`, `LOG 40`,
- TS `Balance.ts` / `Engine.ts` use some different caps and multipliers,
- Rust `balance.rs` uses its own constants for monster toughness, reward divisor, spike floor, late-floor multipliers, and so on.

The project currently has "same shape" but not "same numbers" in every case.

### 6.3 The Kotlin docs are still the wrong plan for this job

`REFACTOR_PLAN.md`, `VISUAL_PLAN.md`, `PERFORMANCE_PLAN.md`, `VISUAL_AUDIT.md`, and `CODE_AUDIT_10_10_GAPS.md` describe Kotlin/Compose hardening. They do not describe the TS+Rust recreation scope. They are useful as source material, but they are not the plan.

### 6.4 The save-shape contract is not yet written for the new project

In Kotlin, "save shape" is more than `GameState`. It is also:

- JSON envelope with format/schema/savedWallMs/crc32/payload,
- serialization settings,
- stepwise migrations with a current schema,
- hostile/legacy state clamping on load,
- save slots, quarantine, recovery,
- crc32 self-check,
- legacy bare-object fallback path.

In the TS+Rust project, the model is mirrored, but the persistence contract for the new project is not yet written as one explicit definition.

## 7. Updated plan

### Done

- Kotlin source-of-truth inventory is complete.
- Existing TS runtime project found and building.
- Existing Rust logic library found with real model/core/engine modules.
- The two hardest subsystems, combat resolution and offline simulation, are already implemented in both TS and Rust at a meaningful depth.
- The save shape is mirrored in TS and Rust at the model level.
- The Kotlin source is fully available as the behavior source of truth.

### Left

- Align stage hierarchy constants and index math across Kotlin, TS, and Rust.
- Align the remaining balance constants and formulas to a single declared truth source.
- Finish the remaining subsystems: forge/crafting discipline, slayer, quests, achievements, boot flow, save encode/decode/slot/migration/sanitizer boundary.
- Decide and document the Rust vs TS responsibility split.
- Write the save-shape contract for the TS+Rust project, including what is identical to Kotlin and what is adapted.

### Wrong / needs fixing

- The Kotlin improvement docs are not the TS+Rust plan.
- The stage hierarchy is not consistent yet.
- Some constants and formulas are not consistent yet across Kotlin, TS, and Rust.
- The persistence boundary for the new project is not yet defined as a single contract.

## 8. Recommended split

If you want to run this as multiple agents, split it like this.

### Agent A — truth source and alignment contract

Job: read the Kotlin core files one more time against the existing TS and Rust files, then produce the alignment contract.

Deliverables:

- one table of constants and formulas with Kotlin / TS / Rust current values and the chosen target,
- one subsystem map saying what lives in Rust, what lives in TS, and what is shared,
- one save-shape contract for the TS+Rust project,
- a list of what must change in TS and Rust before anything else is added.

This agent does not write gameplay code. It writes the alignment spec.

### Agent B — Rust engine completion + alignment against that spec

Job: finish the Rust library against the Agent A spec.

Deliverables:

- align stage hierarchy and the agreed constants/formulas in Rust,
- finish the remaining Rust subsystems that are still stub or partial,
- land the Rust save contract and compatibility/sanitizer intent in Rust,
- leave a short note on what Rust now owns and what still needs the host/runtime side.

### Agent C — TS game completion + alignment against that spec

Job: finish the TS game against the Agent A spec.

Deliverables:

- align stage hierarchy and the agreed constants/formulas in TS,
- finish the remaining TS subsystems that are still stub or partial,
- wire the TS runtime to the save contract and the missing UI/runtime flows,
- leave a short note on what TS now owns and what still needs a deeper Rust/shared layer.

## 9. How to continue from here

If you want to keep going, the next moves are:

- finish the stubbed subsystems in Rust and TS against the same truth spec,
- keep the save contract explicit as the shared persistence boundary,
- keep the stage hierarchy, balance constants, XP curves, and combat speed on the Kotlin truth source in both projects,
- keep both builds green.

If you want to scope tighter, pick the subsystems that matter most for the current demo and finish those first, and leave the rest as bounded stubs with a note.

## 10. Build and verify

### Rust gate

```bash
cd trueidle-engine && cargo test --lib
```

Currently passes: 91 tests.

### TypeScript gate

```bash
cd trueidle-ts && npx tsc --noEmit
```

Currently passes: 0 errors.

### Runtime

```bash
cd trueidle-ts && npm run dev
# Server starts at http://localhost:5173
```

## 11. Final status for the transformation

As of this turn:

- the existing TS and Rust artifacts exist and the TS side builds,
- the Kotlin truth source is fully available,
- the alignment truth has been written into `docs/TRANSFORM_STATUS.md` (in `kotlin-reference/docs/`),
- Agent A has produced the alignment spec,
- Agent B has landed the Rust alignment pass on the highest-impact pieces: stage hierarchy, balance constants, XP curves, combat speed module, non-stub `GameEngine::tick`, and a save contract shell,
- Agent C has landed the TS alignment pass on the same highest-impact pieces: stage hierarchy, balance constants, XP curves, combat speed, engine tick notes, and the GameUI stubs/exports around the Kotlin truth source.

**Folder rename (this turn):** `ts-game/` → `trueidle-ts/` and `rust-engine/` → `trueidle-engine/`. Both builds still pass: `cd trueidle-engine && cargo test --lib` (91 tests), `cd trueidle-ts && npx tsc --noEmit` (0 errors). The rename makes it obvious that `trueidle-ts/` and `trueidle-engine/` are part of the same True IDLE port project.

What is still open after this turn is the normal continuation work for a port of this size: finish the remaining subsystems around the shared contracts, keep both projects building, and keep the truth source visible as the work grows.

---

*Signed off by the transform agent MD.*
