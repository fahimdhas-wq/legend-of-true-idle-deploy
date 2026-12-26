// SettingsSystemTab.ts — Kotlin SettingsSystemTab.kt composition port.
// Wires the additive system modules into the same order as Kotlin:
// rank dossier, playstyle presets, automation, performance, power, audio, theme, archive, sandbox.
//
// This file does not touch SettingsScreen. The host can mount `systemTabHTML` instead of the
// simplified SystemBoard and route the data-settings-action names emitted by these modules.

import { GameState } from "../../../model/GameState";
import { derivedStats } from "../../../core/DerivedStats";
import * as XpCurves from "../../../core/XpCurves";
import { fmtShort } from "../../../core/format";
import {
  actionAttrs,
  consoleModuleHTML,
  esc,
  segmentedMeterHTML,
  settingSwitchRowHTML,
  settingsColors,
  stepGaugeHTML,
} from "./SettingsShared";
import { playstyleArchetypeHubHTML } from "./SettingsPlaystyleHub";
import {
  audioEnginePanelHTML,
  motionEffectsPanelHTML,
  powerManagementPanelHTML,
  type BatterySnapshot,
} from "./SettingsControlsSection";
import { themeModuleHTML } from "./SettingsThemeSection";
import { sandboxModuleHTML, type SandboxDialog } from "./SettingsSandboxModule";

export type SystemModuleKey =
  | "automation"
  | "performance"
  | "power"
  | "audio"
  | "theme"
  | "data"
  | "sandbox";

export interface SystemTabProps {
  state: GameState;
  gearScore?: number;
  battery?: BatterySnapshot;
  sandbox?: {
    active: boolean;
    exists: boolean;
    summary: string;
    dialog?: SandboxDialog;
  };
  expanded?: Partial<Record<SystemModuleKey, boolean>>;
}

const DEFAULT_EXPANDED: Record<SystemModuleKey, boolean> = {
  automation: true,
  performance: false,
  power: false,
  audio: false,
  theme: false,
  data: false,
  sandbox: false,
};

export function systemTabHTML(props: SystemTabProps): string {
  const { state } = props;
  const auto = state.automation;
  const promo = state.promotion;
  const gearScore = props.gearScore ?? Math.round(derivedStats(state).gearScore);
  const armedCount = [auto.autoEquipBestGear, auto.runInBackground, auto.soundEnabled]
    .filter(Boolean).length;
  const expanded = { ...DEFAULT_EXPANDED, ...(props.expanded ?? {}) };

  const craftCaption = auto.craftMaterialUsagePct >= 100
    ? "Forge may consume a whole ore stack when a recipe needs it."
    : `Forge keeps ${100 - auto.craftMaterialUsagePct}% of each ore stack in reserve.`;

  const automation = consoleModuleHTML({
    index: "01",
    code: "GAMEPLAY",
    title: "AUTOMATION PROTOCOLS",
    accent: settingsColors.primary,
    tag: `${armedCount} OF 3 ARMED`,
    expanded: expanded.automation,
    toggleKey: "automation",
    content: `
      ${settingSwitchRowHTML({
        title: "AUTO-EQUIP BEST GEAR",
        subtitle: "Equips gear with a higher Gear Score as it drops.",
        checked: auto.autoEquipBestGear,
        accent: settingsColors.primary,
        action: "toggle-auto-equip",
        tag: "setting_auto_equip",
      })}
      ${settingSwitchRowHTML({
        title: "RUN IN BACKGROUND",
        subtitle: "Keeps simulating while other apps are in front.",
        checked: auto.runInBackground,
        accent: settingsColors.warn,
        action: "request-background-toggle",
        tag: "setting_background_run",
      })}
      ${settingSwitchRowHTML({
        title: "SOUND EFFECTS",
        subtitle: "UI taps and celebration chimes.",
        checked: auto.soundEnabled,
        accent: settingsColors.primary,
        action: "toggle-sound",
        tag: "setting_sound",
      })}
      ${stepGaugeHTML({
        label: "CRAFT MATERIAL CAP",
        value: auto.craftMaterialUsagePct,
        steps: Array.from({ length: 11 }, (_, i) => i * 10),
        accent: settingsColors.primary,
        action: "set-craft-usage",
        valueLabel: `${auto.craftMaterialUsagePct}%`,
        caption: craftCaption,
        tag: "craft_cap",
      })}
    `,
  });

  const archive = consoleModuleHTML({
    index: "06",
    code: "ARCHIVE",
    title: "DATA & STORAGE",
    accent: settingsColors.primary,
    tag: "LOCAL SAVE",
    expanded: expanded.data,
    toggleKey: "data",
    content: `
      <div class="settings-archive-copy">Back up the run as a file you can share to another phone, or copy the text code. Nothing leaves the device unless you share it.</div>
      <div class="settings-archive-actions">
        <button class="forgery-btn" ${actionAttrs("export-save")}>EXPORT SAVE</button>
        <button class="forgery-btn" ${actionAttrs("import-save")}>IMPORT SAVE</button>
      </div>
      <button class="forgery-btn" ${actionAttrs("copy-telemetry")}>COPY TELEMETRY LOG</button>
      <div class="settings-danger-zone">
        <div class="settings-danger-title">WIPE LOCAL SAVE</div>
        <div class="settings-danger-copy">Erases this run, every unlock and the offline clock. A fresh operator starts at level 1 with the starter kit.</div>
        <button class="forgery-btn danger" ${actionAttrs("reset-save")}>RESET PROTOCOL: START FRESH</button>
      </div>
    `,
  });

  return `
    <div class="settings-system-tab">
      ${rankBayHTML({
        level: state.player.lvl,
        xpInto: state.player.xp,
        xpNeeded: XpCurves.player(state.player.lvl),
        tier: promo.tier,
        maxTier: promo.maxTier,
        tierName: promo.tierName,
        bonusPercent: promo.bonusPercent,
        floor: state.player.currentFloor,
        gearScore,
        playSeconds: state.lifetime.playTimeSeconds,
        kills: state.lifetime.totalKills,
        ores: state.lifetime.oresMined,
        herbs: state.lifetime.herbsHarvested,
        requiredFloor: promo.requiredFloor,
        requiredGearScore: promo.requiredGearScore,
      })}

      ${playstyleArchetypeHubHTML(auto)}

      ${automation}
      ${motionEffectsPanelHTML(auto, expanded.performance)}
      ${powerManagementPanelHTML(auto, props.battery, expanded.power)}
      ${audioEnginePanelHTML(auto, expanded.audio)}
      ${themeModuleHTML(expanded.theme)}
      ${archive}
      ${sandboxModuleHTML({
        active: props.sandbox?.active ?? false,
        exists: props.sandbox?.exists ?? false,
        summary: props.sandbox?.summary ?? "",
        expanded: expanded.sandbox,
        dialog: props.sandbox?.dialog ?? "",
      })}
    </div>
  `;
}

