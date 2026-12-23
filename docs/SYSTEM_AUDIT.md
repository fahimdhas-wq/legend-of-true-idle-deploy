# TrueIdle system audit and completion plan

Date: 2026-12-23
Truth source: `kotlin-reference/app/src/main/java/com/aistudio/trueidle`

## How this audit was made

Checked:
- File and line inventory for Kotlin, TS and Rust.
- `docs/PARITY_REPORT.md` per file and per folder (symbol locator).
- Function and method lists of Kotlin `GameEngine`, TS `Engine`, Rust `GameEngine` and Rust engine modules.
- Tick order in Kotlin `GameEngine.tick` against TS `Engine.tick` and Rust `GameEngine::tick`.
- Key action names in TS and Rust source (grep counts).
- Model shape lists for `GameState` in TS and Rust.
- Current gates: TS `tsc --noEmit` OK, TS vectors 219 OK, Rust tests 75 OK.

Limits:
- The symbol scan only proves a name exists somewhere in the port. It does not prove equal behavior.
- This audit found several real behavior gaps by reading code. It is not a line-by-line formula review of every function.
- The TS UI was not opened or viewed in this audit.

## Size and coverage

| Area | Kotlin | TS | Rust |
|---|---|---|---|
| Total lines | 68,272 in 283 files | 8,911 in 37 files | 11,578 in 43 files |
| Core | 54 files, 8,648 lines | 25 files | 23 files |
| Engine | 30 files, 8,147 lines | 1 main `Engine.ts` (2,257 lines) plus helpers | 12 module files |
| UI | 172 files, 48,180 lines | 2 files, 1,473 lines + `main.ts` (71) | none (logic library) |
| Dev tools | 5 engine files + 2 viewmodel files, ~1,600 lines | none | none |
| Android runtime | 6 files, 335 lines | web equivalents partial | none |

Symbol scan totals, excluding `ui/`:
- Missing in TS: 513 functions, 138 constants, 85 types.
- Missing in Rust: 543 functions, 158 constants, 90 types.
- UI: 474 functions missing in both ports (TS UI is a small shell; Rust has no UI).
- Core: all 50 parsed Kotlin core files still have at least one missing symbol in TS or Rust.
- Tests: TS 219 vector checks; Rust 75 tests. No UI or end-to-end test suite.

## System status

Status key:
- OK: ported and covered by tests, no known behavior gap found.
- PARTIAL: main path exists, but actions, steps or fields are missing or differ.
- MISSING: no real port in that target.
- WEB-MAP: Android-only runtime that needs a web equivalent or an explicit scope decision.

### 1. Core formulas and catalogs

| System | TS | Rust | Evidence and gaps |
|---|---|---|---|
| XpCurves, Balance | OK | PARTIAL | Core curves and Balance helpers ported and tested. Rust `skill`, `mining_class_xp`, `slayer`, `proficiency_yield_multiplier`, `beast_lvl_xp`, `minion_lvl_xp`, `talent_proficiency` names missing; some old Rust curves return floored i64 where Kotlin uses Double. |
| DerivedStats | PARTIAL | OK | Rust matches tested vectors. TS `DerivedStats.of` missing as a named entry point; logic lives in `derivedStats()`. |
| CombatMath | PARTIAL | PARTIAL | `splitDamage` vectors exist in Rust. `dpsBreakdown` missing in both. TS formulas are inline in `Engine.ts`. |
| CombatSpeed | PARTIAL | PARTIAL | Sanitize tests exist. `visualAnimationScale`, `visualCyclesPerSecond` and most speed constants missing both sides; TS `requiredLevelFor` missing. |
| StageHierarchy, StageRules | OK | OK | Large test sets in Rust; TS vectors cover helpers. TS `depth` naming gap. |
| Training caps, tiers, prices | OK | PARTIAL | Tables ported and tested. Rust `maxedNodeCount`, `isAllMaxed` missing. |
| TierConfig | PARTIAL | PARTIAL | IDs and rank lookup exist. TS `of`, `colorOf`, `rgbOf`, `colorAt`, `compareRanks`, `isHigher`, `bracketOf`, `familyOf`, `colorForOrdinal` missing; Rust has most helpers but not `of`. |
| ForgingCatalog | PARTIAL | PARTIAL | Formulas exist and are tested through forge actions. `barFor`, `oreForBar` missing both; Rust also misses `isBar`, `recipeForOre`. |
| ItemCatalog | PARTIAL | PARTIAL | 20 potions ported and tested. Resource helpers `resource`, `isHerb`, `newResource` missing both; Rust `isBar` missing. |
| QuestCatalog | PARTIAL | PARTIAL | 24 quest definitions and period keys tested both sides (Rust uses UTC day, Kotlin uses local day). TS `msUntilReset`, `periodLabel` and Rust `byId`, `forPeriod`, `periodKey`, `msUntilReset`, `periodLabel` missing by name. |
| Achievements | PARTIAL | PARTIAL | Counter mapping exists with tests. TS `AchievementSystem.evaluate` and Rust `evaluate` missing as named entry points. |
| Daily login | OK | PARTIAL | Reward tables, claim and next-day tested. Rust day boundary is UTC, Kotlin and TS use local timezone; Rust `msUntilNextDay`, `formatCountdown` missing by name. |
| LootTables | PARTIAL | PARTIAL | TS module plus Rust `loot_system` wired into kill. Known gaps: TS rollLoot loops instead of binomial fast path; Rust trophy log tier label; TS auto-equip on drop not wired; TS auto-merge log wording. |
| TalentMath | OK | OK | Cost, duration, cooldown and timer tests exist both sides. |
| HarvestXp | OK | PARTIAL | TS ported with vectors. Rust `xpPerItem`, `forYield` naming gaps. |
| EquipmentMerger | OK | PARTIAL | Clean name, star multiplier and dismantle value tested both sides; Rust `clean_name` is regex-free and approximate. |
| SlayerMath | OK | PARTIAL | TS ported. Rust `nextBonusPointLevel`, `nextTaskSlotLevel` missing by name. |
| BigNumberFormatter, NumberFormatter | PARTIAL | PARTIAL | Basic `short` works. Many helpers missing both; Rust logs omit compact number format. |
| Equipment visual catalogs, asset IDs, palette, herb info, telemetry, diagnostics | MISSING | MISSING | Large Kotlin core files (equipment Fed/Ascendant/Transcendent/Universal/Infinity/VisualIdentity, PaletteMath, HerbCatalogInfo, Telemetry, Diagnostics, AppLog, GameClock, AwayWindow, BackgroundCost) not ported. Needed for UI styling and platform. |

