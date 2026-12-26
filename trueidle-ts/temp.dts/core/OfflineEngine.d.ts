import type { GameState, OfflineLoot } from "../model/GameState";
import { type Derived } from "./DerivedStats";
export declare const SAFETY = 1.25;
export declare const AEGIS_DRAIN_PER_SEC = 0.5;
export declare const MAX_OFFLINE_STAGES = 20000;
/** Kotlin OfflineEngine.binomial: exact loop for n <= 30, normal approximation above. */
export declare function binomial(rng: () => number, n: number, p: number): number;
/** Kotlin OfflineEngine.compute. */
export declare function computeOffline(s: GameState, d: Derived | undefined, awayMs: number, rng?: () => number): OfflineLoot;
