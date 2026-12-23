# TrueIdle full architecture audit (4 passes)

Date: 2026-12-22. Truth source: Kotlin tree under `kotlin code tranrom this to rust/app/src/main/java/com/aistudio/trueidle`.
Every gap below was checked, then re-checked against the file and line cited.

## Size snapshot
- Kotlin files: 281 (core 54, engine 30, model 13, data 3, runtime 6, viewmodel 3, ui 172); 68,272 lines total.
- TS files: 25 (5,736 lines at last count). Rust files: 34 (about 7,300 lines).
- Gates at audit time: `cargo test --lib` 25 passed, 0 failed; `npx tsc --noEmit` 0; `npm run build` 0; `http://localhost:5173` 200.

## Pass 1 — file inventory
| Kotlin area | Files | TS status | Rust status |
|---|---|---|---|
| `core/` | 54 | 14 TS core files; missing catalogs (ItemCatalog, HerbCatalogInfo, DailyRewardCatalog, MinionCatalog, BeastRankConfig, BeastSalvage, TalentMath, UpgradeCosts, EquipmentMerger, Equipment* catalogues, LootTables, HarvestXp, TierConfig colours, NumberFormatter, AwayWindow, GameClock, etc.) | 20 core modules; missing equivalents; `training_caps` and `stage_hierarchy` now real; `loot_tables` exists but is never called |
| `engine/` | 30 | 1 `Engine.ts` (1,718 lines) plus `Defaults.ts`; many systems missing or simplified (see Pass 2/3) | `game_engine.rs` 763 lines, `combat_resolution.rs` 589, `offline_engine.rs` 387, `forge.rs` 385, `alchemy.rs` 121, `achievements.rs` 118; `harvest_system.rs`, `economy_system.rs`, `progression_system.rs`, `potion_system.rs`, `talent_system.rs`, `slayer_automation.rs`, `dev_tools.rs` absent |
| `model/` | 13 | `model/GameState.ts` matches top-level `GameState` keys (27) | `model.rs` 1,210 lines, 34 `Default` impls; no `Default` for `GameState`; snake_case fields with no serde renaming |
| `data/` | 3 | `save/adapter.ts` (197) + `migrations_config.ts` (32); no migrations, no prev/quarantine slots | `save_contract.rs` (236); schema only, no migrations, sanitizer is a placeholder |
| `runtime/` | 6 | none (browser host) | none |
| `viewmodel/` | 3 | none (UI calls engine directly, loop in `main.ts`) | none |
| `ui/` | 172 | 1 `GameUI.ts` (1,431 lines), 7 tabs | not applicable (logic library) |

## Pass 2 — Kotlin public API vs TS/Rust
Kotlin `GameEngine` exposes about 95 public actions. TS `Engine` has about 60 methods (many private); Rust `GameEngine` has 10 public methods.

TS actions missing (verified by method list):
- Forge: `craftTierSet` public, `selectSmeltingOre`, `startSmelting` public, `mergeBars`, `setAutoSmelt`, `setAutoMerge`, `setAutoCraft`, `setAutoCraftTier`, `setAutoBarUsage`, `buyForgeUpgrade`, `dismissCraftCelebration`.
- Economy: `dismantleEquipment`, `dismantleAllUnequipped`, `mergeEquipment`, `mergeAllEquipment`, `usePotionByName`, `selectHpPotion`, `selectMpPotion`.
- Progression: `summonMinion`, `summonMinionBatch`, `mergeBeasts`, `fuseAllDuplicateBeasts`, `salvageBeasts`, `trainNode`, `trainNodeBulk`.
- Talents/essence: `upgradeDiscipline`, `toggleEssenceAegis`, `upgradeEssenceSmite`.
- Slayer automation: `setSlayerAutomationEnabled`, `stopSlayerAutomation`, `setSlayerAutomationStrategy`, `setSlayerQuickHuntTarget`, `updateSlayerAutomation`, `setSlayerSlotTarget`, `setAllSlayerSlotTargets`, `clearSlayerSlotTargets`.
- Quests/daily: `claimAllQuests`, `claimDailyLogin`, `claimAllDailyLogin`, `simulateNextDay`.
- Meta: `restore`, `snapshotForSave`, `reanchor`, `consumeEightHourIdleAlert`, `setAgentBootComplete`, `navStage`, `setStage`, `fightPromotionBoss`, `clearLogs`, `exportSaveJson`, `importSaveJson`, `resetGame`, `sanitize`, `nextIdFrom`, `evaluateAchievements` public.
- Name drift: TS `selectActiveWeapon` vs Kotlin `setActiveWeaponSlot` (and behavior differs, see Pass 3).

