/** Levels in one STR/VIT/INT rank. Ten ranks put their final cap at 10,000,000. */
export declare const STAT_LEVELS_PER_RANK = 1000000;
/** Levels in one Luck rank; 100 per rank x 10 ranks = 1,000 levels = 100% drop chance. */
export declare const LUCK_LEVELS_PER_RANK = 100;
export declare const LUCK_MAX_LEVEL = 1000;
export declare const DEFAULT_MAX_LEVEL = 1000000;
export declare const CRIT_MAX_LEVEL = 200;
export declare const SPEED_MAX_LEVEL = 20;
export declare const DROP_RATE_BASE = 0.05;
export declare const DROP_RATE_MAX = 1;
export declare const DROP_RATE_MAX_LEVEL = 1000;
export declare const XP_MAX_LEVEL = 1000;
export declare const XP_BONUS_PER_LEVEL = 0.00001;
export declare const XP_BONUS_CAP = 0.01;
export declare const SPEED_BONUS_CAP = 1;
export declare const TIER_NAMES: readonly string[];
export declare const MAX_RANK = 9;
export declare const BASIC_STAT_NAMES: Readonly<Record<string, string>>;
export declare const ALL_NODE_IDS: readonly string[];
export declare const SMALL_STEP = 2;
export declare const BAND_STEP = 3;
export declare const BASE_BY_ID: Readonly<Record<string, number>>;
/** Levels in one rank of `id`, or 0 when the node has no rank ladder. */
export declare function levelsPerRank(id: string): number;
/** Cap of ONE rank for the ranked basics; the flat cap for every unranked node. */
export declare function maxLevel(id: string): number;
export declare function isBasicStat(id: string): boolean;
/** Total levels bought across every rank of `id`. Never exceeds maxTotalLevel. */
export declare function totalLevel(id: string, rank: number, level: number): number;
/** Highest cumulative level `id` can reach. */
export declare function maxTotalLevel(id: string): number;
export declare function totalCap(id: string): number;
export declare function tierForRank(rank: number): string;
export declare function displayName(statName: string, rank: number): string;
export declare function nodeName(id: string, rank: number, fallbackName: string): string;
export interface TrainingLike {
    nodes: Array<{
        id: string;
        maxed?: boolean;
    }>;
}
export declare function maxedNodeCount(training: TrainingLike): number;
export declare function isAllMaxed(training: TrainingLike): boolean;
/** Luck drop chance: linear climb from 5% at total level 0 to 100% at level 1,000. */
export declare function dropChance(level: number): number;
export declare function stepFor(id: string): number;
export declare function baseFor(id: string): number;
/** Price of the next level for a node at `level` (level -> level + 1). */
export declare function nextPrice(id: string, level: number): number;
/** Gold a run of `count` consecutive levels costs from `level`. */
export declare function bulkCost(id: string, level: number, count: number): number;
/** Largest run of levels from `level` that `gold` can pay for, never more than `remaining`. */
export declare function affordableLevels(id: string, level: number, remaining: number, gold: number): number;
/** Exact total Credits required to max all 9 nodes from level 0. */
export declare function totalMaxCost(): number;
