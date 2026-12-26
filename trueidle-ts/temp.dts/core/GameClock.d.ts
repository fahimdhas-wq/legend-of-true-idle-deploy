export interface GameClock {
    wallMs(): number;
    elapsedMs(): number;
    bootCount(): number;
}
export interface ClockSnapshot {
    wallMs: number;
    elapsedMs: number;
    bootCount: number;
}
export declare const systemClock: GameClock;
export declare const GameClock: {
    readonly SYSTEM: GameClock;
};
/** Kotlin GameClock.snapshot(). */
export declare function snapshot(clock?: GameClock): ClockSnapshot;
/** Clock that always returns fixed values (tests / replay). */
export declare function fixedClock(wall: number, elapsed?: number, boots?: number): GameClock;
