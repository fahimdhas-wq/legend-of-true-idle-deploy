// UiThemePreference.ts — TS port of Kotlin ui/theme/UiThemePreference.kt.
// Browser counterpart of Android SharedPreferences: theme choice lives in localStorage
// (not in the save file), loaded once before the first frame.
import { UiTheme, type UiThemeDefinition } from "./Themes";

const STORAGE_KEY = "true_idle_ui.theme";

let currentTheme: UiThemeDefinition = UiTheme.DEFAULT;

function readStored(): string | null {
  try {
    if (typeof localStorage === "undefined") return null;
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStored(id: string): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // storage unavailable (private mode / file origin) — ignore
  }
}

export const UiThemePreference = {
  /** Currently selected theme. */
  current(): UiThemeDefinition {
    return currentTheme;
  },

  /** Reads the stored value; call before the first frame. */
  load(): UiThemeDefinition {
    currentTheme = UiTheme.fromId(readStored());
    return currentTheme;
  },

  /** Applies a theme immediately and remembers it for the next launch. */
  select(theme: UiThemeDefinition): void {
    if (currentTheme.id === theme.id) return;
    currentTheme = theme;
    writeStored(theme.id);
  },

  selectById(id: string): void {
    UiThemePreference.select(UiTheme.fromId(id));
  },
} as const;

// Load once on module import so the app never flashes the wrong palette.
UiThemePreference.load();
