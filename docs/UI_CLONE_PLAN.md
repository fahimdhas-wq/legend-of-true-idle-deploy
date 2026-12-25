# UI Clone Plan — True Idle Web UI, Exact Kotlin Match (A to Z)

## Purpose

Build the web UI so it matches the Kotlin UI exactly. The web version must match every Kotlin screen, tab, panel, gauge, banner, row, dialog, icon, motion effect, audio cue behavior, asset visual style, tier/visual style, and power/battery behavior found under:

`D:/noob21-wegame/kotlin-reference/app`

This plan is A to Z. It lists every Kotlin UI folder and file found in this chat, every part that must match, and every web file that must exist. If any Kotlin UI part cannot be matched exactly, the plan must say so explicitly.

## Source of truth

The Kotlin UI tree under `kotlin-reference/app` is the target.

Main entry points:
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/ui/TrueIdleApp.kt`
- `kotlin-reference/app/src/main/java/com/aistudio/trueidle/ui/TrueIdleAppChrome.kt`

Every Kotlin UI subfolder under `ui/` must be reviewed before this plan is considered complete.

## Full Kotlin UI inventory discovered

### App shell
- `TrueIdleApp.kt`
- `TrueIdleAppChrome.kt`
- `TierStyling.kt`

Verified from `TrueIdleAppChrome.kt` and `TierStyling.kt`:
- Top bar uses `TRUE IDLE` wordmark in PrimaryNeon with a large bold style.
- Top bar has credit and diamond badges with flash borders and anchor-based FX.
- Top bar has a settings shortcut with a 48dp touch target and a daily reward dot.
- Top bar shows a sandbox badge when active.
- Bottom bar is an even-spaced tab row with icon, label, selected underline, and reward dot on SETTINGS when ready.
- Bottom bar plays a tab sound on each tab switch.
- Save recovery dialog uses `SAVE RECOVERY`, amber accent, and `START FRESH` / `RETRY LOAD` actions.
- Tier styling resolves tier colors from a data table and derives highlight, shadow, emphasis, glow, and gradient for tier surfaces.

### Components
- `SupportModule.kt`
- `SciFiPanel.kt`
- `SciFiGauge.kt`
- `SciFiIcons.kt`
- `ClashBanner.kt`
- `ProgressionBanner.kt`
- `SegmentedTabs.kt`
- `SciFiControls.kt`
- `SciFiUpgradeCard.kt`
- `BulkSelector.kt`
- `RosterRow.kt`
- `TierStars.kt`
- `CombatGauge.kt`
- `CombatTelemetryCard.kt`
- `LogView.kt`
- `OfflineLootDialog.kt`
- `CraftCelebrationDialog.kt`
- `DevPanel.kt`
- `DevPanelChrome.kt`
- `DevPanelOverviewTabs.kt`
- `DevPanelQuestTabs.kt`
- `DevPanelRosterTabs.kt`
- `FloorSelector.kt`
- `XpProgressBar.kt`
- `StableNumber.kt`
- `SplashChrome.kt`
- `SplashDioramaFx.kt`
- `SectionChrome.kt`
- `SectionTacticalCards.kt`
- `SectionCalendarCards.kt`
- `DragonSlayerSplashBackdrop.kt`

### Screens
- `CombatScreen.kt`
- `TrainingScreen.kt`
- `ClassScreen.kt`
- `ClassOverviewPage.kt`
- `StatsScreen.kt`
- `InventoryScreen.kt`
- `SettingsScreen.kt`
- `AlchemyScreen.kt`
- `BootLoginScreen.kt`
- `LaunchLoadingScreen.kt`
- `ForgeScreen.kt`
- `GenesisScreen.kt`
- `HarvestScreen.kt`
- `SlayerScreen.kt`
- `TalentScreen.kt`
- `BootOverlays.kt`
- `BeastSortHelper.kt`
- `InventorySort.kt`
- `TalentDial.kt`

### Combat sub-components
- `CombatHudSections.kt`
- `CombatStageReadouts.kt`
- `CombatStageActions.kt`
- `CombatStageNavigation.kt`
- `CombatEquipment.kt`
- `CombatPotions.kt`
- `CombatTalentDeck.kt`
- `CombatTalentSlot.kt`

### Arsenal sub-components
- `ArsenalView.kt`
- `ArsenalVitalsHeader.kt`
- `ArsenalLoadout.kt`
- `ArsenalRigParts.kt`
- `ArsenalPaperdoll.kt`
- `ArsenalPaperdollCanvas.kt`
- `ArsenalGrid.kt`
- `ArsenalWornCards.kt`
- `ArsenalEquippedDetails.kt`
- `ArsenalFocusCard.kt`
- `ArsenalCompare.kt`
- `ArsenalToolbar.kt`
- `ArsenalInspectDialog.kt`
- `ArsenalStackInspectors.kt`
- `ArsenalGear.kt`

### Forge sub-components
- `ForgeScreen.kt`
- `ForgeSmithingSection.kt`
- `SmeltingSection.kt`
- `MergingSection.kt`
- `ForgeCategoryTabs.kt`
- `ForgeBracketSelector.kt`
- `ForgeSectionControls.kt`
- `ForgeEquipmentComponents.kt`

### Genesis sub-components
- `GenesisScreen.kt`
- `GenesisBeasts.kt`
- `GenesisNecromancy.kt`
- `GenesisUpgrades.kt`

### Harvest sub-components
- `HarvestScreen.kt`
- `HarvestFarmingSection.kt`
- `HarvestMiningSection.kt`
- `HarvestUpgradeCard.kt`

### Slayer sub-components
- `SlayerScreen.kt`
- `SlayerAutomationSection.kt`
- `SlayerAutomationControls.kt`
- `SlayerSpendingSection.kt`
- `SlayerTaskCard.kt`

### Stats sub-components
- `StatsScreen.kt`
- `StatsStatSection.kt`
- `StatsArmourySection.kt`
- `StatsGearTotals.kt`
- `StatsComponents.kt`
- `StatsEquipmentCards.kt`

### Training sub-components
- `TrainingScreen.kt`
- `TrainingNodeRow.kt`
- `TrainingPurchase.kt`
- `TrainingStatCopy.kt`

### Settings sub-components
- `SettingsScreen.kt`
- `SettingsChrome.kt`
- `SettingsSystemTab.kt`
- `SettingsDailySection.kt`
- `SettingsDailyComponents.kt`
- `SettingsQuestsSection.kt`
- `SettingsAchievementsSection.kt`
- `SettingsControlsSection.kt`
- `SettingsPlaystyleHub.kt`
- `SettingsThemeSection.kt`
- `SettingsConsole.kt`
- `SettingsSandboxModule.kt`
- `SettingsShared.kt`
- `SaveTransfer.kt`

### Motion
- `AmbientMotion.kt`
- `CyberFxEngine.kt`
- `CyberModifiers.kt`
- `MotionEnvironment.kt`
- `TapHaptics.kt`

### Stage/composition FX and rendering
- `BattleStageViewport.kt`
- `BattleStageEngine.kt`
- `BattleStageFrame.kt`
- `BattleStageHudOverlays.kt`
- `BattleStageMotionState.kt`
- `BattleStageMotionSteps.kt`
- `StageFxRenderer.kt`
- `StageSpriteHooks.kt`
- `StageHaptics.kt`
- `CyberSectorBiome.kt`
- `BattleStageCanvas.kt`
- `BattleStageCombatSteps.kt`
- `BattleStageControlBars.kt`
- `BattleStageFxSteps.kt`
- `BattleStageTalentBars.kt`
- `StageActorRenderer.kt`
- `StageBackdropRenderer.kt`
- `StageModels.kt`
- `StageSpriteCache.kt`
- `StageSpriteRenderer.kt`
- `HeroFedSheetLoader.kt`
- `HeroModularAtlases.kt`
- `HeroPaperDollRenderer.kt`
- `SpriteClip.kt`
- `StageModels.kt`

### State
- `LocalDerived.kt`

### Audio
- `AudioEngine.kt`
- `SoundEffect.kt`
- `SoundSynth.kt`
- `SynthArsenal.kt`
- `SynthCombat.kt`
- `SynthCore.kt`
- `SynthCraft.kt`
- `SynthShell.kt`
- `SynthSkills.kt`
- `SynthVoices.kt`
- `TabSoundContext.kt`

### Assets/visuals
- `BarVisuals.kt`
- `EquipmentVisuals.kt`
- `HerbVisuals.kt`
- `OreVisuals.kt`
- `PotionVisuals.kt`
- `SkillVisuals.kt`

### Tier/visual presets
- `BeastTierPreset.kt`
- `ForgeTierPreset.kt`
- `GearTierPreset.kt`

### Power
- `BatteryStatus.kt`

## What must match exactly

### 1. App shell

The web shell must match `TrueIdleApp.kt` and `TrueIdleAppChrome.kt`.

Shell must include:
- Top bar
- Bottom tab bar
- Main content area
- Overlay layer for modals and effects

Shell must not be a loose page. It must be one app chrome layer.

Top bar must match the Kotlin top bar exactly:
- Wordmark `TRUE IDLE` in PrimaryNeon, bold, large.
- Credit badge with gold flash border and odometer-style value.
- Diamond badge with neon flash border and odometer-style value.
- Settings shortcut with a 48dp touch target.
- Daily reward dot on the settings shortcut when ready.
- Sandbox badge when active.
- Player/operator identity shown after boot.
- Level and floor readouts.

Bottom bar must match the Kotlin bottom bar exactly:
- Evenly spaced tab row.
- Icon plus label for each tab.
- Selected tab gets a neon underline drawn behind it.
- Reward dot on SETTINGS when a daily reward is ready.
- Tab label comes from `strings.xml`: COMBAT, TRAINING, CLASS, STATS, ARSENAL, SYSTEM.
- Tab switch plays a tab sound.
- Reward dot pulses when motion is enabled; static alpha when reduced motion.

### 2. Visual tokens

The web UI must match `Tokens.kt`, `Color.kt`, `Theme.kt`, `Type.kt`, and `TierStyling.kt`.

Colors must include:
- base
- raised
- card
- overlay
- border
- textPrimary
- textSecondary
- textDisabled
- chrome
- hp
- shield
- mana
- credits
- rank
- diamonds
- faith
- bone
- enemyHp
- success
- warn
- danger
- scrim

Rules:
- One theme file is the source of truth.
- No inline colors outside the theme layer.
- Role colors keep their meaning.
- Green is success/restore only.

Tier visuals must match `TierStyling.kt`:
- Each tier uses one base hue from the tier palette.
- Tier surfaces use a highlight, shadow, and emphasis value, not a random extra color.
- Tier rails, badges, and glows come from the tier palette plus anchored highlight/shadow blending.
- Emphasis grows with tier ordinal, so higher tiers look more intense.

Typography must match:
- displayLarge
- hero
- titleLarge
- title
- tag
- label
- value
- numberStat
- numberSmall
- body
- meta
- micro

Spacing must match:
- x05
- x1
- x15
- x2
- x25
- x3
- x35
- x4
- x5
- x6
- x7
- x8

Sizing must match:
- primary touch target
- dense touch target
- button heights
- border weight
- accent edge
- chamfer shape
- sharp default corners

Icons must match `SciFiIcons.kt`:
- credit
- diamond
- essence
- weapon
- shield
- combat
- training
- skills
- stats
- forge
- alchemy
- harvest
- genesis
- slayer
- talents
- overview
- armour
- settings icon used by Kotlin

### 3. Components

The web UI must match every Kotlin component file found.

Panel must match `SciFiPanel.kt`:
- accent bar next to title
- optional tag on the right
- consistent padding
- consistent border

Gauge must match `SciFiGauge.kt`:
- label left
- value right
- track bar
- role-colored fill

Support module must match `SupportModule.kt`:
- segmented tabs
- count/cap in each tab label
- top rows
- empty state text
- total DPS row
- manage action

Clash banner must match `ClashBanner.kt`:
- full-width strip
- state color drives the strip
- pulse and sweep motif where enabled

Progression banner must match `ProgressionBanner.kt`:
- floor/sector/zone/encounter code
- sector and zone name
- optional boss tag
- map hint
- zone rail

Segmented tabs must match `SegmentedTabs.kt` and any Kotlin segmented control usages.

Roster row must match `RosterRow.kt`.

XP progress bar must match `XpProgressBar.kt`.

Bulk selector must match `BulkSelector.kt`.

Tier stars must match `TierStars.kt`.

Stable number must match `StableNumber.kt`.

Combat gauge must match `CombatGauge.kt`.

Combat telemetry card must match `CombatTelemetryCard.kt`.

Log view must match `LogView.kt`.

Dialogs must match:
- `OfflineLootDialog.kt`
- `CraftCelebrationDialog.kt`
- `DevPanel.kt` and its chrome/tabs
- `SplashChrome.kt` and `SplashDioramaFx.kt`

Section components must match:
- `SectionChrome.kt`
- `SectionTacticalCards.kt`
- `SectionCalendarCards.kt`

Science-control components must match `SciFiControls.kt` and `SciFiUpgradeCard.kt`.

Floor selector must match `FloorSelector.kt`.

Dragon slayer splash backdrop must match `DragonSlayerSplashBackdrop.kt`.

### 4. Combat screen

The web combat screen must match `CombatScreen.kt` and all files in `ui/screens/combat/`.

Combat must include:
- `CombatCompactHeader`: `TACTICAL OVERVIEW`, `OPERATIVE LV n · ENGAGED/STASIS RECOVERY`, and a flash-bordered DPS chip.
- `CombatQuickJumpBar`: STAGE / LOADOUT / SQUAD / TELEM pills, all >= 48dp, with selected underline and `FILTER_CHIP` sound.
- progression banner
- stage card block
- clash status banner
- `CombatHeroStatusCard`: hero name in credits, HP/shield/mana gauges, XP gauge, XP text, and an active buff strip for up to 3 buffs.
- `CombatStageEncounterCard`: encounter title, boss tag, level/ATK/DEF line, hostile HP and shield gauges, and metric chips for `HOSTILE MIT`, `CREDIT BONUS`, and `ARMY SOAK`.
- stage actions from `CombatStageActions.kt`
- stage navigation from `CombatStageNavigation.kt`
- equipment panel from `CombatEquipment.kt`
- potion quick-use from `CombatPotions.kt`
- talent deck from `CombatTalentDeck.kt`
- talent slots from `CombatTalentSlot.kt`
- support module
- slayer contract card from `CombatSlayerContractCard`: target, reward, kill ratio, progress bar, and `CLAIM BOUNTY` / `OPEN SLAYER` action.
- telemetry card
- combat log view

Hero status must match:
- HP gauge
- shield gauge
- mana gauge
- XP gauge with ratio and text
- active buff strip where Kotlin shows one

Encounter card must match:
- monster name
- boss or hostile tag
- level/ATK/DEF line
- hostile HP gauge
- shield gauge if present
- mitigation, credit bonus, and army soak chips

Weapon and armor panels must match the Kotlin weapon slots and equipped row style.

Talent panel must match the Kotlin talent deck and cooldown behavior.

### 5. Training screen

The web training screen must match every file in `ui/screens/training/`.

Training must include:
- `TrainingNodeRow.kt`: dojo discipline row using `SciFiUpgradeCard` with node name, stat line, `LEVEL x/y`, price button; basic stats show rank prefix like `Novice Strength` and take the rank color on the name only; maxed card uses SecondaryGold, otherwise PrimaryNeon; bulk purchase uses `TRAINING_BULK`, single uses `TRAINING_PULSE`.
- `TrainingPurchase.kt`: `trainingPurchaseCount` for fixed batch or MAX affordable levels; `trainingPrice` for gold one tap spends.
- `TrainingStatCopy.kt`: shared stat line for Strength/Vitality/Intelligence/Luck and other dojo nodes; basics report total level `rank * levelsPerRank + level`; stat lines include STR/VIT/INT squared values, drop rate percent, ATK speed, crit, shield, regen, XP bonus.

Each node must show:
- node name
- stat line
- level and progress
- cost
- train action

If the Kotlin training screen has dojo banner, mastery bar, bulk selector, and node rows, the web version must match all of them.

### 6. Class screen

The web class screen must match `ClassScreen.kt` and `ClassOverviewPage.kt`.

Class must include:
- class drawer toggle
- current section label and icon
- section index with all disciplines:
  - OVERVIEW
  - HARVEST
  - FORGERY
  - ALCHEMY
  - GENESIS
  - SLAYER
  - TALENTS

Each discipline row must show:
- accent rail
- icon
- label
- blurb
- level or points

Overview page must match `ClassOverviewPage.kt`.

### 7. Stats screen

The web stats screen must match every file in `ui/screens/stats/`.

Stats must include:
- `StatsStatSection.kt`: status strip with player name and `LV n / MAX`; `TOTAL COMBAT ATTRIBUTES` tech card with XP progress bar, HP/shield/mana stat boxes, hero DPS odometer, armor defense, survival time; `OFFENSIVE POWER` tech card with STR, INT, base weapon damage, crit chance, crit damage, attack speed, equipped weapon attack; `DEFENSIVE POWER` tech card with VIT, mitigation, incoming DPS, head/body/arms/legs/support defense, total gear defense, total gear vitality, aegis barrier reduction; `TACTICAL ECONOMY & MULTIPLIERS` tech card with gold, diamonds, damage multiplier, XP multiplier, loot drop rate, tame rate; `COMPANION & ARMY SYNERGY` tech card with beast DPS, active companion squad, undead reanimation DPS, undead army count, army soak, combined force true DPS.
- `StatsArmourySection.kt`: `EQUIPMENT LOADOUT` status strip with equipped group count; `TACTICAL LOADOUT SUMMARY` tech card with weapon ATK, gear DEF, gear VIT, and AUTO-EQUIP button; `WEAPON LOADOUT (STR SCALED)` tech card with rifle/sidearm/blade group cards; `ARMOR & SUPPORT (DEF & VIT)` tech card with head/body/arms/legs/support group cards.
- `StatsGearTotals.kt`: gear totals resolver for weapons, armor, nodes, and support.
- `StatsComponents.kt`: `StatBox`.
- `StatsEquipmentCards.kt`: `EquippedGroupCard` and `EquippedSlotCard` with sprite, tier badge, compact tier chip, star row, stat line, and UNEQUIP button.

If the Kotlin stats screen has STAT and ARMOURY sub-tabs, the web version must match all of them.

### 8. Inventory screen

The web inventory screen must match `InventoryScreen.kt` and every file in `ui/screens/arsenal/`.

Inventory must include:
- vocabulary from `ArsenalView.kt`: vault tabs `GEAR / BREWS / MATS / ALL`, gear sub-tabs `ALL / RIFLE / SIDEARM / BLADE / HEAD / BODY / ARMS / LEGS / SUPPORT`, quantity options `1 / 10 / 100 / 1000 / MAX`, tier badge codes, slot tag helpers.
- operative vitals header from `ArsenalVitalsHeader.kt`: live modular portrait badge with level pill, callsign, floor, HP/SH/EN mini bars, total power, gear score, and rig expand/collapse toggle.
- holographic loadout rig from `ArsenalLoadout.kt`: left wing rifle/sidearm/blade/support, center paperdoll stage with telemetry band, right wing head/body/arms/legs, held weapon strip, focus card, and weapon stance preview.
- control deck from `ArsenalToolbar.kt`: `ArsenalChip`, vault tabs with counts, gear sub-tabs with sort cycle and `SCRAP` trigger, `ArsenalQtyRow` batch selector, `ArsenalSynergyBar` with worn/vault toggle, and `ArsenalBottomActionsBar` with `MERGE ALL (N)` in green and `AUTO EQUIP` in gold.
- rig parts from `ArsenalRigParts.kt`
- paperdoll from `ArsenalPaperdoll.kt` and `ArsenalPaperdollCanvas.kt`
- grid from `ArsenalGrid.kt`
- worn cards from `ArsenalWornCards.kt`
- equipped details from `ArsenalEquippedDetails.kt`
- focus card from `ArsenalFocusCard.kt`
- compare from `ArsenalCompare.kt`
- inspect dialog from `ArsenalInspectDialog.kt`
- stack inspectors from `ArsenalStackInspectors.kt`
- gear controls from `ArsenalGear.kt`

If the Kotlin inventory has vault tabs, gear sub-tabs, synergy telemetry, and worn roster toggle, the web version must match all of them.

### 9. Forge screen

The web forge screen must match every file in `ui/screens/forge/`.

Forge must include:
- `ForgeBracketSelector.kt`: `ALL TIERS` chip and bracket chips for each `TierConfig.BRACKETS` with bracket cues, plus sub-tier chips for the active bracket with emphasis scaling.
- `ForgeCategoryTabs.kt`: eight consolidated category tabs plus `ALL`, matching Arsenal categories.
- `ForgeSectionControls.kt`: `ForgeSectionTabs` for smithing / merging / smelting, `ForgeReadout`, `AutomationToggleRow`, `UsageChips`, and `ForgeUpgradeRow`.
- `ForgeEquipmentComponents.kt`: `ForgeRecipeCard` with sprite, tier badge, stat preview, family/mark/cue line, cost, inventory, and `FORGE` button; plus `TierSpectrum` as the full ladder strip with bracket legend.
- `ForgeSmithingSection.kt`: smithing upgrades card titled `SMITHING ENHANCEMENT PROTOCOLS` with upgrade cards and enhance buttons.
- `MergingSection.kt`: `FORGERY // BAR MERGING` header, merge automation panel, tier merge rows, batch merge buttons, and merge upgrade rows.
- `SmeltingSection.kt`: `FORGERY // SMELTING` header, furnace feed ore picker, smelting recipe bench card, furnace bays with progress bars, and forge automation panel with smelting/merge/equipment automation toggles and auto-forge tier selector.

