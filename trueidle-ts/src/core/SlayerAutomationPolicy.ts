// SlayerAutomationPolicy.ts — additive pure port of the Kotlin
// `com.aistudio.trueidle.model.SlayerAutomationPolicy` object.
//
// The Kotlin dev panel asks the policy for two read-only facts:
//   * the target tier rank of a board slot (`targetForSlot`)
//   * the controller status shown in the automation readout (`status`)
//
// Engine.ts already carries private copies of this same logic for the live
// controller and exposes `slayerAutomationStatus()`. This module exists so the
// stateless HTML dev panel can render the same values from a GameState without
// reaching into the engine. It never mutates state and never executes actions.

import type {
  GameState,
  SlayerAutomationSettings,
  SlayerTask,
} from "../model/GameState";
import * as SlayerMath from "./SlayerMath";
import { rankOf } from "./TierConfig";

export type SlayerAutomationStatus =
  | "OFF"
  | "RUNNING"
  | "TARGET_SECURED"
  | "NO_TARGET"
  | "NOTHING_ENABLED"
  | "BLOCKED_GOLD"
  | "BLOCKED_DIAMONDS";

/** Highest tier rank the current Slayer level can roll. */
export function unlockedRank(state: GameState): number {
  return SlayerMath.maxTierRankForLevel(state.slayer.lvl);
}

/** Target rank this slot is held at, or -1 when it has none. */
export function targetForSlot(
  settings: SlayerAutomationSettings,
  slotIndex: number,
  unlocked: number,
): number {
  let raw: number;
  if (settings.strategy === "QUICK_HUNT") raw = settings.quickHuntTargetRank;
  else if (settings.strategy === "MAINTAIN_BOARD") raw = settings.globalTargetRank;
  else if (settings.strategy === "MAXIMUM_RANK") raw = unlocked;
  else {
    const override = settings.slotTargetRanks[slotIndex] ?? SlayerMath.SLOT_INHERIT;
    raw = override >= 0 ? override : settings.globalTargetRank;
  }
  if (raw < 0) return -1;
  return Math.max(0, Math.min(unlocked, raw));
}

/** Whether the selected strategy has a usable target at all. */
export function hasTarget(settings: SlayerAutomationSettings, unlocked: number): boolean {
  if (settings.strategy === "MAXIMUM_RANK") return true;
  if (settings.strategy === "QUICK_HUNT") return settings.quickHuntTargetRank >= 0;
  return settings.globalTargetRank >= 0
    || (settings.strategy === "CUSTOM" && settings.slotTargetRanks.some(r => r >= 0));
}

function tierRankOf(task: SlayerTask): number {
  return Math.max(0, rankOf(task.tier));
}

/**
 * Mirrors `Engine.slayerAutomationStatus()` / Kotlin `SlayerAutomationPolicy.status`.
 * Kept read-only and side-effect free.
 */
export function status(state: GameState): SlayerAutomationStatus {
  const settings = state.slayer.automation;
  const unlocked = unlockedRank(state);
  if (!hasTarget(settings, unlocked)) return "NO_TARGET";

  const tasks = state.slayer.tasks;
  if (settings.strategy === "QUICK_HUNT") {
    const target = targetForSlot(settings, 0, unlocked);
    const secured = tasks.some(t => !t.isCompleted && tierRankOf(t) >= target);
    if (target >= 0 && secured) return "TARGET_SECURED";
  }
  if (!settings.enabled) return "OFF";
  if (!settings.autoReroll && !settings.autoCompleteWithDiamonds) return "NOTHING_ENABLED";

  if (nextActionExists(state, settings, unlocked)) return "RUNNING";

  let rerollWaiting = false;
  let completionWaiting = false;
  for (let index = 0; index < tasks.length; index++) {
    const task = tasks[index];
    if (task.isCompleted) continue;
    if (settings.autoCompleteWithDiamonds) completionWaiting = true;
    if (settings.autoReroll) {
      const target = targetForSlot(settings, index, unlocked);
      if (target >= 0 && tierRankOf(task) < target) rerollWaiting = true;
    }
  }
  if (rerollWaiting) return "BLOCKED_GOLD";
  if (completionWaiting) return "BLOCKED_DIAMONDS";
  return "RUNNING";
}

/**
 * Read-only approximation of `nextAction` being available: true when the
 * controller would find a completed contract to buy or a low-tier contract to
 * reroll under the default budgets. Used only for the status readout.
 */
function nextActionExists(
  state: GameState,
  settings: SlayerAutomationSettings,
  unlocked: number,
): boolean {
  if (!settings.enabled) return false;
  const tasks = state.slayer.tasks;
  if (tasks.length === 0) return false;

  if (settings.strategy === "QUICK_HUNT") {
    const target = targetForSlot(settings, 0, unlocked);
    if (target >= 0 && tasks.some(t => tierRankOf(t) >= target)) return true;
  }
  if (settings.autoCompleteWithDiamonds) {
    for (const task of tasks) {
      if (task.isCompleted) continue;
      const cost = SlayerMath.diamondCompletionCost(tierRankOf(task), task.requiredKills);
      if (settings.diamondBudgetPerContract > 0 && cost > settings.diamondBudgetPerContract) continue;
      if (settings.diamondSessionBudget > 0
        && settings.diamondsSpentThisSession + cost > settings.diamondSessionBudget) continue;
      if (state.player.diamonds < cost) continue;
      if (state.player.diamonds - cost < settings.diamondReserve) continue;
      return true;
    }
  }
  if (settings.autoReroll && canAffordReroll(state, settings)) {
    for (let index = 0; index < tasks.length; index++) {
      const task = tasks[index];
      if (task.isCompleted) continue;
      const target = targetForSlot(settings, index, unlocked);
      if (target >= 0 && tierRankOf(task) < target) return true;
    }
  }
  return false;
}

function canAffordReroll(state: GameState, settings: SlayerAutomationSettings): boolean {
  const cost = SlayerMath.nextRerollCost(
    state.slayer.lvl,
    state.slayer.rerollCharges,
    state.slayer.rerollStreak,
  );
  if (cost <= 0) return state.slayer.rerollCharges > 0;
  if (!settings.allowGoldSpending) return false;
  if (settings.goldBudgetPerAction > 0 && cost > settings.goldBudgetPerAction) return false;
  return state.player.gold >= cost && state.player.gold - cost >= settings.goldReserve;
}
