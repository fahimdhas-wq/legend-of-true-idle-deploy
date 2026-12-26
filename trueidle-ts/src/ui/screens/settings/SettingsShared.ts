// SettingsShared.ts — HTML primitives for the ported Kotlin settings chrome.
// New, additive module. It intentionally does not import SettingsScreen or GameUI.
//
// Every interactive element exposes one uniform event hook:
//   data-settings-action="<action>" [data-settings-value="<value>"]
// The host installs one delegated click listener on `.settings-shell` and maps the
// action/value pair to the existing settings callbacks.

import { colors } from "../../theme";

export const settingsColors = {
  base: colors.base,
  surface: colors.raised,
  variant: colors.card,
  border: colors.border,
  text: colors.textPrimary,
  muted: colors.textSecondary,
  primary: colors.chrome,
  gold: colors.credits,
  teal: colors.mana,
  green: colors.success,
  red: colors.hp,
  warn: colors.warn,
  rank: colors.rank,
  purple: "#A78BFA",
} as const;

export function esc(value: unknown): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function actionAttrs(action: string, value?: string | number): string {
  const valuePart = value === undefined ? "" : ` data-settings-value="${esc(value)}"`;
  return ` data-settings-action="${esc(action)}"${valuePart}`;
}

export function sectionBannerHTML(input: {
  code: string;
  title: string;
  subtitle: string;
  readout: string;
  accent: string;
}): string {
  return `
    <div class="section-banner" style="--accent:${esc(input.accent)};">
      <div class="section-banner-accent"></div>
      <div class="section-banner-text">
        <div class="section-banner-code">${esc(input.code)}</div>
        <div class="section-banner-title">${esc(input.title)}</div>
        <div class="section-banner-sub">${esc(input.subtitle)}</div>
        <div class="section-banner-readout">${esc(input.readout)}</div>
      </div>
    </div>
  `;
}

export function rowDividerHTML(): string {
  return `<div class="settings-row-divider"></div>`;
}

export function consoleChipHTML(input: {
  label: string;
  selected: boolean;
  accent: string;
  action?: string;
  value?: string | number;
  disabled?: boolean;
}): string {
  const action = input.action
    ? actionAttrs(input.action, input.value)
    : ` data-settings-action="noop"`;
  return `
    <button
      class="settings-console-chip ${input.selected ? "selected" : ""}"
      style="--chip-accent:${esc(input.accent)};"
      ${action}
      ${input.disabled ? "disabled" : ""}
      aria-pressed="${input.selected ? "true" : "false"}"
    >${esc(input.label)}</button>
  `;
}

export function consoleCardHTML(
  accent: string,
  lit: boolean,
  content: string,
  extraClass = "",
): string {
  return `
    <div class="settings-console-card ${lit ? "lit" : ""} ${extraClass}" style="--card-accent:${esc(accent)};">
      ${content}
    </div>
  `;
}

export function consoleHeadlineHTML(title: string, value: string, accent: string): string {
  return `
    <div class="settings-console-headline">
      <div class="settings-console-headline-title">${esc(title)}</div>
      <div class="settings-console-headline-value" style="color:${esc(accent)};">${esc(value)}</div>
    </div>
  `;
}

export function boardStatHTML(label: string, value: string, accent: string): string {
  return `
    <div class="settings-board-stat">
      <div class="settings-board-stat-label">${esc(label)}</div>
      <div class="settings-board-stat-value" style="color:${esc(accent)};">${esc(value)}</div>
    </div>
  `;
}

export function segmentedMeterHTML(
  fraction: number,
  accent: string,
  segments: number,
  heightPx = 5,
): string {
  const safeFraction = Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : 0;
  const lit = Math.round(safeFraction * segments);
  return `
    <div class="settings-segmented-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(safeFraction * 100)}" style="--meter-accent:${esc(accent)};--meter-height:${heightPx}px;">
      ${Array.from({ length: segments }, (_, i) => `<span class="${i < lit ? "lit" : ""}"></span>`).join("")}
    </div>
  `;
}

export function statusChipHTML(text: string, color: string): string {
  return `
    <span class="settings-status-chip" style="--status-color:${esc(color)};">
      ${esc(text)}
    </span>
  `;
}

export function miniChipHTML(text: string, accent: string): string {
  return `<span class="settings-mini-chip" style="--mini-accent:${esc(accent)};">${esc(text)}</span>`;
}

export function telemetryPillHTML(label: string, value: string, accent: string): string {
  return `
    <div class="settings-telemetry-pill">
      <span>${esc(label)}</span>
      <strong style="color:${esc(accent)};">${esc(value)}</strong>
    </div>
  `;
}

