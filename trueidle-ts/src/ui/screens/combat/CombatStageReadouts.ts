// CombatStageReadouts.ts — TS port of Kotlin ui/screens/combat/CombatStageReadouts.kt.
// Encounter readout card, stage metric chips and the deterministic pack bar.

import { colors } from "../../theme";
import { panelHTML, PANEL_CLASS } from "../../components/Panel";
import { gaugeHTML } from "../../components/Gauge";
import { escapeHtml } from "../../components/render_utils";
import { fmtShort } from "../../../core/format";
import { GameState } from "../../../model/GameState";
import * as StageHierarchy from "../../../core/StageHierarchy";
import * as StageRules from "../../../core/StageRules";

/** Kotlin fillFraction: a gauge fraction that can never be NaN. */
export function fillFraction(value: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value / max));
}

export function combatStageChipHTML(input: { label: string; value: string; accent: string }): string {
  return `
    <div class="combat-stage-chip" style="flex:1 1 0;min-width:0;padding:4px 7px;background:${colors.raised};border:1px solid ${input.accent}73;">
      <div class="combat-stage-chip-label" style="font-size:11px;line-height:14px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(input.label)}</div>
      <div class="combat-stage-chip-value" style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;line-height:14px;color:${input.accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(input.value)}</div>
    </div>
  `;
}

/**
 * Kotlin CombatStageEncounterCard: hostile identity, attack/defense, HP/shield bars,
 * mitigation, credit multiplier and undead soak share.
 */
export function combatStageEncounterCardHTML(
  state: GameState,
  mitigation: number,
  soakReduction: number,
): string {
  const m = state.monster;
  const stageMultiplier = StageRules.creditMultiplier(StageHierarchy.depthOf(state.player.stageIndex));
  const accent = m.isBoss ? colors.hp : colors.chrome;
  const mitPct = Math.trunc(100 - mitigation * 100);
  const creditMult = `×${stageMultiplier.toFixed(2)}`;

  const shieldGauge = m.maxShield > 0
    ? gaugeHTML("SHIELD", `${fmtShort(m.shield)} / ${fmtShort(m.maxShield)}`, fillFraction(m.shield, m.maxShield), colors.shield)
    : "";
  const soakChip = soakReduction > 0
    ? combatStageChipHTML({ label: "ARMY SOAK", value: `${Math.trunc(soakReduction * 100)}%`, accent: colors.shield })
    : "";

  const body = `
    <div class="combat-encounter-card" style="display:flex;flex-direction:column;gap:6px;">
      <div class="combat-encounter-name" style="font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;letter-spacing:1px;color:${accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.name.toUpperCase())}</div>
      <div class="combat-encounter-meta" style="font-size:11px;line-height:15px;letter-spacing:0.3px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${m.isBoss ? "BOSS " : ""}LV ${m.lvl} · ATK ${fmtShort(m.damage)} · DEF ${fmtShort(m.armor)}</div>
      <div class="combat-encounter-gauges" style="display:flex;flex-direction:column;gap:4px;">
        ${gaugeHTML("HOSTILE HP", `${fmtShort(m.hp)} / ${fmtShort(m.maxHp)}`, fillFraction(m.hp, m.maxHp), colors.enemyHp)}
        ${shieldGauge}
      </div>
      <div class="combat-encounter-metrics" style="display:flex;gap:6px;width:100%;">
        ${combatStageChipHTML({ label: "HOSTILE MIT", value: `${mitPct}%`, accent: colors.textPrimary })}
        ${combatStageChipHTML({ label: "CREDIT BONUS", value: creditMult, accent: colors.credits })}
        ${soakChip}
      </div>
    </div>
  `;

  return panelHTML("ENCOUNTER", accent, m.tag.toUpperCase(), body, PANEL_CLASS);
}

/** Kotlin CombatStageProgressBar: thin deterministic pack bar (no animation). */
export function combatStageProgressBarHTML(label: string, ratio: number): string {
  const pct = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0)) * 100;
  return `
    <div class="combat-stage-progress">
      <div style="font-size:11px;line-height:15px;color:${colors.textSecondary};white-space:nowrap;">${escapeHtml(label)}</div>
      <div style="height:3px;"></div>
      <div style="position:relative;width:100%;height:6px;background:${colors.card};border:1px solid ${colors.border};">
        <div style="position:absolute;left:0;top:0;bottom:0;width:${pct.toFixed(2)}%;background:${colors.enemyHp};"></div>
      </div>
    </div>
  `;
}
