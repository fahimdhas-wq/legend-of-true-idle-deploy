# TrueIdle Kotlin → web full-port audit (updated 2026-12-25)

## Verdict

**This is still not a full clone.** The TypeScript app is a playable vertical slice: shell, six tabs, most top-level screens, engine logic covering ~89% of core names, and settings/dev panels significantly upgraded this session. But the reference has substantially more UI — battle-stage rendering (~24 files / 7,944 lines), live combat talent deck/sections, forge detail sections, arsenal detail panels, splash/motion assets, platform runtimes — that remain absent or heavily simplified.

The port cannot be described as "everything the same" until remaining items are either ported or accepted as out of scope.

## Source inventory

| Area | Kotlin reference | TypeScript port | Rust crate |
|---|---:|---:|---:|
| All source | 283 files / ~68,000 lines | ~231 `.ts` files | 49 `.rs` files |
| UI screens | 80 files / 23,709 lines | ~62 files / ~14,800 lines | — |
| UI components | 31 files / 7,853 lines | ~22 files / ~4,900 lines | — |
| Combat modules | 8 files / 2,241 lines | ~4 files / ~1,200 lines | — |
| Battle stage | 24 files / 7,944 lines | 0 files | — |
| Motion / assets / tier | 14 files / 2,511 lines | 0 files | — |
| Audio | 11 files / 1,930 lines | 4 files / 1,066 lines | — |
| Theme | 7 files / 789 lines | 7 files / 147 lines | — |
| Settings | **13 files / 4,619 lines** | **11 files / ~2,200 lines** | — |
| Dev tools | 9 files / ~2,800 lines | **5 files / ~1,800 lines** | — |
| Core | 54 files / 7,853 lines | ~48 files / ~8,590 lines | 22 modules |
| Engine | 30 files / 7,349 lines | 3 files / ~4,001 lines | 17 modules |
| Model | 13 files / 1,157 lines | 1 file / ~347 lines | 1 module |
| Runtime/viewmodel | 9 files / 1,191 lines | not present | — |

Line counts are scale indicators, not parity scores: Kotlin Compose and sprite drawing are naturally more verbose than HTML/CSS.

## Confirmed present and wired ✅

### Shell & navigation
- Boot/login screen + overlay flow.
- Six-tab shell: Combat, Training, Class, Stats, Inventory, Settings.
- Panel switching via `data-tab-panel` delegation in `GameUI.ts`.
- Top bar with sound toggle, scanline toggle, settings entry.

### Combat (functional pass)
- Stage card (retreat / advance / auto-advance).
- Floor map overlay, quick-jump bar (STAGE / LOADOUT / SQUAD / TELEM).
- Active-buff strip, weapon selection, HP/MP potion quick-use with thresholds.
- Talent quick-cast (basic), slayer contract summary.
- Offline-loot dialog and craft-celebration dialog (render + claim/dismiss).
- Shared `LogView` (filter / search / copy / clear) and telemetry card.

### Class sub-panels
- **Alchemy** — fully ported and wired.
- **Genesis** — tab body complete (beasts, upgrades, necromancy); merge/select/salvage callbacks partial.
- **Slayer** — fully ported and wired (task cards, automation controls, spending section).
- **Talents** — screen with dial / visuals; combat integration not done.
- **Harvest** — farming + mining rendered; purchase wiring partial.
- **Forge** — category tabs + smithing form; bracket selector, merging section, smelting section absent.

### Arsenal / Inventory ⚠️ partially wired
- Vault grid rendering with tab filtering, inspect dialog, equip/unequip, sell, merge, potion use.
- Active-weapon test actions report weapon magazine/overdrive rules via new `WeaponAmmo.ts` core module.
- Paperdoll canvas, loadout panel, stack inspectors, comparison view, worn cards exist as **port stubs** (structural import but no visual output matching Kotlin).
- `InventorySort` helper absent.

### Settings — **FULLY REWRITTEN Dec 25** ⭐ (major progress)
All 13 Kotlin settings files mapped to 11 TS section modules. Every control uses `data-settings-action` / `data-settings-value` with a single delegated click handler. Complete CSS stylesheet (`settings.css`). Actions dispatched to engine methods or local state. **~85% feature-complete**:

