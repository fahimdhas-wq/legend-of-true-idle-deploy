// BattleStageCanvas.ts — TS port of Kotlin ui/stage/BattleStageCanvas.kt.
// HTML canvas wrapper + draw loop for the live battle stage. CombatScreen renders
// <canvas data-battle-stage>; GameUI calls renderBattleStageCanvas after each render.
import { BattleStageEngine } from "./BattleStageEngine";
import { advanceBattleStageFrame } from "./BattleStageFrame";
import { stageSnapshotFromState } from "./BattleStageCombatSteps";
import { drawStageBackdrop } from "./StageBackdropRenderer";
import { drawStageActors } from "./StageActorRenderer";
import { drawStageCombatFx } from "./StageFxRenderer";
import { drawStageHudOverlays } from "./BattleStageHudOverlays";
import { drawStageTalentBars } from "./BattleStageTalentBars";
import { computeHeroShowcaseMotion } from "./HeroModularAtlases";
import { HeroAnimMode, EnemyAnimMode } from "./StageModels";
import { preloadStageSprites } from "./StageSpriteCache";
let runtime = null;
/** HTML canvas markup embedded in the combat tab. */
export function battleStageCanvasHTML(options = {}) {
    const h = options.heightPx ?? 210;
    return `
    <div class="battle-stage-wrap" data-battle-stage-wrap style="position:relative;width:100%;height:${h}px;background:#0B0C0F;border:1px solid #333A47;overflow:hidden;">
      <canvas data-battle-stage data-testid="battle_stage_canvas" aria-label="Battle stage: hero fighting hostile"
        style="display:block;width:100%;height:100%;image-rendering:pixelated;cursor:pointer;touch-action:manipulation;"></canvas>
    </div>
  `;
}
/** Draw one frame of the live battle stage on the given canvas. */
export function renderBattleStageCanvas(canvas, state) {
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.round(rect.width);
    const cssH = Math.round(rect.height);
    if (cssW < 20 || cssH < 20)
        return;
    const dpr = Math.max(1, Math.min(2.5, (typeof window !== "undefined" && window.devicePixelRatio) || 1));
    const bw = Math.round(cssW * dpr);
    const bh = Math.round(cssH * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx)
        return;
    if (!runtime) {
        preloadStageSprites();
        runtime = { engine: new BattleStageEngine(), lastMs: 0 };
    }
    const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    const dt = runtime.lastMs > 0 ? Math.max(0, Math.min(100, (now - runtime.lastMs) / 1000)) : 0.016;
    runtime.lastMs = now;
    const snap = stageSnapshotFromState(state);
    const frame = advanceBattleStageFrame(runtime.engine, snap, cssW, cssH, dt);
    const view = frame.viewport;
    const engine = frame.engine;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    drawStageBackdrop(ctx, view, snap.floor, engine.timeSec, snap.reducedMotion);
    const stance = engine.stance;
    const motion = computeHeroShowcaseMotion(stance, engine.previewTimer, 0.9, engine.timeSec, snap.reducedMotion, 1);
    drawStageActors(ctx, view, {
        hero: {
            visual: snap.heroVisual,
            stance,
            motion,
            anim: engine.hero.anim,
            animTime: engine.hero.animTime,
            attackProgress: engine.hero.attackProgress,
            hitFlash: engine.hero.hitFlash,
            timeSec: engine.timeSec,
            reducedMotion: snap.reducedMotion,
            previewActive: engine.previewTimer > 0,
        },
        enemy: {
            visual: engine.enemyVisual,
            anim: engine.enemy.anim,
            animTime: engine.enemy.animTime,
            hpFraction: engine.enemyHp,
            hitFlash: engine.enemy.hitFlash,
            name: engine.enemyName || "Unknown",
            isBoss: engine.enemyIsBoss,
            level: engine.enemyLevel,
            timeSec: engine.timeSec,
            reducedMotion: snap.reducedMotion,
            visible: engine.enemyVisible && !engine.enemyDead,
        },
    });
    drawStageCombatFx(ctx, view, engine.fx);
    drawStageHudOverlays(ctx, view, snap, engine.timeSec);
    drawStageTalentBars(ctx, view, snap);
    // Scanline overlay when enabled in settings.
    if (snap.scanlinesEnabled) {
        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = "#000000";
        for (let y = 0; y < cssH; y += 3)
            ctx.fillRect(0, y, cssW, 1);
        ctx.restore();
    }
}
/** Bind tap/click on the stage canvas to trigger the attack preview animation. */
export function bindBattleStageCanvas(canvas) {
    if (canvas.dataset.battleBound === "1")
        return;
    canvas.dataset.battleBound = "1";
    canvas.addEventListener("click", () => {
        if (runtime)
            runtime.engine.triggerAttackPreview();
    });
}
/** Reset the singleton runtime (tests / hot reload). */
export function resetBattleStageRuntime() {
    runtime = null;
}
export { HeroAnimMode, EnemyAnimMode };
