export declare enum SettingsSubTab {
    SYSTEM = "SYSTEM",
    DAILY = "DAILY",
    QUESTS = "QUESTS",
    ACHIEVEMENTS = "ACHIEVEMENTS"
}
export interface SettingsSubTabEntry {
    name: string;
    label: string;
    color: string;
}
export declare const SettingsSubTabEntries: SettingsSubTabEntry[];
