import { Achievement, GameState } from "../../../model/GameState";
import type { RewardFilter } from "./SettingsQuestsSection";
export interface AchievementsSectionProps {
    state: GameState;
    categoryFilter?: string;
    statusFilter?: RewardFilter;
}
export declare function categoryColor(category: string): string;
export declare function achievementsSectionHTML(props: AchievementsSectionProps): string;
/** Standalone filter helpers for hosts that only have the achievement array. */
export declare function achievementFilterCounts(achievements: Achievement[], category?: string): {
    all: number;
    ready: number;
    open: number;
    done: number;
};
