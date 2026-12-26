export declare const PROGRESSION_BANNER_CLASS = "progression-banner";
export declare const PROGRESSION_CODE_CLASS = "progression-code";
export declare const PROGRESSION_NAME_CLASS = "progression-name";
export declare const PROGRESSION_MAP_HINT_CLASS = "progression-map-hint";
export declare const PROGRESSION_RAIL_CLASS = "progression-rail";
export declare const PROGRESSION_ZONE_CLASS = "progression-zone";
export type ProgressionPosition = {
    floor: number;
    sector: number;
    zone: number;
    encounterCode: string;
    tierIsBoss: boolean;
    tierLabel: string;
    sectorName: string;
    zoneName: string;
};
export declare function progressionBannerHTML(position: ProgressionPosition, _depth: number, _hint: string, accentColor: string): string;
