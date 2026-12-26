// SystemBoard.ts — SYSTEM board from the Kotlin SettingsScreen/SettingsSystemTab contract.

import { GameState, AutomationSettings } from "../../../model/GameState";
import { colors } from "../../theme";

interface SystemBoardProps {
  state: GameState;
  onToggleAutoEquip: () => void;
  onToggleRunInBackground: () => void;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onToggleHaptics: () => void;
  onSetCraftUsage: (pct: number) => void;
  onSetMasterVolume: (pct: number) => void;
  onSetSfxVolume: (pct: number) => void;
  onToggleCelebrationSounds: () => void;
  onToggleScreenShake: () => void;
  onToggleParticleEffects: () => void;
  onToggleScanlineEffects: () => void;
  onSetAnimationSpeed: (pct: number) => void;
  onToggleBatterySaver: () => void;
  onToggleBatterySaverAuto: () => void;
  onSetBatteryThreshold: (pct: number) => void;
  onApplyPowerProfile: (profile: string) => void;
  onSetAutosaveInterval: (seconds: number) => void;
  onExportSave: () => void;
  onImportSave: () => void;
  onResetGame: () => void;
}

export function systemBoardHTML(props: SystemBoardProps): string {
  const {
    state,
    onToggleAutoEquip,
    onToggleRunInBackground,
    onToggleSound,
    onToggleReducedMotion,
    onToggleHaptics,
    onSetCraftUsage,
    onSetMasterVolume,
    onSetSfxVolume,
    onToggleCelebrationSounds,
    onToggleScreenShake,
    onToggleParticleEffects,
    onToggleScanlineEffects,
    onSetAnimationSpeed,
    onToggleBatterySaver,
    onToggleBatterySaverAuto,
    onSetBatteryThreshold,
    onApplyPowerProfile,
    onSetAutosaveInterval,
    onExportSave,
    onImportSave,
    onResetGame,
  } = props;

  const auto = state.automation;
  const armedCount = [auto.autoEquipBestGear, auto.runInBackground, auto.soundEnabled]
    .filter(Boolean).length;

  return `
    <div class="system-board">
      ${rankBayHTML(state)}
      ${playstyleHubHTML(state, auto, onToggleAutoEquip, onToggleRunInBackground, onToggleSound, onToggleReducedMotion, onSetCraftUsage, onSetMasterVolume, onSetSfxVolume, onToggleCelebrationSounds, onSetAnimationSpeed, onToggleScreenShake, onToggleParticleEffects, onToggleScanlineEffects, onToggleHaptics, onToggleBatterySaver, onToggleBatterySaverAuto, onSetBatteryThreshold, onApplyPowerProfile, onSetAutosaveInterval)}
      ${automationModuleHTML(state, armedCount, onToggleAutoEquip, onToggleRunInBackground, onToggleSound, onSetCraftUsage)}
      ${performanceModuleHTML(state, onSetAnimationSpeed, onToggleScreenShake, onToggleParticleEffects, onToggleScanlineEffects, onToggleReducedMotion, onToggleHaptics)}
      ${powerModuleHTML(state, onToggleBatterySaver, onToggleBatterySaverAuto, onSetBatteryThreshold, onApplyPowerProfile, onSetAutosaveInterval)}
      ${audioModuleHTML(state, onSetMasterVolume, onSetSfxVolume, onToggleCelebrationSounds)}
      ${archiveModuleHTML(onExportSave, onImportSave, onResetGame)}
    </div>
  `;
}

function rankBayHTML(state: GameState): string {
  const player = state.player;
  const promo = state.promotion;
  const xpInto = player.xp;
  const xpNeeded = 100 + player.lvl * 50;
  const floorMet = player.currentFloor >= promo.requiredFloor;
  const gearMet = 0 >= promo.requiredGearScore;
  const canPromote = floorMet && gearMet;
  const floorGap = Math.max(0, promo.requiredFloor - player.currentFloor);
  const gearGap = Math.max(0, promo.requiredGearScore - 0);
  const cta =
    canPromote
      ? "CHALLENGE BOSS"
      : !floorMet && !gearMet
        ? `${floorGap} FLOORS · ${gearGap} GS TO GO`
        : !floorMet
          ? `${floorGap} FLOORS TO GO`
          : `${gearGap} GEAR SCORE TO GO`;

  return `
    <div class="rank-bay">
      <div class="rank-bay-head">
        <div class="rank-bay-code">RANK PROGRESSION // ${promo.tierName.toUpperCase()}</div>
        <div class="rank-bay-tier">TIER ${promo.tier} / ${promo.maxTier}</div>
      </div>
      <div class="rank-bay-body">
        <div class="rank-bay-identity">
          <div class="rank-bay-name">${state.meta.playerName.toUpperCase()}</div>
          <div class="rank-bay-stats">
            <div>LV ${player.lvl}</div>
            <div>FL ${player.currentFloor}</div>
            <div>GS ${0}</div>
          </div>
        </div>
        <div class="rank-bay-requirements">
          <div class="requirement-row">
            <div class="requirement-label">SECTOR FLOOR</div>
            <div class="requirement-value">${player.currentFloor} / ${promo.requiredFloor}</div>
          </div>
          <div class="requirement-row">
            <div class="requirement-label">GEAR SCORE</div>
            <div class="requirement-value">${0} / ${promo.requiredGearScore}</div>
          </div>
        </div>
        <div class="rank-bay-cta">
          <button class="forgery-btn ${canPromote ? "primary" : "default"}" data-fight-promotion>
            ${cta}
          </button>
        </div>
      </div>
    </div>
  `;
}

