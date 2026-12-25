// core/SaturatingMath.ts — saturating arithmetic for large values

export function saturatingAdd(a: number, b: number): number {
  if (b > 0 && a > Number.MAX_SAFE_INTEGER - b) return Number.MAX_SAFE_INTEGER;
  if (b < 0 && a < Number.MIN_SAFE_INTEGER - b) return Number.MIN_SAFE_INTEGER;
  return a + b;
}

export function saturatingAddNonNegative(a: number, b: number): number {
  return saturatingAdd(Math.max(0, a), Math.max(0, b));
}

export function saturatingAddNonNegativeInt(a: number, b: number): number {
  return Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, a + b));
}

export function saturatingMultiply(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  const result = a * b;
  if (!isFinite(result)) {
    return (a > 0) === (b > 0) ? Number.MAX_SAFE_INTEGER : Number.MIN_SAFE_INTEGER;
  }
  return Math.round(result);
}
