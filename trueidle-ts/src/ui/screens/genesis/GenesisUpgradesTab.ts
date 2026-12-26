// genesis/GenesisUpgradesTab.ts — TS port of Kotlin genesis/GenesisUpgrades.kt
// Beast + necromancy discipline upgrade sections.

import { GameState, BeastTamingState, NecromancyState, DisciplineUpgrade } from "../../../model/GameState";
import { colors } from "../../../ui/theme";
import { fmtShort } from "../../../core/format";
import { nextRank } from "../../../core/UpgradeCosts";

export interface GenesisUpgradesTabProps {
  state: GameState;
  beasts: BeastTamingState;
  necro: NecromancyState;
  onUpgradeDiscipline: (category: "BEAST" | "NECRO", id: string) => void;
}

export function genesisUpgradesTabHTML(props: GenesisUpgradesTabProps): string {
  const { state, beasts, necro, onUpgradeDiscipline } = props;

  const beastSection = `
    <div class="genesis-upg-section">
      <div class="sci-fi-panel-title">COMPANION BEAST ENHANCEMENTS</div>
      <div class="sci-fi-panel-tag">Credits: ${fmtShort(state.player.gold)}</div>
      <div class="upg-list">
        ${beasts.upgrades.map((upg) => upgradeCardHTML(upg, state.player.gold, "GOLD", colors.success, onUpgradeDiscipline, "BEAST")).join("")}
      </div>
    </div>
  `;

  const necroSection = `
    <div class="genesis-upg-section">
      <div class="sci-fi-panel-title">NECROMANTIC SOUL UPGRADES</div>
      <div class="sci-fi-panel-tag">Bone Essence: ${fmtShort(necro.boneEssence)}</div>
      <div class="upg-list">
        ${necro.upgrades.map((upg) => upgradeCardHTML(upg, necro.boneEssence, "BONE", colors.diamonds, onUpgradeDiscipline, "NECRO")).join("")}
      </div>
    </div>
  `;

  return `
    <div class="upgrades-tab">
      ${beastSection}
      ${necroSection}
    </div>
  `;
}

function upgradeCardHTML(
  upg: DisciplineUpgrade,
  currency: number,
  currencyName: string,
  accentColor: string,
  onUpgradeDiscipline: (category: "BEAST" | "NECRO", id: string) => void,
  category: "BEAST" | "NECRO",
): string {
  const cost = nextRank(upg.baseCost, upg.rank, upg.costMultiplier);
  const canAfford = currency >= cost;
  const isMax = upg.rank >= upg.maxRank;

  return `
    <div class="upg-card" data-upg-id="${upg.id}" style="--accent:${accentColor}">
      <div class="upg-card-left">
        <div class="upg-name">${upg.name.toUpperCase()}</div>
        <div class="upg-desc" style="color:${accentColor}">${upg.description}</div>
        <div class="upg-rank-badge" style="color:${isMax ? colors.rank : accentColor}">
          ${isMax ? `[MAX RANK: ${upg.rank}/${upg.maxRank}]` : `[RANK ${upg.rank}/${upg.maxRank}]`}
        </div>
      </div>
      <button class="btn-enhance" data-category="${category}" data-upg-id="${upg.id}" ${canAfford && !isMax ? "" : "disabled"}>
        ${isMax ? "MAX RANK" : `ENHANCE ${fmtShort(cost)}`}
      </button>
    </div>
  `;
}
