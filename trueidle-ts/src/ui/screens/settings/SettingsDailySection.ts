// SettingsDailySection.ts — Kotlin SettingsDailySection.kt + SettingsDailyComponents.kt port.
// Renders the full daily cycle from a snapshot. The Kotlin view owns selectedTrack and
// inspectedDay as Compose state; this HTML port receives them as props so the host can
// re-render on data-settings-action="select-daily-track" / "inspect-daily-day".

import { GameState } from "../../../model/GameState";
import * as dailyLogin from "../../../core/DailyLogin";
import type { DailyReward } from "../../../core/DailyLogin";
import { fmtShort } from "../../../core/format";
import {
  actionAttrs,
  consoleCardHTML,
  consoleChipHTML,
  consoleHeadlineHTML,
  esc,
  miniChipHTML,
  rowDividerHTML,
  sectionBannerHTML,
  segmentedMeterHTML,
  settingsColors,
  statusChipHTML,
} from "./SettingsShared";

export type DailyTrack = "SPRINT" | "CALENDAR";

export interface DailySectionProps {
  state: GameState;
  selectedTrack?: DailyTrack;
  inspectedDay?: number;
  /** Server snapshot time; defaults to render time. A host timer can re-render this view. */
  nowMs?: number;
  /** Kotlin only shows SIMULATE NEXT DAY in DEBUG builds. */
  allowSimulateNextDay?: boolean;
}

const GOLD = settingsColors.gold;

