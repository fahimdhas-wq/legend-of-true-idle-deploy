// SaturatingMath.ts — TS port of Kotlin core/SaturatingMath.kt.
// Saturating arithmetic for idle-game values: clamp at JS safe-integer bounds instead of wrapping.

const MAX_SAFE = Number.MAX_SAFE_INTEGER;
const MIN_SAFE = Number.MIN_SAFE_INTEGER;

function clampSafe(v: number): number {
  if (!Number.isFinite(v)) return v > 0 ? MAX_SAFE : v < 0 ? MIN_SAFE : 0;
  if (v > MAX_SAFE) return MAX_SAFE;
  if (v < MIN_SAFE) return MIN_SAFE;
  return v;
}

export const SaturatingMath = {
  /** Saturating add (Kotlin Long bounds -> JS safe-integer bounds). */
  add(a: number, b: number): number {
    const sum = a + b;
    if (b > 0 && a > MAX_SAFE - b) return MAX_SAFE;
    if (b < 0 && a < MIN_SAFE - b) return MIN_SAFE;
    return clampSafe(sum);
  },

  addNonNegative(a: number, b: number): number {
    return SaturatingMath.add(Math.max(0, a), Math.max(0, b));
  },

  addNonNegativeInt(a: number, b: number): number {
    const sum = Math.trunc(Math.max(0, a)) + Math.trunc(Math.max(0, b));
    return Math.max(0, Math.min(2147483647, sum));
  },

  multiply(a: number, b: number): number {
    if (a === 0 || b === 0) return 0;
    const product = a * b;
    if (!Number.isFinite(product) || Math.abs(product) > MAX_SAFE) {
      return (a > 0) === (b > 0) ? MAX_SAFE : MIN_SAFE;
    }
    return Math.trunc(product);
  },
} as const;

export function safeAddNonNegative(a: number, b: number): number {
  return SaturatingMath.addNonNegative(a, b);
}

export function addNonNegative(a: number, b: number): number {
  return SaturatingMath.addNonNegative(a, b);
}

export function addNonNegativeInt(a: number, b: number): number {
  return SaturatingMath.addNonNegativeInt(a, b);
}

export function multiply(a: number, b: number): number {
  return SaturatingMath.multiply(a, b);
}

// Existing port export names (used by Engine/TrainingCaps/DevTools).
export const saturatingAdd = SaturatingMath.add;
export const saturatingAddNonNegative = SaturatingMath.addNonNegative;
export const saturatingAddNonNegativeInt = SaturatingMath.addNonNegativeInt;
export const saturatingMultiply = SaturatingMath.multiply;
