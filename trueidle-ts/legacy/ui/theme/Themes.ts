// Themes.ts — parity module for Kotlin ui/theme/Themes.kt (UiTheme).
import { colors } from "./colors";

export type UiThemeId = "PHOSPHOR";

export interface UiThemeDefinition {
  id: UiThemeId;
  displayName: string;
  tagline: string;
  colors: typeof colors;
}

/** Kotlin ships one theme: PHOSPHOR ("OBSIDIAN FORGE", "WARM FORGE"). */
export const UI_THEMES: readonly UiThemeDefinition[] = [
  {
    id: "PHOSPHOR",
    displayName: "OBSIDIAN FORGE",
    tagline: "WARM FORGE",
    colors,
  },
];

export const UiTheme = {
  DEFAULT: UI_THEMES[0],
  fromId(value: string | null | undefined): UiThemeDefinition {
    const found = UI_THEMES.find((t) => t.id.toLowerCase() === (value ?? "").toLowerCase());
    return found ?? UI_THEMES[0];
  },
} as const;

export const themes = UI_THEMES;
