export declare const TAP_HAPTIC_MS = 8;
/** Kotlin rememberTapHaptic: no-op when haptics are off or the platform has no vibration. */
export declare function tapHaptic(enabled: boolean): void;
/** Returns a stable tap function that reads the latest enabled flag at call time. */
export declare function createTapHaptic(isEnabled: () => boolean): () => void;
/** Kotlin hapticClickable: run the tap, then the click action. */
export declare function hapticClick(enabled: boolean, onClick: () => void): void;
/** Longer confirmation pulse for milestone events (not in Kotlin, kept optional). */
export declare function confirmHaptic(enabled: boolean): void;
