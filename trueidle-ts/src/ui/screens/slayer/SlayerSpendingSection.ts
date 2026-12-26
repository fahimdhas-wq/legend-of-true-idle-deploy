// SlayerSpendingSection.ts — TS port of Kotlin
// ui/screens/slayer/SlayerSpendingSection.kt: currency rules and advanced limits.

import { colors } from "../../theme";
import { SlayerAutomationSettings } from "../../../model/GameState";
import {
  budgetStepperHTML,
  BUDGET_STEPS,
  intervalStepperHTML,
  techCardHTML,
  toggleRowHTML,
} from "./SlayerAutomationControls";

export interface SlayerSpendingSectionProps {
  automation: SlayerAutomationSettings;
  advancedOpen: boolean;
}

/** Slayer currency controls and advanced automation limits. */
export function slayerSpendingSectionHTML(props: SlayerSpendingSectionProps): string {
  const { automation, advancedOpen } = props;

  const tag = automation.allowGoldSpending || automation.autoCompleteWithDiamonds
    ? "SPENDING ENABLED"
    : "FREE ONLY";

  const advanced = advancedOpen
    ? `
      <div class="slayer-advanced-limits">
        ${budgetStepperHTML("GOLD RESERVE", automation.goldReserve, BUDGET_STEPS, colors.credits, "goldReserve")}
        ${budgetStepperHTML("GOLD PER ACTION", automation.goldBudgetPerAction, BUDGET_STEPS, colors.credits, "goldBudgetPerAction")}
        ${budgetStepperHTML("DIAMOND RESERVE", automation.diamondReserve, BUDGET_STEPS, colors.chrome, "diamondReserve")}
        ${budgetStepperHTML("DIAMONDS PER CONTRACT", automation.diamondBudgetPerContract, BUDGET_STEPS, colors.chrome, "diamondBudgetPerContract")}
        ${budgetStepperHTML("DIAMONDS PER SESSION", automation.diamondSessionBudget, BUDGET_STEPS, colors.chrome, "diamondSessionBudget")}
        ${intervalStepperHTML(automation.intervalMs)}
        <span class="slayer-meta">
          A budget of 0 means no cap. The engine takes at most one action per interval,
          so a speed multiplier cannot drain a purse in one frame.
        </span>
      </div>`
    : "";

  const body = `
    <span class="slayer-body-text">
      Free reroll charges are always spent first. Credits and diamonds are only spent after
      you enable them, and the reserves and budgets below are hard limits.
    </span>
    <div class="slayer-toggle-list">
      ${toggleRowHTML(
        "AUTO REROLL",
        "Reroll contracts below their target.",
        automation.autoReroll,
        colors.credits,
        "autoReroll",
      )}
      ${toggleRowHTML(
        "FREE CHARGES FIRST",
        "Always on. Banked charges are spent before any currency.",
        true,
        colors.success,
        "freeChargesFirst",
        false,
      )}
      ${toggleRowHTML(
        "SPEND GOLD",
        "Pay the escalating credit price when no free charge is banked.",
        automation.allowGoldSpending,
        colors.credits,
        "allowGoldSpending",
      )}
      ${toggleRowHTML(
        "AUTO-COMPLETE WITH DIAMONDS",
        "Buy open contracts out and pay their bounty automatically.",
        automation.autoCompleteWithDiamonds,
        colors.chrome,
        "autoCompleteWithDiamonds",
      )}
    </div>
    <div class="slayer-advanced-head">
      <span class="slayer-label">ADVANCED LIMITS</span>
      <button type="button" class="slayer-commit-btn narrow" data-slayer-advanced-toggle
        style="--slayer-accent:${colors.mana};">${advancedOpen ? "HIDE" : "SHOW"}</button>
    </div>
    ${advanced}`;

  return `<div class="slayer-spending-section">
    ${techCardHTML("Spending limits", colors.chrome, tag, body)}
  </div>`;
}
