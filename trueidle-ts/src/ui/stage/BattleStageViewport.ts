// BattleStageViewport.ts — TS port of Kotlin ui/stage/BattleStageViewport.kt.
// Logical stage layout shared by the backdrop, actor and FX renderers.

export interface StageViewport {
  width: number;
  height: number;
  /** Ground line where actors stand. */
  groundY: number;
  heroX: number;
  enemyX: number;
  /** Pixel unit for pixel-art snapping. */
  pixelUnit: number;
  /** Vertical scale applied to actor heights. */
  actorHeight: number;
}

export const STAGE_LOGICAL_WIDTH = 480;
export const STAGE_LOGICAL_HEIGHT = 200;

export function computeStageViewport(width: number, height: number): StageViewport {
  const w = Math.max(160, width);
  const h = Math.max(96, height);
  const groundY = Math.round(h * 0.80);
  const pixelUnit = Math.max(1, Math.round(Math.min(w, h) / 220));
  return {
    width: w,
    height: h,
    groundY,
    heroX: Math.round(w * 0.27),
    enemyX: Math.round(w * 0.73),
    pixelUnit,
    actorHeight: Math.round(h * 0.46),
  };
}

/** Normalized (0..1 across stage width/height) -> pixel coordinates. */
export function normToStage(v: StageViewport, xNorm: number, yNorm: number): { x: number; y: number } {
  return { x: xNorm * v.width, y: yNorm * v.height };
}

/** Pixel -> normalized stage coordinates. */
export function stageToNorm(v: StageViewport, x: number, y: number): { xNorm: number; yNorm: number } {
  return { xNorm: x / Math.max(1, v.width), yNorm: y / Math.max(1, v.height) };
}

/** Hit-test whether a click point lands on the enemy side of the stage. */
export function isEnemySideHit(v: StageViewport, x: number): boolean {
  return x >= v.width * 0.5;
}
