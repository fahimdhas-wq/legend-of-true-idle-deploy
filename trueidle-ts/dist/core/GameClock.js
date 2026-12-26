// GameClock.ts — TS port of Kotlin core/GameClock.kt.
// Injectable clock abstraction: wall time, monotonic elapsed time and boot count.
const ORIGIN = typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
export const systemClock = {
    wallMs() {
        return Date.now();
    },
    elapsedMs() {
        const now = typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
        return Math.max(0, Math.floor(now - ORIGIN));
    },
    bootCount() {
        return 0;
    },
};
export const GameClock = {
    SYSTEM: systemClock,
};
/** Kotlin GameClock.snapshot(). */
export function snapshot(clock = systemClock) {
    return {
        wallMs: clock.wallMs(),
        elapsedMs: clock.elapsedMs(),
        bootCount: clock.bootCount(),
    };
}
/** Clock that always returns fixed values (tests / replay). */
export function fixedClock(wall, elapsed = 0, boots = 0) {
    return {
        wallMs: () => wall,
        elapsedMs: () => elapsed,
        bootCount: () => boots,
    };
}
