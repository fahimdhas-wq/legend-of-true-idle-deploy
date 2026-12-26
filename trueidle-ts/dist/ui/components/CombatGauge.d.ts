import "./components.css";
export declare const GAUGE_HEIGHT = 12;
export declare const THIN_GAUGE_HEIGHT = 7;
export declare const FLUSH_INTERVAL_MS = 1100;
export declare const FLOATER_LIFETIME_MS = 1100;
export declare const MAX_FLOATERS = 5;
export declare const DAMAGE_FLOOR = 0.01;
export declare const HEAL_FLOOR = 0.03;
export declare const RESET_CEILING = 0.5;
export declare const LOW_HEALTH_RATIO = 0.25;
export declare const LOW_SATURATION_BOOST = 1.65;
export declare const COMBAT_GAUGE_CLASS = "combat-gauge sui-root";
export declare const COMBAT_GAUGE_LABEL_CLASS = "combat-gauge-label";
export declare const COMBAT_GAUGE_VALUE_CLASS = "combat-gauge-value";
export declare const COMBAT_GAUGE_RAIL_CLASS = "combat-gauge-rail";
export declare const COMBAT_GAUGE_TRACK_CLASS = "combat-gauge-track";
export declare const COMBAT_GAUGE_FILL_CLASS = "combat-gauge-fill";
export declare const COMBAT_XP_GAUGE_CLASS = "combat-xp-gauge sui-root";
/** One floating damage/heal number drawn above the bar. */
export interface GaugeFloater {
    id: number;
    text: string;
    /** 0..1 position along the fill where the number pops. */
    at: number;
    color: string;
    /** Wall-clock ms, used to retire the floater after FLOATER_LIFETIME_MS. */
    createdAt: number;
}
/**
 * Live effect tracker for a gauge. Mirrors `rememberGaugeFx`:
 * downward deltas accumulate and flush at most once per FLUSH_INTERVAL_MS;
 * heals in the [HEAL_FLOOR, RESET_CEILING] band spawn immediately.
 */
export declare class GaugeFxState {
    reducedMotion: boolean;
    private items;
    private previous;
    private maxValue;
    private fillAt;
    private pendingDamage;
    private nextId;
    private lastFlushAt;
    private shakeUntil;
    constructor(options?: {
        reducedMotion?: boolean;
    });
    get floaters(): readonly GaugeFloater[];
    /** True while a damage flush's 225ms shake window is running. */
    get shaking(): boolean;
    /** Feed the current value and maximum. Call each render/update tick. */
    update(value: number, max: number, now?: number): void;
    /** Advance timers when no value change happened (and retire expired floats). */
    tick(now?: number): void;
    /** Port of `GaugeFxState.spawn`. */
    spawn(text: string, color: string): void;
    dismiss(id: number): void;
    clearEffects(): void;
    private flush;
    private prune;
}
export interface CombatGaugeProps {
    label: string;
    valueText: string;
    /** 0..1; NaN/Infinity are treated as an empty bar. */
    ratio: number;
    color: string;
    /** Optional live effect tracker; omit for static readouts. */
    fx?: GaugeFxState;
    className?: string;
    testId?: string;
}
/**
 * CombatGauge(label, valueText, ratio, color, fx?).
 * The readout is one accessible progressbar; floating numbers are aria-hidden.
 */
export declare function combatGaugeHTML(props: CombatGaugeProps): string;
export interface CombatXpGaugeProps {
    label: string;
    percentText: string;
    ratio: number;
    color: string;
    className?: string;
    testId?: string;
}
/** CombatXpGauge — thin XP strip (label, instrument, percentage). */
export declare function combatXpGaugeHTML(props: CombatXpGaugeProps): string;