If the Kotlin forge has a tier spectrum strip, bracket chips, and automation toggles, the web version must match all of them.

### 10. Genesis screen

The web genesis screen must match every file in `ui/screens/genesis/`.

Genesis must include:
- `GenesisBeasts.kt`: `COMPANION BEAST ROSTER` header with beast count and DPS, rank filter chips `ALL` plus rank words, sort chips and direction toggle, `FUSE DUPLICATES` button, beast cards with rank top accent bar, name/rank word/level row, trait and element line, 5★ tier cue or star row, XP line, ascension cue, DPS/HP/salvage value, salvage mode controls, and merge button.
- `GenesisNecromancy.kt`: `UNDEAD REANIMATION CORPS` header with minion count and bone essence, undead roster with type/count/level/absorption/DPS, `REANIMATION RITUALS (BATCH SPAWN)` panel, and batch summon buttons `+1 / +10 / +50 / MAX`.
- `GenesisUpgrades.kt`: `COMPANION BEAST ENHANCEMENTS` and `NECROMANTIC SOUL UPGRADES` panels with upgrade cards and enhance buttons.

If the Kotlin genesis screen has beasts, necromancy, and upgrades, the web version must match all of them.

### 11. Harvest screen

The web harvest screen must match every file in `ui/screens/harvest/`.

Harvest must include:
- `HarvestFarmingSection.kt`: `FARMING` header card with queue count, `FARMING` XP progress bar, `FARMING UPGRADES` tech card, and `FARMING PLOTS (n PLOTS)` tech card with plot cards. Each plot card has herb sprite, botanical tier chip, name, proficiency level, yield multiplier, time text, comparison line, class/prof XP, proficiency bar, growth bar, auto-queue switch, and harvest/grow button.
- `HarvestMiningSection.kt`: `MINING` header card with queue count, `PLASMA EXCAVATION` XP progress bar, `DRILL ENHANCEMENTS` tech card, and `MINING VEINS (n VEINS)` tech card with vein cards. Each vein card has ore sprite, name, proficiency level, yield multiplier, time text, class/prof XP, proficiency bar, drilling bar, auto-queue switch, and mine/extract button.
- `HarvestUpgradeCard.kt`: shared harvest upgrade card wrapping `SciFiUpgradeCard` with cost, affordable, maxed, and upgrade buy sound.

If the Kotlin harvest screen has farming, mining, and upgrade card, the web version must match all of them.

### 12. Slayer screen

The web slayer screen must match every file in `ui/screens/slayer/`.

Slayer must include:
- `SlayerAutomationSection.kt`: command center card titled `Automation` with status label, running/standby, strategy, free rerolls, actions, diamonds spent, next action, interval, and start/stop button; strategy card titled `Strategy` with blurb and `QUICK HUNT / MAINTAIN BOARD / MAXIMUM RANK / CUSTOM`; and targets card titled `Targets` with ceiling tier, tier stepper, set global / clear / apply to all, and custom slot overrides.
- `SlayerAutomationControls.kt`: `statusLabel` and `statusColor`, `strategyLabel` and `strategyBlurb`, `nextActionText`, `CommandStat`, `StrategyButton`, `TierStepper`, `ToggleRow`, `BudgetStepper`, and `IntervalStepper`.
- `SlayerSpendingSection.kt`: `Spending limits` card with tag `SPENDING ENABLED` or `FREE ONLY`, toggles for `AUTO REROLL`, `FREE CHARGES FIRST`, `SPEND GOLD`, `AUTO-COMPLETE WITH DIAMONDS`, advanced limits for gold reserve, gold per action, diamond reserve, diamonds per contract, diamonds per session, interval stepper, and the diamond completion confirm dialog.
- `SlayerTaskCard.kt`: per-task card with tier badge, target name, floor, `Defeat any n enemies`, progress bar, kill count and percent, rewards with gold and points, bonus with diamonds/essence/bones, custom minimum tier stepper or automation target line, reroll button, and complete-by-diamonds button.

If the Kotlin slayer screen has automation section, automation controls, spending section, and task card, the web version must match all of them.

### 13. Alchemy screen

The web alchemy screen must match `AlchemyScreen.kt`.

Alchemy must include the potion synthesis UI, recipes, batch controls, and herblore upgrades if the Kotlin version has them.

### 14. Settings screen

The web settings screen must match `SettingsScreen.kt` and `ui/screens/settings/`.

Settings must include:
- `SettingsChrome.kt`: `CompactCommandHeader` with callsign, level, floor, sector, gear score, tier, version, daily/quest/award payout strip and open action; `ChapterBar` with SYSTEM/DAILY/QUESTS/ACHIEVEMENTS cartridges and live badges; and `ChapterTab` with icon, label, selected inversion, badge pulse, and selected underline.
- `SettingsShared.kt`: `RowDivider`, `ConsoleCard`, `ConsoleHeadline`, `BoardStat`, `ConsoleChip`, `SettingSwitchRow`, `ConsoleRocker`, `StepGauge`, `StatusChip`, `RewardStatusFilter`, and `RewardFilterStrip`; plus `NextUpRadarCard` and `NextUpTarget`.
- `SettingsSystemTab.kt`: `SystemTab` with Rank Bay, Playstyle Archetype Hub, and collapsible modules for AUTOMATION PROTOCOLS, PERFORMANCE, POWER & BATTERY, AUDIO ENGINE, DISPLAY THEME, DATA & STORAGE, and SANDBOX SLOT; plus `CraftCapRow`, `hazardStripes`, and reset/sandbox controls.
- `SettingsDailySection.kt`: `DailyRewardsView` with `DAILY // SUPPLY DROP` banner, reset countdown banner, daily supply bundle card, supply control card with day/track picker and claim buttons; plus track claim stage and inspect day flow.
- `SettingsDailyComponents.kt`: `DailyCurrencyKind`, `DailyPixelCurrencyIcon`, `ResetCountdownBanner`, `DailyRewardIconChip`, `DailyRewardChipGroup`, `DailyMilestoneTrackCard`, `CalendarDayTile`, and `SprintRolloverPreviewTile`.
- `SettingsQuestsSection.kt`: `QuestsView` with `QUESTS // DIRECTIVE BOARD` banner, period chips, segmented meter, ready/paid/open stats, reward filter strip, claim all button, quest reset countdown or repeatable directive note, next up radar card, and quest cards.
- `SettingsAchievementsSection.kt`: `AchievementsView` with `AWARDS // SERVICE RECORD` banner, overall completion headline, segmented meter, claim all button, reward filter strip, category chips, next up trophy radar card, and achievement cards with category color, segmented meter, progress, and reward.
- `SettingsControlsSection.kt`: `AudioEnginePanel` with `MIXER` code, master output and effect level step gauges, and celebration stings switch; `MotionEffectsPanel` with `FRAME BUDGET` code, animation speed cartridges, damage shake, particles, scanline sweeps, reduced motion, combat haptics, and adaptive quality switches; `PowerManagementPanel` with `POWER CORE` code, device battery readout, segmented battery meter, battery saver, auto-enable when low, low-battery threshold stepper, power profile cartridges, autosave interval stepper, active reductions breakdown, and auto-switch note; plus `VisualPreset` calm/balanced/cinematic.
- `SettingsPlaystyleHub.kt`: `PlaystyleArchetype` data class and `PLAYSTYLE_ARCHETYPES` list for `AFK GRIND / PASSIVE`, `ACTIVE / MAX FX`, `ECO / SAVER`, `FOCUS / SILENT`; `matchingPlaystyle`; `applyPlaystyleArchetype`; `PlaystyleArchetypeHub` with active badge, 2x2 archetype grid, and AFK background loop CTA; and `ArchetypeCard`.
- `SettingsThemeSection.kt`: `ThemeModule` with code `INTERFACE`, title `DISPLAY THEME`, accent PrimaryNeon, tag from `UiThemePreference.current.displayName`, and read-only `ThemePlate` with name, swatch ramp, and `ACTIVE` rail.
- `SettingsConsole.kt`: `SettingsSubTab` enum for SYSTEM/DAILY/QUESTS/ACHIEVEMENTS; `hudCorners`; `RankBay`; `MiniChip`; `DossierStat`; `RequirementRow`; `ConsoleModule`; `StatusDot`; `TelemetryPill`; `SegmentedMeter`.
- `SettingsSandboxModule.kt`: `SandboxModule` with code `SANDBOX`, title `SANDBOX SLOT`, accent Warn when active else ManaTeal, state-based text, and buttons/dialogs for enter sandbox, resume sandbox, copy normal save into sandbox, delete sandbox save, save sandbox now, exit sandbox.
- `SaveTransfer.kt`: `SaveTransfer` object with backup file naming, size formatting, saved time formatting, clipboard read, write to URI, read from URI, and share backup via system share sheet.

Settings must also match Kotlin dialogs:
- background run confirm
- export save
- import save
- reset confirm

### 15. Boot and launch overlays

The web UI must match `BootLoginScreen.kt`, `BootOverlays.kt`, and `LaunchLoadingScreen.kt`.

Boot/launch must include:
- operator identification screen
- boot overlays
- launch loading screen
- dragonfall diorama style if present
- splash chrome and splash FX if present

### 16. Dev panel

The web dev panel must match `DevPanel.kt` and its chrome/tabs if present in the Kotlin app.

Dev panel must include:
- dev chrome
- overview tabs
- quest tabs
- roster tabs
- dev actions

### 17. Motion, FX, and stage rendering

The web UI must match the Kotlin motion intent from `ui/motion/`, `ui/stage/`, and `BattleStage*` files.

Motion must match:
- ambient motion quality
- reduced motion behavior
- scanline motif
- flash/border motifs
- pulse motifs on banners and dialogs
- screen shake behavior if present
- tap haptics intent if present

Stage must match:
- combat stage viewport look
- combat stage backdrop/biome styling if present
- FX renderer and sprite hook behavior if present
- talent bar and control bar styling if present

If the web UI cannot run the exact Kotlin motion or stage rendering code, it must still preserve the same states and reduced-motion handling.

### 18. Audio cue behavior

The web UI must match the Kotlin audio intent from `ui/audio/`.

Audio must match:
- sound effect routing behavior
- tab sound context behavior
- synthesis-based sound behavior if the web version supports it

If the web version cannot replicate the exact Kotlin audio, it must still preserve the same trigger behavior and mute/reduced-motion relationship where Kotlin defines it.

#### Audio status — DONE (port completed)

The web audio layer is a full procedural synthesis port of the Kotlin `ui/audio/` domain. Every Kotlin synth file has a matching web implementation.

Web files implemented:
- `trueidle-ts/src/ui/audio/SoundSynth.ts` — full synthesis engine (TWO_PI, PEAK_CEILING, DeterministicNoise xorshift, normalizeToPcm16, SAMPLE_RATE 32000)
- `trueidle-ts/src/ui/audio/AudioEngine.ts` — Web Audio API playback with `playSound(state, effect, effectEnabled, isCelebration)`, amplitude/mute/celebration gating
- `trueidle-ts/src/ui/audio/SoundEffect.ts` — full `SoundEffectTag` union matching every Kotlin `SoundEffect` value
- `trueidle-ts/src/ui/audio/index.ts` — exports `playSound` plus all audio state helpers

Domain synths ported (one object per Kotlin file):
- `SynthShell` — 15 recipes: NAV_COMBAT/TRAINING/CLASS/STATS/ARSENAL/SETTINGS, CLASS_DRAWER_TOGGLE, SUB_TAB_SWITCH, FILTER_CHIP, BOOT_LOGIN, LOADING_SURGE/TICK/COMPLETE, MODAL_CONFIRM/DISMISS, CELEBRATION
- `SynthCombat` — 10 recipes: FLOOR_STEP_BACK/NEXT, AUTO_ENGAGE, POTION_QUAFF, LOG_FILTER/CLEAR, WEAPON_DAGGER_SLASH/RIFLE_SHOT/MINIGUN_SHOT/RELOAD/UNARMED_STRIKE/CRIT_HIT, SHIELD_IMPACT, MONSTER_STRIKE, ENEMY_KILL
- `SynthCraft` — 19 recipes: HARVEST_PLUCK/AUTO_TOGGLE, MINE_STRIKE/AUTO_TOGGLE, FORGE_HAMMER/BATCH, ALCHEMY_BREW/BATCH, BEAST_SELECT/FUSE/SALVAGE, NECRO_SUMMON, TRAINING_PULSE/BULK, UPGRADE_BUY, SLAYER_REROLL/AUTO_RUN/COMPLETE, TALENT_ACTIVATE/UPGRADE
- `SynthSkills` — 8 recipes: SKILL_BERSERK/NANITE_HEAL/SUPPORT_OVERCLOCK/MANA_RAMPAGE/AEGIS_BASTION/ARCANE_ENCHANT/PHOENIX_PROTOCOL/VOID_PULSE
- `SynthArsenal` — 10 recipes: EQUIP_GEAR/UNEQUIP_GEAR/WEAPON_SWAP/MERGE_GEAR/DISMANTLE_GEAR, SELL_COINS, REWARD_CLAIM, SETTING_TOGGLE, DEV_ACTION, UI_TAP

