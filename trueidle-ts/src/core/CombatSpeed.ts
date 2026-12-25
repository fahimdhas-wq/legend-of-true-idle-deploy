// core/CombatSpeed.ts

export const SPEED_1X = 1;
export const SPEED_2X = 2;
export const SPEED_4X = 4;
export const UNLOCK_LEVEL_2X = 15;
export const UNLOCK_LEVEL_4X = 50;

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
