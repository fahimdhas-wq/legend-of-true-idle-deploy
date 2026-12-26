export interface CalendarDayCell {
    day: number;
    claimed: boolean;
    current: boolean;
    rewardLabel: string;
}
/** Kotlin CalendarCard: 30-day login calendar grid with claimed/current/today states. */
export declare function calendarCardHTML(input: {
    title?: string;
    subtitle?: string;
    days: readonly CalendarDayCell[];
    columns?: number;
    accent?: string;
}): string;
/** Kotlin GrowthCard: progress summary card with label, value and meter. */
export declare function growthCardHTML(input: {
    title: string;
    value: string;
    progress: number;
    accent?: string;
    subtitle?: string;
    footer?: string;
}): string;
/** Kotlin RitualCard: streak/ritual card with day pips and claim state. */
export declare function ritualCardHTML(input: {
    title: string;
    subtitle?: string;
    days: readonly {
        label: string;
        done: boolean;
        current?: boolean;
    }[];
    buttonLabel?: string;
    action?: string;
    value?: string | number;
    accent?: string;
    disabled?: boolean;
}): string;
/** Kotlin LadderCard: tier ladder with current tier highlight and rewards. */
export declare function ladderCardHTML(input: {
    title?: string;
    tiers: readonly {
        label: string;
        value: string;
        current: boolean;
        reached: boolean;
    }[];
    accent?: string;
}): string;
/** Generic reward-day cell builder used by DailyBoard-style calendar feeds. */
export declare function buildCalendarDays(input: {
    totalDays: number;
    claimedDays: number;
    currentDay: number;
    rewardForDay: (day: number) => string;
}): CalendarDayCell[];
/** Compact currency label helper for reward cells. */
export declare function rewardCellLabel(amount: number, currency: "CR" | "DIA" | "FAITH" | "TP"): string;
