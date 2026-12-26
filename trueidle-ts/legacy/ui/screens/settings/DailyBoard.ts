// DailyBoard.ts — DAILY board with Kotlin-matched daily reward tracks.

import { GameState } from "../../../model/GameState";
import { colors } from "../../theme";
import * as dailyLogin from "../../../core/DailyLogin";
import { fmtShort as formatShort } from "../../../core/format";

interface DailyBoardProps {
  state: GameState;
  onClaimDailyLogin: (isSprint: boolean) => void;
  onClaimAllDailyLogin: () => void;
  onSimulateNextDay: () => void;
}

export function dailyBoardHTML(props: DailyBoardProps): string {
  const { state, onClaimDailyLogin, onClaimAllDailyLogin, onSimulateNextDay } = props;
  const daily = state.dailyLogin;
  const nowMs = Date.now();

  const canClaimSprint = dailyLogin.canClaimSprint(daily, nowMs);
  const canClaimCalendar = dailyLogin.canClaimCalendar(daily, nowMs);
  const totalReady = (canClaimSprint ? 1 : 0) + (canClaimCalendar ? 1 : 0);

  return `
    <div class="daily-board">
      <div class="section-banner" style="--accent:${colors.credits};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">DAILY // SUPPLY CALENDAR</div>
          <div class="section-banner-title">DAILY REWARDS</div>
          <div class="section-banner-sub">${totalReady} READY TO CLAIM</div>
          <div class="section-banner-readout">${daily.totalLogins} LOGINS</div>
        </div>
      </div>
      <div class="daily-tabs">
        ${dailyTabChip("SPRINT 7-DAY", canClaimSprint, daily.sprint7ClaimedDays, onClaimDailyLogin, true)}
        ${dailyTabChip("CALENDAR 30-DAY", canClaimCalendar, daily.calendar30ClaimedDays, onClaimDailyLogin, false)}
      </div>
      <div class="daily-tracks">
        ${sprintTrackHTML(daily, nowMs, canClaimSprint, onClaimDailyLogin)}
        ${calendarTrackHTML(daily, nowMs, canClaimCalendar, onClaimDailyLogin)}
      </div>
      <div class="daily-bottom">
        <button class="forgery-btn ${totalReady > 0 ? "primary" : "default"}" data-claim-all-daily>
          ${totalReady > 0 ? `CLAIM ALL ${totalReady} READY` : "NOTHING TO CLAIM"}
        </button>
        <button class="forgery-btn" data-simulate-next-day>SIMULATE NEXT DAY</button>
      </div>
    </div>
  `;
}

function dailyTabChip(
  label: string,
  ready: boolean,
  claimedDays: number,
  onClaim: (isSprint: boolean) => void,
  isSprint: boolean,
): string {
  return `
    <div class="daily-tab ${ready ? "ready" : ""}" style="--tab-color:${colors.credits};">
      <button class="daily-tab-btn" data-daily-track="${isSprint ? "sprint" : "calendar"}">
        <span class="daily-tab-label">${label}</span>
        <span class="daily-tab-ready">${ready ? "READY" : "PAID"}</span>
      </button>
    </div>
  `;
}

function sprintTrackHTML(
  daily: any,
  nowMs: number,
  ready: boolean,
  onClaim: (isSprint: boolean) => void,
): string {
  const day = dailyLogin.nextSprintDay(daily);
  const reward = dailyLogin.SPRINT_7_REWARDS[day - 1];
  return `
    <div class="daily-track">
      <div class="daily-track-head">
        <div class="daily-track-title">7-DAY SPRINT</div>
        <div class="daily-track-day">DAY ${day}</div>
      </div>
      <div class="daily-track-progress">
        <div class="daily-track-bar">
          ${Array.from({ length: 7 }, (_, i) => `
            <div class="daily-day-cell ${i < daily.sprint7ClaimedDays ? "claimed" : ""} ${i + 1 === day ? "next" : ""}">
              <div class="daily-day-label">D${i + 1}</div>
              <div class="daily-day-status">${i < daily.sprint7ClaimedDays ? "CLAIMED" : i + 1 === day ? (ready ? "READY" : "TOMORROW") : "LOCK"}</div>
            </div>
          `).join("")}
        </div>
      </div>
      ${reward ? `
        <div class="daily-track-reward">
          <div class="daily-reward-label">DAY ${day} REWARD</div>
          <div class="daily-reward-row">
            <div class="daily-reward-currency">+${formatShortLocal(reward.gold)} CR</div>
            <div class="daily-reward-currency">+${formatShortLocal(reward.diamonds)} DIA</div>
          </div>
        </div>
      ` : ""}
      <button class="forgery-btn ${ready ? "primary" : "default"}" data-claim-daily-sprint ${ready ? "" : "disabled"}>
        ${ready ? "CLAIM SPRINT" : "PAID"}
      </button>
    </div>
  `;
}

function calendarTrackHTML(
  daily: any,
  nowMs: number,
  ready: boolean,
  onClaim: (isSprint: boolean) => void,
): string {
  const day = dailyLogin.nextCalendarDay(daily);
  const reward = dailyLogin.CALENDAR_30_REWARDS[day - 1];
  return `
    <div class="daily-track">
      <div class="daily-track-head">
        <div class="daily-track-title">30-DAY CALENDAR</div>
        <div class="daily-track-day">DAY ${day}</div>
      </div>
      <div class="daily-track-progress">
        <div class="daily-track-bar">
          ${Array.from({ length: 30 }, (_, i) => `
            <div class="daily-day-cell ${i < daily.calendar30ClaimedDays ? "claimed" : ""} ${i + 1 === day ? "next" : ""}">
              <div class="daily-day-label">D${i + 1}</div>
              <div class="daily-day-status">${i < daily.calendar30ClaimedDays ? "CLAIMED" : i + 1 === day ? (ready ? "READY" : "TOMORROW") : "LOCK"}</div>
            </div>
          `).join("")}
        </div>
      </div>
      ${reward ? `
        <div class="daily-track-reward">
          <div class="daily-reward-label">DAY ${day} REWARD</div>
          <div class="daily-reward-row">
            <div class="daily-reward-currency">+${formatShortLocal(reward.gold)} CR</div>
            <div class="daily-reward-currency">+${formatShortLocal(reward.diamonds)} DIA</div>
          </div>
        </div>
      ` : ""}
      <button class="forgery-btn ${ready ? "primary" : "default"}" data-claim-daily-calendar ${ready ? "" : "disabled"}>
        ${ready ? "CLAIM CALENDAR" : "PAID"}
      </button>
    </div>
  `;
}

function formatShortLocal(v: number): string {
  return formatShort(v);
}
