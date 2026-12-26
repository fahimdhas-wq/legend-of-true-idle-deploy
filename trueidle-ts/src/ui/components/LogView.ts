// LogView.ts — HTML-string port of Kotlin ui/components/LogView.kt
//
// Kotlin owns the search/filter UI state. In the web port the screen passes
// `searchQuery` and `currentFilter`; the clickable rows still carry data hooks so
// GameUI can update them, and `filterLogs` mirrors the Kotlin predicate exactly.

import { colors } from "../theme";
import type { LogEntry } from "../../model/GameState";
import { formatDuration } from "./render_utils";
import { scifiButtonHTML } from "./SciFiControls";
import { dataAttrs, escapeAttr, escapeHtml, themeVars } from "./render_utils";
import "./components.css";

export const LOG_VIEW_CLASS = "sui-log sui-root";
export const LOG_VIEW_FILTERS = ["all", "combat", "loot", "skills", "system"] as const;
export type LogFilterKey = (typeof LOG_VIEW_FILTERS)[number];

export const LOG_FILTER_LABELS: Record<LogFilterKey, string> = {
  all: "ALL",
  combat: "COMBAT",
  loot: "LOOT",
  skills: "CLASS",
  system: "SYSTEM",
};

const LOG_FILTER_ACCENTS: Record<LogFilterKey, string> = {
  all: colors.chrome,
  combat: colors.hp,
  loot: colors.credits,
  skills: colors.success,
  system: colors.chrome,
};

// TS log types are lowercase strings (e.g. "combat"); Kotlin uses an enum.
// Normalising here keeps the same badge mapping and filter categories.
function normaliseType(type: string): string {
  return (type ?? "").toLowerCase();
}

function badgeForType(type: string): { label: string; accent: string } {
  switch (normaliseType(type)) {
    case "combat":
      return { label: "CMB", accent: colors.hp };
    case "loot":
    case "gain":
      return { label: "LOT", accent: colors.credits };
    case "skill":
      return { label: "CLS", accent: colors.success };
    case "system":
    case "milestone":
      return { label: "SYS", accent: colors.chrome };
    default:
      return { label: "INFO", accent: colors.textPrimary };
  }
}

/**
 * Kotlin filter: category match AND (blank query OR text contains query,
 * case-insensitively). The query is only matched against `log.text`.
 */
export function filterLogs(logs: readonly LogEntry[], currentFilter: string, searchQuery: string): LogEntry[] {
  const query = searchQuery.trim();
  const filter = currentFilter || "all";
  return logs.filter((log) => {
    const type = normaliseType(log.type);
    const matchesCategory =
      filter === "combat"
        ? type === "combat"
        : filter === "loot"
          ? type === "loot" || type === "gain"
          : filter === "skills"
            ? type === "skill"
            : filter === "system"
              ? type === "system" || type === "milestone"
              : true;
    return matchesCategory && (query.length === 0 || log.text.toLowerCase().includes(query.toLowerCase()));
  });
}

function timestampText(timestampMs: number): string {
  if (!(timestampMs > 0)) return "--:--:--";
  const d = new Date(timestampMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export interface LogViewProps {
  logs: readonly LogEntry[];
  currentFilter?: string;
  searchQuery?: string;
  playTimeSeconds: number;
  /** Kotlin's temporary "COPIED" label; empty string shows "COPY LOG". */
  copyFeedback?: string;
  className?: string;
  testId?: string;
}

export function logViewHTML(props: LogViewProps): string {
  const currentFilter = props.currentFilter || "all";
  const searchQuery = props.searchQuery ?? "";
  const filtered = filterLogs(props.logs, currentFilter, searchQuery);
  const className = props.className ? ` ${props.className}` : "";
  const feedback = props.copyFeedback ?? "";
  const filterButtons = LOG_VIEW_FILTERS.map((key) => {
    const selected = currentFilter === key;
    const accent = LOG_FILTER_ACCENTS[key];
    return `
      <button type="button" class="sui-log-filter" role="tab" aria-pressed="${selected}"
              style="--filter-accent:${escapeAttr(accent)}"
              data-log-filter="${key}" data-action="log-filter" data-value="${key}"
              data-sound-effect="LOG_FILTER"
              ${dataAttrs({ testid: `log_filter_${key}` })}>${escapeHtml(LOG_FILTER_LABELS[key])}</button>`;
  }).join("");
  const rows = filtered
    .map((log) => {
      const badge = badgeForType(log.type);
      const isCombat = normaliseType(log.type) === "combat";
      return `
        <div class="sui-log-row" data-log-row data-log-type="${escapeAttr(normaliseType(log.type))}" data-log-id="${escapeAttr(String(log.id))}">
          <span class="sui-log-time">[${escapeHtml(timestampText(log.timestampMs))}]</span>
          <span class="sui-log-type" style="color:${escapeAttr(badge.accent)};border-color:${escapeAttr(badge.accent)}">${escapeHtml(badge.label)}</span>
          <span class="sui-log-text" style="color:${escapeAttr(isCombat ? colors.textPrimary : badge.accent)}">${escapeHtml(log.text)}</span>
        </div>`;
    })
    .join("");
  const empty = `<div class="sui-log-empty sui-meta">NO TELEMETRY MATCHING CURRENT PROTOCOL</div>`;
  const copyLabel = feedback.length > 0 ? feedback : "COPY LOG";
  const copyButton = scifiButtonHTML({
    label: copyLabel,
    color: colors.chrome,
    soundEffect: "MODAL_CONFIRM",
    dataAction: "log-copy",
    testId: "export_logs_button",
  });
  const clearButton = scifiButtonHTML({
    label: "CLEAR LOG",
    color: colors.hp,
    soundEffect: "LOG_CLEAR",
    dataAction: "log-clear",
    testId: "clear_logs_button",
  });
  return `
    <section class="${LOG_VIEW_CLASS}${className}" style="${themeVars()}"${dataAttrs({ testid: props.testId ?? "combat_logs_card" })}>
      <header class="sui-log-header">
        <span class="sui-log-title sui-title"><span style="color:${escapeAttr(colors.chrome)}">◈</span> MISSION TELEMETRY</span>
        <span class="sui-log-badge" style="color:${escapeAttr(colors.credits)}">PLAY: ${escapeHtml(formatDuration(props.playTimeSeconds))}</span>
      </header>
      <div class="sui-log-toolbar">
        <label class="sui-log-search">
          <span aria-hidden="true" style="color:${escapeAttr(colors.chrome)}">⌕</span>
          <input class="sui-log-search-input" type="text" value="${escapeAttr(searchQuery)}"
                 placeholder="FILTER LOG STREAM..." aria-label="Filter log stream"
                 data-log-search data-action="log-search" />
          ${searchQuery.length > 0
            ? `<button type="button" class="sui-log-icon-btn" aria-label="Clear log search"
                       data-log-search-clear data-action="log-search-clear">✕</button>`
            : ""}
        </label>
      </div>
      <div class="sui-log-filters" role="tablist" aria-label="Log filters">${filterButtons}</div>
      <div class="sui-log-actions">
        ${copyButton}
        ${clearButton}
        ${feedback ? `<span class="sui-log-feedback" data-log-feedback>${escapeHtml(feedback)}</span>` : ""}
      </div>
      <div class="sui-log-list" role="log" aria-label="Mission telemetry log" data-log-list>
        ${filtered.length === 0 ? empty : rows}
      </div>
    </section>`;
}
