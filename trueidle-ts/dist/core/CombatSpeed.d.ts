export declare const SPEED_1X = 1;
export declare const SPEED_2X = 2;
export declare const SPEED_4X = 4;
export declare const UNLOCK_LEVEL_2X = 15;
export declare const UNLOCK_LEVEL_4X = 50;
export declare const OPTIONS: readonly number[];
export declare const DAGGER_MIN_CYCLES_PER_SEC = 1.1;
export declare const DAGGER_MAX_CYCLES_PER_SEC = 1.75;
export declare const UNARMED_MIN_CYCLES_PER_SEC = 1;
export declare const UNARMED_MAX_CYCLES_PER_SEC = 1.55;
export declare const RIFLE_MIN_CYCLES_PER_SEC = 0.9;
export declare const RIFLE_MAX_CYCLES_PER_SEC = 1.5;
export declare const MINIGUN_MIN_CYCLES_PER_SEC = 0.85;
export declare const MINIGUN_MAX_CYCLES_PER_SEC = 1.35;
export declare const MONSTER_MIN_CYCLES_PER_SEC = 0.72;
export declare const MONSTER_MAX_CYCLES_PER_SEC = 1.05;
export declare function requiredLevelFor(speed: number): number;
export declare function isUnlocked(speed: number, playerLevel: number): boolean;
export declare function combatSpeedSanitize(requestedSpeed: number, playerLevel: number): number;
/** Kotlin's name for the speed sanitizer. */
export declare const sanitize: typeof combatSpeedSanitize;
/** Stage animation multiplier paired with combatSpeed. */
export declare function visualAnimationScale(combatSpeed: number): number;
/** Soft-saturate unbounded simulation attack speed into a readable visual rate. */
export declare function visualCyclesPerSecond(rawAtkSpeed: number, minRate: number, maxRate: number): number;
