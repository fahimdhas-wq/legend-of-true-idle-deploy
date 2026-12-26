// QuestsBoard.ts — QUESTS board with Kotlin-matched quest catalog.

import { GameState, QuestState as QKState, QuestEntryState } from "../../../model/GameState";
import { colors } from "../../theme";
import * as questCatalog from "../../../core/QuestCatalog";
import { fmtShort as formatShort } from "../../../core/format";

interface QuestsBoardProps {
  state: GameState;
  onClaimQuest: (id: string) => void;
  onClaimAllQuests: (period: string) => void;
}

export function questsBoardHTML(props: QuestsBoardProps): string {
  const { state, onClaimQuest, onClaimAllQuests } = props;
  const quests = state.quests;
  const nowMs = Date.now();
  const period = questCatalog.QuestPeriod.DAILY;

  const defs = questCatalog.forPeriod(period);
  const entries = getEntries(quests, period);
  const byId = new Map(entries.map((e) => [e.id, e]));
  const rows: QuestRow[] = defs.map((def: questCatalog.QuestDefinition) => resolveRow(def, byId.get(def.id) ?? undefined));
  const readyCount = rows.filter((r: QuestRow) => r.isMet && !r.isClaimed).length;
  const claimedCount = rows.filter((r: QuestRow) => r.isClaimed).length;
  const label = questCatalog.periodLabel(period);

  return `
    <div class="quests-board">
      <div class="section-banner" style="--accent:${colors.mana};">
        <div class="section-banner-accent"></div>
        <div class="section-banner-text">
          <div class="section-banner-code">QUESTS // DIRECTIVE BOARD</div>
          <div class="section-banner-title">MISSION BOARDS</div>
          <div class="section-banner-sub">${defs.length} ${label} DIRECTIVES</div>
          <div class="section-banner-readout">${readyCount > 0 ? `${readyCount} READY` : "IN PROGRESS"}</div>
        </div>
      </div>
      <div class="quests-period-tabs">
        ${QuestPeriodEntry.entries.map((p) => `
          <div class="quests-period-tab ${p.period === period ? "active" : ""}" style="--tab-color:${p.color};">
            <button class="quests-period-btn" data-quest-period="${p.period}">${p.label}</button>
          </div>
        `).join("")}
      </div>
      <div class="quests-summary">
        <div class="quests-stat">READY ${readyCount}</div>
        <div class="quests-stat">PAID ${claimedCount}</div>
        <div class="quests-stat">OPEN ${defs.length - readyCount - claimedCount}</div>
      </div>
      <div class="quests-list">
        ${rows.map((row) => questRowHTML(row, onClaimQuest)).join("")}
      </div>
      <div class="quests-bottom">
        <button class="forgery-btn ${readyCount > 0 ? "primary" : "default"}" data-claim-all-quests="${period}" ${readyCount > 0 ? "" : "disabled"}>
          ${readyCount > 0 ? `CLAIM ALL ${readyCount} READY` : "NOTHING TO CLAIM"}
        </button>
      </div>
    </div>
  `;
}

function getEntries(quests: QKState, period: questCatalog.QuestPeriod): QuestEntryState[] {
  if (period === questCatalog.QuestPeriod.DAILY) return quests.daily.quests;
  if (period === questCatalog.QuestPeriod.WEEKLY) return quests.weekly.quests;
  if (period === questCatalog.QuestPeriod.MONTHLY) return quests.monthly.quests;
  return quests.repeated;
}

function resolveRow(def: questCatalog.QuestDefinition, entry?: QuestEntryState): QuestRow {
  const e = entry ?? { id: def.id, title: def.title, progress: 0, baselineValue: 0, isClaimed: false, isMet: false, goldReward: 0, diamondReward: 0, faithReward: 0, talentPointReward: 0, metric: "", target: def.target };
  const isReady = e.progress >= def.target;
  return {
    id: def.id,
    title: def.title,
    desc: def.desc,
    target: def.target,
    progress: e.progress,
    isReady,
    isMet: e.isMet ?? isReady,
    isClaimed: e.isClaimed,
    rewardGold: e.goldReward ?? def.rewardGold,
    rewardDiamonds: e.diamondReward ?? def.rewardDiamonds,
  };
}

interface QuestRow {
  id: string;
  title: string;
  desc: string;
  target: number;
  progress: number;
  isReady: boolean;
  isMet: boolean;
  isClaimed: boolean;
  rewardGold: number;
  rewardDiamonds: number;
}

function questRowHTML(row: QuestRow, onClaimQuest: (id: string) => void): string {
  const pct = row.target > 0 ? Math.min(1, row.progress / row.target) : 0;
  return `
          <div class="quest-row ${row.isMet && !row.isClaimed ? "ready" : ""} ${row.isClaimed ? "claimed" : ""}">
      <div class="quest-info">
        <div class="quest-title">${row.title.toUpperCase()}</div>
        <div class="quest-desc">${row.desc}</div>
        <div class="quest-progress">
          <div class="quest-progress-track">
            <div class="quest-progress-fill" style="width:${(pct * 100).toFixed(0)}%;background:${row.isReady ? colors.success : colors.mana};"></div>
          </div>
          <div class="quest-progress-label">${row.progress} / ${row.target}</div>
        </div>
      </div>
      <div class="quest-reward">
        <div class="quest-reward-currency">+${formatShort(row.rewardGold)} CR</div>
        ${row.rewardDiamonds > 0 ? `<div class="quest-reward-currency">+${formatShort(row.rewardDiamonds)} DIA</div>` : ""}
      </div>
      <div class="quest-action">
        <button
          class="forgery-btn ${row.isReady && !row.isClaimed ? "primary" : "default"}"
          data-claim-quest="${row.id}"
          ${row.isReady && !row.isClaimed ? "" : "disabled"}
        >
          ${row.isClaimed ? "PAID" : row.isReady ? "CLAIM" : `${row.progress}/${row.target}`}
        </button>
      </div>
    </div>
  `;
}

export const QuestPeriodEntry = {
  entries: [
    { period: questCatalog.QuestPeriod.DAILY, label: "DAILY", color: "#F5C542" },
    { period: questCatalog.QuestPeriod.WEEKLY, label: "WEEKLY", color: "#38BDF8" },
    { period: questCatalog.QuestPeriod.MONTHLY, label: "MONTHLY", color: "#34D399" },
    { period: questCatalog.QuestPeriod.REPEATED, label: "REPEATED", color: "#F472B6" },
  ] as const,
};

