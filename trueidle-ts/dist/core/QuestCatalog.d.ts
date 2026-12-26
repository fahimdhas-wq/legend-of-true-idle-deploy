export type QuestPeriod = "DAILY" | "WEEKLY" | "MONTHLY" | "REPEATED";
export declare const QuestPeriod: {
    readonly DAILY: QuestPeriod;
    readonly WEEKLY: QuestPeriod;
    readonly MONTHLY: QuestPeriod;
    readonly REPEATED: QuestPeriod;
};
export declare function periodLabel(p: QuestPeriod): string;
export interface QuestDefinition {
    id: string;
    title: string;
    desc: string;
    period: QuestPeriod;
    metric: string;
    target: number;
    rewardGold: number;
    rewardDiamonds: number;
}
export declare const DAILY: QuestDefinition[];
export declare const WEEKLY: QuestDefinition[];
export declare const MONTHLY: QuestDefinition[];
export declare const REPEATED: QuestDefinition[];
export declare const ALL: QuestDefinition[];
export declare function byId(id: string): QuestDefinition | undefined;
export declare function forPeriod(period: QuestPeriod): QuestDefinition[];
/** Local epoch day, same as Kotlin DailyLoginDetector.currentEpochDay. */
export declare function currentEpochDay(nowMs?: number): number;
export declare function periodKey(period: QuestPeriod, nowMs: number, epochDay: number): string;
