export interface MotionEnvironment {
    reducedMotion: boolean;
    animationScale: number;
    screenShakeEnabled: boolean;
    hapticsEnabled: boolean;
}
export declare const DEFAULT_MOTION_ENVIRONMENT: MotionEnvironment;
/** Kotlin readSystemAnimatorZero: true when the OS asks for reduced motion. */
export declare function readSystemAnimatorZero(): boolean;
/** Kotlin rememberEffectiveReducedMotion(settingReducedMotion). */
export declare function effectiveReducedMotion(settingReducedMotion: boolean): boolean;
/** Kotlin LocalAnimationScale coercion: never below 0.25. */
export declare function clampAnimationScale(scale: number): number;
export declare function readStoredAnimationScale(): number;
export declare function storeAnimationScale(scale: number): void;
export declare function readStoredReducedMotion(): boolean;
export declare function storeReducedMotion(enabled: boolean): void;
/** Combined motion environment from the player settings. */
export declare function resolveMotionEnvironment(input: {
    reducedMotion?: boolean;
    animationScale?: number;
    screenShakeEnabled?: boolean;
    hapticsEnabled?: boolean;
    batterySaver?: boolean;
}): MotionEnvironment;
/** Kotlin odometer animation duration: 220ms / scale, at least 60ms. */
export declare function odometerDurationMs(animationScale: number): number;
/** Subscribe to OS reduced-motion changes; returns an unsubscribe function. */
export declare function watchSystemReducedMotion(onChange: (reduced: boolean) => void): () => void;
/** CSS value helpers for motion-aware transitions. */
export declare function motionTransitionMs(ms: number, env: MotionEnvironment): number;
