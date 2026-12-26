// Arsenal paperdoll (TS) — upgraded portable rig of Kotlin ui/screens/arsenal/ArsenalLoadout.kt / ArsenalPaperdoll.kt.
// Left wing: Rifle, Sidearm, Blade, Rig. Center: sync + power telemetry. Right wing: Visor, Vest, Grips, Pants.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState, InventoryItem } from "../../../model/GameState";
import { equipped } from "../../../core/ContentCatalog";
import { powerOfItems } from "./ArsenalCompare";
import { RIG_LEFT_SLOTS, RIG_RIGHT_SLOTS, RIG_SLOTS } from "./ArsenalWornCards";
import { loadoutCategoryLabel, compactTierBadge } from "./index";

function rigTileHTML(state: GameState, slot: string, item: InventoryItem | undefined, isHeld: boolean): string {
  const accent = item ? TierColors.colorForOrdinal(item.tier) : colors.border;
  const label = loadoutCategoryLabel(slot);
  const content = item
    ? `<span style="font-size:9px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;">${item.name}</span>
       <span style="font-size:9px;color:${accent};">${compactTierBadge(`T${item.tier}`)}${isHeld ? " ▶" : ""}</span>`
    : `<span style="font-size:10px;color:${colors.textDisabled};">EMPTY</span>`;
  return `
    <button type="button" class="doll-slot ${item ? "" : "empty-slot"}" data-slot="${slot}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;height:56px;padding:2px;background:${colors.raised};border:1px solid ${accent};border-left:3px solid ${accent};cursor:pointer;overflow:hidden;">
      <span style="font-size:9px;letter-spacing:0.4px;color:${accent};">${label}</span>
      ${content}
    </button>
  `;
}

export function arsenalPaperdollHTML(state: GameState): string {
  const active = (state.player.activeWeaponSlot || "").toLowerCase();
  const worn = state.inventory.filter((i) => i.category === "Equipment" && i.isEquipped);
  const power = powerOfItems(worn);
  const loaded = RIG_SLOTS.filter((s) => equipped(state, s) != null).length;
  const left = RIG_LEFT_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    return rigTileHTML(state, slot, item, slot.toLowerCase() === active && item != null);
  }).join("");
  const right = RIG_RIGHT_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    return rigTileHTML(state, slot, item, false);
  }).join("");
  const highestTier = Math.max(1, ...worn.map((i) => i.tier));
  const accent = TierColors.colorForOrdinal(highestTier);
  return `
    <div class="arsenal-paperdoll" data-testid="arsenal_loadout" style="display:grid;grid-template-columns:72px minmax(0,1fr) 72px;gap:4px;padding:5px;background:${colors.card};border:1px solid ${accent};">
      <div style="display:flex;flex-direction:column;gap:4px;">${left}</div>
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4px;background:${colors.base};border:1px solid ${colors.border};">
        <div style="font-size:10px;letter-spacing:0.5px;color:${colors.chrome};">${loaded}/8 SYNC</div>
        <div style="width:54px;height:104px;background:linear-gradient(180deg, ${colors.card}, ${colors.raised});border:1px solid ${colors.border};display:flex;align-items:center;justify-content:center;font-size:10px;color:${colors.textSecondary};text-align:center;">OPERATIVE<br>HOLO</div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:2px;font-size:9px;color:${colors.textSecondary};">
          <span>ATK ${Math.round(power.atk)}</span>
          <span>DEF ${Math.round(power.def)} · VIT ${Math.round(power.vit)}</span>
          <span style="color:${accent};">T${highestTier} SYNC</span>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;">${right}</div>
    </div>
  `;
}