function rankBayHTML(input: {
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
}): string {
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

  return `
    <div class="settings-rank-bay">
      <div class="settings-rank-head">
        <span>RANK PROGRESSION // ${esc(input.tierName.toUpperCase())}</span>
        <span>TIER ${input.tier} / ${input.maxTier}</span>
      </div>
      <div class="settings-rank-main">
        <div class="settings-rank-insignia">T${input.tier}</div>
        <div class="settings-rank-xp">
          <div class="settings-rank-xp-head">
            <strong style="color:${settingsColors.rank};">+${input.bonusPercent}% ALL STATS</strong>
            <span style="color:${settingsColors.primary};">${Math.floor(Math.max(0, Math.min(1, xpFraction)) * 100)}% TO LV ${input.level + 1}</span>
          </div>
          ${segmentedMeterHTML(xpFraction, settingsColors.primary, 16, 6)}
          <div class="settings-rank-xp-text">${esc(fmtShort(input.xpInto))} / ${esc(fmtShort(input.xpNeeded))} XP</div>
        </div>
      </div>
      <div class="settings-rank-stats">
        ${dossierStat("PLAY", formatDuration(input.playSeconds), settingsColors.text)}
        ${dossierStat("KILLS", fmtShort(input.kills), settingsColors.primary)}
        ${dossierStat("ORES", fmtShort(input.ores), settingsColors.teal)}
        ${dossierStat("HERBS", fmtShort(input.herbs), settingsColors.green)}
      </div>
      <div class="settings-promotion-gate">
        <div class="settings-field-label" style="color:${settingsColors.rank};">PROMOTION GATE</div>
        ${requirementRow("SECTOR FLOOR", input.floor, input.requiredFloor, floorMet)}
        ${requirementRow("GEAR SCORE", input.gearScore, input.requiredGearScore, gearMet)}
        <button
          class="forgery-btn ${canPromote ? "primary" : ""}"
          ${actionAttrs("fight-promotion")}
          ${canPromote ? "" : "disabled"}
        >${esc(ctaLabel)}</button>
      </div>
    </div>
  `;
}

function dossierStat(label: string, value: string, accent: string): string {
  return `
    <div class="settings-dossier-stat">
      <span>${esc(label)}</span>
      <strong style="color:${accent};">${esc(value)}</strong>
    </div>
  `;
}

function requirementRow(label: string, have: number, need: number, met: boolean): string {
  const accent = met ? settingsColors.green : settingsColors.gold;
  const fraction = need <= 0 ? 1 : have / need;
  return `
    <div class="settings-requirement-row">
      <div class="settings-requirement-head">
        <span>${esc(label)}</span>
        <strong style="color:${accent};">${have} / ${need}</strong>
      </div>
      ${segmentedMeterHTML(fraction, accent, 20, 4)}
    </div>
  `;
}

/** Same shape as NumberFormatter.duration in Kotlin: 3d 04h / 2h 05m / 3m 09s / 8s. */
function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0s";
  const s = Math.floor(seconds);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return `${d}d ${String(h).padStart(2, "0")}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, "0")}s`;
  return `${sec}s`;
}
