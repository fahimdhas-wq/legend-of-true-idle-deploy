# Top bar chrome notes

## Files in this pass

- `trueidle-ts/src/ui/TopBar.ts`
- `trueidle-ts/src/ui/Shell.ts`
- `trueidle-ts/src/ui/GameUI.ts`
- `docs/rust-ts-split.md`
- `docs/platform/top_bar_chrome_notes.md`

## What shipped

- Top bar now has a settings shortcut chip with label `Settings`.
- Top bar now has a daily reward dot on that shortcut when a reward is ready.
- Top bar now has a sound toggle chip with label `SOUND`.
- Top bar now has a scanline toggle chip with label `SCAN`.
- Shell binds those three callbacks into `GameUI`.
- `GameUI` wires the real behavior:
  - settings opens the current settings dialog placeholder.
  - sound flips `automation.soundEnabled`.
  - scanline flips `automation.scanlineEffectsEnabled`.

## Kotlin alignment

- Settings label: `Settings`.
- Sound chip label: `SOUND`.
- Scanline chip label: `SCAN`.
- Daily reward dot condition is proxied from `state.dailyLogin.pendingClaimCount > 0` for now.

## Remaining

- Daily reward readiness should match the real TS daily model rule when wired.
- Settings dialog binding is a placeholder so far.
- Bottom bar settings tab still needs its own daily reward dot.
- Visual polish of chip icons, colors, and offsets should follow once the real TS theme settles.
