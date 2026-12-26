export declare const settingsColors: {
    readonly base: string;
    readonly surface: string;
    readonly variant: string;
    readonly border: string;
    readonly text: string;
    readonly muted: string;
    readonly primary: string;
    readonly gold: string;
    readonly teal: string;
    readonly green: string;
    readonly red: string;
    readonly warn: string;
    readonly rank: string;
    readonly purple: "#A78BFA";
};
export declare function esc(value: unknown): string;
export declare function actionAttrs(action: string, value?: string | number): string;
export declare function sectionBannerHTML(input: {
    code: string;
    title: string;
    subtitle: string;
    readout: string;
    accent: string;
}): string;
export declare function rowDividerHTML(): string;
export declare function consoleChipHTML(input: {
    label: string;
    selected: boolean;
    accent: string;
    action?: string;
    value?: string | number;
    disabled?: boolean;
}): string;
export declare function consoleCardHTML(accent: string, lit: boolean, content: string, extraClass?: string): string;
export declare function consoleHeadlineHTML(title: string, value: string, accent: string): string;
export declare function boardStatHTML(label: string, value: string, accent: string): string;
export declare function segmentedMeterHTML(fraction: number, accent: string, segments: number, heightPx?: number): string;
export declare function statusChipHTML(text: string, color: string): string;
export declare function miniChipHTML(text: string, accent: string): string;
export declare function telemetryPillHTML(label: string, value: string, accent: string): string;
export declare function consoleModuleHTML(input: {
    index: string;
    code: string;
    title: string;
    accent: string;
    tag?: string;
    expanded?: boolean;
    toggleKey?: string;
    content: string;
}): string;
export declare function settingSwitchRowHTML(input: {
    title: string;
    subtitle: string;
    checked: boolean;
    accent: string;
    action: string;
    tag: string;
}): string;
export declare function stepGaugeHTML(input: {
    label: string;
    value: number;
    steps: number[];
    accent: string;
    action: string;
    caption?: string;
    valueLabel?: string;
    stepLabel?: (step: number) => string;
    tag: string;
}): string;
export declare function filterStripHTML(input: {
    selected: "ALL" | "READY" | "OPEN" | "DONE";
    counts: {
        all: number;
        ready: number;
        open: number;
        done: number;
    };
    accent: string;
    action: string;
    doneLabel: string;
}): string;
export interface NextUpTarget {
    id: string;
    title: string;
    progressText: string;
    rewardText: string;
    fraction: number;
}
export declare function nextUpRadarHTML(input: {
    heading: string;
    targets: NextUpTarget[];
    accent: string;
    action?: string;
}): string;