### 2. State, save and data

| System | TS | Rust | Evidence and gaps |
|---|---|---|---|
| GameState model | OK | OK | Both have full state shape (TS 40+ interfaces; Rust `GameState` with serde camelCase and defaults). |
| Slayer automation model helpers | MISSING | MISSING | 10 helper functions and 7 types missing both (targets, slot plans, reroll cost, diamond completion cost, next action, status). |
| Save envelope, CRC, legacy decode | OK | OK | Kotlin envelope `true-idle`, schema, `savedWallMs`, hex CRC32, payload; positive and negative tests both sides. |
| Migrations | OK | PARTIAL | Full chain tested both sides. TS `apply`/`scanIds` and Rust `scanIds` missing by name only. |
| StateSanitizer | OK | OK | Full port with TS 21 vectors and Rust 3 tests. |
| ContentCatalog reconcile | PARTIAL | PARTIAL | Extras and node normalization ported and tested. TS misses some asset-facing extras; Rust lacks base default catalogs and harvest/essence extra merges. |
| SaveRepository, SaveStore | PARTIAL | PARTIAL | TS uses `save/adapter.ts` with localStorage, prev/quarantine rotation and export; Rust uses `save_contract.rs`. Kotlin repository/store APIs are not mirrored 1:1 by name or full method set. |

### 3. Engine actions and tick

