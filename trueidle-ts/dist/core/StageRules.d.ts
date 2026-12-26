/** Sprites drawn in the enemy line on an ordinary encounter. */
export declare const PACK_SIZE = 5;
/** Kills that clear one encounter. */
export declare const KILLS_PER_ENCOUNTER = 1;
export declare function killsRequiredFor(_stageIndex: number): number;
export declare function waveKillsFor(_stageIndex: number): number;
export declare function isBossEncounter(stageIndex: number): boolean;
export declare function visiblePackCount(stageIndex: number, killsInStage: number, isBoss: boolean): number;
export declare function clearedPackOrStage(prevKills: number, newKills: number, stageChanged: boolean): boolean;
export declare function creditMultiplier(depth: number): number;