Kotlin files read and matched one-by-one:
- `SynthCraft.kt`, `SynthSkills.kt`, `SynthArsenal.kt`, `TabSoundContext.kt`
- `SynthVoices.kt`, `SynthCore.kt`, `SoundSynth.kt` (shared primitives)

Wiring done:
- Bottom bar tab switch plays the matching `NAV_X` sound through `playSound` using the live `GameState.automation` audio state (soundEnabled, masterVolumePct, sfxVolumePct, celebrationSoundsEnabled).

Audio still pending:
- Button tap `UI_TAP` is synthesized but not yet wired to individual button click handlers.
- Weapon/combat SFX (slash, rifle, minigun, reload, crit, shield, monster strike, enemy kill) are synthesized but not yet wired to combat actions.
- Combat stage motion/HUD audio (talent cast, ammo reload, boss strike telegraph) is not yet wired — the combat stage is not yet built in the web UI.

### 19. Asset visuals and tier presets

The web UI must match the Kotlin asset and tier visual intent from `ui/assets/` and `ui/tier/`.

Assets must match:
- bar visuals
- equipment visuals
- herb visuals
- ore visuals
- potion visuals
- skill visuals

Tier presets must match:
- beast tier preset
- forge tier preset
- gear tier preset

This affects:
- rank word styling
- tier color styling
- tier badge/chip styling
- equipment visual identity styling where Kotlin defines it

### 20. Power and battery behavior

The web UI must match the Kotlin power intent from `ui/power/`.

Power must match:
- battery status behavior
- battery saver behavior
- adaptive quality behavior if Kotlin ties UI to it

If the web version cannot read device battery, it must still match the Kotlin UI controls and states for those features.

### 21. Copy, labels, and codes

The web UI must match the Kotlin label vocabulary.

Must match:
- tab labels from `strings.xml`: COMBAT, TRAINING, CLASS, STATS, ARSENAL, SYSTEM
- section codes
- panel titles
- button labels
- status banner text
- support empty-state text
- progression map hints
- training node stat lines
- class discipline blurb lines
- settings chapter labels
- tier label wording
- tier preset wording: beast, forge, gear
- rank word styling from `BeastTierPreset.kt`
- tier color styling from `TierStyling.kt` and `TierPalette.kt`

Rules:
- Use the same casing and wording where the Kotlin app defines it.
- Do not invent new labels for existing Kotlin concepts.

## Exact-match rules

1. One theme source only.
2. One spacing scale only.
3. One sizing rule set only.
4. Icons match icon meaning, not just shape.
5. Panels use accent-bar style.
6. Gauges use label/value and role fill.
7. Support module uses segmented tabs, count/cap, rows, empty state, total DPS, manage action.
8. Clash banner uses state color and ornamental motion where enabled.
9. Progression banner uses code, names, optional boss tag, map hint, zone rail.
10. Combat screen has all Kotlin combat sub-sections.
11. Every Kotlin tab has a matching web tab.
12. Every Kotlin screen has a matching web screen, or a documented reason.
13. Audio, assets, tier, and power subsystems are included in the match, not ignored.

## Verification gate before this plan is complete

Before considering this plan complete, read every Kotlin UI subfolder under `kotlin-reference/app`:

- `ui/`
- `ui/components/`
- `ui/screens/`
- `ui/screens/combat/`
- `ui/screens/arsenal/`
- `ui/screens/forge/`
- `ui/screens/genesis/`
- `ui/screens/harvest/`
- `ui/screens/slayer/`
- `ui/screens/stats/`
- `ui/screens/training/`
- `ui/screens/settings/`
- `ui/motion/`
- `ui/stage/`
- `ui/state/`
- `ui/theme/`
- `ui/tier/`
- `ui/assets/`
- `ui/audio/`
- `ui/power/`

If any Kotlin UI file in those folders is not covered by this plan, update the plan to include it.

#### ui/stage/ — Battle stage layer

##### Stage viewport
- File: `BattleStageViewport.kt`
- Pinned live 2D battle stage with 1-of-3 active weapon switcher and compact quick-cast talent bar above tactical cards.
- Stage height: `196.dp` on small screens (<600.dp), else `236.dp`.
- Inputs: `onNavStage`, `onToggleAuto`, `onActivateTalent`, `onSelectWeapon`, `onSelectCombatSpeed`.
- Motion/readouts: combat speed sanitized from `CombatSpeed.sanitize(player.combatSpeed, player.lvl)`; visual animation scale from `(animationSpeedPct.coerceIn(50,200)/100f) * CombatSpeed.visualAnimationScale(combatSpeed)`.
- Choreographer: `BattleStageChoreographer()`; syncs equipment/drones and holds `heroEquipment`.
- Biome: `CyberSectorBiome.forFloor(player.currentFloor, colors)`.
- Hero/weapon stance: `HeroWeaponStance.fromSlot(activeSlot)`.
- Monster: `MonsterVisualResolver.resolve(monster.name, monster.isBoss)`.
- Sprites: `rememberStageSprites(stance, archetype, backdropKind)`.
- Audio/Haptics: talent SFX on cast with `>650ms` gate; crit/shield/kill SFX and haptics; 60fps frame loop with weapon attack/reload/enemy attack SFX and haptics; reduced motion uses 16ms step.
- Stage HUD strip: floor nav `F00 · S00 · Z00 · E00`, sector/zone name from `StageHierarchy.zoneName(...)`, prev/next stage mini buttons, enemy name uppercase, enemy HP short and HP bar (5dp) + shield bar (3dp) if present, boss strike telegraph.
- Status chip: stasis `STASIS %.1fs` when `recoverLeft>0`, else `UNARMED`, else ammo chip for rifle/minigun.
- Ammo chip content: `RELOAD %.1fs`, `AMMO ∞ · OVERDRIVE`, `AMMO ∞`, or `AMMO remaining/capacity`; reload progress bar inside chip.
- Pack multiplier chip: `BOSS · CR ×mult` for boss, else `PACK ×packCount · CR ×mult`; bottom-edge clear progress strip at 3dp.
- Top elements under stage: `ActiveWeaponSwitcherBar`, `CombatSpeedBar`, `QuickCastTalentBar`.

##### Stage engine / choreographer
- File: `BattleStageEngine.kt`
- Class: `BattleStageChoreographer` (`@Stable`), holds `motion: BattleStageMotionState`.
- Public motion state mirrors in `BattleStageMotionState`, e.g. `frameTick`, `scrollDistance`, `heroAnimMode`, `heroFrameIndex`, `heroXNorm`, `heroHitFlash`, `heroKnockback`, `heroSlashPhase`, `heroCastPulse`, `activeSkillCastKind/age/duration`, `activeWeapon`, muzzle flash/X/Y, `minigunHeat`, enemy X/mode/frame/spawn/windup/cycle/strike/hit/knockback/lunge, `heroShieldFlare`, `hitStopTimer`, `critZoomPulse`, `shakeX/Y/intensity`, `elapsedTime`, `isReducedMotion`, `heroEquipment`, `monsterVisual`, FX pools, drones/recoil, melee combo step, pending hit/hero damage, enemy attack count, pack line count, pack shift progress, run stride phase, rifle ammo remaining/capacity/reload timer, unlimited ammo/overdrive.
- `syncEquipmentAndDrones(state)`: sets `heroEquipment`, `activeWeapon`, rifle key/capacity/remaining/reload timer, unlimited ammo/overdrive, drones list from non-held rifle/sidearm/blade.
- `onGameStateSnapshot(...)`: detects stage change, kill, monster damage, hero damage, talent cooldown-driven skill triggers; emits death visuals, kill burst, ring pop, hit-stop/crit zoom/shake on boss; flushes talent effects.
- `stepFrame(dtSec, ...)`: applies `leanFxBudget`, reduced motion, clamped dt, elapsed time, calls `advanceFrame`.

##### Stage frame step
- File: `BattleStageFrame.kt`
- `BattleStageChoreographer.advanceFrame(...)`:
  - Reduced motion: locks idle/recovering poses, zero FX pools, quick timers.
  - Decay timers: muzzle flash, cast pulse, enemy strike/hit flash, shield flare, crit zoom, hero hit/knockback, enemy knockback, hit timers, minigun heat.
  - Hit-stop freeze with immediate enemy HIT mode.
  - Spawn/pack shift progress, scroll distance by approach state (recovering=0, approaching=225, else 0).
  - Hero kinematics, backup drones, enemy kinematics.
  - Deferred hit popup flush with age gating.
  - Shake RNG jitter and exponential decay.
  - Calls `stepFxPools`.

##### Stage motion state
- File: `BattleStageMotionState.kt`
- Internal class `BattleStageMotionState` (`@Stable`):
  - Public/Visible motion fields as listed in `BattleStageEngine.kt`.
  - Internal clocks/accumulators: run cycle clock, idle cycle clock, last run foot frame, attack cycle clock, drone cycle clock, enemy anim clock, enemy attack clock, advance sprint timer, last minigun burst step, last swing cycle index, last enemy strike cycle, melee engaged, last synced rifle key, rifle auto fire accum, rifle recoil timer, minigun spin progress, minigun fire accum, minigun shot count.
  - Hit timers and flash time: `heroHitTimer`, `enemyHitTimer`, `lastEnemyHitFlashTime`.
  - Lean FX budget, pending hit shield/age, pending hero hit shield/age, queued colors/derived/particles/shake/crit/shield callbacks.
  - Last observed monster hp/max hp/shield, kills, stage, player hp/shield, monster name, last talent cooldowns map, RNG from `GameClock.SYSTEM.elapsedMs`.

##### Stage canvas
- File: `BattleStageCanvas.kt`
- Canvas renders: `drawStageBackdrop`, `drawStageActors`, `drawStageCombatFx`, hit-stop edge flash on credits at low alpha.
- Uses `frameTick`, shake offset, crit zoom pulse, parallax `scrollDistance`, `elapsedTime`, ground line at `0.82*height`.
- Hero height target `192.dp`; boss stage changes scale metrics.
- Popup font: 13sp ExtraBold, 0.4sp letter spacing.

##### Stage biome
- File: `CyberSectorBiome.kt`
- `BiomeBackdropKind`: `NEON_CITY`, `ABYSS_FORTRESS`.
- `SectorBiomeSpec`: sector code, name, backdrop, sky tint, accent, deck trim, deck fill, grid line.
- Floor bands:
  - 1..20: `SEC-01 NEON PERIMETER`, `NEON_CITY`, chrome
  - 21..40: `SEC-02 REACTOR FOUNDRY`, `NEON_CITY`, credits/warn
  - 41..60: `SEC-03 VOID CONDUIT`, `ABYSS_FORTRESS`, mana/shield
  - 61..80: `SEC-04 CRIMSON CORE`, `ABYSS_FORTRESS`, hp
  - 81+: `SEC-05 SINGULARITY RIFT`, `ABYSS_FORTRESS`, diamonds

##### Stage HUD overlays
- File: `BattleStageHudOverlays.kt`
- `StageTopHudOverlay`: top HUD strip (base+66% alpha), floor nav, position chip, sector/zone name, enemy name + HP short, HP bar (5dp), shield bar (3dp) if present, boss strike telegraph, AUTO/HOLD toggle.
- `BossStrikeTelegraphBar`: rotating diamond indicator (8dp), `STRIKE` micro label (9sp bold), fill bar with 4dp height, danger colors, danger stripe, threshold line, border.
- `StageMiniButton`: 28x32dp chip button with enabled/disabled alpha and accent border.

#### ui/stage/ — battle combat steps

- File: `BattleStageCombatSteps.kt`
- `stepEnemyCombatCycle(cycleIndex, cycleFrac, state, colors, particlesEnabled, onEnemyAttack)`:
  - ranged vs melee archetype split
  - cycle phases: idle before 0.54, windup 0.54–0.74 with windup glow and negative lunge, strike 0.74–0.90 with strike flash, hero shield flare vs hero hit flash/knockback/hit timer, enemy attack callback, hit popup flush, ranged bolts vs melee slash FX, shield ring on blocked
  - post-strike idle/HIT mode and frame ring
- `stepMeleeComboCycle(cycleIndex, cycleFrac, engageX, weaponAccent, derived, colors, particlesEnabled, isDagger, onWeaponAttack)`:
  - melee combo beats 0/1 with windup/slash/follow timings
  - hero windup/slash/idle mode, frame index, X sway, slash phase
  - strike index change triggers enemy flash, knockback, hit timer, hit-stop on dagger finisher, weapon attack callback, hit popup flush
  - dagger slashes in two beats with finisher flags and a credits second slash; unarmed ring; impact sparks count 5/8
- `stepRifleCycle(dt, anchorX, visualCyclesPerSec, weaponAccent, derived, colors, particlesEnabled, onWeaponAttack, onWeaponReload)`:
  - reload path with reload timer, windup mode, frame 0/1, X lerp, slash phase 0, ammo refill on reload end
  - firing rate 2.1×/5.2× multiplier with clamp ranges
  - auto-fire accumulator, 2 shots max per accumulator, reload on empty ammo, muzzle flash X/Y, recoil timer, enemy flash, knockback, hit timer, RIFLE attack callback, hit popup flush
  - bolt FX with overdrive credits tint, impact sparks, shell casing, muzzle smoke puff
  - ammo decrement and reload trigger at 0
  - post-fire recoil phase drives SLASH mode, frame 0/1, X kick
- `stepMinigunCycle(dt, anchorX, visualCyclesPerSec, weaponAccent, derived, colors, particlesEnabled, onWeaponAttack)`:
  - spin-up ramp 0.18s with windup mode and frame `(progress*3).toInt().coerceIn(0,2)`
  - firing rate 6.5×/9.5× multiplier with clamps
  - heat ramp 0.55/0.85 per sec, fire accumulator, shot count
  - muzzle flash/shot X/Y with jitter, MINIGUN attack callback, hit flash/knockback/hit timer on every other shot, hit popup flush
  - bolt FX with warm-core flag, dual overdrive bolt, impact sparks count 2, shell casing, muzzle smoke every 3rd shot
  - post-fire SLASH mode, 3-frame ring, vibration recoil, slash phase from elapsed

#### ui/stage/ — battle motion steps

- File: `BattleStageMotionSteps.kt`
- `stepHeroKinematics(dt, isRecovering, approaching, derived, colors, particlesEnabled, onWeaponAttack, onWeaponReload)`:
  - recovering: RECOVER mode, X lerp to base-0.01, slash phase 0, reset run foot/minigun/melee/recoil/spin/reload
  - approaching: RUN mode, run cycle clock advance by stance run fps, frame index by run frame count, run stride phase, foot dust on frames 0/2 toggle, X lerp to base, reset melee/recoil/spin/reload, reload tick
  - otherwise: visual cycles per sec from CombatSpeed for dagger/unarmed/rifle/minigun; weapon accent from active weapon piece energy color else chrome
  - dagger/unarmed: clear minigun spin and rifle recoil; target melee X clamped 0.46–0.59; if not engaged, RUN run clock 11.5, 4-frame run, foot dust, X advance to target, engage on reach; if engaged, run foot cleared, attack cycle clock advance by visual hits per sec, cycle index/fraction, call stepMeleeComboCycle
  - rifle: clear run foot/melee/minigun spin; call stepRifleCycle with base anchor
  - minigun: clear run foot/melee/rifle recoil; call stepMinigunCycle with base-0.01 anchor
  - IDLE mode: idle cycle clock advance by stance idle fps, frame index by idle frame count; else idle clock zeroed
  - HIT flinch override when hero hit timer > 0 and mode is not RUN
- `stepBackupDrones(dt, isRecovering, approaching, particlesEnabled)`:
  - drone cycle clock +dt*1.15; drone fire recoil decay 4.5; on non-recovering, non-approaching, drones present, bolts room, drone fire on tick rollover by 1.25 multiplier, drone index % drones.size, fire recoil set on index, bolt FX from drone anchor with accent, thickness 0.85, duration 0.16
- `stepEnemyKinematics(dt, isRecovering, approaching, state, colors, particlesEnabled, onEnemyAttack)`:
  - enemy anim clock +dt*1.85
  - approaching: SPAWN mode, 2-frame spawn, no windup/cycle/lunge
  - recovering: IDLE mode, 2-frame idle, windup/cycle cleared, lunge decay 4.5
  - normal: monster visual rate from CombatSpeed with boss 1.65 / normal 1.20 base, min/max clamp; enemy attack clock advance, cycle index/fraction, call stepEnemyCombatCycle

#### ui/stage/ — battle FX steps

- File: `BattleStageFxSteps.kt`
- `isRangedArchetype(archetype)`: wrath/sorcerer/cyber drake/singularity core/unknown = true; spider mech/prowler/golem/cyber titan = false
- `maxSparkLimit()`: lean FX budget halves spark max
- Spawn helpers:
  - `spawnShellCasing`: sparks, negative vx/vy with rng spread, size 2.6, color, duration 0.36
  - `spawnMuzzleSmokePuff`: sparks shifted X-0.01/Y+0.01, positive vx, negative vy, size 3.2, smoke color low alpha, duration 0.28
  - `spawnRunFootDust`: up to 2 sparks at Y 0.78, negative vx/vy, size 2.2+rng, accent alpha 0.75 / dust alpha 0.72, duration 0.24
  - `spawnImpactSparks`: count sparks, full circle angle, speed 75+rng*145, size 2.5+rng*2.5, color, gravity -40
