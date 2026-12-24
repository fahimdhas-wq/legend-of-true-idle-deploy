# Rust / TypeScript split — top bar chrome add

## Added in this pass

- `trueidle-ts/src/ui/TopBar.ts`
  - settings shortcut chip: `data-action="open-settings"`, Kotlin label `Settings`, 48dp-class touch target replaced by a `button`.
  - daily reward dot on the settings shortcut: rendered when `dailyRewardReady` is true; Kotlin dot is `SecondaryGold`, 6dp, offset top-end.
  - sound toggle chip: `data-action="toggle-sound"`, Kotlin behavior mirrors `automation.soundEnabled`, label `SOUND`.
  - scanline toggle chip: `data-action="toggle-scanline"`, Kotlin behavior mirrors `automation.scanlineEffectsEnabled`, label `SCAN`.
- `trueidle-ts/src/ui/Shell.ts`
  - top bar now renders `TopBar.render(...)` with `dailyRewardReady`, `soundEnabled`, `scanlinesEnabled`, and the three callbacks.
  - `bindShell(...)` now threads `onOpenSettings`, `onToggleSound`, `onToggleScanline` into the top bar binding.
- `trueidle-ts/src/ui/GameUI.ts`
  - `bindShellTabs(...)` wires the three callbacks:
    - settings: opens the current settings dialog if present.
    - sound: flips `automation.soundEnabled` and re-renders.
    - scanline: flips `automation.scanlineEffectsEnabled` and re-renders.

## Kotlin labels and behavior matched

- Top bar settings shortcut label: `Settings`.
- Daily reward dot condition: any unclaimed daily reward is pending. TS proxies that with `dailyRewardReady` from `state.dailyLogin.pendingClaimCount > 0` for now.
- Sound chip label: `SOUND`.
- Scanline chip label: `SCAN`.
- Chip state mirrors the real `automation` booleans.

## Gap to finish

- TS `dailyRewardReady` derivation is a local proxy. Match the exact Kotlin `DailyLoginDetector.hasAnyUnclaimedReward(state.dailyLogin)` rule when the TS daily model is wired.
- The settings dialog binding used in this pass is a placeholder (`this.settingsDialog` may be null). Replace it with the real TS settings dialog API once available.
- Bottom bar settings tab still needs its own daily reward dot and semantic state description to fully match the Kotlin bottom navigation.
- Visual chrome polish (chip icons, dot offset, chip colors, hover/focus states) should be aligned to the Kotlin look once the real TS theme/icons settle.
