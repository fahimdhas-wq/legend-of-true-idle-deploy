// core/CombatSpeed.ts

export const SPEED_1X = 1;
export const SPEED_2X = 2;
export const SPEED_4X = 4;
export const UNLOCK_LEVEL_2X = 15;
export const UNLOCK_LEVEL_4X = 50;
export const OPTIONS: readonly number[] = [SPEED_1X, SPEED_2X, SPEED_4X];

export const DAGGER_MIN_CYCLES_PER_SEC = 1.10;
export const DAGGER_MAX_CYCLES_PER_SEC = 1.75;
export const UNARMED_MIN_CYCLES_PER_SEC = 1.00;
export const UNARMED_MAX_CYCLES_PER_SEC = 1.55;
export const RIFLE_MIN_CYCLES_PER_SEC = 0.90;
export const RIFLE_MAX_CYCLES_PER_SEC = 1.50;
export const MINIGUN_MIN_CYCLES_PER_SEC = 0.85;
export const MINIGUN_MAX_CYCLES_PER_SEC = 1.35;
export const MONSTER_MIN_CYCLES_PER_SEC = 0.72;
export const MONSTER_MAX_CYCLES_PER_SEC = 1.05;

export function requiredLevelFor(speed: number): number {
  switch (speed) {
    case SPEED_2X: return UNLOCK_LEVEL_2X;
    case SPEED_4X: return UNLOCK_LEVEL_4X;
    default: return 1;
  }
}

export function isUnlocked(speed: number, playerLevel: number): boolean {
  return OPTIONS.includes(speed) && playerLevel >= requiredLevelFor(speed);
}

export function combatSpeedSanitize(requestedSpeed: number, playerLevel: number): number {
  const candidate = requestedSpeed >= SPEED_4X ? SPEED_4X
    : requestedSpeed >= SPEED_2X ? SPEED_2X
    : SPEED_1X;
  const unlocked2x = playerLevel >= UNLOCK_LEVEL_2X;
  const unlocked4x = playerLevel >= UNLOCK_LEVEL_4X;

  if (candidate === SPEED_4X && unlocked4x) return SPEED_4X;
  if (candidate === SPEED_2X && unlocked2x) return SPEED_2X;
  if (candidate === SPEED_4X && unlocked2x) return SPEED_2X;
  return SPEED_1X;
}

/** Kotlin's name for the speed sanitizer. */
export const sanitize = combatSpeedSanitize;

/** Stage animation multiplier paired with combatSpeed. */
export function visualAnimationScale(combatSpeed: number): number {
  if (combatSpeed === SPEED_2X) return 1.45;
  if (combatSpeed === SPEED_4X) return 2.05;
  return 1.0;
}

/** Soft-saturate unbounded simulation attack speed into a readable visual rate. */
export function visualCyclesPerSecond(rawAtkSpeed: number, minRate: number, maxRate: number): number {
  const extra = Math.max(0, rawAtkSpeed - 1.0);
  const blend = 1 - Math.exp(-0.72 * extra);
  const rate = minRate + (maxRate - minRate) * blend;
  return Math.max(minRate, Math.min(maxRate, rate));
}
