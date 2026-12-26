export declare const LEVELS_PER_BONUS_POINT = 10;
export declare const ANY_HOSTILE = "Any Hostile";
export declare const KILL_COUNTS: number[];
export declare const REROLL_CHARGES_PER_COMPLETION = 1;
export declare const MAX_TASKS = 10;
/** Kotlin SlayerState.MAX_REROLL_CHARGES — banked free rerolls cap. */
export declare const MAX_REROLL_CHARGES = 5;
/** Kotlin SlayerState.REROLL_PITY — rerolls without special spoils before a guaranteed drop. */
export declare const REROLL_PITY = 3;
/** Kotlin SlayerAutomationSettings.SLOT_INHERIT — slot uses the global target. */
export declare const SLOT_INHERIT = -1;
export declare function killCountPool(tierRank: number): number[];
export declare function matchesTarget(targetName: string, monsterName: string): boolean;
export declare function bonusPoints(level: number): number;
export declare function bonusGoldPercent(level: number): number;
export declare function scaledPoints(basePoints: number, level: number): number;
export declare function scaledGold(baseGold: number, level: number): number;
export declare function contractXp(tierRank: number): number;
export declare function diamondCompletionCost(tierRank: number, requiredKills: number): number;
export declare function rerollGoldCost(level: number, paidStreak: number): number;
export declare function nextRerollCost(level: number, charges: number, paidStreak: number): number;
export declare function nextBonusPointLevel(level: number): number;
export declare function maxTasksForLevel(slayerLvl: number): number;
export declare function nextTaskSlotLevel(slayerLvl: number): number | null;
export declare function maxTierRankForLevel(slayerLvl: number): number;
export interface BonusRewards {
    diamonds: number;
    faith: number;
    bones: number;
    extraGold: number;
}
export declare function rollBonusRewards(tierRank: number, baseGold: number, random?: () => number, force?: boolean): BonusRewards;
export declare function tierIdForRank(tierRank: number): string;