function playstyleHubHTML(
  state: GameState,
  auto: AutomationSettings,
  onToggleAutoEquip: () => void,
  onToggleRunInBackground: () => void,
  onToggleSound: () => void,
  onToggleReducedMotion: () => void,
  onSetCraftUsage: (pct: number) => void,
  onSetMasterVolume: (pct: number) => void,
  onSetSfxVolume: (pct: number) => void,
  onToggleCelebrationSounds: () => void,
  onSetAnimationSpeed: (pct: number) => void,
  onToggleScreenShake: () => void,
  onToggleParticleEffects: () => void,
  onToggleScanlineEffects: () => void,
  onToggleHaptics: () => void,
  onToggleBatterySaver: () => void,
  onToggleBatterySaverAuto: () => void,
  onSetBatteryThreshold: (pct: number) => void,
  onApplyPowerProfile: (profile: string) => void,
  onSetAutosaveInterval: (seconds: number) => void,
): string {
  return `
    <div class="playstyle-hub">
      <div class="playstyle-hub-head">
        <div class="playstyle-hub-title">PLAYSTYLE ARCHETYPE</div>
        <div class="playstyle-hub-sub">TACTICAL PRESET</div>
      </div>
      <div class="playstyle-chips">
        ${[
          ["SILENT", auto.runInBackground, onToggleRunInBackground],
          ["ARMED", auto.autoEquipBestGear, onToggleAutoEquip],
          ["AUDIBLE", auto.soundEnabled, onToggleSound],
          ["REDUCED", auto.reducedMotion, onToggleReducedMotion],
        ].map(([label, on, cb]) => `
          <div class="playstyle-chip ${on ? "active" : ""}" style="--chip-color:${colors.credits};">
            <button class="playstyle-chip-btn" data-playstyle="${label}">${label}</button>
          </div>
        `).join("")}
      </div>
      <div class="craft-cap-row">
        <div class="craft-cap-label">CRAFT MATERIAL CAP</div>
        <div class="craft-cap-value">${auto.craftMaterialUsagePct}%</div>
        <div class="craft-cap-chips">
          ${[0, 10, 25, 50, 75, 100].map((pct) => `
            <button class="craft-cap-chip ${auto.craftMaterialUsagePct === pct ? "active" : ""}" data-set-craft-usage="${pct}">${pct}%</button>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function automationModuleHTML(
  state: GameState,
  armedCount: number,
  onToggleAutoEquip: () => void,
  onToggleRunInBackground: () => void,
  onToggleSound: () => void,
  onSetCraftUsage: (pct: number) => void,
): string {
  const auto = state.automation;
  return `
    <div class="settings-module">
      <div class="module-head">
        <div class="module-index">01</div>
        <div class="module-bar"></div>
        <div class="module-code">GAMEPLAY</div>
        <div class="module-title">AUTOMATION PROTOCOLS</div>
        <div class="module-tag">${armedCount} OF 3 ARMED</div>
      </div>
      <div class="module-body">
        ${switchRowHTML("AUTO-EQUIP BEST GEAR", "Equips gear with a higher Gear Score as it drops.", auto.autoEquipBestGear, colors.credits, "setting_auto_equip", onToggleAutoEquip)}
        ${switchRowHTML("RUN IN BACKGROUND", "Keeps simulating while other apps are in front.", auto.runInBackground, colors.warn, "setting_background_run", onToggleRunInBackground)}
        ${switchRowHTML("SOUND EFFECTS", "UI taps and celebration chimes.", auto.soundEnabled, colors.credits, "setting_sound", onToggleSound)}
        ${craftCapRowHTML(auto.craftMaterialUsagePct, onSetCraftUsage)}
      </div>
    </div>
  `;
}

function performanceModuleHTML(
  state: GameState,
  onSetAnimationSpeed: (pct: number) => void,
  onToggleScreenShake: () => void,
  onToggleParticleEffects: () => void,
  onToggleScanlineEffects: () => void,
  onToggleReducedMotion: () => void,
  onToggleHaptics: () => void,
): string {
  const auto = state.automation;
  return `
    <div class="settings-module">
      <div class="module-head">
        <div class="module-index">02</div>
        <div class="module-bar"></div>
        <div class="module-code">PERFORMANCE</div>
        <div class="module-title">MOTION & QUALITY</div>
      </div>
      <div class="module-body">
        ${switchRowHTML("REDUCED MOTION", "Cuts animation to instant cuts.", auto.reducedMotion, colors.mana, "setting_reduced_motion", onToggleReducedMotion)}
        ${switchRowHTML("SCREEN SHAKE", "Impacts shake on hits and events.", auto.screenShakeEnabled, colors.credits, "setting_screen_shake", onToggleScreenShake)}
        ${switchRowHTML("PARTICLE EFFECTS", "Ambient particles and glow.", auto.particleEffectsEnabled, colors.credits, "setting_particle_effects", onToggleParticleEffects)}
        ${switchRowHTML("SCANLINE EFFECTS", "CRT-style scanlines.", auto.scanlineEffectsEnabled, colors.credits, "setting_scanline_effects", onToggleScanlineEffects)}
        ${switchRowHTML("HAPTICS", "Device vibration on key events.", auto.hapticsEnabled, colors.credits, "setting_haptics", onToggleHaptics)}

        ${animationSpeedRowHTML(auto.animationSpeedPct, onSetAnimationSpeed)}
      </div>
    </div>
  `;
}

function powerModuleHTML(
  state: GameState,
  onToggleBatterySaver: () => void,
  onToggleBatterySaverAuto: () => void,
  onSetBatteryThreshold: (pct: number) => void,
  onApplyPowerProfile: (profile: string) => void,
  onSetAutosaveInterval: (seconds: number) => void,
): string {
  const auto = state.automation;
  return `
    <div class="settings-module">
      <div class="module-head">
        <div class="module-index">03</div>
        <div class="module-bar"></div>
        <div class="module-code">POWER</div>
        <div class="module-title">BATTERY & STORAGE</div>
      </div>
      <div class="module-body">
        ${switchRowHTML("BATTERY SAVER", "Reduces effects and autosave frequency.", auto.batterySaverEnabled, colors.warn, "setting_battery_saver", onToggleBatterySaver)}
        ${switchRowHTML("BATTERY SAVER AUTO", "Enables saver when battery is low.", auto.batterySaverAuto, colors.warn, "setting_battery_saver_auto", onToggleBatterySaverAuto)}

        ${batteryThresholdRowHTML(auto.batterySaverThresholdPct, onSetBatteryThreshold)}
        ${powerProfileRowHTML(auto.batterySaverProfile, onApplyPowerProfile)}
        ${autosaveIntervalRowHTML(auto.autosaveIntervalSec, onSetAutosaveInterval)}
      </div>
    </div>
  `;
}

function audioModuleHTML(
  state: GameState,
  onSetMasterVolume: (pct: number) => void,
  onSetSfxVolume: (pct: number) => void,
  onToggleCelebrationSounds: () => void,
): string {
  const auto = state.automation;
  return `
    <div class="settings-module">
      <div class="module-head">
        <div class="module-index">04</div>
        <div class="module-bar"></div>
        <div class="module-code">AUDIO</div>
        <div class="module-title">VOLUME & FX</div>
      </div>
      <div class="module-body">
        ${switchRowHTML("CELEBRATION SOUNDS", "Chimes on level ups and milestones.", auto.celebrationSoundsEnabled, colors.credits, "setting_celebration_sounds", onToggleCelebrationSounds)}
        ${masterVolumeRowHTML(auto.masterVolumePct, onSetMasterVolume)}
        ${sfxVolumeRowHTML(auto.sfxVolumePct, onSetSfxVolume)}
      </div>
    </div>
  `;
}

function archiveModuleHTML(
  onExportSave: () => void,
  onImportSave: () => void,
  onResetGame: () => void,
): string {
  return `
    <div class="settings-module">
      <div class="module-head">
        <div class="module-index">06</div>
        <div class="module-bar"></div>
        <div class="module-code">ARCHIVE</div>
        <div class="module-title">DATA & STORAGE</div>
        <div class="module-tag">LOCAL SAVE</div>
      </div>
      <div class="module-body">
        <div class="archive-desc">
          Back up the run as a file you can share to another device, or copy the text code. Nothing leaves the device unless you share it.
        </div>
        <div class="archive-actions">
          <button class="forgery-btn" data-export-save>EXPORT SAVE</button>
          <button class="forgery-btn" data-import-save>IMPORT SAVE</button>
        </div>
        <div class="archive-danger">
          <div class="danger-label">WIPE LOCAL SAVE</div>
          <div class="danger-desc">Erases this run, every unlock and the offline clock. A fresh operator starts at level 1 with the starter kit.</div>
          <button class="forgery-btn danger" data-reset-game>RESET PROTOCOL: START FRESH</button>
        </div>
      </div>
    </div>
  `;
}

function switchRowHTML(
  title: string,
  subtitle: string,
  on: boolean,
  accent: string,
  tag: string,
  onClick: () => void,
): string {
  return `
    <div class="switch-row" data-setting="${tag}">
      <div class="switch-row-info">
        <div class="switch-row-title">${title}</div>
        <div class="switch-row-sub">${subtitle}</div>
      </div>
      <button class="switch-rocker ${on ? "on" : ""}" style="--rocker-color:${accent};">
        <span class="switch-state">${on ? "ON" : "OFF"}</span>
      </button>
    </div>
  `;
}

function craftCapRowHTML(pct: number, onSet: (pct: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">CRAFT MATERIAL CAP</div>
      <div class="craft-cap-value">${pct}%</div>
      <div class="craft-cap-chips">
        ${[0, 10, 25, 50, 75, 100].map((p) => `
          <button class="craft-cap-chip ${pct === p ? "active" : ""}" data-set-craft-usage="${p}">${p}%</button>
        `).join("")}
      </div>
    </div>
  `;
}

function animationSpeedRowHTML(pct: number, onSet: (pct: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">ANIMATION SPEED</div>
      <div class="craft-cap-value">${pct}%</div>
      <div class="craft-cap-chips">
        ${[25, 50, 75, 100].map((p) => `
          <button class="craft-cap-chip ${pct === p ? "active" : ""}" data-set-animation-speed="${p}">${p}%</button>
        `).join("")}
      </div>
    </div>
  `;
}

function masterVolumeRowHTML(pct: number, onSet: (pct: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">MASTER VOLUME</div>
      <div class="craft-cap-value">${pct}%</div>
      <div class="craft-cap-chips">
        ${[0, 25, 50, 75, 100].map((p) => `
          <button class="craft-cap-chip ${pct === p ? "active" : ""}" data-set-master-volume="${p}">${p}%</button>
        `).join("")}
      </div>
    </div>
  `;
}

function sfxVolumeRowHTML(pct: number, onSet: (pct: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">SFX VOLUME</div>
      <div class="craft-cap-value">${pct}%</div>
      <div class="craft-cap-chips">
        ${[0, 25, 50, 75, 100].map((p) => `
          <button class="craft-cap-chip ${pct === p ? "active" : ""}" data-set-sfx-volume="${p}">${p}%</button>
        `).join("")}
      </div>
    </div>
  `;
}

function batteryThresholdRowHTML(pct: number, onSet: (pct: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">BATTERY THRESHOLD</div>
      <div class="craft-cap-value">${pct}%</div>
      <div class="craft-cap-chips">
        ${[10, 20, 30, 40, 50].map((p) => `
          <button class="craft-cap-chip ${pct === p ? "active" : ""}" data-set-battery-threshold="${p}">${p}%</button>
        `).join("")}
      </div>
    </div>
  `;
}

function powerProfileRowHTML(profile: string, onApply: (profile: string) => void): string {
  return `
    <div class="power-profile-row">
      <div class="craft-cap-label">POWER PROFILE</div>
      <div class="power-profile-value">${profile}</div>
      <div class="power-profile-chips">
        ${["ECO", "BALANCED", "PERFORMANCE"].map((p) => `
          <button class="craft-cap-chip ${profile === p ? "active" : ""}" data-apply-power-profile="${p}">${p}</button>
        `).join("")}
      </div>
    </div>
  `;
}

function autosaveIntervalRowHTML(seconds: number, onSet: (seconds: number) => void): string {
  return `
    <div class="craft-cap-row-inline">
      <div class="craft-cap-label">AUTOSAVE INTERVAL</div>
      <div class="craft-cap-value">${seconds}s</div>
      <div class="craft-cap-chips">
        ${[15, 30, 60, 120].map((s) => `
          <button class="craft-cap-chip ${seconds === s ? "active" : ""}" data-set-autosave-interval="${s}">${s}s</button>
        `).join("")}
      </div>
    </div>
  `;
}
