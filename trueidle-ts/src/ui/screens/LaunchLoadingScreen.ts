// LaunchLoadingScreen.ts — TS port of Kotlin ui/screens/LaunchLoadingScreen.kt.
// Full-screen Dragonfall launch screen: crest header, biome teaser, terminal console,
// segmented progress strip and tactical tip.

import { colors } from "../theme";
import { escapeHtml } from "../components/render_utils";
import { assetUrl } from "../assets/assetUrl";
import { CyberSectorBiome } from "../stage/CyberSectorBiome";
import {
  blinkingCaretLineHTML,
  bootLogRowHTML,
  segmentedBootBarHTML,
  tacticalBootHeaderHTML,
} from "./BootOverlays";
import {
  dragonfallCrestLockupHTML,
  splashBackdropLayersHTML,
  splashSoundToggleChipHTML,
} from "../components/SplashChrome";

export interface LoadingStep {
  threshold: number;
  label: string;
  status: string;
}

/** Kotlin LOADING_STEPS. */
export const LOADING_STEPS: readonly LoadingStep[] = [
  { threshold: 0.24, label: "APEX SIEGE-TITAN CORE", status: "CONTAINED" },
  { threshold: 0.48, label: "SPEC-OPS ARMORY & DRONES", status: "ONLINE" },
  { threshold: 0.72, label: "REACTOR FISSURE TELEMETRY", status: "CALIBRATED" },
  { threshold: 0.90, label: "250MS COMBAT ENGINE", status: "ACTIVE" },
  { threshold: 1.00, label: "SECTOR PERIMETER UPLINK", status: "LOCKED" },
];

/** Kotlin TACTICAL_TIPS. */
export const TACTICAL_TIPS: readonly string[] = [
  "TIP: S-Rank Rifles & Miniguns unlock unlimited Overdrive gunfire.",
  "TIP: Unlock 2x combat speed at Lv.15 and 4x Overclock at Lv.50.",
  "TIP: Equip a Blade for high-crit close-quarters twin combo slashes.",
  "TIP: Synthesize nanite vials in Alchemy and fuse Apex Mechs in Genesis.",
];

/** Kotlin stepDurationsMs: 100ms each under reduced motion, otherwise the authored pace. */
export function loadingStepDurationsMs(reducedMotion: boolean): number[] {
  return reducedMotion ? [100, 100, 100, 100, 100] : [340, 380, 400, 360, 280];
}

/** Kotlin biomeCardRes: selects the biome preview card for the player's floor. */
export function biomeCardAssetForFloor(floor: number): string {
  const safe = Math.max(1, Math.trunc(floor));
  if (safe <= 20) return "img_biome_card_neon.jpg";
  if (safe <= 40) return "img_biome_card_reactor.jpg";
  return "img_biome_card_abyss.jpg";
}

function hashCode(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  }
  return h;
}

/** Kotlin tipIndex. */
export function tipIndexFor(playerName: string, isReturningPlayer: boolean, floor: number): number {
  const safe = Math.max(1, Math.trunc(floor));
  const base = (hashCode(playerName) & 0x7fffffff) + safe + (isReturningPlayer ? 1 : 0);
  return base % TACTICAL_TIPS.length;
}

export interface LaunchLoadingScreenProps {
  isReturningPlayer: boolean;
  playerName: string;
  soundEnabled: boolean;
  scanlinesEnabled: boolean;
  particlesEnabled: boolean;
  playerFloor?: number;
  /** Current progress 0..1 (host animates this over the step timeline). */
  progress?: number;
  activeStepIndex?: number;
  completed?: boolean;
  canSkip?: boolean;
}

