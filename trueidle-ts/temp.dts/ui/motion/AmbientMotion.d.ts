export declare enum MotionQuality {
    LEAN = "LEAN",
    BALANCED = "BALANCED",
    FULL = "FULL"
}
/** Kotlin MotionQuality.frameSkip. */
export declare function motionFrameSkip(quality: MotionQuality): number;
export declare function isLeanQuality(quality: MotionQuality): boolean;
export declare function stepDownQuality(quality: MotionQuality): MotionQuality;
export declare function stepUpQuality(quality: MotionQuality, maxQuality?: MotionQuality): MotionQuality;
export declare const SLOW_WINDOWS_TO_STEP_DOWN = 2;
export declare const CLEAN_WINDOWS_TO_STEP_UP = 4;
/**
 * Kotlin AdaptiveQualityStateMachine:
 * - Down-tiers after SLOW_WINDOWS_TO_STEP_DOWN consecutive janky windows.
 * - Up-tiers cautiously after CLEAN_WINDOWS_TO_STEP_UP consecutive clean windows,
 *   never above ceilingQuality.
 */
export declare class AdaptiveQualityStateMachine {
    currentQuality: MotionQuality;
    readonly ceilingQuality: MotionQuality;
    private consecutiveSlowWindows;
    private consecutiveCleanWindows;
    constructor(ceilingQuality: MotionQuality);
    onWindow(frames: number, slowFrames: number, worstMs: number): MotionQuality;
    resetTo(quality: MotionQuality): void;
}
export declare const PULSE_PERIOD_SECONDS = 1.25;
export declare const WRAP_SECONDS = 60;
/** Kotlin AmbientMotion clock: pulse and phase helpers driven by elapsed seconds. */
export declare class AmbientMotion {
    quality: MotionQuality;
    seconds: number;
    constructor(initialQuality?: MotionQuality);
    /** Kotlin pulse: 0.5 - 0.5 * cos(2pi * seconds / 1.25). */
    get pulse(): number;
    /** Kotlin phase(periodSec): wrapped progress in 0..1, 0 for non-positive periods. */
    phase(periodSec: number): number;
    /** Advance the ambient clock; wrapped at WRAP_SECONDS like the Kotlin frame loop. */
    advance(dtSeconds: number): void;
    /** Frame-skip aware advance: only updates on every Nth frame for the active quality. */
    advanceFrame(frameIndex: number, elapsedSeconds: number): void;
}
/** Kotlin detectMotionQuality over navigator hints; falls back to BALANCED. */
export declare function detectMotionQuality(): MotionQuality;