| System | TS | Rust | Evidence and gaps |
|---|---|---|---|
| Tick order and recovery | PARTIAL | PARTIAL | See defects 1-4 below. Both diverge from Kotlin tick order. |
| Combat resolution, death | PARTIAL | PARTIAL | Kill and stage advance work in both (smoke test in TS, ported in Rust). TS recovery/respawn handling is wrong (defect 1). Kotlin `CombatResolution` helper names (`advanceStage`, `grantFaith`, `grantEssenceXp`, `grantSlayerProgress`) missing in TS; combat in TS is inline. |
| Harvest | PARTIAL | MISSING | TS has `tickHarvest`, `harvestPlot`, `mineVein`, auto-queue toggles, collect functions, growth, yield, XP and level-ups. Rust has only `HarvestState`, sanitizer fields and no harvest tick or actions. |
| Forge: smelting, merging, auto-craft | PARTIAL | PARTIAL | TS has smelt tick, possible batches, start smelting, auto merge, craft tier set tick, craft equipment, craft highest possible and offline forge tick. TS lacks `selectSmeltingOre`, `mergeBars`, `setAutoSmelt`, `setAutoMerge`, `setAutoCraft`, `setAutoCraftTier`, `setAutoBarUsage`, `buyForgeUpgrade`, `dismissCraftCelebration`, `craftTierSet`. Rust now has select ore, min/max merge, bar merge, smelt catch-up, settings setters and `GameEngine` wrappers; `craftEquipment`, `craftHighestPossible`, `buyForgeUpgrade` missing; `catch_up` not wired into offline claim; auto-craft runs `craft_tier_set` without checking `canAutoCraft`. |
| Economy and inventory | PARTIAL | PARTIAL | Equip, unequip, sell, active weapon, thresholds, potion select, dismantle, merge tested both sides. Gaps: TS active weapon log lacks weapon role; Rust logs omit compact format and weapon role; Rust `equip_item` canonicalises by slot only; Rust `clean_name` approximate. |
| Potions | PARTIAL | OK | TS full 20 potions, deploy, buffs, auto-potion; `PotionSystem.apply` missing by name. Rust `potion_system` has `apply`, use, buffs, auto-potion and tests; `GameEngine` exposes `use_potion`/`use_potion_by_name`. |
| Talents | PARTIAL | PARTIAL | Activate, upgrade, auto-trigger tested both. TS timers run only inside combat tick, not while downed/respawning (defect 3). Rust timers run in tick but before combat, and combat still runs when respawn is pending; no named `TalentSystem.apply`. |
| Progression: training, minions, beasts | MISSING | PARTIAL | TS `Engine` has no `trainNode`, `trainNodeBulk`, `summonMinion`, `summonMinionBatch`, `mergeBeasts`, `fuseAllDuplicateBeasts`, `salvageBeasts` (only auto-merge during loot). Rust has taming and beast auto-merge in loot; no training, minion summon or beast merge/salvage actions. |
| Essence, promotion, discipline | MISSING | MISSING | TS has `tickAegisDrain` and promotion state, but no `toggleEssenceAegis`, `upgradeEssenceSmite`, `upgradeDiscipline`, `fightPromotionBoss`. Rust has faith drain on resume and aegis reduction in combat, but no actions. |
| Slayer | PARTIAL | PARTIAL | TS has new task, ensure, rewards, claim, reroll, buy-out, kill counter. TS has no `completeSlayerTaskByDiamonds`, no slayer automation controller, no slot target setters, no automation tick. Rust has task ensure/new/claim/refresh; reroll, diamond completion, automation tick and slot targets missing. |
| Quests | OK | PARTIAL | Both have 24 quests, claim, claim-all and period tests. Rust uses UTC day and lacks `countersOf`/`evaluate` names on the public facade. |
| Achievements | PARTIAL | PARTIAL | Counter mapping ported both sides with tests. TS evaluation is unconditional each tick instead of Kotlin's log-driven call; Rust tick does not evaluate achievements each frame. |
| Daily login | OK | PARTIAL | TS local days and full flow; Rust flow with UTC day gap. |
| Offline engine and claim | PARTIAL | PARTIAL | TS full compute port, 15 vectors, claim applies items/bones/tamed. TS gaps: wall-clock only (no monotonic `trustedAwayMs`), duration wording, slayer completion contract. Rust close port with gaps: herb order, HashMap floor order, `[T<tier>]` logs, no bucket sample cap, `forge_catch_up` not called on claim, `trustedAwayMs` missing. |
| Settings and automation | MISSING | MISSING | Kotlin `GameEngineSettings` has 24 toggles/setters. TS has none of `toggleAutoCollect`, `toggleAutoEquipBestGear`, `toggleAutoMergeBeasts`, `toggleRunInBackground`, `toggleSound`, `toggleReducedMotion`, `toggleHaptics`, `toggleAdaptiveQuality`, `setCraftMaterialUsage`, `updateAutomation`, `applyPowerProfile`, `setNotation`, `applyNotation`; Rust misses 15, including `toggleAutoAdvance`, `setCombatSpeed`. |
| GameEngine facade, save actions | PARTIAL | PARTIAL | TS has `loadState` and offline methods, but `nowWallMs`, `restore`, `snapshotForSave`, `reanchor`, `simulateOfflineRecon`, `clearLogs`, `exportSaveJson`, `importSaveJson`, `resetGame`, `consumeEightHourIdleAlert` missing. Rust has resume/claim/restore/tick/use/brew/economy/forge/daily/slayer claim/achievement, but misses most of the same facade actions, harvest, progression, essence, promotion, crafting, settings and dev entries. |
| DevTools and Sandbox | MISSING | MISSING | Kotlin 53 dev commands, 45+ gear/progression helpers, sandbox seed and switch. TS and Rust have none of the 53 `dev_*` commands. |
| ViewModel | MISSING | MISSING | Kotlin 3 files, 178 functions, 991 lines (foreground/background, navigation, action dispatch, boot, sandbox switching). TS UI calls Engine directly; no controller layer and no boot/sandbox logic. Rust has no viewmodel (expected for a logic library, but action facade must exist). |

### 4. UI, runtime and platform

| System | TS | Rust | Evidence and gaps |
|---|---|---|---|
| App shell and tabs | PARTIAL | n/a | Kotlin has 6 tabs: COMBAT, TRAINING, CLASS, STATS, INVENTORY, SETTINGS, plus Alchemy and many subsections. TS has those 6 tabs plus an extra ALCHEMY tab. Layout is a single 1,431-line DOM shell. |
| Screens | PARTIAL | n/a | Kotlin has 16 screen entry files under `ui/screens` (80 files, 24,699 lines): Alchemy, Boot/Login, Boot overlays, Class, Combat, Forge, Genesis, Harvest, Inventory/Arsenal, Launch/Loading, Settings, Slayer, Stats, Talent, Training. TS covers only shallow Combat, Training, Class, Stats, Inventory, Settings and Alchemy views. Forge, Slayer, Harvest, Genesis, Talent dial, boot/login, launch screens and Settings subsections (quests, achievements, daily, save transfer, sandbox, theme) are missing or stubs. |
| Components, stage, motion, audio, theme | MISSING | n/a | Kotlin: 31 components (8,215 lines), 24 stage/combat visual files (8,463 lines), 5 motion (1,563), 11 audio (2,096), 7 theme (871), 6 assets (950), 3 tier style (200). TS has none as modules; no sound, no animated stage, no theme system. |
| Android runtime: clock, profile store, background service, jank monitor, idle alert, notifications | WEB-MAP | n/a | Kotlin 6 files, 335 lines. TS uses `Date.now()` and localStorage; no notifications, no background/service mapping, no jank monitor, no idle alert scheduler, no battery/background cost model. |
| Platform entry | PARTIAL | n/a | Kotlin `MainActivity` and `TrueIdleApplication` present. TS `main.ts` loads, runs, saves, resumes; no splash/boot flow. |

