export interface BatterySnapshot {
    /** 0..100, or -1 when the platform will not report it. */
    percent: number;
    charging: boolean;
}
export declare const DEFAULT_BATTERY_REFRESH_MS = 30000;
export declare function emptyBatterySnapshot(): BatterySnapshot;
/** One guarded battery read. Never throws; returns percent = -1 on failure. */
export declare function readBatterySnapshot(): Promise<BatterySnapshot>;
/**
 * Kotlin rememberBatterySnapshot behavior: read once, then refresh every `refreshMs`.
 * Returns a stop function that clears the refresh timer and removes battery listeners.
 */
export declare function startBatteryWatch(onChange: (snapshot: BatterySnapshot) => void, refreshMs?: number): () => void;
/** Battery percent at or below this level triggers the automatic battery saver. */
export declare const AUTO_BATTERY_SAVER_THRESHOLD_PCT = 20;
/** True when the snapshot is readable and at/below the saver threshold while not charging. */
export declare function shouldAutoEnableBatterySaver(snapshot: BatterySnapshot, thresholdPct?: number): boolean;
