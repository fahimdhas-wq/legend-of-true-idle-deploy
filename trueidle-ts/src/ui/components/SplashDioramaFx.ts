// SplashDioramaFx.ts — TS port of Kotlin ui/components/SplashDioramaFx.kt.
// Deterministic star/rain/ember seeds plus canvas draw helpers for the splash diorama.

export interface SplashStar {
  xNorm: number;
  yNorm: number;
  phase: number;
  speed: number;
  isCross: boolean;
  colorChannel: number; // 0 = white, 1 = cyan, 2 = gold
}

export interface SplashRainDrop {
  xStartNorm: number;
  phase: number;
  speed: number;
  lengthSteps: number;
  alphaScale: number;
}

export interface SplashEmber {
  xNorm: number;
  phase: number;
  speed: number;
  driftAmp: number;
  isGold: boolean;
}

function buildStars(): SplashStar[] {
  const out: SplashStar[] = [];
  for (let i = 0; i < 26; i++) {
    out.push({
      xNorm: (((i * 53 + 17) % 94) + 3) / 100,
      yNorm: (((i * 37 + 11) % 44) + 4) / 100,
      phase: i * 0.71,
      speed: 1.4 + (i % 5) * 0.45,
      isCross: i % 7 === 0,
      colorChannel: i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0,
    });
  }
  return out;
}

function buildRain(): SplashRainDrop[] {
  const out: SplashRainDrop[] = [];
  for (let i = 0; i < 22; i++) {
    out.push({
      xStartNorm: ((i * 41 + 7) % 100) / 100,
      phase: (i * 0.29) % 1,
      speed: 0.42 + (i % 4) * 0.11,
      lengthSteps: 3 + (i % 3),
      alphaScale: 0.55 + (i % 3) * 0.2,
    });
  }
  return out;
}

function buildEmbers(): SplashEmber[] {
  const out: SplashEmber[] = [];
  for (let i = 0; i < 14; i++) {
    out.push({
      xNorm: (((i * 61 + 13) % 92) + 4) / 100,
      phase: (i * 0.37) % 1,
      speed: 0.085 + (i % 4) * 0.022,
      driftAmp: 0.018 + (i % 3) * 0.008,
      isGold: i % 2 === 0,
    });
  }
  return out;
}

export const SplashDioramaSeeds = {
  stars: buildStars(),
  rain: buildRain(),
  embers: buildEmbers(),
} as const;

export function snapToGrid(value: number, step: number): number {
  return Math.round(value / step) * step;
}

interface Ctx2D {
  fillStyle: string | CanvasGradient | CanvasPattern;
  globalAlpha: number;
  fillRect(x: number, y: number, w: number, h: number): void;
  save(): void;
  restore(): void;
}

