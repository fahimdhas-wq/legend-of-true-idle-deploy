// StageActorRenderer.ts — TS port of Kotlin ui/stage/StageActorRenderer.kt.
// Draws the enemy archetype sprite (3x3 sheets), hover/bob/hit/death animation,
// enemy health bar and the hero composite on the battle stage.

import { colors } from "../theme";
import { MonsterAuraKind, MonsterVisualSpec, rgba } from "./StageModels";
import { StageViewport } from "./BattleStageViewport";
import { getMonsterSheet, SHEET_COLS, SHEET_ROWS, warmStageImage, STAGE_SPRITE_FILES } from "./StageSpriteCache";
import { drawHeroEquippedComposite, HeroCompositeInput } from "./StageHeroLayerRenderer";
import { resolveStageScaleMetrics } from "./HeroPaperDollRenderer";

export interface EnemyRenderState {
  visual: MonsterVisualSpec;
  anim: "SPAWN" | "IDLE" | "WINDUP" | "HIT" | "STRIKE" | "DEATH";
  animTime: number;
  hpFraction: number;
  hitFlash: number;
  name: string;
  isBoss: boolean;
  level: number;
  timeSec: number;
  reducedMotion: boolean;
  visible: boolean;
}

export interface StageActorsInput {
  hero: HeroCompositeInput;
  enemy: EnemyRenderState;
}

function drawEnemyAura(ctx: CanvasRenderingContext2D, view: StageViewport, enemy: EnemyRenderState, size: number): void {
  const kind = enemy.visual.auraKind;
  if (kind === MonsterAuraKind.NONE) return;
  const color = kind === MonsterAuraKind.EMBER ? colors.enemyHp
    : kind === MonsterAuraKind.SOLAR ? colors.credits
    : kind === MonsterAuraKind.VOID ? "#A78BFA"
    : colors.danger;
  const pulse = enemy.reducedMotion ? 0.3 : 0.24 + 0.18 * Math.sin(enemy.timeSec * 3.1);
  const cx = view.enemyX;
  const cy = view.groundY - size * 0.45;
  const r = size * 0.72;
  const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
  g.addColorStop(0, rgba(color, pulse));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

function drawEnemyHealthBar(ctx: CanvasRenderingContext2D, view: StageViewport, enemy: EnemyRenderState, topY: number, size: number): void {
  const barW = Math.round(Math.min(size * 0.9, view.width * 0.28));
  const barH = enemy.isBoss ? 7 : 5;
  const x = Math.round(view.enemyX - barW / 2);
  const y = Math.max(8, Math.round(topY - 12));
  const frac = Math.max(0, Math.min(1, enemy.hpFraction));
  ctx.save();
  ctx.fillStyle = "rgba(11,12,15,0.85)";
  ctx.fillRect(x - 1, y - 1, barW + 2, barH + 2);
  ctx.fillStyle = colors.border;
  ctx.fillRect(x, y, barW, barH);
  ctx.fillStyle = enemy.isBoss ? colors.danger : colors.enemyHp;
  ctx.fillRect(x, y, Math.round(barW * frac), barH);
  // Segment ticks.
  ctx.fillStyle = "rgba(11,12,15,0.55)";
  for (let i = 1; i < 8; i++) ctx.fillRect(x + Math.round((barW * i) / 8), y, 1, barH);
  // Name plate.
  ctx.font = "700 9px Rajdhani, Orbitron, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = enemy.isBoss ? colors.danger : colors.textPrimary;
  const label = (enemy.isBoss ? "☠ " : "") + enemy.name.toUpperCase() + ` · LV ${enemy.level}`;
  ctx.fillText(label, view.enemyX, y - 4);
  ctx.restore();
}

function drawEnemySprite(ctx: CanvasRenderingContext2D, view: StageViewport, enemy: EnemyRenderState): void {
  const metrics = resolveStageScaleMetrics(view.height);
  const size = Math.round(metrics.enemyHeightPx * enemy.visual.scaleMultiplier);
  const hover = enemy.visual.hovers ? Math.sin(enemy.timeSec * 2.6) * view.pixelUnit * 2 : 0;
  const bob = enemy.reducedMotion ? 0 : Math.sin(enemy.timeSec * 2.1 + 1) * view.pixelUnit * 0.8;
  const lunge = enemy.anim === "STRIKE" ? -Math.sin(Math.min(1, enemy.animTime / 0.24) * Math.PI) * view.pixelUnit * 8
    : enemy.anim === "WINDUP" ? view.pixelUnit * 2 : enemy.anim === "HIT" ? view.pixelUnit * 3 : 0;
  const spawnScale = enemy.anim === "SPAWN" ? Math.max(0.15, Math.min(1, enemy.animTime / 0.35)) : 1;
  const cx = Math.round(view.enemyX + lunge);
  const bottomY = Math.round(view.groundY + 2);

  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath();
  ctx.ellipse(cx, bottomY, Math.round(size * 0.28 * spawnScale), Math.round(view.pixelUnit * 2), 0, 0, Math.PI * 2);
  ctx.fill();

  drawEnemyAura(ctx, view, enemy, size);

  const sheet = getMonsterSheet(enemy.visual.archetype);
  if (!sheet) {
    warmStageImage(STAGE_SPRITE_FILES.enemies);
  }
  if (sheet) {
    const cellW = sheet.img.naturalWidth / SHEET_COLS;
    const cellH = sheet.img.naturalHeight / SHEET_ROWS;
    const cells = sheet.spec.cells;
    const frameRate = enemy.anim === "IDLE" ? 4 : 10;
    const frameIdx = Math.floor(enemy.animTime * frameRate) % cells.length;
    const cell = cells[enemy.anim === "HIT" || enemy.anim === "STRIKE" ? Math.min(1, cells.length - 1) : frameIdx];
    const col = cell % SHEET_COLS;
    const row = Math.floor(cell / SHEET_COLS);
    const drawH = size * spawnScale;
    const drawW = drawH;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (enemy.anim === "DEATH") ctx.globalAlpha = Math.max(0, 1 - enemy.animTime / 0.4);
    ctx.translate(cx, Math.round(bottomY - hover - bob));
    ctx.scale(-1, 1); // Enemies face the hero on the left.
    ctx.drawImage(sheet.img, col * cellW, row * cellH, cellW, cellH, -Math.round(drawW / 2), -Math.round(drawH), Math.round(drawW), Math.round(drawH));
    ctx.restore();
  } else {
    // Diagnostic silhouette for UNKNOWN archetypes / missing sheets.
    ctx.fillStyle = enemy.isBoss ? colors.danger : "#5b6478";
    ctx.fillRect(cx - size * 0.2, bottomY - size * 0.9, size * 0.4, size * 0.9);
    ctx.fillStyle = colors.credits;
    ctx.fillRect(cx - size * 0.08, bottomY - size * 0.72, size * 0.16, size * 0.08);
  }

  // Hit flash overlay.
  if (enemy.hitFlash > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.5, enemy.hitFlash * 0.5);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(cx, bottomY - hover - size * 0.45, size * 0.26, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawEnemyHealthBar(ctx, view, enemy, bottomY - hover - size, size);
}

/** Kotlin drawStageActors: draws enemy then hero composite. */
export function drawStageActors(ctx: CanvasRenderingContext2D, view: StageViewport, input: StageActorsInput): void {
  if (input.enemy.visible) drawEnemySprite(ctx, view, input.enemy);
  drawHeroEquippedComposite(ctx, view, input.hero);
}
