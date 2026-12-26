// SettingsQuestsSection.ts — Kotlin SettingsQuestsSection.kt port.
// Adds the period rail, status filter, next-up radar, live reset wording and claim-all that
// the existing simplified QuestsBoard does not render.
//
// Selection is caller-owned state in Kotlin. Props selectedPeriod/status are the HTML
// equivalent; clicks emit data-settings-action="select-quest-period" /
// "set-quest-filter". The host re-renders with the new value.

import { GameState } from "../../../model/GameState";
import type { QuestEntryState, QuestPeriodState } from "../../../model/GameState";
import * as questCatalog from "../../../core/QuestCatalog";
import type { QuestPeriod } from "../../../core/QuestCatalog";
import * as dailyLogin from "../../../core/DailyLogin";
import { fmtShort } from "../../../core/format";
import {
  actionAttrs,
  consoleCardHTML,
  consoleChipHTML,
  consoleHeadlineHTML,
  esc,
  filterStripHTML,
  nextUpRadarHTML,
  sectionBannerHTML,
  segmentedMeterHTML,
  settingsColors,
  statusChipHTML,
  boardStatHTML,
  type NextUpTarget,
} from "./SettingsShared";

export type RewardFilter = "ALL" | "READY" | "OPEN" | "DONE";

export interface QuestsSectionProps {
  state: GameState;
  selectedPeriod?: QuestPeriod;
  statusFilter?: RewardFilter;
  nowMs?: number;
}

export const QUEST_PERIODS: QuestPeriod[] = ["DAILY", "WEEKLY", "MONTHLY", "REPEATED"];
const TEAL = settingsColors.teal;

export function questPeriodLabel(period: QuestPeriod, nowMs: number): string {
  const epochDay = dailyLogin.currentEpochDay(nowMs);
  switch (period) {
    case "DAILY": {
      const weekdays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
      return weekdays[new Date(nowMs).getDay()];
    }
    case "WEEKLY":
      return `WEEK ${Math.floor(epochDay / 7) + 1}`;
    case "MONTHLY": {
      const months = [
        "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
        "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
      ];
      const d = new Date(nowMs);
      return `${months[d.getMonth()]} ${d.getFullYear()}`;
    }
    case "REPEATED":
      return "ALWAYS ACTIVE";
  }
}

export function questMsUntilReset(period: QuestPeriod, nowMs: number): number {
  if (period === "REPEATED") return 0;
  if (period === "DAILY") return dailyLogin.msUntilNextDay(nowMs);
  const epochDay = dailyLogin.currentEpochDay(nowMs);
  const DAY_MS = 24 * 60 * 60 * 1000;
  let daysToBoundary = 1;
  if (period === "WEEKLY") {
    const next = (Math.floor(epochDay / 7) + 1) * 7;
    daysToBoundary = Math.max(1, next - epochDay);
  } else {
    const d = new Date(nowMs);
    const nextMonth = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const nextEpochDay = Math.floor(
      (nextMonth.getTime() - nextMonth.getTimezoneOffset() * 60000) / 86400000,
    );
    daysToBoundary = Math.max(1, nextEpochDay - epochDay);
  }
  return dailyLogin.msUntilNextDay(nowMs) + daysToBoundary * DAY_MS;
}

function periodStateFor(state: GameState, period: QuestPeriod): QuestPeriodState {
  switch (period) {
    case "DAILY": return state.quests.daily;
    case "WEEKLY": return state.quests.weekly;
    case "MONTHLY": return state.quests.monthly;
    case "REPEATED": return { periodKey: "R", baseline: state.quests.daily.baseline, quests: state.quests.repeated };
  }
}

