export type Tier = "ENCOUNTER" | "ZONE_BOSS" | "SECTOR_GUARDIAN" | "FLOOR_GUARDIAN";
export interface DisciplineUpgrade {
    id: string;
    name: string;
    description: string;
    rank: number;
    maxRank: number;
    baseCost: number;
    costMultiplier: number;
    costCurrency: string;
}
export interface Beast {
    id: string;
    name: string;
    rank: number;
    stars: number;
    lvl: number;
    xp: number;
    dps: number;
    hp: number;
    maxHp: number;
    trait: string;
    element: string;
    rankName?: string;
}
export interface Minion {
    id: string;
    type: string;
    count: number;
    lvl: number;
    xp: number;
    dps: number;
    soak: number;
}
export interface NecromancyState {
    lvl: number;
    xp: number;
    boneEssence: number;
    army: Minion[];
    upgrades: DisciplineUpgrade[];
}
export interface BeastTamingState {
    lvl: number;
    xp: number;
    beasts: Beast[];
    upgrades: DisciplineUpgrade[];
}
export interface Talent {
    id: string;
    name: string;
    description: string;
    type: string;
    rank: number;
    maxRank: number;
    cooldownSeconds: number;
    cooldownRemaining: number;
    durationSeconds: number;
    durationRemaining: number;
    isActive: boolean;
    costPoints: number;
    proficiencyXp: number;
}
export interface TalentState {
    talentPoints: number;
    struggleDamageTaken: number;
    struggleDamageFraction: number;
    struggleHpThreshold: number;
    struggleArmorThreshold: number;
    struggleManaThreshold: number;
    struggleAtkThreshold: number;
    struggleShieldThreshold: number;
    activeTalents: Talent[];
    struggleTalents: Talent[];
}
export interface SlayerTask {
    id: string;
    targetName: string;
    tier: string;
    targetFloor: number;
    currentKills: number;
    requiredKills: number;
    rewardGold: number;
    rewardPoints: number;
    rewardDiamonds: number;
    rewardFaith: number;
    rewardBones: number;
    isCompleted: boolean;
}
export type SlayerAutomationStrategy = "QUICK_HUNT" | "MAINTAIN_BOARD" | "MAXIMUM_RANK" | "CUSTOM";
export interface SlayerAutomationSettings {
    enabled: boolean;
    strategy: SlayerAutomationStrategy;
    quickHuntTargetRank: number;
    globalTargetRank: number;
    slotTargetRanks: number[];
    autoReroll: boolean;
    allowGoldSpending: boolean;
    goldReserve: number;
    goldBudgetPerAction: number;
    autoCompleteWithDiamonds: boolean;
    diamondReserve: number;
    diamondBudgetPerContract: number;
    diamondSessionBudget: number;
    intervalMs: number;
    actionsThisSession: number;
    diamondsSpentThisSession: number;
}
export interface SlayerState {
    lvl: number;
    xp: number;
    slayerPoints: number;
    currentTask: SlayerTask;
    tasks: SlayerTask[];
    automation: SlayerAutomationSettings;
    rerollCharges: number;
    rerollStreak: number;
    bonusPity: number;
}
export interface SmeltingBatch {
    ore: string;
    bars: number;
    remainingSeconds: number;
}
export interface ForgeState {
    selectedOre: string;
    batches: SmeltingBatch[];
    smeltingUpgrades: DisciplineUpgrade[];
    mergeUpgrades: DisciplineUpgrade[];
    autoSmelt: boolean;
    autoMerge: boolean;
    autoCraft: boolean;
    autoCraftTier: number;
    barsSmelted: number;
    mergesDone: number;
}
export interface PlayerState {
    lvl: number;
    xp: number;
    gold: number;
    diamonds: number;
    hp: number;
    shield: number;
    mana: number;
    stageIndex: number;
    currentFloor: number;
    maxStageIndex: number;
    killsInStage: number;
    autoAdvance: boolean;
    recoverLeft: number;
    failuresInRow: number;
    activeWeaponSlot: string;
    combatSpeed: number;
}
export interface Monster {
    name: string;
    lvl: number;
    hp: number;
    maxHp: number;
    shield: number;
    maxShield: number;
    damage: number;
    armor: number;
    tag: string;
    isBoss: boolean;
    goldReward: number;
    xpReward: number;
    killsRequired: number;
}
export interface InventoryItem {
    id: string;
    name: string;
    category: string;
    count: number;
    tier: number;
    slot: string;
    statDesc: string;
    sellValue: number;
    isEquipped: boolean;
    atk: number;
    def: number;
    vit: number;
    stars: number;
}
export interface ActiveBuff {
    id: string;
    name: string;
    type: string;
    value: number;
    durationRemaining: number;
    totalDuration: number;
}
export interface QuestCounters {
    kills: number;
    ores: number;
    herbs: number;
    beasts: number;
    forged: number;
    brewed: number;
    slayerMissions: number;
    rerolls: number;
    diamondsSpent: number;
    playSeconds: number;
    maxFloor: number;
    promotions: number;
    minions: number;
    heroLevel: number;
    gearScore: number;
}
export interface QuestEntryState {
    id: string;
    title: string;
    progress: number;
    baselineValue: number;
    isClaimed: boolean;
    isMet: boolean;
    goldReward: number;
    diamondReward: number;
    faithReward: number;
    talentPointReward: number;
    metric: string;
    target: number;
}
export interface QuestPeriodState {
    periodKey: string;
    baseline: QuestCounters;
    quests: QuestEntryState[];
}
export interface QuestState {
    daily: QuestPeriodState;
    weekly: QuestPeriodState;
    monthly: QuestPeriodState;
    repeated: QuestEntryState[];
}
export interface DisplaySettings {
    notation: string;
}
export interface AutomationSettings {
    autoEquipBestGear: boolean;
    manualEquipSlots: string[];
    autoMergeBeasts: boolean;
    craftMaterialUsagePct: number;
    autoBarUsagePct: number;
    runInBackground: boolean;
    soundEnabled: boolean;
    reducedMotion: boolean;
    hapticsEnabled: boolean;
    adaptiveQualityEnabled: boolean;
    masterVolumePct: number;
    sfxVolumePct: number;
    celebrationSoundsEnabled: boolean;
    screenShakeEnabled: boolean;
    particleEffectsEnabled: boolean;
    scanlineEffectsEnabled: boolean;
    animationSpeedPct: number;
    batterySaverEnabled: boolean;
    batterySaverAuto: boolean;
    batterySaverThresholdPct: number;
    batterySaverProfile: string;
    autosaveIntervalSec: number;
}
export interface PotionSettings {
    hpAutoThresholdPct: number;
    mpAutoThresholdPct: number;
    selectedHpPotion: string;
    selectedMpPotion: string;
}
export interface DevSettings {
    gameSpeed: number;
    unlockedAll: boolean;
    invulnerable: boolean;
    oneShot: boolean;
    infiniteMana: boolean;
    lastCommand: string;
    lastCommandResult: string;
}
export interface LogEntry {
    id: number;
    text: string;
    type: string;
    timestampMs: number;
}
export interface LootItem {
    name: string;
    count: number;
    category: string;
    tier: number;
    slot: string;
    isEquipment?: boolean;
}
export interface OfflineLoot {
    timeAwaySeconds: number;
    kills: number;
    goldEarned: number;
    xpEarned: number;
    bonesEarned: number;
    playerLevelsGained: number;
    talentPointsGained: number;
    floorsGained: number;
    startFloor: number;
    finalFloor: number;
    startStage: number;
    finalStage: number;
    stagesGained: number;
    stagesLost: number;
    killsInStage: number;
    efficiency: number;
    capApplied: boolean;
    killsPerHour: number;
    goldPerHour: number;
    xpPerHour: number;
    items: LootItem[];
    beastsTamed: number;
    farmingGainsSummary: string;
    miningGainsSummary: string;
    dropsSummary: string[];
    timelineLog: string[];
    rawAwaySeconds: number;
    effectiveSeconds: number;
    faithEarned: number;
    faithDrained: number;
    bossKills: number;
    floorsLost: number;
    slayerKills: number;
    aegisCoveragePct: number;
    dps: number;
    xpMultiplier: number;
}
export interface PromotionState {
    tier: number;
    maxTier: number;
    tierName: string;
    requiredFloor: number;
    requiredGearScore: number;
    bonusPercent: number;
}
export interface SaveMeta {
    savedWallMs: number;
    savedElapsedMs: number;
    bootCount: number;
    nextId: number;
    playerName: string;
    hasCompletedBootSequence: boolean;
}
export interface LifetimeStats {
    totalKills: number;
    oresMined: number;
    herbsHarvested: number;
    beastsTamed: number;
    forged: number;
    brewed: number;
    defeats: number;
    playTimeSeconds: number;
    slayerMissions: number;
    rerolls: number;
    diamondsSpent: number;
}
export interface ArmoryState {
    smithingLvl: number;
    smithingXp: number;
    herbloreLvl: number;
    herbloreXp: number;
    upgrades: DisciplineUpgrade[];
    discoveredRecipes: string[];
}
export interface Plot {
    id: number;
    herbName: string;
    reqLvl: number;
    growthProgress: number;
    durationSeconds: number;
    isReady: boolean;
    autoQueue: boolean;
    proficiencyLevel: number;
    proficiencyXp: number;
}
export interface MiningVein {
    growthSeconds?: number;
    growthProgress?: number;
    id: number;
    oreName: string;
    reqLvl: number;
    miningProgress: number;
    durationSeconds: number;
    isReady: boolean;
    autoQueue: boolean;
    proficiencyLevel: number;
    proficiencyXp: number;
}
export interface HarvestState {
    farmingLvl: number;
    farmingXp: number;
    miningLvl: number;
    miningXp: number;
    plots: Plot[];
    veins: MiningVein[];
    autoCollectUnlocked: boolean;
    autoCollectEnabled: boolean;
    upgrades: DisciplineUpgrade[];
}
export interface TrainingNode {
    id: string;
    name: string;
    stat: string;
    level: number;
    maxLevel: number;
    costGold: number;
    rank: number;
    totalLevel?: number;
    maxed?: boolean;
}
export interface TrainingState {
    lvl: number;
    xp: number;
    nodes: TrainingNode[];
}
export interface EssenceState {
    lvl: number;
    xp: number;
    faith: number;
    faithRemainder: number;
    aegisActive: boolean;
    smiteLevel: number;
    upgrades: DisciplineUpgrade[];
}
export interface Achievement {
    id: string;
    title: string;
    desc: string;
    progress: number;
    target: number;
    isUnlocked: boolean;
    isClaimed: boolean;
    rewardGold: number;
    rewardDiamonds: number;
    category: string;
}
export interface CraftCelebration {
    itemName: string;
    tier: number;
    slot: string;
    statDesc: string;
}
export interface DailyLoginState {
    lastClaimWallMs: number;
    lastSprintClaimEpochDay: number;
    lastCalendarClaimEpochDay: number;
    sprint7ClaimedDays: number;
    calendar30ClaimedDays: number;
    totalLogins: number;
    lastLoginEpochDay: number;
}
export interface GameState {
    meta: SaveMeta;
    lifetime: LifetimeStats;
    player: PlayerState;
    monster: Monster;
    beasts: BeastTamingState;
    necro: NecromancyState;
    harvest: HarvestState;
    armory: ArmoryState;
    forge: ForgeState;
    training: TrainingState;
    essence: EssenceState;
    slayer: SlayerState;
    quests: QuestState;
    talent: TalentState;
    automation: AutomationSettings;
    display: DisplaySettings;
    promotion: PromotionState;
    potionSettings: PotionSettings;
    activeBuffs: ActiveBuff[];
    dailyLogin: DailyLoginState;
    dev: DevSettings;
    inventory: InventoryItem[];
    logs: LogEntry[];
    pendingOfflineLoot: OfflineLoot | null;
    pendingCraftCelebration: CraftCelebration | null;
    achievements: Achievement[];
}
