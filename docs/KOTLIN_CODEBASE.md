# KOTLIN_CODEBASE.md

## Purpose
This doc anchors Rust (`trueidle-engine/`) and TypeScript (`trueidle-ts/`) parity against the Kotlin source of record. The Kotlin tree under `app/src/main/java/com/aistudio/trueidle` is the alignment truth for stage hierarchy, balance constants, XP curves, combat math, combat speed, crafting/forge/alchemy, slayer, quests, achievements, save shape, and offline simulation. This file is the full codebase verification checklist.

## Verification status (checked twice)
- core/: `ItemCatalog.kt`, `XpCurves.kt`, `CombatMath.kt`, `CombatSpeed.kt`, `StageHierarchy.kt`, `ForgingCatalog.kt`, `Equipment.kt`, `GameCaps.kt`, `StageRules.kt`, `SlayerMath.kt`, `TierConfig.kt`, `ContentCatalog.kt`, `MinionCatalog.kt`
- engine/: `GameEngine.kt`, `CraftingSystem.kt`, `CombatResolution.kt`, `OfflineEngine.kt`, `QuestSystem.kt`, `AchievementSystem.kt`, `SmeltingSystem.kt`, `BarMergeSystem.kt`, `SlayerSystem.kt`, `OfflineClaimSystem.kt`, `Balance.kt`, `ProgressionSystem.kt`
- model/: `GameState.kt`, `ArmoryState.kt`, `PlayerState.kt`, `Forging.kt`, `QuestState.kt`, `SlayerAutomation.kt`, `ProgressionState.kt`
- data/: `SaveRepository.kt`, `SaveStore.kt`, `Migrations.kt`
- ui/: `AlchemyScreen.kt`, `ForgeScreen.kt`, `BulkSelector.kt`
- viewmodel/: `GameViewModel.kt`
- runtime/: `BackgroundRunService.kt`
- Note: `Balance.kt` is in `engine/Balance.kt`, not `core/Balance.kt`

## Double check summary
- Read each checked Kotlin file in isolation to confirm no drift from the earlier summary.
- Re-ran both gates after the read pass: `cd trueidle-engine && cargo test --no-run` passed, `cd trueidle-ts && npx tsc --noEmit` passed.
- Confirmed the unchecked Kotlin surface list is smaller than at start; the rest is sequentially left.

## Exact Kotlin truth for subsystems already ported

### Save envelope and persistence (`data/`)
- `SaveRepository` is the persistence boundary; engine and ViewModel depend on it, not on `FileSaveRepository`.
- `FileSaveRepository` encodes `GameState` as JSON, wraps it in `SaveEnvelope { format, schema, savedWallMs, crc32, payload }`, CRC32s the payload, swaps slots (`slot` -> `slot.prev`), and never throws into the game loop.
- `NoOpSaveStore` is an in-memory store used when only the pure codec is needed (export/import, tests).
- `SaveEnvelope` fields: `format = "true-idle"`, `schema = Migrations.CURRENT_SCHEMA`, `savedWallMs`, `crc32`, `payload`.
- `Migrations.CURRENT_SCHEMA = 1`.
- `Json` config: `ignoreUnknownKeys = true`, `encodeDefaults = true`, `isLenient = true`, `coerceInputValues = true`.
- `decode()` handles two shapes: a `SaveEnvelope` JSON object (schema > CURRENT_SCHEMA rejected), or a bare `GameState`-shaped object treated as schema 0, then `Migrations.apply(...)` runs before decoding into `GameState`.
- `encode()` stores `state.meta.savedWallMs` into the envelope `savedWallMs`.
- `crc()` is CRC32 of the UTF-8 payload bytes, formatted as 8 hex digits, zero-padded.

### Migrations (`data/Migrations.kt`)
- `CURRENT_SCHEMA = 1`.
- `OLD_TO_NEW_KEYS = mapOf("gathering" to "harvest", "crafting" to "armory", "sanctified" to "essence")`.
- `migrateV0ToV1`:
  - Renames old discipline keys into new ones if the new key is absent.
  - Recomputes ATK/DEF for crafted equipment from `statDesc` text (`+N` regex) and slot type; weapons/armor use parsed stat or `tier * 12.0` / `tier * 8.0`; rings/amulets use `item["atk"/"def"]` or `tier * 3.0`.
  - Recomputes `nextId` from max of `meta.nextId`, highest numeric suffix across inventory/beasts/necro-army ids, highest log id + 1, and 100.
  - Maps `meta.agentName` onto `meta.playerName` when `playerName` is absent.
  - Removes `lastSaveTimestamp`, `totalKills`, `rank`.
- `migrateTrainingNodeKeys`: renames `rank` -> `level` and `maxRank` -> `maxLevel` on every training node, keeping an already-written `level`/`maxLevel`.
- `migrateSlayerAutomation`:
  - Merges legacy `autoRunTarget` into `slayer.automation`.
  - Strategy inference: `autoRerollAlways == true` -> `MAXIMUM_RANK`; per-slot overrides present -> `CUSTOM`; else `MAINTAIN_BOARD`.
  - Renames `useCredits` -> `allowGoldSpending`, `autoBuyWithDiamonds` -> `autoCompleteWithDiamonds`, `diamondBudget` -> `diamondBudgetPerContract`.
  - A resting `autoRunTarget >= 0` becomes an enabled Quick Hunt session unless automation is already enabled.
- `migrateForging`: seeds `forge.selectedOre` from the first owned ore that is not coal and not already a bar name.
- `migrateStageHierarchy`: converts old `currentFloor`/`maxUnlockedFloor`/`killsInStage`/`killsRequired` into `stageIndex`/`maxStageIndex`/`killsInStage = 0` using `StageHierarchy.floorStart` and `ENCOUNTERS_PER_FLOOR`.
- `repairBootIdentity`: sets `meta.hasCompletedBootSequence = true` when a player name exists and the flag is absent.

### Game state model (`model/GameState.kt`, `model/ProgressionState.kt`)
- `GameState` is `@Serializable` and carries: `meta`, `lifetime`, `player`, `monster`, `beasts`, `necro`, `harvest`, `armory`, `forge`, `training`, `essence`, `slayer`, `quests`, `talent`, `automation`, `display`, `promotion`, `potionSettings`, `activeBuffs`, `dailyLogin`, `dev`, `inventory`, `logs`, `pendingOfflineLoot`, `pendingCraftCelebration`, `achievements`.
- `ArmoryState` carries `smithingLvl`, `smithingXp`, `herbloreLvl`, `herbloreXp`, `upgrades` (the canonical 8 discipline upgrades), and `discoveredRecipes: Set<String>`.
- `Achievement` carries `id`, `title`, `desc`, `progress`, `target`, `isUnlocked`, `isClaimed`, `rewardGold`, `rewardDiamonds`, `category`.
- `CraftCelebration` carries `itemName`, `tier`, `slot`, `statDesc`.
- `SaveMeta` carries `savedWallMs`, `savedElapsedMs`, `bootCount`, `nextId`, `playerName`, `hasCompletedBootSequence`; `DEFAULT_PLAYER_NAME = "Hero"`.
- `LifetimeStats` carries `totalKills`, `oresMined`, `herbsHarvested`, `beastsTamed`, `forged`, `brewed`, `defeats`, `playTimeSeconds`, `slayerMissions`, `rerolls`, `diamondsSpent`.
- `OfflineLoot` carries `timeAwaySeconds`, `kills`, `goldEarned`, `xpEarned`, `bonesEarned`, `playerLevelsGained`, `talentPointsGained`, `floorsGained`, `startFloor`, `finalFloor`, `startStage`, `finalStage`, `stagesGained`, `stagesLost`, `killsInStage`, `efficiency`, `capApplied`, `killsPerHour`, `goldPerHour`, `xpPerHour`, `items`, `beastsTamed`, `farmingGainsSummary`, `miningGainsSummary`, `dropsSummary`, `timelineLog`, `rawAwaySeconds`, `effectiveSeconds`, `faithEarned`, `faithDrained`, `bossKills`, `floorsLost`, `slayerKills`, `aegisCoveragePct`, `dps`, `xpMultiplier`.
- `DailyLoginState` carries `lastClaimWallMs`, `lastSprintClaimEpochDay`, `lastCalendarClaimEpochDay`, `sprint7ClaimedDays`, `calendar30ClaimedDays`, `totalLogins`, `lastLoginEpochDay`.
- `PromotionState` carries `tier`, `maxTier = 20`, `tierName`, `requiredFloor`, `requiredGearScore`, `bonusPercent`.
- The default `GameState` inventory includes starter gear (Rifle/Vest/Blade/Visor/Node I/Node II), two potions (Minor Health Flask, Mana Infusion Tonic), Copper Ore and Healing Herb, plus two starter log entries.

