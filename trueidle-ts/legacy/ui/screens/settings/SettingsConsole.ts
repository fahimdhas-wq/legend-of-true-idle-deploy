// SettingsConsole.ts — TS/HTML port of the remaining Kotlin ui/screens/settings/SettingsConsole.kt chrome.
// Complements SettingsShared.ts (consoleModuleHTML, miniChipHTML, telemetryPillHTML, segmentedMeterHTML)
// with the missing RankBay, RankInsignia, StatusDot, DossierStat, RequirementRow and hudCorners pieces.

import { colors } from "../../theme";
import { fmtShort } from "../../../core/format";
import {
  actionAttrs,
  esc,
  segmentedMeterHTML,
  miniChipHTML,
  telemetryPillHTML,
  consoleModuleHTML,
} from "./SettingsShared";

export { miniChipHTML, telemetryPillHTML, consoleModuleHTML, segmentedMeterHTML as segmentedMeterConsoleHTML };

export const settingsConsoleColors = {
  rank: colors.rank,
  surfaceVariant: colors.card,
  bg: colors.base,
  borderDark: colors.border,
  textLight: colors.textPrimary,
  muted: colors.textSecondary,
  primary: colors.chrome,
  gold: colors.credits,
  teal: colors.mana,
  green: colors.success,
} as const;

/** Kotlin SettingsSubTab enum. */
export enum SettingsSubTab {
  SYSTEM = "SYSTEM",
  DAILY = "DAILY",
  QUESTS = "BOUNTIES",
  ACHIEVEMENTS = "AWARDS",
}

export interface SettingsSubTabSpec {
  id: SettingsSubTab;
  label: string;
  color: string;
}

export const SETTINGS_SUB_TABS: readonly SettingsSubTabSpec[] = [
  { id: SettingsSubTab.SYSTEM, label: "SYSTEM", color: colors.chrome },
  { id: SettingsSubTab.DAILY, label: "DAILY", color: colors.credits },
  { id: SettingsSubTab.QUESTS, label: "BOUNTIES", color: colors.mana },
  { id: SettingsSubTab.ACHIEVEMENTS, label: "AWARDS", color: colors.success },
];

export function settingsSubTabLabel(tab: SettingsSubTab): string {
  return SETTINGS_SUB_TABS.find((t) => t.id === tab)?.label ?? tab;
}

/** Kotlin Modifier.hudCorners: targeting brackets on all four corners (CSS overlay spans). */
export function hudCornersHTML(accent: string, lengthPx = 7, strokePx = 1): string {
  const arm = lengthPx;
  const s = strokePx;
  const corner = (pos: string, borders: string) =>
    `<span aria-hidden="true" style="position:absolute;${pos};width:${arm}px;height:${arm}px;pointer-events:none;${borders};"></span>`;
  return (
    corner("left:0;top:0", `border-left:${s}px solid ${accent};border-top:${s}px solid ${accent};`) +
    corner("right:0;top:0", `border-right:${s}px solid ${accent};border-top:${s}px solid ${accent};`) +
    corner("left:0;bottom:0", `border-left:${s}px solid ${accent};border-bottom:${s}px solid ${accent};`) +
    corner("right:0;bottom:0", `border-right:${s}px solid ${accent};border-bottom:${s}px solid ${accent};`)
  );
}

/** Kotlin DossierStat: tag label + coloured value. */
export function dossierStatHTML(label: string, value: string, accent: string): string {
  return `
    <div class="dossier-stat" style="display:flex;flex-direction:column;gap:1px;min-width:0;">
      <span class="dossier-stat-label" style="font-size:9px;letter-spacing:0.6px;color:${colors.textSecondary};">${esc(label)}</span>
      <span class="dossier-stat-value" style="font-size:13px;font-weight:700;color:${accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(value)}</span>
    </div>
  `;
}

