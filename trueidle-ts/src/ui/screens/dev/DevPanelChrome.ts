// DevPanelChrome.ts — presentational primitives for the TypeScript dev panel.
// Port of Kotlin `DevPanelChrome.kt`. Plain functions returning HTML strings:
// no framework, no mutable module state, no engine calls.

import { short as fmtShort } from "../../../core/BigNumberFormatter";
import { dataAttrs, escapeHtml } from "../../components/render_utils";
import { colors } from "../../theme";

export type DevAttrValue = string | number | boolean | null | undefined;
export type DevParams = Record<string, DevAttrValue>;

/** Accent tokens mapped to the shared web palette. */
export const devAccents = {
  gold: colors.credits,
  green: colors.success,
  red: colors.danger,
  teal: colors.mana,
  blue: colors.shield,
  purple: "#C084FC",
  light: colors.textPrimary,
  muted: colors.textSecondary,
  border: colors.border,
} as const;

/** Kotlin `devActionTag(label)`: stable-ish test tags mirrored on each control. */
export function devActionTag(label: string): string {
  return "dev_action_" + label
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Build the delegated-event attributes. `data-dev-action` is always emitted;
 * `params` keys must be full `data-*` names (for example `"dev-kind"`).
 */
export function devActionAttrs(action: string, params: DevParams = {}): string {
  return dataAttrs({ "dev-action": action, ...params });
}

export function devSectionTitleHTML(label: string): string {
  return `<div class="dev-section-title">▸ ${escapeHtml(label)}</div>`;
}

export function devReadoutHTML(label: string, value: string): string {
  return `
    <div class="dev-readout">
      <span class="dev-readout-label">${escapeHtml(label)}</span>
      <span class="dev-readout-value">${escapeHtml(value)}</span>
    </div>`;
}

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

export function devActionButtonHTML(spec: DevButtonSpec): string {
  const accent = spec.accent ?? devAccents.light;
  const tag = spec.tag ?? devActionTag(spec.label);
  const classes = `dev-btn dev-action-btn${spec.active ? " dev-btn-active" : ""}`;
  return `<button type="button" class="${classes}" style="--dev-accent:${escapeHtml(accent)};"
    ${devActionAttrs(spec.action, spec.params)}
    data-dev-tag="${escapeHtml(tag)}"
    title="${escapeHtml(spec.label)}">${escapeHtml(spec.label)}</button>`;
}

export function devSmallButtonHTML(spec: DevButtonSpec): string {
  const accent = spec.accent ?? devAccents.light;
  const tag = spec.tag ?? devActionTag(spec.label);
  return `<button type="button" class="dev-small-btn" style="--dev-accent:${escapeHtml(accent)};"
    ${devActionAttrs(spec.action, spec.params)}
    data-dev-tag="${escapeHtml(tag)}"
    title="${escapeHtml(spec.label)}">${escapeHtml(spec.label)}</button>`;
}

/** Kotlin `DevRowGrid`: wraps action buttons into N columns. */
export function devActionGridHTML(
  items: DevButtonSpec[],
  options: { accent?: string; columns?: number } = {},
): string {
  const columns = Math.max(1, options.columns ?? 2);
  const buttons = items.map(item => devActionButtonHTML({
    accent: options.accent,
    ...item,
  })).join("");
  return `<div class="dev-grid" style="--dev-grid-cols:${columns};">${buttons}</div>`;
}

export interface DevChoiceSpec {
  label: string;
  active: boolean;
  action: string;
  params?: DevParams;
  accent?: string;
  tag?: string;
}

/** Tab rail / quantity / speed chooser row. */
export function devChoiceRowHTML(
  items: DevChoiceSpec[],
  options: { columns?: number; variant?: "tabs" | "chips" } = {},
): string {
  const columns = options.columns ?? items.length;
  const classes = `dev-choice-row${options.variant === "tabs" ? " dev-tab-rail" : ""}`;
  const buttons = items.map(item => {
    const accent = item.accent ?? devAccents.gold;
    return `<button type="button" class="dev-choice${item.active ? " dev-choice-active" : ""}"
      style="--dev-accent:${escapeHtml(accent)};"
      aria-pressed="${item.active ? "true" : "false"}"
      ${devActionAttrs(item.action, item.params)}
      data-dev-tag="${escapeHtml(item.tag ?? devActionTag(item.label))}">${escapeHtml(item.label)}</button>`;
  }).join("");
  return `<div class="${classes}" style="--dev-choice-cols:${columns};">${buttons}</div>`;
}

export interface DevToggleSpec {
  label: string;
  active: boolean;
  action: string;
  params?: DevParams;
  tag?: string;
}

export function devToggleTileHTML(spec: DevToggleSpec): string {
  const tag = spec.tag ?? devActionTag(spec.label);
  return `<button type="button" class="dev-toggle${spec.active ? " dev-toggle-on" : ""}"
    aria-pressed="${spec.active ? "true" : "false"}"
    ${devActionAttrs(spec.action, { ...spec.params, "dev-active": spec.active ? "true" : "false" })}
    data-dev-tag="${escapeHtml(tag)}">
    <span class="dev-toggle-label">${escapeHtml(spec.label)}</span>
    <span class="dev-toggle-state">${spec.active ? "ON" : "OFF"}</span>
  </button>`;
}

export function devToggleGridHTML(items: DevToggleSpec[], columns = 2): string {
  const tiles = items.map(devToggleTileHTML).join("");
  return `<div class="dev-grid dev-toggle-grid" style="--dev-grid-cols:${Math.max(1, columns)};">${tiles}</div>`;
}

export const DEV_CURRENCIES: readonly string[] = [
  "GOLD", "DIAMONDS", "FAITH", "BONES", "SLAYER", "TALENT",
];

interface CurrencyButtons {
  buttons: Array<{ label: string; amount: number | "MAX"; tag: string }>;
}

function currencyButtons(kind: string): CurrencyButtons {
  if (kind === "GOLD") {
    return { buttons: [
      { label: "+100M", amount: 100_000_000, tag: "dev_add_100m_GOLD" },
      { label: "+10B", amount: 10_000_000_000, tag: "dev_add_10b_GOLD" },
      { label: "+1T", amount: 1_000_000_000_000, tag: "dev_add_1t_GOLD" },
    ] };
  }
  if (kind === "DIAMONDS") {
    return { buttons: [
      { label: "+100K", amount: 100_000, tag: "dev_add_100k_DIAMONDS" },
      { label: "+10M", amount: 10_000_000, tag: "dev_add_10m_DIAMONDS" },
      { label: "+1B", amount: 1_000_000_000, tag: "dev_add_1b_DIAMONDS" },
    ] };
  }
  if (kind === "FAITH" || kind === "BONES") {
    return { buttons: [
      { label: "+100K", amount: 100_000, tag: `dev_add_100k_${kind}` },
      { label: "+1M", amount: 1_000_000, tag: `dev_add_1m_${kind}` },
      { label: "MAX", amount: "MAX", tag: `dev_max_${kind}` },
    ] };
  }
  return { buttons: [
    { label: "+100", amount: 100, tag: `dev_add_100_${kind}` },
    { label: "+10K", amount: 10_000, tag: `dev_add_10k_${kind}` },
    { label: "MAX", amount: "MAX", tag: `dev_max_${kind}` },
  ] };
}

function currencyAccent(kind: string): string {
  if (kind === "DIAMONDS") return devAccents.purple;
  if (kind === "FAITH") return devAccents.teal;
  if (kind === "BONES") return devAccents.gold;
  return devAccents.light;
}

/** Port of Kotlin `DevCurrencyRow`. */
export function devCurrencyRowHTML(kind: string, value: number): string {
  const accent = currencyAccent(kind);
  const { buttons } = currencyButtons(kind);
  const html = buttons.map(button => {
    if (button.amount === "MAX") {
      return devSmallButtonHTML({
        label: button.label,
        action: "max-currency",
        params: { "dev-kind": kind },
        accent,
        tag: button.tag,
      });
    }
    return devSmallButtonHTML({
      label: button.label,
      action: "add-currency",
      params: { "dev-kind": kind, "dev-amount": button.amount },
      accent,
      tag: button.tag,
    });
  }).join("");
  return `
    <div class="dev-currency-row">
      <span class="dev-currency-name">${escapeHtml(kind)}</span>
      <span class="dev-currency-value">${escapeHtml(fmtShort(value))}</span>
      <span class="dev-currency-buttons">${html}</span>
    </div>`;
}
