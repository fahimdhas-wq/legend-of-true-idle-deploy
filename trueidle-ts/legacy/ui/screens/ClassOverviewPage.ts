// ClassOverviewPage.ts — TS port of Kotlin ui/screens/ClassOverviewPage.kt.
// Command-hub discipline matrix: metric tiles + seven class cards with XP meters.

import { colors } from "../theme";
import { GameState } from "../../model/GameState";
import { fmtShort } from "../../core/format";
import {
  GATHERING_CLASS_MAX_LEVEL,
  classXp,
  farmingClassXp,
  miningClassXp,
  player as playerXp,
} from "../../core/XpCurves";
import { GameCaps } from "../../core/GameCaps";
import { beastDps, armyDps } from "../../core/CombatMath";
import { derivedStats } from "../../core/DerivedStats";
import { ALL_NODE_IDS } from "../../core/TrainingCaps";
import { escapeHtml } from "../components/render_utils";

export type ClassOverviewSection = "OVERVIEW" | "HARVEST" | "FORGERY" | "ALCHEMY" | "GENESIS" | "SLAYER" | "TALENTS";

/** Kotlin sectionSound: map section -> sound effect id. */
export function sectionSound(section: ClassOverviewSection): string {
  switch (section) {
    case "OVERVIEW": return "NAV_CLASS";
    case "HARVEST": return "HARVEST_PLUCK";
    case "FORGERY": return "FORGE_HAMMER";
    case "ALCHEMY": return "ALCHEMY_BREW";
    case "GENESIS": return "BEAST_FUSE";
    case "SLAYER": return "SLAYER_REROLL";
    case "TALENTS": return "TALENT_UPGRADE";
  }
}

function xpBarHTML(label: string, level: number, xp: number, required: number, accent: string, maxed = false, showRemaining = false): string {
  const pct = maxed ? 100 : Math.max(0, Math.min(100, Math.round((xp / Math.max(1, required)) * 100)));
  const remain = Math.max(0, required - xp);
  return `
    <div class="ov-xp" style="display:flex;flex-direction:column;gap:2px;">
      <div style="display:flex;justify-content:space-between;gap:6px;font-size:10px;">
        <span style="color:${colors.textSecondary};">${escapeHtml(label)} · LV ${level}${maxed ? " MAX" : ""}</span>
        <span style="color:${accent};">${maxed ? "MAX" : `${fmtShort(xp)} / ${fmtShort(required)}${showRemaining ? ` · ${fmtShort(remain)} TO GO` : ""}`}</span>
      </div>
      <div style="height:5px;background:${colors.base};border:1px solid ${colors.border};">
        <div style="height:100%;width:${pct}%;background:${accent};"></div>
      </div>
    </div>
  `;
}

function metricTileHTML(label: string, value: string, accent: string): string {
  return `
    <div class="ov-metric" style="flex:1 1 0;min-width:0;padding:6px 8px;background:${colors.raised};border:1px solid ${accent}73;">
      <div style="font-size:9px;letter-spacing:0.6px;color:${colors.textSecondary};">${escapeHtml(label)}</div>
      <div style="font-size:14px;font-weight:800;color:${accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(value)}</div>
    </div>
  `;
}

function classCardHTML(input: {
  title: string;
  accent: string;
  summary: string;
  status: string;
  actionLabel?: string | null;
  section?: ClassOverviewSection;
  body: string;
}): string {
  const openBtn = input.actionLabel && input.section
    ? `<button type="button" class="ov-open-btn" data-class-nav="${input.section}"
        style="width:100%;min-height:40px;margin-top:6px;padding:0 10px;background:transparent;color:${input.accent};border:1px solid ${input.accent};font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.5px;cursor:pointer;">OPEN ${escapeHtml(input.actionLabel)}</button>`
    : "";
  return `
    <div class="ov-class-card" style="padding:8px;background:${colors.card};border:1px solid ${input.accent}8c;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span style="font-size:12px;font-weight:700;color:${colors.textPrimary};">${escapeHtml(input.title)}</span>
        <span style="display:inline-flex;align-items:center;gap:4px;padding:2px 6px;background:${colors.raised};border:1px solid ${input.accent};font-size:9px;letter-spacing:0.4px;color:${input.accent};white-space:nowrap;">
          <span style="width:5px;height:5px;background:${input.accent};"></span>${escapeHtml(input.status)}
        </span>
      </div>
      <div style="font-size:10px;color:${colors.textSecondary};margin-top:4px;">${escapeHtml(input.summary)}</div>
      <div style="display:flex;flex-direction:column;gap:4px;margin-top:6px;">${input.body}</div>
      ${openBtn}
    </div>
  `;
}

