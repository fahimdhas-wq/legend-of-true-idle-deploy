import { classXpReq } from "./XpCurves";
export interface TalentLike {
    id: string;
    rank: number;
    cooldownSeconds: number;
    durationSeconds: number;
    cooldownRemaining: number;
    durationRemaining: number;
    isActive: boolean;
}
export declare function rankScale(rank: number): number;
export declare function durationSeconds(talent: TalentLike, rank: number): number;
export declare function cooldownSeconds(talent: TalentLike, rank: number): number;
/** Talent Points to go from currentRank to the next rank: 1, 1, 2, 3, 5, 6, 8, 10, 12, 14. */
export declare function upgradeCost(currentRank: number): number;
export declare function totalUpgradeCost(fromRank: number, toRank: number): number;
export declare function strugglePowerMultiplier(rank: number): number;
export declare function proficiencyRequirement(rank: number): number;
export declare function proficiencyRemaining(rank: number, currentXp: number): number;
export declare function manaCost(talentId: string): number;
/** Kotlin TalentSystem.tickTimers: decay duration and cooldown; isActive follows duration. */
export declare function tickTimers<T extends TalentLike>(talents: T[], dt: number): T[];
export { classXpReq };
