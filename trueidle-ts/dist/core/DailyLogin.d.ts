import type { DailyLoginState } from "../model/GameState";
export declare const SPRINT_DAYS = 7;
export declare const CALENDAR_DAYS = 30;
export interface DailyReward {
    day: number;
    gold: number;
    diamonds: number;
    faith: number;
    bones: number;
    potionName: string;
    potionCount: number;
    title: string;
}
export declare const SPRINT_7_REWARDS: DailyReward[];
export declare const CALENDAR_30_REWARDS: DailyReward[];
export declare function nextSprintDay(daily: DailyLoginState): number;
export declare function nextCalendarDay(daily: DailyLoginState): number;
/** Local calendar epoch day (days since 1970-01-01 in the user's timezone). */
export declare function currentEpochDay(nowMs?: number): number;
export declare function msUntilNextDay(nowMs?: number): number;
export declare function formatCountdown(ms: number): string;
export declare function canClaimSprint(daily: DailyLoginState, nowMs?: number): boolean;
export declare function canClaimCalendar(daily: DailyLoginState, nowMs?: number): boolean;
export declare function hasAnyUnclaimedReward(daily: DailyLoginState, nowMs?: number): boolean;