export function questsSectionHTML(props: QuestsSectionProps): string {
  const period = props.selectedPeriod ?? "DAILY";
  const statusFilter = props.statusFilter ?? "ALL";
  const nowMs = props.nowMs ?? Date.now();
  const definitions = questCatalog.forPeriod(period);
  const entries = periodStateFor(props.state, period).quests;
  const byId = new Map(entries.map((entry) => [entry.id, entry]));

  const rows = definitions.map((definition) => {
    const entry = byId.get(definition.id) ?? {
      id: definition.id,
      title: definition.title,
      progress: 0,
      baselineValue: 0,
      isClaimed: false,
      isMet: false,
      goldReward: definition.rewardGold,
      diamondReward: definition.rewardDiamonds,
      faithReward: 0,
      talentPointReward: 0,
      metric: definition.metric,
      target: definition.target,
    };
    const isReady = entry.progress >= definition.target;
    const claimed = entry.isClaimed && period !== "REPEATED";
    const ratio = definition.target <= 0
      ? 1
      : Math.max(0, Math.min(1, entry.progress / definition.target));
    return { definition, entry, isReady, claimed, ratio };
  });

  const readyCount = rows.filter((row) => row.isReady && !row.claimed).length;
  const claimedCount = rows.filter((row) => row.claimed).length;
  const openCount = rows.filter((row) => !row.isReady && !row.claimed).length;
  const progress = definitions.length === 0 ? 0 : claimedCount / definitions.length;

  const nextUpTargets: NextUpTarget[] = rows
    .filter((row) => !row.isReady && !row.claimed)
    .sort((a, b) => b.ratio - a.ratio || (a.definition.target - a.entry.progress) - (b.definition.target - b.entry.progress))
    .slice(0, 2)
    .map((row) => ({
      id: row.definition.id,
      title: row.definition.title.toUpperCase(),
      progressText: `${row.entry.progress}/${row.definition.target}`,
      rewardText:
        `+${fmtShort(row.definition.rewardGold)} CR` +
        (row.definition.rewardDiamonds > 0 ? ` · +${fmtShort(row.definition.rewardDiamonds)} DIA` : ""),
      fraction: row.ratio,
    }));

  const sortedAndFiltered = rows
    .filter((row) => {
      switch (statusFilter) {
        case "ALL": return true;
        case "READY": return row.isReady && !row.claimed;
        case "OPEN": return !row.isReady && !row.claimed;
        case "DONE": return row.claimed;
      }
    })
    .sort((a, b) => {
      const bucket = (row: typeof a) => row.isReady && !row.claimed ? 0 : !row.claimed ? 1 : 2;
      return bucket(a) - bucket(b) ||
        (bucket(a) === 1 && bucket(b) === 1 ? b.ratio - a.ratio : 0);
    });

  return `
    <div class="settings-quests-view">
      ${sectionBannerHTML({
        code: "QUESTS // DIRECTIVE BOARD",
        title: "MISSION BOARDS",
        subtitle: `${definitions.length} ${period.toLowerCase()} directives · ${questPeriodLabel(period, nowMs)}`,
        accent: TEAL,
        readout: readyCount > 0 ? `${readyCount} READY` : "IN PROGRESS",
      })}

      ${consoleCardHTML(
        TEAL,
        readyCount > 0,
        `
          ${consoleHeadlineHTML(`${period} BOARD`, `${claimedCount} / ${definitions.length} PAID`, readyCount > 0 ? settingsColors.green : TEAL)}
          <div class="settings-chip-row">
            ${QUEST_PERIODS.map((option) => consoleChipHTML({
              label: option,
              selected: option === period,
              accent: TEAL,
              action: "select-quest-period",
              value: option,
            })).join("")}
          </div>
          ${segmentedMeterHTML(progress, TEAL, 20, 6)}
          <div class="settings-board-stats">
            ${boardStatHTML("READY", String(readyCount), readyCount > 0 ? settingsColors.green : settingsColors.muted)}
            ${boardStatHTML("PAID", String(claimedCount), TEAL)}
            ${boardStatHTML("OPEN", String(openCount), settingsColors.muted)}
          </div>
          ${filterStripHTML({
            selected: statusFilter,
            counts: { all: rows.length, ready: readyCount, open: openCount, done: claimedCount },
            accent: TEAL,
            action: "set-quest-filter",
            doneLabel: "PAID",
          })}
          <button
            class="forgery-btn ${readyCount > 0 ? "primary" : ""}"
            ${actionAttrs("claim-all-quests", period)}
            ${readyCount > 0 ? "" : "disabled"}
          >${readyCount > 0 ? `CLAIM ALL ${readyCount} READY` : "NOTHING TO CLAIM"}</button>
        `,
      )}

      ${period !== "REPEATED"
        ? resetCountdownHTML(period, nowMs)
        : `
          <div class="settings-quest-repeat-note">
            <span style="color:${TEAL};">REPEATABLE DIRECTIVES</span>
            <span>NEVER RESETS · CLAIM TO RESTART</span>
          </div>
        `}

      ${nextUpRadarHTML({
        heading: "NEXT UP RADAR",
        targets: nextUpTargets,
        accent: TEAL,
        action: "set-quest-filter",
      })}

      ${sortedAndFiltered.length === 0
        ? consoleCardHTML(
            TEAL,
            false,
            `<div class="settings-empty-note">NO DIRECTIVES MATCH ${esc(statusFilter.toUpperCase())}. SWITCH FILTER TO ALL TO VIEW FULL BOARD.</div>`,
          )
        : sortedAndFiltered.map((row) => questCardHTML(row)).join("")}
    </div>
  `;
}

function resetCountdownHTML(period: QuestPeriod, nowMs: number): string {
  return `
    <div class="settings-quest-reset">
      <span>${esc(period)} RESET</span>
      <strong style="color:${TEAL};">${esc(dailyLogin.formatCountdown(questMsUntilReset(period, nowMs)))}</strong>
      <span>${esc(questPeriodLabel(period, nowMs))}</span>
    </div>
  `;
}

function questCardHTML(row: {
  definition: questCatalog.QuestDefinition;
  entry: QuestEntryState;
  isReady: boolean;
  claimed: boolean;
  ratio: number;
}): string {
  const { definition, entry, isReady, claimed, ratio } = row;
  const accent = claimed ? settingsColors.green : isReady ? TEAL : settingsColors.muted;
  const statusText = claimed ? "PAID" : isReady ? "READY" : `${entry.progress} / ${definition.target}`;
  return `
    <div class="settings-quest-card" style="--quest-accent:${accent};">
      ${consoleCardHTML(
        accent,
        isReady && !claimed,
        `
          <div class="settings-quest-title-row">
            <div class="settings-quest-title">${esc(definition.title.toUpperCase())}</div>
            ${statusChipHTML(statusText, accent)}
          </div>
          <div class="settings-quest-desc">${esc(definition.desc)}</div>
          ${segmentedMeterHTML(ratio, isReady ? settingsColors.green : TEAL, 20, 5)}
          <div class="settings-quest-reward-row">
            <span class="settings-quest-reward">+${esc(fmtShort(definition.rewardGold))} CR${definition.rewardDiamonds > 0 ? ` · +${esc(fmtShort(definition.rewardDiamonds))} DIA` : ""}</span>
            <button
              class="forgery-btn ${isReady && !claimed ? "primary" : ""}"
              ${actionAttrs("claim-quest", definition.id)}
              ${isReady && !claimed ? "" : "disabled"}
            >${claimed ? "PAID" : isReady ? "CLAIM" : `${entry.progress}/${definition.target}`}</button>
          </div>
        `,
      )}
    </div>
  `;
}
