import { colors, spacing, type } from "../theme";
import { panelHTML, PANEL_CLASS } from "../components/Panel";
import { buttonHTML, BUTTON_CLASS, BUTTON_PRIMARY_CLASS, BUTTON_DANGER_CLASS, BUTTON_SMALL_CLASS } from "../components/SciFiButton";
import { dialogHTML, closeDialog, MODAL_CLASS } from "../components/Dialog";
import { fmtShort } from "../../core/format";
import { GameState } from "../../model/GameState";
import * as xpCurves from "../../core/XpCurves";

export interface SettingsScreenProps {
  state: GameState;
  onResetGame?: () => void;
  onExportSave?: () => void;
  onImportSave?: () => void;
  onClaimDaily?: () => void;
  onChangeRunInBackground?: (value: boolean) => void;
  onChangeSound?: (value: boolean) => void;
  onChangeReducedMotion?: (value: boolean) => void;
  onChangeHaptics?: (value: boolean) => void;
  onChangeAutoEquip?: (value: boolean) => void;
  onChangeAutoMergeBeasts?: (value: boolean) => void;
  onChangeMasterVolume?: (pct: number) => void;
  onChangeSfxVolume?: (pct: number) => void;
  onChangeBatterySaver?: (value: boolean) => void;
  onChangeBatterySaverAuto?: (value: boolean) => void;
  onChangeBatteryThreshold?: (pct: number) => void;
  onChangeBatteryProfile?: (profile: string) => void;
  onChangeNotation?: (notation: string) => void;
}

export function settingsScreenBody(props: SettingsScreenProps): string {
  const state = props.state;
  const auto = state.automation;

  const gameSettingsPanel = panelHTML(
    "GAME SETTINGS",
    colors.chrome,
    "",
    `
      <div class="settings-grid">
        ${settingRow("Run in Background", "runInBackground", auto.runInBackground, "checkbox")}
        ${settingRow("Sound Enabled", "soundEnabled", auto.soundEnabled, "checkbox")}
        ${settingRow("Reduced Motion", "reducedMotion", auto.reducedMotion, "checkbox")}
        ${settingRow("Haptics", "hapticsEnabled", auto.hapticsEnabled, "checkbox")}
        ${settingRow("Auto-Equip Best Gear", "autoEquip", auto.autoEquipBestGear, "checkbox")}
        ${settingRow("Auto-Merge Beasts", "autoMergeBeasts", auto.autoMergeBeasts, "checkbox")}
        ${settingRow("Master Volume", "masterVolume", auto.masterVolumePct + "%", "range")}
        ${settingRow("SFX Volume", "sfxVolume", auto.sfxVolumePct + "%", "range")}
      </div>
    `,
    PANEL_CLASS
  );

  const powerSaverPanel = panelHTML(
    "POWER SAVER",
    colors.warn,
    "",
    `
      <div class="settings-grid">
        ${settingRow("Battery Saver", "batterySaver", auto.batterySaverEnabled, "checkbox")}
        ${settingRow("Auto Battery Saver", "batterySaverAuto", auto.batterySaverAuto, "checkbox")}
        ${settingRow("Threshold", "batteryThreshold", auto.batterySaverThresholdPct + "%", "range")}
        ${batteryProfileSelect(auto.batterySaverProfile)}
      </div>
    `,
    PANEL_CLASS
  );

  const dataPanel = panelHTML(
    "DATA MANAGEMENT",
    colors.chrome,
    "",
    `
      <div class="settings-grid">
        ${buttonHTML("EXPORT SAVE", "primary", false, "", BUTTON_SMALL_CLASS, "export")}
        ${buttonHTML("IMPORT SAVE", "default", false, "", BUTTON_SMALL_CLASS, "import")}
        ${buttonHTML("RESET GAME", "danger", false, "", BUTTON_SMALL_CLASS, "reset")}
      </div>
    `,
    PANEL_CLASS
  );

  const dailyPanel = panelHTML(
    "DAILY REWARDS",
    colors.diamonds,
    "",
    `
      <div class="daily-status">
        <div class="daily-day">Sprint: ${state.dailyLogin.sprint7ClaimedDays}/7</div>
        <div class="daily-day">Calendar: ${state.dailyLogin.calendar30ClaimedDays}/30</div>
        <div class="daily-total">Total Logins: ${state.dailyLogin.totalLogins}</div>
      </div>
      ${buttonHTML("CLAIM DAILY REWARD", "primary", false, "", BUTTON_PRIMARY_CLASS)}
    `,
    PANEL_CLASS
  );

  return `
    <div class="settings-shell">
      ${gameSettingsPanel}
      ${powerSaverPanel}
      ${dataPanel}
      ${dailyPanel}
    </div>
  `;
}

function settingRow(label: string, id: string, value: string | boolean, kind: string): string {
  if (kind === "checkbox") {
    return `
      <div class="setting-row">
        <span>${label}</span>
        <input type="checkbox" id="${id}" ${value ? "checked" : ""} />
      </div>
    `;
  }
  return `
    <div class="setting-row">
      <span>${label}</span>
      <input type="range" min="0" max="100" value="${value}" id="${id}" />
      <span id="${id}Val">${value}</span>
    </div>
  `;
}

function batteryProfileSelect(profile: string): string {
  const options = ["ECO", "BALANCED", "PERFORMANCE"].map((p) => `
    <option value="${p}" ${profile === p ? "selected" : ""}>${p}</option>
  `).join("");
  return `
    <div class="setting-row">
      <span>Profile</span>
      <select id="batteryProfile">${options}</select>
    </div>
  `;
}
