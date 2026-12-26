// StageHeroLayerRenderer.ts — TS port of Kotlin ui/stage/StageHeroLayerRenderer.kt.
// Draws the hero composite on the battle stage: sprite sheet, tier accent glow,
// weapon stance, showcase motion (idle breathing / attack preview) and muzzle flash.

import { colors } from "../theme";
import { HeroEquipmentVisualState, rgba } from "./StageModels";
import { HeroShowcaseMotion } from "./HeroModularAtlases";
import { HeroStanceClips, HeroWeaponStance, SpriteClipSpec } from "./SpriteClip";
import { StageViewport } from "./BattleStageViewport";
import { drawHeroSpriteCentered, drawMuzzleFlash, resolveStageScaleMetrics } from "./HeroPaperDollRenderer";

export interface HeroCompositeInput {
  visual: HeroEquipmentVisualState;
  stance: HeroWeaponStance;
  motion: HeroShowcaseMotion;
  anim: "IDLE" | "RUN" | "WINDUP" | "SLASH" | "HIT" | "RECOVER";
  animTime: number;
  attackProgress: number;
  hitFlash: number;
  timeSec: number;
  reducedMotion: boolean;
  previewActive: boolean;
}

function heroClipFor(stance: HeroWeaponStance, anim: HeroCompositeInput["anim"]): SpriteClipSpec {
  const table = HeroStanceClips.forStance(stance);
  switch (anim) {
    case "RUN": return table.run;
    case "WINDUP": return table.windup;
    case "SLASH": return table.attack;
    case "HIT": return table.hit;
    case "RECOVER": return table.recover;
    case "IDLE":
    default: return table.idle;
  }
}

/** Draw the equipped hero composite. Returns true when the hero sprite was drawn. */
export function drawHeroEquippedComposite(
  ctx: CanvasRenderingContext2D,
  view: StageViewport,
  input: HeroCompositeInput,
): boolean {
  const metrics = resolveStageScaleMetrics(view.height);
  const { visual, stance, motion, timeSec, reducedMotion } = input;

  // Equipped tier accent glow under the hero.
  const accent = visual.richestAccent() ?? colors.chrome;
  const pulse = reducedMotion ? 0.38 : 0.30 + 0.22 * Math.sin(timeSec * 3.4);
  const glowRadius = metrics.heroHeightPx * 0.62;
  const glow = ctx.createRadialGradient(view.heroX, view.groundY - 6, 0, view.heroX, view.groundY - 6, glowRadius);
  glow.addColorStop(0, rgba(accent, pulse));
  glow.addColorStop(1, rgba(accent, 0));
  ctx.save();
  ctx.fillStyle = glow;
  ctx.fillRect(view.heroX - glowRadius, view.groundY - 6 - glowRadius, glowRadius * 2, glowRadius * 2);
  ctx.restore();

  // Ground shadow.
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.beginPath();
  ctx.ellipse(Math.round(view.heroX), Math.round(view.groundY + 2), Math.round(metrics.heroHeightPx * 0.26), Math.round(view.pixelUnit * 2.2), 0, 0, Math.PI * 2);
  ctx.fill();

  // Sprite transform: showcase motion + attack lunge.
  const clip = heroClipFor(stance, input.anim);
  const frame = clip.frameAtTime(input.animTime);
  void frame;
  const lungePx = stance === HeroWeaponStance.RIFLE || stance === HeroWeaponStance.MINIGUN
    ? -view.pixelUnit * 2
    : view.pixelUnit * 9;
  const lunge = input.anim === "SLASH" ? Math.sin(Math.max(0, Math.min(1, input.attackProgress)) * Math.PI) * lungePx : 0;
  const slowMotion = reducedMotion
    ? { dx: 0, dy: 0, rotDeg: 0, scaleX: 1, scaleY: 1 }
    : motion;
  const squash = 1 + (input.anim === "SLASH" ? 0.04 : 0) - (input.anim === "HIT" ? 0.05 : 0);

  ctx.save();
  ctx.translate(Math.round(view.heroX + slowMotion.dx + lunge), Math.round(view.groundY + slowMotion.dy));
  ctx.rotate((slowMotion.rotDeg * Math.PI) / 180);
  ctx.scale(slowMotion.scaleX, slowMotion.scaleY);
  const drew = drawHeroSpriteCentered(ctx, 0, 0, metrics.heroHeightPx, {
    squash,
    alpha: input.anim === "RECOVER" ? 0.82 : 1,
  });
  if (!drew) {
    // Fallback pixel silhouette if the hero sheet failed to load.
    drawFallbackHero(ctx, metrics.heroHeightPx, accent);
  }
  ctx.restore();

  // Hit flash over the hero.
  if (input.hitFlash > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.55, input.hitFlash * 0.55);
    ctx.fillStyle = colors.hp;
    ctx.beginPath();
    ctx.ellipse(Math.round(view.heroX), Math.round(view.groundY - metrics.heroHeightPx * 0.45), Math.round(metrics.heroHeightPx * 0.24), Math.round(metrics.heroHeightPx * 0.42), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Weapon muzzle flash during attack frames for ranged stances.
  if (input.anim === "SLASH" && (stance === HeroWeaponStance.RIFLE || stance === HeroWeaponStance.MINIGUN || input.previewActive)) {
    const muzzleX = view.heroX + metrics.heroHeightPx * 0.42 + slowMotion.dx;
    const muzzleY = view.groundY - metrics.heroHeightPx * 0.52;
    const flashAlpha = Math.max(0, 1 - input.attackProgress * 1.2);
    if (flashAlpha > 0.02) {
      const row = stance === HeroWeaponStance.MINIGUN ? 1 : 0;
      drawMuzzleFlash(ctx, Math.floor(input.attackProgress * 10) + 8, muzzleX, muzzleY, metrics.heroHeightPx * 0.42, row, flashAlpha);
    }
  }
  return drew;
}

function drawFallbackHero(ctx: CanvasRenderingContext2D, height: number, accent: string): void {
  const u = height / 16;
  ctx.fillStyle = "#232a38";
  ctx.fillRect(-3 * u, -10 * u, 6 * u, 6 * u);
  ctx.fillStyle = "#1b2230";
  ctx.fillRect(-2 * u, -14 * u, 4 * u, 4 * u);
  ctx.fillStyle = accent;
  ctx.fillRect(-1 * u, -12.5 * u, 2.4 * u, 0.8 * u);
  ctx.fillStyle = "#141821";
  ctx.fillRect(-2.4 * u, -4 * u, 2 * u, 4 * u);
  ctx.fillRect(0.4 * u, -4 * u, 2 * u, 4 * u);
}

/** Draw a small hero bust portrait in a HUD chip position (Kotlin drawHeroPortraitBust usage). */
export function drawStageHeroPortrait(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sizePx: number,
): void {
  ctx.save();
  ctx.fillStyle = "rgba(11,12,15,0.86)";
  ctx.fillRect(x, y, sizePx, sizePx);
  ctx.strokeStyle = colors.chrome;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, sizePx - 1, sizePx - 1);
  ctx.restore();
}
