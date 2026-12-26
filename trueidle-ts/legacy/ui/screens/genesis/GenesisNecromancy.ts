// Genesis necromancy (TS) — mirrors Kotlin GenesisNecromancy presentation.

import { NecromancyState } from "../../../model/GameState";

export function genesisNecromancyHTML(state: NecromancyState): string {
  const minions = state.army;
  if (minions.length === 0) return "<div class='empty-undead'>No undead minions</div>";

  const html = minions.map((minion) => {
    const tierHtml = minion.count > 0 ? `${minion.count}×` : "";
    return `
      <div class="undead-entry">
        <div class="undead-stats">
          <div>Lvl: ${minion.lvl}</div>
          <div>XP: ${minion.xp}</div>
          <div>DPS: ${minion.dps}</div>
          <div>SOAK: ${minion.soak}</div>
        </div>
        <div class="undead-actions">
          <button class="undead-btn sacrifice">SACRIFICE</button>
          <button class="undead-btn upgrade">UPGRADE</button>
        </div>
      </div>
    `;
  }).join("");

  return `<div class="genesis-necromancy">${html}</div>`;
}