Rust public engine methods at audit time: `tick`, `resume`, `claim_offline_loot`, `brew_potion`, `claim_slayer_task`, `complete_slayer_task`, `seed_default_achievements`, `evaluate_achievements`, `resume_offline_slayer`, `quest_periods_mut`, plus helper methods. Missing: all equipment/economy actions, forge manual actions, upgrades, talents, training, beasts, minions, promotions, essence toggles, slayer reroll/buy-out/automation, stage navigation, daily login, settings.

## Pass 3 — subsystem deep checks

### Core tables
- `StageHierarchy.kt`, `StageRules.kt`, `TrainingCaps/Tiers/Prices`: done in the previous slice (TS + Rust), tests pass.
- `TierConfig.kt` (373 lines): TS/Rust carry only 109 IDs + rank lookups. Missing 28 families, 109 colours, `colorOf`, `of`, `compareRanks`, unknown colour/display name, brackets.
- `DerivedStats.kt` (323): Kotlin has 35 `Derived` fields. Rust `derived_stats.rs` has the 30 data fields and matches the feature checks. TS `DerivedStats.ts` is a stub returning 24 hard-coded numbers (missing `struggleHpBonus`, `struggleDefBonus`, `struggleManaBonus`, `struggleShieldBonus`, and all real formulas).
- `XpCurves.kt`: Rust matches (plus extra category helpers). TS `XpCurves.ts` diverges: `proficiency()` returns the talent curve `100*1.5^r` instead of `40*lvl^7+10*lvl`; missing `proficiencyYieldMultiplier`; beast curve uses a legacy formula; extra legacy curves (smithing/herblore/training/essence) exist that Kotlin does not have; `playerXpReq`/`slayerXpReq`/`classXpReq` clamp at 100 while Kotlin does not.
- **Critical TS bug:** `core/Balance.ts:17` has `const xpCurves = {} as any;` and lines 187/191/195 call `xpCurves.classXp/player/slayer`. `Engine.ts:18` imports `playerXpReq` from `Balance.ts` and calls it in `resolveKill` (lines 269-270) and offline claim (1357-1358) -> `TypeError: xpCurves.classXp is not a function` on the first kill. The TS game cannot complete a kill as shipped.
- `CombatMath.kt`: ARMOR_K and core helpers match (TS 105 lines, Rust 144 vs Kotlin 181). TS adds `totalDpsLite`/`beastDpsTaming` (not in Kotlin); no `dpsBreakdown`.
- `CombatSpeed.kt`: constants + `sanitize` match; TS lacks `isUnlocked`, `requiredLevelFor`, cycle constants, visual helpers; TS `XpCurves.combatSpeedSanitize` is an unused wrong duplicate (Engine imports the real one from `CombatSpeed.ts`).
- `Equipment.kt`: TS covers all helpers; Rust `equipment.rs` misses `equipped`, `is_equipment`, `resolve_active_weapon_slot`, `slot_stat_score`, `weapon_display_role`. Equipment names are generated in both ports (no authored catalogue).
- `ItemCatalog.kt`: 21 potion defs with full effects. TS has 21 recipe rows (name/herb/cost/effect/tier/value) but no effect fields (no `directMissingHpPct`, regen, shield, lifesteal, cleanse, durations); Rust recipe list has 20 potions and no effect fields. Ore/herb tables partly duplicated in other files.
- `ContentCatalog.reconcile` (Kotlin): merges EXTRA_PLOTS, EXTRA_VEINS, EXTRA_HARVEST/ESSENCE/NECRO/BEAST upgrades, EXTRA_TRAINING_NODES, talent extras, achievement extras, forge upgrade lists, and normalizes training node caps/cost. TS `ContentCatalog.ts` only has 5 of those extra lists (`EXTRA_HARVEST_UPGRADES`, `EXTRA_ESSENCE_UPGRADES`, `EXTRA_ACTIVE_TALENTS`, `EXTRA_STRUGGLE_TALENTS`, `EXTRA_ACHIEVEMENTS`); `reconcileDefaults` misses plots/veins/necro/beast/training additions and node normalization.
- `LootTables.kt`: Rust `loot_tables.rs` exists (143 lines) but no code outside `core.rs` calls it. TS has no loot-table module and `resolveKill` drops no items.
- `HarvestXp.kt`: 12 XP per tier per unit; absent in both ports.
- `DailyRewardCatalog.kt` + `DailyLoginDetector.kt`: 7 sprint and 30 calendar rewards, local-time epoch day, claim checks, countdown. Absent in TS/Rust. TS rollover uses UTC day; daily claim button just sets claimed days to 7/30 and adds +500 gold/+50 diamonds (`GameUI.ts:1215-1225`).