## Defects found in this audit

1. TS recovery and respawn are broken (`trueidle-ts/src/engine/Engine.ts:96-124`).
   `tick` decrements `recoverLeft` and `respawnLeft`, but still calls `tickCombat` every frame and never restores HP/shield or logs `SYSTEMS REBOOTED` when recovery ends. Kotlin early-returns during recovery/respawn, runs only play time, buffs, talents, regen, aegis, harvest, talents, forge, slayer automation and quests, and restores vitals at the end of recovery.
2. TS has no slayer automation tick (`Engine.ts` has no slayer automation references).
   Kotlin `updateSlayerAutomation` and `SlayerAutomationController.tick` run each tick while downed or alive. TS has none of the controller, targets, strategy, interval settings, reroll/completion actions.
3. TS talent timers and auto-trigger run only inside `tickCombat`.
   Kotlin runs them before combat and also while downed/respawning. TS also runs regen/aegis before talent timers, while Kotlin runs buffs, timers, auto-trigger, then regen and aegis.
4. Rust tick is missing several steps (`trueidle-engine/src/engine/game_engine.rs:43-111`).
   No harvest tick, no dev override step, no slayer automation, no achievement evaluation after tick. Buff decay and regeneration live inside `CombatResolution::tick`, so they stop while downed/respawning, unlike Kotlin. Talent timers run only on the normal combat path.
5. TS forge tick order differs.
   TS starts automation before `smeltingTick`; Kotlin finishes smelting batches first, then runs automation. TS auto-craft does not check `canAutoCraft` before running; Rust auto-craft also skips the `canAutoCraft` affordability check.
6. TS daily rollover runs at the end of tick; Kotlin runs it at the start.
7. Both ports have missing action groups listed above. Many TS UI labels reference features that have no engine action behind them.
8. Known offline and formatting gaps remain (Rust local time, herb/floor order, sample cap, forge catch-up wiring; TS monotonic away time; both log wording/compact number format).

## Completion plan

Order is chosen to fix gameplay correctness first, then engine parity, then UI. Each phase ends with the same gates: `node scripts/verify_ts.mjs`, `cd trueidle-ts && npx tsc --noEmit && npm run build`, `cd trueidle-engine && cargo test --lib`, `node scripts/parity_check.mjs`, and `http://localhost:5173` returns 200.

### Phase 0 — Tick and recovery correctness (P0)
Goal: both engines run the same per-tick steps in the same order.

1. TS `Engine.tick`: copy Kotlin order exactly. Add `tickTalentTimers` and `autoTriggerTalents` outside `tickCombat`; move `checkDayRollover` to the start; gate combat on `recoverLeft`/`respawnLeft`; add recovery completion that restores HP/shield and logs `SYSTEMS REBOOTED`; add respawn timer handling and fresh monster recovery; finish smelting before forge automation; add `canAutoCraft`.
2. Add the TS slayer automation tick and state helpers (Phase 1 can finish full actions).
3. Rust `GameEngine::tick`: split buff decay, regeneration, aegis drain, harvest and talent timer steps so they run on downed/respawn paths like Kotlin; add dev override step, slayer automation, achievements after log-producing ticks; move buffs/regen out of `CombatResolution` if needed to match order.
4. Add tick-order and recovery regression tests both sides (downed hero takes no damage, recovers with full HP, buffs/talents tick on downed path, quest/forge still tick).
Exit: tests prove both paths match Kotlin order; no behavior diverges in a downed or respawn state.

### Phase 1 — TS engine action parity
Goal: every Kotlin `GameEngine` action exists and calls matching logic in TS.

1. Forge: `selectSmeltingOre`, `mergeBars`/max merges, `setAutoSmelt/Merge/Craft/CraftTier/BarUsage`, `buyForgeUpgrade`, `craftTierSet`, `dismissCraftCelebration`, offline forge catch-up wiring.
2. Progression: training (`trainNode`, `trainNodeBulk`), minions (`summonMinion`, `summonMinionBatch`), beasts (`mergeBeasts`, `fuseAllDuplicateBeasts`, `salvageBeasts`), auto-equip/sell rules from `ProgressionSystem`.
3. Essence/promotion/discipline: `toggleEssenceAegis`, `upgradeEssenceSmite`, `upgradeDiscipline` (both variants), `fightPromotionBoss`.
4. Slayer: `completeSlayerTaskByDiamonds`, automation enable/stop/strategy/interval/quick-hunt targets/slot targets/all targets/clear, automation tick and slot plans, `ensureSlayerTasks`, reward edge cases.
5. Settings/automation: all `GameEngineSettings` toggles and setters, power profiles, notation, craft material usage, background/sound/motion/haptics settings.
6. Facade: `nowWallMs`, `restore`, `snapshotForSave`, `reanchor`, `simulateOfflineRecon`, `consumeEightHourIdleAlert`, `clearLogs`, `exportSaveJson`, `importSaveJson`, `resetGame`, `setAgentBootComplete`, `spawnMonster`, `navStage`, `setStage`, `claimDailyLogin` edge cases.
7. Inventory/equipment: fix active weapon log suffix, canonicalisation by name fallback, shared equipment actions with Kotlin.
8. Tests: add TS vectors for every new action group. Exit: TS missing engine functions (excluding DevTools/ViewModel/UI) near zero; all TS vectors pass.

