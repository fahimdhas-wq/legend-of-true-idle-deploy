// StageBackdropRenderer.ts — TS port of Kotlin ui/stage/StageBackdropRenderer.kt.
// Draws the biome backdrop image (cover), sky tint, ground deck and lane grid.
import { colors } from "../theme";
import { BiomeBackdropKind, CyberSectorBiome } from "./CyberSectorBiome";
import { StageBrushCache, rgba } from "./StageModels";
import { STAGE_LOGICAL_HEIGHT, STAGE_LOGICAL_WIDTH } from "./BattleStageViewport";
import { getBiomeBackdropImage, warmStageImage, STAGE_SPRITE_FILES } from "./StageSpriteCache";
const brushCache = new StageBrushCache();
export function drawStageBackdrop(ctx, view, floor, timeSec, reducedMotion) {
    const biome = CyberSectorBiome.forFloor(floor);
    const { width: w, height: h, groundY } = view;
    // Base fill.
    ctx.fillStyle = colors.base;
    ctx.fillRect(0, 0, w, h);
    // Kotlin biome backdrop bitmap (320x160 pixel art) stretched to cover the stage width.
    const biomeFile = biome.backdrop === BiomeBackdropKind.ABYSS_FORTRESS
        ? STAGE_SPRITE_FILES.biomeAbyss
        : STAGE_SPRITE_FILES.biomeNeon;
    warmStageImage(biomeFile);
    const img = getBiomeBackdropImage(biome.backdrop);
    if (img) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const scale = Math.max(w / STAGE_LOGICAL_WIDTH, groundY / (STAGE_LOGICAL_HEIGHT * 0.8));
        const dw = STAGE_LOGICAL_WIDTH * scale;
        const dh = STAGE_LOGICAL_HEIGHT * scale;
        const dx = Math.round((w - dw) / 2);
        const dy = Math.round(groundY - dh);
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
    }
    // Sky tint + vignette (Kotlin backdropVignette).
    const vignette = brushCache.backdropVignette(ctx, groundY, colors.base, biome.skyTint);
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, groundY);
    // Ground deck.
    ctx.fillStyle = colors.base;
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = biome.deckTrim;
    ctx.fillRect(0, groundY, w, Math.max(1, Math.round(view.pixelUnit * 0.6)));
    // Horizon glow line pulsing softly.
    const pulse = reducedMotion ? 0.4 : 0.28 + 0.22 * Math.sin(timeSec * 2.2);
    ctx.fillStyle = rgba(biome.accent, pulse);
    ctx.fillRect(0, groundY - 1, w, 2);
    // Perspective lane grid on the ground.
    ctx.strokeStyle = biome.gridLine;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.45;
    const horizonY = groundY;
    for (let i = -6; i <= 6; i++) {
        const xBottom = w / 2 + i * (w / 8);
        const xTop = w / 2 + i * (w / 24);
        ctx.beginPath();
        ctx.moveTo(xTop, horizonY);
        ctx.lineTo(xBottom, h);
        ctx.stroke();
    }
    for (let row = 1; row <= 3; row++) {
        const y = horizonY + ((h - horizonY) * row) / 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Distant sky rail accent dots.
    ctx.fillStyle = rgba(biome.accent, 0.5);
    for (let i = 0; i < 10; i++) {
        const dotX = ((i * 47 + 13) % 100) / 100 * w;
        const dotY = groundY * (0.15 + ((i * 29) % 40) / 100);
        const blink = reducedMotion ? 1 : 0.4 + 0.6 * Math.abs(Math.sin(timeSec * 1.7 + i));
        ctx.globalAlpha = 0.45 * blink;
        ctx.fillRect(Math.round(dotX), Math.round(dotY), view.pixelUnit, view.pixelUnit);
    }
    ctx.globalAlpha = 1;
}
