import { GameState } from "../../../model/GameState";
import type { QuestPeriod } from "../../../core/QuestCatalog";
export type RewardFilter = "ALL" | "READY" | "OPEN" | "DONE";
export interface QuestsSectionProps {
    state: GameState;
    selectedPeriod?: QuestPeriod;
    statusFilter?: RewardFilter;
    nowMs?: number;
}
export declare const QUEST_PERIODS: QuestPeriod[];
export declare function questPeriodLabel(period: QuestPeriod, nowMs: number): string;
export declare function questMsUntilReset(period: QuestPeriod, nowMs: number): number;
export declare function questsSectionHTML(props: QuestsSectionProps): string;
