# TrueIdle web port status — 2026-12-25

## Workspace

| Path | Description |
|---|---|
| `D:/noob21-wegame/` | Project root |
| `kotlin-reference/` | Kotlin Jetpack Compose reference (283 `.kt`, ~68,000 lines) |
| `trueidle-ts/` | TypeScript HTML-string game (~231 `.ts` files) |
| `trueidle-engine/` | Rust parallel logic crate (~53 `.rs`, ~13,597 lines) |

## Gates

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | ✅ PASS — 0 errors |
| `npm run build` | ✅ PASS — JS 577.53 kB (gzip 161.10 kB) |
| Test vectors (`tsconfig.verify.json`) | ✅ PASS — **305 checks** |
| `cargo test --lib` | ❌ Blocked here; cargo is installed but only Git's `link.exe` is available (no MSVC linker) |
| Production preview | ✅ Builds to `.preview-dist/index.html`; renders correctly in browser |

---

## What is wired and playable today

### Shell & navigation
- Boot/login screen with overlay flow.
- Six-tab bottom shell: Combat, Training, Class, Stats, Inventory, Settings.
- Top bar with sound toggle, scanline toggle, settings entry.
- Panel switching via `data-tab-panel` + delegated handlers in `GameUI.ts`.

### Combat
- Working live combat: stage card (retreat / advance / auto-advance), floor map overlay, quick-jump bar (STAGE / LOADOUT / SQUAD / TELEM), active-buff strip, weapon selection, HP/MP potion quick-use with thresholds, slayer contract summary.
- Live combat talent deck (`ui/screens/combat/CombatTalentDeck.ts` + `combat-talent-deck.css`, ported 2026-12-26): mana reactor header with 10-cell bar and threshold marker, adaptive slot grid, per-slot status badge, role label, cooldown shade/timer, sweep rail and active pulse. Matches Kotlin `CombatTalentDeck.kt` + `CombatTalentSlot.kt`.
- Offline-loot dialog and craft-celebration dialog rendered from engine state and bound to claim/dismiss.
- Shared `LogView` with filter, search, copy, clear.
- Combat telemetry card shared across tabs.

### Class sub-panels (Overview → Harvest, Forge, Alchemy, Genesis, Slayer, Talents)
- **Alchemy** — ported and fully wired to engine actions.
- **Genesis** — tab body exists (beasts, upgrades, necromancy); merge/select/salvage callbacks partial (not yet fully triggered from GameUI render loop).
- **Slayer** — ported and wired (task cards, automation controls, spending section).
- **Talents** — ported with dial / visuals; wiring present but full deck not yet composed 1:1.
- **Harvest** — farming + mining sections rendered; purchase logic partially wired.
- **Forge** — category tabs + smithing rendering; bracket selector + merging/smelting sections not fully built yet.

### Arsenal / Inventory
- Vault grid, inspect dialog, equip/unequip, sell, merge, potion use.
- Active-weapon test actions.
- Paperdoll canvas, loadout panel, stack inspectors, comparison view, worn cards files exist but are **port stubs** (no visual rendering or deep interactivity).
- `InventorySort` helper absent.
- Weapon magazine/overdrive rules reported via new `WeaponAmmo.ts` core module.