/** Kotlin RequirementRow: label, have/need pair and a met/unmet chip. */
export function requirementRowHTML(label: string, have: number, need: number, met: boolean): string {
  const accent = met ? colors.success : colors.warn;
  const total = Math.max(1, need);
  const pct = Math.max(0, Math.min(100, Math.round((have / total) * 100)));
  return `
    <div class="requirement-row" style="display:flex;flex-direction:column;gap:2px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10px;">
        <span style="color:${colors.textSecondary};letter-spacing:0.5px;">${esc(label)}</span>
        <span style="color:${accent};">${fmtShort(have)} / ${fmtShort(need)}${met ? " ✓" : ""}</span>
      </div>
      <div style="height:4px;background:${colors.card};border:1px solid ${colors.border};">
        <div style="height:100%;width:${pct}%;background:${accent};"></div>
      </div>
    </div>
  `;
}

/** Kotlin StatusDot: square LED rotated 45deg, larger when lit. */
export function statusDotHTML(color: string, on: boolean): string {
  const size = on ? 9 : 7;
  const bg = on ? color : colors.border;
  return `
    <span class="status-dot" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;flex:0 0 16px;background:${on ? color + "24" : "transparent"};">
      <span style="display:inline-block;width:${size}px;height:${size}px;background:${bg};border:1px solid ${bg};transform:rotate(45deg);"></span>
    </span>
  `;
}

/** Kotlin TelemetryPill(label, value, accent, lit, modifier, onClick). */
export function telemetryPillFullHTML(input: {
  label: string;
  value: string;
  accent: string;
  lit: boolean;
  action?: string;
  valueAttr?: string | number;
}): string {
  const { label, value, accent, lit } = input;
  const action = input.action ? actionAttrs(input.action, input.valueAttr) : "";
  const bg = lit
    ? `linear-gradient(180deg, ${accent}1f, ${accent}05)`
    : `linear-gradient(180deg, ${colors.base}, ${colors.base})`;
  const border = lit ? accent : colors.border;
  const tag = input.action ? "button" : "div";
  return `
    <${tag} class="telemetry-pill${input.action ? " clickable" : ""}" ${action}
      style="display:flex;flex-direction:column;gap:1px;padding:3px 8px;text-align:left;background:${bg};border:1px solid ${border};${input.action ? "cursor:pointer;" : ""}">
      <span style="display:flex;align-items:center;gap:4px;font-size:9px;letter-spacing:0.5px;color:${colors.textSecondary};white-space:nowrap;">
        <span style="width:6px;height:6px;background:${lit ? accent : colors.border};flex:0 0 6px;"></span>${esc(label)}
      </span>
      <span style="font-size:12px;font-weight:700;color:${lit ? accent : colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(value)}</span>
    </${tag}>
  `;
}

/** Kotlin RankInsignia: hexagon seal with tier number. */
export function rankInsigniaHTML(tier: number, diameter = 56): string {
  const accent = colors.rank;
  const d = Math.max(32, Math.round(diameter));
  const hex = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
  return `
    <div class="rank-insignia" style="position:relative;width:${d}px;height:${d}px;flex:0 0 ${d}px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <span aria-hidden="true" style="position:absolute;inset:0;background:${accent}1a;clip-path:${hex};"></span>
      <span aria-hidden="true" style="position:absolute;inset:0;clip-path:${hex};box-shadow:inset 0 0 0 1.5px ${accent}d9;"></span>
      <span style="position:relative;font-size:${Math.round(d * 0.42)}px;font-weight:900;line-height:1;color:${accent};">${Math.max(0, Math.trunc(tier))}</span>
      <span style="position:relative;font-size:9px;letter-spacing:0.8px;color:${colors.textSecondary};">TIER</span>
    </div>
  `;
}

export interface RankBayInput {
  level: number;
  xpInto: number;
  xpNeeded: number;
  tier: number;
  maxTier: number;
  tierName: string;
  bonusPercent: number;
  floor: number;
  gearScore: number;
  playSeconds: number;
  kills: number;
  ores: number;
  herbs: number;
  requiredFloor: number;
  requiredGearScore: number;
  /** Optional host action hook; defaults to the settings action "fight-promotion". */
  action?: string;
}