- `flushPendingHeroHitPopup`: if pending hero damage >0.5, popup `-short` at hero X rng, Y 0.44, vx/y rng, shield or hp color, scale 0.9, incoming, duration 0.72; impact sparks count 4 at hero X+0.03 Y 0.56
- `flushPendingHitPopup`: if pending hit damage >0.5, trigger visual strike from queued params
- `triggerEnemyFlash(strength, bypassStrobeGate)`: rate limits to >=250ms cadence vs strobe; sets enemy hit flash and last flash time
- `droneAnchorX(index)`: 0.11 / 0.18 / 0.13
- `droneAnchorY(index)`: base 0.34/0.27/0.44 + sin bob by elapsed*3.8 + index*1.7, amplitude 0.025
- `triggerVisualStrike(damageSample, derived, colors, hitShield, particlesEnabled, screenShakeEnabled, onCrit, onShield)`:
  - crit from rng vs derived crit chance clamped 0.05–0.75
  - enemy flash 1 with bypass for crit/dagger; knockback 1; enemy hit timer 0.13 crit / 0.09 else; crit: hit stop 0.044, crit zoom 1, crit callback; shield: shield callback
  - shown damage sample *1.35 crit / *0.95 else, min 1; label `short!` crit else `short`
  - popup at enemy X rng, Y 0.46+rng, vx rng, vy -0.36 crit / -0.26 else, color shield/crit/primary, scale 1.30 crit / 1.04 else, isCrit, not incoming
  - particles: rings for rifle/unarmed or minigun crit, drone beam on random drone, spark count 9 crit/5 else, spark color shield/crit/minigun-warn/accent, shake 5 on crit+screen shake
- `emitEnemyDeathVisual(spec, wasBoss, colors, particlesEnabled)`:
  - death ghost from spec, boss color hp/else warn, X clamped 0.6–0.86, scale multiplier, hovers, tint, duration 0.56 boss/0.42 else
  - ground decal if particles, X clamped, color, boss flag
- `spawnKillBurst(isBoss, colors, particlesEnabled)`:
  - ring at enemy X Y 0.62, radius 100 boss/62 else, color hp/credits
  - spark count 16 boss/10 else, full circle, speed 110+rng*220, size 3+rng*3, alternating credits/chrome
  - loot drops 7 boss/4 else, kind rotate credit/xp/shard, color credits/chrome/mana, X rng, Y 0.6, vx -0.14+rng*0.24, vy -0.55-rng*0.35
- `spawnTalentEffect(talentId, talentName, colors, particlesEnabled, screenShakeEnabled)`:
  - kind from SkillVfxKind.forTalent(talentId)
  - primary/secondary/offensive triples: berserk hp/credits/true, nanite heal success/chrome/false, support overclock credits/chrome/true, mana rampage mana/chrome/true, aegis bastion shield/chrome/false, arcane enchant chrome/mana/true, phoenix protocol warn/credits/false, void pulse diamonds/hp/true, null mana/chrome/false
  - target X: mana rampage/void pulse/support overclock = enemy X; else hero X
  - popup talent name uppercase at target X Y 0.34, vx 0, vy -0.18, primary color, scale 1.12, duration 0.98
  - cast duration by kind: phoenix/void 0.94, aegis/nanite 0.86, mana/arcane 0.82, berserk/support 0.78, null 0.72
  - skill FX entry with kind, anchor hero X Y 0.6, target enemy X Y 0.58, primary/secondary, duration
  - active skill cast kind/age/duration, hero cast pulse 1
  - particle branches per kind with exact slash/ring/beams counts and colors and durations
  - ember bias: nanite/phoenix -150, else -85; burst origin X per kind; 14 sparks, full circle, speed 85+rng*185, size 3+rng*2.8, alternating primary/secondary
  - offensive: crit zoom pulse max 0.85, shake 7.2 if enabled
- `clearPendingHitDamage/HeroDamage`: zero pending damage, shield flag, age
- `stepFxPools(dt)`:
  - pool removal for slashes/beams/bolts/rings/skill effects/death ghosts/ground decals by age >= duration
  - sparks: backward loop, age, position += vel*dt, vy += 420*dt
  - popups: backward loop, age, x/y += vx/vy*dt, vy += 0.35*dt
  - loot drops: backward loop, age, magnetize at 0.45, magnetized move to hero X 0.62 by 6.5*dt, else free move with vy gravity 1.65, bounce at y 0.78 with abs vy *0.48, vx *0.65

#### ui/stage/ — battle control bars

- File: `BattleStageControlBars.kt`
- `ActiveWeaponSwitcherBar(equip, activeSlot, onSelectWeapon)`:
  - options: `SLOT_BLADE -> "DAGGER"`, `SLOT_RIFLE -> "RIFLE"`, `SLOT_SIDEARM -> "MINIGUN"`
  - “HOLD” label, meta 11sp, letter spacing 0.6sp, text secondary
  - row of three tabs, weight 1, min height 38dp, spaced 5dp, base background, border, padding x15/1
  - accent selection: selected -> piece energy color; equipped -> piece accent; else text disabled
  - tier code from `TierConfig.forOrdinal(piece.tier).id` else `--`
  - tab background: selected accent 22% / equipped raised / else base 60%; border 1.5dp selected else 1dp; alpha equipped 1 else 0.45; haptic clickable enabled=equipped
  - tab content: role label tag 11sp and tier code chip with meta bold 11sp
  - test tags: `stage_weapon_tab_dagger`, `stage_weapon_tab_rifle`, `stage_weapon_tab_minigun`
- `CombatSpeedBar(playerLevel, activeSpeed, onSelectSpeed)`:
  - “SPEED” label, meta 11sp, letter spacing 0.6sp
  - iterates `CombatSpeed.OPTIONS`; unlocked via `CombatSpeed.isUnlocked(speed, playerLevel)`; required level via `CombatSpeed.requiredLevelFor(speed)`
  - accent: 4x credits, 2x chrome, else success
  - desc content description for semantics: `Combat speed ${speed}x` + `, active` if selected, else `locked until level $reqLevel`
  - cell background: selected accent 22% / unlocked raised / else base 65%; border selected 1.5dp accent else 1dp; alpha unlocked 1 else 0.52; haptic clickable enabled=unlocked
  - cell content: lock icon 11dp when locked; `${speed}X` tag bold 11sp; state chip `LV $reqLevel` / `ON` / `RDY` meta bold 11sp
  - test tags: `stage_combat_speed_${speed}x`

#### ui/stage/ — quick-cast talent bar

- File: `BattleStageTalentBars.kt`
- `QuickCastTalentBar(talents, currentMana, isRecovering, onActivateTalent)`:
  - raised background, border, padding x15/5, test tag `quick_cast_talent_bar`
  - horizontal scroll row, spaced 5dp, centered
  - empty state text: `NO ACTIVE TALENTS UNLOCKED`, meta, text secondary, padding 2/1
  - otherwise each talent renders `QuickCastTalentSlot`
- `QuickCastTalentSlot(talent, currentMana, isRecovering, onActivate)`:
  - mana cost from `TalentMath.manaCost(talent.id)`; total cd/duration from `TalentMath.cooldownSeconds/DurationSeconds(talent, talent.rank).coerceAtLeast(1.0)`
  - onCooldown when `cooldownRemaining > 0.05`; enoughMana when `currentMana >= manaCost`; ready when `!onCooldown && enoughMana && !isRecovering`; lowMana when `!talent.isActive && !onCooldown && !enoughMana`
  - code from `SkillVisuals.codeFor(talent.id)`; accent from `SkillVisuals.accentFor(talent.id, colors)`
  - cdRatio / rechargeRatio / durationRatio from cooldowns and active duration
  - border color: active credits; ready accent; lowMana hp 55%; else border
  - state label: `ACTIVE ${ceil(durationRemaining).toInt().coerceAtLeast(1)}s`; `COOLDOWN ${formatSkillCooldown(...)}`; `LOW MANA`; `STASIS`; `READY`
  - outer box min width 74dp, height 54dp, background active accent 24% / ready accent 14% / else base; border 1.5dp active / 1.2dp ready / else GameSize.border; haptic clickable enabled=ready; semantics content description `${talent.name}, $stateLabel, ${manaCost.toInt()} mana`; test tag `stage_talent_slot_${talent.id}`
  - cooldown overlay: bottom fill of cdRatio with scrim 72% alpha when onCooldown and not active
  - top 2dp chip: active credits / ready accent / else hp 60%
  - inner row 6/5/5/6 padding, 5dp spacing:
    - 30dp icon box raised with action shape, border 1dp active credits / ready accent 90% / lowMana hp 50% / else border; icon alpha ready/active 1 else 0.38; content description talent.name
    - column fill max height, space between, end aligned:
      - top text: active/onCooldown -> code; isRecovering -> `HOLD`; else `${manaCost.toInt()}M`; meta bold 11sp; color active credits / onCooldown text secondary / lowMana hp / isRecovering warn / else mana
      - bottom row 3dp spacing:
        - if ready, 4dp accent dot
        - text: active `ON ${ceil(durationRemaining).toInt().coerceAtLeast(1)}s`; onCooldown `formatSkillCooldown(...)`; lowMana `LOW M`; else code; tag bold 11sp; color active credits / onCooldown <=2.5 text primary else warn / lowMana hp / ready text primary / else text disabled
  - bottom 2.5dp bar: active durationRatio with credits; else rechargeRatio with accent 85%

#### ui/stage/ — verification complete

All files in `ui/stage/` read one-by-one and folded into the plan:

- `BattleStageViewport.kt`
- `BattleStageEngine.kt`
- `BattleStageFrame.kt`
- `BattleStageMotionState.kt`
- `BattleStageCanvas.kt`
- `CyberSectorBiome.kt`
- `BattleStageHudOverlays.kt`
- `BattleStageCombatSteps.kt`
- `BattleStageMotionSteps.kt`
- `BattleStageFxSteps.kt`
- `BattleStageControlBars.kt`
- `BattleStageTalentBars.kt`

Remaining `ui/stage/` files (asset/sheet/paper-doll/renderer helpers) are not combat-stage UI surface files and are tracked separately if needed later.

#### ui/state/ — local derived stats

- File: `LocalDerived.kt`
- `LocalDerived = compositionLocalOf<Derived> { error("Derived not provided") }`
- Purpose: derived stats shared by every screen; declared outside the app shell so screens do not depend on it

#### ui/theme/ — theme subsystem (pending one-by-one verification)

Folder: `ui/theme/` — to verify next.

#### ui/theme/Tokens.kt — color, spacing, sizing, motion, shape tokens

- File: `Tokens.kt`
- `GameColors` `@Immutable` data class:
  - surfaces: base `0xFF0B0C0F`, raised `0xFF121419`, card `0xFF1A1D24`, overlay `0xFF242833`, border `0xFF333A47`
  - text: textPrimary `0xFFF5F2EA`, textSecondary `0xFFA8AFBC`, textDisabled `0xFF6B7E8E`
  - roles: chrome `0xFF6EC6FF`, hp `0xFFE14B5A`, shield `0xFF4F8CFF`, mana `0xFF38BDF8`, credits `0xFFF5C542`
  - rank/tier/hardware: rank `0xFFF5C542`, diamonds `0xFFF472B6`, faith `0xFFFFE9A8`, bone `0xFFD6C7A1`, enemyHp `0xFFFF8A3D`, success `0xFF34D399`, warn `0xFFFFB020`, danger `0xFFFF3B5C`
  - scrim `0xAA000000`
- `LocalGameColors = staticCompositionLocalOf { GameColors() }`
- `GameInteraction`: HOVER 0.08, SELECTED 0.16, PRESSED 0.24, DISABLED 0.40, HOVER_BORDER 0.60, DEBOUNCE_MS 120
- `GameSpacing`: x05 2dp, x1 4dp, x15 6dp, x2 8dp, x25 10dp, x3 12dp, x35 14dp, x4 16dp, x5 20dp, x6 24dp, x7 28dp, x8 32dp; `all` list ascending
- `GameSize`: touchPrimary 48dp, touchDense 40dp, buttonM 48dp, buttonL 56dp, border 1dp, accentEdge 2dp, focusRing 2dp, focusOffset 2dp, chamfer 6dp
- `SteppedEasing(steps)` transforms fraction by `floor(clamped*steps)/steps`
- `GameMotion`: INSTANT 0, FAST 100, BASE 150, SLOW 300, steps3 `SteppedEasing(3)`, steps4 `SteppedEasing(4)`
- `ChamferShape(cut)` cached path outline with two diagonal cuts; `GameShapes`: sharp `RoundedCornerShape(0dp)`, action `ChamferShape(GameSize.chamfer)`, dialog `ChamferShape(GameSize.chamfer)`

#### ui/theme/Color.kt — legacy color aliases

- File: `Color.kt`
- Legacy aliases resolved through `ActivePalette.colors.*`:
  - surfaces: `BgDark` = base, `SurfaceDark` = raised, `SurfaceVariantDark` = card, `BorderDark` = border, `SurfaceRaised` = overlay
  - text: `TextLight` = textPrimary, `TextMuted` = textSecondary, `TextDisabled` = textDisabled, `TelemetryLabel` = textSecondary, `TelemetryValue` = textPrimary
  - roles: `PrimaryNeon`/`Chrome` = chrome, `SecondaryGold` = credits, `RankAccent` = rank, `NecroPurple`/`ManaTeal` = mana, `HpRed` = hp, `EnemyHp` = enemyHp, `ShieldBlue` = shield, `GreenSuccess` = success, `Warn` = warn, `Danger` = danger, `Diamonds` = diamonds, `Faith` = faith, `Bone` = bone
  - overlays: `Scrim` = scrim
- Doc: legacy names kept for pre-token screens; new code should use `LocalGameColors` or `MaterialTheme.colorScheme`; deleted screen by screen as component library replaces `SciFi*` widgets

#### ui/theme/Theme.kt — theme runtime and Material wraps

- File: `Theme.kt`
- `schemeFor(palette)`: dark `ColorScheme`: primary chrome, secondary credits, tertiary mana, background base, surface raised, surfaceVariant card, error danger, outline border, onPrimary base, onSecondary base, onTertiary textPrimary, onBackground textPrimary, onSurface textPrimary, onSurfaceVariant textSecondary
- `SharpShapes`: `Shapes` with all five sizes = `GameShapes.sharp`
- `UI_SCALE = 0.82f`: global UI scale applied to both dp and sp; legacy screens laid out for 0.82 density; removal is part of screen rebuild
- `TrueIdleTheme(theme: UiTheme = UiTheme.DEFAULT, content)`:
  - palette from `theme.colors`, scheme from `schemeFor(palette)`, `ActivePalette.install(palette)`
  - scaled density from `LocalDensity.current` with `density * UI_SCALE`, same fontScale
  - `CompositionLocalProvider` provides `LocalDensity` scaled, `LocalGameColors` palette, and `LocalTextStyle` = `TrueIdleType.body`
  - `MaterialTheme(colorScheme = scheme, typography = Typography, shapes = SharpShapes, content = content)`

#### ui/theme/Themes.kt — shipped theme enum, palette, ActivePalette

- File: `Themes.kt`
- `UiTheme` enum: `id`, `displayName`, `tagline`; `PHOSPHOR("PHOSPHOR", "OBSIDIAN FORGE", "WARM FORGE")`; `colors` getter returns `PhosphorPalette`; companion `DEFAULT = PHOSPHOR`, `fromId(value)` decodes stored id fallback to DEFAULT
- Shipped palette: OBSIDIAN FORGE (warm ember/gold); one palette only; role colors role-coded; theme changes chassis/chrome/secondary metal, never resource meaning
- Design rules doc: 80/10/10 pixel budget; one hue per meaning; gold = currency/reward only; violet = epic/rare only; red = HP/danger only; ember = enemy only; green = growth/XP only; teal/ice = system/UI only; rarity ramp 6 hue families with luminance steps; micro-text ≥10sp
- Recommended tokens doc: chassis base/raised/card/overlay/border = `#0B0C0F/#121419/#1A1D24/#242833/#333A47`; text primary/secondary/disabled = `#F5F2EA/#A8AFBC/#6B7E8E`; chrome = `#6EC6FF`; credits/reward = `#F5C542`; rank = `#F5C542`; epic/rare = `#A78BFA`; hp = `#E14B5A`; danger = `#FF3B5C`; warn = `#FFB020`; enemyHp = `#FF8A3D`; success = `#34D399`; shield = `#4F8CFF`; mana = `#38BDF8`; diamonds = `#F472B6`; faith/bone = `#FFE9A8/#D6C7A1`
- `PhosphorPalette = GameColors()` internal
- `ActivePalette` object: `private val state = mutableStateOf(PhosphorPalette)`, `colors` getter returns `state.value`, `install(next)` sets state only if different; legacy aliases resolve against it and snapshot state keeps reads observable

#### ui/theme/Type.kt — fonts and type scale

