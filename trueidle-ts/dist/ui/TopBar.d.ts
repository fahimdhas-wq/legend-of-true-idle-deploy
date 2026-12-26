export interface TopBarProps {
    playerName?: string;
    gold: string;
    diamonds: string;
    level: string;
    floor: string;
    hasBootCompleted?: boolean;
    dailyRewardReady?: boolean;
    soundEnabled?: boolean;
    scanlinesEnabled?: boolean;
    onOpenSettings?: () => void;
    onToggleSound?: () => void;
    onToggleScanline?: () => void;
}
/**
 * Kotlin TrueIdleTopBar (ui/TrueIdleAppChrome.kt):
 * left = TRUE IDLE wordmark; right = credits badge, diamonds badge, 48dp settings button.
 * No player name, level/floor pills or sound/scan chips live in this bar.
 */
export declare const TopBar: {
    render(props: TopBarProps): string;
    bind(container: HTMLElement | null, props: {
        onOpenSettings?: () => void;
        onToggleSound?: () => void;
        onToggleScanline?: () => void;
    }): void;
};
