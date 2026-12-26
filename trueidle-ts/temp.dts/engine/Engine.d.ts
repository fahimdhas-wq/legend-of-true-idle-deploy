import { GameState, Monster, SlayerState, AutomationSettings, SlayerTask, SlayerAutomationSettings } from "../model/GameState";
import * as content from "../core/ContentCatalog";
export declare const POWER_PROFILES: readonly ["ECO", "BALANCED", "PERFORMANCE"];
export declare class Engine {
    private state;
    private running;
    private playTimeSubSec;
    private questCooldown;
    private forgeAutoCooldown;
    private forgeCraftCooldown;
    private respawnLeft;
    private hpPotionCooldown;
    private mpPotionCooldown;
    private slayerAutomationCooldown;
    private slayerAutomationCursor;
    private eightHourIdleAlertPending;
    constructor();
    createDefaultState(): GameState;
    start(): void;
    tick(dtMs: number): void;
    private tickTalentTimers;
    private tickDevOverrides;
    private tickRecovery;
    private tickForgeAndQuests;
    private tickPlayTime;
    private tickBuffs;
    private tickRegeneration;
    private tickAegisDrain;
    /** Kotlin HarvestSystem.tick: growth advance, auto-collect, yield, HarvestXp, level-ups. */
    private tickHarvest;
    /** Kotlin HarvestSystem.harvestCycles: batches completed in dt plus leftover progress. */
    private harvestCycles;
    private tickCombat;
    private resolveKill;
    /** Kotlin LootSystem: drop rolls against derived lootChance, with equipment share 35%. */
    private rollLoot;
    private addEquipmentDrop;
    private awardEquipmentDrop;
    private awardOre;
    private awardHerb;
    /** Kotlin LootSystem.grantTrophy: boss trophy, guaranteed gear drop and bonus materials. */
    private grantTrophy;
    /** Kotlin LootSystem.rollTame: tame chance roll up to the beast cap. */
    private rollTame;
    /** Kotlin LootSystem.autoMergeBeasts: merge matching pairs, stars 5 -> rank up. */
    autoMergeBeasts(): void;
    private resolveDeath;
    private smeltingTick;
    /** Kotlin BarMergeSystem.autoMerge: one bounded pass, first affordable tier, one merge at a time. */
    private autoMergePass;
    /** Kotlin CraftingSystem.craftTierSet: one recipe per equipment group at the chosen tier. */
    private craftTierSetInternal;
    /**
     * Kotlin EconomySystem.autoEquipBestGear: keeps the best candidate per slot equipped.
     * respectManualSlots keeps slots the player equipped or unequipped by hand.
     */
    autoEquipBestGear(respectManualSlots?: boolean): void;
    /** Kotlin CraftingSystem.craftHighestPossible: best affordable recipe per group, top-down. */
    craftHighestPossible(): boolean;
    /** Kotlin grantClassXp for Armory Smithing (50 XP per crafted item). */
    private grantSmithingXp;
    private checkDayRollover;
    /** Kotlin GameEngine.claimDailyLogin: local epoch day gate, wrapping tracks, saturating payout. */
    claimDailyLogin(isSprint: boolean): void;
    /** Kotlin GameEngine.claimAllDailyLogin: sprint first, then calendar. */
    claimAllDailyLogin(): void;
    /** Kotlin GameEngine.simulateNextDay: resets both claim gates and bumps login count. */
    simulateNextDay(): void;
    private questCounters;
    private questEntry;
    /** Kotlin QuestSystem.evaluate: period keys, baseline deltas, catalog reconcile, repeated board. */
    private evaluateQuestPeriods;
    private baselineValueFor;
    /** Kotlin QuestSystem.claim: pays gold and diamonds; repeated quests slide their own baseline. */
    claimQuest(questId: string): {
        ok: boolean;
        gold: number;
        diamonds: number;
        faith: number;
        talentPoints: number;
    };
    claimAllQuests(periodName: string): number;
    static readonly BREW_BATCH_LIMIT = 1000;
    readonly POTION_RECIPES: Array<{
        name: string;
        herb: string;
        herbCost: number;
        effectDesc: string;
        tier: number;
        baseValue: number;
    }>;
    private ACHIEVEMENT_DEFS;
    /** Kotlin AchievementSystem.evaluate: recomputes progress from live counters (not logs). */
    private evaluateAchievements;
    private achievementSeenCount;
    private ensureAchievement;
    /**
     * Claim an achievement if it is unlocked and not yet claimed.
     * Kotlin truth: achievements apply gold and diamonds on claim.
     */
    claimAchievement(achievementId: string): {
        ok: boolean;
        gold: number;
        diamonds: number;
    };
    /**
     * Mark achievements as unlocked when their progress reaches the target.
     * Called on log triggers and also available for explicit UI evaluation.
     */
    evaluateAchievementsUnlocks(): void;
    getState(): GameState;
    nowWallMs(): number;
    snapshotForSave(): GameState;
    restore(saved: GameState): void;
    exportSaveJson(): string;
    importSaveJson(jsonString: string): boolean;
    resetGame(): void;
    consumeEightHourIdleAlert(): boolean;
    /** Resume a saved session. Used by the hosted web runtime boot flow. */
    loadState(saved: GameState): void;
    harvestPlot(plotId: number): void;
    mineVein(veinId: number): void;
    togglePlotAutoQueue(plotId: number): void;
    toggleVeinAutoQueue(veinId: number): void;
    toggleAutoAdvance(): void;
    /** Kotlin EconomySystem.equipItem: potion redirect, canonical slot, stack split, manual slot, log. */
    equipItem(itemId: string): void;
    /** Kotlin EconomySystem.unequipItem: resolve active weapon, manual slot, log. */
    unequipItem(itemId: string): void;
    /** Kotlin EconomySystem.sellItem: refuses worn gear, clamps count, logs the sale. */
    sellItem(itemId: string, count?: number): void;
    /** Kotlin EconomySystem.usePotion: routes by item name to usePotionByName. */
    usePotion(itemId: string): boolean;
    private addPotionBuff;
    /** Kotlin EconomySystem.usePotionByName + PotionSystem.apply: heals, cleanse, timed buffs. */
    usePotionByName(name: string): boolean;
    /** Kotlin EconomySystem.setActiveWeaponSlot: only switches between already equipped weapons. */
    selectActiveWeapon(slot: string): void;
    /** Kotlin EconomySystem.setActiveWeaponSlot alias. */
    setActiveWeaponSlot(slot: string): void;
    /** Kotlin EconomySystem.selectHpPotion. */
    selectHpPotion(name: string): void;
    /** Kotlin EconomySystem.selectMpPotion. */
    selectMpPotion(name: string): void;
    /** Kotlin EconomySystem.dismantleEquipment: salvage matching unequipped gear for credits. */
    dismantleEquipment(itemId: string, count?: number): void;
    /** Kotlin EconomySystem.dismantleAllUnequipped. */
    dismantleAllUnequipped(): void;
    /** Kotlin EconomySystem.mergeEquipment: consumes 3 identical items into 1 at the next tier. */
    mergeEquipment(itemId: string): void;
    /** Kotlin EconomySystem.mergeAllEquipment: batch 3-to-1 merges until none are possible. */
    mergeAllEquipment(): void;
    setHpAutoThreshold(pct: number): void;
    setMpAutoThreshold(pct: number): void;
    setCombatSpeed(speed: number): void;
    /** Kotlin TalentSystem.apply: direct effects of a talent at a rank. */
    private applyTalentEffect;
    /** Kotlin GameEngine.activateTalent: guards, mana cost, rank scaling, log. */
    activateTalent(talentId: string): boolean;
    /** Kotlin GameEngine.upgradeTalent: rank-climbing TP cost, active then struggle trees. */
    upgradeTalent(talentId: string): boolean;
    /** Kotlin GameEngine.autoTriggerTalents: cast ready talents when mana allows. */
    private autoTriggerTalents;
    brewPotion(name: string, reqHerb: string, qty?: number): boolean;
    /** Kotlin SlayerSystem.newTask: a fresh directive over the reachable stage range. */
    private newSlayerTask;
    /** Kotlin SlayerSystem.ensure: one contract per unlocked slot, refilled in place. */
    private ensureSlayerTasks;
    /** Kotlin grantSlayerProgress completion: credits, points, XP, reroll charge and log. */
    private applySlayerCompletionRewards;
    completeSlayerTask(taskId: string): boolean;
    claimSlayerTask(taskId: string): {
        ok: boolean;
        gold: number;
        points: number;
        diamonds: number;
        faith: number;
        bones: number;
    };
    /** Kotlin SlayerSystem.reroll: free charge first, never downgrades, builds pity. */
    rerollSlayerTask(taskId?: string): boolean;
    /** Kotlin SlayerSystem.completeWithDiamonds: buy one contract out and refill its slot. */
    buyOutSlayerTask(taskId: string): boolean;
    /** Kotlin GameEngine.drainFaith: whole faith drained for the away window, remainder cleared. */
    private drainFaith;
    /**
     * Kotlin GameEngine.resume: keep an unclaimed report pending, re-anchor the save clock, and
     * otherwise compute the away report (with drained faith) without wiping harvest progress.
     */
    resume(): void;
    /** Applies a pending offline report atomically across progression, gear, forge, and achievements. */
    claimOfflineLoot(): void;
    dismissOfflineLoot(): void;
    private applyOfflineLoot;
    /** Deterministic forge catch-up for the away window (smelting + bounded merge passes). */
    private tickForgeOffline;
    /** Kotlin OfflineEngine.compute (full simulation: survival retreat, kills, loot, taming, bones). */
    private computeOfflineLoot;
    simulateOffline(hours?: number): void;
    simulateOfflineRecon(hours?: number): void;
    /** Kotlin GameEngine.reanchor: pin the save clock and id cursor to "now". */
    reanchor(nowMs?: number): void;
    private reachableStage;
    navStage(delta: number): void;
    setStage(stageIndex: number): void;
    spawnMonster(stageIndex: number, source?: GameState): Monster;
    private moveToStage;
    /** Kotlin grantSlayerProgress: one kill advances every open contract, completed slots refresh. */
    private tickSlayerKill;
    private collectPlot;
    private collectVein;
    private advanceProficiency;
    private addToInventory;
    private getBarCount;
    private consumeBars;
    startSmelting(batches: number, reservePct?: number): void;
    /** Kotlin SmeltingSystem.possibleBatches: free bays, ore and coal all bound the count. */
    private possibleSmeltBatches;
    private resourceCount;
    private consumeResource;
    /** Kotlin CraftingSystem.craftEquipment body (reserve cap, conserve roll, XP, discovery). */
    craftEquipment(recipe: content.ForgeRecipe): boolean;
    selectSmeltingOre(ore: string): boolean;
    setAutoSmelt(enabled: boolean): void;
    setAutoMerge(enabled: boolean): void;
    setAutoCraft(enabled: boolean): void;
    setAutoCraftTier(tier: number): void;
    craftTierSet(tier: number): boolean;
    setAutoBarUsage(pct: number): void;
    dismissCraftCelebration(): void;
    maxMerges(tier: number, reservePct?: number): number;
    mergeBars(tier: number, requested: number, reservePct?: number): number;
    toggleEssenceAegis(): void;
    upgradeEssenceSmite(): void;
    summonMinion(type: string): boolean;
    toggleAutoCollect(): void;
    toggleAutoEquipBestGear(): void;
    toggleAutoMergeBeasts(): void;
    toggleRunInBackground(): void;
    toggleSound(): void;
    toggleReducedMotion(): void;
    toggleHaptics(): void;
    toggleAdaptiveQuality(): void;
    setCraftMaterialUsage(pct: number): void;
    setNotation(notation: string): void;
    applyNotation(): void;
    updateAutomation(transform: (settings: AutomationSettings) => AutomationSettings): void;
    applyPowerProfile(profile: string): void;
    clearLogs(): void;
    nextTrainingCost(nodeId: string, currentLevel: number): number;
    private trainedNode;
    private trainingLogMessage;
    private grantClassXpTrack;
    trainNode(nodeId: string): boolean;
    trainNodeBulk(nodeId: string, count: number): number;
    private grantBeastXp;
    mergeBeasts(beastId1: string, beastId2: string): boolean;
    fuseAllDuplicateBeasts(): number;
    salvageBeasts(ids: string[]): {
        bones: number;
        gold: number;
    };
    summonMinionBatch(type: string, batchCount: number): number;
    upgradeDiscipline(category: string, upgradeId: string): boolean;
    fightPromotionBoss(): boolean;
    updateSlayerAutomation(transform: (s: SlayerState["automation"]) => SlayerState["automation"]): void;
    setSlayerAutomationEnabled(enabled: boolean): void;
    stopSlayerAutomation(): void;
    setSlayerAutomationStrategy(strategy: SlayerAutomationSettings["strategy"]): void;
    setSlayerQuickHuntTarget(rank: number): void;
    setSlayerGlobalTarget(rank: number): void;
    setSlayerSlotTarget(index: number, rank: number): void;
    setAllSlayerSlotTargets(rank: number): void;
    clearSlayerSlotTargets(): void;
    completeSlayerTaskByDiamonds(taskId: string): boolean;
    buyForgeUpgrade(upgradeId: string): boolean;
    setAgentBootComplete(name: string): void;
    private slayerUnlockedRank;
    private slayerTargetForSlot;
    private slayerHasTarget;
    slotPlans(): Array<{
        index: number;
        taskId: string;
        tierRank: number;
        targetRank: number;
        isCompleted: boolean;
        needsReroll: boolean;
        targetMet: boolean;
    }>;
    rerollCostNow(): number;
    canAffordReroll(settings: SlayerAutomationSettings): boolean;
    completionCost(task: SlayerTask): number;
    canCompleteWithDiamonds(settings: SlayerAutomationSettings, task: SlayerTask): boolean;
    nextSlayerAutomationAction(cursor?: number): {
        kind: "reroll";
        slotIndex: number;
        taskId: string;
    } | {
        kind: "complete";
        slotIndex: number;
        taskId: string;
        cost: number;
    } | {
        kind: "quick";
        slotIndex: number;
    } | null;
    slayerAutomationStatus(): "OFF" | "RUNNING" | "TARGET_SECURED" | "NO_TARGET" | "NOTHING_ENABLED" | "BLOCKED_GOLD" | "BLOCKED_DIAMONDS";
    private finishQuickHunt;
    private tickSlayerAutomation;
    setGameSpeed(multiplier: number): void;
    devAddCurrency(kind: string, amount: number): void;
    devMaxCurrency(kind: string): void;
    devUnlockAll(): void;
    devHardReset(): void;
    devJumpToFloor(floor: number): void;
    devResetCooldowns(): void;
    devFullHeal(): void;
    devGrantMaxTierGear(): void;
    devGrantMaxArmyAndBeasts(): void;
    devClearUnequippedInventory(): void;
    devFastForward(seconds: number): void;
    devInstantKill(): void;
    devToggleGodMode(): void;
    devToggleOneShot(): void;
    devToggleInfiniteMana(): void;
    devRespawnNow(): void;
    devSpawnFreshMonster(): void;
    devMaxAllCurrencies(): void;
    devGrantResourceStockpile(): void;
    devGrantPotionStockpile(): void;
    devGrantStarterGearSet(): void;
    devGrantRandomEpicGear(): void;
    devSellAllJunk(): void;
    devLevelHero(levels: number): void;
    devMaxAllClassLevels(): void;
    devMaxSmite(): void;
    devMaxTrainingNodes(): void;
    devResetTrainingNodes(): void;
    devResetTalents(): void;
    devFillAllPlots(): void;
    devFillAllVeins(): void;
    devAutoQueueAll(): void;
    devGrantMinions(perType: number): void;
    devLevelMinionsToMax(): void;
    devClearArmy(): void;
    devClearBeasts(): void;
    devGrantFiveStarBeasts(count?: number): void;
    devCompleteSlayerTask(): void;
    devSpawnCustomBeast(name: string, rank?: number, stars?: number, lvl?: number, trait?: string, element?: string, count?: number): void;
    devMaxAllBeasts(): void;
    devSpawnCustomMinion(type: string, count?: number, lvl?: number): void;
    devGenerateCustomEquipment(slot: string, tier?: number, stars?: number, count?: number): void;
    devRunScenario(scenario: string): void;
    devCompleteAllAchievements(): void;
    devClaimAllAchievements(): void;
    devSetSlayerLevel(level: number): void;
    /** Kotlin SandboxSeed.kt tail: fill the slayer board and point currentTask at slot 1. */
    devEnsureSlayerTasks(): void;
    devCompleteAllSlayerTasks(): void;
    devCompleteAllQuests(): void;
    devResetQuestBoard(period: string): void;
    devSetCurrency(kind: string, amount: number): void;
    devSetHeroLevel(level: number): void;
    devRunCommand(line: string): void;
    private addLog;
}
