// DragonSlayerSplashBackdrop.ts — TS port of Kotlin ui/components/DragonSlayerSplashBackdrop.kt.
// Animated pixel-art splash diorama drawn on a 2D canvas: star sky, rain, embers,
// hero ground aura, tap laser blast and layered dragon/wyrm imagery.

import { colors } from "../theme";
import { CyberSectorBiome } from "../stage/CyberSectorBiome";
import {
  SplashDioramaSeeds,
  drawSplashHeroGroundAura,
  drawSplashRainAndEmbers,
  drawSplashSkyStarsAndComets,
  drawSplashTapLaserBlast,
  snapToGrid,
} from "./SplashDioramaFx";
import { assetUrl } from "../assets/assetUrl";

export interface SplashBackdropOptions {
  reducedMotion: boolean;
  particlesEnabled?: boolean;
  playerFloor?: number;
  heroUnitScale?: number;
  width: number;
  height: number;
}

export interface SplashBackdropFrame {
  t: number;
  shotAgeSec: number;
}

/** HTML canvas element used by the Dragonfall splash diorama. */
export function dragonSlayerSplashBackdropHTML(options: { width?: number; height?: number; className?: string } = {}): string {
  const w = options.width ?? 1280;
  const h = options.height ?? 720;
  return `<canvas class="splash-diorama-canvas ${options.className ?? ""}" data-splash-diorama width="${w}" height="${h}" style="display:block;width:100%;height:100%;image-rendering:pixelated;background:${colors.base};"></canvas>`;
}

/**
 * Draw one frame of the splash diorama (Kotlin DragonSlayerSplashBackdrop composable).
 * Returns the latest animation time so hosts can advance the loop.
 */
export function drawDragonSlayerSplashFrame(
  ctx: CanvasRenderingContext2D,
  options: SplashBackdropOptions,
  frame: SplashBackdropFrame,
): void {
  const { width: w, height: h, reducedMotion, particlesEnabled = true, playerFloor = 1 } = options;
  const biome = CyberSectorBiome.forFloor(playerFloor);
  const pixelUnit = Math.max(2, Math.round(Math.min(w, h) / 220));
  const floorY = snapToGrid(h * 0.80, pixelUnit);
  const heroUnitScale = options.heroUnitScale ?? 1;
  const heroCenterX = Math.round(w * 0.5);
  const t = frame.t;

  // Sky backdrop gradient.
  const sky = ctx.createLinearGradient(0, 0, 0, floorY);
  sky.addColorStop(0, colors.base);
  sky.addColorStop(0.55, colors.raised);
  sky.addColorStop(1, biome.deckFill);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Horizon glow band in biome accent.
  const glow = ctx.createLinearGradient(0, floorY - pixelUnit * 14, 0, floorY);
  glow.addColorStop(0, "rgba(0,0,0,0)");
  glow.addColorStop(1, biome.skyTint);
  ctx.fillStyle = glow;
  ctx.fillRect(0, floorY - pixelUnit * 14, w, pixelUnit * 14);

  // Distant neon city / abyss fortress silhouette towers.
  ctx.fillStyle = colors.card;
  for (let i = 0; i < 14; i++) {
    const star = SplashDioramaSeeds.stars[i % SplashDioramaSeeds.stars.length];
    const towerW = pixelUnit * (5 + (i % 4) * 3);
    const towerH = pixelUnit * (10 + ((i * 7) % 16));
    const x = snapToGrid(star.xNorm * w, pixelUnit);
    ctx.fillRect(x, floorY - towerH, towerW, towerH);
    ctx.fillStyle = biome.accent;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x + pixelUnit, floorY - towerH + pixelUnit * 2, pixelUnit, pixelUnit);
    ctx.globalAlpha = 1;
    ctx.fillStyle = colors.card;
  }

  // Ground deck.
  ctx.fillStyle = colors.base;
  ctx.fillRect(0, floorY, w, h - floorY);
  ctx.fillStyle = biome.gridLine;
  ctx.fillRect(0, floorY, w, Math.max(1, pixelUnit * 0.5));
  for (let gx = 0; gx < w; gx += pixelUnit * 8) {
    ctx.fillStyle = biome.gridLine;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(gx, floorY + pixelUnit, Math.max(1, pixelUnit * 0.35), h - floorY);
  }
  ctx.globalAlpha = 1;

  // Particles: stars + rain + embers.
  if (particlesEnabled) {
    drawSplashSkyStarsAndComets(ctx as any, {
      width: w, height: h, t, reducedMotion, pixelUnit, floorY,
      starWhite: colors.textPrimary, starCyan: colors.chrome, starGold: colors.credits,
    });
    drawSplashRainAndEmbers(ctx as any, {
      width: w, height: h, t, reducedMotion, floorY, pixelUnit,
      rainColor: colors.chrome, goldColor: colors.credits, weaponTint: biome.accent,
    });
  }

  // Slain wyrm silhouette (falls back to a pixel shape if the asset is unavailable in canvas).
  drawPixelDragonSilhouette(ctx, w, floorY, pixelUnit, t, reducedMotion, biome.deckTrim);

  // Hero ground aura + hero silhouette.
  drawSplashHeroGroundAura(ctx as any, {
    t, reducedMotion, heroCenterX, floorY, heroUnitScale, pixelUnit,
    goldColor: colors.credits, cyanColor: colors.chrome, weaponTint: biome.accent,
  });
  drawHeroSilhouette(ctx, heroCenterX, floorY, pixelUnit, heroUnitScale, colors.chrome, colors.textPrimary, reducedMotion, t);

  // Tap laser blast (muzzle flash + plasma bolt).
  if (particlesEnabled) {
    drawSplashTapLaserBlast(ctx as any, {
      width: w, shotAgeSec: frame.shotAgeSec, reducedMotion,
      mzX: heroCenterX - 26 * pixelUnit * heroUnitScale,
      mzY: floorY - 26 * pixelUnit * heroUnitScale,
      fxPx: heroUnitScale * 0.6, pixelUnit,
      weaponTint: biome.accent, cyanColor: colors.chrome, coreColor: colors.textPrimary,
    });
  }

  // Vignette.
  ctx.fillStyle = particlesEnabled ? "rgba(0,0,0,0.22)" : "rgba(0,0,0,0.30)";
  ctx.fillRect(0, 0, w, pixelUnit * 4);
  ctx.fillRect(0, h - pixelUnit * 4, w, pixelUnit * 4);
}

