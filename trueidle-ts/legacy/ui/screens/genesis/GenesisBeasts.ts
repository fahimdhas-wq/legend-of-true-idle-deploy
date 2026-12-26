// Genesis beasts (TS) — mirrors Kotlin GenesisBeasts presentation.

import { Beast } from "../../../model/GameState";

export function genesisBeastsHTML(state: { beasts: Beast[] }): string {
  const beasts = state.beasts;
  if (beasts.length === 0) return "<div class='empty-beasts'>No beasts yet</div>";

  const html = beasts.map((beast) => {
    const rankName = beast.rankName ?? `R${beast.rank}`;
    const starHTML = beast.stars > 0 ? `${beast.stars}★` : "";
    return `
      <div class="beast-entry">
        <div class="beast-rank">${rankName}</div>
        <div class="beast-name">${beast.name}</div>
        <div class="beast-stats">
          <div>Lvl: ${beast.lvl}</div>
          <div>XP: ${beast.xp}</div>
          <div>HP: ${beast.hp}/${beast.maxHp}</div>
        </div>
        <div class="beast-actions">
          <button class="beast-btn merge">MERGE</button>
          <button class="beast-btn salvage">SALVAGE</button>
        </div>
      </div>
    `;
  }).join("");

  return `<div class="genesis-beasts">${html}</div>`;
}