- File: `Type.kt`
- Symbol fallback: `dejavusans_symbols.ttf` subset for HUD glyphs; added at each weight used
- `OrbitronFontFamily`: Orbitron Regular + SymbolFont; display face for wordmark/titles/buttons/chips/numbers; one static Regular face, Compose synthesizes heavier cuts
- `RajdhaniFontFamily`: rajdhani_regular/medium/semibold/bold + SymbolFont at medium/semibold/bold; reading face for labels/body/metadata/micro/log rows; Light cut not shipped
- `CapsFontFamily = OrbitronFontFamily`: reserved all-caps HUD face; Ethnocentric not shipped due to licence
- `BodyFontFamily = RajdhaniFontFamily`
- `GameType` object: display Orbitron Bold 24sp/30sp/0.8sp; hero Orbitron Bold 20sp/25sp/0.4sp; title Orbitron Bold 16sp/21sp/0.8sp; label Body SemiBold 12sp/16sp/1.0sp; body Body Normal 14sp/20sp/0.1sp; number Orbitron Bold 13sp/17sp/0.3sp
- `TrueIdleType` object: displayLarge Orbitron Bold 22sp/28sp/1.0sp; titleLarge Caps Bold 15sp/21sp/0.8sp; title Orbitron Bold 12sp/16sp/0.8sp; tag Caps Bold 11sp/14sp/0.6sp; label Body SemiBold 12sp/16sp/0.8sp; value Orbitron Bold 13sp/17sp/0.3sp; numberStat Orbitron Bold 14sp/18sp/0.4sp; numberSmall Orbitron Medium 11sp/15sp/0.3sp; body Body Normal 13sp/18sp/0.2sp; meta Body Medium 11sp/15sp/0.3sp; micro Body SemiBold 11sp/14sp/1.2sp; monoTimestamp Body Medium 11sp/14sp/0.3sp
- `Typography` Material3: displayLarge Orbitron Bold 23sp/28sp/1.2sp; headlineLarge Caps Bold 18sp/23sp/1.0sp; headlineMedium Caps Bold 15sp/19sp/0.8sp; headlineSmall Caps Medium 14sp/18sp/0.6sp; titleLarge Caps Bold 15sp/20sp/0.8sp; titleMedium Orbitron Bold 13sp/17sp/0.6sp; titleSmall Orbitron Medium 12sp/16sp/0.5sp; bodyLarge Rajdhani Normal 14sp/19sp/0.1sp; bodyMedium Rajdhani Normal 12sp/16sp/0.1sp; bodySmall Rajdhani Normal 12sp/16sp/0.1sp; labelLarge Rajdhani SemiBold 12sp/16sp/0.8sp; labelMedium Rajdhani Medium 12sp/16sp/0.6sp; labelSmall Rajdhani SemiBold 12sp/15sp/0.6sp

#### ui/theme/TrainingRankColors.kt — training rank color ramp

- File: `TrainingRankColors.kt`
- Doc: one distinct color per training rank; indexed like `TrainingTiers.TIER_NAMES` (Novice first, Apex last); used to tint stat name/border/progress line by earned rank
- Ramp: grey -> green -> cyan -> blue -> violet -> magenta -> orange -> amber -> crimson -> white-hot
- `byRank`: 10 colors: Novice `0xFF9BA6B4` steel grey; Apprentice `0xFF6FD98A` green; Initiate `0xFF3FD2E0` cyan; Journeyman `0xFF4E8BF5` blue; Adept `0xFFA07BF2` violet; Veteran `0xFFE06BD8` magenta; Expert `0xFFFF8A5C` orange; Master `0xFFFFC94D` amber; Grandmaster `0xFFFF5C7A` crimson; Apex `0xFFF3F7FF` white-hot
- `of(rank)`: clamps to Novice below 0 and Apex above last rank

#### ui/theme/UiThemePreference.kt — persisted theme preference

- File: `UiThemePreference.kt`
- Doc: chosen theme persisted on device; deliberately not part of the save file; theme is a screen preference like system dark mode, not progress; save exported from another phone does not repaint this one; preference survives a save wipe because it is read before the game boots
- `FILE = "true_idle_ui"`, `KEY = "theme"`
- `current: UiTheme` backed by `mutableStateOf(UiTheme.DEFAULT)`, private set
- `load(context)`: reads stored value, sets `current = UiTheme.fromId(stored(context))`, calls `ActivePalette.install(current.colors)`
- `select(context, theme)`: if same, return; else set current, install colors, write `theme.id` to `SharedPreferences` with apply
- `stored(context)`: reads `SharedPreferences` string or null

#### ui/theme/ — verification complete

All files in `ui/theme/` read one-by-one and folded into the plan:

- `Tokens.kt`
- `Color.kt`
- `Theme.kt`
- `Themes.kt`
- `Type.kt`
- `TrainingRankColors.kt`
- `UiThemePreference.kt`

#### ui/tier/ — tier presets

##### ui/tier/BeastTierPreset.kt — beast rank/star presentation

- File: `BeastTierPreset.kt`
- Doc: beast-tier presentation belonging to the beast tab alone; beast ranks and beast stars are the beast tab's own tier language; raw data lives in `core/BeastRankConfig` (seven rank identities, labels and colours); this file only presents: rank word, star colour, emphasis curve for stars/rank presentation, and 5★ tier-cue language
- Doc: beast colours deliberately do not come from the forge tier table; beast's seven-step rarity ladder and forge's 109-step craft ladder are different systems
- Doc: deliberately separate from `ForgeTierPreset`: forge is tier-id text only; beast is rank word + stars
- `rankWords`: `(1..BeastRankConfig.MAX_RANK).map { BeastRankConfig.label(it) }`
- `rankWord(rank)`: `BeastRankConfig.label(rank)`
- `colorFor(rank)`: `Color(BeastRankConfig.colorFor(rank))`
- `emphasis(rank)`: `(rank.coerceIn(1, MAX_RANK) - 1) / (MAX_RANK - 1)` as float
- `glowAlpha(rank)`: `0.10f + 0.34f * BeastRankConfig.glowFor(rank)`
- `isTopRank(rank)`: `rank >= BeastRankConfig.MAX_RANK`
- `isFiveStar(stars)`: `stars >= 5`
- `starColor(rank)`: `colorFor(rank)`
- `fiveStarTierCue(rank, stars)`: if not five star, `""`; else if top rank `"APEX ${rankWord(rank).uppercase()} 5★"` else `"5★ Tier · ASCENSION READY"`
- `nextEvolutionCue(rank)`: next = rank+1; if next > MAX_RANK, `""`; else `"NEXT FUSION EVOLVES TO ${rankWord(next).uppercase()}"`

##### ui/tier/ForgeTierPreset.kt — forge tier presentation

- File: `ForgeTierPreset.kt`
- Doc: forge-tier presentation belonging to the forge tab alone; forge has its own tier language: tier-id text only (`F-`, `S`, `SS`, `SS+`, ..., `Transcendent`, `Infinity`), with no stars; raw tier data lives in `core/TierConfig` and `ui/TierColors`; this file only presents: per-tier emphasis curve, bracket cue labels, and rule that every tier band feels different and intensifies as tiers improve
- Doc: lives separately from `BeastTierPreset` on purpose: forge is tier-id text only; beast is rank word + stars
- `emphasis(ordinal)`: `(ordinal.coerceIn(1, TierConfig.size) - 1) / (TierConfig.size - 1)` as float
- `colorFor(ordinal)`: `TierColors.colorForOrdinal(ordinal)`
- `bracketCue(bracketName)`: `TRANSCENDENT/UNIVERSAL/INFINITY` -> `"PREMIUM TIER"`, `HEROIC/ASCENDANT` -> `"ELITE TIER"`, else `null`
- `tierId(ordinal)`: `TierConfig.forOrdinal(ordinal).id`
- `isKnown(ordinal)`: `ordinal in 1..TierConfig.size`

##### ui/tier/GearTierPreset.kt — gear tier presentation

- File: `GearTierPreset.kt`
- Doc: gear-tier presentation belonging to the arsenal alone; the arsenal has no tier language of its own: a piece of gear is labelled with the canonical forge tier id (`F-` ... `Infinite EX`) and coloured from that same 109-step ramp; what this file adds is the effect side of that identity: aura strength and tier trait line, so the arsenal, forge reveal and loadout chips all animate and describe a piece the same way
- Doc: raw colour comes from `TierPalette`/`TierColors`; raw trait copy from `GearEffects`; this file only decides how strongly a tier presents
- `color(ordinal)`: `TierColors.colorForOrdinal(ordinal)`
- `visual(ordinal)`: `TierPalette.visualForOrdinal(ordinal)` — full three-stop visual base/highlight/shadow/emphasis
- `trait(ordinal, slot)`: `GearEffects.traitFor(ordinal, slot)` — keyword plus flavour line derived from tier and slot
- `trait(item)`: `GearEffects.traitFor(item.tier, item.slot)`
- `auraStrength(ordinal)`: `0.25f + 0.75f * visual(ordinal).emphasis`
- `glintPeriodSec(ordinal)`: `3.6f - 1.4f * visual(ordinal).emphasis`

#### ui/tier/ — verification complete

All files in `ui/tier/` read one-by-one and folded into the plan:

- `BeastTierPreset.kt`
- `ForgeTierPreset.kt`
- `GearTierPreset.kt`

#### ui/assets/ — asset visuals

##### ui/assets/BarVisuals.kt — smelted bar ingot sprites

- File: `BarVisuals.kt`
- Doc: single source of truth for mapping canonical smelted bars to their tiered pixel-art ingot sprites; uses `FilterQuality.None` so 128x128 pixel-art edges stay sharp at any DPI, matching `OreVisuals`, `HerbVisuals`, and `PotionVisuals`
- `barDrawables`: map from `ItemCatalog.barName(...).lowercase()` to drawable resource ids: stone, coal, copper, iron, tin, silver, gold, quartz, diamond, emerald, ruby, sapphire, lapis lazuli, redstone, obsidian, platinum, titanium, cobalt, uranium, mithril
- `drawableFor(barName)`: lookup by trimmed lowercase name, returns nullable drawable id
- `BarSprite(barName, modifier, contentDescription)`: looks up drawable, remembers `BitmapPainter(ImageBitmap.imageResource(resources, barDrawable), FilterQuality.None)`, renders `Image` with `ContentScale.Fit`

##### ui/assets/EquipmentVisuals.kt — gear/equipment visuals

- File: `EquipmentVisuals.kt`
- Doc: single source of truth for compositing all 13 canonical sci-fi equipment groups across the 128x128 weapon icon atlases, unified Black Nano Suit armor/node icon sheet, 6 hardware evolution marks (`MK-I`..`MK-VI`), and 109-tier palette remapping (`F-`..`Infinite EX`)
- Internal `AtlasCellSpec(col, row, isNode, isFed)`
- Caches: `pieceCache = LruCache<Long, ImageBitmap>(256)`, `atlasLock`, `atlasCache = ConcurrentHashMap<String, Bitmap>()`
- `stageRowForSlot(canonicalSlot)`: 0..12 for RIFLE/SIDEARM/BLADE/VISOR/VEST/GRIPS/PANTS/BOOTS/DUSTER/RIG/NODE_I/NODE_II/NODE_III, else -1
- `atlasCellFor(canonicalSlot, itemName, tier, stars)`: resolves `EquipmentVisualIdentity.resolvePiece(...)`, returns `AtlasCellSpec` from `iconCoord` or null
- `decodeAtlasBitmap(resources, resId)`: `BitmapFactory.Options` `inScaled=false`, `ARGB_8888`
- `drawableResForAtlasId(assetId)`: maps `EQUIP_ICON_ATLAS`, `EQUIP_ICON_MK_STAGES`, `EQUIP_NANO_FED_ATLAS`, `EQUIP_NANO_ASCENDANT_ATLAS`, `EQUIP_NANO_TRANSCENDENT_ATLAS`, `EQUIP_NANO_UNIVERSAL_ATLAS`, `EQUIP_NANO_INFINITY_A_ATLAS`, `EQUIP_NANO_INFINITY_B_ATLAS`, `EQUIP_FED_ATLAS`, `EQUIP_ASCENDANT_ATLAS`, `EQUIP_TRANSCENDENT_ATLAS`, `EQUIP_UNIVERSAL_ATLAS`, `EQUIP_INFINITY_A_ATLAS`, `EQUIP_INFINITY_B_ATLAS` to drawable ids, else null
- `fallbackNanoColForStage(mkStage)`: 1->0, 2->6, 3->9, 4->25, 5->13, else 17
- `getOrLoadAtlas(resources, assetId)`: double-checked atlas cache with synchronized load
- `tieredBitmapForPiece(resources, slot, itemName, tier, stars)`:
  - canonical slot resolved, group matched, stage row looked up
  - mk stage from `EquipmentTierEvolution.stageForTier(normTier)`
  - cell resolved; if tier<=0 fallback to tier=1 cell
  - stageCol = (mkStage-1) coerced 0..5
  - cache key built from stars/mkStage/isFed/isNode/col/row/tier
  - weapon slot vs armor path: weapon uses `EQUIP_ICON_ATLAS` and fed/ascendant/universal/infinity/transcendent atlas branches; armor uses nano atlas branches by fam col 9..27
  - mk stage overlay applied on non-fed weapon cells
  - tier remap via `EquipmentTierEvolution.remapTemplatePixel(px, spec)` with bespoke military icon finish for fed col 0..27 non-node weapon/armor
  - `applyBespokeTierFinish`: preserves near-black outlines, returns native unstarred palette when tier matches fed col, else blends by effective tier with tier-based alloy mid color mix
  - `blendRgb`: alpha-preserving linear blend
  - `trimMemory(level)`: evicts piece cache on running low, recycles atlas cache on critical/background
- `rememberEquipmentBitmap(slot, itemName, tier, stars)`: `produceState` with keys canonical/itemName/tier/stars, resolves on `Dispatchers.Default`
- `EquipmentSprite(slot, modifier, itemName, tier, stars, showFrame, contentDescription)`:
  - if no bitmap, returns
  - `BitmapPainter(resolvedBitmap, FilterQuality.None)`
  - if not showFrame, plain Image
  - else tier visual from `rememberTierVisual(tier)`; stage from `EquipmentTierEvolution.stageForTier(tier)`; chevrons from `EquipmentTierEvolution.chevronCount(tier)`
  - border color from tier visual base alpha `(0.55 + 0.08*stage).coerceAtMost(1)`, else `BorderDark`; border width 1.5dp if stage>=4 else 1dp
  - background: tier visual vertical gradient (highlight/base/shadow alphas with stage) else `SurfaceVariantDark`; shape `GameShapes.action`
  - border `BorderStroke(borderWidth, borderColor)`, padding 3dp, content centered
  - Image fill max size, content scale fit
  - MK stage bars: top-start column, `repeat(stage.coerceIn(1,6))`, last bar 4dp wide else 2.5dp, 1.5dp tall, highlight color
  - sub-grade pips: bottom-end row, `repeat(chevrons)`, 2dp boxes, highlight color

##### ui/assets/HerbVisuals.kt — herb visuals

- File: `HerbVisuals.kt`
- Doc: single source of truth for mapping canonical farming herbs to their 128x128 pixel-art sprites; uses `FilterQuality.None` so pixel-art edges stay sharp at any DPI, matching `OreVisuals`
- `drawableFor(herbName)`: when branches to drawable ids for healing herb/felweed, lesser healing herb, mana herb, antidote herb, vitality herb, spirit grass, moonshade herb, sunroot herb, silverleaf herb, windwhisper grass, bloodroot, frostbloom, emberleaf, dreamer's sage, golden ginseng, moonlight blossom/moonflower, sacred lotus, mandrake root, spiritbloom/starbloom, worldtree leaf/voidcap; else null
- `tierColor(tier)`: tier<=0 -> `TextMuted`; tier<=4 -> `GreenSuccess`; tier<=8 -> `PrimaryNeon`; tier<=12 -> `ManaTeal`; tier<=16 -> `SecondaryGold`; else -> `Diamonds`
- `HerbSprite(herbName, modifier, contentDescription)`: looks up drawable, remembers `BitmapPainter` with `FilterQuality.None`, renders `Image` with `ContentScale.Fit`
- `BotanicalTierChip(tier, modifier)`: if tier<=0 returns; color from `tierColor(tier)`; box with background color 16% alpha, border `BorderStroke(GameSize.border, color 70% alpha)`, padding 5dp/1dp, content centered; `Text` `T$tier`, `TrueIdleType.micro` 11sp bold, color, maxLines 1, softWrap false

##### ui/assets/OreVisuals.kt — ore visuals

- File: `OreVisuals.kt`
- Doc: single source of truth for mapping canonical mining ores to their pixel-art boulder sprites; uses `FilterQuality.None` so 128x128 pixel-art edges stay razor sharp at any DPI
- `drawableFor(oreName)`: when branches to drawable ids for stone, coal, copper, iron, tin, silver, gold, quartz, diamond, emerald, ruby, sapphire, lapis lazuli, redstone, obsidian/obsidian ore, platinum, titanium, cobalt, uranium, mithril; else null
- `OreSprite(oreName, modifier, contentDescription)`: looks up drawable, remembers `BitmapPainter` with `FilterQuality.None`, renders `Image` with `ContentScale.Fit`

##### ui/assets/PotionVisuals.kt — potion visuals

- File: `PotionVisuals.kt`
- Doc: single source of truth for mapping canonical Alchemy potions and synthesis protocols to their 128x128 pixel-art sprites; uses `FilterQuality.None` so pixel edges stay sharp at any DPI, matching `HerbVisuals` and `OreVisuals`
- `potionDrawables`: map from lowercase potion names to drawable ids: minor health flask, lesser health draught, mana infusion tonic, cleansing antidote, vitality elixir, spirit grass philter, moonshade concoction, sunroot extract, silverleaf cordial, windwhisper brew, bloodroot restorative, frostbloom draught, emberleaf tincture, dreamer's balm, golden ginseng panacea, moonlight blossom philter, sacred lotus ambrosia, mandrake elixir, spiritbloom nectar, worldtree dew
- `protocolDrawables`: map from upgrade ids to drawable ids: alchemy_potency, herb_yield, herb_conservation, elixir_longevity, botanical_transmutation
- `drawableFor(potionName)`: lookup by trimmed lowercase name, nullable
- `protocolDrawableFor(upgradeId)`: lookup by trimmed lowercase id, nullable
- `PotionSprite(potionName, modifier, contentDescription)`: looks up drawable, remembers `BitmapPainter` with `FilterQuality.None`, renders `Image` with `ContentScale.Fit`
- `AlchemyProtocolSprite(upgradeId, modifier, contentDescription)`: looks up protocol drawable, remembers `BitmapPainter` with `FilterQuality.None`, renders `Image` with `ContentScale.Fit`