1. **SettingsChrome** — chapter bar with ready-count badges, command header with callsign/tier/rule.
2. **SettingsSystemTab** — rank bay, playstyle hub, console modules (automation toggles, motion/effects, power management, audio, theme, save archive, sandbox dialogs).
3. **SettingsControlsSection** — switches, step gauges, chip rows for power profiles.
4. **SettingsDailySection** — sprint vs calendar toggle, streak head, milestone grid, claim-all/simulate-next-day.
5. **SettingsQuestsSection** — period switcher, quest list filtered by reward type, per-quest + claim-all chips.
6. **SettingsAchievementsSection** — category dropdown, reward-type filter, achievement list with claim chips.
7. **SettingsPlaystyleHub** — `PLAYSTYLE_ARCHETYPES` + `applyPlaystyleToAutomation()` pure function (exact Kotlin logic).
8. **SettingsThemeSection** — palette preview card (current palette locked, no runtime switch yet).
9. **SettingsSandboxModule** — create/copy/delete/exit four-way dialog system with confirmation flow.
10. **SettingsShared** — building blocks: `actionAttrs()`, `sectionBannerHTML()`, `consoleModuleHTML()`, `settingSwitchRowHTML()`, `stepGaugeHTML()`, `consoleChipHTML()`, `esc()`.
11. **SaveTransfer.ts** — filename/size/time helpers (unused currently, copied from Kotlin).

**Still missing from settings**: `SettingsConsole.kt` (text message log buffer for dev chat).

### Developer Panel — **ADDITIONIVE PORT COMPLETED Dec 25** ⭐ (major progress)
Nine Kotlin dev boards ported as pure HTML-string functions. All event attributes documented in `src/ui/screens/dev/README.md` (85+ action-to-engine mappings).

Files: `DevPanel.ts` (host container + props), `DevPanelChrome.ts` (title/quantity/close), `DevPanelOverviewTabs.ts` (STATE + CURRENCY + QUESTS boards), `DevPanelGearQuestsTabs.ts` (GEAR + QUESTS boards), `DevPanelRosterTabs.ts` (BEASTS + LEVELS + SLAYER boards), plus `SlayerAutomationPolicy.ts` (additive pure port of target calculator).

**Status: wired** — `GameUI.ts` now has a `[data-dev-action]` listener (`bindDevPanel` / `handleDevAction`). CSS styles included (`dev.css`).

### Core systems (high parity)
Equipment catalogs (universal, fed, ascendant, infinity, transcendent), tier evolution, visual catalogue (authored names), asset IDs, presentation groups, merger helpers, forging catalog, weapon ammo rules, ContentCatalog re-exports. Slot rules split into `SlotRules.ts` to avoid cycles.

TalentMath, SlayerMath, StageRules, StageHierarchy, XpCurves, TrainingTiers, UpgradeCosts, DailyLogin detector, QuestCatalog, AchievementSystem, LootTables, Telemetry, GameClock, StableNumberText, BigNumberFormatter, NumberFormatter, PaletteMath, SaturatingMath, BarMergeSystem helpers, WeaponAmmo (faithful port with 8 checks), CombatSpeed (expanded with OPTIONS/min/max/unlock requirements).

Engine API covers 231 methods: combat, harvesting, forging, smelting, alchemy, talents, slayer, quests, achievements, daily login, offline progress, save/export/import, developer commands.

### Model layer
`GameState` exported as a single interface consumed by every screen.

## Missing or far below reference 🔴

### 1. Live combat composition (largest visible gap)
Kotlin `CombatScreen` composes eight `ui/screens/combat` modules (2,241 lines): compact header, quick-jump bar, stage card/navigation, stage controls, hero/enemy cards, equipment rows, potion quick bar, talent deck/slots, slayer contract card.

Our TS functional pass covers most features at a basic level, but these are missing:
- **Full talent deck** (1:1 layout, skill rotation visualization, deck state machine) — `CombatTalentDeck.kt` + `CombatTalentSlot.kt`.
- **Combat equipment rows** during battle showing current stats — `CombatEquipment.kt`.
- **CombatHudSections.kt** — additional HUD overlays for buffs/stages/kills.
- **CombatStageActions.kt** — detailed stage-specific action buttons beyond basic retreat/advance.

### 2. Battle-stage renderer (`ui/stage`) — 24 files, 7,944 lines
Not composed by `TrueIdleApp.kt` itself (only utility types imported elsewhere), so it's a code-parity gap rather than a visible difference today. If parity is desired later, these would require Canvas/WebGL work or a sprite atlas system:

`BattleStageCanvas.kt`, `BattleStageCombatSteps.kt`, `BattleStageControlBars.kt`, `BattleStageEngine.kt`, `BattleStageFrame.kt`, `BattleStageFxSteps.kt`, `BattleStageHudOverlays.kt`, `BattleStageMotionState.kt`, `BattleStageMotionSteps.kt`, `BattleStageTalentBars.kt`, `BattleStageViewport.kt`, `CyberSectorBiome.kt`, `HeroFedSheetLoader.kt`, `HeroModularAtlases.kt`, `HeroPaperDollRenderer.kt`, `SpriteClip.kt`, `StageActorRenderer.kt`, `StageBackdropRenderer.kt`, `StageFxRenderer.kt`, `StageHaptics.kt`, `StageHeroLayerRenderer.kt`, `StageModels.kt`, `StageSpriteCache.kt`, `StageSpriteHooks.kt`.

TS: zero equivalents.

