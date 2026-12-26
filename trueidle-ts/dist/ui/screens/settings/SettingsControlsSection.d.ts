import { AutomationSettings } from "../../../model/GameState";
export interface BatterySnapshot {
    /** -1 means unavailable, matching Kotlin's sentinel. */
    percent: number;
    charging: boolean;
}
export declare const BATTERY_UNAVAILABLE: BatterySnapshot;
export interface VisualPreset {
    id: string;
    label: string;
    reducedMotion: boolean;
    particles: boolean;
    scanlines: boolean;
    shake: boolean;
    adaptive: boolean;
}
export declare const VISUAL_PRESETS: VisualPreset[];
export declare function matchingVisualPreset(auto: AutomationSettings): VisualPreset | null;
export declare function audioEnginePanelHTML(auto: AutomationSettings, expanded?: boolean): string;
export declare function motionEffectsPanelHTML(auto: AutomationSettings, expanded?: boolean): string;
export declare function powerManagementPanelHTML(auto: AutomationSettings, battery?: BatterySnapshot, expanded?: boolean): string;
/** Active visual profile shown as a tag in the FRAME BUDGET module. */
export declare function visualPresetTag(auto: AutomationSettings): string;