/** Kotlin RankBay: rank seal, requirement gauges, promotion CTA and career record. */
export function rankBayHTML(input: RankBayInput): string {
  const accent = colors.rank;
  const floorMet = input.floor >= input.requiredFloor;
  const gearMet = input.gearScore >= input.requiredGearScore;
  const canPromote = floorMet && gearMet;
  const xpFraction = input.xpNeeded <= 0 ? 1 : input.xpInto / input.xpNeeded;
  const floorGap = Math.max(0, input.requiredFloor - input.floor);
  const gearGap = Math.max(0, input.requiredGearScore - input.gearScore);
  const ctaLabel = canPromote
    ? "CHALLENGE WARLORD"
    : !floorMet && !gearMet
      ? `${floorGap} FLOORS · ${gearGap} GS TO GO`
      : !floorMet
        ? `${floorGap} FLOORS TO GO`
        : `${gearGap} GEAR SCORE TO GO`;
  const xpPct = Math.round(Math.max(0, Math.min(1, xpFraction)) * 100);
  const action = actionAttrs(input.action ?? "fight-promotion");
  return `
    <div class="rank-bay" data-testid="settings_operator_dossier"
      style="position:relative;width:100%;background:linear-gradient(180deg, ${colors.card}, ${colors.base});border:1px solid ${accent}73;">
      ${hudCornersHTML(`${accent}e6`)}
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 10px;background:${accent}1f;">
        <span style="font-size:9px;letter-spacing:0.7px;color:${accent};">RANK PROGRESSION // ${esc(input.tierName.toUpperCase())}</span>
        <span style="font-size:9px;letter-spacing:0.6px;color:${colors.textSecondary};">TIER ${input.tier} / ${input.maxTier}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:6px 10px;">
        ${rankInsigniaHTML(input.tier, 56)}
        <div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span style="font-size:11px;font-weight:700;color:${accent};">+${input.bonusPercent}% ALL STATS</span>
            <span style="font-size:9px;color:${colors.chrome};">${xpPct}% TO LV ${input.level + 1}</span>
          </div>
          ${segmentedMeterHTML(xpFraction, colors.chrome, 16, 6)}
          <div style="display:flex;justify-content:flex-end;font-size:9px;color:${colors.textSecondary};">${esc(fmtShort(input.xpInto))} / ${esc(fmtShort(input.xpNeeded))} XP</div>
        </div>
      </div>
      <div style="height:1px;background:${colors.border};"></div>
      <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:6px 10px;">
        ${dossierStatHTML("PLAY", formatDuration(input.playSeconds), colors.textPrimary)}
        ${dossierStatHTML("KILLS", fmtShort(input.kills), colors.chrome)}
        ${dossierStatHTML("ORES", fmtShort(input.ores), colors.mana)}
        ${dossierStatHTML("HERBS", fmtShort(input.herbs), colors.success)}
      </div>
      <div style="height:1px;background:${colors.border};"></div>
      <div style="display:flex;flex-direction:column;gap:4px;padding:7px 10px;">
        <span style="font-size:9px;letter-spacing:0.6px;color:${accent};">PROMOTION GATE</span>
        ${requirementRowHTML("SECTOR FLOOR", input.floor, input.requiredFloor, floorMet)}
        ${requirementRowHTML("GEAR SCORE", input.gearScore, input.requiredGearScore, gearMet)}
        <button type="button" data-testid="promotion_boss_btn" ${action} ${canPromote ? "" : "disabled"}
          style="width:100%;min-height:48px;padding:0 12px;background:${canPromote ? accent : colors.card};color:${canPromote ? colors.base : colors.textSecondary};border:1px solid ${canPromote ? accent : colors.border};font-family:Orbitron,Rajdhani,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.6px;cursor:${canPromote ? "pointer" : "not-allowed"};">${esc(ctaLabel)}</button>
      </div>
    </div>
  `;
}

function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}
