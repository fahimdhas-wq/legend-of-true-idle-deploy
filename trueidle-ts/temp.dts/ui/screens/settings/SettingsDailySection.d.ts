import { GameState } from "../../../model/GameState";
import type { DailyReward } from "../../../core/DailyLogin";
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
export declare function dailySectionHTML(props: DailySectionProps): string;
/** Exposed for tests/host wiring; the HTML uses the same reward chip helper. */
export declare function dailyRewardChipsHTML(reward: DailyReward, isSprint: boolean): string;