### Phase 2 — Rust engine action parity
Goal: the Rust `GameEngine` exposes the same gameplay actions as Kotlin/TS.

1. Add a harvest module (`engine/harvest_system.rs`): growth tick, multi-cycle auto-collect, farming/mining speed and yield, XP, level-ups, plot/vein actions and auto-queue toggles, wrapped as `GameEngine` methods.
2. Progression: training actions, minion summon, beast merge/fuse/salvage, next training cost helpers; combat already uses beasts/minions.
3. Essence/promotion/discipline: toggle aegis, smite upgrade, discipline upgrades, promotion boss fight.
4. Forge: manual `craftEquipment`, `craftHighestPossible`, `craftTierSet`, `buyForgeUpgrade`, `dismissCraftCelebration`; wire `catch_up` into `claim_offline_loot`; check `canAutoCraft`.
5. Slayer: reroll, diamond completion, automation controller/tick, slot targets, ensure, public quest/slayer action names; local epoch-day source for quests/daily; align log text and compact formatting.
6. Settings/automation: all `GameEngineSettings` actions and `GameEngine` facade actions (save export/import/reset, clear logs, nav/stage/spawn, dev hooks when Phase 4 lands).
7. Offline: fix herb sort by HERBS index, ordered per-floor maps, `[T<tier>]` label, bucket sample cap (24/12/12), `trustedAwayMs`/away trust, offline slayer claim contract. Add parity tests.
8. Tests: Rust tests for each module and shared TS/Rust vectors where possible. Exit: Rust missing engine functions (excluding DevTools/ViewModel/UI) near zero.

### Phase 3 — Core, data, catalogs and formatting
Goal: close core and data symbol gaps and verify formulas with shared vectors.

1. Core helper gaps: `DerivedStats.of`, `CombatMath.dpsBreakdown`, CombatSpeed visual/level helpers, TierConfig full colors/families/rank compare, SlayerMath bonus/slot levels, BigNumberFormatter/NumberFormatter APIs, SaturatingMath, UpgradeCosts, WeaponAmmo, GearEffects, MinionCatalog, QuestCatalog helpers, ItemCatalog resource helpers, ForgingCatalog helpers.
2. Equipment catalogs and presentation data: Equipment, Fed/Ascendant/Transcendent/Universal/Infinity catalogues, VisualCatalogue, VisualIdentity, Presentation, TierEvolution, AssetIds, PaletteMath, HerbCatalogInfo. Port data first for logic/tests, then styles for UI.
3. Platform utility ports: AppLog, Diagnostics, Telemetry, GameClock, AwayWindow, BackgroundCost, GameCaps, StableNumberText, Ids, ContentCatalog extras.
4. Save/data: mirror SaveRepository/SaveStore APIs on both sides where meaningful; fix Rust UTC day to local day; align ContentCatalog base defaults and extra merges.
5. Add shared formula vectors for every core module that currently has none. Exit: parity report zero missing names in core/data (excluding visual asset fields if deliberately mapped), all vectors pass.

### Phase 4 — DevTools and sandbox
Goal: port the full developer toolkit, since the Kotlin build includes it.

1. TS: port `DevTools`, `DevToolsGear`, `DevToolsProgression`, `GameEngineDev` (53 commands), `SandboxSeed`, `GameViewModelDev` and `SandboxSwitch` behind a dev panel. Keep normal game code free of dev state unless enabled.
2. Rust: matching dev commands and sandbox seed on `GameEngine`, with tests for currency, gear grant, jump floor, reset, scenario and command parser.
3. Decide sandbox switch scope: multiple profiles/save slots or a single dev reset. Default: port as a dev-only state transform, not a full account system.
Exit: dev commands exist and are tested both sides; no normal-path behavior changes.

### Phase 5 — UI rebuild to Kotlin screen parity
Goal: every Kotlin screen and interaction exists in the TS web app. This is the largest phase: UI is about 70% of Kotlin lines.

1. Foundation: screen router and app shell matching Kotlin tabs (COMBAT, TRAINING, CLASS, STATS, INVENTORY, SETTINGS) and Class subsections (Harvest, Forge, Genesis, Slayer, Talents, Class); shared components, tier colors, formatters, theme, sound settings, responsive layout.
2. Screen-by-screen functional port in value order:
   - Boot/Login, Launch/Loading and main chrome (tabs, header currencies, offline report modal).
   - Combat: stage navigation, HUD, potions, talents, equipment, readouts, stage actions.
   - Training: node rows, bulk purchase, stat copy.
   - Class: overview, Harvest (farming and mining sections, upgrades), Forge (smelting, merging, crafting brackets and recipes), Genesis (beasts, necromancy, upgrades), Slayer (task card, spending, automation), Talents (dial, slots).
   - Stats: armoury, stat sections, gear totals, equipment cards.
   - Inventory/Arsenal: paperdoll, loadout, compare, inspect, grid, stack inspectors, toolbar, sort.
   - Settings: controls, playstyle/automation, quests, achievements, daily, save transfer, theme, sandbox, console, system tab.
   - Alchemy screen and craft celebration.
