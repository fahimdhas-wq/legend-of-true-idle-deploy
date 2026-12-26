// SciFiUpgradeCard.ts — TS port of Kotlin ui/components/SciFiUpgradeCard.kt.
// Uniform upgrade card shared by the discipline tabs, forge/alchemy protocols and training.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";

export interface SciFiUpgradeCardProps {
  name: string;
  description: string;
  rank: number;
  maxRank: number;
  costLabel: string;
  affordable: boolean;
  maxed: boolean;
  accent: string;
  progressNoun?: string;
  nameColor?: string;
  /** Raw click attributes, e.g. `data-upgrade-discipline="forge_quality"`. */
  attrs?: string;
  testTag?: string;
}

/** Kotlin SciFiUpgradeCard. */
export function sciFiUpgradeCardHTML(props: SciFiUpgradeCardProps): string {
  const progressNoun = props.progressNoun ?? "RANK";
  const canAct = !props.maxed && props.affordable;
  const progressLine = props.maxed
    ? `[MAX ${progressNoun}: ${props.rank}/${props.maxRank}]`
    : `[${progressNoun} ${props.rank}/${props.maxRank}]`;
  const progressColor = props.maxed ? colors.credits : props.accent;
  const buttonLabel = props.maxed ? `MAX ${progressNoun}` : props.costLabel;
  const borderColor = canAct ? withAlpha(props.accent, 0.35) : colors.border;
  const titleColor = props.nameColor ?? colors.textPrimary;
  const tagAttr = props.testTag ? ` data-testid="${escapeHtml(props.testTag)}"` : "";

  return `
    <div class="scifi-upgrade-card"${tagAttr} data-upg-id="${escapeHtml(props.name)}"
      style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:8px 10px;background:${colors.raised};border:1px solid ${borderColor};border-radius:6px;">
      <div style="flex:1 1 auto;min-width:0;padding-right:8px;">
        <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.8px;color:${titleColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(props.name.toUpperCase())}</div>
        <div style="height:2px;"></div>
        <div style="font-size:11px;line-height:15px;color:${props.accent};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeHtml(props.description)}</div>
        <div style="height:2px;"></div>
        <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.6px;color:${progressColor};">${escapeHtml(progressLine)}</div>
      </div>
      <button type="button" class="scifi-upgrade-btn" ${props.attrs ?? ""} ${canAct ? "" : "disabled"}${
        props.attrs ? "" : ` data-upg-name="${escapeHtml(props.name)}"`
      }
        style="width:120px;height:48px;flex:0 0 120px;padding:0 6px;border:1px solid ${canAct ? props.accent : colors.border};border-radius:6px;background:${canAct ? withAlpha(props.accent, 0.15) : colors.card};color:${canAct ? props.accent : colors.textDisabled};font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:${canAct ? "pointer" : "default"};">${escapeHtml(buttonLabel)}</button>
    </div>
  `;
}

function withAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  if (h.length < 6) return hex;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(2)})`;
}
