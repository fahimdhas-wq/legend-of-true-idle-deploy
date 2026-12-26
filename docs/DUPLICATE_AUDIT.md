# Duplicate and orphan audit — 2026-12-26

Checked the full `trueidle-ts/src` import graph from `main.ts`.

## Verdict table

| Group | Verdict | Action |
|---|---|---|
| 30 name-alias UI modules | Worth keeping | Stay in `src/` as tiny Kotlin-name mappings |
| Old settings boards (6 files) | Not worth live; duplicate | Moved to `legacy/ui/screens/settings/` |
| Old inventory/class/combat splits (5) | Not worth live; duplicate | Moved to `legacy/ui/screens/` and `legacy/ui/screens/combat/` |
| Old orphan arsenal set (10) | Not worth live; alternate old composition | Moved to `legacy/ui/screens/arsenal/` |
| Old genesis wrappers (3) | Not worth live; duplicate | Moved to `legacy/ui/screens/genesis/` |
| Old stats/training helpers (5) | Not worth live; duplicate | Moved to `legacy/ui/screens/` |
| `SciFiButton` + `components/index.ts` barrel (2) | Not worth live; only unused files imported them | Moved to `legacy/ui/components/` |
| Old theme files (6) | Not worth live; replaced by `src/ui/theme/{colors,type,spacing,sizing,shapes,icons}.ts` | Moved to `legacy/ui/theme/` |
| Audio engine (`AudioEngine`, `SoundEffect`, `SoundSynth`, `Synth*`, `TabSoundContext`) | Worth it | Wired in `main.ts` and `GameUI.ts`; `TabSoundContext` remains an unused helper |
| `MotionEnvironment`, `TapHaptics` | Worth it | Wired in `main.ts` |
| `CyberFxEngine`, `AmbientMotion`, `CyberModifiers` | Worth keeping | Real unconnected motion work; live stage already has its own reduced-motion/particle system |
| Splash/loading visuals (`LaunchLoadingScreen`, `BootOverlays`, `SplashChrome`, `DragonSlayerSplashBackdrop`, `SplashDioramaFx`) | Worth keeping | Unconnected; live boot uses `BootLoginScreen` |
| Asset maps (`HerbVisuals`, `OreVisuals`, `PotionVisuals`, `BarVisuals`) | Worth keeping | Real sprite maps; live screens use them only through other helpers today |
| Stage extras (`HeroFedSheetLoader`, `StageSpriteHooks`, `BattleStageControlBars`) | Worth keeping | Small unconnected stage helpers |
| Components (`CombatGauge`, `SectionCalendarCards`, `SectionTacticalCards`, `SciFiUpgradeCard`, `RosterRow`, `FloorSelector`, `BulkSelector`, `Dialog`, `SectionChrome`, `TierStars`) | Mixed | Kept in `src/`; several are old simplified components, not live |
| `BatteryStatus`, `GearTierPreset`, `LocalDerived` | Worth keeping | Unconnected helpers |

## Moved files

37 files moved to `trueidle-ts/legacy/` with folder paths kept. They are outside
`src/`, so they are not type-checked or bundled, but no work was deleted.

## Live duplicate names still to watch

19 exported names exist in two live files (for example `upgradeCost`, `minionDps`,
`killsRequiredFor`, `escapeHtml`, `CURRENT_SCHEMA`, `sectorName`/`zoneName`).
They compile today, but each pair can drift. Consolidate one owner per name when
touching those files.
