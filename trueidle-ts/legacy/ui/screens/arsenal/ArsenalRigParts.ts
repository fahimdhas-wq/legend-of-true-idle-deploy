// Arsenal rig parts (TS) — port of Kotlin ui/screens/arsenal/ArsenalRigParts.kt.
// Renders the 8 representative rig category parts with their equipped tier state.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { equipped } from "../../../core/ContentCatalog";
import { RIG_SLOTS } from "./ArsenalWornCards";
import { loadoutCategoryLabel, compactTierBadge } from "./index";

export function arsenalRigPartsHTML(state: GameState): string {
  const html = RIG_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    const accent = item ? TierColors.colorForOrdinal(item.tier) : colors.border;
    return `
      <div class="rig-part ${item ? "equipped" : "empty"}" data-part="${slot}" style="display:flex;align-items:center;gap:4px;padding:2px 5px;background:${colors.raised};border:1px solid ${accent};">
        <span class="part-name" style="font-size:10px;color:${accent};">${loadoutCategoryLabel(slot)}</span>
        <span class="part-tier" style="font-size:10px;color:${colors.textSecondary};">${item ? compactTierBadge(`T${item.tier}`) : "—"}</span>
        <span class="part-sprite" style="flex:1 1 auto;min-width:0;font-size:10px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item ? item.name : "EMPTY"}</span>
      </div>
    `;
  }).join("");
  return `<div class="arsenal-rig-parts" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px;">${html}</div>`;
}