### Discipline upgrades (`model/ArmoryState.kt`)
- `DisciplineUpgrade` carries `id`, `name`, `description`, `rank`, `maxRank = 10`, `baseCost = 100L`, `costMultiplier = 1.5`, `costCurrency = "GOLD"` (also `"FAITH"`, `"BONE"`, `"SLAYER"`).
- `ArmoryState.upgrades` canonical list:
  - `forge_quality` "Molecular Tempering" +12% ATK & DEF on forged equipment
  - `resource_saving` "Alloy Recycling" 12% chance to conserve crafting materials
  - `nano_reinforce` "Nano-Alloy Reinforcement" +10% Gear VIT & Armor DEF effectiveness
  - `alchemy_potency` "Nanite Catalyst" +25% potion healing & regen potency
  - `herb_yield` "Herbal Yield Mastery" +15% extra herb yield when harvesting
  - `herb_conservation` "Catalyst Conservation" +10% chance to retain herbs during brewing
  - `elixir_longevity` "Elixir Longevity" +20% extended potion buff duration & efficiency
  - `botanical_transmutation` "Botanical Transmutation" +2 Faith & Essence when brewing
- `CraftCelebration` is the pending first-time craft toast.

### Forging model (`model/Forging.kt`)
- `SmeltingBatch` carries `ore`, `bars = ForgingCatalog.BARS_PER_BATCH`, `remainingSeconds = ForgingCatalog.SMELT_SECONDS`.
- `ForgeState` carries `selectedOre`, `batches`, `smeltingUpgrades`, `mergeUpgrades`, `autoSmelt`, `autoMerge`, `autoCraft`, `autoCraftTier = 1`, `barsSmelted`, `mergesDone`.

### Slayer automation model (`model/SlayerAutomation.kt`)
- `SlayerAutomationStrategy` enum: `QUICK_HUNT`, `MAINTAIN_BOARD`, `MAXIMUM_RANK`, `CUSTOM`.
- `SlayerAutomationStatus` enum: `OFF`, `RUNNING`, `TARGET_SECURED`, `NO_TARGET`, `NOTHING_ENABLED`, `BLOCKED_GOLD`, `BLOCKED_DIAMONDS`.
- `SlayerSlotPlan` carries `index`, `taskId`, `tierRank`, `targetRank`, `isCompleted`; derived `needsReroll` and `targetMet`.
- `SlayerAutomationAction` sealed interface: `Reroll(slotIndex, taskId)`, `CompleteWithDiamonds(slotIndex, taskId, cost)`, `QuickHuntSatisfied`.
- `SlayerAutomationSettings` defaults: `enabled = false`, `strategy = MAINTAIN_BOARD`, `quickHuntTargetRank = SLOT_INHERIT`, `globalTargetRank = SLOT_INHERIT`, `slotTargetRanks = List(MAX_TASKS) { SLOT_INHERIT }`, `autoReroll = true`, `allowGoldSpending = false`, `goldReserve = 0L`, `goldBudgetPerAction = 0L`, `autoCompleteWithDiamonds = false`, `diamondReserve = 0L`, `diamondBudgetPerContract = 0L`, `diamondSessionBudget = 0L`, `intervalMs = DEFAULT_INTERVAL_MS = 500`, `actionsThisSession = 0L`, `diamondsSpentThisSession = 0L`.
- `SLOT_INHERIT = -1`, `MIN_INTERVAL_MS = 200`, `MAX_INTERVAL_MS = 5000`.
- `SlayerAutomationPolicy` is pure: `unlockedRank`, `targetForSlot`, `hasTarget`, `slotPlans`, `rerollCostNow`, `canAffordReroll`, `completionCost`, `canCompleteWithDiamonds`, `nextAction(cursor = 0)`, `status`.
- `nextAction` priority: Quick Hunt target check first, then diamond completion scan, then reroll scan; round-robin from `cursor.mod(count)`.

### Quest model (`model/QuestState.kt`)
- `QuestCounters` carries `kills`, `ores`, `herbs`, `beasts`, `forged`, `brewed`, `slayerMissions`, `rerolls`, `diamondsSpent`, `playSeconds`, `maxFloor`, `promotions`, `minions`, `heroLevel`, `gearScore`.
- `QuestEntryState` carries `id`, `progress`, `baselineValue`, `isClaimed`.
- `QuestPeriodState` carries `periodKey`, `baseline`, `quests`.
- `QuestState` carries `daily`, `weekly`, `monthly`, `repeated`.

### Balance table (`engine/Balance.kt`)
- Offline: `OFFLINE_CAP_MS = GameCaps.OFFLINE_CAP_HOURS * 3600_000L`, `OFFLINE_MIN_AWAY_MS = 5000L`, `OFFLINE_EFFICIENCY = GameCaps.OFFLINE_EFFICIENCY_PCT / 100.0`.
- Combat: `RECOVERY_SECONDS = 3.0`, `AUTO_POTION_COOLDOWN_SECONDS = 1.0`, `MONSTER_TOUGHNESS = 1.5`, `MONSTER_SPIKE_AFTER_FLOOR = 5`, `LATE_FLOOR_DAMAGE_MULTIPLIER = 1.40`, `LATE_FLOOR_ARMOR_MULTIPLIER = 1.20`.
- Adaptive difficulty: `FLOOR_DIFFICULTY_CAP_BASE = 1.0`, `FLOOR_DIFFICULTY_CAP_PER_FLOOR = 0.04`, `FLOOR_DIFFICULTY_CAP_MAX = 2.5`, `TARGET_SECONDS_TO_KILL = 6.0`, `TARGET_SECONDS_TO_SURVIVE = 30.0`, `RESPAWN_GAP_SECONDS = 0.5`, `RETREAT_FAILURE_THRESHOLD = 3`, `AEGIS_DRAIN_PER_SEC = 0.5`, `AEGIS_DAMAGE_REDUCTION = GameCaps.AEGIS_DAMAGE_REDUCTION`.
- `faithDrainMultiplier(rank) = (1.0 - 0.15 * rank).coerceAtLeast(0.2)`.
- Caps: `BEAST_CAP = GameCaps.BEAST`, `MINION_CAP = GameCaps.MINION`, `LOG_CAP = GameCaps.LOG`, `MAX_FLOOR = GameCaps.MAX_FLOOR`, `MAX_STAGE = GameCaps.MAX_STAGE`, `RESERVED_ID_FLOOR = GameCaps.RESERVED_ID_FLOOR`.
- XP curves: `classXpReq`, `skillXpReq`, `farmingClassXpReq`, `farmingSkillXpReq`, `miningClassXpReq`, `miningSkillXpReq`, `slayerXpReq`, `playerXpReq`, `talentProficiencyReq` all delegate to `XpCurves`.
- Cost formulas: `upgradeCost(upgrade) = UpgradeCosts.nextRank(baseCost, rank, costMultiplier)`, `smiteUpgradeCost(smiteLevel) = UpgradeCosts.smite(smiteLevel)`, `talentManaCost(talentId) = TalentMath.manaCost(talentId)`.
- Minions: `minionTypeFor`, `minionDps`, `minionCost` delegate to `MinionCatalog`; `MINION_SOAK = MinionCatalog.SOAK`.
- Stages: `REWARD_DIVISOR = StageHierarchy.ENCOUNTERS_PER_FLOOR / 100.0`, `killsRequiredFor`, `waveKillsFor`, `isBossEncounter`, `stageCreditMultiplier`, and the full monster-name lists (`MOB_NAMES`, `BOSS_NAMES`, `SECTOR_GUARDIAN_NAMES`, `FLOOR_GUARDIAN_NAMES`).
- `difficultyCapFor(depth) = (FLOOR_DIFFICULTY_CAP_BASE + FLOOR_DIFFICULTY_CAP_PER_FLOOR * (safeDepth - 1.0)).coerceAtMost(FLOOR_DIFFICULTY_CAP_MAX)`.
- `expectedPowerFor(stageIndex)`: `base = baseMonster(stageIndex, ENCOUNTER)`, `expectedDps = (base.maxHp + base.maxShield) / TARGET_SECONDS_TO_KILL`, `expectedEhp = base.damage * TARGET_SECONDS_TO_SURVIVE`, result = `(expectedDps * expectedEhp).coerceAtLeast(1.0)`.
- `difficultyMultiplierFor(stageIndex, playerPower)`: ratio = `playerPower / expectedPowerFor(stageIndex)`, <= 1.0 -> 1.0, else `ratio.pow(0.5).coerceAtMost(difficultyCapFor(depth))`.
- `generateMonsterForStage(stageIndex, playerPower, tier)`:
  - base = `baseMonster(stageIndex, tier)`
  - scale = `difficultyMultiplierFor(stageIndex, playerPower)`
  - if scale <= 1.0 return base
  - hp = `base.maxHp * scale`, shield = `base.maxShield * scale`, damage = `base.damage * scale`
