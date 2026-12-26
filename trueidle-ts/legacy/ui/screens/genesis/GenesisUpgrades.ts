// Genesis upgrades (TS) — mirrors Kotlin GenesisUpgrades presentation.

import { DisciplineUpgrade } from "../../../model/GameState";
import { fmt } from "../../../core/format";

export function genesisUpgradesHTML(upgrades: DisciplineUpgrade[]): string {
  if (upgrades.length === 0) return "<div class='empty-upgrades'>No upgrades yet</div>";

  const html = upgrades.map((upgrade) => {
    const rankHtml = upgrade.rank >= upgrade.maxRank ? "MAX" : `R${upgrade.rank}`;
    return `
      <div class="upgrade-entry">
        <div class="upgrade-name">${upgrade.name}</div>
        <div class="upgrade-rank">${rankHtml}</div>
        <div class="upgrade-desc">${upgrade.description}</div>
        <div class="upgrade-cost">${fmt(upgrade.baseCost)} ${upgrade.costCurrency}</div>
        <button class="upgrade-btn" data-upgrade="${upgrade.id}">APPLY</button>
      </div>
    `;
  }).join("");

  return `<div class="genesis-upgrades">${html}</div>`;
}
