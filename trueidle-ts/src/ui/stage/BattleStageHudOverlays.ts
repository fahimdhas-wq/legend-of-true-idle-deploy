// BattleStageHudOverlays.ts — TS port of Kotlin ui/stage/BattleStageHudOverlays.kt.
// Canvas HUD readouts over the battle stage: sector tag, floor/encounter chip,
// hero HP/shield/mana mini-bars, boss banner and DPS badge.

import { colors } from "../theme";
import { BattleStageSnapshot } from "./BattleStageCombatSteps";
import { StageViewport } from "./BattleStageViewport";
import { CyberSectorBiome } from "./CyberSectorBiome";
import { rgba } from "./StageModels";
import { fmtShort } from "../../core/format";

function miniBar(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, frac: number, color: string): void {
  ctx.fillStyle = "rgba(11,12,15,0.85)";
  ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = colors.border;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.round(w * Math.max(0, Math.min(1, frac))), h);
}

export function drawStageHudOverlays(ctx: CanvasRenderingContext2D, view: StageViewport, snap: BattleStageSnapshot, timeSec: number): void {
  const biome = CyberSectorBiome.forFloor(snap.floor);
  const pad = Math.max(5, Math.round(view.height * 0.035));
  const scale = Math.max(0.8, Math.min(1.25, view.width / 480));

  ctx.save();
  ctx.textBaseline = "top";

  // Top-left sector chip.
  const sectorLabel = `${biome.sectorCode} // FLOOR ${String(snap.floor).padStart(2, "0")}`;
  ctx.font = `700 ${Math.round(9 * scale)}px Orbitron, Rajdhani, monospace`;
  const labelW = ctx.measureText(sectorLabel).width;
  ctx.fillStyle = "rgba(11,12,15,0.78)";
  ctx.fillRect(pad, pad, labelW + 12, Math.round(16 * scale));
  ctx.fillStyle = biome.accent;
  ctx.fillRect(pad, pad, 2, Math.round(16 * scale));
  ctx.fillStyle = biome.accent;
  ctx.fillText(sectorLabel, pad + 7, pad + Math.round(3 * scale));

  // Top-right encounter chip.
  const encLabel = snap.enemyIsBoss ? `BOSS · ${snap.enemyName.toUpperCase()}` : `${biome.name} · PACK 1/1`;
  const encW = ctx.measureText(encLabel).width;
  const encX = view.width - pad - encW - 12;
  ctx.fillStyle = "rgba(11,12,15,0.78)";
  ctx.fillRect(encX, pad, encW + 12, Math.round(16 * scale));
  ctx.fillStyle = snap.enemyIsBoss ? colors.danger : colors.textSecondary;
  ctx.fillText(encLabel, encX + 6, pad + Math.round(3 * scale));

  // Hero mini bars bottom-left.
  const barW = Math.round(Math.min(96, view.width * 0.24));
  const barH = Math.max(3, Math.round(4 * scale));
  const bx = pad;
  let by = view.height - pad - barH * 3 - 6;
  miniBar(ctx, bx, by, barW, barH, snap.heroHpFraction, colors.hp);
  by += barH + 3;
  miniBar(ctx, bx, by, barW, barH, snap.heroShieldFraction, colors.shield);
  by += barH + 3;
  miniBar(ctx, bx, by, barW, barH, snap.heroManaFraction, colors.mana);

  // DPS badge bottom-right.
  const dpsLabel = `${fmtShort(snap.totalDps)} DPS`;
  ctx.font = `800 ${Math.round(10 * scale)}px Orbitron, Rajdhani, monospace`;
  ctx.textAlign = "right";
  const dpsW = ctx.measureText(dpsLabel).width;
  ctx.fillStyle = "rgba(11,12,15,0.78)";
  ctx.fillRect(view.width - pad - dpsW - 12, view.height - pad - Math.round(16 * scale), dpsW + 12, Math.round(16 * scale));
  ctx.fillStyle = colors.chrome;
  ctx.fillText(dpsLabel, view.width - pad - 6, view.height - pad - Math.round(13 * scale));

  // Boss banner pulse across the top.
  if (snap.enemyIsBoss && !snap.reducedMotion) {
    const pulse = 0.25 + 0.2 * Math.abs(Math.sin(timeSec * 4));
    ctx.fillStyle = rgba(colors.danger, pulse);
    ctx.fillRect(0, 0, view.width, 2);
    ctx.fillRect(0, view.height - 2, view.width, 2);
  }

  // Recovering overlay.
  if (snap.recovering) {
    ctx.fillStyle = "rgba(11,12,15,0.35)";
    ctx.fillRect(0, 0, view.width, view.height);
    ctx.textAlign = "center";
    ctx.font = `800 ${Math.round(12 * scale)}px Orbitron, Rajdhani, monospace`;
    ctx.fillStyle = colors.warn;
    ctx.fillText("RECOVERING…", view.width / 2, view.height * 0.44);
  }
  ctx.restore();
}