- `baseMonster(stageIndex, tier)`:
  - position = `StageHierarchy.position(safeStage)`, depth = `StageHierarchy.depth(safeStage)`
  - name chosen from the tier-specific name lists by index math
  - scale = `1.15.pow(depth - 1.0)`
  - baseHp = `55.0 * scale + depth * 20.0`
  - hpMultiplier by tier: ENCOUNTER 1.0, ZONE_BOSS 4.0, SECTOR_GUARDIAN 6.0, FLOOR_GUARDIAN 8.0
  - finalHp = `baseHp * hpMultiplier * MONSTER_TOUGHNESS`
  - baseDmg = `7.0 * 1.11.pow(depth - 1.0) + depth * 2.8`
  - `spiked = depth > MONSTER_SPIKE_AFTER_FLOOR`
  - damageMultiplier = `if (spiked) LATE_FLOOR_DAMAGE_MULTIPLIER else 1.0`
  - armorMultiplier = `if (spiked) LATE_FLOOR_ARMOR_MULTIPLIER else 1.0`
  - tierDamage by tier: ENCOUNTER 1.0, ZONE_BOSS 2.5, SECTOR_GUARDIAN 2.8, FLOOR_GUARDIAN 3.0
  - finalDmg = `baseDmg * tierDamage * MONSTER_TOUGHNESS * damageMultiplier`
  - shield = `if (tier.isBoss) finalHp * 0.35 else (if (depth > 3.0) finalHp * 0.18 else 0.0)`
  - stageCreditMult = `StageRules.creditMultiplier(depth)`
  - goldMultiplier by tier: ENCOUNTER 1.0, ZONE_BOSS 5.0, SECTOR_GUARDIAN 8.0, FLOOR_GUARDIAN 12.0
  - baseGold = `8.0 * depth * stageCreditMult * goldMultiplier / REWARD_DIVISOR`
  - baseXp = `15.0 * depth * (if (tier.isBoss) 4.0 else 1.0) / REWARD_DIVISOR`
  - returned Monster: `name`, `lvl = ceil(depth).toInt().coerceAtLeast(1)`, hp/maxHp, shield/maxShield, damage, `armor = (depth * 2.2).coerceAtLeast(1.5) * armorMultiplier`, `tag = if (tier.isBoss) "BOSS" else "Normal"`, `isBoss = tier.isBoss`, `goldReward = baseGold.roundToLong().coerceIn(1L, 50_000_000_000L)`, `xpReward = baseXp.roundToLong().coerceAtLeast(1L)`, `killsRequired = StageRules.killsRequiredFor(safeStage)`.
- Promotion: `TIER_NAMES` list of 20, `tierName(tier)`, `requiredFloorFor(tier) = (5 + 6 * (tier - 1)).coerceIn(1, MAX_FLOOR)`, `requiredGearScoreFor(tier) = (tier - 1) * 400`.

### Crafting system (`engine/CraftingSystem.kt`)
- `craftEquipment(current, name, tier, slot, reqBar, reqQty)`:
  - rejects `reqQty <= 0L`
  - rejects when bar not owned or owned < reqQty
  - enforces `automation.craftMaterialUsagePct` reserve: `remainingAfter = owned - reqQty`, `reserve = owned * (100 - usagePct) / 100.0`, refuse if `usagePct > 0 && remainingAfter < reserve`
  - `resource_saving` conserve chance: `random.nextDouble() < (0.12 * recycleRank).coerceAtMost(0.60)`
  - ATK/DEF/VIT: weapon `tier * 12.0`, non-weapon `tier * 8.0` DEF and `tier * 4.0` VIT; `forging_quality` is applied once in `DerivedStats`, not baked into the item
  - statDesc: weapon `"+${atk.toInt()} ATK"`, non-weapon `"+${def.toInt()} DEF, +${vit.toInt()} VIT"`
  - sellValue = `tier * 35L`
  - grants 50 Smithing XP, discovers recipe key `${slot}_${tier}`, sets `pendingCraftCelebration` on first discovery
  - lifetime.forged += 1
  - if `automation.autoEquipBestGear` calls `autoEquip(state)`
- `craftTierSet(current, tier)`:
  - clamped tier `coerceIn(1, TierConfig.size)`
  - loops over `Equipment.GROUPS`, picks first recipe in `RECIPES_BY_GROUP[slot]` matching tier, applies same reserve and conserve logic
  - craftedCount, createdItems, 50 XP per crafted item, discovers each new recipe, sets celebration on first new discovery
  - lifetime.forged += craftedCount
  - if autoEquip, calls it
- `craftHighestPossible(current)`:
  - scans tiers from `TierConfig.size` down to 1 per slot, picks first affordable recipe that respects reserve
  - same conserve logic, same ATK/DEF/VIT/statDesc/sellValue
  - tracks `highestTierCrafted`, grants 50 XP per crafted item
  - peakTierInfo = `TierConfig.forOrdinal(highestTierCrafted)`
  - if autoEquip, calls it
- `brewPotion(current, name, reqHerb, reqQty, batchCount)`:
  - the main truth is the first `brewPotion` body in `CraftingSystem.kt` (the file also contains a legacy second brew snippet after it)
  - recipe from `POTION_RECIPES[name]`, batch `coerceIn(1, BREW_BATCH_LIMIT)`
  - totalHerbCost = `unitHerbCost * batch`
  - herb taken from inventory slot where `category == "Resource"`
  - fails when herb not owned or owned < totalHerbCost
  - `herb_conservation`: `conserveRank > 0 && RandomDGS.sampleRate(0.10 * conserveRank)` reduces deduction by one unitHerbCost
  - adds/increments potion inventory item with `id = "potion_${nextId}"`, `category = "Potion"`, `tier = recipe.tier`, `slot = recipe.effectType`, `statDesc = recipe.effectDesc`, `sellValue = recipe.baseValue`
  - lifetime.brewed += batch
  - herblore XP: `XpCurves.classXp(herbloreLvl).toLong() * batch / 100`
  - `botanical_transmutation`: `transRank * 2L * batch` faith added, logs "ALCHEMY SYNTHESIZED: name x batch (botanical transmutation)."
  - otherwise logs "ALCHEMY SYNTHESIZED: name x batch."
  - returns `ActionOutcome(state, true)`

