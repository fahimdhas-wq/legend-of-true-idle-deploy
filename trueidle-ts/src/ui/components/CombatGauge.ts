// CombatGauge.ts — HTML-string port of Kotlin ui/components/CombatGauge.kt
//
// Two instruments share one body:
//   • combatGaugeHTML   — labelled bar with ghost, ticks, glow and optional hit/heal effects
//   • combatXpGaugeHTML — thin one-line XP strip
//
// `GaugeFxState` is the port of `rememberGaugeFx`: feed it the live value/max each
// frame (or on the game tick) and it coalesces damage into floats the same way.

import { colors } from "../theme";
import { short } from "../../core/BigNumberFormatter";
import {
  boostedSaturation,
  clampRatio,
  dataAttrs,
  escapeAttr,
  escapeHtml,
  themeVars,
} from "./render_utils";
import "./components.css";

// Ported constants (CombatGauge.kt).
export const GAUGE_HEIGHT = 12;
export const THIN_GAUGE_HEIGHT = 7;
export const FLUSH_INTERVAL_MS = 1100;
export const FLOATER_LIFETIME_MS = 1100;
export const MAX_FLOATERS = 5;
export const DAMAGE_FLOOR = 0.01;
export const HEAL_FLOOR = 0.03;
export const RESET_CEILING = 0.5;
export const LOW_HEALTH_RATIO = 0.25;
export const LOW_SATURATION_BOOST = 1.65;

export const COMBAT_GAUGE_CLASS = "combat-gauge sui-root";
export const COMBAT_GAUGE_LABEL_CLASS = "combat-gauge-label";
export const COMBAT_GAUGE_VALUE_CLASS = "combat-gauge-value";
export const COMBAT_GAUGE_RAIL_CLASS = "combat-gauge-rail";
export const COMBAT_GAUGE_TRACK_CLASS = "combat-gauge-track";
export const COMBAT_GAUGE_FILL_CLASS = "combat-gauge-fill";
export const COMBAT_XP_GAUGE_CLASS = "combat-xp-gauge sui-root";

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
export class GaugeFxState {
  reducedMotion = false;
  private items: GaugeFloater[] = [];
  private previous = NaN;
  private maxValue = 0;
  private fillAt = 0;
  private pendingDamage = 0;
  private nextId = 1;
  private lastFlushAt = 0;
  private shakeUntil = 0;

  constructor(options?: { reducedMotion?: boolean }) {
    this.reducedMotion = options?.reducedMotion ?? false;
  }

  get floaters(): readonly GaugeFloater[] {
    return this.items;
  }

  /** True while a damage flush's 225ms shake window is running. */
  get shaking(): boolean {
    return this.shakeUntil > 0 && Date.now() < this.shakeUntil;
  }

  /** Feed the current value and maximum. Call each render/update tick. */
  update(value: number, max: number, now: number = Date.now()): void {
    this.maxValue = max;
    this.fillAt = max > 0 ? value / max : 0;
    const previous = this.previous;
    this.previous = value;
    if (!Number.isFinite(previous) || this.reducedMotion) return;

    const delta = value - previous;
    if (delta < 0) {
      this.pendingDamage += -delta;
    } else if (max > 0 && delta >= max * HEAL_FLOOR && delta <= max * RESET_CEILING) {
      this.spawn(`+${short(delta)}`, colors.success);
    }
    this.flush(now);
  }

  /** Advance timers when no value change happened (and retire expired floats). */
  tick(now: number = Date.now()): void {
    this.flush(now);
    this.prune(now);
  }

  /** Port of `GaugeFxState.spawn`. */
  spawn(text: string, color: string): void {
    if (this.reducedMotion) return;
    const at = Math.max(0.03, Math.min(0.72, this.fillAt));
    this.items.push({
      id: this.nextId++,
      text,
      at,
      color,
      createdAt: Date.now(),
    });
    while (this.items.length > MAX_FLOATERS) this.items.shift();
  }

  dismiss(id: number): void {
    this.items = this.items.filter((f) => f.id !== id);
  }

  clearEffects(): void {
    this.items = [];
    this.pendingDamage = 0;
    this.shakeUntil = 0;
  }

  private flush(now: number): void {
    if (this.reducedMotion) return;
    if (this.lastFlushAt === 0) {
      this.lastFlushAt = now;
      this.prune(now);
      return;
    }
    if (now - this.lastFlushAt < FLUSH_INTERVAL_MS) return;
    this.lastFlushAt = now;
    const max = this.maxValue;
    const pending = this.pendingDamage;
    if (max <= 0) {
      this.pendingDamage = 0;
    } else if (pending >= max * DAMAGE_FLOOR) {
      this.spawn(`-${short(pending)}`, colors.hp);
      this.pendingDamage = 0;
      this.shakeUntil = now + 225;
    }
    this.prune(now);
  }

