// RosterRow.ts — TS port of Kotlin ui/components/RosterRow.kt.
// One support unit row in the combat HUD: name, stars, trait and DPS.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";
import { BeastTierPreset } from "../../core/BeastTierPreset";

export interface RosterRowItem {
  name: string;
  rank: number;
  stars: number;
  dpsText: string;
  meta: string;
}

function starsHTML(rank: number, stars: number): string {
  const count = Math.max(1, Math.min(5, stars));
  const color = rank > 0 ? BeastTierPreset.colorFor(rank) : colors.textSecondary;
  let out = "";
  for (let i = 0; i < count; i++) out += `<span style="color:${color};font-size:10px;line-height:1;">★</span>`;
  return `<span class="roster-stars" style="display:inline-flex;gap:1px;margin-left:3px;">${out}</span>`;
}

/** Kotlin RosterRow. Beasts wear their rank colour; undead (rank 0) stays neutral. */
export function rosterRowHTML(item: RosterRowItem): string {
  const rankColor = item.rank > 0 ? BeastTierPreset.colorFor(item.rank) : null;
  const rail = rankColor
    ? `<span style="flex:0 0 2px;align-self:stretch;background:${rankColor};"></span>`
    : "";
  const nameColor = rankColor ?? colors.textPrimary;
  const metaStyle = rankColor
    ? `color:${rankColor};text-shadow:0 0 6px ${rankColor}73;`
    : `color:${colors.textSecondary};`;
  const stars = item.stars > 0 ? starsHTML(item.rank, item.stars) : "";
  return `
    <div class="roster-row" style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:36px;width:100%;padding:3px 0;">
      ${rail}
      <div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;${rankColor ? "padding-left:5px;" : ""}">
        <div style="display:flex;align-items:center;min-width:0;">
          <span style="font-family:Rajdhani,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.8px;color:${nameColor};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.name)}</span>
          ${stars}
        </div>
        ${item.meta ? `<div style="font-size:11px;line-height:15px;letter-spacing:0.3px;${metaStyle}">${escapeHtml(item.meta)}</div>` : ""}
      </div>
      <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;color:${colors.chrome};white-space:nowrap;">${escapeHtml(item.dpsText)}</span>
    </div>
  `;
}