### Smelting (`engine/SmeltingSystem.kt`)
- `possibleBatches(state, ore, reservePct)`: free bays = `furnaceBays(smeltingUpgrades) - forge.batches.size`, oreEach/coalEach from `ForgingCatalog`, usable = `owned * (1 - keep)` where `keep = reservePct / 100.0`, result = `minOf(free, byOre, byCoal).coerceAtLeast(0)`.
- `start(state, ore, requested, reservePct)`: pays ore and coal up front, creates `SmeltingBatch` list, returns state with batches appended.
- `tick(state, dt)`: advances each bay, delivers bars on completion, logs single vs multi-batch, updates `barsSmelted`.
- `catchUp(state, seconds)`: finishes running bays, then if autoSmelt and automation unlocked, loops loading selected ore and ticking batches, bounded by `guard < 10_000`, uses `automatedBatches` and `reserveForUsage(autoBarUsagePct)`.

### Bar merge (`engine/BarMergeSystem.kt`)
- `maxMerges(state, tier, reservePct)`: uses `ForgingCatalog.affordableMerges` with `MAX_MERGE_BATCH`.
- `merge(state, tier, requested, reservePct)`: consumable from `barAtTier(tier)`, output to `barAtTier(tier + 1)`, ratio from `mergeRatio`, consumes `ratio * count`, adds `count` of next tier, updates `mergesDone`, logs `"BAR MERGE: merged*ratio fromBar -> merged toBar"`.
- `autoMerge(state, reservePct)`: one pass, up to `mergesPerAutomationPass`, scans tiers 1..ceiling-1 for first affordable merge, merges 1 at a time.
- `consume` removes bars by case-insensitive name, excluding equipment.

### Forging catalog (`core/ForgingCatalog.kt`)
- `ORE_PER_BATCH = 10L`, `COAL_PER_BATCH = 2L`, `SMELT_SECONDS = 30.0`, `BARS_PER_BATCH = 1L`, `MIN_ORE_PER_BATCH = 5L`, `MIN_COAL_PER_BATCH = 1L`, `MIN_SMELT_SECONDS = 9.0`.
- `MERGE_BASE_RATIO = 3`, `MERGE_RATIO_CAP = 8`, `MERGE_INPUT_FLOOR = 2L`.
- `BASE_MERGE_CEILING = 3`, `MERGE_CEILING_PER_RANK = 2`.
- `MAX_BAR_TIER = ItemCatalog.ORES.size`.
- Upgrade ids: smelting `smelt_overclock`, `smelt_mass`, `smelt_coal`, `smelt_yield`, `smelt_expansion`, `smelt_automation`; merge `merge_compression`, `merge_batch`, `merge_automation`, `merge_precision`, `merge_research`, `merge_capacity`.
- `SMELT_RECIPES = ItemCatalog.ORES.mapIndexed { index, ore -> SmeltRecipe(ore, barFor(ore), barTier = index + 1) }`.
- Effects:
  - `smeltSeconds = (SMELT_SECONDS * (1.0 - 0.08 * rankOf(smelt_overclock))).coerceAtLeast(MIN_SMELT_SECONDS)`
  - `barsPerBatch = BARS_PER_BATCH + rankOf(smelt_mass)`
  - `orePerBatch = (ORE_PER_BATCH - rankOf(smelt_yield)).coerceAtLeast(MIN_ORE_PER_BATCH)`
  - `coalPerBatch = (COAL_PER_BATCH - rankOf(smelt_coal)).coerceAtMost(MIN_COAL_PER_BATCH)`
  - `furnaceBays = 1 + rankOf(smelt_expansion)`
  - `automatedBatches = rankOf(smelt_automation)`
  - `automationUnlocked = rankOf(smelt_automation) > 0`
  - `mergeRatio(fromTier) = (MERGE_BASE_RATIO + (fromTier - 1)).coerceAtMost(MERGE_RATIO_CAP) - compression - precision/2`, floored at `MERGE_INPUT_FLOOR`
  - `mergeCeiling = (BASE_MERGE_CEILING + MERGE_CEILING_PER_RANK * research).coerceIn(2, MAX_BAR_TIER)`
  - `mergeBatchOptions`: 1, then 10 if rank >= 1, 100 if rank >= 2, MAX_MERGE_BATCH if rank >= 3
  - `MAX_MERGE_BATCH = 1_000_000`
  - `mergesPerAutomationPass = automation + 2 * capacity` where automation = `rankOf(merge_automation)`, capacity = `rankOf(merge_capacity)`
  - `mergeAutomationUnlocked = rankOf(merge_automation) > 0`
  - `affordableMerges(available, tier, mergeUpgrades, ceiling, requested, reservePct)`: rejects tier < 1 or tier+1 > ceiling or tier+1 > MAX_BAR_TIER, ratio < MERGE_INPUT_FLOOR, usable = `available * (100 - reservePct) / 100L`, fits = `usable / ratio`, clamped to requested and Int range.
  - `reserveForUsage(usagePct) = 100 - usagePct.coerceIn(0, 100)`.

### Game engine (`engine/GameEngine.kt`)
- `QUEST_INTERVAL_SECONDS = 1.0`, `FORGE_AUTOMATION_INTERVAL_SECONDS = 0.5`, `FORGE_AUTOCRAFT_INTERVAL_SECONDS = 5.0`.
- `state = ContentCatalog.reconcile(sanitize(initialState))`.
- Inits: `slayerSystem`, `slayerAutomation`, `questSystem`, `ids`, `smelting`, `merging`, `potions`, `harvestSystem`, `lootSystem`, `offlineClaim`, `combat`, `economy`, `crafting`, `progression`, `devTools`.
- `state.slayer.tasks = ensureSlayerTasks(state.slayer.tasks)`, `currentTask = tasks.firstOrNull() ?: state.slayer.currentTask`.
- On init, opens quest boards: `state = questSystem.evaluate(state, nowWallMs()) ?: state`.
- `nowWallMs() = (clock ?: GameClock.SYSTEM).wallMs()`.
- `nowSnapshot() = ClockSnapshot(wallMs(), elapsedMs(), bootCount())`.
- `log(type, text) = LogEntry(ids.next(), text, type, nowWallMs())`.
- `restore(newState)`:
  - `state = ContentCatalog.reconcile(sanitize(newState))`
  - applies notation `applyNotation(state.display.notation).mode.name`
  - re-anchors slayer tasks and currentTask
  - `reseedIds(state)`, resets cooldowns/flags, `slayerAutomation.reset()`, re-evaluates quests
- `snapshotForSave(now)` copies `meta.savedWallMs`, `savedElapsedMs`, `bootCount`, `nextId = ids.current()`.
- `resume(now, lastActiveElapsedMs)`:
  - if `lastActiveElapsedMs != null && <= now.elapsedMs`, re-anchors saved meta by the gap
  - if `pendingOfflineLoot != null`, reanchors and returns (keeps report pending)
  - `awayMs = OfflineEngine.trustedAwayMs(state.meta, now)`
  - if `awayMs < 0 || < OFFLINE_MIN_AWAY_MS`, reanchors and returns
  - `eightHourIdleAlertPending = awayMs >= OFFLINE_CAP_MS`
  - `rawAwayMs = OfflineEngine.trustedAwayMs(state.meta, now, Long.MAX_VALUE)`
  - `computed = OfflineEngine.compute(state, derived, awayMs, OFFLINE_EFFICIENCY, random)`
  - `drainedEssence = drainFaith(state.essence, awayMs)`
  - loot copy: `rawAwaySeconds = maxOf(rawAwayMs, awayMs) / 1000L`, `faithDrained = (state.essence.faith - drainedEssence.faith).coerceAtLeast(0L)`
  - preserves `harvest` (does NOT wipe plots)
  - sets `pendingOfflineLoot = loot`, updates meta, essence
  - `checkDayRollover()`
