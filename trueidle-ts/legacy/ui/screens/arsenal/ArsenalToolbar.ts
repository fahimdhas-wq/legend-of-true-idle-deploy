// Arsenal toolbar (TS) — mirrors Kotlin ArsenalToolbar presentation.

import { GameState } from "../../../model/GameState";

export function arsenalToolbarHTML(state: GameState): string {
  const hasEquipped = state.inventory.some((i) => i.isEquipped);
  const hasPotions = state.inventory.some((i) => i.category === "Potion" && !i.isEquipped);
  const hasMergeCandidates = state.inventory.some((i) => i.count >= 3 && !i.isEquipped);

  return `
    <div class="arsenal-toolbar">
      <button class="toolbar-btn" data-action="inspect">INSPECT</button>
      <button class="toolbar-btn ${hasEquipped ? "" : "disabled"}" data-action="unequip">UNEQUIP</button>
      <button class="toolbar-btn" data-action="equip">EQUIP</button>
      <button class="toolbar-btn" data-action="sell">SELL</button>
      <button class="toolbar-btn ${hasPotions ? "" : "disabled"}" data-action="use">USE</button>
      <button class="toolbar-btn ${!hasMergeCandidates ? "disabled" : ""}" data-action="merge">MERGE</button>
    </div>
  `;
}
