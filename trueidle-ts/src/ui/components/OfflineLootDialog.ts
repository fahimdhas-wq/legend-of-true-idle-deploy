// OfflineLootDialog.ts — HTML-string port of Kotlin
// ui/components/OfflineLootDialog.kt (the seven telemetry panels, header, and
// pinned claim footer).
//
// Deliberate differences:
//  * The Kotlin 480ms count-up is a render-time input (`revealProgress`). The host
//    can re-render with intermediate values for the same count-up; default is 1.
//  * The Kotlin `holographicReveal` / scanline / fx-burst overlays are CSS
//    approximations via `.offline-loot-wrap` and the stagger opacity.
//  * The dialog is never dismissible outside the explicit claim, exactly as in
//    Kotlin. No backdrop/close hook is emitted.

import { colors } from "../theme";
import { short } from "../../core/BigNumberFormatter";
import { colorHex, forOrdinal } from "../../core/TierConfig";
import { GameCaps } from "../../core/GameCaps";
import { player as playerXpCurve } from "../../core/XpCurves";
import type { GameState, OfflineLoot } from "../../model/GameState";
import { dataAttrs, escapeHtml, formatDuration, formatFixed, formatPercent, themeVars } from "./render_utils";
import { scifiBadgeHTML, type SciFiIconType } from "./SciFiIcons";
import { scifiButtonHTML } from "./SciFiControls";
import { sciFiPanelHTML } from "./SciFiPanel";
import { scifiGaugeHTML } from "./SciFiGauge";
import { xpProgressBarHTML } from "./XpProgressBar";
import "./components.css";

const BOSS_TROPHY_NAME = "Boss Trophy"; // Kotlin ItemCatalog.BOSS_TROPHY; not exported by the TS catalog.
const OFFLINE_CAP_HOURS = GameCaps.OFFLINE_CAP_HOURS;

export const OFFLINE_LOOT_WRAP_CLASS = "offline-loot-wrap sui-root";
export const OFFLINE_LOOT_CLASS = "offline-loot";
export const OFFLINE_LOOT_SCROLL_CLASS = "offline-loot-scroll";
export const OFFLINE_LOOT_ROW_CLASS = "offline-loot-row";
export const OFFLINE_LOOT_TILE_CLASS = "offline-loot-tile";

export interface LevelProjection {
  level: number;
  xp: number;
  levels: number;
}

/**
 * Mirrors the claim: banked XP rolls through the same player curve the engine
 * uses (Kotlin `projectLevel`).
 */
export function projectLevel(level: number, xp: number, gain: number): LevelProjection {
  let lvl = Math.max(1, Math.min(GameCaps.MAX_LEVEL, Math.trunc(level)));
  let bank = lvl >= GameCaps.MAX_LEVEL ? 0 : xp + gain;
  let levels = 0;
  while (lvl < GameCaps.MAX_LEVEL && bank >= playerXpCurve(lvl)) {
    bank -= playerXpCurve(lvl);
    lvl++;
    levels++;
  }
  if (lvl >= GameCaps.MAX_LEVEL) bank = 0;
  return { level: lvl, xp: bank, levels };
}

export interface OfflineLootDialogProps {
  loot: OfflineLoot;
  state: GameState;
  /** 0..1 reveal progress for the Kotlin 480ms count-up; defaults to 1. */
  revealProgress?: number;
  /** Forces full values (Kotlin `LocalReducedMotion`). */
  reducedMotion?: boolean;
  className?: string;
  testId?: string;
}

function reportRow(label: string, value: string, color: string): string {
  return `
    <div class="${OFFLINE_LOOT_ROW_CLASS}" style="--row-color:${escapeHtml(color)}">
      <span class="offline-loot-row-label">${escapeHtml(label)}</span>
      <span class="offline-loot-row-value">${escapeHtml(value)}</span>
    </div>`;
}

interface ReportTileDef {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon?: SciFiIconType;
}

function reportTile(tile: ReportTileDef): string {
  const valueHtml = tile.icon
    ? scifiBadgeHTML({ type: tile.icon, label: tile.value, textColor: tile.color, iconSize: 12 })
    : `<span class="offline-loot-tile-value">${escapeHtml(tile.value)}</span>`;
  return `
    <div class="${OFFLINE_LOOT_TILE_CLASS}" style="--tile-color:${escapeHtml(tile.color)}">
      <span class="offline-loot-tile-label">${escapeHtml(tile.label)}</span>
      ${valueHtml}
      <span class="offline-loot-tile-sub">${escapeHtml(tile.sub)}</span>
    </div>`;
}

