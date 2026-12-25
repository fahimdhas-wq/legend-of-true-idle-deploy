import { colors, spacing, type } from "../theme";
import { icons } from "../theme/icons";
import { gaugeHTML, GAUGE_CLASS } from "../components/Gauge";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { buttonHTML, BUTTON_CLASS, BUTTON_PRIMARY_CLASS, BUTTON_SMALL_CLASS } from "../components/SciFiButton";
import { clashBannerHTML, CLASH_BANNER_CLASS } from "../components/ClashBanner";
import { progressionBannerHTML, ProgressionPosition, PROGRESSION_BANNER_CLASS } from "../components/ProgressionBanner";
import { supportModuleHTML, SupportGroup } from "../components/SupportModule";
import * as stageFn from "../../core/StageHierarchy";
import { derivedStats } from "../../core/DerivedStats";
import { fmt, fmtShort } from "../../core/format";
import * as combatMath from "../../core/CombatMath";
import * as xpCurves from "../../core/XpCurves";
import * as balanceMod from "../../core/Balance";
import { GameCaps } from "../../core/GameCaps";
import { BeastTierPreset, rankWord } from "../../core/BeastTierPreset";
import { GameState } from "../../model/GameState";

const balance = balanceMod as any;

export function combatShellHTML(s: GameState, topBarPart: string, tabContentPart: string): string {
  return `
    <div class="shell">
      ${topBarPart}
      <div class="shell-main">
        ${combatScreenBody(s)}
      </div>
      ${tabContentPart}
    </div>
  `;
}

