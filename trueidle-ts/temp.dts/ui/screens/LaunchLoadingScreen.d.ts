export interface LoadingStep {
    threshold: number;
    label: string;
    status: string;
}
/** Kotlin LOADING_STEPS. */
export declare const LOADING_STEPS: readonly LoadingStep[];
/** Kotlin TACTICAL_TIPS. */
export declare const TACTICAL_TIPS: readonly string[];
/** Kotlin stepDurationsMs: 100ms each under reduced motion, otherwise the authored pace. */
export declare function loadingStepDurationsMs(reducedMotion: boolean): number[];
/** Kotlin biomeCardRes: selects the biome preview card for the player's floor. */
export declare function biomeCardAssetForFloor(floor: number): string;
/** Kotlin tipIndex. */
export declare function tipIndexFor(playerName: string, isReturningPlayer: boolean, floor: number): number;
export interface LaunchLoadingScreenProps {
    isReturningPlayer: boolean;
    playerName: string;
    soundEnabled: boolean;
    scanlinesEnabled: boolean;
    particlesEnabled: boolean;
    playerFloor?: number;
    /** Current progress 0..1 (host animates this over the step timeline). */
    progress?: number;
    activeStepIndex?: number;
    completed?: boolean;
    canSkip?: boolean;
}
/** Kotlin LaunchLoadingScreen. Emits data-splash-skip and data-boot-sound controls. */
export declare function launchLoadingScreenHTML(props: LaunchLoadingScreenProps): string;
