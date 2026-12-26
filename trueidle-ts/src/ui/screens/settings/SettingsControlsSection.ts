// SettingsControlsSection.ts — Kotlin SettingsControlsSection.kt port.
// Contains the FRAME BUDGET, POWER CORE and MIXER modules. The host supplies the device
// battery snapshot; absent data renders the same UNAVAILABLE state Kotlin uses.

import { AutomationSettings } from "../../../model/GameState";
import {
  consoleChipHTML,
  consoleModuleHTML,
  esc,
  rowDividerHTML,
  segmentedMeterHTML,
  settingSwitchRowHTML,
  settingsColors,
  stepGaugeHTML,
} from "./SettingsShared";

export interface BatterySnapshot {
  /** -1 means unavailable, matching Kotlin's sentinel. */
  percent: number;
  charging: boolean;
}

export const BATTERY_UNAVAILABLE: BatterySnapshot = { percent: -1, charging: false };

export interface VisualPreset {
  id: string;
  label: string;
  reducedMotion: boolean;
  particles: boolean;
  scanlines: boolean;
  shake: boolean;
  adaptive: boolean;
}

export const VISUAL_PRESETS: VisualPreset[] = [
  { id: "calm", label: "CALM", reducedMotion: true, particles: false, scanlines: false, shake: false, adaptive: true },
  { id: "balanced", label: "BALANCED", reducedMotion: false, particles: true, scanlines: true, shake: false, adaptive: true },
  { id: "cinematic", label: "CINEMATIC", reducedMotion: false, particles: true, scanlines: true, shake: true, adaptive: false },
];

export function matchingVisualPreset(auto: AutomationSettings): VisualPreset | null {
  return VISUAL_PRESETS.find((preset) =>
    preset.reducedMotion === auto.reducedMotion &&
    preset.particles === auto.particleEffectsEnabled &&
    preset.scanlines === auto.scanlineEffectsEnabled &&
    preset.shake === auto.screenShakeEnabled &&
    preset.adaptive === auto.adaptiveQualityEnabled
  ) ?? null;
}

export function audioEnginePanelHTML(auto: AutomationSettings, expanded = true): string {
  return consoleModuleHTML({
    index: "04",
    code: "MIXER",
    title: "AUDIO ENGINE",
    accent: settingsColors.primary,
    tag: auto.soundEnabled ? `${auto.masterVolumePct}% MASTER` : "MUTED",
    expanded,
    toggleKey: "audio",
    content: `
      ${stepGaugeHTML({
        label: "MASTER OUTPUT",
        value: auto.masterVolumePct,
        steps: Array.from({ length: 11 }, (_, i) => i * 10),
        accent: settingsColors.primary,
        action: "set-master-volume",
        valueLabel: `${auto.masterVolumePct}%`,
        caption: "Tap a step to set the exact output.",
        tag: "master_volume",
      })}
      ${stepGaugeHTML({
        label: "EFFECT LEVEL",
        value: auto.sfxVolumePct,
        steps: Array.from({ length: 11 }, (_, i) => i * 10),
        accent: settingsColors.teal,
        action: "set-sfx-volume",
        valueLabel: `${auto.sfxVolumePct}%`,
        caption: "Tap a step to set the exact output.",
        tag: "sfx_volume",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "CELEBRATION STINGS",
        subtitle: "Milestone and reward chimes on top of UI taps.",
        checked: auto.celebrationSoundsEnabled,
        accent: settingsColors.gold,
        action: "toggle-celebrations",
        tag: "setting_celebrations",
      })}
    `,
  });
}

export function motionEffectsPanelHTML(auto: AutomationSettings, expanded = true): string {
  const profile = matchingVisualPreset(auto);
  return consoleModuleHTML({
    index: "02",
    code: "FRAME BUDGET",
    title: "PERFORMANCE",
    accent: settingsColors.teal,
    tag: profile?.label ?? "CUSTOM MIX",
    expanded,
    toggleKey: "performance",
    content: `
      <div class="settings-field-label">ANIMATION SPEED</div>
      <div class="settings-chip-row">
        ${[50, 75, 100, 150, 200].map((pct) => consoleChipHTML({
          label: `${(pct / 100).toFixed(2).replace(/0$/, "")}x`,
          selected: auto.animationSpeedPct === pct,
          accent: settingsColors.teal,
          action: "set-animation-speed",
          value: pct,
        })).join("")}
      </div>
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "DAMAGE SHAKE",
        subtitle: "Gauge shake and impact impulses on heavy hits.",
        checked: auto.screenShakeEnabled,
        accent: settingsColors.red,
        action: "toggle-shake",
        tag: "setting_shake",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "PARTICLES",
        subtitle: "Sparks, slashes and shock rings on actions.",
        checked: auto.particleEffectsEnabled,
        accent: settingsColors.primary,
        action: "toggle-particles",
        tag: "setting_particles",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "SCANLINE SWEEPS",
        subtitle: "The animated scan across cards and headers.",
        checked: auto.scanlineEffectsEnabled,
        accent: settingsColors.primary,
        action: "toggle-scanlines",
        tag: "setting_scanlines",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "REDUCED MOTION",
        subtitle: "One switch for all decoration; state changes still animate instantly.",
        checked: auto.reducedMotion,
        accent: settingsColors.primary,
        action: "toggle-reduced-motion",
        tag: "setting_reduced_motion_advanced",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "COMBAT HAPTICS",
        subtitle: "A tactile tick on every landed hit, heavier on kills and crits.",
        checked: auto.hapticsEnabled,
        accent: settingsColors.teal,
        action: "toggle-haptics",
        tag: "setting_haptics",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "ADAPTIVE QUALITY",
        subtitle: "Lets measured frame time drop the effect tier on a slow device.",
        checked: auto.adaptiveQualityEnabled,
        accent: settingsColors.teal,
        action: "toggle-adaptive-quality",
        tag: "setting_adaptive_quality",
      })}
    `,
  });
}

