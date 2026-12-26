/** Kotlin AudioEqualizerGlyph: 3-bar equalizer (CSS bars), muted draws the slash. */
export declare function audioEqualizerGlyphHTML(active: boolean, accent: string, seconds?: number): string;
/** Kotlin SplashSoundToggleChip. Emits data-boot-sound button (min 48px touch target). */
export declare function splashSoundToggleChipHTML(input: {
    soundEnabled: boolean;
    testTag: string;
    seconds?: number;
}): string;
/** Kotlin DragonfallCrestLockup: metallic emblem + TRUE IDLE title lockup. */
export declare function dragonfallCrestLockupHTML(input?: {
    sectorTag?: string;
    subtitle?: string;
}): string;
/**
 * Kotlin Modifier.goldPixelCornerNotches: chunky stepped 16-bit gold corner notches.
 * In the HTML port these are four CSS corner spans; include the returned markup inside a
 * position:relative container.
 */
export declare function goldPixelCornerNotchesHTML(notchColor?: string, outlineColor?: string, stepPx?: number): string;
/** Splash backdrop image stacks (uses the Kotlin splash art copied into public/assets/kotlin). */
export declare function splashBackdropLayersHTML(): string;
/** Small helper to reuse the emblem image with a custom size. */
export declare function emblemImageHTML(size?: number): string;
