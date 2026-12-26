export interface BootLog {
    message: string;
    state: string;
}
/** Kotlin WyrmCorePulseWave: 8-bar miniature telemetry wave (CSS bars, reduced-motion safe). */
export declare function wyrmCorePulseWaveHTML(accent: string, coreColor: string, seconds?: number): string;
/** Kotlin TacticalBootHeader. */
export declare function tacticalBootHeaderHTML(input: {
    sectorCode: string;
    statusLabel: string;
    accent: string;
    title?: string | null;
    showCoreWave?: boolean;
    seconds?: number;
}): string;
/** Kotlin IgnitionGate: first gate of the boot sequence (idle terminal, no telemetry yet). */
export declare function ignitionGateHTML(): string;
/** Kotlin BootLogRow: square marker, subsystem message and right-aligned status tag. */
export declare function bootLogRowHTML(log: BootLog, highlight: boolean, activeLabel?: string | null): string;
/** Kotlin SegmentedBootBar: discrete 24-cell meter. */
export declare function segmentedBootBarHTML(progress: number, accent: string, tipGlow?: string | null, segments?: number): string;
/** Kotlin BlinkingCaretLine: telemetry status line with a breathing HUD cursor. */
export declare function blinkingCaretLineHTML(prompt?: string, accent?: string | null): string;