### 3. Forge completion
Three of seven Kotlin forge files missing:
- `ForgeBracketSelector.kt` — bracket type picker.
- `MergingSection.kt` — merge equipment within forge.
- `SmeltingSection.kt` — convert junk into materials.

### 4. Missing shared components (14 files)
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

Consequences: splash screens, floor selector, harvest upgrade cards, decorative overlays are absent.

### 5. Arsenal detail panels
Port stubs only: paperdoll canvas, loadout, comparison view, worn cards, stack inspectors. No visual rendering matching Kotlin. `InventorySort` absent.

### 6. Remaining shared pieces
- `ClassOverviewPage.kt` — class overview tab content (not present in our TS `ClassScreen.ts`).
- `BootOverlays.kt` — additional boot sequence overlays beyond the main login.
- `LaunchLoadingScreen.kt` — initial app loading sequence.
- `TrainingNodeRow.kt`, `TrainingPurchase.kt`, `TrainingStatCopy.kt` — training details may need more polish.
- Stats section sub-files (`StatsArmourySection.kt`, `StatsEquipmentCards.kt`, `StatsGearTotals.kt`, `StatsComponents.kt`, `StatsStatSection.kt`) likely render less detail than Kotlin.
- `BeastSortHelper.kt` exists in both repos but functionality may diverge.

### 7. Splash, motion, assets
5 motion files (1,444 lines), 6 asset files (894 lines), 3 tier files (173 lines), power helper, splash chrome. TS approximates with plain CSS.

### 8. Platform / runtime features (Android-specific)
Expected not to map one-to-one to browser, but decisions needed:
- `MainActivity.kt`, `TrueIdleApplication.kt`
- `runtime/Notifications.kt`, `BackgroundRunService.kt`, `IdleAlertScheduler.kt`
- `AndroidClock.kt`, `ActiveProfileStore.kt`, `FrameJankMonitor.kt`

### 9. SettingsConsole.kt
Simple text message log buffer for the developer console. No TS equivalent yet.

### 10. Remaining core API (~70 names)
Static naming audit found 70 distinct Kotlin core/engine function names not appearing in TS:
- `advanceStage`, `grantEssenceXp`, `grantFaith`, `spawnFor`
- `tickQuests`, `canAutoCraft`, `reconcilePeriod`, `catchUp`
- `BarMergeSystem` helpers, various `SaturatingMath` utilities

Some may have renamed equivalents; verify case-by-case.

### 11. Rust is not part of the running game
Parallel implementation only. No WASM build, no package dependency, no call from TS.

## Gates at audit time

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | ✅ PASS (0 errors) |
| `npm run build` | ✅ PASS (131 modules, 504 kB JS) |
| Test vectors | ✅ PASS (**305 checks**) |
| Preview renders | ✅ Works in browser |
| `cargo test --lib` | ❌ Blocked here; cargo is installed but only Git's `link.exe` is available (no MSVC linker) |

These gates prove TS builds and logic vectors pass; they do **not** prove visual or behavioral parity with Kotlin.

## Port-completeness estimate

| Category | Estimate |
|---|---:|
| Shell + navigation | ~95% |
| Core logic (engine helpers, data models, math) | ~89% |
| Engine API coverage | ~75% |
| Combat screen (functional) | ~55% |
| Class sub-panels (all combined) | ~65% |
| Arsenal / inventory | ~40% |
| Settings | ~85% ⬆️ (was ~30%) |
| Developer panel | ~55% ⬆️ (was ~0%, now additive code exists) |
| Battle stage | 0% |
| Splash/motion/assets | ~15% (CSS approximations only) |
| Platform/runtime | 0% |

**Overall visual/functional parity: ~50–55%** (down from earlier estimates because we stopped counting Kotlin `ui/stage` as irrelevant to the live app, and because we're being honest about arsenal stubs).

## Recommended next priorities

1. **Wire dev panel** — add `[data-dev-action]` delegated listener in `GameUI.ts` dispatching to engine methods per README table. This unlocks all 85+ dev actions with minimal effort.
2. **Complete forge** — implement bracket selector, merging section, smelting section.
3. **Live combat talent deck** — port `CombatTalentDeck.kt` + `CombatTalentSlot.kt` to show skills directly in combat.
4. **Finish arsenal detail panels** — paperdoll canvas, loadout, comparison views.
5. **Add missing core APIs** — `advanceStage`, `grantEssenceXp`, `grantFaith`, `tickQuests`.
6. **Re-run static name audit** against latest codebase.

## Notes

- Earlier docs claiming Kotlin tree unreachable and TS build fail are obsolete.
- `npm run rust-import-fence` script references a missing file.
- Kotlin image assets are absent from reference checkout, so binary sprite rendering is impossible regardless.
- Dev panel port is additive only — no existing files were modified. Wiring is the next step.
- This port cannot be described as "a full clone" until remaining items are addressed or explicitly accepted as out of scope.