- `checkDayRollover()`:
  - `currentDay = DailyLoginDetector.currentEpochDay(nowWallMs())`
  - if `daily.lastLoginEpochDay != currentDay`:
    - `isFirstInit = daily.lastLoginEpochDay == -1L`
    - `totalLogins = if (isFirstInit) daily.totalLogins else daily.totalLogins + 1`
    - if not first init, prepends a MILESTONE log "A NEW DAY HAS ARRIVED..." and takes last `LOG_CAP`
- `drainFaith(essence, awayMs)`:
  - if `!essence.aegisActive` return essence
  - rank = `essence.upgrades.firstOrNull { it.id == "faith_preserve" }?.rank ?: 0`
  - mult = `Balance.faithDrainMultiplier(rank)`
  - drain = `(awayMs / 1000.0 * AEGIS_DRAIN_PER_SEC * mult).toLong()`
  - faith = `(essence.faith - drain).coerceAtLeast(0L)`
  - returns essence with `faith`, `faithRemainder = 0.0`, `aegisActive = faith > 0L`
- `claimOfflineLoot()`:
  - loot = `pendingOfflineLoot ?: return state`
  - `state = offlineClaim.claim(state, loot)`
  - if `automation.autoEquipBestGear && loot.items.any { it.isEquipment }` calls `economy.autoEquipBestGear(state, respectManualSlots = true)`
  - `state = tickForgeOffline(loot)`
  - `evaluateAchievements(force = true)`
- `tickForgeOffline(loot)`:
  - seconds = `maxOf(rawAwaySeconds, effectiveSeconds).coerceAtMost(OFFLINE_CAP_MS / 1000L)`
  - if <= 0 return state
  - `state = smelting.catchUp(state, seconds.toDouble())`
  - if `autoMerge && mergeAutomationUnlocked`:
    - passes = `((seconds * 2L).coerceAtMost(200L)).toInt()`
    - keep = `ForgingCatalog.reserveForUsage(usage)`
    - `repeat(passes) { state = merging.autoMerge(state, keep) }`
- `tick(deltaSeconds)`:
  - speed = `state.dev.gameSpeed.coerceIn(DEV_MIN_SPEED, DEV_MAX_SPEED)`
  - combatSpeed = `CombatSpeed.sanitize(state.player.combatSpeed, state.player.lvl)`
  - scaledSeconds = `deltaSeconds * speed`
  - dt = `scaledSeconds.toDouble()`
  - combatDt = `dt * combatSpeed`
  - frame = `Frame(state)`
  - always-runs: `tickPlayTime`, `tickBuffs`, `tickTalentTimers`, `autoTriggerTalents`, `tickRegeneration`, `tickAegisDrain`, `harvestSystem.tick`, `tickDevOverrides`
  - if `player.recoverLeft > 0`: `tickRecovery`, commit, `tickForge`, `tickSlayerAutomation`, `tickQuests`, evaluate achievements if logs nonempty, return
  - if `respawnLeft > 0`: decrease respawnLeft by combatDt, commit, `tickForge`, `tickSlayerAutomation`, `tickQuests`, evaluate achievements if logs nonempty, return
  - `tickCombat`, commit, `tickForge`, `tickSlayerAutomation`, `tickQuests`, evaluate achievements if logs nonempty, return
- `tickForge(dt)`:
  - `smelting.tick(state, dt)`
  - cooldowns: `forgeAutomationCooldown -= dt`, `forgeCraftCooldown -= dt`
  - if `forgeAutomationCooldown > 0` return
  - `forgeAutomationCooldown = FORGE_AUTOMATION_INTERVAL_SECONDS`
  - if `autoSmelt && automationUnlocked`: `smelting.start(state, selectedOre, requested = automatedBatches, reservePct = reserveForUsage(usage))`
  - if `autoMerge && mergeAutomationUnlocked`: `merging.autoMerge(state, reserveForUsage(usage))`
  - if `autoCraft && forgeCraftCooldown <= 0 && canAutoCraft(autoCraftTier)`: `forgeCraftCooldown = FORGE_AUTOCRAFT_INTERVAL_SECONDS`, `crafting.craftTierSet(state, autoCraftTier)`, if completed evaluate achievements
- `canAutoCraft(tier)`: true when `RECIPES_BY_GROUP.values.any { recipes -> recipes.firstOrNull { it.tier == tier }?.let { (counts[it.reqBar] ?: 0.0) >= it.reqQty } != null }`.
- `tickSlayerAutomation(dt) = slayerAutomation.tick(state, dt)`.
- `tickQuests(dt)`: cooldown-based, one evaluation per second.
- `tickBuffs`: decrements `durationRemaining`, removes expired, invalidates derived if changed.
- `autoTriggerTalents`: if not down/respawn, for each active talent with cooldown <= 0 and mana >= cost, applies `TalentSystem.apply`, updates cooldown/duration, invalidates derived.
- `tickDevOverrides`: if `infiniteMana` sets mana to maxMana, if `invulnerable` sets hp/shield to max.
- `tickPlayTime`: accumulates dt, increments `lifetime.playTimeSeconds` per whole second.
- `tickTalentTimers`: `TalentSystem.tickTimers`, invalidates derived.
- `tickRegeneration`: hp/shield/mana regen, capped at max.
- `tickAegisDrain`: accumulates `faithRemainder + AEGIS_DRAIN_PER_SEC * mult * dt`, drains whole, keeps remainder, invalidates derived on activate/deactivate.
- `tickRecovery`: decreases recoverLeft, on 0 resets hp/shield to max and logs "SYSTEMS REBOOTED...".
- `tickCombat = combat.tick(frame, dt)`.
- `grantGatheringSkillXp` helper: loops level ups to `GATHERING_SKILL_MAX_LEVEL`, logs SKILL level-up lines.
- `grantClassXp` helper: loops to `GameCaps.MAX_LEVEL`, logs CLASS level-up lines.
- Crafting/forge/economy/talent/discipline/progression methods are all exposed as `mutate`able actions (see `GameViewModel.kt`).
- `brewPotion(name, reqHerb, reqQty, batchCount = 1)` delegates to `crafting.brewPotion`.
- `nowWallMs()` used by quest evaluation and log timestamps.

### Offline claim (`engine/OfflineClaimSystem.kt`)
- `claim(current, loot)`:
  - `finalStage = loot.finalStage.coerceIn(1, Balance.MAX_STAGE)`
  - monster = `Balance.generateMonsterForStage(finalStage, playerPower(current, DerivedStats.of(current)))`
  - adds loot items to inventory: equipment via `LootTables.createEquipmentItem`, resources via `InventoryOps.add`; counts herbs/ores
  - tames beasts up to `BEAST_CAP`
  - levels up player from `loot.xpEarned`, restores hp/shield/mana on level up
  - slayer kills: credits every active task at once, awards gold/diamonds/faith/bones, slayer XP = `(100L * (1.0 + tierRank * 0.25)).toLong()`, levels up slayer, adds `REROLL_CHARGES_PER_COMPLETION` reroll charges, caps at `SlayerState.MAX_REROLL_CHARGES`, resets `rerollStreak = 0`, ensures new tasks
  - builds new player: gold = `gold + loot.goldEarned + slayerGold`, diamonds += slayerDiamonds, xp/level, stageIndex/finalStage, killsInStage = 0, failuresInRow = 0
  - necro boneEssence += `bonesEarned + slayerBones`, essence faith += `faithEarned + slayerFaith`
  - talent points = `levels + loot.talentPointsGained`
  - lifetime: totalKills, beastsTamed (accepted only), herbsHarvested, oresMined, slayerMissions
  - clears `pendingOfflineLoot`, logs "OFFLINE REPORT PROCESSED: +goldEarned CREDITS, +xpEarned XP, +bonesEarned BONE ESSENCE, +faithEarned FAITH (kills kills)."

