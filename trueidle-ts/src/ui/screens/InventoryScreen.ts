import { colors, spacing, type } from "../theme";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { buttonHTML, BUTTON_CLASS, BUTTON_PRIMARY_CLASS, BUTTON_SMALL_CLASS, BUTTON_SECONDARY_CLASS } from "../components/SciFiButton";
import { gaugeHTML, GAUGE_CLASS } from "../components/Gauge";
import { fmtShort, fmt } from "../../core/format";
import { GameState } from "../../model/GameState";
import { derivedStats } from "../../core/DerivedStats";
import * as combatMath from "../../core/CombatMath";

export interface InventoryScreenProps {
  state: GameState;
  onEquipItem?: (id: string) => void;
  onUnequipItem?: (id: string) => void;
  onSellItem?: (id: string, count: number) => void;
  onUseItem?: (id: string) => void;
  onMergeItem?: (id: string) => void;
}

export function inventoryScreenBody(props: InventoryScreenProps): string {
  const state = props.state;
  const d = derivedStats(state);

  const headerPanel = panelHTML(
    "ARSENAL // OPERATIVE LOADOUT",
    colors.chrome,
    "",
    `
      <div class="arsenal-header-body">
        <div class="arsenal-vitals">
          ${gaugeHTML("HEALTH (HP)", fmt(state.player.hp) + " / " + fmt(d.maxHp), state.player.hp / Math.max(1, d.maxHp), colors.hp)}
          ${gaugeHTML("ENERGY SHIELD", fmt(state.player.shield) + " / " + fmt(d.maxShield), state.player.shield / Math.max(1, d.maxShield), colors.shield)}
          ${gaugeHTML("MANA RESERVES", fmt(state.player.mana) + " / " + fmt(d.maxMana), state.player.mana / Math.max(1, d.maxMana), colors.mana)}
        </div>
        <div class="arsenal-meta">
          <span class="arsenal-meta-line">LV ${state.player.lvl} · FLOOR ${state.player.stageIndex + 1} · ${fmtShort(combatMath.totalDps(state, d))} TRUE DPS</span>
          <span class="arsenal-meta-line">GEAR SCORE ${d.gearScore}</span>
        </div>
      </div>
    `,
    PANEL_CLASS
  );

  const equipmentSection = equipmentSectionHTML(state, props);
  const potionSection = potionSectionHTML(state, props);
  const resourceSection = resourceSectionHTML(state, props);

  return `
    <div class="inventory-shell">
      ${headerPanel}
      <div class="inventory-sections">
        <div class="inventory-section">
          <div class="inventory-section-title">INVENTORY · EQUIPMENT</div>
          ${equipmentSection}
        </div>
        <div class="inventory-section">
          <div class="inventory-section-title">INVENTORY · POTIONS</div>
          ${potionSection}
        </div>
        <div class="inventory-section">
          <div class="inventory-section-title">INVENTORY · RESOURCES</div>
          ${resourceSection}
        </div>
      </div>
    </div>
  `;
}

function equipmentSectionHTML(state: GameState, props: InventoryScreenProps): string {
  const items = state.inventory.filter((i) => i.category === "Equipment");
  const rows = items.map((item) => {
    const equipped = item.isEquipped;
    const sellValue = fmtShort(item.sellValue);
    return `
      <div class="inv-card ${equipped ? "equipped" : ""}">
        <div class="inv-card-top">
          <span class="inv-tier tier-${item.tier}">T${item.tier}</span>
          <span class="inv-name">${item.name}</span>
        </div>
        <div class="inv-slot">${item.slot}</div>
        <div class="inv-stats">${item.statDesc}</div>
        <div class="inv-actions">
          ${equipped ? buttonHTML("UNEQUIP", "default", false, "", BUTTON_SMALL_CLASS) : `
            ${buttonHTML("EQUIP", "primary", false, "", BUTTON_SMALL_CLASS)}
            ${buttonHTML("MERGE", "secondary", false, "", BUTTON_SMALL_CLASS)}
          `}
          ${buttonHTML("SELL (" + sellValue + " CR)", "default", false, "", BUTTON_SMALL_CLASS)}
        </div>
      </div>
    `;
  }).join("");

  return `<div class="inv-grid">${rows}</div>`;
}

function potionSectionHTML(state: GameState, props: InventoryScreenProps): string {
  const items = state.inventory.filter((i) => i.category === "Potion");
  const rows = items.map((item) => `
    <div class="inv-card">
      <div class="inv-name">${item.name}</div>
      <div class="inv-stats">${item.statDesc}</div>
      <div class="inv-count">×${fmtShort(item.count)}</div>
      ${buttonHTML("USE", "primary", false, "", BUTTON_SMALL_CLASS)}
    </div>
  `).join("");

  return `<div class="inv-grid">${rows}</div>`;
}

function resourceSectionHTML(state: GameState, props: InventoryScreenProps): string {
  const items = state.inventory.filter((i) => i.category === "Resource");
  const rows = items.map((item) => `
    <div class="inv-card">
      <div class="inv-name">${item.name}</div>
      <div class="inv-count">×${fmtShort(item.count)}</div>
      ${buttonHTML("SELL (" + fmtShort(item.sellValue) + " CR)", "default", false, "", BUTTON_SMALL_CLASS)}
    </div>
  `).join("");

  return `<div class="inv-grid">${rows}</div>`;
}
