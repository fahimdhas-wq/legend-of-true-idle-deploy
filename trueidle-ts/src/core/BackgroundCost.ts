// BackgroundCost.ts — TS port of Kotlin core/BackgroundCost.kt.
// Rough cost model for background play. Pure arithmetic (estimate, not a measurement).

export interface BackgroundCostRange {
  lowPctPerHour: number;
  highPctPerHour: number;
}

export const BackgroundCost = {
  /** Assumed average current of one busy mobile core, in mA. */
  ASSUMED_CORE_MA: 250.0,
  /** Assumed overhead of a foreground service that is otherwise idle, in mA. */
  SERVICE_OVERHEAD_MA: 8.0,
  /** Assumed battery capacity used to turn mA into a percentage, in mAh. */
  ASSUMED_BATTERY_MAH: 4500.0,
  /** Spread applied around the central estimate, since devices differ widely. */
  LOW_FACTOR: 0.6,
  HIGH_FACTOR: 2.0,

  /** Battery drain in percent of capacity per hour for the given measured CPU load. */
  batteryPctPerHour(cpuPercentOfOneCore: number): BackgroundCostRange {
    const cpu = Math.max(0, Number.isFinite(cpuPercentOfOneCore) ? cpuPercentOfOneCore : 0);
    const ma = (cpu / 100.0) * BackgroundCost.ASSUMED_CORE_MA + BackgroundCost.SERVICE_OVERHEAD_MA;
    const central = (ma / BackgroundCost.ASSUMED_BATTERY_MAH) * 100.0;
    return {
      lowPctPerHour: central * BackgroundCost.LOW_FACTOR,
      highPctPerHour: central * BackgroundCost.HIGH_FACTOR,
    };
  },
} as const;