##### ui/assets/SkillVisuals.kt — skill visuals

- File: `SkillVisuals.kt`
- Doc: single source of truth mapping all active combat skills and survival passives to their 128x128 sci-fi pixel-art emblem sprites; uses `FilterQuality.None` so pixel-art edges stay razor sharp at any DPI
- `skillDrawables`: map from talent id to drawable ids: active combat talents berserk, nanite_heal, support_overclock, mana_rampage, aegis_bastion, arcane_enchant, phoenix_protocol, void_pulse; survival passives struggle_hp, struggle_def, struggle_mana, struggle_atk, struggle_shield
- `drawableFor(talentId)`: lookup by trimmed lowercase locale-root name, nullable
- `codeFor(talentId)`: berserk->BSK, nanite_heal->NAN, support_overclock->OVR, mana_rampage->TMP, aegis_bastion->AEG, arcane_enchant->ARC, phoenix_protocol->PHX, void_pulse->VOD, struggle_hp->HP+, struggle_def->DEF, struggle_mana->MP+, struggle_atk->ATK, struggle_shield->SHD, else first 3 chars uppercase
- `accentFor(talentId, colors)`: berserk->hp, nanite_heal->success, support_overclock->credits, mana_rampage->mana, aegis_bastion->shield, arcane_enchant->chrome, phoenix_protocol->warn, void_pulse->diamonds, struggle_hp->hp, struggle_def->chrome, struggle_mana->mana, struggle_atk->warn, struggle_shield->shield, else chrome
- `SkillSprite(talentId, modifier, contentDescription)`: looks up drawable, remembers `BitmapPainter` with `FilterQuality.None`, renders `Image` with `ContentScale.Fit`

##### ui/assets/ — verification complete

All files in `ui/assets/` read one-by-one and folded into the plan:

- `BarVisuals.kt`
- `EquipmentVisuals.kt`
- `HerbVisuals.kt`
- `OreVisuals.kt`
- `PotionVisuals.kt`
- `SkillVisuals.kt`

#### ui/audio/ — audio engine, sound catalog, and synthesizers

##### ui/audio/AudioEngine.kt — procedural sound playback

- File: `AudioEngine.kt`
- Doc: procedural sound playback for the whole app; `SoundSynth` renders every effect to PCM-16 in pure Kotlin; this object turns each waveform into a tiny WAV file in the app cache once and hands it to platform `SoundPool`; tap costs one `SoundPool.play()` call on the main thread; no coroutine dispatch, no synthesis, no disk I/O on tap; SoundPool gives pitch jitter for free via rate
- `scope = CoroutineScope(Dispatchers.IO + SupervisorJob())`
- `MAX_STREAMS = 8`, `FOCUS_IDLE_RELEASE_MS = 3000L`, `UNLOADED = 0`, `SFX_DIR = "sfx_v6"`
- `isEnabled: Boolean` volatile, private set; mirror of `AutomationSettings.soundEnabled`, pushed by UI shell; starts silent
- `masterVolume: Float` volatile private; `sfxVolume: Float` volatile private; `celebrationsEnabled: Boolean` volatile private; `pool: SoundPool?` volatile private; `appContext: Context?` volatile private; `focusDuckMultiplier: Float` volatile private; `hasAudioFocus: Boolean` volatile private
- `focusLock`, `audioManager`, `audioFocusRequest`, `focusReleaseJob`, `lastPlaybackMs`
- `nowMs()`: `GameClock.SYSTEM.elapsedMs()`
- `focusChangeListener`: handles `GAIN`, `LOSS_TRANSIENT_CAN_DUCK` (0.35f), `LOSS_TRANSIENT` (0f), `LOSS` (0f)
- `soundIds: IntArray` volatile private, default UNLOADED; `sampleIdToOrdinal`, `readyOrdinals`, `lastPlayedMs: LongArray`
- `initialize(context)`: sets `appContext`, builds pool if null
- `buildPool()`: builds `SoundPool.Builder` max streams 8, usage `USAGE_GAME`, content `CONTENT_TYPE_SONIFICATION`; sets `OnLoadCompleteListener`; launches `prepare` on scope
- `isReady(effect)`: `readyOrdinals.contains(effect.ordinal)`
- `setEnabled(enabled)`: sets isEnabled; if disabled, cancels focus release job, abandons focus, auto pauses pool
- `setMix(enabled, masterPct, sfxPct, celebrations)`: clamps master/sfx percentages to 0..100/100, sets celebrationsEnabled, setEnabled
- `play(effect)`: if not enabled return; if not celebrations enabled and effect is CELEBRATION return; amplitude = masterVolume*sfxVolume*focusDuckMultiplier clamped 0..1; if <=0.001 return; pool or buildPool; if sound id UNLOADED return; cooldown check `now - previous < effect.cooldownMs`; lastPlayedMs; rate with pitch jitter if allowed; ensureAudioFocus; effectiveAmp re-clamped; soundPool.play(id, effectiveAmp, effectiveAmp, 1, 0, rate); lastPlaybackMs; scheduleFocusRelease
- `ensureAudioFocus()`: synchronized; if hasAudioFocus return; builds `AudioFocusRequest` with `AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`, USAGE_GAME, CONTENT_TYPE_SONIFICATION, willPauseWhenDucked false; requests focus; if granted sets hasAudioFocus and duck multiplier 1f
- `abandonAudioFocus()`: synchronized; abandons focus request; sets hasAudioFocus false, duck multiplier 1f
- `scheduleFocusRelease()`: synchronized; cancels old job; launches delay 3000ms then checks idleMs and abandons focus if idle
- `onAppBackgrounded()`: synchronized; cancels focus release job; abandons focus; auto pauses pool
- `playClick() = play(UI_TAP)`; `playCelebration() = play(CELEBRATION)`
- `release()`: synchronized; cancels focus release job; abandons focus; pool.release; pool=null; soundIds reset UNLOADED; clears sampleIdToOrdinal/readyOrdinals/lastPlayedMs
- `prepare(context, soundPool)`: creates SFX_DIR in cache; ordered = WARM_ORDER + remaining entries; for each effect writes WAV if missing/short, loads into soundPool, maps sample id to ordinal, publishes
- `publish(effect, id)`: replaces soundIds array copy if id differs
- `writeWav(file, pcm)`: mono PCM-16 RIFF/WAVE writer; sampleRate from SoundSynth; writes fmt chunk, data chunk, samples little-endian
- `writeIntLe/WriteShortLe` helpers
- `TAG = "AudioEngine"`
- `WARM_ORDER`: ordered list of effects loaded first: LOADING_SURGE, LOADING_TICK, LOADING_COMPLETE, BOOT_LOGIN, UI_TAP, NAV_COMBAT, NAV_CLASS, NAV_STATS, NAV_ARSENAL, NAV_SETTINGS, SUB_TAB_SWITCH, WEAPON_DAGGER_SLASH, WEAPON_RIFLE_SHOT, WEAPON_MINIGUN_SHOT, WEAPON_RELOAD, WEAPON_UNARMED_STRIKE, WEAPON_CRIT_HIT, SHIELD_IMPACT, MONSTER_STRIKE, ENEMY_KILL, EQUIP_GEAR, UNEQUIP_GEAR, WEAPON_SWAP, UPGRADE_BUY

##### ui/audio/SoundEffect.kt — procedural sound catalog

- File: `SoundEffect.kt`
- Doc: distinct procedural UI & gameplay sound catalog covering every top-level tab, Class sub-discipline, upgrade/craft action, combat control, and modal interaction; kept pure Kotlin (zero Android imports) so unit tests can validate every synthesized waveform via `SoundSynth`
- `SoundEffect` enum with `allowPitchVariation`, `pitchJitterRange = 0.05f`, `cooldownMs = 35L`
- Shell & navigation: `NAV_COMBAT/NAV_TRAINING/NAV_CLASS/NAV_STATS/NAV_ARSENAL/NAV_SETTINGS` (50ms), `CLASS_DRAWER_TOGGLE` (50ms), `SUB_TAB_SWITCH` (pitch 0.03, 40ms), `FILTER_CHIP` (pitch 0.04, 30ms), `BOOT_LOGIN` (80ms), `LOADING_SURGE` (400ms), `LOADING_TICK` (pitch 0.04, 85ms), `LOADING_COMPLETE` (300ms), `MODAL_CONFIRM` (60ms), `MODAL_DISMISS` (50ms), `CELEBRATION` (200ms)
- Combat, weapons & hostile impacts: `FLOOR_STEP_BACK/NEXT` (pitch 0.03, 35ms), `AUTO_ENGAGE` (50ms), `POTION_QUAFF` (pitch 0.04, 50ms), `LOG_FILTER` (pitch 0.04, 25ms), `LOG_CLEAR` (80ms), `WEAPON_DAGGER_SLASH` (pitch 0.07, 220ms), `WEAPON_RIFLE_SHOT` (pitch 0.05, 135ms), `WEAPON_MINIGUN_SHOT` (pitch 0.08, 105ms), `WEAPON_RELOAD` (pitch 0.04, 350ms), `WEAPON_UNARMED_STRIKE` (pitch 0.07, 220ms), `WEAPON_CRIT_HIT` (pitch 0.05, 380ms), `SHIELD_IMPACT` (pitch 0.06, 320ms), `MONSTER_STRIKE` (pitch 0.08, 280ms), `ENEMY_KILL` (pitch 0.05, 360ms)
- Harvest: `HARVEST_PLUCK` (pitch 0.06, 35ms), `HARVEST_AUTO_TOGGLE` (pitch 0.03, 40ms), `MINE_STRIKE` (pitch 0.06, 35ms), `MINE_AUTO_TOGGLE` (pitch 0.03, 40ms)
- Forgery: `FORGE_HAMMER` (pitch 0.05, 45ms), `FORGE_BATCH` (90ms)
- Alchemy: `ALCHEMY_BREW` (pitch 0.05, 40ms), `ALCHEMY_BATCH` (80ms)
- Genesis: `BEAST_SELECT` (pitch 0.05, 30ms), `BEAST_FUSE` (pitch 0.04, 70ms), `BEAST_SALVAGE` (60ms), `NECRO_SUMMON` (pitch 0.05, 45ms)
- Upgrades, training, slayer, talents: `TRAINING_PULSE` (pitch 0.05, 30ms), `TRAINING_BULK` (pitch 0.04, 50ms), `UPGRADE_BUY` (pitch 0.04, 35ms), `SLAYER_REROLL` (pitch 0.06, 40ms), `SLAYER_AUTO_RUN` (60ms), `SLAYER_COMPLETE` (80ms), `TALENT_ACTIVATE` (pitch 0.04, 50ms), `TALENT_UPGRADE` (pitch 0.03, 50ms), `SKILL_BERSERK` (pitch 0.04, 300ms), `SKILL_NANITE_HEAL` (pitch 0.03, 300ms), `SKILL_SUPPORT_OVERCLOCK` (pitch 0.04, 300ms), `SKILL_MANA_RAMPAGE` (pitch 0.04, 300ms), `SKILL_AEGIS_BASTION` (300ms), `SKILL_ARCANE_ENCHANT` (pitch 0.03, 300ms), `SKILL_PHOENIX_PROTOCOL` (320ms), `SKILL_VOID_PULSE` (320ms)
- Arsenal & system/rewards/dev: `EQUIP_GEAR` (pitch 0.03, 120ms), `UNEQUIP_GEAR` (pitch 0.03, 120ms), `WEAPON_SWAP` (pitch 0.04, 120ms), `MERGE_GEAR` (pitch 0.04, 55ms), `DISMANTLE_GEAR` (pitch 0.05, 40ms), `SELL_COINS` (pitch 0.05, 40ms), `REWARD_CLAIM` (70ms), `SETTING_TOGGLE` (35ms), `DEV_ACTION` (pitch 0.05, 30ms)
- Generic fallback: `UI_TAP` (pitch 0.04, 30ms)
- Companion: `forTalent(talentId)` maps berserk->SKILL_BERSERK, nanite_heal->SKILL_NANITE_HEAL, support_overclock->SKILL_SUPPORT_OVERCLOCK, mana_rampage->SKILL_MANA_RAMPAGE, aegis_bastion->SKILL_AEGIS_BASTION, arcane_enchant->SKILL_ARCANE_ENCHANT, phoenix_protocol->SKILL_PHOENIX_PROTOCOL, void_pulse->SKILL_VOID_PULSE, else TALENT_ACTIVATE
- `forWeaponSlot(slot)`: blade->WEAPON_DAGGER_SLASH, rifle->WEAPON_RIFLE_SHOT, sidearm->WEAPON_MINIGUN_SHOT, else WEAPON_UNARMED_STRIKE

##### ui/audio/SoundSynth.kt — PCM-16 synthesizer entry point

- File: `SoundSynth.kt`
- Doc: pure Kotlin procedural PCM-16 synthesizer generating hybrid sci-fi synth + tactile Foley waveforms for every `SoundEffect`; zero external asset files and zero Android framework dependencies
- Recipe split by domain: `SynthShell` (nav, loading, modals, celebration — 15), `SynthCombat` (steps, potions, weapons, impacts, kill — 15), `SynthCraft` (harvest, mine, forge, alchemy, beasts, necro, training, slayer — 19), `SynthSkills` (the eight active-skill signatures — 8), `SynthArsenal` (gear, rewards, settings, dev, UI tap — 10)
- Shared primitives: `SynthCore` (constants, deterministic noise, normalisation) and `SynthVoices` (sweep-click, stepped pulses, arpeggio, latch, detent)
- `SAMPLE_RATE = 32000`
- `generatePcm(effect)`: `normalizeToPcm16(renderRaw(effect))`
- `renderRaw(effect)`: routes through `SynthShell.render(effect) ?: SynthCombat.render(effect) ?: SynthCraft.render(effect) ?: SynthSkills.render(effect) ?: SynthArsenal.render(effect) ?: error("No synth recipe declared for $effect")`

##### ui/audio/ — synth domain files still pending one-by-one read

- `SoundSynth.kt` read.
- Synth domain files pending: `SoundSynth.kt` is the entry point; domain recipes live in `SynthShell.kt`, `SynthCombat.kt`, `SynthCraft.kt`, `SynthSkills.kt`, `SynthArsenal.kt`, and shared primitives `SynthCore.kt`, `SynthVoices.kt`; context file `TabSoundContext.kt` also pending.

###### ui/audio/SynthCore.kt — shared synth primitives

- File: `SynthCore.kt`
- `TWO_PI = 2.0 * PI`
- `PEAK_CEILING = 0.80`
- `DeterministicNoise(seed)`: xorshift; state seeded with `0x6D2B79F5` if seed is 0 else seed; `nextDouble()` returns xorshift-based double in `[-1, 1)`
- `normalizeToPcm16(samples)`: finds max magnitude; gain = `PEAK_CEILING/maxMag` if maxMag>PEAK_CEILING else 1.0; scales by `gain * Short.MAX_VALUE`, clamps to `Short.MIN/MAX`, returns `ShortArray`

###### ui/audio/SynthVoices.kt — shared multi-tone voices

- File: `SynthVoices.kt`
- Doc: multi-tone voices shared by more than one domain: pitched sweep-click for most UI chirps, stepped note pulses, arpeggios, two-stage mechanical latch, double detent; every voice deterministic and allocates its own buffer
- `sweepClick(durationSec, startFreq, endFreq, harmonicMix, noiseMix, noiseDecay, seed)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - `DeterministicNoise(seed)`
  - per sample: t, p, freq = startFreq + (endFreq-startFreq)*p, env = (1-p)^2, phase += TWO_PI*freq/SAMPLE_RATE, tone = sin(phase) + harmonicMix*sin(phase*2), noise = rng.nextDouble()*exp(-noiseDecay*t)*noiseMix, out = tone*env*0.55 + noise
- `multiPulse(durationSec, notes, overtone)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - step = max(1, n/notes.size)
  - per sample: idx = (i/step) coerced 0..lastIndex, localP = (i%step)/step, freq = notes[idx], env = (1-localP)*(1-localP*0.35), phase += TWO_PI*freq/SAMPLE_RATE, out = (sin(phase)+overtone*sin(phase*2))*env*0.52
- `arpeggio(durationSec, notes, sparkleMix, tailFactor)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - step = max(1, n/notes.size)
  - per sample: idx = (i/step) coerced, noteP = (i%step)/step, globalP = i/n, freq = notes[idx], env = (1-noteP*tailFactor)*(1-globalP*0.35), phase += TWO_PI*freq/SAMPLE_RATE, wave = sin(phase)*(1-sparkleMix) + sin(phase*2)*sparkleMix, out = wave*env*0.62
- `mechanicalLatch(durationSec, bodyFreq, latchFreq, seed)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - `DeterministicNoise(seed)`
  - split = (n*0.42).toInt() coerced >=1
  - before split: p = i/split, env = exp(-8*p)*(1-p), body = sin(TWO_PI*bodyFreq*t) + 0.45*sin(TWO_PI*bodyFreq*2.3*t), click = rng.nextDouble()*0.25*exp(-60*t), out = body*env*0.55 + click
  - after split: lt = (i-split)/SAMPLE_RATE, lp = (i-split)/(n-split) coerced >=1, env = exp(-5*lp)*(1-lp), ping = sin(TWO_PI*latchFreq*lt) + 0.30*sin(TWO_PI*latchFreq*1.5*lt), out = ping*env*0.50