### Slayer system (`engine/SlayerSystem.kt`)
- `SlayerSystem(random, ::log)` with `ensure` and task-creation helpers.
- Referenced by `SlayerAutomationController`.

### Progression system (`engine/ProgressionSystem.kt`)
- `summonMinion`, `summonMinionBatch`, `mergeBeasts`, `fuseAllDuplicateBeasts`, `salvageBeasts`, `trainNode`, `trainNodeBulk`.
- Minion summon: cost from `Balance.minionCost`, caps at `MINION_CAP`, grants 20 Necro XP, creates `Minion(id = "minion_${nextId()}", type, count, lvl = 1, dps = Balance.minionDps(kind), soak = Balance.MINION_SOAK)`.
- Batch summon: `maxAffordable = (boneEssence / cost).coerceAtMost(Int.MAX_VALUE.toLong()).toInt()`, toSummon = `minOf(batchCount, remainingCapacity, maxAffordable)`, totalCost = `SaturatingMath.multiply(cost, toSummon)`, 20 XP each.
- Merge beasts: requires same name/rank/stars, not rank 7 + stars 5, evolves if stars >= 5 (rank+1, stars=1, dps*1.8, hp*1.6), else stars+1 (dps*1.5, hp*1.4); XP 150 if evolves else 60.
- Fuse all: groupBy `"name_rank_stars"`, merges pairs, same evolve rules, 60 XP per fusion.
- Salvage: `BeastSalvage.totalBones`, `BeastSalvage.totalGold`, removes selected, adds bones/gold.
- Train node: costGold, `trainedNode(node)` advances level or promotes rank, 40 Training XP, log "DOJO RANK UP..." or "DOJO ENHANCEMENT...".

### Alchemy screen (`ui/AlchemyScreen.kt`)
- `BREW_BATCH_LIMIT = 1_000` (shared with `CraftingSystem`).
- Batch selector modes: "1", "10", "100", "1000", "MAX".
- `effectiveQty` for MAX = `maxCraftable.coerceAtMost(BREW_BATCH_LIMIT)` where `maxCraftable = (haveHerb / potion.herbCost).toInt().coerceAtLeast(0)`.
- `totalReq = potion.herbCost.toLong() * effectiveQty`, can brew when `haveHerb >= totalReq && effectiveQty > 0`.
- On brew: if `onBatchBrewPotion != null`, calls `onBatchBrewPotion(potion.name, potion.herb, potion.herbCost, effectiveQty)`, else `repeat(effectiveQty) { onBrewPotion(potion.name, potion.herb, potion.herbCost) }`.
- Audio cues: `ALCHEMY_BREW` for single, `ALCHEMY_BATCH` for bulk; `FILTER_CHIP` on batch mode switch; `UPGRADE_BUY` on enhance; `SUB_TAB_SWITCH` elsewhere.
- UI sprites: `PotionSprite`, `HerbSprite`, `AlchemyProtocolSprite`; `HerbCatalogInfo.tierOf`, `HerbVisuals.tierColor`, `HerbVisuals.drawableFor`, `PotionVisuals.drawableFor`, `PotionVisuals.protocolDrawableFor`.
- `AlchemySynthesisColumn`: canvas "catalytic reaction chamber" with fluid fill ratio `(0.38 + min(herbloreLvl, 50) / 100).coerceIn(0.38, 0.85)`, animated meniscus wave, rising bubbles, nozzle marker; `cyberScanlineSweep` triggered by `brewPulseKey`.
- Upgrades section renders the 5 alchemy/herb upgrades from `armory.upgrades` (alchemy_potency, herb_yield, herb_conservation, elixir_longevity, botanical_transmutation), each with `UpgradeCosts.nextRank(baseCost, rank, costMultiplier)`, enhance button, protocol sprite when available.

### Forge screen (`ui/ForgeScreen.kt`)
- `ForgeCategory` enum: ALL, RIFLE, SIDEARM, BLADE, HEAD, BODY, ARMS, LEGS, SUPPORT; `slots()` returns presentation group slots or `Equipment.GROUPS`.
- `ForgeSection` enum: SMELTING, MERGING, EQUIPMENT.
- `ForgeTierPreset` provides per-tier emphasis, bracket cues, tier-id labels.
- `filteredRecipes`: by category slots, bracket range (or all), tier ordinal; `readyCount = filteredRecipes.count { (inventoryCounts[it.reqBar] ?: 0.0) >= it.reqQty }`.
- Fast-craft bar: AUTO-FORGE tier set button + HIGHEST POSSIBLE GEAR button; uses `TierConfig.forOrdinal`, `TierColors.colorForOrdinal`, `SoundEffect.FORGE_BATCH`.
- Recipe cards: `ForgeRecipeCard` with have/canCraft, tierInfo, tierColor, tierCue, onCraftEquipment.
- Smithing XP bar uses `XpCurves.skill(armory.smithingLvl)`.
- Section banners: "FORGERY // FABRICATION BAY", "WORKSTATION".

### Bulk selector (`ui/BulkSelector.kt`)
- `BULK_BATCH_OPTIONS = listOf("1", "10", "100", "1000", "MAX")`.
- `bulkModeLabel(mode) = if (mode == "MAX") "MAX" else "${mode}x"`.
- `BulkSelector(selected, accent, onSelect, modifier, tagPrefix, options, soundEffect)` renders one `SciFiButton` per option, filled = selected == mode, test tag `${tagPrefix}_mode_$mode`.

### View model (`viewmodel/GameViewModel.kt`)
- `GameViewModel(app, engineDispatcher, ioDispatcher, bootDispatcher, saves, sandboxSaves, profileStore)`.
- `clock = AndroidClock(app)`, `repo`, `sandboxRepo`, `profileStore`, `saveIoLock = Mutex()`.
- `activeRepo() = if (_sandboxActive.value) sandboxRepo else repo`.
- `engineDispatcher` is single-thread `Dispatchers.Default.limitedParallelism(1)`.
- `engine = GameEngine(clock = clock, random = Random.Default, saves = repo)`.
- State flows: `_gameState`, `_sandboxActive`, `_sandboxExists`, `_sandboxSummary`, `_recoveryReason`, `_logFilter`, `_isForeground`.
- Loop constants: `STEP_MS = 250L`, `MAX_STEPS = 8L`, `TICK_MS = 50L`, `BACKGROUND_GAP_MS = 5000L`, `AUTOSAVE_MS = 30000L`, `SAVE_DEBOUNCE_MS = 750L`, `UI_EMIT_MS = 100L`.
- `onForeground()`: boots once, resumes engine with `AwayWindow.lastActiveElapsed(...)`, starts loop if not running, starts autosave and writer loops.
- `runLoop()`: accumulates delta, banks background gaps > 5000ms as `unticked`, skips ticks before boot complete, ticks in steps of `STEP_MS / 1000f` up to `MAX_STEPS`, suspends when `pendingOfflineLoot != null`, emits `_gameState` every `UI_EMIT_MS`.
- `writeLoop()`: receives from `saveRequests` channel, debounces 750ms, drains channel, snapshots and saves on `ioDispatcher` with `saveIoLock`.
- `requestSave()` tries to send unit to `saveRequests`.
- `boot() = loadBootState()`.
- `retryLoad()`: matches `repo.load()` on Ok/Recovered/Empty/Failed.
- `discardCorruptSave()`: `engine.resetGame()`, `repo.clearPrevious()`, clears recovery.
- `mutate(block)` synchronizes on `engineLock`, sets `_gameState.value`, requests save.
- All player actions funnel through `mutate { engine.something() }` (craft, forge, alchemy, slayer, quests, talents, disciplines, achievements, economy, display, daily login, export/import/reset, telemetry).
- `exportSave(onReady)` and `importSave(json, onResult)` run on `engineDispatcher`, hand result back to main.
- `claimOfflineLoot()`: synchronizes, sets `_gameState.value = engine.claimOfflineLoot()`, requests save.
- `onCleared()`: final save on `finalSaveScope` ( SupervisorJob + ioDispatcher), stops background service.
- Background service integration: `syncBackgroundService()` starts/stops `BackgroundRunService`.