  private prune(now: number): void {
    this.items = this.items.filter((f) => now - f.createdAt < FLOATER_LIFETIME_MS);
  }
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

function floaterLayerHTML(fx: GaugeFxState): string {
  if (fx.floaters.length === 0) return "";
  const spans = fx.floaters
    .map(
      (f) =>
        `<span class="combat-gauge-floater" data-gauge-floater="${f.id}" ` +
        `style="left:${(f.at * 100).toFixed(2)}%;color:${escapeAttr(f.color)}">` +
        `${escapeHtml(f.text)}</span>`,
    )
    .join("");
  return `<div class="combat-gauge-floaters" aria-hidden="true">${spans}</div>`;
}

function gaugeBarHTML(
  fill: number,
  color: string,
  options: { ghost?: number; low?: boolean; ticks?: boolean; thin?: boolean },
): string {
  const ghost = options.ghost ?? fill;
  const low = options.low ?? false;
  const activeColor = low ? boostedSaturation(color, LOW_SATURATION_BOOST) : color;
  const railClass = options.thin ? "combat-gauge-rail combat-gauge-rail--thin" : "combat-gauge-rail";
  return `
    <div class="${railClass}" style="--gauge-color:${escapeAttr(activeColor)}">
      <div class="combat-gauge-track">
        <div class="combat-gauge-ghost" style="width:${(ghost * 100).toFixed(2)}%"></div>
        <div class="combat-gauge-fill" style="width:${(fill * 100).toFixed(2)}%">
          <div class="combat-gauge-flow"></div>
          <div class="combat-gauge-cap"></div>
        </div>
        ${options.ticks ? '<div class="combat-gauge-ticks"></div>' : ""}
        <div class="combat-gauge-gloss"></div>
      </div>
    </div>`;
}

/**
 * CombatGauge(label, valueText, ratio, color, fx?).
 * The readout is one accessible progressbar; floating numbers are aria-hidden.
 */
export function combatGaugeHTML(props: CombatGaugeProps): string {
  const ratio = clampRatio(props.ratio);
  const low = ratio > 0.001 && ratio < LOW_HEALTH_RATIO;
  const className = props.className ? ` ${props.className}` : "";
  const shakeClass = props.fx?.shaking ? " is-shaking" : "";
  const fxLayer = props.fx ? floaterLayerHTML(props.fx) : "";
  return `
    <div class="${COMBAT_GAUGE_CLASS}${low ? " is-low" : ""}${shakeClass}${className}"
         style="${themeVars()}"${dataAttrs({ testid: props.testId })}
         role="progressbar" aria-label="${escapeAttr(`${props.label} ${props.valueText}`)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${ratio.toFixed(3)}"
         data-gauge-ratio="${ratio.toFixed(3)}" data-gauge-low="${low}">
      <div class="combat-gauge-head">
        <span class="combat-gauge-label">${escapeHtml(props.label)}</span>
        <span class="combat-gauge-value">${escapeHtml(props.valueText)}</span>
      </div>
      <div style="position:relative">
        ${gaugeBarHTML(ratio, props.color, { low, ticks: true })}
        ${fxLayer}
      </div>
    </div>`;
}

export interface CombatXpGaugeProps {
  label: string;
  percentText: string;
  ratio: number;
  color: string;
  className?: string;
  testId?: string;
}

/** CombatXpGauge — thin XP strip (label, instrument, percentage). */
export function combatXpGaugeHTML(props: CombatXpGaugeProps): string {
  const ratio = clampRatio(props.ratio);
  const className = props.className ? ` ${props.className}` : "";
  return `
    <div class="${COMBAT_XP_GAUGE_CLASS}${className}"
         style="${themeVars()}"${dataAttrs({ testid: props.testId })}
         role="progressbar" aria-label="${escapeAttr(`${props.label} ${props.percentText}`)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${ratio.toFixed(3)}">
      <span class="combat-xp-gauge-label">${escapeHtml(props.label)}</span>
      <div class="combat-xp-gauge-rail" style="--gauge-color:${escapeAttr(props.color)}">
        ${gaugeBarHTML(ratio, props.color, { ghost: ratio, ticks: false, thin: true })}
      </div>
      <span class="combat-xp-gauge-percent" style="color:${escapeAttr(props.color)}">${escapeHtml(props.percentText)}</span>
    </div>`;
}
