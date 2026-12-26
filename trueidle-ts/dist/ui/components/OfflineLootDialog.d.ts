import type { GameState, OfflineLoot } from "../../model/GameState";
import "./components.css";
export declare const OFFLINE_LOOT_WRAP_CLASS = "offline-loot-wrap sui-root";
export declare const OFFLINE_LOOT_CLASS = "offline-loot";
export declare const OFFLINE_LOOT_SCROLL_CLASS = "offline-loot-scroll";
export declare const OFFLINE_LOOT_ROW_CLASS = "offline-loot-row";
export declare const OFFLINE_LOOT_TILE_CLASS = "offline-loot-tile";
export interface LevelProjection {
    level: number;
    xp: number;
    levels: number;
}
/**
 * Mirrors the claim: banked XP rolls through the same player curve the engine
 * uses (Kotlin `projectLevel`).
 */
export declare function projectLevel(level: number, xp: number, gain: number): LevelProjection;
export interface OfflineLootDialogProps {
    loot: OfflineLoot;
    state: GameState;
    /** 0..1 reveal progress for the Kotlin 480ms count-up; defaults to 1. */
    revealProgress?: number;
    /** Forces full values (Kotlin `LocalReducedMotion`). */
    reducedMotion?: boolean;
    className?: string;
    testId?: string;
}
export declare function offlineLootDialogHTML(props: OfflineLootDialogProps): string;