### Runtime (`runtime/BackgroundRunService.kt`)
- `BackgroundRunService` is a `Service` with no game logic; keeps process at foreground priority so the ViewModel loop keeps ticking while the activity is off-screen.
- `onStartCommand`: ensures notification channel, starts foreground with `FOREGROUND_SERVICE_TYPE_SPECIAL_USE` on API 34+ else untyped, `START_NOT_STICKY`.
- `onTaskRemoved`: `stopSelf()`.
- `start/stop` helpers use `ContextCompat.startForegroundService` / `context.stopService`.

## Still unchecked (remaining Kotlin surface)

Split across the unchecked list below; the file is too large to keep `ContentCatalog.kt`, `TierConfig.kt`, `MinionCatalog.kt`, `LootTables.kt`, `DerivedStats.kt`, `TalentMath.kt`, `EconomySystem.kt`, `LootSystem.kt`, `Frame.kt` inside it.

### Checked in this pass (added)
- model/: `SlayerAutomation.kt`, `ArmoryState.kt`, `Forging.kt`, `QuestState.kt`, `ProgressionState.kt` (these live inside `CombatState.kt` / `Forging.kt` / `ArmoryState.kt` / `QuestState.kt` / `ProgressionState.kt`; there is no separate `ForgeState.kt`)

### ui/ still unchecked
- remaining screens, components, audio, motion, assets, stage helpers, themes (`AlchemyScreen.kt`, `ForgeScreen.kt`, `BulkSelector.kt` are already checked)

