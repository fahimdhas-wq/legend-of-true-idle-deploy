// SettingsPlaystyleHub.ts — Kotlin SettingsPlaystyleHub.kt port.
// The four presets and the exact preset matching live here so the system board does not
// need to duplicate settings math. Clicking a preset emits
// data-settings-action="select-playstyle" data-settings-value="<id>".

import { AutomationSettings } from "../../../model/GameState";
import {
  actionAttrs,
  esc,
  miniChipHTML,
  settingsColors,
} from "./SettingsShared";

export interface PlaystyleArchetype {
  id: string;
  title: string;
  tag: string;
  summary: string;
  accent: string;
  powerProfile: string;
  batterySaverEnabled: boolean;
  batterySaverAuto?: boolean;
  reducedMotion: boolean;
  screenShake: boolean;
  particles: boolean;
  scanlines: boolean;
  adaptiveQuality: boolean;
  animationSpeedPct: number;
  autosaveIntervalSec: number;
  autoEquipBestGear?: boolean;
  craftMaterialUsagePct?: number;
  hapticsEnabled?: boolean;
  soundEnabled?: boolean;
  celebrationSoundsEnabled?: boolean;
}

export const PLAYSTYLE_ARCHETYPES: PlaystyleArchetype[] = [
  {
    id: "afk",
    title: "AFK GRIND",
    tag: "PASSIVE",
    summary: "Auto-equip · full ore forge · calm motion",
    accent: settingsColors.primary,
    powerProfile: "BALANCED",
    batterySaverEnabled: false,
    reducedMotion: true,
    screenShake: false,
    particles: false,
    scanlines: false,
    adaptiveQuality: true,
    animationSpeedPct: 100,
    autosaveIntervalSec: 60,
    autoEquipBestGear: true,
    craftMaterialUsagePct: 100,
    celebrationSoundsEnabled: false,
  },
  {
    id: "active",
    title: "ACTIVE",
    tag: "MAX FX",
    summary: "Max FX · haptics · full chimes",
    accent: settingsColors.red,
    powerProfile: "PERFORMANCE",
    batterySaverEnabled: false,
    reducedMotion: false,
    screenShake: true,
    particles: true,
    scanlines: true,
    adaptiveQuality: false,
    animationSpeedPct: 150,
    autosaveIntervalSec: 30,
    autoEquipBestGear: true,
    hapticsEnabled: true,
    soundEnabled: true,
    celebrationSoundsEnabled: true,
  },
  {
    id: "eco",
    title: "ECO",
    tag: "SAVER",
    summary: "Battery saver · slow loop · calm motion",
    accent: settingsColors.green,
    powerProfile: "ECO",
    batterySaverEnabled: true,
    batterySaverAuto: true,
    reducedMotion: true,
    screenShake: false,
    particles: false,
    scanlines: false,
    adaptiveQuality: true,
    animationSpeedPct: 75,
    autosaveIntervalSec: 60,
    hapticsEnabled: false,
  },
  {
    id: "focus",
    title: "FOCUS",
    tag: "SILENT",
    summary: "No shake, particles or chimes",
    accent: settingsColors.teal,
    powerProfile: "BALANCED",
    batterySaverEnabled: false,
    reducedMotion: true,
    screenShake: false,
    particles: false,
    scanlines: false,
    adaptiveQuality: true,
    animationSpeedPct: 100,
    autosaveIntervalSec: 30,
    hapticsEnabled: false,
    celebrationSoundsEnabled: false,
  },
];

/** Mirrors `matchingPlaystyle`; all fields must match, with optional fields ignored when null. */
export function matchingPlaystyle(auto: AutomationSettings): PlaystyleArchetype | null {
  const found = PLAYSTYLE_ARCHETYPES.find((preset) =>
    auto.batterySaverProfile.toLowerCase() === preset.powerProfile.toLowerCase() &&
    auto.batterySaverEnabled === preset.batterySaverEnabled &&
    (preset.batterySaverAuto === undefined || auto.batterySaverAuto === preset.batterySaverAuto) &&
    auto.reducedMotion === preset.reducedMotion &&
    auto.screenShakeEnabled === preset.screenShake &&
    auto.particleEffectsEnabled === preset.particles &&
    auto.scanlineEffectsEnabled === preset.scanlines &&
    auto.adaptiveQualityEnabled === preset.adaptiveQuality &&
    auto.animationSpeedPct === preset.animationSpeedPct &&
    auto.autosaveIntervalSec === preset.autosaveIntervalSec &&
    (preset.autoEquipBestGear === undefined || auto.autoEquipBestGear === preset.autoEquipBestGear) &&
    (preset.craftMaterialUsagePct === undefined || auto.craftMaterialUsagePct === preset.craftMaterialUsagePct) &&
    (preset.hapticsEnabled === undefined || auto.hapticsEnabled === preset.hapticsEnabled) &&
    (preset.soundEnabled === undefined || auto.soundEnabled === preset.soundEnabled) &&
    (preset.celebrationSoundsEnabled === undefined || auto.celebrationSoundsEnabled === preset.celebrationSoundsEnabled)
  );
  return found ?? null;
}

