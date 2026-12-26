// SlayerScreen.ts — TS port of Kotlin ui/screens/SlayerScreen.kt.
// Contract list, automation command center, spending rules and mastery.

import { GameState } from "../../model/GameState";
import { colors } from "../theme";
import { fmtShort } from "../../core/format";
import { rankOf } from "../../core/TierConfig";
import * as slayerMath from "../../core/SlayerMath";
import * as xpCurves from "../../core/XpCurves";
import { nextActionText, SlayerAutomationAction, SlayerAutomationStatus, statusLabel, strategyLabel, techCardHTML } from "./slayer/SlayerAutomationControls";
import { slayerAutomationSectionHTML } from "./slayer/SlayerAutomationSection";
import { slayerSpendingSectionHTML } from "./slayer/SlayerSpendingSection";
import { slayerTaskCardHTML } from "./slayer/SlayerTaskCard";

export interface SlayerSlotPlan {
  index: number;
  taskId: string;
  tierRank: number;
  targetRank: number;
  isCompleted: boolean;
  needsReroll: boolean;
  targetMet: boolean;
}

export interface SlayerUiState {
  quickHuntDraft: number | null;
  globalTargetDraft: number | null;
  advancedOpen: boolean;
}

export const initialSlayerUiState: SlayerUiState = {
  quickHuntDraft: null,
  globalTargetDraft: null,
  advancedOpen: false,
};

