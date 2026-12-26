// StageFxRenderer.ts — TS port of Kotlin ui/stage/StageFxRenderer.kt.
// Draws slashes, beams, bolts, sparks, rings, skill FX, popups, loot drops,
// enemy death ghosts and ground decals on the battle stage canvas.
import { colors } from "../theme";
import { LootDropKind, MonsterArchetype, rgba, SkillVfxKind, } from "./StageModels";
export function createStageFxStore() {
    return { slashes: [], beams: [], bolts: [], sparks: [], rings: [], skillFx: [], popups: [], lootDrops: [], ghosts: [], decals: [] };
}
function progressOf(age, duration) {
    return Math.max(0, Math.min(1, age / Math.max(0.001, duration)));
}
function drawSlashes(ctx, view, fx) {
    for (const s of fx.slashes) {
        const p = progressOf(s.age, s.duration);
        const alpha = (1 - p) * 0.95;
        const cx = s.xNorm * view.width;
        const cy = s.yNorm * view.height;
        const radius = (24 + 34 * p) * s.scale * (view.height / 200);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((s.angleDeg * Math.PI) / 180);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(2, (s.isFinisher ? 5 : 3) * (view.height / 200) * (1 - p * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, radius, -0.9 + p * 0.4, 0.9 - p * 0.3);
        ctx.stroke();
        ctx.strokeStyle = "#FFFFFF";
        ctx.globalAlpha = alpha * 0.8;
        ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 2, -0.75 + p * 0.4, 0.75 - p * 0.3);
        ctx.stroke();
        ctx.restore();
    }
}
function drawBeams(ctx, view, fx) {
    for (const b of fx.beams) {
        const p = progressOf(b.age, b.duration);
        const alpha = (1 - p) * 0.9;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = Math.max(1, b.thicknessPx * (1 - p * 0.6));
        ctx.beginPath();
        ctx.moveTo(b.startXNorm * view.width, b.startYNorm * view.height);
        ctx.lineTo(b.endXNorm * view.width, b.endYNorm * view.height);
        ctx.stroke();
        ctx.strokeStyle = "#FFFFFF";
        ctx.globalAlpha = alpha * 0.7;
        ctx.lineWidth = Math.max(1, ctx.lineWidth * 0.35);
        ctx.stroke();
        ctx.restore();
    }
}
function drawBolts(ctx, view, fx) {
    for (const b of fx.bolts) {
        const p = progressOf(b.age, b.duration);
        const t = Math.min(1, p * 1.35);
        const sx = b.startXNorm * view.width;
        const sy = b.startYNorm * view.height;
        const tx = b.targetXNorm * view.width;
        const ty = b.targetYNorm * view.height;
        const hx = sx + (tx - sx) * t;
        const hy = sy + (ty - sy) * t;
        const tail = Math.max(0, t - 0.28);
        const lx = sx + (tx - sx) * tail;
        const ly = sy + (ty - sy) * tail;
        const thick = Math.max(1.5, 3 * b.thicknessScale * (view.height / 200));
        ctx.save();
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.9 * (1 - p * 0.35);
        ctx.strokeStyle = b.color;
        ctx.lineWidth = thick;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.strokeStyle = b.isWarmCore ? "#FFE9A8" : "#FFFFFF";
        ctx.lineWidth = Math.max(1, thick * 0.4);
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        // Muzzle flare at the head.
        ctx.fillStyle = b.isWarmCore ? colors.credits : colors.chrome;
        ctx.globalAlpha = 0.85 * (1 - p);
        ctx.beginPath();
        ctx.arc(hx, hy, thick * 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}
function drawSparks(ctx, fx) {
    for (const s of fx.sparks) {
        const p = progressOf(s.age, s.duration);
        const alpha = 1 - p;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        const size = Math.max(1, Math.round(s.sizePx * (1 - p * 0.5)));
        ctx.fillRect(Math.round(s.x), Math.round(s.y), size, size);
        ctx.restore();
    }
}
function drawRings(ctx, view, fx) {
    for (const r of fx.rings) {
        const p = progressOf(r.age, r.duration);
        const cx = r.xNorm * view.width;
        const cy = r.yNorm * view.height;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1.5, 3 * (1 - p));
        ctx.beginPath();
        ctx.ellipse(cx, cy, r.maxRadiusPx * p, r.maxRadiusPx * p * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}
function drawSkillFx(ctx, view, fx) {
    for (const s of fx.skillFx) {
        const p = progressOf(s.age, s.duration);
        const ax = s.anchorXNorm * view.width;
        const ay = s.anchorYNorm * view.height;
        const tx = s.targetXNorm * view.width;
        const ty = s.targetYNorm * view.height;
        const alpha = Math.sin(p * Math.PI);
        const h = view.height / 200;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        switch (s.kind) {
            case SkillVfxKind.BERSERK:
                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI * 2 + p * 2;
                    const r = (18 + 26 * p) * h;
                    ctx.strokeStyle = i % 2 === 0 ? s.primaryColor : s.secondaryColor;
                    ctx.lineWidth = 2.5 * h;
                    ctx.beginPath();
                    ctx.moveTo(ax + Math.cos(angle) * r * 0.55, ay + Math.sin(angle) * r * 0.55);
                    ctx.lineTo(ax + Math.cos(angle) * r, ay + Math.sin(angle) * r);
                    ctx.stroke();
                }
                break;
            case SkillVfxKind.NANITE_HEAL:
            case SkillVfxKind.PHOENIX_PROTOCOL: {
                const col = s.kind === SkillVfxKind.NANITE_HEAL ? colors.success : colors.credits;
                ctx.fillStyle = col;
                for (let i = 0; i < 8; i++) {
                    const px = ax + Math.sin(i * 2.1 + p * 4) * 14 * h;
                    const py = ay + 24 * h - ((p * 34 + i * 5) % 40) * h;
                    ctx.fillRect(Math.round(px), Math.round(py), Math.round(2 * h), Math.round(4 * h));
                }
                ctx.strokeStyle = rgba(col, 0.5);
                ctx.lineWidth = 1.5 * h;
                ctx.strokeRect(ax - 12 * h, ay - 22 * h, 24 * h, 44 * h);
                break;
            }
            case SkillVfxKind.AEGIS_BASTION:
                ctx.strokeStyle = s.primaryColor;
                ctx.lineWidth = 3 * h;
                ctx.beginPath();
                ctx.arc(ax, ay, (26 + 10 * p) * h, 0, Math.PI * 2);
                ctx.stroke();
                ctx.strokeStyle = s.secondaryColor;
                ctx.lineWidth = 1.5 * h;
                ctx.beginPath();
                ctx.arc(ax, ay, (30 + 10 * p) * h, 0, Math.PI * 2);
                ctx.stroke();
                break;
            case SkillVfxKind.SUPPORT_OVERCLOCK:
                for (let i = 0; i < 4; i++) {
                    ctx.fillStyle = i % 2 === 0 ? s.primaryColor : s.secondaryColor;
                    const x = ax + (i - 1.5) * 10 * h;
                    const up = Math.sin(p * Math.PI + i) * 8 * h;
                    ctx.fillRect(Math.round(x), Math.round(ay + up - 4 * h), Math.round(3 * h), Math.round(8 * h));
                }
                break;
            case SkillVfxKind.MANA_RAMPAGE:
                for (let i = 0; i < 5; i++) {
                    ctx.strokeStyle = i % 2 === 0 ? s.primaryColor : s.secondaryColor;
                    ctx.lineWidth = 2 * h;
                    ctx.beginPath();
                    ctx.moveTo(tx + (i - 2) * 6 * h, ty - 22 * h + p * 8 * h);
                    ctx.lineTo(tx + (i - 2) * 3 * h, ty + 8 * h + p * 8 * h);
                    ctx.stroke();
                }
                break;
            case SkillVfxKind.ARCANE_ENCHANT:
                for (let i = 0; i < 3; i++) {
                    const r = (14 + i * 9 + p * 12) * h;
                    ctx.strokeStyle = i % 2 === 0 ? s.primaryColor : s.secondaryColor;
                    ctx.lineWidth = 1.6 * h;
                    ctx.beginPath();
                    ctx.arc(ax, ay - 12 * h, r, p * 3 + i, p * 3 + i + 2.2);
                    ctx.stroke();
                }
                break;
            case SkillVfxKind.VOID_PULSE:
                for (let i = 0; i < 3; i++) {
                    const r = (10 + i * 10 + p * 34) * h;
                    ctx.strokeStyle = i % 2 === 0 ? "#A78BFA" : s.secondaryColor;
                    ctx.lineWidth = 2 * h;
                    ctx.beginPath();
                    ctx.arc(tx, ty, r, 0, Math.PI * 2);
                    ctx.stroke();
                }
                break;
        }
        ctx.restore();
    }
}
function drawPopups(ctx, view, fx) {
    ctx.save();
    ctx.textAlign = "center";
    for (const pop of fx.popups) {
        const p = progressOf(pop.age, pop.duration);
        const alpha = p < 0.75 ? 1 : Math.max(0, 1 - (p - 0.75) / 0.25);
        const x = pop.xNorm * view.width;
        const y = (pop.yNorm - p * 0.09) * view.height;
        const scale = pop.scale * (view.height / 200);
        const fontSize = Math.max(9, Math.round((pop.isCrit ? 15 : 11) * scale));
        ctx.globalAlpha = alpha;
        ctx.font = `${pop.isCrit ? "800" : "700"} ${fontSize}px Orbitron, Rajdhani, monospace`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(11,12,15,0.9)";
        const suffix = pop.isCrit ? "!" : "";
        ctx.strokeText(pop.text + suffix, x, y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text + suffix, x, y);
    }
    ctx.restore();
}
function drawLootDrops(ctx, view, fx) {
    for (const d of fx.lootDrops) {
        const p = progressOf(d.age, d.duration);
        const x = (d.xNorm + d.vxNorm * p) * view.width;
        const arc = d.yNorm * view.height - Math.sin(p * Math.PI) * 22 * (view.height / 200) + p * 18;
        const alpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;
        const s = Math.max(2, Math.round(view.pixelUnit * 1.4));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.color;
        ctx.fillRect(Math.round(x), Math.round(arc), s, s);
        if (d.kind === LootDropKind.CREDIT) {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(Math.round(x + s * 0.3), Math.round(arc + s * 0.3), Math.max(1, s - 2), Math.max(1, s - 2));
        }
        ctx.restore();
    }
}
function drawGhostsAndDecals(ctx, view, fx) {
    for (const decal of fx.decals) {
        const p = progressOf(decal.age, decal.duration);
        const alpha = (1 - p) * 0.4;
        const cx = decal.xNorm * view.width;
        const r = (decal.isBoss ? 34 : 22) * (view.height / 200);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = colors.base;
        ctx.beginPath();
        ctx.ellipse(cx, view.groundY + 4, r, r * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = decal.color;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
    }
    for (const g of fx.ghosts) {
        const p = progressOf(g.age, g.duration);
        const cx = g.xNorm * view.width;
        const h = (view.height * 0.42) * g.scaleMultiplier * (1 - p * 0.25);
        const cy = view.groundY - h * 0.45 - (g.hovers ? 8 : 0);
        const steps = 6;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.7;
        ctx.fillStyle = g.tintColor;
        for (let i = 0; i < steps; i++) {
            const glitchX = cx + (((i * 37) % 11) - 5) * p * 3;
            const glitchY = cy + (i - steps / 2) * (h / steps);
            const w = h * 0.36 * (1 - p * 0.4);
            ctx.fillRect(Math.round(glitchX - w / 2), Math.round(glitchY), Math.round(w), Math.round(h / steps * 0.55));
        }
        ctx.restore();
    }
}
/** Kotlin drawStageCombatFx: draws every fx pool in order. */
export function drawStageCombatFx(ctx, view, fx) {
    drawGhostsAndDecals(ctx, view, fx);
    drawRings(ctx, view, fx);
    drawSlashes(ctx, view, fx);
    drawBeams(ctx, view, fx);
    drawBolts(ctx, view, fx);
    drawSparks(ctx, fx);
    drawSkillFx(ctx, view, fx);
    drawLootDrops(ctx, view, fx);
    drawPopups(ctx, view, fx);
}
/** Convenience: tint color for a monster archetype (used by death ghosts / decals). */
export function monsterTintColor(archetype, isBoss) {
    if (isBoss)
        return colors.danger;
    switch (archetype) {
        case MonsterArchetype.SPIDER_MECH: return colors.enemyHp;
        case MonsterArchetype.CYBER_TITAN: return colors.warn;
        case MonsterArchetype.PROWLER: return colors.bone;
        case MonsterArchetype.GOLEM: return colors.textSecondary;
        case MonsterArchetype.WRAITH: return "#A78BFA";
        case MonsterArchetype.SORCERER: return colors.mana;
        case MonsterArchetype.CYBER_DRAKE: return colors.success;
        case MonsterArchetype.SINGULARITY_CORE: return colors.diamonds;
        default: return colors.chrome;
    }
}
