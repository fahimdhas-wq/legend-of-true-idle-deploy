import { Achievement, DisciplineUpgrade, InventoryItem, LogEntry, MiningVein, Plot, Talent, TrainingNode } from "../model/GameState";
export declare const HERBS: readonly string[];
export declare function defaultInventory(): InventoryItem[];
export declare function defaultLogs(): LogEntry[];
export declare function defaultAchievements(): Achievement[];
export declare function defaultArmoryUpgrades(): DisciplineUpgrade[];
export declare function defaultHarvestPlots(): Plot[];
export declare function defaultHarvestVeins(): MiningVein[];
export declare function defaultHarvestUpgrades(): DisciplineUpgrade[];
export declare function defaultTrainingNodes(): TrainingNode[];
export declare function defaultActiveTalents(): Talent[];
export declare function defaultStruggleTalents(): Talent[];
export declare function defaultBeastUpgrades(): DisciplineUpgrade[];
export declare function defaultNecroUpgrades(): DisciplineUpgrade[];
export declare function defaultEssenceUpgrades(): DisciplineUpgrade[];
/**
 * ContentCatalog-style reconcile for loaded saves: every canonical list gets its default
 * entries back when an older or partial save is missing them, without touching existing rows.
 */
export declare function reconcileDefaults(state: {
    inventory: InventoryItem[];
    logs: LogEntry[];
    achievements: Achievement[];
    armory: {
        upgrades: DisciplineUpgrade[];
    };
    harvest: {
        plots: Plot[];
        veins: MiningVein[];
        upgrades: DisciplineUpgrade[];
    };
    training: {
        nodes: TrainingNode[];
    };
    talent: {
        activeTalents: Talent[];
        struggleTalents: Talent[];
    };
    beasts: {
        upgrades: DisciplineUpgrade[];
    };
    necro: {
        upgrades: DisciplineUpgrade[];
    };
    essence: {
        upgrades: DisciplineUpgrade[];
    };
    forge: {
        smeltingUpgrades: DisciplineUpgrade[];
        mergeUpgrades: DisciplineUpgrade[];
    };
}): void;