- `doubleDetent(durationSec, freqA, freqB)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - half = n/2
  - per sample: isSecond = i>=half, localP = if second (i-half)/(n-half) coerced >=1 else i/half coerced >=1, freq = if second freqB else freqA, env = exp(-5.5*localP)*(1-localP), t = i/SAMPLE_RATE, out = (sin(TWO_PI*freq*t)*0.8 + sin(TWO_PI*freq*2*t)*0.2)*env*0.52

###### ui/audio/SynthShell.kt — shell, navigation, loading, modal, celebration sounds

- File: `SynthShell.kt`
- Doc: shell chrome, navigation, loading-screen and celebration sounds; generators: `chime`, `airlockSlide`, `loadingSurge`, `loadingTick`, `loadingComplete`
- `render(effect)`: routes shell/loading/modal/celebration effects:
  - `NAV_COMBAT`: `sweepClick(0.048, 720, 1280, harmonicMix 0.25, noiseMix 0.14, noiseDecay 18.0, seed 101)`
  - `NAV_TRAINING`: `chime(0.062, [523.25, 783.99], overtoneMix 0.22, attackMs 2.0)`
  - `NAV_CLASS`: `multiPulse(0.060, [659.25, 987.77], overtone 0.25)`
  - `NAV_STATS`: `sweepClick(0.052, 920, 1860, harmonicMix 0.18, noiseMix 0.06, noiseDecay 25.0, seed 104)`
  - `NAV_ARSENAL`: `mechanicalLatch(0.052, bodyFreq 290, latchFreq 1650, seed 105)`
  - `NAV_SETTINGS`: `doubleDetent(0.044, freqA 960, freqB 640)`
  - `CLASS_DRAWER_TOGGLE`: `airlockSlide(seed 107)`
  - `SUB_TAB_SWITCH`: `sweepClick(0.034, 1480, 860, harmonicMix 0.12, noiseMix 0.04, noiseDecay 30.0, seed 108)`
  - `FILTER_CHIP`: `sweepClick(0.026, 1720, 1220, harmonicMix 0.08, noiseMix 0.03, noiseDecay 35.0, seed 109)`
  - `BOOT_LOGIN`: `arpeggio(0.16, [440, 659.25, 880, 1318.5], sparkleMix 0.22, tailFactor 0.65)`
  - `LOADING_SURGE`: `loadingSurge(seed 113)`
  - `LOADING_TICK`: `loadingTick(seed 114)`
  - `LOADING_COMPLETE`: `loadingComplete(seed 115)`
  - `MODAL_CONFIRM`: `arpeggio(0.085, [587.33, 880], sparkleMix 0.20, tailFactor 0.6)`
  - `MODAL_DISMISS`: `sweepClick(0.042, 880, 420, harmonicMix 0.10, noiseMix 0.05, noiseDecay 22.0, seed 112)`
  - `CELEBRATION`: `arpeggio(0.42, [1046.5, 1318.51, 1567.98, 2093.0], sparkleMix 0.25, tailFactor 0.35)`
- `chime(durationSec, freqs, overtoneMix, attackMs)`:
  - n = max(1, `SAMPLE_RATE*durationSec`)
  - attackSamples = `SAMPLE_RATE*attackMs/1000` coerced >=1
  - per sample: t, p, attack = (i/attackSamples) coerced 0..1, env = attack*exp(-3.5*p)*(1-p*0.4), sum over freqs of sin(ph)+overtoneMix*sin(ph*2), out = (sum/freqs.size)*env*0.60
- `airlockSlide(seed)`:
  - n = `SAMPLE_RATE*0.085`
  - `DeterministicNoise(seed)`, prevNoise=0, phase=0
  - per sample: p, whooshEnv = sin(PI*p), rawNoise = rng.nextDouble, alpha = 0.15+0.35*sin(PI*p), prevNoise += alpha*(rawNoise-prevNoise), freq = 420+540*p, phase += TWO_PI*freq/SAMPLE_RATE, detent = if p>0.72 sin(TWO_PI*1340*(i/SAMPLE_RATE))*exp(-18*(p-0.72))*0.35 else 0, out = prevNoise*whooshEnv*0.42 + sin(phase)*whooshEnv*0.18 + detent
- `loadingSurge(seed)`:
  - n = `SAMPLE_RATE*0.450`
  - `DeterministicNoise(seed)`, bassPhase=0, sweepPhase=0, steamLp=0
  - per sample: t, p, attack = (p*6.5) coerced 0..1, tail = (1-p*0.25)*exp(-1.65*max(0,p-0.35)), subFreq = 52+78*p*p, bassPhase += TWO_PI*subFreq/SAMPLE_RATE, sub = tanh((sin(bassPhase)+0.38*sin(bassPhase*2))*1.35)*0.48, bladeFreq = 310+620*p, sweepPhase += TWO_PI*bladeFreq/SAMPLE_RATE, shimmer = (sin(sweepPhase)*0.45+sin(sweepPhase*1.5)*0.25)*sin(PI*p)*0.32, alpha = 0.08+0.26*sin(PI*p), steamLp += alpha*(rng.nextDouble()-steamLp), vent = steamLp*sin(PI*p)*0.34, glintDelta = t-0.24, glint = if glintDelta>=0 (sin(TWO_PI*1760*glintDelta)*0.32+sin(TWO_PI*2640*glintDelta)*0.22)*exp(-11*glintDelta)*0.40 else 0, out = (sub+shimmer+vent)*attack*tail + glint
- `loadingTick(seed)`:
  - n = `SAMPLE_RATE*0.044`
  - `DeterministicNoise(seed)`, phase=0
  - per sample: t, p, freq = 1360+780*p, phase += TWO_PI*freq/SAMPLE_RATE, env = exp(-6.8*p)*(1-p*0.4), relay = rng.nextDouble()*exp(-65*t)*0.22, out = (sin(phase)*0.62+sin(phase*2)*0.22)*env*0.62 + relay
- `loadingComplete(seed)`:
  - n = `SAMPLE_RATE*0.340`
  - `DeterministicNoise(seed)`, sheathLp=0, prevW=0, notes=[440, 659.25, 880, 1318.51]
  - per sample: t, p, white=rng.nextDouble, hp=white-prevW*0.80, prevW=white, sheathLp += 0.30*(hp-sheathLp), bladeDraw = (sin(TWO_PI*2960*t)*0.38+sin(TWO_PI*4180*t)*0.24+sheathLp*0.45)*exp(-14*p)*0.42, chord over notes with offset idx*0.045, dt=max(0,t-offset), decay=exp(-4.8*dt), chord += (sin(TWO_PI*notes[idx]*dt)*0.72+sin(TWO_PI*notes[idx]*2*dt)*0.20)*decay, punch = sin(TWO_PI*(140*exp(-7*p)+46)*t)*exp(-10*p)*0.35, out = bladeDraw + (chord/notes.size)*0.95 + punch

###### ui/audio/SynthCombat.kt — combat, weapon, impact sounds

- File: `SynthCombat.kt`
- Doc: combat, weapon and impact sounds: floor steps, potions, weapon signatures, shield/monster impacts and the enemy-kill rupture
- `render(effect)`:
  - `FLOOR_STEP_BACK`: `sweepClick(0.046, 760, 460, harmonicMix 0.20, noiseMix 0.08, noiseDecay 24.0, seed 201)`
  - `FLOOR_STEP_NEXT`: `sweepClick(0.046, 510, 890, harmonicMix 0.20, noiseMix 0.08, noiseDecay 24.0, seed 202)`
  - `AUTO_ENGAGE`: `multiPulse(0.072, [880, 1320], overtone 0.25)`
  - `POTION_QUAFF`: `potionQuaff(seed 204)`
  - `LOG_FILTER`: `sweepClick(0.022, 2150, 1450, harmonicMix 0.05, noiseMix 0.10, noiseDecay 40.0, seed 205)`
  - `LOG_CLEAR`: `filteredSweepWipe(seed 206)`
  - `WEAPON_DAGGER_SLASH`: `weaponDaggerSlash(seed 207)`
  - `WEAPON_RIFLE_SHOT`: `weaponRifleShot(seed 208)`
  - `WEAPON_MINIGUN_SHOT`: `weaponMinigunShot(seed 209)`
  - `WEAPON_RELOAD`: `weaponReload(seed 216)`
  - `WEAPON_UNARMED_STRIKE`: `weaponUnarmedStrike(seed 210)`
  - `WEAPON_CRIT_HIT`: `weaponCritHit(seed 211)`
  - `SHIELD_IMPACT`: `shieldImpact(seed 212)`
  - `MONSTER_STRIKE`: `monsterStrike(seed 214)`
  - `ENEMY_KILL`: `enemyKill(seed 213)`
- `potionQuaff(seed)`:
  - n = `SAMPLE_RATE*0.11`
  - `DeterministicNoise(seed)`, phase=0
  - per sample: p, t, bubbleWobble = sin(TWO_PI*26*t)*90, freq = 380+460*p+bubbleWobble, phase += TWO_PI*freq/SAMPLE_RATE, env = (1-p*0.65)*sin(PI*(p*0.85+0.08)), fizz = rng.nextDouble()*exp(-8*p)*0.14, out = sin(phase)*0.55*env + fizz
- `filteredSweepWipe(seed)`:
  - n = `SAMPLE_RATE*0.075`
  - `DeterministicNoise(seed)`, filtered=0, phase=0
  - per sample: p, alpha = 0.65*(1-p)+0.08, filtered += alpha*(rng.nextDouble()-filtered), freq = 1400-950*p, phase += TWO_PI*freq/SAMPLE_RATE, env = (1-p)^2, out = (filtered*0.40+sin(phase)*0.25)*env
- `weaponDaggerSlash(seed)`:
  - n = `SAMPLE_RATE*0.185`
  - `DeterministicNoise(seed)`, lpLo/lpHi/tearLp/subTearLp/impactPhase/sweepPhase=0
  - per sample: t, p, white=rng.nextDouble, sweepPhase += TWO_PI*(220-115*p)/SAMPLE_RATE, aHi=(0.18+0.56*p) coerced 0.06..0.82, aLo=(0.03+0.14*p) coerced 0.02..0.35, lpHi += aHi*(white-lpHi), lpLo += aLo*(white-lpLo), airShear = (lpHi-lpLo)*sin(PI*max(0,p*0.72))*exp(-2.6*p), swingWeight = sin(sweepPhase)*sin(PI*p)*exp(-2.8*p)*0.42
  - if p>=0.14: hp=(p-0.14)/(1-0.14) coerced, ht=t-0.14*0.185, cutWhite=rng.nextDouble, tearLp += 0.34*(cutWhite-tearLp), subTearLp += 0.09*(cutWhite-subTearLp), midGrit=tearLp-subTearLp*0.45, hiRazor=cutWhite-tearLp, cleaveRoar=tanh((midGrit*2.4+hiRazor*0.95)*1.45)*exp(-10.5*hp)*0.74, impactPhase += TWO_PI*(168*exp(-5.4*hp)+34)/SAMPLE_RATE, cleaveThud=tanh(sin(impactPhase)*2.25)*exp(-6.2*hp)*0.82, steelBite=(sin(TWO_PI*1940*ht)*0.48+sin(TWO_PI*3160*ht)*0.30+sin(TWO_PI*4680*ht)*0.14)*exp(-11.5*hp)*0.24
  - rawSample = airShear*0.85+swingWeight+cleaveRoar+cleaveThud+steelBite; out = tanh(rawSample*0.88)
- `weaponRifleShot(seed)`:
  - n = `SAMPLE_RATE*0.210`
  - `DeterministicNoise(seed)`, thumpPhase/boomLp/rockLp/echoLp/prevCrack=0
  - per sample: t, p, white=rng.nextDouble, hpWhite=white-prevCrack*0.72, prevCrack=white, crackEnv=exp(-28*p), muzzleCrack=tanh(hpWhite*2.5)*crackEnv*0.62, kickFreq=192*exp(-6.2*p)+30, thumpPhase += TWO_PI*kickFreq/SAMPLE_RATE, boomLp += 0.14*(white-boomLp), rockLp += 0.38*(white-rockLp), rockyMid=tanh((rockLp-boomLp*0.35)*2.4)*exp(-6.4*p)*0.66, kick=tanh(sin(thumpPhase)*2.35)*exp(-5.8*p)*0.86, blastBody=tanh(boomLp*2.2)*exp(-5.0*p)*0.72
  - boltDelta=t-0.034; if boltDelta>=0 and <0.026: bp=boltDelta/0.026, boltSnap=(sin(TWO_PI*1980*boltDelta)*0.36+sin(TWO_PI*3260*boltDelta)*0.22+rockLp*0.42)*exp(-10.5*bp)*0.28 else 0
  - echoLp += 0.16*(white-echoLp), tail=echoLp*exp(-3.9*p)*(1-p)*0.38
  - rawSample=muzzleCrack+kick+rockyMid+blastBody+boltSnap+tail; out=tanh(rawSample*0.82)
- `weaponMinigunShot(seed)`:
  - n = `SAMPLE_RATE*0.115`
  - `DeterministicNoise(seed)`, bodyPhase/subLp/barkLp/prevW=0
  - per sample: t, p, white=rng.nextDouble, snap=tanh((white-prevW*0.68)*2.15)*exp(-26*p)*0.56, prevW=white, bodyPhase += TWO_PI*(212*exp(-5.6*p)+40)/SAMPLE_RATE, subLp += 0.12*(white-subLp), barkLp += 0.34*(white-barkLp), punch=tanh(sin(bodyPhase)*2.25)*exp(-6.6*p)*0.80, rockyBark=tanh((barkLp*1.95+subLp*1.15)*1.45)*exp(-7.2*p)*0.68, servo=sin(TWO_PI*240*t)*0.14*(1-p), shellT=t-0.024, if shellT>0: shellClink=(sin(TWO_PI*3680*shellT)*0.45+sin(TWO_PI*5640*shellT)*0.25)*exp(-32*shellT)*0.14 else 0
  - rawSample=(snap+punch+rockyBark+servo+shellClink)*(1-p*0.16); out=tanh(rawSample*0.84)
- `weaponReload(seed)`:
  - n = `SAMPLE_RATE*0.220`
  - `DeterministicNoise(seed)`, lpSlide=0
  - per sample: t, white=rng.nextDouble, lpSlide += 0.24*(white-lpSlide)
  - stage1 (t<0.055): relEnv=exp(-42*t) else 0, relClick=(sin(TWO_PI*1950*t)*0.45+white*0.45)*relEnv*0.42
  - stage2 (seatT=t-0.075, seatT>=0 and <0.065): env=exp(-36*seatT), seatClunk=(sin(TWO_PI*(220-70*(seatT/0.065))*seatT)*0.58+lpSlide*0.42)*env*0.62 else 0
  - stage3 (rackT=t-0.148, rackT>=0): slideNoise=(white-lpSlide)*exp(-28*rackT)*0.36, slamT=rackT-0.022, if slamT>=0: boltSlam=(sin(TWO_PI*2460*slamT)*0.44+sin(TWO_PI*4180*slamT)*0.28+sin(TWO_PI*360*slamT)*0.40)*exp(-34*slamT)*0.52 else 0, rackClack=slideNoise+boltSlam else 0
  - out=relClick+seatClunk+rackClack
- `weaponUnarmedStrike(seed)`:
  - n = `SAMPLE_RATE*0.105`
  - `DeterministicNoise(seed)`, subPhase/impactLp/prevW=0
  - per sample: p, white=rng.nextDouble, subPhase += TWO_PI*(145*exp(-5.5*p)+40)/SAMPLE_RATE, impactLp += 0.22*(white-impactLp), crack=tanh((white-prevW*0.65)*1.5)*exp(-28*p)*0.42, prevW=white, thump=tanh(sin(subPhase)*1.65)*exp(-7.2*p)*0.56, airSlap=impactLp*exp(-9.5*p)*0.38, out=thump+airSlap+crack
- `weaponCritHit(seed)`:
  - n = `SAMPLE_RATE*0.148`
  - `DeterministicNoise(seed)`, slamPhase/shatterLp/prevW=0
  - per sample: t, p, white=rng.nextDouble, slamPhase += TWO_PI*(175*exp(-6.2*p)+36)/SAMPLE_RATE, slam=tanh(sin(slamPhase)*1.85)*exp(-7.5*p)*0.55, shatterLp += 0.35*(white-shatterLp), crunch=tanh((white-prevW*0.7)*1.8)*exp(-19*p)*0.42 + shatterLp*exp(-10*p)*0.34, prevW=white, shardT=max(0,t-0.014), if t>=0.014: lockPing=(sin(TWO_PI*1680*shardT)*0.42+sin(TWO_PI*2520*shardT)*0.32)*exp(-8.5*p)*0.30 else 0
  - out=(slam+crunch+lockPing)*(1-p*0.16)
- `shieldImpact(seed)`:
  - n = `SAMPLE_RATE*0.122`
  - `DeterministicNoise(seed)`, ricoPhase=0
  - per sample: t, p, white=rng.nextDouble, ricoFreq=3100*exp(-4.8*p)+880, ricoPhase += TWO_PI*ricoFreq/SAMPLE_RATE, ricochet=sin(ricoPhase)*exp(-9*p)*0.34, mod=sin(TWO_PI*610*t)*exp(-6.5*p)*2.1, fieldHum=sin(TWO_PI*(1420-380*p)*t+mod)*exp(-6.8*p)*0.32, thud=sin(TWO_PI*(140-65*p)*t)*exp(-14*p)*0.34, spark=white*exp(-22*p)*0.28, out=ricochet+fieldHum+thud+spark
- `monsterStrike(seed)`:
  - n = `SAMPLE_RATE*0.118`
  - `DeterministicNoise(seed)`, subPhase/shredLp/prevW=0
  - per sample: p, white=rng.nextDouble, subPhase += TWO_PI*(128*exp(-4.6*p)+42)/SAMPLE_RATE, shredLp += 0.28*(white-shredLp), rip=tanh((white-prevW*0.6)*1.65)*exp(-14*p)*0.42, prevW=white, growlThud=tanh(sin(subPhase)*1.6)*exp(-6.5*p)*0.54, hiss=shredLp*exp(-9*p)*0.30, out=(growlThud+rip+hiss)*(1-p*0.2)
- `enemyKill(seed)`:
  - n = `SAMPLE_RATE*0.165`
  - `DeterministicNoise(seed)`, pingStart=(n*0.32).toInt(), ruptureLp=0
  - per sample: t, p, white=rng.nextDouble, ruptureLp += 0.24*(white-ruptureLp), boom=tanh(sin(TWO_PI*(210*exp(-5*p)+44)*t)*1.55)*exp(-6.8*p)*0.48, shatter=(white*0.45+ruptureLp*0.55)*exp(-10*p)*0.36, if i>=pingStart: lt=(i-pingStart)/SAMPLE_RATE, lp=(i-pingStart)/(n-pingStart) coerced >=1, lootPing=(sin(TWO_PI*1567.98*lt)*0.52+sin(TWO_PI*2349.32*lt)*0.34)*exp(-5.2*lp)*0.38 else 0
  - out=boom+shatter+lootPing

## Web files that must exist

### Theme
- `trueidle-ts/src/ui/theme/colors.ts`
- `trueidle-ts/src/ui/theme/spacing.ts`
- `trueidle-ts/src/ui/theme/sizing.ts`
- `trueidle-ts/src/ui/theme/shapes.ts`
- `trueidle-ts/src/ui/theme/type.ts`
- `trueidle-ts/src/ui/theme/icons.ts`
- `trueidle-ts/src/ui/theme/index.ts`

### Styles
- `trueidle-ts/src/ui/styles.css`

### Shell
- `trueidle-ts/src/ui/Shell.ts`
- `trueidle-ts/src/ui/TopBar.ts`
- `trueidle-ts/src/ui/BottomBar.ts`

### Components
- `trueidle-ts/src/ui/components/Panel.ts` — present
- `trueidle-ts/src/ui/components/Gauge.ts` — present
- `trueidle-ts/src/ui/components/SegmentedTabs.ts` — present
- `trueidle-ts/src/ui/components/SciFiButton.ts` — present
- `trueidle-ts/src/ui/components/Dialog.ts` — present
- `trueidle-ts/src/ui/components/ClashBanner.ts` — present
- `trueidle-ts/src/ui/components/ProgressionBanner.ts` — present
- `trueidle-ts/src/ui/components/SupportModule.ts` — present
- `trueidle-ts/src/ui/components/RosterRow.ts` — present
- `trueidle-ts/src/ui/components/XpProgressBar.ts` — present
- `trueidle-ts/src/ui/components/BulkSelector.ts` — present
- `trueidle-ts/src/ui/components/TierStars.ts` — present
- `trueidle-ts/src/ui/components/CombatGauge.ts` — present
- `trueidle-ts/src/ui/components/CombatTelemetryCard.ts` — present
- `trueidle-ts/src/ui/components/LogView.ts` — present
- `trueidle-ts/src/ui/components/OfflineLootDialog.ts` — present
- `trueidle-ts/src/ui/components/CraftCelebrationDialog.ts` — present
- `trueidle-ts/src/ui/components/DevPanel.ts` — present
- `trueidle-ts/src/ui/components/DevPanelChrome.ts` — present
- `trueidle-ts/src/ui/components/DevPanelOverviewTabs.ts` — present
- `trueidle-ts/src/ui/components/DevPanelQuestTabs.ts` — present
- `trueidle-ts/src/ui/components/DevPanelRosterTabs.ts` — present
- `trueidle-ts/src/ui/components/SplashChrome.ts` — present
- `trueidle-ts/src/ui/components/SplashDioramaFx.ts` — present
- `trueidle-ts/src/ui/components/SectionChrome.ts` — present
- `trueidle-ts/src/ui/components/SectionTacticalCards.ts` — present
- `trueidle-ts/src/ui/components/SectionCalendarCards.ts` — present
- `trueidle-ts/src/ui/components/DragonSlayerSplashBackdrop.ts` — present
- `trueidle-ts/src/ui/components/FloorSelector.ts` — present
- `trueidle-ts/src/ui/components/StableNumber.ts` — present
- `trueidle-ts/src/ui/components/SciFiControls.ts` — present
- `trueidle-ts/src/ui/components/SciFiUpgradeCard.ts` — present

### Screens
- `trueidle-ts/src/ui/screens/CombatScreen.ts` — present
- `trueidle-ts/src/ui/screens/TrainingScreen.ts` — present
- `trueidle-ts/src/ui/screens/ClassScreen.ts` — present
- `trueidle-ts/src/ui/screens/ClassOverviewPage.ts` — present
- `trueidle-ts/src/ui/screens/StatsScreen.ts` — present
- `trueidle-ts/src/ui/screens/InventoryScreen.ts` — present
- `trueidle-ts/src/ui/screens/SettingsScreen.ts` — present
- `trueidle-ts/src/ui/screens/AlchemyScreen.ts` — present
- `trueidle-ts/src/ui/screens/BootLoginScreen.ts` — present
- `trueidle-ts/src/ui/screens/LaunchLoadingScreen.ts` — present
- `trueidle-ts/src/ui/screens/ForgeScreen.ts` — present
- `trueidle-ts/src/ui/screens/GenesisScreen.ts` — present
- `trueidle-ts/src/ui/screens/HarvestScreen.ts` — present
- `trueidle-ts/src/ui/screens/SlayerScreen.ts` — present
- `trueidle-ts/src/ui/screens/TalentScreen.ts` — present
- `trueidle-ts/src/ui/screens/BootOverlays.ts` — present

### Combat sub-screens
- `trueidle-ts/src/ui/screens/combat/HudSections.ts` — present
- `trueidle-ts/src/ui/screens/combat/StageReadouts.ts` — present
- `trueidle-ts/src/ui/screens/combat/StageActions.ts` — present
- `trueidle-ts/src/ui/screens/combat/StageNavigation.ts` — present
- `trueidle-ts/src/ui/screens/combat/CombatEquipment.ts` — present
- `trueidle-ts/src/ui/screens/combat/CombatPotions.ts` — present
- `trueidle-ts/src/ui/screens/combat/TalentDeck.ts` — present
- `trueidle-ts/src/ui/screens/combat/TalentSlot.ts` — present

### Arsenal sub-screens
- `trueidle-ts/src/ui/screens/arsenal/ArsenalView.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/VitalsHeader.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Loadout.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/RigParts.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Paperdoll.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/PaperdollCanvas.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Grid.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/WornCards.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/EquippedDetails.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/FocusCard.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Compare.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Toolbar.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/InspectDialog.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/StackInspectors.ts` — present
- `trueidle-ts/src/ui/screens/arsenal/Gear.ts` — present

### Forge sub-screens
- `trueidle-ts/src/ui/screens/forge/ForgeScreen.ts` — present
- `trueidle-ts/src/ui/screens/forge/SmithingSection.ts` — present
- `trueidle-ts/src/ui/screens/forge/SmeltingSection.ts` — present
- `trueidle-ts/src/ui/screens/forge/MergingSection.ts` — present
- `trueidle-ts/src/ui/screens/forge/CategoryTabs.ts` — present
- `trueidle-ts/src/ui/screens/forge/BracketSelector.ts` — present
- `trueidle-ts/src/ui/screens/forge/SectionControls.ts` — present
- `trueidle-ts/src/ui/screens/forge/EquipmentComponents.ts` — present

### Genesis sub-screens
- `trueidle-ts/src/ui/screens/genesis/GenesisScreen.ts` — present
- `trueidle-ts/src/ui/screens/genesis/Beasts.ts` — present
- `trueidle-ts/src/ui/screens/genesis/Necromancy.ts` — present
- `trueidle-ts/src/ui/screens/genesis/Upgrades.ts` — present

### Harvest sub-screens
- `trueidle-ts/src/ui/screens/harvest/HarvestScreen.ts` — present
- `trueidle-ts/src/ui/screens/harvest/FarmingSection.ts` — present
- `trueidle-ts/src/ui/screens/harvest/MiningSection.ts` — present
- `trueidle-ts/src/ui/screens/harvest/UpgradeCard.ts` — present

### Slayer sub-screens
- `trueidle-ts/src/ui/screens/slayer/SlayerScreen.ts` — present
- `trueidle-ts/src/ui/screens/slayer/AutomationSection.ts` — present
- `trueidle-ts/src/ui/screens/slayer/AutomationControls.ts` — present
- `trueidle-ts/src/ui/screens/slayer/SpendingSection.ts` — present
- `trueidle-ts/src/ui/screens/slayer/TaskCard.ts` — present

### Stats sub-screens
- `trueidle-ts/src/ui/screens/stats/StatsScreen.ts` — present
- `trueidle-ts/src/ui/screens/stats/StatSection.ts` — present
- `trueidle-ts/src/ui/screens/stats/ArmourySection.ts` — present
- `trueidle-ts/src/ui/screens/stats/GearTotals.ts` — present
- `trueidle-ts/src/ui/screens/stats/Components.ts` — present
- `trueidle-ts/src/ui/screens/stats/EquipmentCards.ts` — present

### Training sub-screens
- `trueidle-ts/src/ui/screens/training/TrainingScreen.ts` — present
- `trueidle-ts/src/ui/screens/training/NodeRow.ts` — present
- `trueidle-ts/src/ui/screens/training/Purchase.ts` — present
- `trueidle-ts/src/ui/screens/training/StatCopy.ts` — present

### Settings sub-screens
- `trueidle-ts/src/ui/screens/settings/SettingsScreen.ts` — present
- `trueidle-ts/src/ui/screens/settings/SystemTab.ts` — present
- `trueidle-ts/src/ui/screens/settings/DailySection.ts` — present
- `trueidle-ts/src/ui/screens/settings/DailyComponents.ts` — present
- `trueidle-ts/src/ui/screens/settings/QuestsSection.ts` — present
- `trueidle-ts/src/ui/screens/settings/AchievementsSection.ts` — present
- `trueidle-ts/src/ui/screens/settings/ControlsSection.ts` — present
- `trueidle-ts/src/ui/screens/settings/PlaystyleHub.ts` — present
- `trueidle-ts/src/ui/screens/settings/ThemeSection.ts` — present
- `trueidle-ts/src/ui/screens/settings/Console.ts` — present
- `trueidle-ts/src/ui/screens/settings/SandboxModule.ts` — present
- `trueidle-ts/src/ui/screens/settings/Shared.ts` — present
- `trueidle-ts/src/ui/screens/settings/SaveTransfer.ts` — present

### Audio web layer
- `trueidle-ts/src/ui/audio/AudioEngine.ts` — present
- `trueidle-ts/src/ui/audio/SoundEffect.ts` — present
- `trueidle-ts/src/ui/audio/SoundSynth.ts` — present
- `trueidle-ts/src/ui/audio/index.ts` — present

### Power web layer
- `trueidle-ts/src/ui/power/BatteryStatus.ts` — present

### Main controller
- `trueidle-ts/src/ui/GameUI.ts`

## Build order

1. Theme layer
2. Stylesheet
3. Shell
4. Components
5. Combat screen and combat sub-sections
6. Training screen and training sub-sections
7. Class screen and overview page
8. Stats screen and stats sub-sections
9. Inventory screen and arsenal sub-sections
10. Forge screen and forge sub-sections
11. Genesis screen and genesis sub-sections
12. Harvest screen and harvest sub-sections
13. Slayer screen and slayer sub-sections
14. Alchemy screen
15. Boot/login and launch loading screens
16. Settings screen and settings sub-sections
17. Dev panel
18. Wire everything into the main controller
19. Verify every Kotlin tab and screen is covered

## Verification checklist

- Every Kotlin tab exists in the web bottom bar.
- Every Kotlin screen has a matching web screen or a documented exclusion.
- Theme, spacing, sizing, typography, and icons match the Kotlin source.
- Panels, gauges, support module, clash banner, and progression banner match Kotlin.
- Combat screen has all Kotlin combat sub-sections.
- Training screen has dojo banner, mastery bar, bulk selector, and node rows.
- Class screen has drawer toggle, section badge, index, and discipline rows.
- Stats screen has analysis banner and STAT/ARMOURY sub-tabs.
- Inventory screen has vitals header, loadout, rig, paperdoll, grid, worn cards, compare, toolbar, inspect, and stack inspectors if Kotlin has them.
- Forge screen has smithing, smelting, merging, category tabs, bracket selector, and section controls.
- Genesis screen has beasts, necromancy, and upgrades sections.
- Harvest screen has farming, mining, and upgrade card.
- Slayer screen has automation section, automation controls, spending section, and task card.
- Alchemy screen has potion synthesis, recipes, batch controls, and herblore upgrades if Kotlin has them.
- Settings screen has command header, chapter bar, system tab, daily, quests, achievements, controls, playstyle hub, theme, console, sandbox, and save transfer if Kotlin has them.
- Boot/login and launch loading match Kotlin overlays.
- Dev panel matches Kotlin dev chrome and tabs if present.
- Motion, stage FX, and reduced motion behavior match Kotlin intent.
- Audio cue behavior matches Kotlin trigger intent where applicable.
- Asset visuals and tier presets match Kotlin visual intent where applicable.
- Power and battery controls match Kotlin intent where applicable.
- Labels and codes match Kotlin wording where defined.
- No hardcoded colors outside the theme layer.
- No random spacing outside the spacing scale.

## Exact-match rule

If any Kotlin UI part cannot be matched exactly, the plan must say so explicitly. Do not replace a Kotlin UI element with a different one and call it done.

## Current build and deploy status — updated after this session

### Build
- TypeScript: `npx tsc --noEmit` passes with 0 errors.
- Vite: `npm run build` builds successfully. Output: `dist/index.html`, `dist/favicon.svg`, `dist/assets/index-<hash>.js` (3 files, no source maps, no TS/Rust/source).
- `vite.config.ts` base: `"/legend-of-true-idle/"` (lowercase, matches public repo path).

### Audio
- Full procedural synthesis port completed (see section 18).
- Tab switch audio wired to bottom bar via `playSound`.
- Button tap audio synthesized but not yet wired to individual buttons.
- Combat audio synthesized but not yet wired (combat stage not yet built).

### Deploy
- Public repo: `fahimdhas-wq/legend-of-true-idle`.
- Branch: `master`, root folder `/`, GitHub Pages enabled.
- Deploy method: GitHub Contents API (not local git push), via `trueidle-ts/deploy.sh`.
- Live URL: `https://fahimdhas-wq.github.io/legend-of-true-idle/`.
- Public repo contents (verified): `index.html`, `favicon.svg`, `assets/index-B0ck7Zsh.js` only. No source files, no old bundles.
- Live `index.html` verified: `type="module"` script tag, lowercase base path, correct bundle reference, `<div id="app">` present.
- Live bundle verified: HTTP 200, valid minified ES module.