/** Kotlin telemetryStagger: apply per-index alpha/translation to the reveal. */
function staggerStyle(reveal: number, index: number, reducedMotion: boolean): string {
  if (reducedMotion) return "";
  const start = Math.min(index * 0.07, 0.42);
  const local = Math.max(0, Math.min(1, (reveal - start) / Math.max(1 - start, 0.25)));
  return `opacity:${local.toFixed(3)};transform:translateY(${((1 - local) * 14).toFixed(2)}px)`;
}

function staggerPanel(index: number, reveal: number, reducedMotion: boolean, panelHTML: string): string {
  const style = staggerStyle(reveal, index, reducedMotion);
  return `<div class="offline-loot-stagger"${style ? ` style="${style}"` : ""}>${panelHTML}</div>`;
}

export function offlineLootDialogHTML(props: OfflineLootDialogProps): string {
  const { loot, state } = props;
  const reducedMotion = props.reducedMotion === true;
  const raw = props.revealProgress;
  const rawReveal = typeof raw === "number" && Number.isFinite(raw) ? raw : 1;
  const reveal = reducedMotion ? 1 : Math.max(0, Math.min(1, rawReveal));
  const p = reveal;

  const projection = projectLevel(state.player.lvl, state.player.xp, loot.xpEarned);
  const realAwaySeconds = loot.rawAwaySeconds > 0 ? loot.rawAwaySeconds : loot.timeAwaySeconds;
  const effectiveSeconds =
    loot.effectiveSeconds > 0 ? loot.effectiveSeconds : Math.trunc(loot.timeAwaySeconds * loot.efficiency);
  const netFloors = loot.finalFloor - loot.startFloor;
  const sectorColor = netFloors > 0 ? colors.success : netFloors < 0 ? colors.warn : colors.chrome;
  const sectorStatus =
    netFloors > 0 ? `+${netFloors} ADVANCED` : netFloors < 0 ? `${-netFloors} RETREATED` : "DEFENDED";
  const talentPoints = projection.levels + loot.talentPointsGained;
  const faithNet = loot.faithEarned - loot.faithDrained;
  const slayerTask = state.slayer.currentTask;

  const shownKills = Math.round(loot.kills * p);
  const shownGold = Math.round(loot.goldEarned * p);
  const shownXp = Math.round(loot.xpEarned * p);
  const shownBones = Math.round(loot.bonesEarned * p);
  const shownFaithNet = Math.round(faithNet * p);
  const shownTalentPoints = Math.round(talentPoints * p);
  const shownCoverage = Math.round(loot.aegisCoveragePct * p);
  const shownAfterXp =
    projection.levels > 0
      ? Math.round(projection.xp * p)
      : state.player.xp + Math.round(Math.max(0, projection.xp - state.player.xp) * p);

  const panelAccent = loot.capApplied ? colors.warn : colors.chrome;

  // 1. TIME ACCOUNTING
  const latePenalty =
    loot.capApplied && realAwaySeconds > loot.timeAwaySeconds
      ? `<div class="offline-loot-note" style="color:${colors.warn}">${formatDuration(realAwaySeconds - loot.timeAwaySeconds)} beyond the ${OFFLINE_CAP_HOURS}H cap earned nothing.</div>`
      : "";
  const timePanel = sciFiPanelHTML({
    title: "TIME ACCOUNTING",
    accent: panelAccent,
    tag: `${formatPercent(loot.efficiency)} EFFICIENCY`,
    body:
      reportRow("TIME AWAY", formatDuration(realAwaySeconds), colors.textPrimary) +
      reportRow(
        `COUNTED (CAP ${OFFLINE_CAP_HOURS}H)`,
        formatDuration(loot.timeAwaySeconds),
        loot.capApplied ? colors.warn : colors.textPrimary,
      ) +
      reportRow("EFFECTIVE COMBAT TIME", formatDuration(effectiveSeconds), colors.chrome) +
      latePenalty,
  });

  // 2. SECTOR TRAVERSAL
  const sectorPanel = sciFiPanelHTML({
    title: "SECTOR TRAVERSAL",
    accent: sectorColor,
    tag: sectorStatus,
    body:
      reportRow("START ➔ FINAL", `SECTOR ${loot.startFloor} ➔ ${loot.finalFloor}`, sectorColor) +
      reportRow("SECTORS CLEARED", `${loot.floorsGained}`, loot.floorsGained > 0 ? colors.success : colors.textPrimary) +
      (loot.floorsLost > 0
        ? reportRow("FELL BACK (UNSURVIVABLE)", `-${loot.floorsLost}`, colors.warn)
        : "") +
      reportRow("ENCOUNTERS CLEARED", `${loot.stagesGained}`, colors.textPrimary) +
      (loot.dps > 0 ? reportRow("SIMULATED OUTPUT", `${short(loot.dps)} DPS`, colors.credits) : ""),
  });

  // 3. RECOVERED REWARDS
  const rewardsPanel = sciFiPanelHTML({
    title: "RECOVERED REWARDS",
    accent: colors.credits,
    tag: `${short(shownKills)} KILLS`,
    body:
      `<div class="offline-loot-tiles">` +
      reportTile({
        label: "HOSTILES ELIMINATED",
        value: short(shownKills),
        sub: `${short(loot.killsPerHour)}/HR · ${loot.bossKills} BOSS`,
        color: colors.hp,
      }) +
      reportTile({
        label: "CREDITS RECOVERED",
        value: `+${short(shownGold)}`,
        sub: `${short(loot.goldPerHour)}/HR`,
        color: colors.credits,
        icon: "CREDIT",
      }) +
      `</div><div class="offline-loot-tiles">` +
      reportTile({
        label: "COMBAT EXPERIENCE",
        value: `+${short(shownXp)} XP`,
        sub: `${short(loot.xpPerHour)}/HR · x${formatFixed(loot.xpMultiplier, 2)}`,
        color: colors.chrome,
      }) +
      reportTile({
        label: "BONE ESSENCE",
        value: `+${short(shownBones)}`,
        sub: `TOTAL ${short(state.necro.boneEssence + loot.bonesEarned)}`,
        color: colors.mana,
        icon: "ESSENCE",
      }) +
      `</div><div class="offline-loot-tiles">` +
      reportTile({
        label: "FAITH",
        value: `${shownFaithNet >= 0 ? "+" : ""}${short(shownFaithNet)}`,
        sub: `+${short(loot.faithEarned)} EARNED · -${short(loot.faithDrained)} DRAINED`,
        color: colors.mana,
      }) +
      reportTile({
        label: "TALENT POINTS",
        value: `+${shownTalentPoints} TP`,
        sub: `${projection.levels} LEVELS · ${loot.talentPointsGained} BOSS`,
        color: colors.chrome,
      }) +
      `</div>` +
      reportRow(
        "CREDITS AFTER CLAIM",
        `${short(state.player.gold)} ➔ ${short(state.player.gold + shownGold)}`,
        colors.credits,
      ),
  });

  // 4. HERO PROGRESSION
  const heroPanel = sciFiPanelHTML({
    title: "HERO PROGRESSION",
    accent: colors.chrome,
    tag:
      projection.levels > 0
        ? `LVL ${state.player.lvl} ➔ ${projection.level}`
        : `LVL ${state.player.lvl}`,
    body:
      xpProgressBarHTML({
        skillName: "HERO EXPERIENCE (AFTER CLAIM)",
        level: projection.level,
        currentXp: shownAfterXp,
        requiredXp: playerXpCurve(projection.level),
        barColor: colors.success,
      }) +
      reportRow(
        "LEVELS GAINED",
        `+${projection.levels}`,
        projection.levels > 0 ? colors.success : colors.textSecondary,
      ) +
      (projection.levels > 0
        ? `<div class="offline-loot-note">Level-ups fully restore HP, shield and mana on claim.</div>`
        : ""),
  });

  // 5. AEGIS BARRIER (conditional)
  let aegisPanel = "";
  if (loot.aegisCoveragePct > 0 || loot.faithDrained > 0) {
    const warn =
      !state.essence.aegisActive && loot.faithDrained > 0
        ? `<div class="offline-loot-note" style="color:${colors.warn}">Faith depleted: Aegis shut down. Re-engage it on the Essence screen.</div>`
        : "";
    aegisPanel = sciFiPanelHTML({
      title: "AEGIS BARRIER",
      accent: colors.mana,
      tag: state.essence.aegisActive ? "ONLINE" : "OFFLINE",
      body:
        scifiGaugeHTML({
          label: "BARRIER COVERAGE",
          valueText: `${shownCoverage}%`,
          ratio: (loot.aegisCoveragePct / 100) * reveal,
          color: colors.mana,
        }) +
        reportRow("FAITH DRAINED", `-${short(loot.faithDrained)}`, colors.warn) +
        reportRow("FAITH REMAINING", short(state.essence.faith), colors.mana) +
        warn,
    });
  }

  // 6. SALVAGED RESOURCES
  const hasSalvage = loot.items.length > 0 || loot.beastsTamed > 0 || loot.slayerKills > 0;
  const itemRows = loot.items
    .map((item) => {
      if (item.isEquipment) {
        const tierId = forOrdinal(item.tier).id;
        return reportRow(
          `◈ [${tierId}] ${item.name.toUpperCase()} (${item.slot.toUpperCase()})`,
          `+${short(item.count)}`,
          colorHex(tierId),
        );
      }
      if (item.name === BOSS_TROPHY_NAME) {
        return reportRow(`◈ ${item.name.toUpperCase()}`, `+${short(item.count)}`, colors.credits);
      }
      return reportRow(`◈ ${item.name.toUpperCase()}`, `+${short(item.count)}`, colors.success);
    })
    .join("");
  const tigerBeasts =
    loot.beastsTamed > 0
      ? reportRow("◈ COMPANION BEASTS TAMED", `+${loot.beastsTamed}`, colors.success)
      : "";
  const slayerKills =
    loot.slayerKills > 0
      ? reportRow(
          `◈ SLAYER: ${slayerTask.targetName.toUpperCase()}`,
          `+${loot.slayerKills} (${Math.min(slayerTask.currentKills + loot.slayerKills, slayerTask.requiredKills)}/${slayerTask.requiredKills})`,
          colors.hp,
        )
      : "";
  const salvagePanel = sciFiPanelHTML({
    title: "SALVAGED RESOURCES",
    accent: colors.success,
    tag: `${loot.items.length + (loot.beastsTamed > 0 ? 1 : 0)} TYPES`,
    body:
      (hasSalvage ? "" : `<div class="offline-loot-note">NO SALVAGE RECOVERED.</div>`) +
      itemRows +
      tigerBeasts +
      slayerKills,
  });

  // 7. ACTIVITY LOG
  let activityPanel = "";
  if (loot.timelineLog.length > 0) {
    activityPanel = sciFiPanelHTML({
      title: "ACTIVITY LOG",
      accent: colors.textPrimary,
      tag: `${loot.timelineLog.length} ENTRIES`,
      body: loot.timelineLog
        .map((entry) => `<div class="offline-loot-log-row">› ${entrySpan(entry)}</div>`)
        .join(""),
    });
  }

  const footLabel = `SECTOR ${loot.finalFloor} · ${short(shownKills)} KILLS BANKED`;
  const claimButton = scifiButtonHTML({
    label: "CLAIM SALVAGE & RESUME MISSION",
    color: colors.chrome,
    filled: true,
    soundEffect: "REWARD_CLAIM",
    dataAction: "offline-claim",
    extraAttrs: { "offline-claim": true },
    testId: "claim_offline_btn",
    className: "sui-btn--block",
  });

  const className = props.className ? ` ${props.className}` : "";
  return `
    <div class="${OFFLINE_LOOT_WRAP_CLASS}${className}" style="${themeVars()}"
         data-offline-loot-dialog data-dismissible="false" role="presentation">
      <section class="${OFFLINE_LOOT_CLASS}" role="dialog" aria-modal="true"
               aria-labelledby="offline-loot-title"
               ${dataAttrs(props.testId ? { testid: props.testId } : { testid: "offline_loot_dialog" })}>
        <header class="offline-loot-head">
          <div class="offline-loot-head-bar" aria-hidden="true"></div>
          <div class="offline-loot-head-info">
            <span class="offline-loot-kicker">STASIS // SALVAGE REPORT</span>
            <h2 class="offline-loot-title" id="offline-loot-title">OFFLINE RECON REPORT</h2>
            <span class="offline-loot-sub">AUTONOMOUS STASIS · ${formatPercent(loot.efficiency)} SYNC</span>
          </div>
          <span class="offline-loot-cap" style="--cap-color:${loot.capApplied ? colors.warn : colors.chrome}">
            ${loot.capApplied ? `${OFFLINE_CAP_HOURS}H CAP` : formatDuration(loot.timeAwaySeconds)}
          </span>
        </header>
        <div class="offline-loot-rule" aria-hidden="true"></div>
        <div class="${OFFLINE_LOOT_SCROLL_CLASS}">
          ${staggerPanel(0, reveal, reducedMotion, timePanel)}
          ${staggerPanel(1, reveal, reducedMotion, sectorPanel)}
          ${staggerPanel(2, reveal, reducedMotion, rewardsPanel)}
          ${staggerPanel(3, reveal, reducedMotion, heroPanel)}
          ${aegisPanel ? staggerPanel(4, reveal, reducedMotion, aegisPanel) : ""}
          ${staggerPanel(5, reveal, reducedMotion, salvagePanel)}
          ${activityPanel ? staggerPanel(6, reveal, reducedMotion, activityPanel) : ""}
        </div>
        <footer class="offline-loot-foot">
          <div class="offline-loot-foot-row">
            <span class="offline-loot-foot-label">${footLabel}</span>
            <span class="offline-loot-foot-credit">+${short(shownGold)} CR</span>
          </div>
          <div class="offline-loot-claim">${claimButton}</div>
        </footer>
      </section>
    </div>`;
}

function entrySpan(entry: string): string {
  return `<span class="offline-loot-log-text">${escapeHtml(entry)}</span>`;
}
