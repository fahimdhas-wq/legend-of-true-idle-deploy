// SlayerAutomationControls.ts — TS port of Kotlin
// ui/screens/slayer/SlayerAutomationControls.kt. Shared labels, steppers and rows.
import { colors } from "../../theme";
import { fmtShort } from "../../../core/format";
import { colorHex, idAt as tierIdAt } from "../../../core/TierConfig";
/** Kotlin SlayerAutomationControls.INTERVAL_STEPS. */
export const INTERVAL_STEPS = [200, 250, 500, 750, 1000, 1500, 2000, 3000, 5000];
/** Kotlin SlayerSpendingSection.BUDGET_STEPS. 0 is always "no cap". */
export const BUDGET_STEPS = [0, 5, 10, 25, 50, 100, 250, 500, 1000, 5000];
export function statusLabel(status) {
    switch (status) {
        case "OFF": return "Stopped";
        case "RUNNING": return "Running";
        case "TARGET_SECURED": return "Target found";
        case "NO_TARGET": return "Choose a target";
        case "NOTHING_ENABLED": return "No rules enabled";
        case "BLOCKED_GOLD": return "Gold limit reached";
        case "BLOCKED_DIAMONDS": return "Diamond limit reached";
    }
}
export function statusColor(status) {
    switch (status) {
        case "RUNNING": return colors.success;
        case "TARGET_SECURED": return colors.credits;
        case "OFF":
        case "NO_TARGET":
        case "NOTHING_ENABLED":
            return colors.textSecondary;
        case "BLOCKED_GOLD":
        case "BLOCKED_DIAMONDS":
            return colors.hp;
    }
}
export function strategyLabel(strategy) {
    switch (strategy) {
        case "QUICK_HUNT": return "QUICK HUNT";
        case "MAINTAIN_BOARD": return "MAINTAIN BOARD";
        case "MAXIMUM_RANK": return "MAXIMUM RANK";
        case "CUSTOM": return "CUSTOM";
    }
}
export function strategyBlurb(strategy) {
    switch (strategy) {
        case "QUICK_HUNT":
            return "Reroll until one contract reaches your chosen tier, then stop.";
        case "MAINTAIN_BOARD":
            return "Keep every contract at or above one shared target tier.";
        case "MAXIMUM_RANK":
            return "Keep every contract at the highest tier currently available to your level.";
        case "CUSTOM":
            return "Choose a different minimum tier for each contract slot.";
    }
}
/** Reads a decision as the short "what happens next" line in the Command Center. */
export function nextActionText(action, tasks) {
    if (action == null)
        return "No action needed";
    if (action.kind === "quick")
        return "Target found · stopping";
    const index = tasks.findIndex(t => t.id === action.taskId);
    if (action.kind === "reroll") {
        return `SLOT ${String(index + 1).padStart(2, "0")} · REROLL`;
    }
    return `Slot ${index + 1} · Complete for ${action.cost} diamonds`;
}
function esc(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
/** TierBadge: coloured ordinal chip used by the slayer cards. */
export function tierBadgeHTML(ordinal, label) {
    const color = colorHex(label);
    return `<span class="slayer-tier-badge" style="border-color:${color};color:${color};">${esc(label)}</span>`;
}
export function commandStatHTML(label, value, color) {
    return `
    <div class="slayer-command-stat">
      <span class="slayer-command-label">${esc(label)}</span>
      <span class="slayer-command-value" style="color:${color};">${esc(value)}</span>
    </div>`;
}
/**
 * Strategy picker button. Kotlin takes the whole selected strategy; TS emits the
 * same data attribute consumed by GameUI.bindSlayerEvents.
 */
export function strategyButtonHTML(strategy, options) {
    const active = strategy === options.selected;
    const tone = active ? colors.chrome : colors.textSecondary;
    return `
    <button type="button" class="slayer-strategy-btn${active ? " active" : ""}"
      data-slayer-strategy="${strategy}" style="--slayer-accent:${tone};">
      <span class="slayer-strategy-label">${esc(options.label)}</span>
      <span class="slayer-strategy-sub">${esc(options.sublabel)}</span>
    </button>`;
}
/**
 * TierStepper — emits draft changes only, matching the Kotlin "+/-" draft
 * semantics; the caller commits with a SET button.
 */
export function tierStepperHTML(value, maxRank, accent, tagPrefix) {
    const id = tierIdLabel(value);
    return `
    <div class="slayer-tier-stepper">
      <button type="button" class="slayer-step-btn" data-slayer-tier-step="${tagPrefix}:down"
        style="--slayer-accent:${accent};">−</button>
      <div class="slayer-tier-center">
        <span class="slayer-meta">TARGET TIER</span>
        <span class="slayer-tier-line">
          ${tierBadgeHTML(value + 1, id)}
          <span class="slayer-tier-count" style="color:${accent};">${value + 1}/${maxRank + 1}</span>
        </span>
      </div>
      <button type="button" class="slayer-step-btn" data-slayer-tier-step="${tagPrefix}:up"
        style="--slayer-accent:${accent};">+</button>
    </div>`;
}
function tierIdLabel(rank) {
    return tierIdAt(rank) ?? "?";
}
/** ToggleRow — dark bordered row with a switch. Disabled rows mirror Kotlin. */
export function toggleRowHTML(label, detail, checked, accent, dataAttr, enabled = true) {
    return `
    <div class="slayer-toggle-row">
      <div class="slayer-toggle-copy">
        <span class="slayer-toggle-label" style="color:${enabled ? colors.textPrimary : colors.textSecondary};">${esc(label)}</span>
        <span class="slayer-toggle-detail" style="color:${checked ? accent : colors.textSecondary};">${esc(detail)}</span>
      </div>
      <button type="button" class="slayer-switch${checked ? " on" : ""}" ${enabled ? "" : "disabled"}
        data-slayer-toggle="${dataAttr}" aria-pressed="${checked}"
        style="--slayer-accent:${accent};">
        <span class="slayer-switch-knob"></span>
      </button>
    </div>`;
}
/**
 * BudgetStepper. Kotlin indexes the ladder to the first step >= value; the
 * steppers move to the neighbouring ladder rung.
 */
export function budgetStepperHTML(label, value, steps, accent, dataAttr) {
    const index = stepIndex(steps, value);
    return `
    <div class="slayer-stepper-row">
      <div class="slayer-stepper-copy">
        <span class="slayer-meta">${esc(label)}</span>
        <span class="slayer-stepper-value" style="color:${accent};">${value <= 0 ? "NO CAP" : esc(fmtShort(value))}</span>
      </div>
      <div class="slayer-stepper-actions">
        <button type="button" class="slayer-step-btn small" data-slayer-budget="${dataAttr}:down"
          ${index > 0 ? "" : "disabled"} style="--slayer-accent:${accent};">−</button>
        <button type="button" class="slayer-step-btn small" data-slayer-budget="${dataAttr}:up"
          ${index < steps.length - 1 ? "" : "disabled"} style="--slayer-accent:${accent};">+</button>
      </div>
    </div>`;
}
export function intervalStepperHTML(value) {
    const index = stepIndex(INTERVAL_STEPS, value);
    return `
    <div class="slayer-stepper-row">
      <div class="slayer-stepper-copy">
        <span class="slayer-meta">ACTION INTERVAL</span>
        <span class="slayer-stepper-value" style="color:${colors.mana};">${value} MS</span>
      </div>
      <div class="slayer-stepper-actions">
        <button type="button" class="slayer-step-btn small" data-slayer-interval="down"
          ${index > 0 ? "" : "disabled"} style="--slayer-accent:${colors.mana};">−</button>
        <button type="button" class="slayer-step-btn small" data-slayer-interval="up"
          ${index < INTERVAL_STEPS.length - 1 ? "" : "disabled"} style="--slayer-accent:${colors.mana};">+</button>
      </div>
    </div>`;
}
/** First ladder rung >= value, or the last rung when none qualifies. */
export function stepIndex(steps, value) {
    const found = steps.findIndex(s => s >= value);
    return found < 0 ? steps.length - 1 : found;
}
/** TechCard — the slayer port's shared card frame (Kotlin ui.components.TechCard). */
export function techCardHTML(title, accent, tag, body) {
    return `
    <section class="slayer-card" style="--slayer-card-accent:${accent};">
      <header class="slayer-card-head">
        <span class="slayer-card-bar" style="background:${accent};"></span>
        <h3 class="slayer-card-title">${esc(title)}</h3>
        <span class="slayer-card-tag" style="color:${accent};">${esc(tag)}</span>
      </header>
      <div class="slayer-card-body">${body}</div>
    </section>`;
}
/** Shared .slayer-screen CSS class names used across the port. */
export const SLAYER_CLASS = "slayer-screen";