### Settings — **FULLY REWRITTEN this session** ⭐
The Kotlin SettingsScreen.kt (4,619 lines / 13 files) is now rendered through **10 dedicated TS section modules**:
1. **SettingsChrome** — chapter bar with ready-count badges for daily/quests/achievements, command header with callsign/tier/rule.
2. **SettingsSystemTab** — rank bay (level/XP/promotion tier/gear-score/floor gates), playstyle archetype hub (AFK / ACTIVE / ECO / FOCUS), console module groups: automation toggles, motion/particles/shake/scanner/battery-saver/auto/profile, power management (battery plate + threshold + profile), audio engine panel, theme plate, save archive (export/import/copy-telemetry/reset-danger-zone), sandbox module (create/copy/delete dialogs).
3. **SettingsControlsSection** — audio/motion/power panels with switches, step gauges (craft cap / autosave interval), chip rows for power profiles, reductions readout table.
4. **SettingsDailySection** — daily login sprint vs calendar toggle, streak head, daily-grid (SPRINT milestones row + CALENDAR day-tiles with claimed/current/ready states), claim-all / simulate-next-day.
5. **SettingsQuestsSection** — period switcher (DAILY / WEEKLY / MONTHLY / REPEATED), quest list filtered by reward type, per-quest claim chips, "claim all" button with ready count.
6. **SettingsAchievementsSection** — category dropdown, reward-type filter, achievement list with claim chips, "claim all" button.
7. **SettingsPlaystyleHub** — PLAYSTYLE_ARCHETYPES array + `applyPlaystyleToAutomation(current, preset)` pure function matching Kotlin's logic exactly.
8. **SettingsThemeSection** — theme palette card with swatch previews (current locked palette; no runtime switch yet).
9. **SettingsSandboxModule** — four-way dialog system (create / exit / copy / delete) with confirmation flow; sandbox state is a prop because the host owns it.
10. **SettingsShared** — building blocks: `actionAttrs()` producing `data-settings-action` / `data-settings-value` (the single-delegation pattern used everywhere), `sectionBannerHTML`, `consoleModuleHTML`, `settingSwitchRowHTML`, `stepGaugeHTML`, `consoleChipHTML`, `rowDividerHTML`, `esc()`.

All events are handled by a **single delegated `[data-settings-action]` listener** on the settings root, dispatching 50+ action types to engine methods or local UI state, then calling `this.render(this.engine.getState())`. A complete stylesheet (`settings.css`) provides layout for every class.

**Still missing from the Kotlin settings**: the `SettingsConsole.kt` chat/message board is a simple text buffer; no TS equivalent yet beyond the template in the SystemBoard placeholder.

### Developer Panel — **ADDITIONIVE PORT JUST COMPLETED** ⭐
Nine Kotlin dev boards ported as pure HTML-string functions, all in `trueidle-ts/src/ui/screens/dev/`:
- **DevPanel.ts** — host container, props (`open`, `selectedTab`, `devQty`, `commandLine`, `confirmReset`).
- **DevPanelChrome.ts** — title bar, quantity spinner, close button, CSS styles.
- **DevPanelOverviewTabs.ts** — STATE board (full-heal, reset-cooldowns, instant-kill, scenarios, spawn monster) + CURRENCY board (add/max/grant resources) + QUESTS board.
- **DevPanelGearQuestsTabs.ts** — GEAR board (grant gear tiers, custom equipment generation, sell/dismantle) + QUESTS board (complete-all, claim-all, reset-board).
- **DevPanelRosterTabs.ts** — BEASTS board (max, grant-fivestar, fuse, clear, spawn-custom, minions, level-minions-to-max) + LEVELS board (hero-level, max-class, smite, training, talents, unlock, achievements, jump-floor, slayer-reroll, plots/veins) + SLAYER board (set-level, complete-tasks, reroll, set-targets, toggle-automation/gold/diamonds).
- **SlayerAutomationPolicy.ts** — additive pure port of target-per-slot calculator used by SLAYER board readouts.

Every control carries `data-dev-action="<id>"` + extra `data-dev-*` attributes. An **event-contract README** (`src/ui/screens/dev/README.md`) maps all 85+ actions to their corresponding `engine.*` method. The dev panel is now wired through `GameUI.bindDevPanel()` / `handleDevAction()`.