function drawPixelDragonSilhouette(
  ctx: CanvasRenderingContext2D, w: number, floorY: number, px: number,
  t: number, reducedMotion: boolean, trim: string,
): void {
  const drift = reducedMotion ? 0 : Math.round(Math.sin(t * 0.8) * px * 1.5);
  const baseX = Math.round(w * 0.66) + drift;
  const baseY = floorY - px * 10;
  ctx.fillStyle = "#1e2430";
  // Body.
  ctx.fillRect(baseX, baseY, px * 16, px * 6);
  // Neck + head.
  ctx.fillRect(baseX - px * 4, baseY - px * 3, px * 6, px * 4);
  ctx.fillRect(baseX - px * 7, baseY - px * 4, px * 4, px * 2);
  // Wings.
  ctx.fillRect(baseX + px * 3, baseY - px * 8, px * 10, px * 4);
  ctx.fillRect(baseX + px * 5, baseY - px * 10, px * 6, px * 2);
  // Tail.
  ctx.fillRect(baseX + px * 16, baseY + px * 2, px * 6, px * 2);
  // Trim accents (eyes / spine).
  ctx.fillStyle = trim;
  ctx.fillRect(baseX - px * 6, baseY - px * 3, px, px);
  ctx.fillRect(baseX + px * 2, baseY - px * 1, px * 10, Math.max(1, Math.round(px * 0.5)));
}

function drawHeroSilhouette(
  ctx: CanvasRenderingContext2D, cx: number, floorY: number, px: number, scale: number,
  accent: string, highlight: string, reducedMotion: boolean, t: number,
): void {
  const u = px * scale;
  const bob = reducedMotion ? 0 : Math.round(Math.sin(t * 2.4) * u * 0.35);
  const top = floorY - 34 * u + bob;
  const left = cx - 8 * u;
  // Legs.
  ctx.fillStyle = "#141821";
  ctx.fillRect(left + 2 * u, floorY - 14 * u, 5 * u, 14 * u);
  ctx.fillRect(left + 9 * u, floorY - 14 * u, 5 * u, 14 * u);
  // Torso armor.
  ctx.fillStyle = "#232a38";
  ctx.fillRect(left + 1 * u, top + 10 * u, 14 * u, 11 * u);
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.7;
  ctx.fillRect(left + 5 * u, top + 12 * u, 6 * u, 3 * u);
  ctx.globalAlpha = 1;
  // Head + visor.
  ctx.fillStyle = "#1b2230";
  ctx.fillRect(left + 4 * u, top + 2 * u, 8 * u, 8 * u);
  ctx.fillStyle = highlight;
  ctx.fillRect(left + 5 * u, top + 4 * u, 6 * u, 1.6 * u);
  // Weapon arm / rifle.
  ctx.fillStyle = "#2e3a4d";
  ctx.fillRect(left - 9 * u, top + 13 * u, 11 * u, 2.6 * u);
  ctx.fillStyle = accent;
  ctx.fillRect(left - 11 * u, top + 13 * u, 3 * u, 2.6 * u);
  // Cape.
  ctx.fillStyle = "#171d29";
  ctx.fillRect(left + 13 * u, top + 11 * u, 4 * u, 13 * u);
}

/** Draw a single static splash frame (e.g. for a one-off preview canvas). */
export function renderDragonSlayerSplashStill(canvas: HTMLCanvasElement, options: SplashBackdropOptions): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  drawDragonSlayerSplashFrame(ctx, options, { t: 0.4, shotAgeSec: -1 });
}

/** Asset file names used by the HTML splash screen (copied Kotlin drawables). */
export const SPLASH_ASSETS = {
  backdrop: assetUrl("img_splash_dragonfall_bg.png"),
  titleLogo: assetUrl("img_splash_title_logo.png"),
  slainWyrm: assetUrl("img_splash_slain_wyrm.png"),
  emblem: assetUrl("img_true_idle_emblem.jpg"),
} as const;

export { CyberSectorBiome };
