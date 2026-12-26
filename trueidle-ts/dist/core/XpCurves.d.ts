export declare const GATHERING_CLASS_MAX_LEVEL = 100;
export declare const GATHERING_SKILL_MAX_LEVEL = 100;
export declare const PLAYER_XP_HARDNESS = 5;
export declare const PROFICIENCY_XP_BASE = 100;
export declare const PROFICIENCY_XP_STEP = 1.5;
/** Kotlin classXp: floor(90 * lvl^2.3).coerceAtLeast(100) — no upper level cap. */
export declare function classXp(lvl: number): number;
export declare function skill(lvl: number): number;
export declare function farmingClassXp(lvl: number): number;
export declare function farmingSkillXp(lvl: number): number;
export declare function miningClassXp(lvl: number): number;
export declare function miningSkillXp(lvl: number): number;
export declare function slayer(lvl: number): number;
export declare function slayerXpReq(lvl: number): number;
export declare function player(lvl: number): number;
export declare function playerXpReq(lvl: number): number;
export declare function classXpReq(lvl: number): number;
/** Item proficiency curve: floor(40*lvl^7 + 10*lvl).coerceAtLeast(50), lvl clamped 1..100. */
export declare function proficiency(lvl: number): number;
export declare function proficiencyYieldMultiplier(lvl: number): number;
/** Beast leveling curve: floor(45*lvl^2.1 + 30*lvl).coerceAtLeast(80), lvl clamped 1..100. */
export declare function beastLvlXp(lvl: number): number;
/** Minion leveling curve: floor(35*lvl^2 + 20*lvl).coerceAtLeast(50), lvl clamped 1..100. */
export declare function minionLvlXp(lvl: number): number;
/** Struggle talent proficiency: floor(100 * 1.5^rank).coerceAtLeast(100), rank 0..15. */
export declare function talentProficiency(rank: number): number;
export declare function smithingSkillXp(lvl: number): number;
export declare function herbloreSkillXp(lvl: number): number;
