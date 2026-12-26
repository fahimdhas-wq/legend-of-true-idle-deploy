// Arsenal screen (TS) — mirrors the Kotlin Arsenal view surface.
import { colors } from "../../../ui/theme";
import { panelHTML, PANEL_CLASS } from "../../../ui/components/Panel";
import { gaugeHTML } from "../../../ui/components/Gauge";
import { fmtShort, fmt } from "../../../core/format";
import { equipped } from "../../../core/ContentCatalog";
import { arsenalPaperdollHTML } from "./ArsenalPaperdoll";
import { arsenalGridHTML, vaultTabRowHTML } from "./Grid";
import { arsenalWornCardsHTML, RIG_SLOTS } from "./ArsenalWornCards";
import { arsenalInspectDialogHTML } from "./ArsenalInspectDialog";
import { arsenalCompareHTML, bestKeyBySlot, upgradeKeys, equippedBySlot } from "./ArsenalCompare";
import { arsenalEquippedDetailsHTML } from "./ArsenalEquippedDetails";
import { derivedStats } from "../../../core/DerivedStats";
import * as combatMath from "../../../core/CombatMath";
import { isVaultGear, isGearSubTab, matchesVaultOtherItem } from "./index";
export function arsenalScreenBody(props) {
    const state = props.state;
    const d = derivedStats(state);
    const vaultTab = props.vaultTab ?? "GEAR";
    const gearSubTab = props.gearSubTab ?? "ALL";
    const headerPanel = panelHTML("ARSENAL // OPERATIVE LOADOUT VAULT", colors.chrome, "", `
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
    `, PANEL_CLASS);
    const onSelectVault = (tab) => props.onSelectVaultTab?.(tab);
    const onSelectGearSub = (sub) => props.onSelectGearSubTab?.(sub);
    const tabRowHtml = vaultTabRowHTML(vaultTab, gearSubTab, onSelectVault, onSelectGearSub);
    const entries = buildArsenalEntries(state, vaultTab, gearSubTab);
    const emptyMessage = "NO ITEMS MATCH THIS VAULT FILTER.";
    const storedGear = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped);
    const bestIds = bestKeyBySlot(storedGear);
    const bestKeys = new Set(bestIds.values());
    const upgradeKeysSet = upgradeKeys(storedGear, equippedBySlot(state));
    const gridHtml = arsenalGridHTML({
        entries,
        bestKeys,
        upgradeKeys: upgradeKeysSet,
        activeWeaponSlot: state.player.activeWeaponSlot,
        emptyMessage,
        onTapStack: (stack) => {
            if (props.onEquipItem && stack)
                props.onEquipItem(stack.id);
        },
        onTapItem: (item) => {
            if (props.onUseItem && item)
                props.onUseItem(item.id);
        },
        onInspectSlot: (slot) => {
            if (props.onInspectSlot)
                props.onInspectSlot(slot);
        },
        onUnequipItem: (id) => {
            if (props.onUnequipItem && id)
                props.onUnequipItem(id);
        },
    });
    const showLoadout = vaultTab === "GEAR";
    return `
    <div class="arsenal-shell">
      ${headerPanel}
      <div class="arsenal-body">
        ${showLoadout ? arsenalPaperdollHTML(state) : ""}
        ${tabRowHtml}
        <div class="arsenal-section-title">${vaultTab === "GEAR" ? `GEAR · ${gearSubTab}` : vaultTab}</div>
        ${vaultTab === "GEAR" || vaultTab === "ALL" ? arsenalCompareHTML(state) : ""}
        ${gridHtml}
        ${vaultTab === "GEAR" ? arsenalEquippedDetailsHTML(state) : ""}
        ${vaultTab === "GEAR" ? arsenalWornCardsHTML(state) : ""}
      </div>
      ${props.focusedSlot ? arsenalInspectDialogHTML(state, props.focusedSlot) : ""}
    </div>
  `;
}
function buildArsenalEntries(state, vaultTab, gearSubTab) {
    const list = [];
    const items = state.inventory;
    for (const item of items) {
        if (item.isEquipped)
            continue;
        if (item.category === "Equipment") {
            if (vaultTab !== "GEAR" && vaultTab !== "ALL")
                continue;
            if (!isGearSubTab(gearSubTab, item.slot))
                continue;
            list.push({ kind: "stack", stack: stackFromItem(item) });
            continue;
        }
        if (!isVaultGear(vaultTab, item))
            continue;
        if (!matchesVaultOtherItem(vaultTab, item))
            continue;
        list.push({ kind: "item", item });
    }
    if (vaultTab === "GEAR" || vaultTab === "ALL") {
        for (const slot of RIG_SLOTS) {
            if (gearSubTab !== "ALL" && !isGearSubTab(gearSubTab, slot))
                continue;
            const worn = equipped(state, slot);
            list.push({ kind: "worn", slot, item: worn ?? undefined });
        }
    }
    return list;
}
function stackFromItem(item) {
    return {
        id: item.id,
        name: item.name,
        slot: item.slot,
        tier: item.tier,
        stars: item.stars,
        count: item.count,
        statDesc: item.statDesc,
        sellValue: item.sellValue,
        canMerge: item.category === "Equipment" && item.count >= 3 && !item.isEquipped,
        isBest: false,
        isUpgrade: false,
    };
}