function combatScreenBody(s: GameState): string {
  const d = derivedStats(s);
  const m = s.monster;
  const colorsLocal = colors;
  const pct = m.maxHp > 0 ? m.hp / m.maxHp : 0;
  const playerPct = d.maxHp > 0 ? s.player.hp / d.maxHp : 0;
  const shieldPct = d.maxShield > 0 ? s.player.shield / d.maxShield : 0;
  const manaPct = d.maxMana > 0 ? s.player.mana / d.maxMana : 0;

  const totalDps = combatMath.totalDps(s, d);
  const mitigation = combatMath.mitigation(m.armor);
  const effDps = totalDps * mitigation;
  const incomingRate = combatMath.incomingPerSec(m, d, combatMath.aegisReduction(s.essence));
  const dpsOutText = fmtShort(effDps) + " DPS";
  const dpsInText = fmtShort(incomingRate) + " DPS";

  const recoverStr = s.player.recoverLeft > 0 ? fmt(s.player.recoverLeft) + "s" : null;
  const clashText = s.player.recoverLeft > 0
    ? `HERO RECOVERING (${recoverStr})`
    : `BATTLE ACTIVE · ${dpsOutText} · ${dpsInText}`;
  const clashColor = s.player.recoverLeft > 0 ? colors.warn : colors.chrome;

  const reqXp = xpCurves.player(s.player.lvl);

  const beastsGroup: SupportGroup = {
    count: s.beasts.beasts.length,
    cap: GameCaps.BEAST,
    totalDps: fmtShort(combatMath.beastDpsTaming(s.beasts)) + " DPS",
    emptyText: "NO BEASTS ACTIVE. DEFEAT HOSTILES TO TAME.",
    top: s.beasts.beasts
      .slice()
      .sort((a, b) => combatMath.beastDps(b) - combatMath.beastDps(a))
      .slice(0, 3)
      .map((b) => ({
        name: b.name.toUpperCase(),
        rank: b.rank,
        stars: b.stars,
        dpsText: fmtShort(combatMath.beastDps(b)) + " DPS",
        meta: (rankWord(b.rank) ?? "RANK " + b.rank).toUpperCase() + " · " + (b.trait?.toUpperCase() ?? ""),
      })),
  };

  const armyCount = s.necro.army.reduce((a, m) => a + m.count, 0);
  const undeadGroup: SupportGroup = {
    count: armyCount,
    cap: GameCaps.MINION,
    totalDps: fmtShort(combatMath.armyDps(s.necro)) + " DPS",
    emptyText: "NO MINIONS ACTIVE. REANIMATE AT ALTAR OF BONES.",
    top: s.necro.army
      .slice()
      .sort((a, b) => combatMath.minionDps(b) - combatMath.minionDps(a))
      .slice(0, 3)
      .map((minion) => ({
        name: minion.type.toUpperCase(),
        rank: 0,
        stars: 0,
        dpsText: fmtShort(combatMath.minionDps(minion)) + " DPS",
        meta: "CORPS x" + minion.count + " · LVL " + minion.lvl,
      })),
  };

  const position: ProgressionPosition = {
    floor: stageFn.floorOf(s.player.stageIndex),
    sector: stageFn.sectorOf(s.player.stageIndex),
    zone: stageFn.zoneOf(s.player.stageIndex),
    encounterCode: "E" + s.player.stageIndex,
    tierIsBoss: m.isBoss,
    tierLabel: m.isBoss ? "BOSS ENCOUNTER" : "HOSTILE",
    sectorName: sectorName(s.player.stageIndex),
    zoneName: zoneName(s.player.stageIndex),
  };

  const equippedMap = s.inventory
    .filter((i) => i.isEquipped)
    .reduce<Record<string, GameState["inventory"][number]>>((map, item) => {
      map[item.slot] = item;
      return map;
    }, {});

  const weaponDmg = d.weaponDmg;
  const armorDef = equippedArmorDef(equippedMap);
  const armorVit = equippedArmorVit(equippedMap);

  const potionCounts = potionCountsFromInventory(s.inventory);

  return `
    ${panelHTML(
      "COMBAT HEADER",
      colors.chrome,
      dpsOutText,
      `
        <div class="progress-row">
          ${gaugeHTML("LEVEL", "LV " + s.player.lvl, s.player.lvl / 100, colors.chrome)}
          ${gaugeHTML("XP", fmtShort(s.player.xp) + " / " + fmtShort(reqXp), s.player.xp / reqXp, colors.success)}
        </div>
      `,
      PANEL_CLASS
    )}
    ${progressionBannerHTML(position, 10, "MAP", m.isBoss ? colors.enemyHp : colors.chrome)}
    ${clashBannerHTML(clashText, clashColor)}
    <div class="combat-pair">
      ${heroCardHTML(s, d, playerPct, shieldPct, manaPct, reqXp)}
      ${enemyCardHTML(s, m, pct)}
    </div>
    ${panelHTML(
      "WEAPON BATTERY · 3 SLOTS",
      colors.credits,
      "+" + fmtShort(weaponDmg) + " ATK",
      weaponRowsHTML(equippedMap),
      PANEL_CLASS
    )}
    ${panelHTML(
      "ARMOR & SUPPORT · " + equippedArmorSlotCount(equippedMap) + " SLOTS",
      colors.shield,
      "+" + fmtShort(armorDef) + " DEF · +" + fmtShort(armorVit) + " VIT",
      armorRowsHTML(equippedMap),
      PANEL_CLASS
    )}
    ${panelHTML(
      "POTION QUICK-USE",
      colors.mana,
      "AUTO-USE",
      potionPanelHTML(s, potionCounts),
      PANEL_CLASS
    )}
    ${supportModuleHTML(beastsGroup, undeadGroup, "beast", "MANAGE SQUAD", "beast")}
    <div class="combat-controls">
      ${buttonHTML("▲ ADVANCE", "primary")}
      ${buttonHTML("▼ RETREAT", "default")}
      ${buttonHTML(s.player.autoAdvance ? "AUTO ON" : "AUTO OFF", "default", s.player.autoAdvance || false)}
      <div class="combat-speed-selector">
        <span class="speed-label">COMBAT SPEED:</span>
        <button class="speed-btn ${s.player.combatSpeed === 1 ? "active" : ""}" data-speed="1">1x</button>
        <button class="speed-btn ${s.player.combatSpeed === 2 ? "active" : ""}" data-speed="2" ${s.player.lvl < 15 ? "disabled" : ""}>2x</button>
        <button class="speed-btn ${s.player.combatSpeed === 4 ? "active" : ""}" data-speed="4" ${s.player.lvl < 50 ? "disabled" : ""}>4x</button>
      </div>
    </div>
  `;
}

function heroCardHTML(
  s: GameState,
  d: ReturnType<typeof derivedStats>,
  hpPct: number,
  shieldPct: number,
  manaPct: number,
  reqXp: number
): string {
  return `
    <div class="panel hero-card">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${colors.hp};"></span>
        <h2 class="panel-title">HERO STATUS</h2>
      </div>
      <div class="panel-body">
        ${gaugeHTML("HEALTH (HP)", fmt(s.player.hp) + " / " + fmt(d.maxHp), hpPct, colors.hp)}
        ${gaugeHTML("ENERGY SHIELD", fmt(s.player.shield) + " / " + fmt(d.maxShield), shieldPct, colors.shield)}
        ${gaugeHTML("MANA RESERVES", fmt(s.player.mana) + " / " + fmt(d.maxMana), manaPct, colors.mana)}
        <div class="progress-row" style="margin-top:${spacing.x2}">
          ${gaugeHTML("XP TO NEXT", fmtShort(s.player.xp) + " / " + fmtShort(reqXp), s.player.xp / reqXp, colors.success)}
        </div>
      </div>
    </div>
  `;
}

