export declare class StageHaptics {
    enabled: boolean;
    private lastLightMs;
    private lastHeavyMs;
    constructor(enabled?: boolean);
    triggerCritOrParry(): void;
    triggerHeavyImpact(): void;
    private vibrate;
    static readonly LIGHT_COOLDOWN_MS = 120;
    static readonly HEAVY_COOLDOWN_MS = 320;
}
/** Kotlin rememberStageHaptics. */
export declare function createStageHaptics(enabled: boolean): StageHaptics;
