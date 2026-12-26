# KOTLIN_CODEBASE.md

## Purpose

This doc is the Kotlin source of record checklist for the TrueIdle port.

## Current status in this workspace

The Kotlin tree is now reachable.

- The Kotlin source lives in `fahimdhas-wq/idle-v1`.
- A second remote `kotlin-source` was added here.
- `kotlin-source/main` was fetched into this object store.
- `kotlin-reference/` is now a real directory on disk, checked out from `kotlin-source/main:app/src/main/java/com/aistudio/trueidle`.
- The old gitlink commit `8cfaf1f229ba21ef0c91c7c203cf41a14c6bbd21` is now reachable as `kotlin-source/main`.
- 283 Kotlin files are on disk under `kotlin-reference/`.

Top-level Kotlin package layout on disk:

- `kotlin-reference/MainActivity.kt`
- `kotlin-reference/TrueIdleApplication.kt`
- `kotlin-reference/core/`
- `kotlin-reference/data/`
- `kotlin-reference/engine/`
- `kotlin-reference/model/`
- `kotlin-reference/runtime/`
- `kotlin-reference/ui/`
- `kotlin-reference/viewmodel/`

## Model files read for the first subsystem

- `model/GameState.kt`
- `model/PlayerState.kt`
- `model/Monster.kt` (nested in PlayerState.kt)
- `model/InventoryItem.kt` (nested in PlayerState.kt)
- `model/ActiveBuff.kt` (nested in PlayerState.kt)
- `model/CombatState.kt`
- `model/Talent.kt` (nested in CombatState.kt)
- `model/TalentState.kt` (nested in CombatState.kt)
- `model/SlayerTask.kt` (nested in CombatState.kt)
- `model/SlayerState.kt` (nested in CombatState.kt)
- `model/ArmoryState.kt`
- `model/DisciplineUpgrade.kt` (nested in ArmoryState.kt)
- `model/Achievement.kt` (nested in ArmoryState.kt)
- `model/CraftCelebration.kt` (nested in ArmoryState.kt)
- `model/Forging.kt`
- `model/SmeltingBatch.kt` (nested in Forging.kt)
- `model/ForgeState.kt` (nested in Forging.kt)
- `model/HarvestState.kt`
- `model/Plot.kt` (nested in HarvestState.kt)
- `model/MiningVein.kt` (nested in HarvestState.kt)
- `model/NecromancyState.kt`
- `model/Beast.kt` (nested in ArmyState.kt)
- `model/Minion.kt` (nested in ArmyState.kt)
- `model/BeastTamingState.kt`
- `model/EssenceState.kt`
- `model/TrainingState.kt`
- `model/TrainingNode.kt` (nested in TrainingState.kt)
- `model/ProgressionState.kt`
- `model/LogEntry.kt` (nested in ProgressionState.kt)
- `model/LootItem.kt` (nested in ProgressionState.kt)
- `model/OfflineLoot.kt` (nested in ProgressionState.kt)
- `model/PromotionState.kt`
- `model/SaveMeta.kt` (nested in ProgressionState.kt)
- `model/LifetimeStats.kt` (nested in ProgressionState.kt)
- `model/DailyLoginState.kt` (nested in ProgressionState.kt)
- `model/QuestState.kt`
- `model/QuestCounters.kt` (nested in QuestState.kt)
- `model/QuestEntryState.kt` (nested in QuestState.kt)
- `model/QuestPeriodState.kt` (nested in QuestState.kt)
- `model/SettingsState.kt`
- `model/DisplaySettings.kt` (nested in SettingsState.kt)
- `model/AutomationSettings.kt` (nested in SettingsState.kt)
- `model/PotionSettings.kt` (nested in SettingsState.kt)
- `model/DevSettings.kt` (nested in SettingsState.kt)
- `model/SandboxStart.kt`
- `model/SlayerAutomation.kt`

## Save files read for the first subsystem

- `data/Migrations.kt`
- `data/SaveStore.kt`
- `data/SaveRepository.kt`

## What this file is now

This file is now a real checklist, not just a template. It lists the Kotlin files that exist on disk and have been read for the model and save subsystem.

It should be updated after each subsystem is ported, with the TS and Rust files that match each Kotlin file.

## Current recommendation

Use this file as the source list for the clone port. Read a Kotlin file, then port its behavior into TS and/or Rust, then record the matching files here.
