// SlayerTaskCard.ts — TS port of Kotlin ui/screens/slayer/SlayerTaskCard.kt.

import { colors } from "../../theme";
import { fmtShort } from "../../../core/format";
import { SLOT_INHERIT } from "../../../core/SlayerMath";
import { colorHex, idAt } from "../../../core/TierConfig";
import { SlayerAutomationStrategy, SlayerTask } from "../../../model/GameState";

export interface SlayerTaskCardProps {
  task: SlayerTask;
  slotIndex: number;
  effectiveTarget: number;
  strategy: SlayerAutomationStrategy;
  unlockedRank: number;
  canReroll: boolean;
  rerollLabel: string;
  diamondCost: number;
  canBuy: boolean;
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function slayerTaskCardHTML(props: SlayerTaskCardProps): string {
  const {
    task,
    slotIndex,
    effectiveTarget,
    strategy,
    unlockedRank,
    canReroll,
    rerollLabel,
    diamondCost,
    canBuy,
  } = props;

  const tierColor = colorHex(task.tier);
  const progress = task.requiredKills > 0
    ? Math.max(0, Math.min(1, task.currentKills / task.requiredKills))
    : 0;
  const percent = Math.floor(progress * 100);

  const bonus = task.rewardDiamonds > 0 || task.rewardFaith > 0 || task.rewardBones > 0
    ? `
      <div class="slayer-reward-col end">
        <span class="slayer-meta">Bonus</span>
        <span class="slayer-badge-row">
          ${task.rewardDiamonds > 0 ? `<span class="slayer-badge" style="color:${colors.diamonds};">+${task.rewardDiamonds}</span>` : ""}
          ${task.rewardFaith > 0 ? `<span class="slayer-badge" style="color:${colors.mana};">+${task.rewardFaith}</span>` : ""}
          ${task.rewardBones > 0 ? `<span class="slayer-badge" style="color:#B085F5;">+${task.rewardBones}</span>` : ""}
        </span>
      </div>`
    : "";

  const targetControls = strategy === "CUSTOM"
    ? `
      <div class="slayer-slot-target-row">
        <div class="slayer-reward-col">
          <span class="slayer-meta">Minimum tier</span>
          <span class="slayer-slot-target" style="color:${effectiveTarget < 0 ? colors.textSecondary : colors.mana};">
            ${effectiveTarget < 0 ? "Not set" : esc(idAt(effectiveTarget) ?? "?")}
          </span>
        </div>
        <div class="slayer-slot-buttons">
          <button type="button" class="slayer-step-btn small" data-slayer-slot="${slotIndex}:down"
            style="--slayer-accent:${colors.mana};">−</button>
          <button type="button" class="slayer-step-btn small" data-slayer-slot="${slotIndex}:up"
            style="--slayer-accent:${colors.mana};">+</button>
          <button type="button" class="slayer-step-btn reset" data-slayer-slot="${slotIndex}:reset"
            style="--slayer-accent:${colors.textSecondary};">Reset</button>
        </div>
      </div>`
    : effectiveTarget >= 0
      ? `<span class="slayer-meta">Automation target: ${esc(idAt(effectiveTarget) ?? "?")}</span>`
      : "";

  const completeLabel = task.isCompleted
    ? "Completed"
    : canBuy
      ? `Complete · ${diamondCost} dia`
      : `${diamondCost} dia needed`;

  return `
    <article class="slayer-task-card" data-slayer-task-card="${esc(task.id)}"
      style="border-color:${tierColor}66;">
      <div class="slayer-task-head">
        <div class="slayer-task-title">
          <span class="slayer-tier-badge" style="border-color:${tierColor};color:${tierColor};">
            ${esc(task.tier)}
          </span>
          <span class="slayer-task-name">${esc(task.targetName)}</span>
        </div>
        <span class="slayer-meta">Floor ${task.targetFloor}</span>
      </div>

      <span class="slayer-task-detail">Defeat any ${task.requiredKills} enemies</span>

      <div class="slayer-progress-track">
        <div class="slayer-progress-fill" style="width:${percent}%;background:${tierColor};"></div>
      </div>
      <div class="slayer-progress-row">
        <span class="slayer-progress-label">
          ${esc(fmtShort(task.currentKills))} / ${esc(fmtShort(task.requiredKills))} defeated
        </span>
        <span class="slayer-progress-pct" style="color:${tierColor};">${percent}%</span>
      </div>

      <div class="slayer-reward-row">
        <div class="slayer-reward-col">
          <span class="slayer-meta">Rewards</span>
          <span class="slayer-badge-row">
            <span class="slayer-badge" style="color:${colors.credits};">+${esc(fmtShort(task.rewardGold))}</span>
            <span class="slayer-badge" style="color:${colors.hp};">+${task.rewardPoints} pts</span>
          </span>
        </div>
        ${bonus}
      </div>

      ${targetControls}

      <div class="slayer-task-actions">
        <button type="button" class="slayer-action-btn" data-slayer-reroll="${esc(task.id)}"
          ${canReroll ? "" : "disabled"} style="--slayer-accent:${colors.credits};">
          ${esc(rerollLabel)}
        </button>
        <button type="button" class="slayer-action-btn" data-slayer-complete="${esc(task.id)}"
          ${canBuy ? "" : "disabled"} style="--slayer-accent:${colors.chrome};">
          ${esc(completeLabel)}
        </button>
      </div>
    </article>`;
}

export { SLOT_INHERIT };
export type { SlayerTask };