### Save system (critical)
Kotlin truth (`data/SaveRepository.kt`):
- Envelope: `format = "true-idle"`, `schema = 1`, `savedWallMs`, `crc32` as 8-digit hex string, `payload` as JSON string (camelCase field names).
- Decode accepts envelope or bare legacy payload, runs `Migrations.apply` for every schema, rejects future schema, verifies CRC, rotates `slot` -> `slot.prev`, quarantines corrupt/newer saves, exposes Recovered/Failed states.
- Json config: `ignoreUnknownKeys`, `encodeDefaults`, `isLenient`, `coerceInputValues`.

TS `save/adapter.ts` diverges:
- `format = "trueidle-json-v1"`, field names `saved_wall_ms`, `crc32` number, `payload_json` -> cannot read a Kotlin save/export.
- `saved_wall_ms` is always 0 on encode (so offline time is lost across browser reloads).
- Uses `sessionStorage` (comment says localStorage): save is cleared when the tab closes.
- `exportSave()` reads storage instead of the live engine state; no prev/quarantine slots; no migration; no sanitizer; adapter test is an 11-line placeholder never run.

Rust `save_contract.rs` diverges:
- Same wrong envelope shape (`"trueidle-json-v1"`, `saved_wall_ms`, `crc32: u32`, `payload_json`).
- `model.rs` has **zero** `serde(...)` attributes; fields are snake_case while Kotlin JSON is camelCase, and there are no defaults on fields -> cannot decode Kotlin payloads or partial saves. `GameState` has an extra field `achievement_progress_start` not in Kotlin and no `Default`.
- No migrations or sanitizer in the decode path (`load_compatibility` is a placeholder).

### TS engine
- `resolveKill` + `tickCombat`: `this.tickSlayerKill()` is called twice per kill (`Engine.ts:245` and `Engine.ts:264`) -> contracts advance 2 kills per kill.
- Combat is simplified vs Kotlin `CombatResolution.kt` (563 lines): no ammo/WeaponAmmo, no auto-potion deploy or potion buffs, no talent timer/auto-trigger/struggle effects (only `support_overclock` read in tick), no loot drops, no taming, no guardian pack rules, no promotion boss, no loot-based auto-equip.
- `Equip/unequip/sell` diverge from `EconomySystem.kt`:
  - `sellItem` sells equipped gear (Kotlin refuses with `SALE REFUSED` log) and logs nothing.
  - `equipItem` does not split stacks (`eq_<nextId>`), does not use `canonicalSlot`, does not add `manualEquipSlots`, does not log, does not route potions to usePotion.
  - `unequipItem` does not resolve active weapon, does not add `manualEquipSlots`, does not log.
  - `selectActiveWeapon` re-equips/unequips gear; Kotlin `setActiveWeaponSlot` only switches the active slot when that weapon is already equipped and logs `WEAPON DRAWN`.
