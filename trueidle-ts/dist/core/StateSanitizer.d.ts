import { GameState } from "../model/GameState";
/** Kotlin Balance.MAX_STAGE = total encounters in the 100k hierarchy. */
export declare const MAX_STAGE = 100000;
export declare const DEV_MIN_SPEED = 1;
export declare const DEV_MAX_SPEED = 100;
export declare const DEV_MAX_CURRENCY = 10000000000000;
export declare const DEV_MAX_CLASS_LEVEL = 100;
export declare const DEV_MAX_SKILL_LEVEL = 100;
export declare const AUTO_POTION_THRESHOLDS: number[];
export declare const MAX_LEVEL = 100;
export declare const AUTO_COLLECT_LEVEL = 10;
export declare const RESERVED_ID_FLOOR = 100;
export declare function nextIdFrom(source: GameState): number;
/** Kotlin StateSanitizer.sanitize. */
export declare function sanitizeState(input: GameState): GameState;