## Notes for parity work
- Kotlin `brewPotion` contains a legacy second brew snippet after the main one; the main truth is the first `brewPotion` body. Do not port the legacy snippet as the primary path.
- Kotlin `AlchemyScreen` MAX batch resolves to `maxCraftable.coerceAtMost(BREW_BATCH_LIMIT)`; UI sprite placeholders exist (`PotionSprite`, `HerbSprite`, `AlchemyProtocolSprite`), which the TS canvas analog does not yet mirror.
- Kotlin `GameEngine.tick` runs non-combat subsystems even while recovering/respawning; forge and slayer automation keep running on those paths.
- Kotlin offline claim keeps `harvest` untouched (plots are not wiped on return); TS should mirror that.
- Kotlin `drainFaith` uses `faithRemainder = 0.0` on the drained essence; TS `drainFaith` should match.
- Kotlin `claimOfflineLoot` re-ticks forge offline (smelting catch-up + bounded merge passes) and then evaluates achievements with `force = true`.
- Kotlin `Migrations.apply` runs for every schema, including the current one; several steps (training node keys, slayer automation, forging, stage hierarchy) run on current-schema saves too.
- Kotlin save self-verification: `encode` -> `decode` must return non-null; on failure the previous slot is kept.
- Kotlin `SaveJson` is lenient: `ignoreUnknownKeys`, `encodeDefaults`, `isLenient`, `coerceInputValues`.
- Kotlin `SaveEnvelope` schema is 1; schema > CURRENT_SCHEMA is rejected on load.
- Kotlin `CRC32` is over the payload bytes, formatted as 8 zero-padded hex digits.
- Kotlin `GameClock.SYSTEM` uses `System.currentTimeMillis()` for wallMs and `System.nanoTime() / 1_000_000L` for elapsedMs.
- Kotlin `AwayWindow.lastActiveElapsed(nowElapsedMs, lastLoopElapsedMs, missedMs)` is the foreground re-anchor math; TS hosted runtime should mirror the same notion.
- Kotlin loop emits UI at 10 Hz (`UI_EMIT_MS = 100L`) while ticking at 20 Hz (`TICK_MS = 50L`, `STEP_MS = 250L`, `MAX_STEPS = 8`).
- Kotlin autosave cadence is `automation.autosaveIntervalSec.coerceIn(10, 300)`, doubled under battery saver; writer debounces 750ms.
- Kotlin `GameViewModel.mutate` is the single write path; all actions funnel through it and call `requestSave()`.
- Kotlin `ContentCatalog.reconcile` is applied on init and on restore; TS engine should apply the same reconciliation on load.
- Kotlin `applyNotation(state.display.notation).mode.name` normalizes the stored notation preference.
- Kotlin `ensureSlayerTasks` is called on init, on restore, and after offline slayer completions; TS slayer initialization should mirror that.
- Kotlin `GameState` default inventory includes starter gear and two potions plus Copper Ore and Healing Herb; TS default save should match the same starter set.
- Kotlin `ArmoryState` default upgrades list is the canonical 8; TS default armory should match.
- Kotlin `SlayerMath` (ported to TS `core/SlayerMath.ts` and Rust `core/slayer_math.rs`): `REROLL_CHARGES_PER_COMPLETION = 1`, `MAX_REROLL_CHARGES = 5`, `MAX_TASKS = 10`, `maxTasksForLevel(lvl) = lvl.coerceIn(1, 10)`, `maxTierRankForLevel(lvl) = (lvl - 1).coerceIn(0, 108)`, `diamondCompletionCost = (2 + tierRank/3 + requiredKills/25).coerceIn(2, 500)`, `contractXp = (100 * (1 + tierRank * 0.25)).toLong()`, helper `killCountPool` and `rollBonusRewards` (pity force at `bonusPity + 1 >= 3`).
- Kotlin `ContentCatalog.RECIPES_BY_GROUP`: 13 groups × 109 tiers; `oreIdx = floor((tier-1) * 20 / 109)` clamped, `reqBar = barFor(ORES[oreIdx])`, `reqQtyOld` table then `ceil(reqQtyOld / 10)` bars; `statPreview = weapon ? "+tier*12 ATK" : "+tier*8 DEF, +tier*4 VIT"`. TS mirrors this in `core/ContentCatalog.ts` (names generated, not yet authored catalogue names).
- Kotlin `ContentCatalog.reconcile` merges EXTRA lists by id (harvest `mining_yield`, essence `smite_focus`/`aegis_reserve`, active `phoenix_protocol`/`void_pulse`, struggle `struggle_shield`, plus ~55 extra achievements); TS `reconcileDefaults` now does the same.
- Kotlin `CraftingSystem.craftEquipment`: `reqQty <= 0` reject; refuse when `usagePct > 0 && remainingAfter < reserve`; `resource_saving` conserve chance `min(0.60, 0.12 * rank)` skips the bar deduction; 50 Smithing XP; recipe key `${slot}_${tier}`; `pendingCraftCelebration` on first discovery; `lifetime.forged += 1`.
- Kotlin `CraftingSystem.craftTierSet`: loops `Equipment.GROUPS`, picks recipe at clamped tier, same reserve/conserve rules, logs `AUTO-FORGE FAILED` or `AUTO-FORGE COMPLETE: Fabricated N/13 <tier> set items.`, 50 XP per item.
- Kotlin `SlayerSystem.newTask`: floor in `[max(1, floor-5), floor]` clamped to reachable; tier rank rolled from `[max(0, maxRank-4), maxRank]` and raised to `minTierRank`; requiredKills from `killCountPool`; gold `scaledGold(((floor*35+100) * (1+tierRank*0.35) * (1+kills/100)).toLong(), lvl)`; points `scaledPoints(((3+floor/5+tierRank/3) * (1+kills/250)).toInt().coerceIn(3,500), lvl)`; bonus via `rollBonusRewards`.
- Kotlin `SlayerSystem.ensure`: `slots = maxTasksForLevel(lvl)`, takes `tasks.take(slots)`, fills gaps with ids `slayer_<n>_<1000..9998>`.
- Kotlin `grantSlayerProgress`: one kill advances every open contract, completed contract pays gold/diamonds/points/faith/bones, banks a reroll charge (cap 5) and resets streak, grants contract XP with class-level up logs, logs `SLAYER CONTRACT COMPLETE [tier]: name (+gold CR, +points PTS...)`, increments `lifetime.slayerMissions`, and refreshes that slot.
- Kotlin `OfflineClaimSystem.claim`: slayer kills credit every open task, completed slots get XP, reroll charge (cap 5), streak reset and refresh; after loop `ensureSlayerTasks` reopens unlocked slots and `currentTask = tasks.first()`.
- Rust `GameEngine` now has `resume(now_wall_ms, now_elapsed_ms)`, `drain_faith`, `claim_offline_loot`; Rust `core/tier_config.rs` carries full `TIER_IDS` and `rank_of`/`id_at`/`for_ordinal`.
- Kotlin `EconomySystem.autoEquipBestGear(respectManualSlots)`: skips overridden lowercase slots; per `Equipment.SLOTS` picks `Equipment.pickBestCandidate` (score, tier, stars, already-equipped) among matching items; unequips other items in the slot; splits a stack with id `eq_<nextId>` count 1; logs `AUTO-EQUIP: best available gear equipped.`; resolves `activeWeaponSlot`; clears `manualEquipSlots` when `respectManualSlots` is false. TS `Engine.autoEquipBestGear` mirrors this with helpers in `core/ContentCatalog.ts` (`isEquipmentItem`, `baseAttack`, `baseDefense`, `baseVit`, `slotStatScore`, `pickBestCandidate`, `resolveActiveWeaponSlot`).
- Kotlin `CraftingSystem.craftHighestPossible`: per group scans tiers 109→1 for the first recipe whose bar stock covers `reqQty` and passes the `craftMaterialUsagePct` reserve; conserve roll `min(0.60, 0.12 * resource_saving rank)`; item id `craft_<nextId>_<n>`, `sellValue = tier*35`; 50 Smithing XP per item; log `APEX FORGE: Fabricated N best-possible gear items (Peak: <tierId>).` or `HIGHEST GEAR FORGE: No affordable recipes found with current bar stockpile.`; auto-equips when enabled. TS `Engine.craftHighestPossible` mirrors this.
- Rust `core/forging_catalog.rs`: `ORES` (20), `bar_name` ("Copper Ore" → "Copper Bar"), `smelting_upgrades` (6), `merge_upgrades` (6), `rank_of`, `reserve_for_usage`, `smelt_seconds` (−8%/rank, floor 9s), `bars_per_batch` (1+rank), `ore_per_batch` (10−rank, floor 5), `coal_per_batch` (2−rank, floor 1), `furnace_bays` (1+rank), `automated_batches`, `merge_ratio` (min(3+tier−1, 8) − compression − precision/2, floor 2), `merge_ceiling` (3+2×research, clamp 2..20), `merge_batch_options`, `merges_per_automation_pass` (automation+2×capacity), `affordable_merges`.
- Rust `engine/forge.rs`: `ForgeTick::tick` advances batches by `dt_s`, runs auto smelt/merge every 0.5s and auto craft every 5s; `possible_batches` = min(free bays, usable ore/oreEach, usable coal/coalEach) with `keep = reserve/100`; deliveries add `bar_name(ore)` bars and log `SMELTING COMPLETE`; auto merge uses `affordable_merges` with reserve; `craft_tier_set` iterates `equipment::GROUPS`, reserve/conserve, discovery key `slot_tier`, 50 Smithing XP per item, `AUTO-FORGE COMPLETE`/`AUTO-FORGE FAILED` logs, first-discovery celebration.
- Rust `core/content_catalog.rs`: `content_catalog::recipe_for(slot, tier)` mirrors TS recipe mapping (`oreIdx = floor((tier-1)*20/109)`, `reqQty = ceil(baseQty/10)`, same stat preview); names are generated (`canonical_name_for`).
- Audit note (two-pass): Kotlin `StageHierarchy.depth(TOTAL_ENCOUNTERS) = 1 + (safe-1)/ENCOUNTERS_PER_FLOOR = 100.999` (Rust test fixed to this). Kotlin `TrainingCaps`: str/vit/int 1,000,000/rank, luck 100/rank (1,000 total), crit 200, speed 20, xp 1,000, `dropChance` linear 0.05→1.0; TS `core/TrainingCaps.ts` and Rust `core/training_caps.rs` now match, with rank tiers (`Novice`..`Apex`, max rank 9), node names and `TrainingPrices` (`nextPrice = base + level*step`, step 2 except regen/speed/xp step 3, base xp 3000, `bulkCost` arithmetic series, `affordableLevels` binary search). Kotlin `StageHierarchy` names: 100 authored floor names, 10 sector archetypes (`Neon Perimeter`..`Guardian Sanctum`, index `((floor-1)*3 + (sector-1)) % 10`), 10 zone names each; titles `FLOOR 01 — SUBTERRANEAN DRIFT`, `Sector 03 — Forgotten Caverns`, `Zone 07 — Abyssal Chamber`; TS and Rust now carry these. Kotlin `Balance.generateMonsterForStage` sets `tag = if (isBoss) "BOSS" else "Normal"`; Rust fixed. Kotlin `StageRules`: `KILLS_PER_ENCOUNTER = 1`, `PACK_SIZE = 5`, `waveKillsFor = 0`, `isBossEncounter` from `StageHierarchy.tierOf`, `visiblePackCount`, `clearedPackOrStage`, `creditMultiplier` (2.0 at depth 1, 2.5 at ≤2, then 2.5 × 1.155^(d−2)). Kotlin `TierConfig` carries 28 families and 109 generated colours in addition to ids. Kotlin `LootTables.kt` is not wired into Rust combat resolution; TS has no loot-table module.
- Deep audit correction (4 passes, see `rust-docs/FULL_AUDIT.md`): the earlier "Quest subsystem complete" and "Achievements subsystem complete" claims were wrong. Kotlin `QuestCatalog` has 24 quests (`qd_*`, `qw_*`, `qm_*`, `qr_*`); TS and Rust each carry 10 generic quests and TS uses a `now % 3` period key. Kotlin `AchievementSystem` maps ~50 ids to live counters; TS/Rust watch 7 log strings with different ids. Kotlin save envelope is `{format:"true-idle", schema, savedWallMs, crc32:<8 hex>, payload:<json>}`; TS and Rust use `trueidle-json-v1` with `saved_wall_ms`/`payload_json`/numeric crc. Kotlin `StateSanitizer` and `Migrations` are not ported. Kotlin `ItemCatalog` has 21 potion defs with effect fields; Rust has 20 recipes without effects, TS has 21 rows without effects. Kotlin `XpCurves.proficiency = 40*lvl^7+10*lvl`; TS returns `100*1.5^r`. Kotlin `DerivedStats` has 35 fields; TS is a constant stub. Kotlin `ContentCatalog.reconcile` also merges EXTRA_PLOTS/VEINS/NECRO_UPGRADES/BEAST_UPGRADES/TRAINING_NODES and normalizes training nodes; TS does not. Kotlin `LootTables` is unwired in Rust and absent in TS.
- Rust `core/slayer_math.rs`: mirrors Kotlin `SlayerMath` (`kill_count_pool`, `matches_target`, `scaled_points`, `scaled_gold`, `contract_xp`, `diamond_completion_cost`, `reroll_gold_cost`, `max_tasks_for_level`, `max_tier_rank_for_level`, `roll_bonus_rewards`) plus `new_task` and `ensure_tasks`; `claim_offline_loot` refreshes finished slots with `new_task`; `balance::new_slayer_task` delegates to it.