export function powerManagementPanelHTML(
  auto: AutomationSettings,
  battery: BatterySnapshot = BATTERY_UNAVAILABLE,
  expanded = true,
): string {
  const batteryKnown = battery.percent >= 0;
  const autoActive =
    auto.batterySaverAuto && batteryKnown && battery.percent <= auto.batterySaverThresholdPct;
  const active = auto.batterySaverEnabled || autoActive;
  const eco = active && auto.batterySaverProfile.toLowerCase() === "eco";
  const batteryColor =
    batteryKnown && battery.percent <= auto.batterySaverThresholdPct
      ? settingsColors.red
      : batteryKnown && battery.percent <= 50
        ? settingsColors.warn
        : batteryKnown
          ? settingsColors.green
          : settingsColors.muted;
  const meterColor =
    batteryKnown && battery.percent <= auto.batterySaverThresholdPct
      ? settingsColors.red
      : batteryKnown && battery.percent <= 50
        ? settingsColors.warn
        : settingsColors.green;

  return consoleModuleHTML({
    index: "03",
    code: "POWER CORE",
    title: "POWER & BATTERY",
    accent: active ? settingsColors.green : settingsColors.primary,
    tag: active ? "SAVER ACTIVE" : "FULL POWER",
    expanded,
    toggleKey: "power",
    content: `
      <div class="settings-battery-plate">
        <div>
          <div class="settings-battery-label">DEVICE BATTERY</div>
          <div class="settings-battery-value" style="color:${batteryColor};">${batteryKnown ? `${battery.percent}%` : "UNAVAILABLE"}</div>
        </div>
        <div class="settings-battery-state">
          <div style="color:${active ? settingsColors.green : settingsColors.primary};">${active ? "SAVING" : "NORMAL"}</div>
          <div>${battery.charging ? `CHARGING · ${esc(auto.batterySaverProfile)}` : esc(auto.batterySaverProfile)}</div>
        </div>
      </div>
      ${batteryKnown ? segmentedMeterHTML(battery.percent / 100, meterColor, 20, 6) : ""}
      ${settingSwitchRowHTML({
        title: "BATTERY SAVER",
        subtitle: "Stops particles and scans, slows effects, and saves less often.",
        checked: active,
        accent: settingsColors.green,
        action: "toggle-battery-saver",
        tag: "setting_battery_saver",
      })}
      ${rowDividerHTML()}
      ${settingSwitchRowHTML({
        title: "AUTO-ENABLE WHEN LOW",
        subtitle: "Switches on at or below the threshold and off again when charging recovers.",
        checked: auto.batterySaverAuto,
        accent: settingsColors.primary,
        action: "toggle-battery-auto",
        tag: "setting_battery_auto",
      })}
      ${stepGaugeHTML({
        label: "LOW-BATTERY THRESHOLD",
        value: auto.batterySaverThresholdPct,
        steps: Array.from({ length: 10 }, (_, i) => (i + 1) * 5),
        accent: settingsColors.warn,
        action: "set-battery-threshold",
        valueLabel: `${auto.batterySaverThresholdPct}%`,
        caption: "The saver starts at or below this level.",
        tag: "battery_threshold",
      })}
      <div class="settings-field-label">POWER PROFILE</div>
      <div class="settings-chip-row">
        ${["ECO", "BALANCED", "PERFORMANCE"].map((profile) => consoleChipHTML({
          label: profile,
          selected: auto.batterySaverProfile.toLowerCase() === profile.toLowerCase() && active,
          accent: settingsColors.green,
          action: "apply-power-profile",
          value: profile,
        })).join("")}
      </div>
      ${stepGaugeHTML({
        label: "AUTOSAVE INTERVAL",
        value: auto.autosaveIntervalSec,
        steps: [15, 30, 60, 120, 300],
        accent: settingsColors.primary,
        action: "set-autosave",
        valueLabel: active ? `${auto.autosaveIntervalSec * 2}s (SAVER)` : `${auto.autosaveIntervalSec}s`,
        caption: "Battery saver doubles the effective interval.",
        tag: "autosave",
        stepLabel: (sec) => sec >= 60 ? `${sec / 60}m` : `${sec}s`,
      })}
      <div class="settings-reductions">
        <div class="settings-reductions-title">ACTIVE REDUCTIONS</div>
        ${powerLine("AMBIENT CLOCK", active ? "LEAN · 15 Hz" : "DEVICE TIER")}
        ${powerLine("PARTICLES / SCANS", active ? "OFF" : "ON")}
        ${powerLine("HUD DERIVED REFRESH", active ? "500 ms" : "250 ms")}
        ${powerLine("CELEBRATION AUDIO", eco ? "MUTED" : "ON")}
        ${powerLine("AUTOSAVE", active ? `${auto.autosaveIntervalSec * 2}s` : `${auto.autosaveIntervalSec}s`)}
      </div>
      ${autoActive ? `<div class="settings-auto-note">Auto-switched on because the battery is at or below ${auto.batterySaverThresholdPct}%.</div>` : ""}
    `,
  });
}

function powerLine(label: string, value: string): string {
  return `
    <div class="settings-power-line">
      <span>${esc(label)}</span>
      <strong>${esc(value)}</strong>
    </div>
  `;
}

/** Active visual profile shown as a tag in the FRAME BUDGET module. */
export function visualPresetTag(auto: AutomationSettings): string {
  return matchingVisualPreset(auto)?.label ?? "CUSTOM MIX";
}
