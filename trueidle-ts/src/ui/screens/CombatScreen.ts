import { colors, spacing } from "../theme";
import { gaugeHTML } from "../components/Gauge";
import { combatGaugeHTML } from "../components/CombatGauge";
import { dialogHTML } from "../components/Dialog";
import { floorControlsHTML } from "../components/FloorSelector";
import { tacticalCardHTML } from "../components/SectionTacticalCards";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { clashBannerHTML } from "../components/ClashBanner";
import { progressionBannerHTML, ProgressionPosition } from "../components/ProgressionBanner";
import { supportModuleHTML, SupportGroup } from "../components/SupportModule";
import { logViewHTML } from "../components/LogView";
import { combatTelemetryCardHTML, combatTelemetryFromState } from "../components/CombatTelemetryCard";
import * as stageFn from "../../core/StageHierarchy";
import { derivedStats } from "../../core/DerivedStats";
import { fmt, fmtShort } from "../../core/format";
import * as combatMath from "../../core/CombatMath";
import * as xpCurves from "../../core/XpCurves";
import { GameCaps } from "../../core/GameCaps";
import { rankWord } from "../../core/BeastTierPreset";
import { GameState } from "../../model/GameState";
import { combatTalentCardHTML } from "./combat/CombatTalentDeck";
import { combatStageEncounterCardHTML } from "./combat/CombatStageReadouts";
import { combatStageCombatSpeedCardHTML } from "./combat/CombatStageActions";
import { battleStageCanvasHTML } from "../stage/BattleStageCanvas";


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

export interface CombatScreenOptions {
  logFilter?: string;
  logSearch?: string;
  logCopyFeedback?: string;
  jumpSection?: string;
}

