import { GameState } from "../model/GameState";
/** Returns the live counter that feeds achievement `id` (Kotlin AchievementSystem.progressFor). */
export declare function progressFor(s: GameState, id: string): number;
/** Kotlin AchievementSystem.evaluate: recomputes progress for locked entries. */
export declare function evaluateAchievements(s: GameState): void;