/**
 * Pure equivalent of the Kotlin `applyPlaystyleArchetype` baseline. Kotlin applies the power
 * profile first (which also changes motion/effects/timing), then flips only the fields that
 * still differ. Returning the final value avoids event-loop double flips.
 */
export function applyPlaystyleToAutomation(
  current: AutomationSettings,
  preset: PlaystyleArchetype,
): AutomationSettings {
  let next: AutomationSettings = current;

  if (current.batterySaverProfile.toLowerCase() !== preset.powerProfile.toLowerCase()) {
    if (preset.powerProfile === "ECO") {
      next = {
        ...next,
        batterySaverProfile: "ECO",
        batterySaverEnabled: true,
        reducedMotion: true,
        screenShakeEnabled: false,
        particleEffectsEnabled: false,
        scanlineEffectsEnabled: false,
        animationSpeedPct: 75,
        autosaveIntervalSec: 60,
      };
    } else if (preset.powerProfile === "PERFORMANCE") {
      next = {
        ...next,
        batterySaverProfile: "PERFORMANCE",
        batterySaverEnabled: false,
        reducedMotion: false,
        screenShakeEnabled: true,
        particleEffectsEnabled: true,
        scanlineEffectsEnabled: true,
        animationSpeedPct: 100,
        autosaveIntervalSec: 30,
      };
    } else {
      next = {
        ...next,
        batterySaverProfile: "BALANCED",
        batterySaverEnabled: false,
        reducedMotion: false,
        screenShakeEnabled: true,
        particleEffectsEnabled: true,
        scanlineEffectsEnabled: true,
        animationSpeedPct: 100,
        autosaveIntervalSec: 30,
      };
    }
  }

  next = {
    ...next,
    batterySaverEnabled: preset.batterySaverEnabled,
    ...(preset.batterySaverAuto === undefined ? {} : { batterySaverAuto: preset.batterySaverAuto }),
    reducedMotion: preset.reducedMotion,
    screenShakeEnabled: preset.screenShake,
    particleEffectsEnabled: preset.particles,
    scanlineEffectsEnabled: preset.scanlines,
    adaptiveQualityEnabled: preset.adaptiveQuality,
    animationSpeedPct: preset.animationSpeedPct,
    autosaveIntervalSec: preset.autosaveIntervalSec,
    ...(preset.autoEquipBestGear === undefined ? {} : { autoEquipBestGear: preset.autoEquipBestGear }),
    ...(preset.craftMaterialUsagePct === undefined ? {} : { craftMaterialUsagePct: preset.craftMaterialUsagePct }),
    ...(preset.hapticsEnabled === undefined ? {} : { hapticsEnabled: preset.hapticsEnabled }),
    ...(preset.soundEnabled === undefined ? {} : { soundEnabled: preset.soundEnabled }),
    ...(preset.celebrationSoundsEnabled === undefined
      ? {}
      : { celebrationSoundsEnabled: preset.celebrationSoundsEnabled }),
  };

  return next;
}

export function matchingPresetId(auto: AutomationSettings): string | null {
  return matchingPlaystyle(auto)?.id ?? null;
}

export function playstyleArchetypeHubHTML(auto: AutomationSettings): string {
  const active = matchingPlaystyle(auto);
  const accent = active?.accent ?? settingsColors.primary;
  return `
    <div class="settings-playstyle-hub" style="--playstyle-accent:${accent};">
      <div class="settings-playstyle-head">
        <div class="settings-playstyle-title">PLAYSTYLE PRESETS</div>
        <div class="settings-playstyle-active">${active ? `ACTIVE: ${esc(active.title)}` : "CUSTOM MIX"}</div>
      </div>
      <div class="settings-playstyle-grid">
        ${PLAYSTYLE_ARCHETYPES.map((preset) => {
          const selected = active?.id === preset.id;
          return `
            <button
              class="settings-playstyle-card ${selected ? "selected" : ""}"
              ${actionAttrs("select-playstyle", preset.id)}
              aria-pressed="${selected ? "true" : "false"}"
              style="--preset-accent:${esc(preset.accent)};"
            >
              <span class="settings-playstyle-card-top">
                <span class="settings-playstyle-card-title">${esc(preset.title)}</span>
                ${miniChipHTML(preset.tag, preset.accent)}
              </span>
              <span class="settings-playstyle-card-summary">${esc(preset.summary)}</span>
              <span class="settings-playstyle-card-profile">${esc(preset.powerProfile)} · ${preset.animationSpeedPct}% · ${preset.autosaveIntervalSec}s</span>
              ${selected ? `<span class="settings-playstyle-card-active">ACTIVE</span>` : ""}
            </button>
          `;
        }).join("")}
      </div>
      ${active?.id === "afk" && !auto.runInBackground ? `
        <button class="settings-background-cta" ${actionAttrs("request-background-toggle")}>
          <span>
            <span class="settings-background-cta-title">BACKGROUND LOOP OFF</span>
            <span class="settings-background-cta-sub">Tap to keep AFK grinding behind other apps</span>
          </span>
          <span class="settings-background-cta-arm">ARM LOOP \u203A</span>
        </button>
      ` : ""}
    </div>
  `;
}
