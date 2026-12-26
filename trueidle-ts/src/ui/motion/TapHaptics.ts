// TapHaptics.ts — TS port of Kotlin ui/motion/TapHaptics.kt.
// Light tick for a tap, gated by the player's haptics setting and battery saver.

export const TAP_HAPTIC_MS = 8;

/** Kotlin rememberTapHaptic: no-op when haptics are off or the platform has no vibration. */
export function tapHaptic(enabled: boolean): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(TAP_HAPTIC_MS);
    }
  } catch {
    // Vibration can be blocked by browser policy; a blocked haptic must never break a click.
  }
}

/** Returns a stable tap function that reads the latest enabled flag at call time. */
export function createTapHaptic(isEnabled: () => boolean): () => void {
  return () => tapHaptic(isEnabled());
}

/** Kotlin hapticClickable: run the tap, then the click action. */
export function hapticClick(enabled: boolean, onClick: () => void): void {
  tapHaptic(enabled);
  onClick();
}

/** Longer confirmation pulse for milestone events (not in Kotlin, kept optional). */
export function confirmHaptic(enabled: boolean): void {
  if (!enabled) return;
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate([12, 40, 18]);
    }
  } catch {
    void 0;
  }
}