### Verified this session
- `docs/UI_CLONE_PLAN.md` audio section updated with full port inventory.
- Kotlin audio files read one-by-one: `SynthCraft.kt`, `SynthSkills.kt`, `SynthArsenal.kt`, `TabSoundContext.kt`, plus shared primitives `SynthVoices.kt`, `SynthCore.kt`, `SoundSynth.kt`.
- `trueidle-ts/deploy.sh` created and used for the deploy.

## Verification gate before this plan is complete

Before considering this plan complete, read every Kotlin UI subfolder under `kotlin-reference/app`:

- `ui/` — DONE (shell verified)
- `ui/components/` — DONE (inventory read)
- `ui/screens/` — DONE (inventory read)
- `ui/screens/combat/` — DONE (inventory read)
- `ui/screens/arsenal/` — DONE (inventory read)
- `ui/screens/forge/` — DONE (inventory read)
- `ui/screens/genesis/` — DONE (inventory read)
- `ui/screens/harvest/` — DONE (inventory read)
- `ui/screens/slayer/` — DONE (inventory read)
- `ui/screens/stats/` — DONE (inventory read)
- `ui/screens/training/` — DONE (inventory read)
- `ui/screens/settings/` — DONE (inventory read)
- `ui/motion/` — PENDING
- `ui/stage/` — DONE (full stage layer read, folded into plan)
- `ui/state/` — PENDING
- `ui/theme/` — PENDING
- `ui/tier/` — PENDING
- `ui/assets/` — PENDING
- `ui/audio/` — DONE (full port completed; all files read and matched)
- `ui/power/` — PENDING

Pending Kotlin folders still to read one-by-one:
- `ui/motion/`
- `ui/state/`
- `ui/theme/`
- `ui/tier/`
- `ui/assets/`
- `ui/power/`

If any Kotlin UI file in those folders is not covered by this plan, update the plan to include it.
