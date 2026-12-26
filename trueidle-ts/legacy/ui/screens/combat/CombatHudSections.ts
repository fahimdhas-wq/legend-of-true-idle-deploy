// CombatHudSections.ts — TS port of Kotlin ui/screens/combat/CombatHudSections.kt.
// Compact combat header, quick-jump bar, hero status card, active buff strip and
// slayer contract card.

import { colors } from "../../theme";
import { panelHTML, PANEL_CLASS } from "../../components/Panel";
import { gaugeHTML } from "../../components/Gauge";
import { escapeHtml, clampRatio } from "../../components/render_utils";
import { fmtShort } from "../../../core/format";
import { GameState, ActiveBuff } from "../../../model/GameState";
import { derivedStats } from "../../../core/DerivedStats";
import { GameCaps } from "../../../core/GameCaps";
import { fillFraction } from "./CombatStageReadouts";

export type CombatJumpSectionKey = "stage" | "loadout" | "squad" | "telemetry";

export interface CombatJumpSectionDef {
  key: CombatJumpSectionKey;
  label: string;
}

/** Kotlin CombatJumpSection enum. */
export const COMBAT_JUMP_SECTIONS: readonly CombatJumpSectionDef[] = [
  { key: "stage", label: "STAGE" },
  { key: "loadout", label: "LOADOUT" },
  { key: "squad", label: "SQUAD" },
  { key: "telemetry", label: "TELEM" },
];

/** Kotlin CombatCompactHeader. */
export function combatCompactHeaderHTML(input: {
  playerLevel: number;
  isRecovering: boolean;
  dpsOutText: string;
}): string {
  const accent = input.isRecovering ? colors.warn : colors.chrome;
  const statusText = input.isRecovering ? "STASIS RECOVERY" : "ENGAGED";
  return `
    <div class="combat-compact-header" data-testid="combat_compact_header"
      style="display:flex;align-items:center;gap:6px;width:100%;padding:6px 8px;border:1px solid ${accent}73;border-radius:6px;background:linear-gradient(90deg, ${accent}29, ${colors.raised});">
      <span style="width:3px;height:24px;background:${accent};flex:0 0 3px;"></span>
      <div style="flex:1 1 auto;min-width:0;">
        <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:14px;font-weight:700;letter-spacing:1px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">TACTICAL OVERVIEW</div>
        <div style="font-size:10px;line-height:14px;color:${input.isRecovering ? colors.warn : colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">OPERATIVE LV ${input.playerLevel} · ${statusText}</div>
      </div>
      <span style="padding:4px 8px;background:${accent}29;border:1px solid ${accent}b3;border-radius:6px;font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;color:${accent};white-space:nowrap;">${escapeHtml(input.dpsOutText)} DPS</span>
    </div>
  `;
}

/** Kotlin CombatQuickJumpBar. Emits data-combat-jump buttons used by GameUI. */
export function combatQuickJumpBarHTML(activeSection: CombatJumpSectionKey): string {
  const pills = COMBAT_JUMP_SECTIONS.map((section) => {
    const selected = section.key === activeSection;
    const accent = selected ? colors.chrome : colors.textSecondary;
    return `
      <button type="button" class="combat-jump-pill${selected ? " active" : ""}" data-combat-jump="${section.key}" data-testid="quick_jump_${section.key}"
        role="tab" aria-selected="${selected}" style="flex:1 1 0;min-height:48px;display:flex;align-items:center;justify-content:center;padding:0 4px;background:${selected ? "rgba(110, 198, 255, 0.14)" : colors.raised};border:1px solid ${selected ? colors.chrome : colors.border};border-radius:6px;color:${accent};font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:${selected ? 700 : 500};letter-spacing:0.6px;cursor:pointer;">${section.label}</button>
    `;
  }).join("");
  return `<div class="combat-quick-jump-bar" data-testid="combat_quick_jump_bar" style="display:flex;gap:4px;width:100%;">${pills}</div>`;
}

/** Kotlin CombatHeroStatusCard. */
export function combatHeroStatusCardHTML(state: GameState, derived: ReturnType<typeof derivedStats>, reqXp: number): string {
  const p = state.player;
  const isHeroLowHp = derived.maxHp > 0 && p.hp > 0 && p.hp < derived.maxHp * 0.25 && p.recoverLeft <= 0;
  const accent = p.recoverLeft > 0 ? colors.warn : isHeroLowHp ? colors.hp : colors.chrome;
  const xpRatio = p.lvl >= GameCaps.MAX_LEVEL
    ? 1
    : reqXp <= 0
      ? 0
      : clampRatio(p.xp / reqXp);
  const xpLine = p.lvl >= GameCaps.MAX_LEVEL
    ? "MAX COMBAT LEVEL"
    : `${fmtShort(p.xp)} / ${fmtShort(reqXp)} XP · ${fmtShort(Math.max(0, reqXp - p.xp))} TO LEVEL ${p.lvl + 1}`;
  const buffs = state.activeBuffs.length > 0 ? activeBuffStripHTML(state.activeBuffs) : "";

  const body = `
    <div class="combat-hero-card" style="display:flex;flex-direction:column;gap:4px;">
      <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;letter-spacing:1.2px;color:${colors.credits};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml((state.meta.playerName || "OPERATIVE").toUpperCase())}</div>
      ${gaugeHTML("HEALTH (HP)", `${fmtShort(p.hp)} / ${fmtShort(derived.maxHp)}`, fillFraction(p.hp, derived.maxHp), colors.hp)}
      ${gaugeHTML("SHIELD", `${fmtShort(p.shield)} / ${fmtShort(derived.maxShield)}`, fillFraction(p.shield, derived.maxShield), colors.shield)}
      ${gaugeHTML("MANA RESERVES", `${fmtShort(p.mana)} / ${fmtShort(derived.maxMana)}`, fillFraction(p.mana, derived.maxMana), colors.mana)}
      ${gaugeHTML("XP · " + `${Math.trunc(xpRatio * 100)}%`, `${fmtShort(p.xp)} / ${fmtShort(reqXp)}`, xpRatio, colors.success)}
      <div style="font-size:11px;line-height:15px;color:${colors.textSecondary};">${escapeHtml(xpLine)}</div>
      ${buffs}
    </div>
  `;
  return panelHTML("HERO STATUS", accent, `LVL ${p.lvl} · ${fmtShort(derived.maxHp)} HP`, body, PANEL_CLASS);
}