- `usePotion` uses name substring checks and a flat 50% heal; Kotlin uses 21 potion definitions, refuses when downed, holds wasted potions with logs, applies regen/shield/damage-reduction/lifesteal/heal-boost buffs and cleanse. `usePotionByName`, auto-threshold deployment, potion selection setters missing.
- Harvest: `tickHarvest` only auto-collects ready plots/veins; **nothing advances growth progress** (Kotlin advances by `dt / (duration * 0.97^(lvl-1) * 0.92^speedRank))`). `collectPlot/collectVein` grant yield and reset progress, so harvest stops after first collect. Missing `harvest_speed`/`mining_speed` effects and multi-cycle auto-collect. Class XP uses `farmingSkillXp*0.01` instead of `HarvestXp.forYield` (12 * tier per item) and never levels farming/mining. Proficiency uses the wrong `XpCurves.proficiency` curve.
- Talents: `activateTalent` hard-codes 20 mana (Kotlin uses `TalentMath.manaCost`), does not apply talent effects/rank scaling, no auto-trigger, no `tickTalentTimers`, no struggle talent logic.
- Quests: TS has 10 generic inline definitions (`Engine.ts:592-604`) instead of Kotlin `QuestCatalog` 24 quests (6 daily `qd_*`, 6 weekly `qw_*`, 6 monthly `qm_*`, 6 repeatable `qr_*`). Period key logic is `now % 3` cycling which is not Kotlin's period keys; same 10 quests are copied into all three boards; no repeatable quests, no `reconcilePeriod`, no `claimAllQuests`, no `gearScore` counter (hard-coded 0). Rust `trueidle-engine/src/engine/game_engine.rs` has the same 10 generic quests (`default_quests`).
- Achievements: Kotlin `AchievementSystem` maps about 50 achievement ids to live counters (kills, floors, tamed, minions, ores, herbs, forged, brewed, slayer level, missions, rerolls, diamonds spent, promotion, gold, diamonds, training, play time). TS/Rust evaluate only 7 log-text triggers using different ids (`first_kill`, `level_5`, `forge_10`, `slayer_1`...) than the canonical default achievement ids (`ach_first_blood`, `ach_tamer`, ...). Default achievements in TS have only 5 Kotlin ids + extras; Rust `seed_default_achievements` seeds the TS-style ids and has no `ach_first_blood`. Progress for most achievements never moves in either port.
- Daily login: rollover only; no reward catalog/claims (see above).
- Offline loot: `computeOfflineLoot` (Engine.ts:1421-1479) is linear heuristics (`dps * effective * 0.05` etc.); no items, no beasts, no harvest, no stage walk. Rust `trueidle-engine/src/engine/offline_engine.rs` is the closer port but stubs taming and bone-essence multiplier (lines 147-148).
- State hygiene: Kotlin `StateSanitizer.kt` (451 lines) clamps/normalizes on init and restore; TS has none (no `sanitize` function anywhere); Rust only has `load_compatibility` placeholder.
- Hosted loop (`main.ts`): `engine.tick(16)` every ~50 ms timer -> simulation runs at ~0.32x real time; no real delta accumulation; no `visibilitychange` / away handling; `resume()` only on boot; autosave is a fixed 30 s timer and does not save on unload, ignoring `autosaveIntervalSec` clamp (10..300, doubled by battery saver) and 750 ms debounce.

