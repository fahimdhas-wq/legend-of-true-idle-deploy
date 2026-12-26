// GameClock.ts — TS port of Kotlin core/GameClock.kt.
// Injectable clock abstraction: wall time, monotonic elapsed time and boot count.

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

const ORIGIN = typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();

export const systemClock: GameClock = {
  wallMs(): number {
    return Date.now();
  },
  elapsedMs(): number {
    const now = typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
    return Math.max(0, Math.floor(now - ORIGIN));
  },
  bootCount(): number {
    return 0;
  },
};

export const GameClock = {
  SYSTEM: systemClock,
} as const;

/** Kotlin GameClock.snapshot(). */
export function snapshot(clock: GameClock = systemClock): ClockSnapshot {
  return {
    wallMs: clock.wallMs(),
    elapsedMs: clock.elapsedMs(),
    bootCount: clock.bootCount(),
  };
}

/** Clock that always returns fixed values (tests / replay). */
export function fixedClock(wall: number, elapsed = 0, boots = 0): GameClock {
  return {
    wallMs: () => wall,
    elapsedMs: () => elapsed,
    bootCount: () => boots,
  };
}
