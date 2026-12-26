// SettingsThemeSection.ts — Kotlin SettingsThemeSection.kt port.
// Kotlin ships exactly one palette. The plate is selected/read-only in practice.
import { actionAttrs, consoleModuleHTML, esc, settingsColors } from "./SettingsShared";
export const CURRENT_THEME = {
    id: "PHOSPHOR",
    displayName: "OBSIDIAN FORGE",
    tagline: "WARM FORGE",
    swatches: [
        settingsColors.base,
        settingsColors.surface,
        settingsColors.primary,
        settingsColors.rank,
        settingsColors.text,
    ],
};
export function themeModuleHTML(expanded = false) {
    return consoleModuleHTML({
        index: "05",
        code: "INTERFACE",
        title: "DISPLAY THEME",
        accent: settingsColors.primary,
        tag: CURRENT_THEME.displayName,
        expanded,
        toggleKey: "theme",
        content: `
      <div class="settings-theme-copy">Active palette for every screen.</div>
      <button
        class="settings-theme-plate"
        ${actionAttrs("select-theme", CURRENT_THEME.id)}
        aria-pressed="true"
      >
        <div class="settings-theme-plate-head">
          <span>${esc(CURRENT_THEME.displayName)}</span>
          <span>ACTIVE</span>
        </div>
        <div class="settings-theme-swatches" aria-hidden="true">
          ${CURRENT_THEME.swatches.map((swatch) => `<span style="background:${esc(swatch)};"></span>`).join("")}
        </div>
      </button>
    `,
    });
}
