// Arsenal view (TS) — mirrors Kotlin ui/screens/arsenal/ArsenalView.kt.

import { GameState } from "../../../model/GameState";
import { arsenalToolbarHTML } from "./ArsenalToolbar";
import { arsenalVitalsHeaderHTML } from "./ArsenalVitalsHeader";
import { arsenalPaperdollHTML } from "./ArsenalPaperdoll";
import { arsenalPaperdollCanvasHTML } from "./ArsenalPaperdollCanvas";
import { arsenalGridHTML } from "./Grid";
import { arsenalWornCardsHTML } from "./ArsenalWornCards";
import { arsenalStackInspectorsHTML } from "./ArsenalStackInspectors";
import { arsenalInspectDialogHTML } from "./ArsenalInspectDialog";
import { bestKeyBySlot, upgradeKeys, equippedBySlot, arsenalCompareHTML } from "./ArsenalCompare";

export interface ArsenalViewState {
  vaultTab: string;
  gearSubTab: string;
  selectedStackId?: string;
}

export function arsenalViewHTML(state: GameState, stateProps: ArsenalViewState): string {
  const stored = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped);
  const best = bestKeyBySlot(stored);
  const upgrades = upgradeKeys(stored, equippedBySlot(state));
  return `
    <div class="arsenal-view">
      ${arsenalVitalsHeaderHTML(state)}
      ${arsenalToolbarHTML(state)}
      <div class="arsenal-main">
        ${arsenalPaperdollHTML(state)}
        ${arsenalPaperdollCanvasHTML(state)}
        <div class="arsenal-grid-section">
          ${arsenalCompareHTML(state)}
          ${arsenalGridHTML({
            entries: [],
            bestKeys: new Set(best.values()),
            upgradeKeys: upgrades,
            activeWeaponSlot: state.player.activeWeaponSlot,
            emptyMessage: "NO ITEMS MATCH THIS VAULT FILTER.",
            onTapStack: () => {/* equip handler */},
            onTapItem: () => {/* use handler */},
            onInspectSlot: (slot) => {/* inspect handler */ void arsenalInspectDialogHTML(state, slot);},
            onUnequipItem: () => {/* unequip handler */},
          })}
        </div>
      </div>
      ${arsenalWornCardsHTML(state)}
      ${arsenalStackInspectorsHTML(state, stateProps.selectedStackId)}
    </div>
  `;
}
