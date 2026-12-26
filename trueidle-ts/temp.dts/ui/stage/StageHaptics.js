// StageHaptics.ts — TS port of Kotlin ui/stage/StageHaptics.kt.
// Rate-limited tactile feedback for battle impacts, kills, and major skills.
function safeNowMs() {
    return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
}
/** Chromium blocks navigator.vibrate until the first user gesture; track it so we stay silent before then. */
let userGestureSeen = false;
if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    const arm = () => { userGestureSeen = true; };
    window.addEventListener("pointerdown", arm, { once: true, passive: true });
    window.addEventListener("keydown", arm, { once: true, passive: true });
}
function canVibrate() {
    return userGestureSeen && typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
}
export class StageHaptics {
    enabled;
    lastLightMs = 0;
    lastHeavyMs = 0;
    constructor(enabled = true) {
        this.enabled = enabled;
    }
    triggerCritOrParry() {
        if (!this.enabled)
            return;
        const now = safeNowMs();
        if (now - this.lastLightMs < StageHaptics.LIGHT_COOLDOWN_MS)
            return;
        this.lastLightMs = now;
        this.vibrate(8);
    }
    triggerHeavyImpact() {
        if (!this.enabled)
            return;
        const now = safeNowMs();
        if (now - this.lastHeavyMs < StageHaptics.HEAVY_COOLDOWN_MS)
            return;
        this.lastHeavyMs = now;
        this.vibrate(28);
    }
    vibrate(ms) {
        if (!canVibrate())
            return;
        try {
            navigator.vibrate(ms);
        }
        catch {
            // Haptics are best-effort; ignore blocked or unsupported environments.
        }
    }
    static LIGHT_COOLDOWN_MS = 120;
    static HEAVY_COOLDOWN_MS = 320;
}
/** Kotlin rememberStageHaptics. */
export function createStageHaptics(enabled) {
    return new StageHaptics(enabled);
}