### Core systems (logic parity)
- Equipment catalogs: universal, fed, ascendant, infinity, transcendent.
- Equipment tier evolution, visual catalogue (authored names), asset IDs, presentation groups.
- Merger helpers, forging catalog, weapon ammo rules.
- ContentCatalog re-exports slot rules and canonical name resolver without import cycles.
- TalentMath, SlayerMath, StageRules, StageHierarchy, XpCurves, TrainingTiers, UpgradeCosts, PotionSystem, CombatSpeed (expanded with OPTIONS/min/max/unlock).
- DailyLogin detector, QuestCatalog, AchievementSystem, LootTables, Telemetry.
- Engine API covers: combat, harvesting, forging, smelting, alchemy, talents, slayer, quests, achievements, daily login, offline progress, save/export/import, and developer commands (231 methods).

### Model layer
- GameState model exported as a single interface consumed by every screen.

---

## Still missing or far below reference

### 1. Live combat composition (biggest remaining gap)
The Kotlin `CombatScreen` composes eight `ui/screens/combat` modules (2,241 lines): compact header, quick-jump bar, stage card/navigation, stage controls, hero/enemy cards, equipment rows, potion quick bar, talent deck/slots and slayer contract card.

Our TS combat has a **working functional pass** for most of these features, but several key elements are still missing or simplified:
- **Full talent deck** — ✅ DONE 2026-12-26: `CombatTalentDeck.ts` ports `CombatTalentDeck.kt` + `CombatTalentSlot.kt` (mana reactor, slot states ACTIVE/COOLDOWN/STASIS/LOW_MANA/READY, cooldown overlay, sweep rail, short titles, role labels, skill accents). Clicking a READY slot still uses the existing `data-combat-talent` handler.
- **Combat equipment rows** — Kotlin's `CombatEquipment.kt` shows current equipment stats during battle (not present in our TS).
- **CombatHudSections.kt** — additional HUD overlays for buffs/stages/kills.
- **Stage navigation** is working, but the detailed stage readouts (`CombatStageReadouts.kt`, `CombatStageActions.kt`) need expansion.

### 2. Battle-stage renderer (`ui/stage`) — 24 files, 7,944 lines
This tree is **not composed by the live `TrueIdleApp.kt`** (only its utility types are imported elsewhere), making it a code-parity gap rather than a visible difference today. If parity is wanted later:
- Sprite animation engine, actor renderers, backdrop renderer, FX renderer, viewport, biome definitions, hero paper doll renderer, haptics, sprite cache, etc.

TS has zero equivalents. These would require either hand-written Canvas/WebGL rendering or a sprite atlas system.

### 3. Forge completion
Kotlin forge has 7 files (`forge/`):
- `ForgeBracketSelector.kt` — bracket type picker.
- `ForgeCategoryTabs.kt` — category switching.
- `ForgeEquipmentComponents.kt` — component slots.
- `ForgeSectionControls.kt` — section headers/actions.
- `ForgeSmithingSection.kt` — main smithing UI.
- `MergingSection.kt` — merge equipment within forge.
- `SmeltingSection.kt` — convert junk into materials.

Our `ForgeScreen.ts` handles the category tabs and basic smithing form, but bracket selector, merging section, and smelting section remain **unbuilt**.

### 4. Missing shared components
The following 14 Kotlin components have no TS counterpart:

| Component | Purpose |
|---|---|
| `FloorSelector.kt` | Floor/zone selector overlay |
| `DragonSlayerSplashBackdrop.kt` | Dragon slayer boss splash animation |
| `RosterRow.kt` | Minion roster row in side panels |
| `SciFiUpgradeCard.kt` | Harvest upgrade buy card |
| `SectionCalendarCards.kt` | Calendar event chrome |
| `SectionTacticalCards.kt` | Tactical intel cards |
| `SplashChrome.kt` | App launch splash overlay |
| `SplashDioramaFx.kt` | Animated diorama effect |
| `StableNumber.kt` | Big-number formatting widget |

Consequences: splash screens, floor selector, harvest upgrade cards, and various decorative overlays are absent.

