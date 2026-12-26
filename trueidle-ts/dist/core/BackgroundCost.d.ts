export interface BackgroundCostRange {
    lowPctPerHour: number;
    highPctPerHour: number;
}
export declare const BackgroundCost: {
    /** Assumed average current of one busy mobile core, in mA. */
    readonly ASSUMED_CORE_MA: 250;
    /** Assumed overhead of a foreground service that is otherwise idle, in mA. */
    readonly SERVICE_OVERHEAD_MA: 8;
    /** Assumed battery capacity used to turn mA into a percentage, in mAh. */
    readonly ASSUMED_BATTERY_MAH: 4500;
    /** Spread applied around the central estimate, since devices differ widely. */
    readonly LOW_FACTOR: 0.6;
    readonly HIGH_FACTOR: 2;
    /** Battery drain in percent of capacity per hour for the given measured CPU load. */
    readonly batteryPctPerHour: (cpuPercentOfOneCore: number) => BackgroundCostRange;
};
