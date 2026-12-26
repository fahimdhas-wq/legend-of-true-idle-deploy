// Arsenal equipped details (TS) — upgraded port of Kotlin ui/screens/arsenal/ArsenalEquippedDetails.kt.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
import { weaponAmmoLine } from "../../../core/WeaponAmmo";
import { powerOfItems, isWeaponSlot } from "./ArsenalCompare";
import { shortSlotLabel } from "./index";
import { RIG_SLOTS } from "./ArsenalWornCards";

export function arsenalEquippedDetailsHTML(state: GameState): string {
  const worn = RIG_SLOTS.map((slot) => ({ slot, item: equipped(state, slot) })).filter((w) => w.item != null);
  const allWorn = state.inventory.filter((i) => i.category === "Equipment" && i.isEquipped);
  if (worn.length === 0 && allWorn.length === 0) {
    return `<div class="empty-equipped" style="padding:6px 10px;font-size:11px;color:${colors.textSecondary};">NO EQUIPMENT EQUIPPED — OPEN SLOTS 0/8.</div>`;
  }
  const power = powerOfItems(allWorn);
  const items = RIG_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    if (!item) return "";
    const accent = TierColors.colorForOrdinal(item.tier);
    const ammo = isWeaponSlot(slot) ? weaponAmmoLine(slot, item.tier) : null;
    const stats = isWeaponSlot(slot)
      ? `ATK ${fmtShort(baseAttack(item))}`
      : `DEF ${fmtShort(baseDefense(item))} + VIT ${fmtShort(baseVit(item))}`;
    return `
      <div class="equipped-item" data-slot="${slot}" style="display:flex;align-items:center;gap:6px;padding:3px 6px;background:${colors.raised};border-left:3px solid ${accent};">
        <span class="item-slot" style="width:52px;font-size:10px;color:${accent};">${shortSlotLabel(slot)}</span>
        <span class="item-name" style="flex:1 1 auto;min-width:0;font-size:11px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</span>
        <span class="item-tier" style="font-size:10px;color:${accent};">T${item.tier}${item.stars > 0 ? ` ${item.stars}★` : ""}</span>
        <span class="item-stats" style="font-size:10px;color:${colors.textSecondary};white-space:nowrap;">${stats}</span>
        ${ammo ? `<span style="font-size:10px;color:${colors.chrome};white-space:nowrap;">${ammo}</span>` : ""}
      </div>
    `;
  }).filter(Boolean).join("");
  return `
    <div class="equipped-section" style="display:flex;flex-direction:column;gap:3px;">
      <div style="display:flex;justify-content:space-between;font-size:10px;letter-spacing:0.5px;color:${colors.textSecondary};padding:0 2px;">
        <span>EQUIPPED LOADOUT</span>
        <span>ATK ${fmtShort(power.atk)} · DEF ${fmtShort(power.def)} · VIT ${fmtShort(power.vit)}</span>
      </div>
      ${items}
    </div>
  `;
}