### 5. Arsenal detail parity
Kotlin arsenal is 15 files / 4,692 lines. Our arsenal files exist but many are thin wrappers:
- `ArsenalGrid.ts` — working (render + bind).
- `ArsenalView.ts`, `index.ts` — wrappers around Grid.
- **Paperdoll, loadout, stack inspectors, comparison, worn cards** — files ported structurally but render as **stub placeholders**; no visual output matching Kotlin.
- `InventorySort` — no equivalent.

### 6. Live-combat talent deck & exact layout
Ported `TalentScreen.ts` and `TalentDial.ts` show available talents with costs, but the **live combat integration** (showing your equipped talent deck in real-time combat, not a separate screen) is not done.

### 7. Runtime / platform features
These Kotlin modules don't map one-to-one to a browser but should be explicitly decided upon:
- `MainActivity.kt`, `TrueIdleApplication.kt`
- `runtime/Notifications.kt`, `BackgroundRunService.kt`, `IdleAlertScheduler.kt`
- `AndroidClock.kt`, `ActiveProfileStore.kt`, `FrameJankMonitor.kt`
- Android sound-pool initialization vs web AudioContext (web version already uses AudioEngine).

### 8. Splash, motion, assets (visual polish)
Kotlin has 5 motion files (1,444 lines), 6 asset files (894 lines), 3 tier files (173 lines), a power helper and splash chrome. TS has none of these directories; visual effects are approximated with plain CSS.

### 9. SettingsConsole.kt
A simple text message log/chat buffer for the developer console — no TS equivalent yet.

### 10. LaunchLoadingScreen.kt
App launch loading sequence — not ported (boot/login screen replaces this).

### 11. Remaining core API functions (≈70 names)
Notable gaps verified by static naming audit:
- `advanceStage` (exact Kotlin path progression)
- `grantEssenceXp` / `grantFaith` / `spawnFor`
- `tickQuests`, `canAutoCraft`, `reconcilePeriod`, `catchUp`
- `BarMergeSystem` helpers (smelting/merge math)
- Various `SaturatingMath` utilities

Some may have renamed equivalents in TS; this is an indicator, not proof of behavioral absence.

### 12. Rust is not part of the running game
The Rust crate is a parallel implementation. No WASM build, no package dependency, no call from TS into it. It does not currently contribute to the web clone.

---

## File-count comparison (updated Dec 25)

| Area | Kotlin ref | TS port | % ported* |
|---|---:|---:|---:|
| All source | 283 files / ~68,000 lines | ~231 `.ts` files | — |
| UI screens | 80 files / 23,709 lines | ~62 files / ~14,800 lines | ~77% |
| UI components | 31 files / 7,853 lines | ~22 files / ~4,900 lines | ~71% |
| **Combat modules** | 8 files / 2,241 lines | ~4 files / ~1,200 lines | ~50% |
| **Battle stage** | 24 files / 7,944 lines | 0 | 0% |
| **Forge sections** | 7 files / ~1,100 lines | ~2 files / ~500 lines | ~30% |
| Core | 54 files / 7,853 lines | ~48 files / ~8,590 lines | ~89% |
| Engine | 30 files / 7,349 lines | 3 files / ~4,332 lines | ~10% |
| Model | 13 files / 1,157 lines | 1 file / ~347 lines | ~8% |
| Settings | 13 files / 4,619 lines | **11 files** / ~2,200 lines | **~85%** |
| Dev tools | 9 files / ~2,800 lines | **5 files** / ~1,800 lines | **~55%** |

*\*File count doesn't measure feature completeness — a single Kotlin Compose screen often ports to multiple TS files due to the string-based DOM approach.*

---

## Next highest-priority tasks

Done since the 2026-12-25 snapshot: dev panel wired (`GameUI.ts` `bindDevPanel` / `handleDevAction`), forge sections built (smelting, merging, bracket selector, category tabs, smithing), live combat talent deck ported (`CombatTalentDeck.ts`), core behavior for `advanceStage` / `grantEssenceXp` / `grantFaith` / `tickQuests` confirmed present inline in `Engine.ts` under different names.

