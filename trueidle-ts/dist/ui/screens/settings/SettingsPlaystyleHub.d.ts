import { AutomationSettings } from "../../../model/GameState";
export interface PlaystyleArchetype {
    id: string;
    title: string;
    tag: string;
    summary: string;
    accent: string;
    powerProfile: string;
    batterySaverEnabled: boolean;
    batterySaverAuto?: boolean;
    reducedMotion: boolean;
    screenShake: boolean;
    particles: boolean;
    scanlines: boolean;
    adaptiveQuality: boolean;
    animationSpeedPct: number;
    autosaveIntervalSec: number;
    autoEquipBestGear?: boolean;
    craftMaterialUsagePct?: number;
    hapticsEnabled?: boolean;
    soundEnabled?: boolean;
    celebrationSoundsEnabled?: boolean;
}
export declare const PLAYSTYLE_ARCHETYPES: PlaystyleArchetype[];
/** Mirrors `matchingPlaystyle`; all fields must match, with optional fields ignored when null. */
export declare function matchingPlaystyle(auto: AutomationSettings): PlaystyleArchetype | null;
/**
 * Pure equivalent of the Kotlin `applyPlaystyleArchetype` baseline. Kotlin applies the power
 * profile first (which also changes motion/effects/timing), then flips only the fields that
 * still differ. Returning the final value avoids event-loop double flips.
 */
export declare function applyPlaystyleToAutomation(current: AutomationSettings, preset: PlaystyleArchetype): AutomationSettings;
export declare function matchingPresetId(auto: AutomationSettings): string | null;
export declare function playstyleArchetypeHubHTML(auto: AutomationSettings): string;
