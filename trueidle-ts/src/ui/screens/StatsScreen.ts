import { colors } from "../theme";
import { calendarCardHTML } from "../components/SectionCalendarCards";
import { panelHTML, PANEL_CLASS } from "../components/Panel";

import { segmentedTabsHTML, bindSegmentedTabs } from "../components/SegmentedTabs";
import { fmtShort } from "../../core/format";
import { GameState } from "../../model/GameState";
import { derivedStats } from "../../core/DerivedStats";
import * as combatMath from "../../core/CombatMath";

export function statsScreenBody(state: GameState): string {
  const d = derivedStats(state);
  const trueDps = combatMath.totalDps(state, d);
  const gearScore = d.gearScore;

  const identityPanel = panelHTML(
    "ANALYSIS // HERO TELEMETRY",
    colors.chrome,
    gearScore + " GS",
    `
      <div class="stats-identity">
        <span class="stats-player-tag">${state.meta.playerName.toUpperCase()}</span>
        <span class="stats-identity-line">LV ${state.player.lvl} · ${fmtShort(trueDps)} TRUE DPS</span>
      </div>
    `,
    PANEL_CLASS
  );

  const subTabs = segmentedTabsHTML(
    [
      { id: "stat", label: "STAT" },
      { id: "armoury", label: "ARMOURY" },
    ],
    "stat",
    colors.chrome
  );

  const statSection = statsStatSection(state, d, trueDps);
  const armourySection = statsArmourySection(state, d);

  return `
    <div class="stats-shell">
      ${identityPanel}
      ${subTabs}
      <div class="stats-sections">
        <div class="stats-section" data-stat-tab="stat">
          ${statSection}
        </div>
        <div class="stats-section" data-stat-tab="armoury">
          ${armourySection}
        </div>
      </div>
    </div>
  ${calendarCardHTML({days:[{day:1,claimed:true,rewardLabel:"10",current:false}] as any,accent:colors.chrome})}
  `;
}

export function statsStatSection(state: GameState, d: ReturnType<typeof derivedStats>, trueDps: number): string {
  const rows = [
    { label: "HERO DPS", value: fmtShort(d.physicalDamage), color: colors.hp },
    { label: "TOTAL DPS", value: fmtShort(trueDps), color: colors.chrome },
    { label: "BEAST DPS", value: fmtShort(combatMath.beastDpsTaming(state.beasts)), color: colors.success },
    { label: "LEGION DPS", value: fmtShort(combatMath.armyDps(state.necro)), color: colors.mana },
    { label: "COMBAT POWER", value: fmtShort(combatMath.playerPower(d, trueDps)), color: colors.credits },
    { label: "CRIT CHANCE", value: fmtShort(d.critChance * 100) + "%", color: colors.rank },
    { label: "CRIT DAMAGE", value: fmtShort(d.critDamage) + "x", color: colors.rank },
    { label: "DROP CHANCE", value: fmtShort(d.lootChance * 100) + "%", color: colors.rank },
    { label: "GEAR SCORE", value: String(d.gearScore), color: colors.credits },
    { label: "TALENT POINTS", value: String(state.talent.talentPoints), color: colors.diamonds },
  ];

  const statCards = rows.map((r) => `
    <div class="stat-card" style="border-color:${r.color};">
      <div class="stat-label">${r.label}</div>
      <div class="stat-value" style="color:${r.color};">${r.value}</div>
    </div>
  `).join("");

  return panelHTML(
    "STAT // PLAYER STAT OVERVIEW",
    colors.chrome,
    "",
    `<div class="stats-grid">${statCards}</div>`,
    PANEL_CLASS
  );
}

export function statsArmourySection(state: GameState, d: ReturnType<typeof derivedStats>): string {
  const rows = [
    { label: "WEAPON DMG", value: fmtShort(d.weaponDmg), color: colors.credits },
    { label: "ARMOR DEF", value: fmtShort(d.armorDef), color: colors.shield },
    { label: "MAX HP", value: fmtShort(d.maxHp), color: colors.hp },
    { label: "MAX SHIELD", value: fmtShort(d.maxShield), color: colors.shield },
    { label: "MAX MANA", value: fmtShort(d.maxMana), color: colors.mana },
    { label: "HP REGEN", value: fmtShort(d.healthRegen) + "/s", color: colors.success },
    { label: "MANA REGEN", value: fmtShort(d.manaRegen) + "/s", color: colors.mana },
    { label: "LIFESTEAL", value: fmtShort(d.lifesteal * 100) + "%", color: colors.faith },
  ];

  const armouryCards = rows.map((r) => `
    <div class="stat-card" style="border-color:${r.color};">
      <div class="stat-label">${r.label}</div>
      <div class="stat-value" style="color:${r.color};">${r.value}</div>
    </div>
  `).join("");

  return panelHTML(
    "ARMOURY // LOADOUT BREAKDOWN",
    colors.shield,
    "",
    `<div class="stats-grid">${armouryCards}</div>`,
    PANEL_CLASS
  );
}

export function bindStatsTabs(container: HTMLElement | null): void {
  bindSegmentedTabs(container, (id: string) => {
    const section = container?.querySelector<HTMLElement>(".stats-sections");
    if (!section) return;
    section.querySelectorAll<HTMLElement>(".stats-section").forEach((el) => {
      el.style.display = el.dataset.statTab === id ? "" : "none";
    });
  });
}
