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
};
export function esc(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
export function actionAttrs(action, value) {
    const valuePart = value === undefined ? "" : ` data-settings-value="${esc(value)}"`;
    return ` data-settings-action="${esc(action)}"${valuePart}`;
}
export function sectionBannerHTML(input) {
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
export function rowDividerHTML() {
    return `<div class="settings-row-divider"></div>`;
}
export function consoleChipHTML(input) {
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
export function consoleCardHTML(accent, lit, content, extraClass = "") {
    return `
    <div class="settings-console-card ${lit ? "lit" : ""} ${extraClass}" style="--card-accent:${esc(accent)};">
      ${content}
    </div>
  `;
}
export function consoleHeadlineHTML(title, value, accent) {
    return `
    <div class="settings-console-headline">
      <div class="settings-console-headline-title">${esc(title)}</div>
      <div class="settings-console-headline-value" style="color:${esc(accent)};">${esc(value)}</div>
    </div>
  `;
}
export function boardStatHTML(label, value, accent) {
    return `
    <div class="settings-board-stat">
      <div class="settings-board-stat-label">${esc(label)}</div>
      <div class="settings-board-stat-value" style="color:${esc(accent)};">${esc(value)}</div>
    </div>
  `;
}
export function segmentedMeterHTML(fraction, accent, segments, heightPx = 5) {
    const safeFraction = Number.isFinite(fraction) ? Math.max(0, Math.min(1, fraction)) : 0;
    const lit = Math.round(safeFraction * segments);
    return `
    <div class="settings-segmented-meter" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(safeFraction * 100)}" style="--meter-accent:${esc(accent)};--meter-height:${heightPx}px;">
      ${Array.from({ length: segments }, (_, i) => `<span class="${i < lit ? "lit" : ""}"></span>`).join("")}
    </div>
  `;
}
export function statusChipHTML(text, color) {
    return `
    <span class="settings-status-chip" style="--status-color:${esc(color)};">
      ${esc(text)}
    </span>
  `;
}
export function miniChipHTML(text, accent) {
    return `<span class="settings-mini-chip" style="--mini-accent:${esc(accent)};">${esc(text)}</span>`;
}
export function telemetryPillHTML(label, value, accent) {
    return `
    <div class="settings-telemetry-pill">
      <span>${esc(label)}</span>
      <strong style="color:${esc(accent)};">${esc(value)}</strong>
    </div>
  `;
}
export function consoleModuleHTML(input) {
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
export function settingSwitchRowHTML(input) {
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
export function stepGaugeHTML(input) {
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
export function filterStripHTML(input) {
    const filters = [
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
export function nextUpRadarHTML(input) {
    if (input.targets.length === 0)
        return "";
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