function hexToRgba(hex: string, alpha: number): string {
  if (hex.startsWith("rgba") || hex.startsWith("rgb")) return hex;
  const h = hex.replace("#", "");
  if (h.length < 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

function fill(ctx: Ctx2D, color: string, alpha: number, x: number, y: number, w: number, h: number): void {
  if (alpha <= 0) return;
  ctx.fillStyle = hexToRgba(color, alpha);
  ctx.fillRect(x, y, w, h);
}

/** Kotlin drawSplashSkyStarsAndComets. */
export function drawSplashSkyStarsAndComets(
  ctx: Ctx2D,
  options: {
    width: number;
    height: number;
    t: number;
    reducedMotion: boolean;
    pixelUnit: number;
    floorY: number;
    starWhite: string;
    starCyan: string;
    starGold: string;
  },
): void {
  const { width: w, height: h, t, reducedMotion, pixelUnit, floorY, starWhite, starCyan, starGold } = options;
  ctx.save();
  const skyLimitY = floorY - pixelUnit * 8;
  for (const star of SplashDioramaSeeds.stars) {
    const sx = snapToGrid(star.xNorm * w, pixelUnit);
    const sy = snapToGrid(star.yNorm * h, pixelUnit);
    if (sy > skyLimitY) continue;
    const rawWave = reducedMotion ? 0.72 : 0.5 + 0.5 * Math.sin(t * star.speed + star.phase);
    const steppedAlpha = rawWave > 0.85 ? 0.92 : rawWave > 0.55 ? 0.62 : rawWave > 0.30 ? 0.34 : 0.16;
    const base = star.colorChannel === 1 ? starCyan : star.colorChannel === 2 ? starGold : starWhite;
    fill(ctx, base, steppedAlpha, sx, sy, pixelUnit, pixelUnit);
    if (star.isCross && rawWave > 0.72) {
      const arm = steppedAlpha * 0.55;
      fill(ctx, base, arm, sx - pixelUnit, sy, pixelUnit, pixelUnit);
      fill(ctx, base, arm, sx + pixelUnit, sy, pixelUnit, pixelUnit);
      fill(ctx, base, arm, sx, sy - pixelUnit, pixelUnit, pixelUnit);
      fill(ctx, base, arm, sx, sy + pixelUnit, pixelUnit, pixelUnit);
    }
  }
  ctx.restore();
  if (reducedMotion) return;
}

/** Kotlin drawSplashRainAndEmbers (rain streaks + rising embers). */
export function drawSplashRainAndEmbers(
  ctx: Ctx2D,
  options: {
    width: number;
    height: number;
    t: number;
    reducedMotion: boolean;
    floorY: number;
    pixelUnit: number;
    rainColor: string;
    goldColor: string;
    weaponTint: string;
  },
): void {
  const { width: w, height: h, t, reducedMotion, floorY, pixelUnit, rainColor, goldColor, weaponTint } = options;
  if (reducedMotion) return;
  ctx.save();
  for (const drop of SplashDioramaSeeds.rain) {
    const cycle = (((t * drop.speed + drop.phase) % 1) + 1) % 1;
    const xBase = (((drop.xStartNorm - cycle * 0.16 + 1) % 1) * w);
    const yBase = cycle * (h * 0.82);
    const fade = Math.max(0, Math.min(1, Math.sin(cycle * Math.PI))) * 0.34 * drop.alphaScale;
    for (let s = 0; s < drop.lengthSteps; s++) {
      fill(ctx, rainColor, fade * (1 - s * 0.22), snapToGrid(xBase + s * pixelUnit * 0.45, pixelUnit * 0.5), snapToGrid(yBase - s * pixelUnit * 1.2, pixelUnit * 0.5), pixelUnit * 0.45, pixelUnit);
    }
  }
  for (const ember of SplashDioramaSeeds.embers) {
    const cycle = (((t * ember.speed + ember.phase) % 1) + 1) % 1;
    const y = floorY + h * 0.06 - cycle * h * 0.46;
    const sway = Math.sin((t * 1.3 + ember.phase) * 2) * w * ember.driftAmp;
    const x = ember.xNorm * w + sway;
    const fade = Math.max(0, Math.min(1, Math.sin(cycle * Math.PI))) * 0.72;
    fill(ctx, ember.isGold ? goldColor : weaponTint, fade, snapToGrid(x, pixelUnit), snapToGrid(y, pixelUnit), pixelUnit * 0.9, pixelUnit * 0.9);
  }
  ctx.restore();
}

/** Kotlin drawSplashHeroGroundAura: grounded stepped energy band under the hero. */
export function drawSplashHeroGroundAura(
  ctx: Ctx2D,
  options: {
    t: number;
    reducedMotion: boolean;
    heroCenterX: number;
    floorY: number;
    heroUnitScale: number;
    pixelUnit: number;
    goldColor: string;
    cyanColor: string;
    weaponTint: string;
  },
): void {
  const { t, reducedMotion, heroCenterX, floorY, heroUnitScale, pixelUnit, goldColor, cyanColor, weaponTint } = options;
  const pulse = reducedMotion ? 0.72 : 0.55 + 0.45 * Math.sin(t * 3.8);
  const span = 108 * heroUnitScale;
  const tick = reducedMotion ? 0 : Math.floor(t * 10);
  ctx.save();
  const tiles = 10;
  for (let i = 0; i <= tiles; i++) {
    const frac = (i / tiles) * 2 - 1;
    const x = snapToGrid(heroCenterX + frac * span, pixelUnit);
    const archDrop = frac * frac * 3 * pixelUnit * 0.35;
    const y = snapToGrid(floorY - 2 - archDrop, pixelUnit);
    const active = reducedMotion || (i + tick) % 3 !== 0;
    if (!active) continue;
    const color = i % 2 === 0 ? goldColor : cyanColor;
    const edgeFade = Math.max(0.25, Math.min(1, 1 - frac * frac * 0.55));
    fill(ctx, color, 0.52 * pulse * edgeFade, x, y, pixelUnit * 1.4, pixelUnit * 0.85);
  }
  if (!reducedMotion) {
    for (let i = 0; i < 5; i++) {
      const slotPhase = (tick + i * 3) % 7;
      const xNorm = -0.85 + i * 0.42 + (slotPhase % 2 === 0 ? 0.08 : -0.06);
      const baseX = snapToGrid(heroCenterX + xNorm * span, pixelUnit);
      const hSteps = 2 + ((tick + i) % 3);
      const sparkColor = i % 3 === 0 ? goldColor : i % 3 === 1 ? weaponTint : cyanColor;
      const sparkAlpha = (tick + i * 2) % 4 === 0 ? 0.92 : 0.56;
      for (let s = 0; s < hSteps; s++) {
        const jag = s % 2 === 0 ? 0 : i % 2 === 0 ? pixelUnit : -pixelUnit;
        fill(ctx, sparkColor, sparkAlpha * (1 - s * 0.18), baseX + jag, snapToGrid(floorY - (s + 1) * pixelUnit * 1.3, pixelUnit), pixelUnit * 1.05, pixelUnit * 1.15);
      }
    }
  }
  ctx.restore();
}

/** Kotlin drawSplashTapLaserBlast: muzzle flash + traveling pixel plasma bolt. */
export function drawSplashTapLaserBlast(
  ctx: Ctx2D,
  options: {
    width: number;
    shotAgeSec: number;
    reducedMotion: boolean;
    mzX: number;
    mzY: number;
    fxPx: number;
    pixelUnit: number;
    weaponTint: string;
    cyanColor: string;
    coreColor: string;
  },
): void {
  const { width: w, shotAgeSec, reducedMotion, mzX, mzY, fxPx, pixelUnit, weaponTint, cyanColor, coreColor } = options;
  const maxDuration = reducedMotion ? 0.16 : 0.34;
  if (shotAgeSec < 0 || shotAgeSec >= maxDuration) return;
  const p = Math.max(0, Math.min(1, shotAgeSec / maxDuration));
  const flashAlpha = 1 - Math.max(0, Math.min(1, shotAgeSec / 0.16));
  ctx.save();
  if (flashAlpha > 0.02) {
    const armW = (32 + 24 * flashAlpha) * fxPx;
    const armH = (16 + 14 * flashAlpha) * fxPx;
    fill(ctx, weaponTint, 0.78 * flashAlpha, mzX - armW * 0.72, mzY - 3.5 * fxPx, armW, 7 * fxPx);
    fill(ctx, cyanColor, 0.70 * flashAlpha, mzX - 2.6 * fxPx, mzY - armH * 0.5, 5.2 * fxPx, armH);
    fill(ctx, coreColor, 0.96 * flashAlpha, mzX - 7 * fxPx, mzY - 4.5 * fxPx, 14 * fxPx, 9 * fxPx);
  }
  if (!reducedMotion) {
    const travelDist = mzX + w * 0.2;
    const boltHeadX = mzX - p * travelDist * 1.45;
    const boltLen = Math.max(24, 68 * (1 - p * 0.35)) * fxPx;
    const boltFade = Math.max(0, Math.min(1, 1 - p * 0.85));
    fill(ctx, cyanColor, 0.55 * boltFade, boltHeadX, snapToGrid(mzY - 4.5 * fxPx, pixelUnit * 0.5), boltLen, 9 * fxPx);
    fill(ctx, weaponTint, 0.88 * boltFade, boltHeadX, snapToGrid(mzY - 2.6 * fxPx, pixelUnit * 0.5), boltLen * 0.82, 5.2 * fxPx);
    fill(ctx, coreColor, 0.98 * boltFade, boltHeadX, snapToGrid(mzY - 1.8 * fxPx, pixelUnit * 0.5), boltLen * 0.42, 3.6 * fxPx);
    for (let i = 0; i < 4; i++) {
      const sx = snapToGrid(boltHeadX + boltLen * (0.28 + i * 0.22), pixelUnit);
      const sy = snapToGrid(mzY + (i % 2 === 0 ? -1 : 1) * (2 + i * 0.6) * pixelUnit * 0.65, pixelUnit);
      fill(ctx, cyanColor, 0.72 * boltFade * (1 - i * 0.18), sx, sy, pixelUnit, pixelUnit);
    }
  }
  ctx.restore();
}
