// DevPanelOverviewTabs.ts — STATE and CURRENCY boards.
// Port of Kotlin `DevPanelOverviewTabs.kt`.

import type { GameState } from "../../../model/GameState";
import { short as fmtShort } from "../../../core/BigNumberFormatter";
import { derivedStats } from "../../../core/DerivedStats";
import { floorOf } from "../../../core/StageHierarchy";
import {
  DEV_CURRENCIES,
  devAccents,
  devActionGridHTML,
  devActionButtonHTML,
  devCurrencyRowHTML,
  devReadoutHTML,
  devSectionTitleHTML,
} from "./DevPanelChrome";

export function devOverviewTabHTML(state: GameState): string {
  const d = derivedStats(state);
  const equippedCount = state.inventory.filter(item => item.isEquipped).length;
  const totalMinions = state.necro.army.reduce((sum, unit) => sum + unit.count, 0);
  const onlineTalents = state.talent.activeTalents.filter(talent => talent.rank > 0).length;
  const unlockedAchievements = state.achievements.filter(achievement => achievement.isUnlocked).length;
  const claimedAchievements = state.achievements.filter(achievement => achievement.isClaimed).length;
  const maxFloor = floorOf(state.player.maxStageIndex);

  let cheats = "";
  if (state.dev.invulnerable) cheats += "GOD ";
  if (state.dev.oneShot) cheats += "1SHOT ";
  if (state.dev.infiniteMana) cheats += "MANA ";
  if (state.dev.unlockedAll) cheats += "UNLOCKED";
  if (cheats === "") cheats = "NONE";
  else cheats = cheats.trimEnd();

  const quickActions = `
    <div class="dev-three-col">
      ${devActionButtonHTML({
        label: "FULL HEAL", action: "full-heal", accent: devAccents.green,
        tag: "dev_full_heal_quick",
      })}
      ${devActionButtonHTML({
        label: "RESET CDS", action: "reset-cooldowns", accent: devAccents.teal,
        tag: "dev_reset_cds_quick",
      })}
      ${devActionButtonHTML({
        label: "KILL ENEMY", action: "instant-kill", accent: devAccents.red,
        tag: "dev_instakill_quick",
      })}
    </div>`;

  return `
    ${devSectionTitleHTML("LIVE STATE INSPECTOR")}
    ${devReadoutHTML("PLAYER", `LV ${state.player.lvl} · ${fmtShort(state.player.gold)} CR · ${fmtShort(state.player.diamonds)} DIA`)}
    ${devReadoutHTML("VITALS", `HP ${fmtShort(state.player.hp)}/${fmtShort(d.maxHp)} · MP ${fmtShort(state.player.mana)}/${fmtShort(d.maxMana)}`)}
    ${devReadoutHTML("SECTOR", `FL ${state.player.currentFloor} / MAX ${maxFloor}`)}
    ${devReadoutHTML("GEAR SCORE", `${d.gearScore} · ${equippedCount} EQUIPPED`)}
    ${devReadoutHTML("HERO DPS", fmtShort(d.physicalDamage))}
    ${devReadoutHTML("BEASTS", `${state.beasts.beasts.length} BEASTS (LV ${state.beasts.lvl})`)}
    ${devReadoutHTML("UNDEAD ARMY", `${totalMinions} TOTAL MINIONS`)}
    ${devReadoutHTML("KILLS", `${fmtShort(state.lifetime.totalKills)} · DEFEATS ${state.lifetime.defeats}`)}
    ${devReadoutHTML("SLAYER", `${state.slayer.lvl} LV · ${state.slayer.slayerPoints} PTS`)}
    ${devReadoutHTML("TALENTS", `${onlineTalents} ONLINE · ${state.talent.talentPoints} TP`)}
    ${devReadoutHTML("POTION BUFFS", `${state.activeBuffs.length} ACTIVE`)}
    ${devReadoutHTML("INVENTORY", `${state.inventory.length} ITEMS · ${state.logs.length} LOGS`)}
    ${devReadoutHTML("SPEED", `${state.dev.gameSpeed}X`)}
    ${devReadoutHTML("CLASSES", `FRM ${state.harvest.farmingLvl} · MIN ${state.harvest.miningLvl} · SMI ${state.armory.smithingLvl} · HRB ${state.armory.herbloreLvl} · SLA ${state.slayer.lvl}`)}
    ${devReadoutHTML("ACHIEVEMENTS", `${unlockedAchievements} UNLOCKED · ${claimedAchievements} CLAIMED`)}
    ${devReadoutHTML("CHEATS", cheats)}

    ${devSectionTitleHTML("QUICK ACTIONS")}
    ${quickActions}

    ${devSectionTitleHTML("SCENARIO PRESETS")}
    ${devActionGridHTML([
      { label: "NEAR-DEATH (1 HP · 0 MANA)", action: "run-scenario", params: { "dev-scenario": "NEAR_DEATH" } },
      { label: "ZERO CURRENCIES", action: "run-scenario", params: { "dev-scenario": "ZERO_CURRENCIES" } },
      { label: "FLOOD INVENTORY (52 GEAR)", action: "run-scenario", params: { "dev-scenario": "FLOOD_INVENTORY" } },
      { label: "EMPTY BEASTS & ARMY", action: "run-scenario", params: { "dev-scenario": "EMPTY_ROSTERS" } },
      { label: "ENDGAME PEAK (ALL MAXED)", action: "run-scenario", params: { "dev-scenario": "ENDGAME_PEAK" } },
      { label: "JUMP TO MAX FLOOR", action: "run-scenario", params: { "dev-scenario": "MAX_FLOOR" } },
      { label: "SPAWN FRESH MONSTER", action: "spawn-fresh-monster" },
      { label: "FIGHT PROMOTION BOSS", action: "fight-promotion-boss" },
    ], { accent: devAccents.red })}
  `;
}

export function devResourcesTabHTML(state: GameState): string {
  const values: Record<string, number> = {
    GOLD: state.player.gold,
    DIAMONDS: state.player.diamonds,
    FAITH: state.essence.faith,
    BONES: state.necro.boneEssence,
    SLAYER: state.slayer.slayerPoints,
    TALENT: state.talent.talentPoints,
  };
  const rows = DEV_CURRENCIES
    .map(kind => devCurrencyRowHTML(kind, values[kind] ?? 0))
    .join("");

  return `
    ${devSectionTitleHTML("CURRENCY BALANCES")}
    <div class="dev-currency-list">${rows}</div>

    ${devSectionTitleHTML("STOCKPILES")}
    ${devActionGridHTML([
      { label: "MAX ALL CURRENCIES", action: "max-all-currencies" },
      { label: "MATERIALS (+10K EACH)", action: "grant-resource-stockpile" },
      { label: "POTIONS (99 OF EVERY TYPE)", action: "grant-potion-stockpile" },
    ], { accent: devAccents.gold })}
  `;
}
