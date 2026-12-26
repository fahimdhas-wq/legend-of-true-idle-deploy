// BatteryStatus.ts — TS port of Kotlin ui/power/BatteryStatus.kt.
// Browser counterpart of the Android BatteryManager read: uses the Web Battery Status API
// when present and reports percent = -1 when the platform does not expose it.

export interface BatterySnapshot {
  /** 0..100, or -1 when the platform will not report it. */
  percent: number;
  charging: boolean;
}

export const DEFAULT_BATTERY_REFRESH_MS = 30_000;

export function emptyBatterySnapshot(): BatterySnapshot {
  return { percent: -1, charging: false };
}

interface WebBatteryManager extends EventTarget {
  level: number;
  charging: boolean;
}

function batteryManager(): Promise<WebBatteryManager> | null {
  try {
    const nav = typeof navigator !== "undefined" ? (navigator as unknown as { getBattery?: () => Promise<WebBatteryManager> }) : null;
    if (!nav || typeof nav.getBattery !== "function") return null;
    return nav.getBattery();
  } catch {
    return null;
  }
}

function snapshotFromManager(manager: WebBatteryManager): BatterySnapshot {
  try {
    const level = Number(manager.level);
    const percent = Number.isFinite(level) ? Math.max(0, Math.min(100, Math.round(level * 100))) : -1;
    return { percent, charging: Boolean(manager.charging) };
  } catch {
    return emptyBatterySnapshot();
  }
}

/** One guarded battery read. Never throws; returns percent = -1 on failure. */
export async function readBatterySnapshot(): Promise<BatterySnapshot> {
  try {
    const pending = batteryManager();
    if (!pending) return emptyBatterySnapshot();
    const manager = await pending;
    return snapshotFromManager(manager);
  } catch {
    return emptyBatterySnapshot();
  }
}

/**
 * Kotlin rememberBatterySnapshot behavior: read once, then refresh every `refreshMs`.
 * Returns a stop function that clears the refresh timer and removes battery listeners.
 */
export function startBatteryWatch(
  onChange: (snapshot: BatterySnapshot) => void,
  refreshMs: number = DEFAULT_BATTERY_REFRESH_MS,
): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setInterval> | null = null;
  let manager: WebBatteryManager | null = null;
  let last: BatterySnapshot = emptyBatterySnapshot();

  const push = (next: BatterySnapshot) => {
    if (stopped) return;
    if (next.percent === last.percent && next.charging === last.charging) return;
    last = next;
    onChange(next);
  };

  const refresh = () => {
    void readBatterySnapshot().then(push);
  };

  void batteryManager()?.then((m) => {
    if (stopped) return;
    manager = m;
    push(snapshotFromManager(m));
    m.addEventListener("levelchange", refresh);
    m.addEventListener("chargingchange", refresh);
  }).catch(() => undefined);

  refresh();
  timer = setInterval(refresh, Math.max(5_000, refreshMs));

  return () => {
    stopped = true;
    if (timer !== null) clearInterval(timer);
    if (manager) {
      manager.removeEventListener("levelchange", refresh);
      manager.removeEventListener("chargingchange", refresh);
    }
  };
}

/** Battery percent at or below this level triggers the automatic battery saver. */
export const AUTO_BATTERY_SAVER_THRESHOLD_PCT = 20;

/** True when the snapshot is readable and at/below the saver threshold while not charging. */
export function shouldAutoEnableBatterySaver(snapshot: BatterySnapshot, thresholdPct = AUTO_BATTERY_SAVER_THRESHOLD_PCT): boolean {
  if (snapshot.percent < 0) return false;
  if (snapshot.charging) return false;
  return snapshot.percent <= thresholdPct;
}