function enemyCardHTML(s: GameState, m: GameState["monster"], pct: number): string {
  return `
    <div class="panel enemy-card">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${colors.enemyHp};"></span>
        <h2 class="panel-title">HOSTILE</h2>
        ${m.isBoss ? `<span class="panel-tag" style="color:${colors.hp};">⚠ BOSS</span>` : ""}
      </div>
      <div class="panel-body">
        <div class="enemy-header">
          <span class="enemy-name">${m.name}</span>
          <span class="enemy-meta">${m.tag} · LVL ${m.lvl}</span>
        </div>
        ${gaugeHTML("HP", fmt(m.hp) + " / " + fmt(m.maxHp), pct, colors.enemyHp)}
        <div class="stat-row">
          <span>DMG ${fmt(m.damage)}</span>
          <span>ARM ${fmt(m.armor)}</span>
          ${m.shield > 0 ? `<span>SHLD ${fmt(m.shield)}</span>` : ""}
        </div>
      </div>
    </div>
  `;
}

function weaponRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>): string {
  const weaponSlots = ["Rifle", "Blade", "Sidearm"];
  return weaponSlots
    .map((slot) => {
      const item = equippedMap[slot];
      return `
        <div class="equip-row ${item ? "equipped" : ""}">
          <span class="equip-slot-label">${slot}</span>
          ${item ? `
            <span class="equip-item-name">${item.name}</span>
            <span class="equip-item-tier tier-${item.tier}">T${item.tier}</span>
            <span class="equip-item-stats">${item.statDesc}</span>
          ` : `<span class="equip-empty">EMPTY</span>`}
        </div>
      `;
    })
    .join("");
}

function armorRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>): string {
  const armorSlots = ["Vest", "Visor", "Grips", "Node I", "Node II"];
  return armorSlots
    .map((slot) => {
      const item = equippedMap[slot];
      return `
        <div class="equip-row ${item ? "equipped" : ""}">
          <span class="equip-slot-label">${slot}</span>
          ${item ? `
            <span class="equip-item-name">${item.name}</span>
            <span class="equip-item-tier tier-${item.tier}">T${item.tier}</span>
            <span class="equip-item-stats">${item.statDesc}</span>
          ` : `<span class="equip-empty">EMPTY</span>`}
        </div>
      `;
    })
    .join("");
}

function potionPanelHTML(s: GameState, potionCounts: Record<string, number>): string {
  const potions = s.inventory.filter((i) => i.category === "Potion");
  if (potions.length === 0) {
    return `<div class="support-empty">NO POTIONS EQUIPPED.</div>`;
  }
  return `
    <div class="potion-list">
      ${potions
        .map((p) => {
          const count = potionCounts[p.name] ?? 0;
          return `
            <div class="potion-row">
              <span class="potion-name">${p.name}</span>
              <span class="potion-count">x${count}</span>
              <span class="potion-effect">${p.statDesc}</span>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function equippedArmorDef(equippedMap: Record<string, GameState["inventory"][number]>): number {
  let total = 0;
  for (const slot of Object.keys(equippedMap)) {
    total += (equippedMap[slot].def ?? 0);
  }
  return total;
}

function equippedArmorVit(equippedMap: Record<string, GameState["inventory"][number]>): number {
  let total = 0;
  for (const slot of Object.keys(equippedMap)) {
    total += (equippedMap[slot].vit ?? 0);
  }
  return total;
}

function equippedArmorSlotCount(equippedMap: Record<string, GameState["inventory"][number]>): number {
  return Object.keys(equippedMap).length;
}

function potionCountsFromInventory(
  inventory: GameState["inventory"]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of inventory) {
    if (item.category === "Potion") {
      counts[item.name] = (counts[item.name] ?? 0) + (item.count ?? 1);
    }
  }
  return counts;
}

function sectorName(stageIndex: number): string {
  return "SECTOR " + stageFn.sectorOf(stageIndex);
}

function zoneName(stageIndex: number): string {
  return "ZONE " + stageFn.zoneOf(stageIndex);
}
