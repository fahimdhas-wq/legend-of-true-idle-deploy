// StageHaptics.ts — TS port of Kotlin ui/stage/StageHaptics.kt.
// Rate-limited tactile feedback for battle impacts, kills, and major skills.

function safeNowMs(): number {
  return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
}

/** Chromium blocks navigator.vibrate until the first user gesture; track it so we stay silent before then. */
let userGestureSeen = false;
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
  const arm = () => { userGestureSeen = true; };
  window.addEventListener("pointerdown", arm, { once: true, passive: true });
  window.addEventListener("keydown", arm, { once: true, passive: true });
}

function canVibrate(): boolean {
  return userGestureSeen && typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}

export class StageHaptics {
  private lastLightMs = 0;
  private lastHeavyMs = 0;

  constructor(public enabled = true) {}

  triggerCritOrParry(): void {
    if (!this.enabled) return;
    const now = safeNowMs();
    if (now - this.lastLightMs < StageHaptics.LIGHT_COOLDOWN_MS) return;
    this.lastLightMs = now;
    this.vibrate(8);
  }

  triggerHeavyImpact(): void {
    if (!this.enabled) return;
    const now = safeNowMs();
    if (now - this.lastHeavyMs < StageHaptics.HEAVY_COOLDOWN_MS) return;
    this.lastHeavyMs = now;
    this.vibrate(28);
  }

  private vibrate(ms: number): void {
    if (!canVibrate()) return;
    try {
      navigator.vibrate(ms);
    } catch {
      // Haptics are best-effort; ignore blocked or unsupported environments.
    }
  }

  static readonly LIGHT_COOLDOWN_MS = 120;
  static readonly HEAVY_COOLDOWN_MS = 320;
}

/** Kotlin rememberStageHaptics. */
export function createStageHaptics(enabled: boolean): StageHaptics {
  return new StageHaptics(enabled);
}
