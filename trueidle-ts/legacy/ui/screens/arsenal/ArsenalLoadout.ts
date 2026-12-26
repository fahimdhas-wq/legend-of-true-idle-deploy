// Arsenal loadout (TS) — upgraded port of Kotlin ui/screens/arsenal/ArsenalLoadout.kt.
// Shows the equipped gear summary plus power totals and the 8-category rig.

import { colors } from "../../../ui/theme";
import { GameState } from "../../../model/GameState";
import { fmtShort } from "../../../core/format";
import { powerOfItems } from "./ArsenalCompare";
import { arsenalPaperdollHTML } from "./ArsenalPaperdoll";
import { heldWeaponStripHTML } from "./ArsenalWornCards";

export function arsenalLoadoutHTML(state: GameState): string {
  const worn = state.inventory.filter((i) => i.category === "Equipment" && i.isEquipped);
  if (worn.length === 0) {
    return `
      <div class="loadout-empty" style="padding:6px 10px;font-size:11px;color:${colors.textSecondary};">
        NO EQUIPMENT EQUIPPED — LOOT DROPS FROM COMBAT AND BOSSES.
      </div>
      ${arsenalPaperdollHTML(state)}
    `;
  }
  const power = powerOfItems(worn);
  const held = worn.find((i) => (i.slot || "").toLowerCase() === (state.player.activeWeaponSlot || "").toLowerCase());
  return `
    <div class="loadout-section" style="display:flex;flex-direction:column;gap:4px;">
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:${colors.textSecondary};">
        <span>LOADOUT · ${worn.length} EQUIPPED${held ? ` · HELD ${held.slot.toUpperCase()}` : ""}</span>
        <span style="color:${colors.credits};">PWR ${fmtShort(power.total)}</span>
      </div>
      ${arsenalPaperdollHTML(state)}
      ${heldWeaponStripHTML(state)}
    </div>
  `;
}