export function combatScreenBody(s: GameState, logOptions: CombatScreenOptions = {}): string {
  const d = derivedStats(s);
  const m = s.monster;
  const colorsLocal = colors;
  const pct = m.maxHp > 0 ? m.hp / m.maxHp : 0;
  const playerPct = d.maxHp > 0 ? s.player.hp / d.maxHp : 0;
  const shieldPct = d.maxShield > 0 ? s.player.shield / d.maxShield : 0;
  const manaPct = d.maxMana > 0 ? s.player.mana / d.maxMana : 0;

  const totalDps = combatMath.totalDps(s, d);
  const mitigation = combatMath.mitigation(m.armor);
  const soakRank = s.necro.upgrades.find((u) => u.id === "necro_soak")?.rank ?? 0;
  const soakTotal = s.necro.army.reduce((acc, minion) => acc + minion.soak * minion.count, 0);
  const soakReduction = combatMath.minionSoakReduction(soakTotal, soakRank);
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
  const activeTalents = s.talent.activeTalents.filter((t) => t.type !== "PASSIVE_STRUGGLE");
  const slayerTask = s.slayer.currentTask;
  const killsRequired = Math.max(1, m.killsRequired);
  const packPct = s.player.killsInStage / killsRequired;
  const stageCard = `
    ${panelHTML(
      "STAGE CONTROL",
      colors.chrome,
      "STAGE " + String(s.player.stageIndex).padStart(2, "0"),
      `
        <div class="stage-card">
          <button class="btn" data-combat-nav="-1" ${s.player.stageIndex <= 1 ? "disabled" : ""}>◀ PREV</button>
          <div class="stage-card-readout">
            <div class="stage-card-stage">SECTOR ${stageFn.sectorOf(s.player.stageIndex)} · STAGE ${s.player.stageIndex}</div>
            <div class="stage-card-meta">${m.isBoss ? "BOSS" : "HOSTILE"} · ${m.name} · LVL ${m.lvl}</div>
            <div class="stage-card-meta">STAGE ${s.player.stageIndex} / ${s.player.maxStageIndex} · ${s.player.autoAdvance ? "AUTO ARMED" : "AUTO HOLD"}</div>
            ${gaugeHTML("PACK " + s.player.killsInStage + " / " + killsRequired + " HOSTILES", "", packPct, colors.chrome)}
          </div>
          <button class="btn primary" data-combat-nav="1">NEXT ▶</button>
        </div>
        <div class="stage-card-actions">
          <button class="btn" data-combat-open-map>JUMP MAP</button>
          <button class="btn ${s.player.autoAdvance ? "primary" : ""}" data-combat-auto>${s.player.autoAdvance ? "AUTO ON" : "AUTO OFF"}</button>
        </div>
      `,
      PANEL_CLASS
    )}
  `;
  const talentQuickBar = combatTalentCardHTML({
    talents: activeTalents,
    mana: s.player.mana,
    maxMana: d.maxMana,
    recovering: s.player.recoverLeft > 0,
  });
  const slayerCard = `
    ${panelHTML(
      "SLAYER CONTRACT",
      colors.hp,
      slayerTask ? "LV " + s.slayer.lvl : "NO CONTRACT",
      slayerTask
        ? `
          <div class="slayer-contract">
            <div class="slayer-contract-name">${slayerTask.targetName}</div>
            <div class="slayer-contract-meta">${slayerTask.currentKills} / ${slayerTask.requiredKills} KILLS · ${slayerTask.tier}</div>
            <div class="slayer-contract-meta">REWARD ${fmtShort(slayerTask.rewardGold)} CR · ${slayerTask.rewardPoints} SP</div>
            <button class="btn" data-combat-open-slayer>OPEN SLAYER</button>
          </div>
        `
        : `<div class="support-empty">NO ACTIVE SLAYER CONTRACT.</div><button class="btn" data-combat-open-slayer>OPEN SLAYER</button>`,
      PANEL_CLASS
    )}
  `;
  const telemetryCard = combatTelemetryCardHTML({
    telemetry: combatTelemetryFromState(s, d),
  });
  const logCard = logViewHTML({
    logs: s.logs,
    currentFilter: logOptions.logFilter,
    searchQuery: logOptions.logSearch,
    playTimeSeconds: s.lifetime.playTimeSeconds,
    copyFeedback: logOptions.logCopyFeedback,
  });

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
    <div class="combat-jump-bar" role="tablist" aria-label="Combat sections">
      ${(["stage", "loadout", "squad", "telemetry"] as const).map((key) => `
        <button class="combat-jump-pill ${(logOptions.jumpSection ?? "stage") === key ? "active" : ""}" data-combat-jump="${key}" role="tab" aria-selected="${(logOptions.jumpSection ?? "stage") === key}">
          ${{ stage: "STAGE", loadout: "LOADOUT", squad: "SQUAD", telemetry: "TELEM" }[key]}
        </button>`).join("")}
    </div>
    <span id="combat-section-stage" class="combat-anchor"></span>
    ${battleStageCanvasHTML({ heightPx: 210 })}
    ${stageCard}
    ${combatGaugeHTML({label:"HP",valueText:fmt(s.player.hp)+" / "+fmt(d.maxHp),ratio:playerPct,color:colors.hp})}
    ${dialogHTML(clashText,"")}
    ${floorControlsHTML({} as any)}
    ${tacticalCardHTML({title:"T",accent:colors.chrome,body:""})}
    ${progressionBannerHTML(position, 10, "MAP", m.isBoss ? colors.enemyHp : colors.chrome)}
    ${clashBannerHTML(clashText, clashColor)}
    <div class="combat-pair">
      ${heroCardHTML(s, d, playerPct, shieldPct, manaPct, reqXp)}
      ${combatStageEncounterCardHTML(s, mitigation, soakReduction)}
    </div>
    ${s.activeBuffs.length > 0 ? `<div class="active-buff-strip">${s.activeBuffs.map(b => `<span class="active-buff-chip" title="${b.type}">${b.name} <b>${fmtShort(b.value)}</b> · ${Math.max(0, b.durationRemaining).toFixed(0)}s</span>`).join("")}</div>` : ""}
    ${talentQuickBar}
    ${combatStageCombatSpeedCardHTML(s.player.lvl, s.player.combatSpeed)}
    <span id="combat-section-loadout" class="combat-anchor"></span>
    ${panelHTML(
      "WEAPON BATTERY · 3 SLOTS",
      colors.credits,
      "+" + fmtShort(weaponDmg) + " ATK",
      weaponRowsHTML(equippedMap, s.player.activeWeaponSlot),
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
    <span id="combat-section-squad" class="combat-anchor"></span>
    ${supportModuleHTML({ firstGroup: beastsGroup, secondGroup: undeadGroup, key: "beast", manageLabel: "MANAGE SQUAD", manageKey: "beast" })}
    ${slayerCard}
    <span id="combat-section-telemetry" class="combat-anchor"></span>
    ${telemetryCard}
    ${logCard}
    <div class="combat-controls">
      <button class="btn primary" data-combat-nav="1" ${s.player.stageIndex >= s.player.maxStageIndex ? "disabled" : ""}>▲ ADVANCE</button>
      <button class="btn" data-combat-nav="-1" ${s.player.stageIndex <= 1 ? "disabled" : ""}>▼ RETREAT</button>
      <button class="btn ${s.player.autoAdvance ? "primary" : ""}" data-combat-auto>${s.player.autoAdvance ? "AUTO ON" : "AUTO OFF"}</button>
    </div>
  `;
}

export function heroCardHTML(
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

export function enemyCardHTML(s: GameState, m: GameState["monster"], pct: number): string {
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

export function weaponRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>, activeWeaponSlot: string): string {
  const weaponSlots = ["Rifle", "Blade", "Sidearm"];
  return weaponSlots
    .map((slot) => {
      const item = equippedMap[slot];
      const active = item && activeWeaponSlot.toLowerCase() === slot.toLowerCase();
      return `
        <div class="equip-row ${item ? "equipped" : ""} ${active ? "active" : ""}" data-combat-weapon="${slot}" role="button" tabindex="0">
          <span class="equip-slot-label">${slot}${active ? " ◀ ACTIVE" : ""}</span>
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

export function armorRowsHTML(equippedMap: Record<string, GameState["inventory"][number]>): string {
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

export function potionPanelHTML(s: GameState, potionCounts: Record<string, number>): string {
  const potions = s.inventory.filter((i) => i.category === "Potion");
  const ps = s.potionSettings;
  const hpName = ps.selectedHpPotion;
  const mpName = ps.selectedMpPotion;
  const hpCount = potionCounts[hpName] ?? 0;
  const mpCount = potionCounts[mpName] ?? 0;
  const quickControls = `
    <div class="potion-quick">
      <button class="btn" data-combat-potion-use="hp">USE HP · ${hpName} (x${hpCount})</button>
      <button class="btn" data-combat-potion-use="mp">USE MP · ${mpName} (x${mpCount})</button>
    </div>
    <div class="potion-thresholds">
      <span class="potion-threshold-label">HP AUTO @ ${ps.hpAutoThresholdPct}%</span>
      ${[0, 25, 50, 75].map((v) => `<button class="btn tiny ${ps.hpAutoThresholdPct === v ? "primary" : ""}" data-combat-threshold="hp:${v}">${v === 0 ? "OFF" : v + "%"}</button>`).join("")}
      <span class="potion-threshold-label">MP AUTO @ ${ps.mpAutoThresholdPct}%</span>
      ${[0, 25, 50, 75].map((v) => `<button class="btn tiny ${ps.mpAutoThresholdPct === v ? "primary" : ""}" data-combat-threshold="mp:${v}">${v === 0 ? "OFF" : v + "%"}</button>`).join("")}
    </div>
  `;
  if (potions.length === 0) {
    return `${quickControls}<div class="support-empty">NO POTIONS EQUIPPED.</div>`;
  }
  return `
    ${quickControls}
    <div class="potion-list">
      ${potions
        .map((p) => {
          const count = potionCounts[p.name] ?? 0;
          return `
            <div class="potion-row">
              <span class="potion-name">${p.name}</span>
              <span class="potion-count">x${count}</span>
              <span class="potion-effect">${p.statDesc}</span>
              <span class="potion-actions">
                <button class="btn tiny ${hpName === p.name ? "primary" : ""}" data-combat-potion-select="hp" data-potion-name="${p.name}">HP</button>
                <button class="btn tiny ${mpName === p.name ? "primary" : ""}" data-combat-potion-select="mp" data-potion-name="${p.name}">MP</button>
              </span>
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

export function potionCountsFromInventory(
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

export function sectorName(stageIndex: number): string {
  return "SECTOR " + stageFn.sectorOf(stageIndex);
}

export function zoneName(stageIndex: number): string {
  return "ZONE " + stageFn.zoneOf(stageIndex);
}

/** Floor selector overlay opened by the combat stage card's JUMP MAP button. */
export function combatMapOverlayHTML(s: GameState): string {
  const maxFloor = Math.max(1, stageFn.floorOf(Math.max(1, s.player.maxStageIndex)));
  const currentFloor = s.player.currentFloor;
  const floors = [];
  for (let floor = 1; floor <= maxFloor; floor++) {
    const start = stageFn.floorStart(floor);
    floors.push(`
      <button class="combat-map-floor ${floor === currentFloor ? "active" : ""}" data-combat-jump-to="${start}">
        <span class="combat-map-floor-num">FLOOR ${String(floor).padStart(2, "0")}</span>
        <span class="combat-map-floor-name">${stageFn.floorName(floor)}</span>
      </button>
    `);
  }
  return `
    <div class="combat-map-overlay" role="dialog" aria-label="Floor map">
      <div class="combat-map-panel">
        <div class="combat-map-head">
          <span class="combat-map-title">FLOOR MAP</span>
          <span class="combat-map-meta">UNLOCKED THROUGH FLOOR ${String(maxFloor).padStart(2, "0")}</span>
          <button class="btn" data-combat-close-map>CLOSE</button>
        </div>
        <div class="combat-map-grid">${floors.join("")}</div>
      </div>
    </div>
  `;
}
