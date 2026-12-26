// Arsenal paperdoll canvas (TS) — upgraded static projection of Kotlin ui/screens/arsenal/ArsenalPaperdollCanvas.kt.
// The web port draws the holographic operative as a layered DOM silhouette with equipped-slot plates.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { equipped } from "../../../core/ContentCatalog";
import { RIG_SLOTS } from "./ArsenalWornCards";
import { loadoutCategoryLabel } from "./index";

export function arsenalPaperdollCanvasHTML(state: GameState): string {
  const active = (state.player.activeWeaponSlot || "").toLowerCase();
  const plates = RIG_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    const accent = item ? TierColors.colorForOrdinal(item.tier) : colors.border;
    const held = slot.toLowerCase() === active && item != null;
    return `
      <div class="canvas-slot ${item ? "" : "empty"}" data-slot="${slot}" style="display:flex;flex-direction:column;justify-content:center;padding:2px 5px;background:${item ? colors.raised : colors.base};border:1px solid ${accent};border-left:3px solid ${accent};min-height:26px;">
        <span style="font-size:9px;letter-spacing:0.4px;color:${accent};">${loadoutCategoryLabel(slot)}${held ? " · HELD" : ""}</span>
        <span style="font-size:10px;color:${item ? colors.textPrimary : colors.textDisabled};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item ? item.name : "EMPTY"}</span>
      </div>
    `;
  }).join("");
  const left = plates.split("</div>").slice(0, 4).join("</div>") + (plates.includes("</div>") ? "</div>" : "");
  const right = plates.split("</div>").slice(4).join("</div>");
  return `
    <div class="arsenal-paperdoll-canvas" style="display:grid;grid-template-columns:minmax(0,1fr) 84px minmax(0,1fr);gap:4px;padding:6px;background:${colors.base};border:1px solid ${colors.border};">
      <div style="display:flex;flex-direction:column;gap:3px;">${left}</div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:linear-gradient(180deg, ${colors.raised}, ${colors.base});border:1px solid ${colors.chrome}44;">
        <span style="width:26px;height:26px;border:1px solid ${colors.chrome};border-radius:50%;"></span>
        <span style="width:38px;height:56px;background:${colors.card};border:1px solid ${colors.border};"></span>
        <span style="font-size:9px;color:${colors.chrome};letter-spacing:0.5px;">HOLO-OP</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:3px;">${right}</div>
    </div>
  `;
}