/** Kotlin ActiveBuffStrip: shows up to 3 potion/elixir effects with a timer bar. */
export function activeBuffStripHTML(buffs: readonly ActiveBuff[]): string {
  const chips = buffs.slice(0, 3).map((buff) => {
    let accent = colors.credits;
    if (buff.type === "REGEN_HP" || buff.type === "HEAL_BOOST") accent = colors.hp;
    else if (buff.type === "REGEN_MANA") accent = colors.mana;
    else if (buff.type === "SHIELD" || buff.type === "DAMAGE_REDUCTION") accent = colors.shield;
    else if (buff.type === "LIFESTEAL") accent = colors.success;
    const secLeft = Math.ceil(Math.max(0, buff.durationRemaining));
    const ratio = buff.totalDuration > 0 ? clampRatio(buff.durationRemaining / buff.totalDuration) : 0;
    return `
      <div style="flex:1 1 0;min-width:0;background:${accent}1a;border:1px solid ${accent}8c;border-radius:6px;overflow:hidden;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:3px;padding:2px 4px;">
          <span style="font-size:10px;line-height:14px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;">${escapeHtml(buff.name.toUpperCase())}</span>
          <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:10px;font-weight:700;color:${accent};white-space:nowrap;">${secLeft}S</span>
        </div>
        <div style="height:2px;background:${colors.base};">
          <div style="width:${(ratio * 100).toFixed(2)}%;height:2px;background:${accent};"></div>
        </div>
      </div>
    `;
  }).join("");
  return `
    <div class="hero-active-buffs-strip" data-testid="hero_active_buffs_strip" style="display:flex;flex-direction:column;gap:4px;width:100%;">
      <div style="font-size:10px;line-height:14px;color:${colors.textSecondary};">ACTIVE POTION &amp; ELIXIR EFFECTS</div>
      <div style="display:flex;gap:4px;width:100%;">${chips}</div>
    </div>
  `;
}

/** Kotlin CombatSlayerContractCard. Emits data-combat-open-slayer button used by GameUI. */
export function combatSlayerContractCardHTML(state: GameState): string {
  const task = state.slayer.currentTask;
  if (!task) {
    const body = `<div style="font-size:11px;color:${colors.textSecondary};">NO ACTIVE SLAYER CONTRACT.</div>
      <button type="button" class="btn" data-combat-open-slayer style="margin-top:6px;">OPEN SLAYER</button>`;
    return panelHTML("SLAYER CONTRACT", colors.hp, "NO CONTRACT", body, PANEL_CLASS);
  }
  const accent = task.isCompleted ? colors.success : colors.hp;
  const ratio = fillFraction(task.currentKills, Math.max(1, task.requiredKills));
  const body = `
    <div class="combat-slayer-card" style="display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <div style="flex:1 1 auto;min-width:0;">
          <div style="font-family:Rajdhani,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.8px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">TARGET: ${escapeHtml(task.targetName.toUpperCase())}</div>
          <div style="font-size:11px;line-height:15px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">REWARD: +${fmtShort(task.rewardGold)} CREDITS · +${fmtShort(task.rewardPoints)} PTS</div>
        </div>
        <span style="padding:3px 6px;background:${accent}29;border:1px solid ${accent};font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;color:${accent};white-space:nowrap;">${task.currentKills}/${task.requiredKills}</span>
      </div>
      <div style="position:relative;width:100%;height:6px;background:${colors.card};border:1px solid ${colors.border};">
        <div style="position:absolute;left:0;top:0;bottom:0;width:${(ratio * 100).toFixed(2)}%;background:${accent};"></div>
      </div>
      <button type="button" class="btn ${task.isCompleted ? "primary" : ""}" data-combat-open-slayer data-testid="combat_slayer_action_button" style="min-height:48px;width:100%;">${task.isCompleted ? "CLAIM BOUNTY" : "OPEN SLAYER"}</button>
    </div>
  `;
  return panelHTML("SLAYER CONTRACT", accent, task.isCompleted ? "CLAIMABLE" : "IN PROGRESS", body, PANEL_CLASS);
}
