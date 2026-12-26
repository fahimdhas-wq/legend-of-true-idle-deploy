// SlayerAutomationSection.ts — TS port of Kotlin
// ui/screens/slayer/SlayerAutomationSection.kt: command center, strategy and targets.

import { colors } from "../../theme";
import { idAt } from "../../../core/TierConfig";
import { SlayerState } from "../../../model/GameState";
import {
  commandStatHTML,
  nextActionText,
  SlayerAutomationAction,
  SlayerAutomationStatus,
  statusColor,
  statusLabel,
  strategyBlurb,
  strategyButtonHTML,
  strategyLabel,
  techCardHTML,
  tierBadgeHTML,
  tierStepperHTML,
} from "./SlayerAutomationControls";

export interface SlayerAutomationSectionProps {
  slayer: SlayerState;
  automation: SlayerState["automation"];
  status: SlayerAutomationStatus;
  nextAction: SlayerAutomationAction;
  quickHuntDraft: number;
  globalTargetDraft: number;
  unlockedRank: number;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Slayer command center, strategy, and target selection. */
export function slayerAutomationSectionHTML(props: SlayerAutomationSectionProps): string {
  const {
    slayer,
    automation,
    status,
    nextAction,
    quickHuntDraft,
    globalTargetDraft,
    unlockedRank,
  } = props;

  const stColor = statusColor(status);
  const nextText = nextActionText(nextAction, slayer.tasks);

  const commandCard = techCardHTML(
    "Automation",
    colors.chrome,
    statusLabel(status),
    `
      <div class="slayer-command-box">
        <div class="slayer-command-copy">
          <span class="slayer-meta">AUTOMATION</span>
          <span class="slayer-command-value" style="color:${stColor};">
            ${automation.enabled ? "RUNNING" : "STANDBY"}
          </span>
          <span class="slayer-command-strategy">${esc(strategyLabel(automation.strategy))}</span>
        </div>
        <span class="slayer-badge" style="color:${stColor};">${esc(statusLabel(status))}</span>
      </div>

      <div class="slayer-command-stats">
        ${commandStatHTML("FREE REROLLS", `${slayer.rerollCharges}`, colors.credits)}
        ${commandStatHTML("ACTIONS", `${automation.actionsThisSession}`, colors.chrome)}
        ${commandStatHTML("DIAMONDS SPENT", `${automation.diamondsSpentThisSession}`, colors.mana)}
      </div>

      <div class="slayer-next-action">
        <div class="slayer-next-copy">
          <span class="slayer-meta">NEXT ACTION</span>
          <span class="slayer-next-text" style="color:${nextAction != null ? colors.textPrimary : colors.textSecondary};">
            ${esc(nextText)}
          </span>
        </div>
        <span class="slayer-next-interval">${automation.intervalMs} MS</span>
      </div>

      ${automation.enabled
        ? `<button type="button" class="slayer-command-btn stop" data-slayer-stop
             style="--slayer-accent:${colors.hp};">STOP AUTOMATION</button>`
        : `<button type="button" class="slayer-command-btn" data-slayer-start
             ${status === "NO_TARGET" ? "disabled" : ""}
             style="--slayer-accent:${colors.chrome};">START AUTOMATION</button>`}
      ${status === "NO_TARGET"
        ? `<span class="slayer-warning">SET A TARGET BELOW BEFORE STARTING AUTOMATION.</span>`
        : ""}
    `,
  );

  const strategyCard = techCardHTML(
    "Strategy",
    colors.credits,
    strategyLabel(automation.strategy),
    `
      <span class="slayer-body-text">${esc(strategyBlurb(automation.strategy))}</span>
      <div class="slayer-strategy-list">
        ${strategyButtonHTML("QUICK_HUNT", {
          selected: automation.strategy,
          label: "QUICK HUNT",
          sublabel: "Find one target",
        })}
        ${strategyButtonHTML("MAINTAIN_BOARD", {
          selected: automation.strategy,
          label: "MAINTAIN BOARD",
          sublabel: "Hold all slots",
        })}
        ${strategyButtonHTML("MAXIMUM_RANK", {
          selected: automation.strategy,
          label: "MAXIMUM RANK",
          sublabel: "Highest unlocked tier",
        })}
        ${strategyButtonHTML("CUSTOM", {
          selected: automation.strategy,
          label: "CUSTOM",
          sublabel: "Per-slot targets",
        })}
      </div>
    `,
  );

  const targetBody = targetContent(
    automation.strategy,
    automation,
    quickHuntDraft,
    globalTargetDraft,
    unlockedRank,
  );

  const targetsCard = techCardHTML(
    "Targets",
    colors.mana,
    `CEILING ${idAt(unlockedRank) ?? "?"}`,
    targetBody,
  );

  return `<div class="slayer-automation-section">${commandCard}${strategyCard}${targetsCard}</div>`;
}

function targetContent(
  strategy: SlayerState["automation"]["strategy"],
  automation: SlayerState["automation"],
  quickHuntDraft: number,
  globalTargetDraft: number,
  unlockedRank: number,
): string {
  if (strategy === "QUICK_HUNT") {
    const value = Math.max(0, Math.min(unlockedRank, quickHuntDraft));
    const targetId = idAt(value) ?? "?";
    const isSet = automation.quickHuntTargetRank === value;
    return `
      <span class="slayer-body-text">
        The run stops as soon as one slot holds this tier or better.
      </span>
      ${tierStepperHTML(value, unlockedRank, colors.credits, "slayer_quick_hunt")}
      <button type="button" class="slayer-commit-btn" data-slayer-set-quick="${value}"
        style="--slayer-accent:${colors.credits};">
        ${isSet ? `TARGET SET · ${esc(targetId)}` : `SET TARGET ${esc(targetId)}`}
      </button>`;
  }

  if (strategy === "MAINTAIN_BOARD") {
    const value = Math.max(0, Math.min(unlockedRank, globalTargetDraft));
    return `
      <span class="slayer-body-text">
        Every slot is held at this tier. Individual overrides apply only to Custom.
      </span>
      ${tierStepperHTML(value, unlockedRank, colors.mana, "slayer_global_target")}
      <div class="slayer-btn-row">
        <button type="button" class="slayer-commit-btn" data-slayer-set-global="${value}"
          style="--slayer-accent:${colors.mana};">SET GLOBAL</button>
        <button type="button" class="slayer-commit-btn" data-slayer-clear-global
          ${automation.globalTargetRank >= 0 ? "" : "disabled"}
          style="--slayer-accent:${colors.textSecondary};">CLEAR</button>
      </div>`;
  }

  if (strategy === "MAXIMUM_RANK") {
    return `
      <span class="slayer-body-text">
        Targets are not set by hand. Every slot is held at the highest tier your Slayer level
        can roll, and the target rises automatically on level up.
      </span>
      <div class="slayer-ceiling-row">
        <span class="slayer-meta">CURRENT CEILING</span>
        ${tierBadgeHTML(unlockedRank + 1, idAt(unlockedRank) ?? "?")}
      </div>`;
  }

  // CUSTOM
  const value = Math.max(0, Math.min(unlockedRank, globalTargetDraft));
  return `
    <span class="slayer-body-text">
      Each slot can hold its own tier. Slots without an override use the global target.
    </span>
    ${tierStepperHTML(value, unlockedRank, colors.mana, "slayer_global_target")}
    <div class="slayer-btn-row">
      <button type="button" class="slayer-commit-btn" data-slayer-set-global="${value}"
        style="--slayer-accent:${colors.mana};">SET GLOBAL</button>
      <button type="button" class="slayer-commit-btn" data-slayer-apply-all="${value}"
        style="--slayer-accent:${colors.credits};">APPLY TO ALL</button>
    </div>
    <button type="button" class="slayer-commit-btn muted" data-slayer-clear-slots
      ${automation.slotTargetRanks.some(r => r >= 0) ? "" : "disabled"}
      style="--slayer-accent:${colors.textSecondary};">
      CLEAR INDIVIDUAL OVERRIDES
    </button>`;
}