export function consoleModuleHTML(input: {
  index: string;
  code: string;
  title: string;
  accent: string;
  tag?: string;
  expanded?: boolean;
  toggleKey?: string;
  content: string;
}): string {
  const expanded = input.expanded !== false;
  const head = input.toggleKey
    ? `<button class="module-head settings-module-toggle"${actionAttrs("toggle-module", input.toggleKey)} aria-expanded="${expanded ? "true" : "false"}">`
    : `<div class="module-head">`;
  const close = input.toggleKey ? `</button>` : `</div>`;
  return `
    <div class="settings-module ${expanded ? "expanded" : "collapsed"}" style="--module-accent:${esc(input.accent)};">
      ${head}
        <div class="module-index">${esc(input.index)}</div>
        <div class="module-bar"></div>
        <div class="module-code">${esc(input.code)}</div>
        <div class="module-title">${esc(input.title)}</div>
        ${input.tag ? `<div class="module-tag">${esc(input.tag)}</div>` : ""}
        ${input.toggleKey ? `<div class="settings-module-chevron">${expanded ? "▼" : "▶"}</div>` : ""}
      ${close}
      <div class="settings-module-rule"></div>
      ${expanded ? `<div class="module-body">${input.content}</div>` : ""}
    </div>
  `;
}

export function settingSwitchRowHTML(input: {
  title: string;
  subtitle: string;
  checked: boolean;
  accent: string;
  action: string;
  tag: string;
}): string {
  return `
    <button
      class="switch-row settings-switch-row"
      ${actionAttrs(input.action, input.tag)}
      aria-pressed="${input.checked ? "true" : "false"}"
    >
      <span class="switch-row-info">
        <span class="switch-row-title">${esc(input.title)}</span>
        <span class="switch-row-sub">${esc(input.subtitle)}</span>
      </span>
      <span class="switch-rocker ${input.checked ? "on" : ""}" style="--rocker-color:${esc(input.accent)};" aria-hidden="true">
        <span class="switch-state">${input.checked ? "ON" : "OFF"}</span>
      </span>
    </button>
  `;
}

export function stepGaugeHTML(input: {
  label: string;
  value: number;
  steps: number[];
  accent: string;
  action: string;
  caption?: string;
  valueLabel?: string;
  stepLabel?: (step: number) => string;
  tag: string;
}): string {
  const valueLabel = input.valueLabel ?? String(input.value);
  return `
    <div class="settings-step-gauge">
      <div class="settings-step-gauge-head">
        <div class="settings-step-gauge-label">${esc(input.label)}</div>
        <div class="settings-step-gauge-value" style="color:${esc(input.accent)};">${esc(valueLabel)}</div>
      </div>
      <div class="settings-step-gauge-steps">
        ${input.steps.map((step) => {
          const selected = step === input.value;
          const lit = step <= input.value;
          const label = input.stepLabel ? input.stepLabel(step) : String(step);
          return `
            <button
              class="settings-step-cell ${selected ? "selected" : ""} ${lit ? "lit" : ""}"
              style="--step-accent:${esc(input.accent)};"
              ${actionAttrs(input.action, step)}
              aria-pressed="${selected ? "true" : "false"}"
            >${esc(label)}</button>
          `;
        }).join("")}
      </div>
      ${input.caption ? `<div class="settings-step-gauge-caption">${esc(input.caption)}</div>` : ""}
    </div>
  `;
}

export function filterStripHTML(input: {
  selected: "ALL" | "READY" | "OPEN" | "DONE";
  counts: { all: number; ready: number; open: number; done: number };
  accent: string;
  action: string;
  doneLabel: string;
}): string {
  const filters: Array<[string, "ALL" | "READY" | "OPEN" | "DONE", number]> = [
    ["ALL", "ALL", input.counts.all],
    ["READY", "READY", input.counts.ready],
    ["IN PROGRESS", "OPEN", input.counts.open],
    [input.doneLabel, "DONE", input.counts.done],
  ];
  return `
    <div class="settings-filter-strip">
      ${filters.map(([label, key, count]) => `
        ${consoleChipHTML({
          label: `${label} (${count})`,
          selected: input.selected === key,
          accent: key === "READY" && input.counts.ready > 0 ? settingsColors.gold : input.accent,
          action: input.action,
          value: key,
        })}
      `).join("")}
    </div>
  `;
}

export interface NextUpTarget {
  id: string;
  title: string;
  progressText: string;
  rewardText: string;
  fraction: number;
}

export function nextUpRadarHTML(input: {
  heading: string;
  targets: NextUpTarget[];
  accent: string;
  action?: string;
}): string {
  if (input.targets.length === 0) return "";
  const action = input.action ? actionAttrs(input.action, "OPEN") : "";
  return `
    <div class="settings-next-up-radar" style="--radar-accent:${esc(input.accent)};">
      <button class="settings-next-up-head" ${action || `type="button"`}>
        <span>${esc(input.heading)}</span>
        ${input.action ? `<span class="settings-next-up-jump">SHOW OPEN \u203A</span>` : ""}
      </button>
      ${input.targets.map((target) => `
        <div class="settings-next-up-item">
          <div class="settings-next-up-row">
            <span class="settings-next-up-title">${esc(target.title)}</span>
            <span class="settings-next-up-progress" style="color:${esc(input.accent)};">${Math.floor(target.fraction * 100)}% · ${esc(target.progressText)}</span>
          </div>
          ${segmentedMeterHTML(target.fraction, input.accent, 16, 4)}
          <div class="settings-next-up-reward">${esc(target.rewardText)}</div>
        </div>
      `).join("")}
    </div>
  `;
}