3. Stage/visuals: stage backgrounds, monster/hero presentation, motion and animations, audio hooks, theme tokens. Map Compose Canvas to Canvas/WebGL or DOM as fits.
4. Verify each screen by use: buttons call real Engine actions (no dead controls), save/load works from UI, offline report applies. Check screen sizes and report what was viewed and what was not.
Exit: every Kotlin screen has a TS counterpart; no placeholder tab; dead controls removed. UI is checked by viewing, not just build.

### Phase 6 — Platform and runtime mapping
Goal: close the Android runtime gap with web equivalents or a written decision.

1. Clock: wall and monotonic time source (`trustedAwayMs`), shared by TS and Rust.
2. Visibility/background: pause/resume, away report, background threshold, battery-saver/interval rules. Map to Page Visibility and timers.
3. Notifications and idle alerts: Web Notifications plus local reminder logic; map 8-hour alert and push scheduling.
4. Profile store: localStorage keys and multi-profile handling if sandbox/account switch is ported.
5. Jank monitor / adaptive quality: optional web performance sampling; mark Android-only pieces as WEB-MAP with documented equivalent.
Exit: each runtime file has a mapped TS implementation or an explicit N/A decision recorded in PLAN.

### Phase 7 — Final verification and closure
1. Run all gates and zero-missing check. For any remaining parity missing symbol, record why (Android-only, visual asset, or renamed equivalent).
2. Add end-to-end gameplay script: fresh save, kill, stage advance, death/recovery, harvest, smelt, merge, craft, equip, sell, slayer reroll/claim, quest claim, achievement claim, daily claim, offline resume and claim, save export/import, reset.
3. Run TS vs Rust differential test on a fixed RNG seed through the same action script and compare state snapshots.
4. UI review with screenshots per main screen; list which screens were viewed.
5. Report honestly: state what is verified, what was not viewed, and any open gaps. Only then call parity complete.

## First slice recommendation
Start Phase 0 now:
- Fix TS tick (recovery/respawn, tick order, talent timers, slayer automation).
- Fix Rust tick steps and add harvest tick.
- Add regression tests for downed/respawn/order.
This removes the highest-risk gameplay defects before adding more actions.

## A–Z file coverage map

<!-- A-Z coverage map generated by scripts/a_to_z_audit.mjs -->

Every Kotlin `.kt` file is listed below with its completion phase. Total: 283 files.

### Phase 0-2 (Engine) (25 files)

- engine/AchievementSystem.kt
- engine/ActionOutcome.kt
- engine/Balance.kt
- engine/BarMergeSystem.kt
- engine/CombatOps.kt
- engine/CombatResolution.kt
- engine/CraftingSystem.kt
- engine/EconomySystem.kt
- engine/Frame.kt
- engine/GameEngine.kt
- engine/GameEngineSettings.kt
- engine/HarvestSystem.kt
- engine/InventoryOps.kt
- engine/LootSystem.kt
- engine/OfflineClaimSystem.kt
- engine/OfflineEngine.kt
- engine/PotionSystem.kt
- engine/ProgressOps.kt
- engine/ProgressionSystem.kt
- engine/QuestSystem.kt
- engine/SlayerAutomationController.kt
- engine/SlayerSystem.kt
- engine/SmeltingSystem.kt
- engine/StateSanitizer.kt
- engine/TalentSystem.kt

### Phase 1-2 (Model TS + Rust) (12 files)

- model/ArmoryState.kt
- model/ArmyState.kt
- model/CombatState.kt
- model/Forging.kt
- model/GameState.kt
- model/HarvestState.kt
- model/PlayerState.kt
- model/ProgressionState.kt
- model/QuestState.kt
- model/SettingsState.kt
- model/SlayerAutomation.kt
- model/TrainingState.kt

### Phase 3 (Core) (54 files)

- core/AppLog.kt
- core/AwayWindow.kt
- core/BackgroundCost.kt
- core/BeastRankConfig.kt
- core/BeastSalvage.kt
- core/BigNumberFormatter.kt
- core/CombatMath.kt
- core/CombatSpeed.kt
- core/ContentCatalog.kt
- core/DailyLoginDetector.kt
- core/DailyRewardCatalog.kt
- core/DerivedStats.kt
- core/Diagnostics.kt
- core/DisciplineCategory.kt
- core/Equipment.kt
- core/EquipmentAscendantCatalogue.kt
- core/EquipmentAssetIds.kt
- core/EquipmentFedCatalogue.kt
- core/EquipmentInfinityCatalogue.kt
- core/EquipmentMerger.kt
- core/EquipmentPresentation.kt
- core/EquipmentTierEvolution.kt
- core/EquipmentTranscendentCatalogue.kt
- core/EquipmentUniversalCatalogue.kt
- core/EquipmentVisualCatalogue.kt
- core/EquipmentVisualIdentity.kt
- core/ForgingCatalog.kt
- core/GameCaps.kt
- core/GameClock.kt
- core/GearEffects.kt
- core/HarvestXp.kt
- core/HerbCatalogInfo.kt
- core/Ids.kt
- core/ItemCatalog.kt
- core/LogType.kt
- core/LootTables.kt
- core/MinionCatalog.kt
- core/NumberFormatter.kt
- core/PaletteMath.kt
- core/QuestCatalog.kt
- core/SaturatingMath.kt
- core/SlayerMath.kt
- core/StableNumberText.kt
- core/StageHierarchy.kt
- core/StageRules.kt
- core/TalentMath.kt
- core/Telemetry.kt
- core/TierConfig.kt
- core/TrainingCaps.kt
- core/TrainingPrices.kt
- core/TrainingTiers.kt
- core/UpgradeCosts.kt
- core/WeaponAmmo.kt
- core/XpCurves.kt