export interface SlayerScreenProps {
  state: GameState;
  ui: SlayerUiState;
  /** Engine.slayerAutomationStatus() — the policy decision for the command center. */
  status: SlayerAutomationStatus;
  /** Engine.nextSlayerAutomationAction(0). */
  nextAction: SlayerAutomationAction;
  /** Engine.slotPlans(). */
  plans: SlayerSlotPlan[];
  /** Engine.rerollCostNow(). */
  nextRerollCost: number;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function slayerScreenHTML(props: SlayerScreenProps): string {
  const { state, ui, status, nextAction, plans, nextRerollCost } = props;
  const slayer = state.slayer;
  const automation = slayer.automation;

  const reqXp = xpCurves.slayer(slayer.lvl);
  const tasks = slayer.tasks.length > 0 ? slayer.tasks : [slayer.currentTask];
  const unlockedRank = slayerMath.maxTierRankForLevel(slayer.lvl);
  const missionSlots = slayerMath.maxTasksForLevel(slayer.lvl);

  const nextSlot = slayerMath.nextTaskSlotLevel(slayer.lvl);
  const slotNote = nextSlot != null
    ? `You hold ${missionSlots} active mission ${missionSlots === 1 ? "slot" : "slots"}. ` +
      `Slayer LV ${nextSlot} unlocks another slot (max ${slayerMath.MAX_TASKS}). Every active mission ` +
      "takes full credit from every kill."
    : `All ${slayerMath.MAX_TASKS} mission slots are unlocked. Every active mission takes full ` +
      "credit from every kill.";

  const canAffordReroll = slayer.rerollCharges > 0 || state.player.gold >= nextRerollCost;
  const rerollLabel = slayer.rerollCharges > 0
    ? `REROLL (${slayer.rerollCharges} FREE)`
    : `REROLL ${fmtShort(nextRerollCost)} CR`;
  const pityProgress = Math.max(0, Math.min(1, slayer.bonusPity / slayerMath.REROLL_PITY));

  const quickHuntDraft = ui.quickHuntDraft
    ?? (automation.quickHuntTargetRank >= 0 ? automation.quickHuntTargetRank : unlockedRank);
  const globalTargetDraft = ui.globalTargetDraft
    ?? (automation.globalTargetRank >= 0 ? automation.globalTargetRank : unlockedRank);

  const banner = `
    <header class="slayer-banner">
      <div class="slayer-banner-copy">
        <span class="slayer-banner-code">SLAYER</span>
        <h2 class="slayer-banner-title">Contracts</h2>
        <span class="slayer-banner-sub">
          ${tasks.length} active · ${esc(strategyLabel(automation.strategy))}
        </span>
      </div>
      <span class="slayer-banner-readout">${slayer.slayerPoints} PTS</span>
    </header>`;

  const experienceCard = techCardHTML(
    "Experience",
    colors.hp,
    `LVL ${slayer.lvl}`,
    `
      <span class="slayer-meta">SLAYER EXPERIENCE</span>
      <div class="slayer-xp-row">
        <span class="slayer-xp-level">LV ${slayer.lvl}</span>
        <span class="slayer-xp-value">${esc(fmtShort(slayer.xp))} / ${esc(fmtShort(reqXp))}</span>
      </div>
      <div class="slayer-progress-track">
        <div class="slayer-progress-fill"
          style="width:${reqXp > 0 ? Math.max(0, Math.min(100, (slayer.xp / reqXp) * 100)) : 0}%;background:${colors.success};"></div>
      </div>`,
  );

  const automationSection = slayerAutomationSectionHTML({
    slayer,
    automation,
    status,
    nextAction,
    quickHuntDraft,
    globalTargetDraft,
    unlockedRank,
  });

  const spendingSection = slayerSpendingSectionHTML({
    automation,
    advancedOpen: ui.advancedOpen,
  });

  const guaranteed = slayer.bonusPity + 1 >= slayerMath.REROLL_PITY;
  const rerollCard = techCardHTML(
    "Reroll",
    colors.credits,
    slayer.rerollCharges > 0
      ? `${slayer.rerollCharges} FREE ROLLS`
      : `${fmtShort(nextRerollCost)} CR / ROLL`,
    `
      <span class="slayer-body-text">
        Every completed contract banks one free reroll (max ${slayerMath.MAX_REROLL_CHARGES}).
        A reroll rolls from the replaced contract's tier upward, so it can never hand back a
        cheaper bounty, and a special-spoils contract is guaranteed after
        ${slayerMath.REROLL_PITY} rolls without one.
      </span>
      <div class="slayer-reroll-stats">
        <div class="slayer-reward-col">
          <span class="slayer-meta">FREE CHARGES</span>
          <span class="slayer-reroll-value" style="color:${slayer.rerollCharges > 0 ? colors.success : colors.textSecondary};">
            ${slayer.rerollCharges} / ${slayerMath.MAX_REROLL_CHARGES}
          </span>
        </div>
        <div class="slayer-reward-col end">
          <span class="slayer-meta">NEXT ROLL</span>
          <span class="slayer-reroll-value" style="color:${colors.credits};">
            ${slayer.rerollCharges > 0 ? "FREE" : `${esc(fmtShort(nextRerollCost))} CR`}
          </span>
        </div>
      </div>
      <span class="slayer-meta">
        PAID STREAK ×${slayer.rerollStreak} · each paid roll doubles the price until a contract completes
      </span>
      <div class="slayer-pity-head">
        <span class="slayer-pity-label">SPOILS PITY</span>
        <span class="slayer-meta">${slayer.bonusPity} / ${slayerMath.REROLL_PITY}</span>
      </div>
      <div class="slayer-progress-track thin">
        <div class="slayer-progress-fill"
          style="width:${pityProgress * 100}%;background:${colors.chrome};"></div>
      </div>
      <span class="slayer-meta" style="color:${guaranteed ? colors.success : colors.textSecondary};">
        ${guaranteed
          ? "THE NEXT REROLL IS GUARANTEED TO CARRY DIAMONDS, FAITH AND BONE ESSENCE (D+ AND ABOVE)."
          : "A D+ CONTRACT WITH SPECIAL SPOILS RESETS THIS COUNTER."}
      </span>`,
  );

  const contractCards = tasks.map((task, index) => {
    const plan = plans[index];
    const effectiveTarget = plan ? plan.targetRank : -1;
    const diamondCost = slayerMath.diamondCompletionCost(
      Math.max(0, rankOf(task.tier)),
      task.requiredKills,
    );
    return slayerTaskCardHTML({
      task,
      slotIndex: index,
      effectiveTarget,
      strategy: automation.strategy,
      unlockedRank,
      canReroll: canAffordReroll,
      rerollLabel,
      diamondCost,
      canBuy: state.player.diamonds >= diamondCost && !task.isCompleted,
    });
  }).join("");

  const listHeading = nextSlot != null
    ? `<div class="slayer-list-head">
        <h3 class="slayer-list-title">Contracts (${tasks.length} / ${missionSlots})</h3>
        <span class="slayer-meta">SLAYER LV ${nextSlot} UNLOCKS THE NEXT MISSION SLOT</span>
      </div>`
    : `<div class="slayer-list-head">
        <h3 class="slayer-list-title">Contracts (${tasks.length} / ${missionSlots})</h3>
      </div>`;

  const masteryCard = techCardHTML(
    "Slayer mastery",
    colors.chrome,
    `LV ${slayer.lvl}`,
    `
      <span class="slayer-body-text">
        Each level above 1 adds +2% credits to a new contract, and every
        ${slayerMath.LEVELS_PER_BONUS_POINT} levels adds +1 bounty point. Contracts ranked
        D+ or higher can also pay Diamonds, Faith, and Bone Essence.
      </span>
      <div class="slayer-reroll-stats">
        <div class="slayer-reward-col">
          <span class="slayer-meta">POINT BONUS</span>
          <span class="slayer-reroll-value" style="color:${colors.chrome};">
            +${slayerMath.bonusPoints(slayer.lvl)} PTS
          </span>
        </div>
        <div class="slayer-reward-col end">
          <span class="slayer-meta">CREDIT BONUS</span>
          <span class="slayer-reroll-value" style="color:${colors.credits};">
            +${slayerMath.bonusGoldPercent(slayer.lvl)}%
          </span>
        </div>
      </div>
      <span class="slayer-label-muted">
        NEXT POINT BONUS AT SLAYER LV ${slayerMath.nextBonusPointLevel(slayer.lvl)}
      </span>`,
  );

  const pointsCard = techCardHTML(
    "Slayer points",
    colors.credits,
    `${slayer.slayerPoints} POINTS`,
    `
      <span class="slayer-body-text">
        Kill-count directives issued by the Tactical Command. Every directive names a
        randomized hostile total and accepts kills of any species in any sector, so a contract
        never forces backtracking. ${esc(slotNote)} Automatic claims pay out the moment a
        mission completes.
      </span>
      <div class="slayer-points-row">
        <span class="slayer-label-muted">ACCREDITED SLAYER POINTS:</span>
        <span class="slayer-badge" style="color:${colors.credits};">${slayer.slayerPoints} PTS</span>
      </div>`,
  );

  return `
    <div class="slayer-screen">
      ${banner}
      ${experienceCard}
      ${automationSection}
      ${spendingSection}
      ${rerollCard}
      ${listHeading}
      <div class="slayer-contracts">${contractCards}</div>
      ${masteryCard}
      ${pointsCard}
    </div>`;
}

// Re-exported for the ClassScreen dispatch and GameUI ambient deciders.
export { nextActionText, statusLabel };
export type { SlayerAutomationStatus, SlayerAutomationAction };