Still left:
1. **Finish arsenal detail panels** — paperdoll canvas, loadout, comparison, stack inspectors, worn cards are simplified stubs vs Kotlin (`ArsenalPaperdoll.kt`, `ArsenalLoadout.kt`, `ArsenalCompare.kt`, `ArsenalStackInspectors.kt`, `ArsenalWornCards.kt`); `InventorySort` absent.
2. **Combat remaining modules** — `CombatStageReadouts.kt`, `CombatStageActions.kt`, `CombatHudSections.kt` detail pass.
3. **SettingsConsole.kt** — console message board not ported.
4. **Splash/motion/assets** — `ui/motion/` (5 files), `ui/assets/` (6 files), `ui/power/BatteryStatus.kt`, `SplashChrome.kt` / `SplashDioramaFx.kt`; CSS approximation only.
5. **Battle-stage renderer** (`ui/stage/`, 24 files) — not composed by the live Kotlin app either; code-parity gap only.
6. **Runtime/platform modules** — Android-only, no browser counterpart.
7. **Static name audit** — `scripts/parity_check.mjs` rerun (viewmodel 39/178 missing in TS; most are host/runtime wiring).

---

## Notes

- Earlier docs claiming the Kotlin tree was unreachable and the TS build failed are obsolete.
- `npm run rust-import-fence` script still references a missing file.
- Kotlin image assets were copied from `assets/kotlin/` into `trueidle-ts/public/assets/kotlin/` (133 PNG/JPG files); sprite/icon modules now render those real images. The broader `kotlin-reference/` tree still has no drawables.
- The dev panel port is **additive only** — no existing files were modified when it was created. Wiring is the next step.
- This port cannot be described as "a full clone" until the items above are addressed or explicitly accepted as out of scope.

---

## Session update — 2026-12-26 (autonomous port batch)

Working tree now has **194 `.ts` files**. Latest gates: `npx tsc --noEmit` PASS (0 errors), `npm run build` PASS, `TS_VECTORS_OK checks=305`, dev server `http://127.0.0.1:3000/legend-of-true-idle/` returns HTTP 200.

### Ported this session
- **Visual/asset layer**: copied 133 Kotlin PNG/JPG assets to `public/assets/kotlin/`; added `ui/assets/assetUrl.ts`, `OreVisuals.ts`, `BarVisuals.ts`, `HerbVisuals.ts`, `PotionVisuals.ts`, `SkillVisuals.ts`, `EquipmentVisuals.ts` (atlas placement + CSS crop sprites from the copied equip atlases).
- **Motion/FX/power**: `ui/motion/MotionEnvironment.ts`, `AmbientMotion.ts`, `TapHaptics.ts`, `CyberModifiers.ts` (CSS builders for flash/scanline/beacon/tier aura/rail/holo reveal), `CyberFxEngine.ts` (particle bursts + floating combat text), `ui/power/BatteryStatus.ts`.
- **Combat UI**: `CombatTalentDeck.ts` rewritten to use real skill sprites; `CombatStageReadouts.ts`, `CombatStageActions.ts`, `CombatHudSections.ts`; live combat screen now renders the stage encounter card and combat-speed card.
- **Splash/launch**: `ui/stage/CyberSectorBiome.ts`, `ui/components/SplashChrome.ts`, `SplashDioramaFx.ts` (seeded stars/rain/embers + canvas draw helpers), `ui/screens/LaunchLoadingScreen.ts`, `ui/screens/BootOverlays.ts`.
- **Components**: `FloorSelector.ts`, `RosterRow.ts`, `SciFiUpgradeCard.ts`, `SectionTacticalCards.ts`, `StableNumber.ts`.
- **Settings chrome**: `ui/screens/settings/SettingsConsole.ts` (RankBay, RankInsignia, StatusDot, DossierStat, RequirementRow, hudCorners, full TelemetryPill, SettingsSubTab enum; reuses SettingsShared primitives).
- **Arsenal**: added `ui/screens/InventorySort.ts` (full sort port); rewrote `ArsenalCompare.ts` (GearPower/GearDelta/upgradeKeys/bestKeyBySlot), `ArsenalWornCards.ts`, `ArsenalEquippedDetails.ts`, `ArsenalPaperdoll.ts`, `ArsenalLoadout.ts`, `ArsenalPaperdollCanvas.ts`, `ArsenalRigParts.ts`, `ArsenalInspectDialog.ts`, `ArsenalStackInspectors.ts`, `ArsenalVitalsHeader.ts`, `ArsenalFocusCard.ts`, `ArsenalView.ts`, `ArsenalScreen.ts`; fixed `isVaultGear` so equipment actually shows in GEAR/ALL and fixed vault filtering; grid tiles now render real equipment atlas icons (`Grid.ts` `spriteHTML` → `equipmentIconHTML`); inspect dialog actions now resolve items by `data-id` and support EQUIP (wired in `GameUI.ts`).

