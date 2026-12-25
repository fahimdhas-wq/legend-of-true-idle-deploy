// ui/util_format.ts — reused bar/radial/round helpers

function barWidthValue(h: number, maxW: number, low: number, high: number): number {
  if (h <= low) return 0;
  if (h >= high) return maxW;
  return ((h - low) / (high - low)) * maxW;
}

function barHeightValue(h: number, maxH: number, low: number, high: number): number {
  if (h <= low) return 0;
  if (h >= high) return maxH;
  return ((h - low) / (high - low)) * maxH;
}

export function barWidth(h: number, maxW: number = 200): string {
  return `${Math.max(1.0, Math.min(maxW, barWidthValue(h, maxW, 1.0, 100.0)))}px`;
}

export function barHeight(h: number, maxH: number = 80): string {
  return `${Math.max(1.5, Math.min(maxH, barHeightValue(h, maxH, 1.5, 8.0)))}px`;
}

export function radialValue(r: number, maxR: number = 200): number {
  const low = 1;
  const high = 7;
  if (r <= low) return 0;
  if (r >= high) return maxR;
  return ((r - low) / (high - low)) * maxR;
}

function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}

function percentDecimals(value: number): number {
  return 1;
}

export function roundPercent(p: number, q: number): string {
  const value = Math.max(0, Math.min(1e8, p)) / Math.max(1, q);
  return clamp(value, 0, 1).toFixed(percentDecimals(value));
}