/** Kotlin ClassOverviewPage(state, onNavigate) as an HTML string. */
export function classOverviewPageHTML(state: GameState, _onNavigate?: (section: ClassOverviewSection) => void): string {
  const derived = derivedStats(state);
  const s = state as any;
  const totalLevel =
    s.player.lvl + s.harvest.farmingLvl + s.harvest.miningLvl + s.armory.smithingLvl + s.armory.herbloreLvl +
    s.beasts.lvl + s.necro.lvl + s.training.lvl + s.slayer.lvl;
  const active = [
    s.harvest.plots.length > 0 || s.harvest.veins.length > 0,
    s.armory.smithingLvl > 1,
    s.armory.herbloreLvl > 1,
    s.beasts.beasts.length > 0 || s.necro.army.length > 0,
    s.slayer.tasks.length > 0,
    s.talent.activeTalents.length > 0,
  ].filter(Boolean).length;
  const bDps = beastDps(s.beasts);
  const aDps = armyDps(s.necro);
  const potions = s.inventory.filter((i: any) => i.category === "Potion").reduce((sum: number, i: any) => sum + i.count, 0);
  const trainingLevels = s.training.nodes.reduce((sum: number, n: any) => sum + (n.totalLevel ?? n.level ?? 0), 0);
  const plotsNotReady = s.harvest.plots.filter((p: any) => !p.isReady).length;
  const veinsNotReady = s.harvest.veins.filter((v: any) => !v.isReady).length;
  const currentFloor = s.player.currentFloor ?? ((s.player.stageIndex ?? 0) + 1);
  const currentSector = s.player.currentSector ?? 1;

  const maxedNodes = s.training.nodes.filter((n: any) => n.maxed || n.level >= (n.maxLevel ?? Number.MAX_SAFE_INTEGER)).length;
  const totalTrainingNodes = ALL_NODE_IDS.length;
  const survivalUnlocked = maxedNodes >= totalTrainingNodes;
  const activeRanks = s.talent.activeTalents.reduce((sum: number, t: any) => sum + t.rank, 0);

  return `
    <div class="class-overview-page" style="display:flex;flex-direction:column;gap:8px;">
      <div style="padding:8px 10px;background:${colors.raised};border:1px solid ${colors.chrome}66;border-left:3px solid ${colors.chrome};">
        <div style="font-size:9px;letter-spacing:0.7px;color:${colors.chrome};">CLASS // COMMAND HUB</div>
        <div style="font-size:16px;font-weight:900;letter-spacing:1px;color:${colors.textPrimary};">DISCIPLINE MATRIX</div>
        <div style="font-size:10px;color:${colors.textSecondary};">${active}/6 DISCIPLINES ACTIVE · TOTAL LEVEL ${totalLevel} · ${trainingLevels} TRAINING LEVELS</div>
        <div style="font-size:10px;color:${colors.credits};">FLOOR ${String(currentFloor).padStart(2, "0")} · SECTOR ${String(currentSector).padStart(2, "0")}</div>
      </div>

      <div style="display:flex;gap:6px;">
        ${metricTileHTML("DISCIPLINES", `${active}/6 ACTIVE`, colors.chrome)}
        ${metricTileHTML("TOTAL LEVEL", String(totalLevel), colors.credits)}
      </div>

      ${classCardHTML({
        title: "01 · COMBAT", accent: colors.chrome, status: "COMBAT PROTOCOL", actionLabel: null,
        summary: `FLOOR ${currentFloor} · SECTOR ${currentSector} · ${s.lifetime.totalKills} ELIMINATIONS`,
        body: xpBarHTML("COMBAT LEVEL", s.player.lvl, s.player.xp, playerXp(s.player.lvl), colors.success, false, true),
      })}

      ${classCardHTML({
        title: "02 · HARVEST", accent: colors.success, status: "GATHERING", actionLabel: "OPEN", section: "HARVEST",
        summary: `${plotsNotReady} PLOTS · ${veinsNotReady} VEINS ACTIVE`,
        body:
          xpBarHTML("FARMING", s.harvest.farmingLvl, s.harvest.farmingXp, farmingClassXp(s.harvest.farmingLvl), colors.success, s.harvest.farmingLvl >= GATHERING_CLASS_MAX_LEVEL) +
          xpBarHTML("MINING", s.harvest.miningLvl, s.harvest.miningXp, miningClassXp(s.harvest.miningLvl), colors.success, s.harvest.miningLvl >= GATHERING_CLASS_MAX_LEVEL),
      })}

      ${classCardHTML({
        title: "03 · FORGERY", accent: colors.credits, status: "FABRICATION", actionLabel: "OPEN", section: "FORGERY",
        summary: "8 EQUIPMENT GROUPS · 109 TIERS",
        body: xpBarHTML("SMITHING FORGE", s.armory.smithingLvl, s.armory.smithingXp, classXp(s.armory.smithingLvl), colors.success),
      })}

      ${classCardHTML({
        title: "04 · ALCHEMY", accent: colors.success, status: "BOTANICAL SYNTHESIS", actionLabel: "OPEN", section: "ALCHEMY",
        summary: `20 POTION TYPES · ${fmtShort(potions)} IN STOCK`,
        body: xpBarHTML("HERBLORE SYNTHESIS", s.armory.herbloreLvl, s.armory.herbloreXp, classXp(s.armory.herbloreLvl), colors.success),
      })}

      ${classCardHTML({
        title: "05 · GENESIS", accent: "#A78BFA", status: "COMPANIONS", actionLabel: "OPEN", section: "GENESIS",
        summary: `${s.beasts.beasts.length}/${GameCaps.BEAST} BEASTS · ${fmtShort(s.necro.boneEssence)} BONE ESSENCE · ${fmtShort(bDps + aDps)} TOTAL DPS`,
        body:
          xpBarHTML("BEAST TAMING", s.beasts.lvl, s.beasts.xp, classXp(s.beasts.lvl), colors.success) +
          xpBarHTML("REANIMATION CORPS", s.necro.lvl, s.necro.xp, classXp(s.necro.lvl), colors.success),
      })}

      ${classCardHTML({
        title: "06 · SLAYER", accent: colors.hp, status: "SLAYER CONTRACT", actionLabel: "OPEN", section: "SLAYER",
        summary: `TARGET: ${String(s.slayer.currentTask?.targetName ?? "ANY HOSTILE").toUpperCase()} (${s.slayer.currentTask?.currentKills ?? 0}/${s.slayer.currentTask?.requiredKills ?? 0}) · ${fmtShort(s.slayer.slayerPoints)} PTS`,
        body: xpBarHTML("SLAYER MASTERY", s.slayer.lvl, s.slayer.xp, classXp(s.slayer.lvl), colors.success),
      })}

      ${classCardHTML({
        title: "07 · TALENTS & PASSIVES", accent: colors.credits, status: survivalUnlocked ? "PASSIVES ONLINE" : "PASSIVES LOCKED",
        actionLabel: "OPEN", section: "TALENTS",
        summary: `${s.talent.talentPoints} TP AVAILABLE · ${fmtShort(s.talent.struggleDamageTaken)} DMG ENDURED`,
        body: survivalUnlocked
          ? `<div style="font-size:10px;color:${colors.credits};">SURVIVAL BONUSES: +${fmtShort(derived.struggleHpBonus)} HP · +${fmtShort(derived.struggleDefBonus)} DEF · +${fmtShort(derived.struggleAtkBonus)} ATK</div>`
          : `<div style="font-size:10px;color:${colors.warn};">SURVIVAL PASSIVES LOCKED · MAX ALL TRAINING STATS (${maxedNodes}/${totalTrainingNodes})</div>` +
            `<div style="font-size:10px;color:${colors.textSecondary};">ACTIVE TALENT RANKS: ${activeRanks}</div>`,
      })}
    </div>
  `;
}