### Still not done / out of scope
- **Battle-stage renderer** (`kotlin-reference/ui/stage/`, 24 files, ~7.9k lines): only data/logic modules (`CyberSectorBiome`) ported; Compose stage rendering has no browser counterpart.
- **Unwired additive modules**: `LaunchLoadingScreen`, `SplashChrome`/`SplashDioramaFx`, `CyberFxEngine`, `CyberModifiers`, `BatteryStatus`, `SettingsConsole`, `InventorySort`, `SectionTacticalCards`, `FloorSelector`, `RosterRow`, `SciFiUpgradeCard` are available and type-checked but not yet composed by `GameUI.ts`/settings/arsenal screens (existing screens keep their own markup).
- **Browser verification**: this session only ran tsc/build/vectors and an HTTP 200 check on the dev server; no visual click-through was performed.
- **Rust gate**: `cargo` not installed; `cargo test --lib` still not runnable.
- **Android runtime** (`MainActivity`, `runtime/*`, notifications, work manager): no browser counterpart.

---

## Session update — 2026-12-26 (battle stage port + run verification)

Working tree now has **224 `.ts` files**, including **24/24 stage modules**. Final gates observed: `npx tsc --noEmit` PASS (0 errors), `npm run build` PASS, test vectors `TS_VECTORS_OK checks=305`, dev server `http://127.0.0.1:3000/legend-of-true-idle/` HTTP 200.

### Ported / fixed this session
- **Battle-stage renderer** (`kotlin-reference/ui/stage/`, 24 files → `trueidle-ts/src/ui/stage/`, 24 files): full HTML5-canvas port of the Compose stage (biome backdrop, hero paper-doll + fed sheets, enemy sheets, drones, skill VFX, damage popups, HUD overlays, talent bars, control bars, motion state, haptics, sprite cache, viewport, frame, engine). Entry point `BattleStageCanvas.ts` (`battleStageCanvasHTML`, `bindBattleStageCanvas`, `renderBattleStageCanvas`). Wired into `CombatScreen.ts` and called from `GameUI.render()` so animations advance on the existing 20 fps render loop. Uses the copied Kotlin sprite sheets in `public/assets/kotlin/`.
- **Bottom nav bug fixed**: `ui/BottomBar.ts` looked up an SVG string as an icon key, so every nav label rendered `UNDEFINED`; now renders the SVG directly.
- **Haptics guard**: `StageHaptics.ts` waits for the first user gesture before `navigator.vibrate`, removing the Chromium console error on load.
- **Extra core ports**: `core/BackgroundCost.ts`, `core/GameClock.ts`, `core/Diagnostics.ts`, `core/SaturatingMath.ts` (Kotlin names added; existing `saturatingAdd/AddNonNegative/Multiply/...` exports kept for Engine, TrainingCaps, DevTools).
- **Extra UI modules**: `ui/components/DragonSlayerSplashBackdrop.ts`, `SectionCalendarCards.ts`, `ui/screens/ClassOverviewPage.ts`, `ui/screens/arsenal/ArsenalGear.ts`.