export function dailySectionHTML(props: DailySectionProps): string {
  const daily = props.state.dailyLogin;
  const nowMs = props.nowMs ?? Date.now();
  const selectedTrack = props.selectedTrack ?? "SPRINT";
  const isSprint = selectedTrack === "SPRINT";

  const canClaimSprint = dailyLogin.canClaimSprint(daily, nowMs);
  const canClaimCalendar = dailyLogin.canClaimCalendar(daily, nowMs);
  const currentSprintDay = dailyLogin.nextSprintDay(daily);
  const currentCalendarDay = dailyLogin.nextCalendarDay(daily);
  const sprintRewardToday = dailyLogin.SPRINT_7_REWARDS[currentSprintDay - 1] ?? dailyLogin.SPRINT_7_REWARDS[0];
  const monthlyRewardToday =
    dailyLogin.CALENDAR_30_REWARDS[currentCalendarDay - 1] ?? dailyLogin.CALENDAR_30_REWARDS[0];

  const rewards = isSprint ? dailyLogin.SPRINT_7_REWARDS : dailyLogin.CALENDAR_30_REWARDS;
  const claimedDays = isSprint ? daily.sprint7ClaimedDays : daily.calendar30ClaimedDays;
  const currentDay = isSprint ? currentSprintDay : currentCalendarDay;
  const canClaim = isSprint ? canClaimSprint : canClaimCalendar;
  const currentReward = rewards[currentDay - 1] ?? rewards[0];
  const inspectedDay = Math.min(
    Math.max(1, props.inspectedDay ?? currentDay),
    rewards.length,
  );
  const inspectedReward = rewards[inspectedDay - 1] ?? currentReward;
  const isInspectingOther = inspectedReward.day !== currentDay;

  const readyCount = (canClaimSprint ? 1 : 0) + (canClaimCalendar ? 1 : 0);
  const combinedReadyReward: DailyReward = {
    day: currentSprintDay,
    gold: (canClaimSprint ? sprintRewardToday.gold : 0) + (canClaimCalendar ? monthlyRewardToday.gold : 0),
    diamonds: (canClaimSprint ? sprintRewardToday.diamonds : 0) + (canClaimCalendar ? monthlyRewardToday.diamonds : 0),
    faith: canClaimCalendar ? monthlyRewardToday.faith : 0,
    bones: canClaimCalendar ? monthlyRewardToday.bones : 0,
    potionName: canClaimCalendar ? monthlyRewardToday.potionName : "",
    potionCount: canClaimCalendar ? monthlyRewardToday.potionCount : 0,
    title: "Combined Supply Drop",
  };

  const milestoneDays = isSprint ? [7] : [7, 14, 21, 30];
  const nextMilestoneDay = milestoneDays.find((day) => day > claimedDays) ?? milestoneDays[0];
  const milestoneReward = rewards[nextMilestoneDay - 1] ?? rewards[rewards.length - 1];
  const daysRemaining = nextMilestoneDay > claimedDays
    ? nextMilestoneDay - claimedDays
    : rewards.length - claimedDays + nextMilestoneDay;
  const milestoneWindowSize = isSprint
    ? 7
    : (() => {
        const previous = [...milestoneDays].reverse().find((day) => day <= claimedDays) ?? 0;
        return nextMilestoneDay > previous ? nextMilestoneDay - previous : 7;
      })();
  const doneInWindow = Math.max(0, Math.min(milestoneWindowSize, milestoneWindowSize - daysRemaining));
  const milestoneFraction = milestoneWindowSize <= 0 ? 1 : doneInWindow / milestoneWindowSize;
  const countdownTag =
    currentDay === nextMilestoneDay ? "READY NOW"
      : daysRemaining === 1 ? "IN 1 DAY"
        : `IN ${daysRemaining} DAYS`;

  const claimAllLabel =
    readyCount === 2 ? "CLAIM ALL READY (2 TRACKS)"
      : readyCount === 1 ? "CLAIM READY REWARD (1 TRACK)"
        : "ALL SUPPLIES CLAIMED TODAY";

  return `
    <div class="settings-daily-view">
      ${sectionBannerHTML({
        code: "DAILY // SUPPLY DROP",
        title: "LOGIN REWARDS",
        subtitle: `LOGIN #${daily.totalLogins} · SPRINT ${daily.sprint7ClaimedDays}/7 · CALENDAR ${daily.calendar30ClaimedDays}/30`,
        accent: GOLD,
        readout: readyCount > 0 ? `${readyCount} READY` : "CYCLE ACTIVE",
      })}

      ${resetCountdownHTML(nowMs, canClaimSprint, canClaimCalendar)}

      ${consoleCardHTML(
        readyCount > 0 ? GOLD : settingsColors.green,
        readyCount > 0,
        `
          ${consoleHeadlineHTML(
            "DAILY SUPPLY BUNDLE",
            readyCount > 0 ? `${readyCount} / 2 TRACKS READY` : "ALL CLAIMED TODAY",
            readyCount > 0 ? GOLD : settingsColors.green,
          )}
          ${readyCount > 0
            ? rewardChipGroupHTML(combinedReadyReward, !canClaimCalendar)
            : `<div class="settings-daily-note">Sprint D${currentSprintDay} &amp; Monthly D${currentCalendarDay} queued for next midnight reset.</div>`}
          <button
            class="forgery-btn ${readyCount > 0 ? "primary" : ""}"
            ${actionAttrs("claim-all-daily")}
            ${readyCount > 0 ? "" : "disabled"}
          >${esc(claimAllLabel)}</button>
        `,
      )}

      ${consoleCardHTML(
        GOLD,
        canClaim,
        `
          ${consoleHeadlineHTML("SUPPLY CONTROL", `DAY ${currentDay} · ${isSprint ? "SPRINT" : "CALENDAR"}`, GOLD)}
          ${segmentedMeterHTML(rewards.length === 0 ? 0 : claimedDays / rewards.length, GOLD, isSprint ? 7 : 15, 6)}
          <div class="settings-daily-streak-head">
            <div class="settings-field-label" style="color:${GOLD};">CONSECUTIVE LOGIN STREAK</div>
            ${props.allowSimulateNextDay
              ? `<button class="forgery-btn" ${actionAttrs("simulate-next-day")}>SIMULATE NEXT DAY</button>`
              : ""}
          </div>
          <div class="settings-daily-track-row">
            ${consoleChipHTML({
              label: "7-DAY SPRINT",
              selected: isSprint,
              accent: GOLD,
              action: "select-daily-track",
              value: "SPRINT",
            })}
            ${consoleChipHTML({
              label: "30-DAY MONTHLY",
              selected: !isSprint,
              accent: GOLD,
              action: "select-daily-track",
              value: "CALENDAR",
            })}
          </div>
          ${rowDividerHTML()}
          <div class="settings-daily-preview ${isInspectingOther ? "other" : ""}">
            <div class="settings-daily-preview-head">
              <span style="color:${isInspectingOther ? settingsColors.primary : GOLD};">
                ${isInspectingOther ? `PREVIEW · DAY ${inspectedReward.day}` : `ACTIVE DROP · DAY ${inspectedReward.day}`}
              </span>
              ${isInspectingOther
                ? `<button class="settings-inline-button" ${actionAttrs("inspect-daily-day", currentDay)}>JUMP TO DAY ${currentDay} \u203A</button>`
                : ""}
            </div>
            <div class="settings-daily-preview-title" style="color:${isInspectingOther ? settingsColors.primary : GOLD};">
              ${esc(inspectedReward.title.toUpperCase())}
            </div>
            ${rewardChipGroupHTML(inspectedReward, isSprint)}
          </div>
          <button
            class="forgery-btn ${canClaim ? "primary" : ""}"
            ${actionAttrs("claim-daily", selectedTrack)}
            ${canClaim ? "" : "disabled"}
          >${canClaim ? `CLAIM DAY ${currentDay}` : "CLAIMED TODAY"}</button>
        `,
      )}

      <div class="settings-daily-milestone">
        <div class="settings-daily-milestone-head">
          <span>UPCOMING MILESTONE · DAY ${nextMilestoneDay}</span>
          ${miniChipHTML(countdownTag, currentDay === nextMilestoneDay ? settingsColors.green : GOLD)}
        </div>
        <div class="settings-daily-milestone-tabs">
          ${milestoneDays.map((day) => {
            const reached = day <= claimedDays;
            const isNext = day === nextMilestoneDay;
            const selected = day === inspectedDay;
            return `
              <button
                class="settings-daily-milestone-day ${selected ? "selected" : ""} ${isNext ? "next" : ""}"
                ${actionAttrs("inspect-daily-day", day)}
                aria-pressed="${selected ? "true" : "false"}"
              >
                <span>${reached ? `D${day} ✓` : `D${day} ★`}</span>
                <span>${reached ? "CLAIMED" : isNext ? "NEXT" : "CHEST"}</span>
              </button>
            `;
          }).join("")}
        </div>
        ${segmentedMeterHTML(milestoneFraction, GOLD, Math.max(7, Math.min(14, milestoneWindowSize)), 5)}
        ${rewardChipGroupHTML(milestoneReward, isSprint)}
      </div>

      <div class="settings-daily-grid-head">
        <span>${isSprint ? "7-DAY SPRINT GRID" : "30-DAY SUPPLY CALENDAR"}</span>
        <span style="color:${settingsColors.green};">${claimedDays} / ${rewards.length} CLAIMED · TAP TO INSPECT</span>
      </div>
      <div class="settings-daily-grid ${isSprint ? "sprint" : "calendar"}">
        ${chunked(rewards, isSprint ? 4 : 5).map((rowItems) => `
          <div class="settings-daily-grid-row">
            ${rowItems.map((reward) => calendarDayTileHTML({
              reward,
              isSprint,
              claimed: reward.day <= claimedDays,
              current: reward.day === currentDay,
              ready: reward.day === currentDay && canClaim,
              milestone: isSprint ? reward.day === 7 : [7, 14, 21, 30].includes(reward.day),
              selected: inspectedReward.day === reward.day,
            })).join("")}
            ${isSprint && rowItems.length < 4 ? sprintRolloverTileHTML() : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function resetCountdownHTML(nowMs: number, canClaimSprint: boolean, canClaimCalendar: boolean): string {
  const remainingMs = dailyLogin.msUntilNextDay(nowMs);
  const daySpanMs = 86_400_000;
  const cycleProgress = Math.max(0, Math.min(1, (daySpanMs - remainingMs) / daySpanMs));
  const anyReady = canClaimSprint || canClaimCalendar;
  return `
    <div class="settings-reset-banner ${anyReady ? "ready" : ""}">
      <div class="settings-reset-head">
        <span>NEXT SUPPLY RESET</span>
        <strong style="color:${GOLD};">${esc(dailyLogin.formatCountdown(remainingMs))}</strong>
      </div>
      ${segmentedMeterHTML(cycleProgress, GOLD, 24, 5)}
      <div class="settings-reset-chips">
        ${statusChipHTML(canClaimSprint ? "SPRINT READY" : "SPRINT PAID", canClaimSprint ? GOLD : settingsColors.green)}
        ${statusChipHTML(canClaimCalendar ? "MONTHLY READY" : "MONTHLY PAID", canClaimCalendar ? GOLD : settingsColors.green)}
      </div>
    </div>
  `;
}

function rewardChip(valueText: string, accent: string): string {
  return `<span class="settings-reward-chip" style="--reward-accent:${esc(accent)};" title="${esc(valueText)}">${esc(valueText)}</span>`;
}

function rewardChipGroupHTML(reward: DailyReward, isSprint: boolean): string {
  const chips: string[] = [];
  if (reward.gold > 0) chips.push(rewardChip(`+${fmtShort(reward.gold)} CR`, GOLD));
  if (reward.diamonds > 0) chips.push(rewardChip(`+${fmtShort(reward.diamonds)} DIA`, settingsColors.primary));
  if (!isSprint) {
    if (reward.faith > 0) chips.push(rewardChip(`+${fmtShort(reward.faith)} FAITH`, settingsColors.rank));
    if (reward.bones > 0) chips.push(rewardChip(`+${fmtShort(reward.bones)} BONES`, settingsColors.teal));
    if (reward.potionName.trim() && reward.potionCount > 0) {
      chips.push(rewardChip(`${reward.potionCount}x ${reward.potionName}`, settingsColors.green));
    }
  }
  return `<div class="settings-reward-chips">${chips.join("")}</div>`;
}

function calendarDayTileHTML(input: {
  reward: DailyReward;
  isSprint: boolean;
  claimed: boolean;
  current: boolean;
  ready: boolean;
  milestone: boolean;
  selected: boolean;
}): string {
  const statusText = input.claimed ? "DONE" : input.ready ? "NOW" : input.current ? "TODAY" : input.milestone ? "CACHE" : "LOCK";
  const statusColor = input.claimed
    ? settingsColors.green
    : input.ready || input.current || input.milestone
      ? GOLD
      : settingsColors.muted;
  return `
    <button
      class="settings-calendar-tile ${input.claimed ? "claimed" : ""} ${input.current ? "current" : ""} ${input.ready ? "ready" : ""} ${input.milestone ? "milestone" : ""} ${input.selected ? "selected" : ""}"
      ${actionAttrs("inspect-daily-day", input.reward.day)}
      aria-pressed="${input.selected ? "true" : "false"}"
    >
      <span class="settings-calendar-tile-top">
        <span>D${input.reward.day}</span>${input.milestone ? `<span>★</span>` : ""}
      </span>
      <span class="settings-calendar-tile-currency">${input.isSprint ? "CR · DIA" : "DROP"}</span>
      <span class="settings-calendar-tile-gold">${esc(fmtShort(input.reward.gold))} CR</span>
      <span class="settings-calendar-tile-status" style="color:${statusColor};">${statusText}</span>
    </button>
  `;
}

function sprintRolloverTileHTML(): string {
  return `
    <button
      class="settings-calendar-tile rollover"
      ${actionAttrs("inspect-daily-day", 1)}
    >
      <span class="settings-calendar-tile-top"><span>NEXT D1</span><span>↻</span></span>
      <span class="settings-calendar-tile-currency">CR · DIA</span>
      <span class="settings-calendar-tile-gold">+${esc(fmtShort(dailyLogin.SPRINT_7_REWARDS[0].gold))}</span>
      <span class="settings-calendar-tile-status" style="color:${settingsColors.primary};">ROLLOVER</span>
    </button>
  `;
}

function chunked<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

/** Exposed for tests/host wiring; the HTML uses the same reward chip helper. */
export function dailyRewardChipsHTML(reward: DailyReward, isSprint: boolean): string {
  return rewardChipGroupHTML(reward, isSprint);
}
