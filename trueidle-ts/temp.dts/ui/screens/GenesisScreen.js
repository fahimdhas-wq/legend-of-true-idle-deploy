// GenesisScreen.ts — TS port of Kotlin ui/screens/GenesisScreen.kt
// 3-tab Genesis panel: BEASTS, UNDEAD (NECROMANCY), UPGRADES.
import { fmtShort } from "../../core/format";
import { beastDps, armyDps } from "../../core/CombatMath";
import { cost as minionCost, blurb as minionBlurb } from "../../core/MinionCatalog";
import { sortBeasts } from "./BeastSortHelper";
import { genesisBeastsTabHTML } from "./genesis/GenesisBeastsTab";
import { genesisNecromancyTabHTML } from "./genesis/GenesisNecromancyTab";
import { genesisUpgradesTabHTML } from "./genesis/GenesisUpgradesTab";
export const MinionCatalogTypes = [
    "Skeleton", "Bone Mage", "Dread Knight", "Bone Lich",
    "Bone Wyrm", "Soul Reaper", "Void Herald",
];
export function genesisScreenHTML(props) {
    const state = props.state;
    const beasts = state.beasts;
    const necro = state.necro;
    const totalBeastDps = beastDpsTaming(beasts);
    const totalArmyDps = armyDps(necro);
    const totalDps = totalBeastDps + totalArmyDps;
    const reanimatedCount = necro.army.reduce((acc, m) => acc + m.count, 0);
    const totalMinions = reanimatedCount;
    const roomRemaining = Math.max(0, 500 - totalMinions);
    const selectedRankFilter = props.selectedRankFilter;
    const filteredBeasts = filteredBeastList(beasts.beasts, selectedRankFilter, props.beastSort);
    const salvageTargets = beasts.beasts.filter((b) => props.salvageIds.has(b.id));
    const minionTypes = MinionCatalogTypes.map((type) => [type, minionCost(type), minionBlurb(type)]);
    const aggregatedArmy = aggregatedMinionArmy(necro.army);
    const subTabRow = [
        ["BEASTS", "[B]", "BEASTS"],
        ["UNDEAD", "[N]", "UNDEAD"],
        ["UPGRADES", "[U]", "UPGRADES"],
    ].map(([code, icon, key]) => tabHTML(key, props.activeSubTab === key)).join("");
    return `
    <div class="genesis-shell">
      <div class="genesis-header">
        <div class="genesis-section-banner">
          <div class="section-banner-code">GENESIS // BESTIARY</div>
          <div class="section-banner-title">COMPANION PROGRAM</div>
          <div class="section-banner-sub">
            ${beasts.beasts.length}/${100} COMPANIONS · ${reanimatedCount}/${500} REANIMATED · 7-TIER RARITY LADDER
          </div>
          <div class="section-banner-readout">${fmtShort(totalDps)} DPS</div>
        </div>
      </div>

      <div class="genesis-command-card">
        <div class="sci-fi-panel-title">GENESIS REANIMATION CORPS</div>
        <div class="sci-fi-panel-tag">TOTAL DPS: ${fmtShort(totalDps)}</div>
        <div class="genesis-xp-bar">
          <div class="xp-bar-label">BEAST TAMING</div>
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${(beasts.xp / Math.max(1, xpForLevel(beasts.lvl))) * 100}%"></div>
          </div>
          <div class="xp-bar-text">${fmtShort(beasts.xp)} / ${fmtShort(xpForLevel(beasts.lvl))}</div>
        </div>
        <div class="genesis-xp-bar">
          <div class="xp-bar-label">NECROMANCY REANIMATION</div>
          <div class="xp-bar-track">
            <div class="xp-bar-fill" style="width:${(necro.xp / Math.max(1, xpForLevel(necro.lvl))) * 100}%"></div>
          </div>
          <div class="xp-bar-text">${fmtShort(necro.xp)} / ${fmtShort(xpForLevel(necro.lvl))}</div>
        </div>
      </div>

      <div class="genesis-sub-tabs">
        ${subTabRow}
      </div>

      <div class="genesis-body">
        ${props.activeSubTab === "BEASTS" ? genesisBeastsTabHTML({
        beasts,
        filteredBeasts,
        totalBeastDps,
        selectedRankFilter,
        beastSort: props.beastSort,
        selectedBeast1: props.selectedBeast1,
        selectedBeast2: props.selectedBeast2,
        salvageMode: props.salvageMode,
        salvageIds: props.salvageIds,
        salvageTargets,
        onSelectRankFilter: props.onSelectRankFilter,
        onSetBeastSort: props.onSetBeastSort,
        onSelectBeast: props.onSelectBeast,
        onToggleSalvageMode: props.onToggleSalvageMode,
        onSelectAllSalvage: props.onSelectAllSalvage,
        onConfirmSalvage: props.onConfirmSalvage,
        onMergeBeasts: props.onMergeBeasts,
        onAutoFuseBeasts: props.onAutoFuseBeasts,
    }) : ""}
        ${props.activeSubTab === "UNDEAD" ? genesisNecromancyTabHTML({
        necro,
        aggregatedArmy,
        minionTypes,
        totalMinions,
        roomRemaining,
        onSummonMinion: props.onSummonMinion,
        onBatchSummonMinion: props.onBatchSummonMinion,
    }) : ""}
        ${props.activeSubTab === "UPGRADES" ? genesisUpgradesTabHTML({
        state,
        beasts,
        necro,
        onUpgradeDiscipline: props.onUpgradeDiscipline,
    }) : ""}
      </div>
    </div>
  `;
}
function tabHTML(label, active) {
    return `
    <div class="genesis-sub-tab ${active ? "active" : ""}" data-sub-tab="${label}">
      <button class="genesis-sub-tab-btn" data-sub-tab="${label}">${label}</button>
    </div>
  `;
}
function filteredBeastList(beasts, rankFilter, sort) {
    let list = rankFilter >= 1 && rankFilter <= 7
        ? beasts.filter((b) => b.rank === rankFilter)
        : beasts;
    return sortBeasts(list, sort.key, sort.ascending);
}
function xpForLevel(lvl) {
    return Math.floor(50 * Math.pow(1.25, lvl - 1));
}
function beastDpsTaming(beasts) {
    const ferocityRank = beasts.upgrades.find((u) => u.id === "beast_ferocity")?.rank ?? 0;
    const ferocity = 1.0 + 0.15 * ferocityRank;
    return beasts.beasts.reduce((acc, b) => acc + beastDps(b), 0) * ferocity;
}
function aggregatedMinionArmy(army) {
    const groups = new Map();
    for (const m of army) {
        const list = groups.get(m.type) ?? [];
        list.push(m);
        groups.set(m.type, list);
    }
    const result = [];
    for (const [type, list] of groups) {
        const totalCount = list.reduce((acc, m) => acc + m.count, 0);
        const maxLvl = list.reduce((acc, m) => Math.max(acc, m.lvl), 0);
        const baseDps = list[0]?.dps ?? 4.0;
        const baseSoak = list[0]?.soak ?? 15.0;
        if (totalCount > 0) {
            result.push({
                id: `army_${type}`,
                type,
                count: totalCount,
                lvl: maxLvl,
                xp: 0,
                dps: baseDps,
                soak: baseSoak,
            });
        }
    }
    return result;
}
