// CombatStageActions.ts — TS port of Kotlin ui/screens/combat/CombatStageActions.kt.
// Combat pace switch and the rectangular stage action button (>= 48px touch height).

import { colors } from "../../theme";
import { panelHTML, PANEL_CLASS } from "../../components/Panel";
import { escapeHtml } from "../../components/render_utils";
import * as CombatSpeed from "../../../core/CombatSpeed";

export interface CombatStageButtonProps {
  label: string;
  testTag: string;
  enabled?: boolean;
  active?: boolean;
  subtext?: string | null;
  /** Extra raw attributes, e.g. `data-speed="2"`. */
  attrs?: string;
}

/** Kotlin CombatStageButton. */
export function combatStageButtonHTML(props: CombatStageButtonProps): string {
  const enabled = props.enabled !== false;
  const active = props.active === true;
  const bg = !enabled ? colors.card : active ? "rgba(110, 198, 255, 0.14)" : colors.raised;
  const border = active ? colors.chrome : colors.border;
  const labelColor = !enabled ? colors.textDisabled : active ? colors.chrome : colors.textPrimary;
  const subtext = props.subtext
    ? `<div style="font-size:11px;line-height:15px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(props.subtext)}</div>`
    : "";
  return `
    <button class="combat-stage-btn${active ? " active" : ""}" type="button" data-testid="${escapeHtml(props.testTag)}" ${props.attrs ?? ""} ${enabled ? "" : "disabled"}
      style="flex:1 1 0;min-height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:6px 8px;background:${bg};border:1px solid ${border};border-radius:6px;color:${labelColor};cursor:${enabled ? "pointer" : "default"};">
      <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;line-height:14px;letter-spacing:0.6px;color:${labelColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(props.label)}</span>
      ${subtext}
    </button>
  `;
}

/**
 * Kotlin CombatStageCombatSpeedCard. Lock rules: 2x at level 15, 4x at level 50;
 * a locked option reports the level it needs instead of silently doing nothing.
 */
export function combatStageCombatSpeedCardHTML(playerLevel: number, activeSpeed: number): string {
  const buttons = CombatSpeed.OPTIONS.map((speed) => {
    const unlocked = CombatSpeed.isUnlocked(speed, playerLevel);
    return combatStageButtonHTML({
      label: `${speed}X`,
      testTag: `stage_button_${speed}x`,
      enabled: unlocked,
      active: unlocked && speed === activeSpeed,
      subtext: unlocked ? null : `LV ${CombatSpeed.requiredLevelFor(speed)}`,
      attrs: `data-speed="${speed}"`,
    });
  }).join("");

  const body = `<div class="combat-speed-row" style="display:flex;gap:6px;width:100%;">${buttons}</div>`;
  return panelHTML(
    "COMBAT SPEED",
    colors.chrome,
    `${activeSpeed}X ACTIVE · SIMULATION PACE`,
    body,
    PANEL_CLASS,
  );
}