### Rust engine
- **Time-unit bugs in `GameEngine::tick`** (`game_engine.rs:38-54`): `combat_dt = safe_dt * speed` stays in milliseconds and is passed to `CombatResolution::tick`, which treats `dt` as seconds (16 ms -> 16 s of damage). `quest_cooldown -= safe_dt` subtracts ms against a 1.0 s interval, so quests evaluate every tick. Forge receives `safe_dt / 1000.0` correctly.
- `CombatResolution::tick`: `// TODO: implement resolveDeath next.` (`combat_resolution.rs:195`); hero death does nothing. Auto-potion fields exist but potions are never deployed.
- `resolve_kill`: grants xp/gold, level-ups, talent points, struggle proficiency, bones, beast/minion/essence XP, logs kill. It **never advances `stage_index` or regenerates a monster** (no `stage_index` write and no `generate_monster_for_stage` call in the file) -> combat stalls on the first monster. No slayer progress, no faith grant, no loot/taming/promotion hook.
- `GameEngine::tick` only runs combat + forge + quests; missing play-time, buffs, talent timers/auto-trigger, regen, aegis drain, harvest tick, dev overrides, recovery/respawn paths, slayer automation, day rollover, achievement evaluation, eight-hour alert.
- `engine/forge.rs`: real parity tick (the strongest Rust subsystem). `alchemy.rs`: herb conservation is wrong: `(conserve_rank as f64 * 0.10) > 0.5` is deterministic (`rank >= 6` always conserves, ranks 1-5 never) instead of a random roll; recipe count 20 vs Kotlin 21; no potion effect fields.
- `core/balance.rs`: 12 public items vs Kotlin `Balance.kt` 46. Missing `MONSTER_TOUGHNESS`, `MONSTER_SPIKE_AFTER_FLOOR`, late-floor multipliers, `TARGET_SECONDS_TO_KILL/SURVIVE`, difficulty-cap constants, `MAX_FLOOR`, `RESERVED_ID_FLOOR`, `REWARD_DIVISOR`, `MINION_SOAK`, `upgradeCost`, `smiteUpgradeCost`, `minionTypeFor/minionDps/minionCost`, `tierName`, `requiredFloorFor/requiredGearScoreFor`, gathering XP aliases, `waveKillsFor`, `isBossEncounter`, `stageCreditMultiplier`. `generate_monster_for_stage` and `credit_multiplier` (delegates to `stage_rules`) need a shared test vector against Kotlin.
- `core/derived_stats.rs`: 30 fields, all training/gear keywords present; should be locked with a shared vector test against Kotlin `DerivedStats.of`.
- `settings.rs`: model only (no setter functions).
- No harvest, economy, progression (training/beasts/minions), promotion, talent, essence toggle, slayer automation, daily reward, or settings actions.

### UI
- Kotlin UI: 172 files (screens 19 top-level + arsenal 15, combat 8, forge 7, genesis 3, harvest 3, settings 13, slayer 4, stats 5, training 3; stage 24; components 31; audio 11; assets 6; motion 5; theme 7; tier 3; power 1; state 1; plus `TrueIdleApp.kt`, chrome, TierStyling).
- TS UI: 1 file, 7 tabs (combat, training, class, stats, inventory, settings, alchemy). Missing screens: Forge, Slayer, Harvest Farm/Mining, Genesis (Beasts/Necromancy/Upgrades), Quests, Achievements, Daily rewards, Save transfer, Boot/Login, Talent, Class overview. Alchemy sprites are placeholders.
- Kotlin dev/sandbox (`DevTools.kt` 660, `DevToolsGear.kt` 174, `DevToolsProgression.kt` 127, `GameEngineDev.kt` 297, `SandboxSeed.kt` 32, `SandboxSwitch.kt` 223, `GameViewModelDev.kt` 82) unported. Scope decision needed.
- Kotlin runtime (notifications, background service, jank monitor, profile store, idle alert) is Android-only. Scope decision needed.

## Pass 4 — confirmed critical defects (fix first)
1. TS `Balance.ts:17,187-195` broken `xpCurves` placeholder -> first kill throws (P0).
2. TS double `tickSlayerKill` per kill, `Engine.ts:245` and `264` (P0).
3. Rust `GameEngine::tick` time units: combat ms treated as seconds, quest cooldown ms vs s (`trueidle-engine/src/engine/game_engine.rs:39-53`) (P0).
4. Rust `resolve_kill` never advances stage/next monster; `resolveDeath` is TODO (`combat_resolution.rs:195`) (P0).
5. Save contract mismatch in TS and Rust: wrong format string, field names, CRC type; Rust has no camelCase serde; TS uses sessionStorage + saved_wall_ms 0 + export from storage (P0).
6. Quests in both ports are a 10-quest generic stub, not Kotlin's 24-quest catalog with period keys and repeatable quests (P1).
7. Achievements in both ports watch 7 log strings with non-canonical ids instead of Kotlin's counter-mapped ~50 ids (P1).
8. TS harvest never progresses growth; wrong proficiency curve; wrong harvest XP (P1).
9. TS DerivedStats stub (P1).
10. Rust potion conservation deterministic bug + missing potion effects; TS potion system hard-coded 50% heals (P1).
11. TS equip/unequip/sell/active-weapon semantics diverge from Kotlin (P1).
12. TS main loop runs at ~0.32x speed; autosave fixed 30 s and not on unload (P1).
13. TS `reconcileDefaults` misses EXTRA_PLOTS/VEINS/NECRO/BEAST/TRAINING_NODES and node normalization (P1).
14. Loot tables unwired in Rust, absent in TS (P1).
15. TS XpCurves wrong `proficiency`, missing `proficiencyYieldMultiplier`, legacy curves (P1).
16. TS daily claim stub sets claimed days to 7/30; no catalog (P1).

