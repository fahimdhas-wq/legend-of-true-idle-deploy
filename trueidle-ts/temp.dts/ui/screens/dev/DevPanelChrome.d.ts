export type DevAttrValue = string | number | boolean | null | undefined;
export type DevParams = Record<string, DevAttrValue>;
/** Accent tokens mapped to the shared web palette. */
export declare const devAccents: {
    readonly gold: string;
    readonly green: string;
    readonly red: string;
    readonly teal: string;
    readonly blue: string;
    readonly purple: "#C084FC";
    readonly light: string;
    readonly muted: string;
    readonly border: string;
};
/** Kotlin `devActionTag(label)`: stable-ish test tags mirrored on each control. */
export declare function devActionTag(label: string): string;
/**
 * Build the delegated-event attributes. `data-dev-action` is always emitted;
 * `params` keys must be full `data-*` names (for example `"dev-kind"`).
 */
export declare function devActionAttrs(action: string, params?: DevParams): string;
export declare function devSectionTitleHTML(label: string): string;
export declare function devReadoutHTML(label: string, value: string): string;
export interface DevButtonSpec {
    label: string;
    /** Event id emitted as `data-dev-action`. */
    action: string;
    /** Extra delegated-event parameters, keyed by full `data-*` names. */
    params?: DevParams;
    accent?: string;
    /** Mirrors Kotlin `testTag`; defaults to `devActionTag(label)`. */
    tag?: string;
    active?: boolean;
}
export declare function devActionButtonHTML(spec: DevButtonSpec): string;
export declare function devSmallButtonHTML(spec: DevButtonSpec): string;
/** Kotlin `DevRowGrid`: wraps action buttons into N columns. */
export declare function devActionGridHTML(items: DevButtonSpec[], options?: {
    accent?: string;
    columns?: number;
}): string;
export interface DevChoiceSpec {
    label: string;
    active: boolean;
    action: string;
    params?: DevParams;
    accent?: string;
    tag?: string;
}
/** Tab rail / quantity / speed chooser row. */
export declare function devChoiceRowHTML(items: DevChoiceSpec[], options?: {
    columns?: number;
    variant?: "tabs" | "chips";
}): string;
export interface DevToggleSpec {
    label: string;
    active: boolean;
    action: string;
    params?: DevParams;
    tag?: string;
}
export declare function devToggleTileHTML(spec: DevToggleSpec): string;
export declare function devToggleGridHTML(items: DevToggleSpec[], columns?: number): string;
export declare const DEV_CURRENCIES: readonly string[];
/** Port of Kotlin `DevCurrencyRow`. */
export declare function devCurrencyRowHTML(kind: string, value: number): string;