### Phase 3 (Data/save API) (3 files)

- data/Migrations.kt
- data/SaveRepository.kt
- data/SaveStore.kt

### Phase 4 (DevTools TS + Rust) (4 files)

- engine/DevTools.kt
- engine/DevToolsGear.kt
- engine/DevToolsProgression.kt
- engine/GameEngineDev.kt

### Phase 4 (Sandbox) (2 files)

- engine/SandboxSeed.kt
- model/SandboxStart.kt

### Phase 4 (ViewModelDev/SandboxSwitch) or Phase 1 (GameViewModel) (3 files)

- viewmodel/GameViewModel.kt
- viewmodel/GameViewModelDev.kt
- viewmodel/SandboxSwitch.kt

### Phase 5 (UI) (172 files)

- ui/TierStyling.kt
- ui/TrueIdleApp.kt
- ui/TrueIdleAppChrome.kt
- ui/assets/BarVisuals.kt
- ui/assets/EquipmentVisuals.kt
- ui/assets/HerbVisuals.kt
- ui/assets/OreVisuals.kt
- ui/assets/PotionVisuals.kt
- ui/assets/SkillVisuals.kt
- ui/audio/AudioEngine.kt
- ui/audio/SoundEffect.kt
- ui/audio/SoundSynth.kt
- ui/audio/SynthArsenal.kt
- ui/audio/SynthCombat.kt
- ui/audio/SynthCore.kt
- ui/audio/SynthCraft.kt
- ui/audio/SynthShell.kt
- ui/audio/SynthSkills.kt
- ui/audio/SynthVoices.kt
- ui/audio/TabSoundContext.kt
- ui/components/BulkSelector.kt
- ui/components/ClashBanner.kt
- ui/components/CombatGauge.kt
- ui/components/CombatTelemetryCard.kt
- ui/components/CraftCelebrationDialog.kt
- ui/components/DevPanel.kt
- ui/components/DevPanelChrome.kt
- ui/components/DevPanelOverviewTabs.kt
- ui/components/DevPanelQuestTabs.kt
- ui/components/DevPanelRosterTabs.kt
- ui/components/DragonSlayerSplashBackdrop.kt
- ui/components/FloorSelector.kt
- ui/components/LogView.kt
- ui/components/OfflineLootDialog.kt
- ui/components/ProgressionBanner.kt
- ui/components/RosterRow.kt
- ui/components/SciFiControls.kt
- ui/components/SciFiGauge.kt
- ui/components/SciFiIcons.kt
- ui/components/SciFiPanel.kt
- ui/components/SciFiUpgradeCard.kt
- ui/components/SectionCalendarCards.kt
- ui/components/SectionChrome.kt
- ui/components/SectionTacticalCards.kt
- ui/components/SegmentedTabs.kt
- ui/components/SplashChrome.kt
- ui/components/SplashDioramaFx.kt
- ui/components/StableNumber.kt
- ui/components/SupportModule.kt
- ui/components/TierStars.kt
- ui/components/XpProgressBar.kt
- ui/motion/AmbientMotion.kt
- ui/motion/CyberFxEngine.kt
- ui/motion/CyberModifiers.kt
- ui/motion/MotionEnvironment.kt
- ui/motion/TapHaptics.kt
- ui/power/BatteryStatus.kt
- ui/screens/AlchemyScreen.kt
- ui/screens/BeastSortHelper.kt
- ui/screens/BootLoginScreen.kt
- ui/screens/BootOverlays.kt
- ui/screens/ClassOverviewPage.kt
- ui/screens/ClassScreen.kt
- ui/screens/CombatScreen.kt
- ui/screens/ForgeScreen.kt
- ui/screens/GenesisScreen.kt
- ui/screens/HarvestScreen.kt
- ui/screens/InventoryScreen.kt
- ui/screens/InventorySort.kt
- ui/screens/LaunchLoadingScreen.kt
- ui/screens/SettingsScreen.kt
- ui/screens/SlayerScreen.kt
- ui/screens/StatsScreen.kt
- ui/screens/TalentDial.kt
- ui/screens/TalentScreen.kt
- ui/screens/TrainingScreen.kt
- ui/screens/arsenal/ArsenalCompare.kt
- ui/screens/arsenal/ArsenalEquippedDetails.kt
- ui/screens/arsenal/ArsenalFocusCard.kt
- ui/screens/arsenal/ArsenalGear.kt
- ui/screens/arsenal/ArsenalGrid.kt
- ui/screens/arsenal/ArsenalInspectDialog.kt
- ui/screens/arsenal/ArsenalLoadout.kt
- ui/screens/arsenal/ArsenalPaperdoll.kt
- ui/screens/arsenal/ArsenalPaperdollCanvas.kt
- ui/screens/arsenal/ArsenalRigParts.kt
- ui/screens/arsenal/ArsenalStackInspectors.kt
- ui/screens/arsenal/ArsenalToolbar.kt
- ui/screens/arsenal/ArsenalView.kt
- ui/screens/arsenal/ArsenalVitalsHeader.kt
- ui/screens/arsenal/ArsenalWornCards.kt
- ui/screens/combat/CombatEquipment.kt
- ui/screens/combat/CombatHudSections.kt
- ui/screens/combat/CombatPotions.kt
- ui/screens/combat/CombatStageActions.kt
- ui/screens/combat/CombatStageNavigation.kt
- ui/screens/combat/CombatStageReadouts.kt
- ui/screens/combat/CombatTalentDeck.kt
- ui/screens/combat/CombatTalentSlot.kt
- ui/screens/forge/ForgeBracketSelector.kt
- ui/screens/forge/ForgeCategoryTabs.kt
- ui/screens/forge/ForgeEquipmentComponents.kt
- ui/screens/forge/ForgeSectionControls.kt
- ui/screens/forge/ForgeSmithingSection.kt
- ui/screens/forge/MergingSection.kt
- ui/screens/forge/SmeltingSection.kt
- ui/screens/genesis/GenesisBeasts.kt
- ui/screens/genesis/GenesisNecromancy.kt
- ui/screens/genesis/GenesisUpgrades.kt
- ui/screens/harvest/HarvestFarmingSection.kt
- ui/screens/harvest/HarvestMiningSection.kt
- ui/screens/harvest/HarvestUpgradeCard.kt
- ui/screens/settings/SaveTransfer.kt
- ui/screens/settings/SettingsAchievementsSection.kt
- ui/screens/settings/SettingsChrome.kt
- ui/screens/settings/SettingsConsole.kt
- ui/screens/settings/SettingsControlsSection.kt
- ui/screens/settings/SettingsDailyComponents.kt
- ui/screens/settings/SettingsDailySection.kt
- ui/screens/settings/SettingsPlaystyleHub.kt
- ui/screens/settings/SettingsQuestsSection.kt
- ui/screens/settings/SettingsSandboxModule.kt
- ui/screens/settings/SettingsShared.kt
- ui/screens/settings/SettingsSystemTab.kt
- ui/screens/settings/SettingsThemeSection.kt
- ui/screens/slayer/SlayerAutomationControls.kt
- ui/screens/slayer/SlayerAutomationSection.kt
- ui/screens/slayer/SlayerSpendingSection.kt
- ui/screens/slayer/SlayerTaskCard.kt
- ui/screens/stats/StatsArmourySection.kt
- ui/screens/stats/StatsComponents.kt
- ui/screens/stats/StatsEquipmentCards.kt
- ui/screens/stats/StatsGearTotals.kt
- ui/screens/stats/StatsStatSection.kt
- ui/screens/training/TrainingNodeRow.kt
- ui/screens/training/TrainingPurchase.kt
- ui/screens/training/TrainingStatCopy.kt
- ui/stage/BattleStageCanvas.kt
- ui/stage/BattleStageCombatSteps.kt
- ui/stage/BattleStageControlBars.kt
- ui/stage/BattleStageEngine.kt
- ui/stage/BattleStageFrame.kt
- ui/stage/BattleStageFxSteps.kt
- ui/stage/BattleStageHudOverlays.kt
- ui/stage/BattleStageMotionState.kt
- ui/stage/BattleStageMotionSteps.kt
- ui/stage/BattleStageTalentBars.kt
- ui/stage/BattleStageViewport.kt
- ui/stage/CyberSectorBiome.kt
- ui/stage/HeroFedSheetLoader.kt
- ui/stage/HeroModularAtlases.kt
- ui/stage/HeroPaperDollRenderer.kt
- ui/stage/SpriteClip.kt
- ui/stage/StageActorRenderer.kt
- ui/stage/StageBackdropRenderer.kt
- ui/stage/StageFxRenderer.kt
- ui/stage/StageHaptics.kt
- ui/stage/StageHeroLayerRenderer.kt
- ui/stage/StageModels.kt
- ui/stage/StageSpriteCache.kt
- ui/stage/StageSpriteHooks.kt
- ui/state/LocalDerived.kt
- ui/theme/Color.kt
- ui/theme/Theme.kt
- ui/theme/Themes.kt
- ui/theme/Tokens.kt
- ui/theme/TrainingRankColors.kt
- ui/theme/Type.kt
- ui/theme/UiThemePreference.kt
- ui/tier/BeastTierPreset.kt
- ui/tier/ForgeTierPreset.kt
- ui/tier/GearTierPreset.kt

### Phase 6 (Runtime web map) (8 files)

- MainActivity.kt
- TrueIdleApplication.kt
- runtime/ActiveProfileStore.kt
- runtime/AndroidClock.kt
- runtime/BackgroundRunService.kt
- runtime/FrameJankMonitor.kt
- runtime/IdleAlertScheduler.kt
- runtime/Notifications.kt