/** Kotlin LaunchLoadingScreen. Emits data-splash-skip and data-boot-sound controls. */
export function launchLoadingScreenHTML(props: LaunchLoadingScreenProps): string {
  const safeFloor = Math.max(1, Math.trunc(props.playerFloor ?? 1));
  const biome = CyberSectorBiome.forFloor(safeFloor);
  const progress = Math.max(0, Math.min(1, props.progress ?? 0));
  const activeStep = Math.max(0, Math.min(LOADING_STEPS.length - 1, props.activeStepIndex ?? 0));
  const completed = props.completed === true;
  const canSkip = props.canSkip !== false && !completed;
  const panelAccent = completed ? colors.credits : colors.chrome;
  const tip = TACTICAL_TIPS[tipIndexFor(props.playerName, props.isReturningPlayer, safeFloor)];
  const badgeColor = completed ? colors.credits : colors.chrome;

  const visibleStart = Math.max(0, activeStep - 2);
  const stepRows: string[] = [];
  for (let idx = visibleStart; idx <= activeStep; idx++) {
    const step = LOADING_STEPS[idx];
    const isCurrent = idx === activeStep && !completed;
    const message = idx === LOADING_STEPS.length - 1 ? `${biome.sectorCode} PERIMETER UPLINK` : step.label;
    stepRows.push(bootLogRowHTML({ message, state: step.status }, isCurrent, isCurrent ? "..." : step.status));
  }

  const skipButton = canSkip
    ? `<button type="button" class="btn" data-splash-skip data-testid="loading_skip_btn" style="min-height:48px;padding:0 12px;background:rgba(18, 20, 25, 0.88);border:1px solid rgba(245, 197, 66, 0.78);border-radius:6px;color:${colors.credits};font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;cursor:pointer;">SKIP &gt;&gt;</button>`
    : "";

  return `
    <div class="launch-loading-screen" data-testid="launch_loading_screen"
      style="position:relative;min-height:100vh;width:100%;display:flex;flex-direction:column;justify-content:space-between;padding:16px 18px;overflow:hidden;background:${colors.base};">
      ${splashBackdropLayersHTML()}
      <div style="position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:space-between;gap:8px;width:100%;max-width:600px;margin:0 auto;">
        ${dragonfallCrestLockupHTML({ sectorTag: `${biome.sectorCode} // APEX PROTOCOL`, subtitle: "SPEC-OPS IDLE RPG" })}
        <div style="display:flex;align-items:center;gap:6px;">
          ${splashSoundToggleChipHTML({ soundEnabled: props.soundEnabled, testTag: "loading_sound_toggle" })}
          ${skipButton}
        </div>
      </div>

      <div style="position:relative;z-index:1;flex:1 1 auto;"></div>

      <div style="position:relative;z-index:1;display:flex;flex-direction:column;gap:8px;width:100%;max-width:600px;margin:0 auto;">
        <div class="loading-biome-teaser" data-testid="loading_biome_teaser"
          style="display:flex;align-items:center;gap:10px;width:100%;padding:7px 12px 7px 10px;background:rgba(18, 20, 25, 0.91);border:1px solid rgba(245, 197, 66, 0.28);border-radius:6px;border-left:2.5px solid ${colors.credits};">
          <span style="width:86px;height:48px;flex:0 0 86px;background:${colors.base};border:1px solid rgba(245, 197, 66, 0.52);overflow:hidden;display:inline-flex;">
            <img src="${assetUrl(biomeCardAssetForFloor(safeFloor))}" alt="${escapeHtml(biome.name)} sector preview" width="86" height="48" style="width:86px;height:48px;object-fit:cover;">
          </span>
          <div style="flex:1 1 auto;min-width:0;">
            <div style="font-size:11px;letter-spacing:0.6px;color:${colors.credits};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(`${biome.sectorCode} // ${biome.name}`)}</div>
            <div style="height:2px;"></div>
            <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.8px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(props.isReturningPlayer ? `FLOOR ${safeFloor} · ${props.playerName.toUpperCase()}` : `FLOOR ${safeFloor} · NEW OPERATIVE`)}</div>
          </div>
          <span style="padding:3px 7px;background:${badgeColor}24;border:1px solid ${badgeColor}a6;color:${badgeColor};font-size:11px;white-space:nowrap;">${completed ? "READY" : "SYNC"}</span>
        </div>

        <div class="loading-terminal-panel" data-testid="loading_terminal_panel"
          style="width:100%;padding:9px 10px 10px 12px;background:rgba(18, 20, 25, 0.92);border:1px solid rgba(245, 197, 66, 0.28);border-radius:6px;border-left:2.5px solid ${panelAccent};">
          ${tacticalBootHeaderHTML({
            sectorCode: `${biome.sectorCode} // UPLINK TELEMETRY`,
            statusLabel: completed ? "READY" : "BOOT",
            accent: panelAccent,
            showCoreWave: false,
          })}
          <div style="height:7px;"></div>
          <div style="display:flex;flex-direction:column;gap:3px;width:100%;padding:6px 8px;background:rgba(11, 12, 15, 0.72);border:1px solid ${colors.border};">
            ${stepRows.join("")}
          </div>
          <div style="height:8px;"></div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
            ${blinkingCaretLineHTML(completed ? `DEPLOYING TO ${biome.sectorCode}` : `CALIBRATING ${biome.name}`, panelAccent)}
            <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;color:${panelAccent};white-space:nowrap;">${Math.round(progress * 100)}%</span>
          </div>
          <div style="height:5px;"></div>
          ${segmentedBootBarHTML(progress, completed ? colors.credits : colors.chrome, colors.credits)}
          <div style="height:6px;"></div>
          <div style="display:flex;align-items:center;gap:6px;width:100%;">
            <span style="width:5px;height:5px;background:${colors.credits};flex:0 0 5px;"></span>
            <span style="font-size:11px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(tip)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
