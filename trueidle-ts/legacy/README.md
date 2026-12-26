# Legacy archive (not built)

These files are real work from earlier port passes, kept for reference. They are
outside `src/`, so TypeScript and Vite do not build or bundle them.

Archived on 2026-12-26 after checking the live import graph:

- Old settings boards replaced by `SettingsSystemTab`, `SettingsDailySection`,
  `SettingsQuestsSection`, and `SettingsAchievementsSection`.
- Old inventory screen replaced by the live arsenal screen.
- Old class overview, combat HUD split, and combat stage navigation replaced by
  `ClassScreen` and `CombatScreen`.
- Old orphan arsenal set replaced by the live `ArsenalScreen` set.
- Old genesis wrappers replaced by the live `Genesis*Tab` files.
- Old stat/training helpers replaced by the live screens.
- Old theme token files replaced by `src/ui/theme/colors.ts` and friends.
- Old `SciFiButton` and `components/index.ts` barrel (no live screen used them).

Do not import from this folder. Use a live module in `src/` instead.
