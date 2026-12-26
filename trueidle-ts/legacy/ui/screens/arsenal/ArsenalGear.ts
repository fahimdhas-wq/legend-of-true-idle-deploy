// ArsenalGear.ts — TS port of Kotlin ui/screens/arsenal/ArsenalGear.kt.
// Shared gear summary/stat helpers for the Arsenal panels.

import { colors } from "../../theme";
import { GameState, InventoryItem } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
import { RIG_SLOTS } from "./ArsenalWornCards";
import { powerOfItems, isWeaponSlot } from "./ArsenalCompare";
import { shortSlotLabel } from "./index";

export interface ArsenalGearSummary {
  equippedCount: number;
  power: { atk: number; def: number; vit: number; total: number };
  heldSlot: string | null;
}

export function arsenalGearSummary(state: GameState): ArsenalGearSummary {
  const worn = state.inventory.filter((i) => i.category === "Equipment" && i.isEquipped);
  const power = powerOfItems(worn);
  return {
    equippedCount: worn.length,
    power: { atk: power.atk, def: power.def, vit: power.vit, total: power.total },
    heldSlot: state.player.activeWeaponSlot ?? null,
  };
}

export function gearStatLine(item: InventoryItem): string {
  if (isWeaponSlot(item.slot)) return `ATK +${fmtShort(baseAttack(item))}`;
  return `DEF +${fmtShort(baseDefense(item))} · VIT +${fmtShort(baseVit(item))}`;
}

/** Compact 8-slot gear strip for headers/toolbars. */
export function arsenalGearStripHTML(state: GameState): string {
  const chips = RIG_SLOTS.map((slot) => {
    const item = equipped(state, slot);
    const accent = item ? colors.credits : colors.border;
    return `<span data-slot="${slot}" title="${item ? item.name : "Empty"}" style="display:inline-flex;align-items:center;gap:3px;padding:1px 5px;font-size:9px;background:${colors.raised};border:1px solid ${accent};color:${item ? colors.textPrimary : colors.textDisabled};white-space:nowrap;">${shortSlotLabel(slot)}${item ? ` T${item.tier}` : " —"}</span>`;
  }).join("");
  return `<div class="arsenal-gear-strip" style="display:flex;flex-wrap:wrap;gap:3px;">${chips}</div>`;
}
