// BattleStageTalentBars.ts — TS port of Kotlin ui/stage/BattleStageTalentBars.kt.
// Draws compact active-talent duration/cooldown bars along the bottom of the battle stage.
import { colors } from "../theme";
import { rgba } from "./StageModels";
function talentColor(name) {
    const key = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
    if (key.includes("berserk"))
        return colors.danger;
    if (key.includes("nanite") || key.includes("heal") || key.includes("phoenix"))
        return colors.success;
    if (key.includes("aegis") || key.includes("bastion"))
        return colors.shield;
    if (key.includes("mana") || key.includes("tempest") || key.includes("void"))
        return colors.mana;
    if (key.includes("overclock") || key.includes("enchant"))
        return colors.credits;
    return colors.chrome;
}
/** Kotlin drawTalentBars: one small bar per active/cooldown talent. */
export function drawStageTalentBars(ctx, view, snap) {
    const talents = snap.activeTalents;
    if (talents.length === 0)
        return;
    const visible = talents.slice(0, 6);
    const gap = 4;
    const totalW = Math.min(view.width - 20, 46 * visible.length + gap * (visible.length - 1));
    const cellW = Math.max(26, Math.floor((totalW - gap * (visible.length - 1)) / visible.length));
    const barH = 12;
    const scale = Math.max(0.75, Math.min(1.1, view.width / 480));
    const startX = Math.round(view.width / 2 - (cellW * visible.length + gap * (visible.length - 1)) / 2);
    const y = Math.round(view.height - barH - 8);
    ctx.save();
    ctx.textBaseline = "middle";
    for (let i = 0; i < visible.length; i++) {
        const t = visible[i];
        const x = startX + i * (cellW + gap);
        const color = talentColor(t.name);
        let frac;
        let label;
        if (t.active) {
            frac = t.durationSeconds > 0 ? t.durationRemaining / t.durationSeconds : 1;
            label = `${Math.max(0, Math.ceil(t.durationRemaining))}S`;
        }
        else if (t.cooldownRemaining > 0.05) {
            frac = 1 - (t.cooldownSeconds > 0 ? t.cooldownRemaining / t.cooldownSeconds : 0);
            label = `${Math.max(0, Math.ceil(t.cooldownRemaining))}S`;
        }
        else {
            frac = 1;
            label = "RDY";
        }
        frac = Math.max(0, Math.min(1, frac));
        ctx.fillStyle = "rgba(11,12,15,0.82)";
        ctx.fillRect(x - 1, y - 1, cellW + 2, barH + 2);
        ctx.fillStyle = colors.card;
        ctx.fillRect(x, y, cellW, barH);
        ctx.fillStyle = rgba(color, t.active ? 0.85 : 0.55);
        ctx.fillRect(x, y, Math.round(cellW * frac), barH);
        if (t.active) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 0.5, y + 0.5, cellW - 1, barH - 1);
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `700 ${Math.round(8 * scale)}px Orbitron, Rajdhani, monospace`;
        ctx.textAlign = "center";
        ctx.fillText(label, x + cellW / 2, y + barH / 2 + 0.5);
    }
    ctx.restore();
}
