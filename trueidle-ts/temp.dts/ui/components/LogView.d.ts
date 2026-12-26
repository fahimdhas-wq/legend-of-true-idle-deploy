import type { LogEntry } from "../../model/GameState";
import "./components.css";
export declare const LOG_VIEW_CLASS = "sui-log sui-root";
export declare const LOG_VIEW_FILTERS: readonly ["all", "combat", "loot", "skills", "system"];
export type LogFilterKey = (typeof LOG_VIEW_FILTERS)[number];
export declare const LOG_FILTER_LABELS: Record<LogFilterKey, string>;
/**
 * Kotlin filter: category match AND (blank query OR text contains query,
 * case-insensitively). The query is only matched against `log.text`.
 */
export declare function filterLogs(logs: readonly LogEntry[], currentFilter: string, searchQuery: string): LogEntry[];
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
export declare function logViewHTML(props: LogViewProps): string;
