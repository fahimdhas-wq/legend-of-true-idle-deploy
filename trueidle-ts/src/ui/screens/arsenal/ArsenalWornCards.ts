// Arsenal worn cards (TS) — upgraded port of Kotlin ui/screens/arsenal/ArsenalWornCards.kt.
// Shows the worn piece per representative slot with tier colour, power and best stored delta.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
import { compareGear, bestKeyBySlot, isWeaponSlot } from "./ArsenalCompare";
import { compactTierBadge, loadoutCategoryLabel, shortSlotLabel } from "./index";

export const RIG_LEFT_SLOTS = ["Rifle", "Sidearm", "Blade", "Rig"] as const;
export const RIG_RIGHT_SLOTS = ["Visor", "Vest", "Grips", "Pants"] as const;
export const RIG_SLOTS: readonly string[] = [...RIG_LEFT_SLOTS, ...RIG_RIGHT_SLOTS];

function wornCardHTML(state: GameState, slot: string, bestBySlot: Map<string, string>): string {
  const item = equipped(state, slot);
  if (!item) {
    return `
      <div class="worn-card empty" data-slot="${slot}" style="padding:4px 6px;background:${colors.raised};border:1px solid ${colors.border};border-left:3px solid ${colors.border};">
        <div class="card-header" style="display:flex;justify-content:space-between;font-size:10px;color:${colors.textDisabled};">
          <span>${loadoutCategoryLabel(slot)}</span><span>OPEN</span>
        </div>
        <div class="card-body" style="font-size:11px;color:${colors.textDisabled};">—</div>
      </div>
    `;
  }
  const accent = TierColors.colorForOrdinal(item.tier);
  const isHeld = (state.player.activeWeaponSlot || "").toLowerCase() === slot.toLowerCase();
  const stored = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped && i.slot === slot);
  const best = stored.find((i) => i.id === bestBySlot.get(slot.toLowerCase()));
  const delta = best ? compareGear(best, item) : null;
  const stat = isWeaponSlot(slot)
    ? `ATK ${fmtShort(baseAttack(item))}`
    : `DEF ${fmtShort(baseDefense(item))} · VIT ${fmtShort(baseVit(item))}`;
  const deltaHTML = delta && delta.isUpgrade
    ? `<span style="color:${colors.success};white-space:nowrap;">▲ +${fmtShort(delta.amount)}</span>`
    : delta && delta.isDowngrade
      ? `<span style="color:${colors.textDisabled};white-space:nowrap;">▼ ${fmtShort(delta.amount)}</span>`
      : "";
  return `
    <div class="worn-card equipped" data-slot="${slot}" style="padding:4px 6px;background:${colors.raised};border:1px solid ${colors.border};border-left:3px solid ${accent};">
      <div class="card-header" style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
        <span class="slot-label" style="font-size:10px;letter-spacing:0.5px;color:${accent};">${loadoutCategoryLabel(slot)}${isHeld ? " · HELD" : ""}</span>
        <span class="tier-badge" style="padding:1px 4px;font-size:10px;background:${accent};color:${colors.base};">${compactTierBadge(`T${item.tier}`)}${item.stars > 0 ? ` ${"★".repeat(Math.min(5, item.stars))}` : ""}</span>
      </div>
      <div class="card-body" style="display:flex;align-items:center;justify-content:space-between;gap:4px;">
        <span class="item-name" style="font-size:11px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${item.name}</span>
        <span style="font-size:10px;color:${colors.textSecondary};white-space:nowrap;">${stat}</span>
      </div>
      ${deltaHTML ? `<div style="display:flex;justify-content:flex-end;font-size:10px;">${deltaHTML}</div>` : ""}
    </div>
  `;
}

export function arsenalWornCardsHTML(state: GameState): string {
  const stored = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped);
  const bestBySlot = bestKeyBySlot(stored);
  const html = RIG_SLOTS.map((slot) => wornCardHTML(state, slot, bestBySlot)).join("");
  return `<div class="worn-cards" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;">${html}</div>`;
}

/** Held weapon stance strip (DAGGER / RIFLE / MINIGUN equivalents). */
export function heldWeaponStripHTML(state: GameState): string {
  const active = (state.player.activeWeaponSlot || "").toLowerCase();
  const weapons = ["Rifle", "Sidearm", "Blade"]
    .map((slot) => ({ slot, item: equipped(state, slot) }))
    .filter((w) => w.item != null);
  if (weapons.length === 0) return "";
  const chips = weapons.map(({ slot, item }) => {
    const held = slot.toLowerCase() === active;
    const accent = TierColors.colorForOrdinal(item!.tier);
    return `<button type="button" class="worn-weapon-chip" data-weapon-slot="${slot}" style="flex:1 1 0;min-height:32px;padding:2px 4px;font-size:10px;background:${held ? accent : colors.raised};color:${held ? colors.base : colors.textSecondary};border:1px solid ${held ? accent : colors.border};cursor:pointer;">${shortSlotLabel(slot)}${held ? " ▶" : ""}</button>`;
  }).join("");
  return `<div style="display:flex;gap:4px;margin-top:4px;">${chips}</div>`;
}
