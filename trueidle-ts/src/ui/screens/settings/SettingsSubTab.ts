export enum SettingsSubTab {
  SYSTEM = "SYSTEM",
  DAILY = "DAILY",
  QUESTS = "QUESTS",
  ACHIEVEMENTS = "ACHIEVEMENTS",
}

export interface SettingsSubTabEntry {
  name: string;
  label: string;
  color: string;
}

export const SettingsSubTabEntries: SettingsSubTabEntry[] = [
  { name: SettingsSubTab.SYSTEM, label: "SYSTEM", color: "#F5C542" },
  { name: SettingsSubTab.DAILY, label: "DAILY", color: "#F5C542" },
  { name: SettingsSubTab.QUESTS, label: "QUESTS", color: "#38BDF8" },
  { name: SettingsSubTab.ACHIEVEMENTS, label: "AWARDS", color: "#34D399" },
];
