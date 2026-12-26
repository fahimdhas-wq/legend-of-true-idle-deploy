import "./boot/boot.css";
export interface BootLoginScreenProps {
    scanlinesEnabled: boolean;
    particlesEnabled: boolean;
    soundEnabled: boolean;
    hasCompletedBootSequence: boolean;
}
/** Mirrors Kotlin clipPlayerName: strip ISO control characters, trim, cap at 20 UTF-16 units. */
export declare function clipPlayerName(raw: string): string;
export declare function bootLoginScreenHTML(props: BootLoginScreenProps): string;
export declare function bindBootLogin(container: HTMLElement | null, props: {
    scanlinesEnabled: boolean;
    particlesEnabled: boolean;
    soundEnabled: boolean;
    onToggleSound: () => void;
    onBootComplete: (name: string) => void;
}): void;