### Browser verification (Chromium local preview)
- Reload: console shows only Vite connect/connected messages; no exceptions, no vibrate error.
- All six bottom-nav tabs (`combat`, `training`, `class`, `stats`, `inventory`, `settings`) switch and render their content in the live page.
- Battle stage canvas is present (`364x208`) and 100% non-transparent; screenshot shows the neon biome, hero sprite, Dungeon Ogre with HP bar, damage popups, talent bars, HUD and DPS readout.
- SYSTEM tab screenshot shows the Rank Progression bay, stat dossier and playstyle presets.
- `docs/PARITY_REPORT.md` regenerated: non-UI names missing in TS are down to **119 functions / 62 constants / 33 types** (mostly renamed helpers and Android host/runtime wiring); `ui/` symbol-name audit is a locator, not a behavior proof.

### Still open / not verified
- `cargo test --lib`: blocked here (cargo installed, but only Git's `link.exe` is available).
- Android runtime modules (`MainActivity`, `TrueIdleApplication`, `runtime/*` notifications/service/scheduler) have no browser counterpart and remain out of scope for the web build.
- Some additive UI modules (launch splash chrome, CyberFxEngine, BatteryStatus, Tactical/Floor/Roster/SciFi cards) exist and type-check but are not composed by the live screens; existing screens use their own markup.
- Remaining Kotlin section files (Forge/Harvest/Stats/Training/Combat sub-sections, Synth* audio, TrueIdleApp theme files) are implemented inside combined TS files (`ForgeScreen.ts`, `HarvestScreen.ts`, `StatsScreen.ts`, `TrainingScreen.ts`, combat modules, `SoundSynth.ts`, `ui/theme/*`) rather than as same-named files.
- Visual check was limited to the local preview viewport; no mobile device or audio playback check was done.

---

## Session update — 2026-12-26 (CSS/layout fix + dev script fix)

### Why the UI did not match the Kotlin reference
- CSS **was loaded** (9 style sheets, 1254 rules), but **178 class names** used by the TS-generated markup had no CSS rules (the CSS was written for older class names such as `.top-bar` / `.bottom-bar`, while the live shell uses `.shell-top` / `.shell-bottom` / `.shell-main`).
- Fixed by adding `trueidle-ts/src/ui/port-fixes.css` (imported last in `main.ts`) with rules for the shell, panel/gauge primitives, combat, training, class index/overview, stats, arsenal tile grid/paperdoll/worn cards and settings helpers. Missing class count dropped from 178 to 11 (remaining ones rely on inline styles or match parent classes).
- Fixed scroll: the 50 ms render loop replaced the DOM and reset every panel to the top. `GameUI.render()` now captures and restores the active panel scroll position after `bindEvents`.
- Fixed Stats tab: section switching reset to STAT every tick; active section is now kept in `GameUI.statsSection`.

### Why `npm run dev` failed
- A background Vite process from the previous session held the project lock/port 3000, so a second `npm run dev` exited with `Found another Vite dev process ... (PID 3768)`. That process is stopped; port 3000 is free.
- Added `"type": "module"` to `trueidle-ts/package.json` so Vite loads `vite.config.ts` without the CommonJS/ESM warning.
- Verified `npm run dev` starts cleanly: `VITE v8.4.6 ready`, `http://localhost:3000/legend-of-true-idle/`.

### Final gates (this pass)
- `npx tsc --noEmit`: 0 errors.
- `npm run build`: PASS.
- Test vectors: `TS_VECTORS_OK checks=305`.
- Preview screenshots confirmed the fixed layout on COMBAT, ARSENAL (paperdoll, tabs, compare list, 46 tile cards), CLASS (discipline index + overview), TRAINING and SYSTEM. Stats tab switch (STAT / ARMOURY) confirmed by DOM check; final screenshot was blocked by a re-opened offline dialog while the preview was hidden.
- Not verified: Rust `cargo test --lib` (no cargo), mobile device, audio playback.

---

## Session update — 2026-12-26 (full UI file/name closure + audits)

### What changed
- Closed **all 43 missing Kotlin UI file names**: every one of the 172 files under `kotlin-reference/ui/` now has a same-named TS module. Some are full modules, some are name-parity aliases that re-export the combined TS port (see `docs/UI_PORT_DONE.md`).
- Added `trueidle-ts/src/ui/screens/port-screens.css` (imported last in `main.ts`) for the previously unstyled live screens: Harvest, Genesis (beasts / undead / upgrades), arsenal dialogs and inspectors, and small Slayer / Forge / Alchemy / Settings gaps.
- Cleaned unused imports in 27 TS files with `scripts/clean_unused_imports.mjs`. Fixed the one bad removal in `src/core/StateSanitizer.ts` (restored `GameState`, `TrainingNode` type import).
- Removed an unreachable "port in progress" fallback string in `ClassScreen.ts`.
- Added `scripts/ui_port_audit.mjs` (reads all `.kt`, `.ts`, `.css`; full import graph from `main.ts`; symbol + CSS checks) and generated:
  - `docs/UI_PORT_DONE.md` — 105 UI Kotlin files DONE (modules/aliases/combined hosts) + 64 non-UI DONE; per-file line counts, TS paths, symbol counts, wired flag.
  - `docs/UI_PORT_NOT_DONE.md` — 67 UI PARTIAL (mostly missing helper/composable symbols), 41 non-UI PARTIAL, 6 Kotlin files with no TS module, 101 orphan UI TS modules, 12 stub files, 70 CSS classes without rules in audited TS files.

### Audit verification (run twice)
- Run 1 and Run 2 produced byte-identical reports:
  - `docs/UI_PORT_DONE.md` SHA-256 `19dbb105a462e02fb666ccb3047c6b46fe9748de299615de7b6990403f51f068`
  - `docs/UI_PORT_NOT_DONE.md` SHA-256 `a4d362ec679ebc30b862b0f2a538cf611570ba52ca8386d18e23cc5a33c84b8a`

### Final gates (this pass)
- `npx tsc --noEmit`: 0 errors.
- `npm run build`: PASS (`built in 777ms`).
- Test vectors: `TS_VECTORS_OK checks=305`.
- Browser (preview, `http://127.0.0.1:3000/legend-of-true-idle/`): bottom tab CLASS -> all six sections render (HARVEST, FORGERY, ALCHEMY, GENESIS, SLAYER, TALENTS); HARVEST MINING/FARMING switch works and screenshot shows styled activity selector, auto-harvest card and vein rows; GENESIS sub-tabs BEASTS/UNDEAD/UPGRADES render and 100 beast cards use the new CSS (`.beast-card` background rgb(26,29,36)); console has no errors (only Vite reconnect notices).
- Stopped the dev server; port 3000 is left free.

### Honest gaps (not 100% full clone)
- 67 Kotlin UI files are PARTIAL by symbol check (missing Kotlin helper/composable names, e.g. arsenal cards/dialogs, settings shared components, stage engine helpers). The symbol check is textual, so some may be renamed/inlined in TS, but it is not proven 1:1.
- 6 Kotlin non-UI files have no TS module (Android runtime + a few logic modules), 41 non-UI PARTIAL.
- 101 UI TS modules are not imported by live screens (aliases + older duplicate/uncomposed ports).
- 12 TS modules are still marked "minimal stub".
- Not verified: Rust `cargo test --lib` (no cargo), audio playback, mobile layout, every dialog/edge state, pixel-diff against Compose.