## What is actually done
- TS + Rust: StageHierarchy (names, labels, index math), StageRules, TrainingCaps/Tiers/Prices, 109 tier IDs/rank lookup, ForgingCatalog formulas, forge tick (Rust) / forge automation + craft (TS), SlayerMath + task generation/reroll/buy-out (TS), Rust SlayerMath + offline refresh, offline engine close port (Rust), basic combat loops, alchemy brew skeleton, Rust save CRC codec (self-consistent shape, wrong Kotlin shape), TS boot load + autosave skeleton, 7-tab TS UI skeleton, Rust 25 tests, TS type/build gates.

## Ordered plan (replaces the old plan)
### P0 — broken core loop fixes (small, urgent)
1. TS `Balance.ts`: remove the `xpCurves` placeholder; import real `classXp`/`player`/`slayer` from `XpCurves` (or re-export from `Balance`).
2. TS remove the second `tickSlayerKill()` in `tickCombat`.
3. Rust `GameEngine::tick`: pass seconds to combat (`safe_dt/1000.0 * speed`), decrement quest cooldown in seconds, add real-delta signature check.
4. Rust `resolve_kill`: advance stage (StageRules + auto-advance + retreat semantics), regenerate monster; port `resolveDeath` from Kotlin.

### P1 — truth alignment (core)
5. Save contract: Kotlin envelope (`format: "true-idle"`, `savedWallMs`, `crc32` hex string, `payload`), migrations, prev/quarantine slots, sanitizer; TS localStorage + live-state export + unload save + real delta loop; Rust `#[serde(rename_all = "camelCase")]` + defaults + envelope rename.
6. Quests: port `QuestCatalog` (24 defs) + `QuestSystem` period keys/reconcile/repeatable/claimAll in TS and Rust.
7. Achievements: port `AchievementSystem` counter mapping (~50 ids) in TS and Rust; align default ids.
8. TS DerivedStats real port; TS XpCurves corrections; TS harvest tick (growth, speed upgrades, multi-cycle, HarvestXp, level-ups, proficiency curve).
9. Potions: ItemCatalog potions with effect fields (TS + Rust + 21 recipes); Kotlin `PotionSystem` apply/deploy/auto-threshold/cooldown; Rust conservation RNG fix.
10. Economy semantics: sell refuses equipped, equip stack split/manual slots/logs, unequip resolve weapon, setActiveWeaponSlot only for equipped weapon, dismantle/merge equipment, manual bar merge, forge setters.
11. ContentCatalog reconcile additions + training-node normalization (TS); Rust model defaults.
12. LootTables: wire into Rust resolve_kill and TS resolveKill (equipment/ore/herb/taming/trophies/auto-equip).
13. Daily login: `DailyRewardCatalog` + `DailyLoginDetector` + claim methods (TS + Rust); local epoch day.

### P2 — missing engine systems
14. TS progression actions: trainNode/trainNodeBulk, beasts, minions, promotions; disciplines; essence toggles/smite; talent effects/timers/auto-trigger; slayer automation; stage nav; clearLogs; export/import/reset; eight-hour alert; dev overrides/recovery paths.
15. Rust tick order: play time, buffs, talents, regen, aegis, harvest, recovery/respawn, slayer automation, daily rollover, achievements; then all actions from Pass 2.
16. TS offline: real `OfflineEngine` stage-walk; Rust finish taming + bone multiplier.
17. Rust `Balance` missing constants/formulas + shared test vectors for balance/derived/combat math.
18. Equipment catalogues (authored names) TS + Rust; TierConfig full data when UI needs it.

### P3 — UI, dev, platform
19. TS tabs in order: Forge, Slayer, Harvest, Genesis, Quests/Achievements/Daily, Save transfer; Alchemy sprites.
20. Read remaining `ui/` Kotlin files in chunks; update `KOTLIN_CODEBASE.md`.
21. Decide scope for dev/sandbox tools and Android runtime equivalents.
