import { SettingsSubTab } from "./SettingsSubTab";
export interface CompactCommandHeaderProps {
    callsign: string;
    level: number;
    floor: number;
    sector: number;
    gearScore: number;
    tier: number;
    maxTier: number;
    tierName: string;
    versionName: string;
    dailyReady: boolean;
    questsReady: number;
    awardsReady: number;
    active: SettingsSubTab;
}
export declare function chapterBarHTML(input: {
    active: SettingsSubTab;
    dailyReady: boolean;
    questsReady: number;
    awardsReady: number;
}): string;
export declare function compactCommandHeaderHTML(input: CompactCommandHeaderProps): string;
