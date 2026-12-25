import { colors, spacing, type, sizing } from "./theme";
import { icons } from "./theme/icons";

export interface TopBarProps {
  playerName?: string;
  gold: string;
  diamonds: string;
  level: string;
  floor: string;
  hasBootCompleted?: boolean;
  dailyRewardReady?: boolean;
  soundEnabled?: boolean;
  scanlinesEnabled?: boolean;
  onOpenSettings?: () => void;
  onToggleSound?: () => void;
  onToggleScanline?: () => void;
}

export const TopBar = {
  render(props: TopBarProps): string {
    const nameTag = props.hasBootCompleted && props.playerName
      ? `<span class="shell-player-tag">${props.playerName}</span>`
      : "";

    const settingsShortcut = props.onOpenSettings
      ? `
        <button class="topbar-settings-shortcut" data-action="open-settings" title="Settings" aria-label="Settings">
          <span class="chrome-icon settings-icon" aria-hidden="true">${icons.settings}</span>
          ${props.dailyRewardReady ? `<span class="daily-reward-dot" aria-hidden="true"></span>` : ""}
        </button>
      `
      : "";

    const soundToggleChip = props.soundEnabled !== undefined && props.onToggleSound
      ? `
        <button
          class="topbar-toggle-chip ${props.soundEnabled ? "on" : "off"}"
          data-action="toggle-sound"
          title="Toggle sound"
          aria-label="${props.soundEnabled ? "Mute" : "Unmute"}"
          aria-pressed="${props.soundEnabled}"
        >
          <span class="chip-label">SOUND</span>
        </button>
      `
      : "";

    const scanlineToggleChip = props.scanlinesEnabled !== undefined && props.onToggleScanline
      ? `
        <button
          class="topbar-toggle-chip ${props.scanlinesEnabled ? "on" : "off"}"
          data-action="toggle-scanline"
          title="Toggle scanline effects"
          aria-label="${props.scanlinesEnabled ? "Disable" : "Enable"} scanline effects"
          aria-pressed="${props.scanlinesEnabled}"
        >
          <span class="chip-label">SCAN</span>
        </button>
      `
      : "";

    return `
      <div class="shell-top">
        <div class="shell-brand">
          <span class="shell-logo">TRUE IDLE</span>
          ${nameTag}
        </div>
        <div class="shell-currency-row">
          <span class="currency-badge">
            <span class="icon">CR</span>
            <span class="value">${props.gold}</span>
          </span>
          <span class="currency-badge">
            <span class="icon">DIA</span>
            <span class="value">${props.diamonds}</span>
          </span>
        </div>
        <div class="shell-top-right">
          <span class="stat-pill">LV ${props.level}</span>
          <span class="stat-pill">FLOOR ${props.floor}</span>
          <div class="shell-top-controls">
            ${soundToggleChip}
            ${scanlineToggleChip}
            ${settingsShortcut}
          </div>
        </div>
      </div>
    `;
  },

  bind(container: HTMLElement | null, props: { onOpenSettings?: () => void; onToggleSound?: () => void; onToggleScanline?: () => void }): void {
    if (!container) return;
    const soundBtn = container.querySelector<HTMLButtonElement>("[data-action='toggle-sound']");
    const scanBtn = container.querySelector<HTMLButtonElement>("[data-action='toggle-scanline']");
    const settingsBtn = container.querySelector<HTMLButtonElement>("[data-action='open-settings']");

    if (soundBtn && props.onToggleSound) {
      soundBtn.addEventListener("click", props.onToggleSound);
    }
    if (scanBtn && props.onToggleScanline) {
      scanBtn.addEventListener("click", props.onToggleScanline);
    }
    if (settingsBtn && props.onOpenSettings) {
      settingsBtn.addEventListener("click", props.onOpenSettings);
    }
  },
};
