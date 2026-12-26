// MotionEnvironment.ts — TS port of Kotlin ui/motion/MotionEnvironment.kt.
// Effective reduced-motion, animation scale, screen-shake and haptics signals.
// Kotlin reads Settings.Global.ANIMATOR_DURATION_SCALE; on web the counterpart is
// the prefers-reduced-motion media query.

export interface MotionEnvironment {
  reducedMotion: boolean;
  animationScale: number;
  screenShakeEnabled: boolean;
  hapticsEnabled: boolean;
}

export const DEFAULT_MOTION_ENVIRONMENT: MotionEnvironment = {
  reducedMotion: false,
  animationScale: 1,
  screenShakeEnabled: true,
  hapticsEnabled: true,
};

const SCALE_PREF_KEY = "trueidle.animationScale";
const REDUCED_PREF_KEY = "trueidle.reducedMotion";

/** Kotlin readSystemAnimatorZero: true when the OS asks for reduced motion. */
export function readSystemAnimatorZero(): boolean {
  try {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

/** Kotlin rememberEffectiveReducedMotion(settingReducedMotion). */
export function effectiveReducedMotion(settingReducedMotion: boolean): boolean {
  return settingReducedMotion || readSystemAnimatorZero();
}

/** Kotlin LocalAnimationScale coercion: never below 0.25. */
export function clampAnimationScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.max(0.25, Math.min(4, scale));
}

export function readStoredAnimationScale(): number {
  try {
    if (typeof localStorage === "undefined") return 1;
    const raw = Number(localStorage.getItem(SCALE_PREF_KEY));
    return Number.isFinite(raw) && raw > 0 ? clampAnimationScale(raw) : 1;
  } catch {
    return 1;
  }
}

export function storeAnimationScale(scale: number): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(SCALE_PREF_KEY, String(clampAnimationScale(scale)));
  } catch {
    void 0;
  }
}

export function readStoredReducedMotion(): boolean {
  try {
    if (typeof localStorage === "undefined") return false;
    return localStorage.getItem(REDUCED_PREF_KEY) === "1";
  } catch {
    return false;
  }
}

export function storeReducedMotion(enabled: boolean): void {
  try {
    if (typeof localStorage !== "undefined") localStorage.setItem(REDUCED_PREF_KEY, enabled ? "1" : "0");
  } catch {
    void 0;
  }
}

/** Combined motion environment from the player settings. */
export function resolveMotionEnvironment(input: {
  reducedMotion?: boolean;
  animationScale?: number;
  screenShakeEnabled?: boolean;
  hapticsEnabled?: boolean;
  batterySaver?: boolean;
}): MotionEnvironment {
  const reduced = effectiveReducedMotion(Boolean(input.reducedMotion));
  return {
    reducedMotion: reduced,
    animationScale: clampAnimationScale(input.animationScale ?? 1),
    screenShakeEnabled: !reduced && input.screenShakeEnabled !== false,
    hapticsEnabled: input.hapticsEnabled !== false && input.batterySaver !== true,
  };
}

/** Kotlin odometer animation duration: 220ms / scale, at least 60ms. */
export function odometerDurationMs(animationScale: number): number {
  return Math.max(60, Math.trunc(220 / clampAnimationScale(animationScale)));
}

/** Subscribe to OS reduced-motion changes; returns an unsubscribe function. */
export function watchSystemReducedMotion(onChange: (reduced: boolean) => void): () => void {
  try {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (event: MediaQueryListEvent) => onChange(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  } catch {
    return () => undefined;
  }
}

/** CSS value helpers for motion-aware transitions. */
export function motionTransitionMs(ms: number, env: MotionEnvironment): number {
  if (env.reducedMotion) return 0;
  return Math.round(ms / env.animationScale);
}
