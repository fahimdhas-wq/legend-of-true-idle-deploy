// AmbientMotion.ts — TS port of Kotlin ui/motion/AmbientMotion.kt.
// Motion quality tiers, the anti-oscillation adaptive regulator and the ambient clock.

export enum MotionQuality {
  LEAN = "LEAN",
  BALANCED = "BALANCED",
  FULL = "FULL",
}

const QUALITY_ORDER: Readonly<Record<MotionQuality, number>> = {
  [MotionQuality.LEAN]: 0,
  [MotionQuality.BALANCED]: 1,
  [MotionQuality.FULL]: 2,
};

/** Kotlin MotionQuality.frameSkip. */
export function motionFrameSkip(quality: MotionQuality): number {
  switch (quality) {
    case MotionQuality.FULL: return 1;
    case MotionQuality.BALANCED: return 2;
    case MotionQuality.LEAN: return 3;
  }
}

export function isLeanQuality(quality: MotionQuality): boolean {
  return quality === MotionQuality.LEAN;
}

export function stepDownQuality(quality: MotionQuality): MotionQuality {
  return quality === MotionQuality.FULL ? MotionQuality.BALANCED : MotionQuality.LEAN;
}

export function stepUpQuality(quality: MotionQuality, maxQuality: MotionQuality = MotionQuality.FULL): MotionQuality {
  const next = quality === MotionQuality.LEAN ? MotionQuality.BALANCED : MotionQuality.FULL;
  return QUALITY_ORDER[next] > QUALITY_ORDER[maxQuality] ? maxQuality : next;
}

export const SLOW_WINDOWS_TO_STEP_DOWN = 2;
export const CLEAN_WINDOWS_TO_STEP_UP = 4;

/**
 * Kotlin AdaptiveQualityStateMachine:
 * - Down-tiers after SLOW_WINDOWS_TO_STEP_DOWN consecutive janky windows.
 * - Up-tiers cautiously after CLEAN_WINDOWS_TO_STEP_UP consecutive clean windows,
 *   never above ceilingQuality.
 */
export class AdaptiveQualityStateMachine {
  currentQuality: MotionQuality;
  readonly ceilingQuality: MotionQuality;
  private consecutiveSlowWindows = 0;
  private consecutiveCleanWindows = 0;

  constructor(ceilingQuality: MotionQuality) {
    this.ceilingQuality = ceilingQuality;
    this.currentQuality = ceilingQuality;
  }

  onWindow(frames: number, slowFrames: number, worstMs: number): MotionQuality {
    if (frames <= 0) return this.currentQuality;
    const slowFrac = slowFrames / frames;
    const isSlow = slowFrac > 0.12 || worstMs > 80;
    const isClean = slowFrac < 0.03 && worstMs <= 40;

    if (isSlow) {
      this.consecutiveSlowWindows += 1;
      this.consecutiveCleanWindows = 0;
      if (this.consecutiveSlowWindows >= SLOW_WINDOWS_TO_STEP_DOWN) {
        this.currentQuality = stepDownQuality(this.currentQuality);
        this.consecutiveSlowWindows = 0;
      }
    } else if (isClean) {
      this.consecutiveCleanWindows += 1;
      this.consecutiveSlowWindows = 0;
      if (this.consecutiveCleanWindows >= CLEAN_WINDOWS_TO_STEP_UP) {
        this.currentQuality = stepUpQuality(this.currentQuality, this.ceilingQuality);
        this.consecutiveCleanWindows = 0;
      }
    } else {
      this.consecutiveSlowWindows = 0;
      this.consecutiveCleanWindows = 0;
    }
    return this.currentQuality;
  }

  resetTo(quality: MotionQuality): void {
    this.currentQuality = quality;
    this.consecutiveSlowWindows = 0;
    this.consecutiveCleanWindows = 0;
  }
}

const TWO_PI = Math.PI * 2;
export const PULSE_PERIOD_SECONDS = 1.25;
export const WRAP_SECONDS = 60;

/** Kotlin AmbientMotion clock: pulse and phase helpers driven by elapsed seconds. */
export class AmbientMotion {
  quality: MotionQuality;
  seconds = 0;

  constructor(initialQuality: MotionQuality = MotionQuality.BALANCED) {
    this.quality = initialQuality;
  }

  /** Kotlin pulse: 0.5 - 0.5 * cos(2pi * seconds / 1.25). */
  get pulse(): number {
    return 0.5 - 0.5 * Math.cos((TWO_PI * this.seconds) / PULSE_PERIOD_SECONDS);
  }

  /** Kotlin phase(periodSec): wrapped progress in 0..1, 0 for non-positive periods. */
  phase(periodSec: number): number {
    if (!(periodSec > 0)) return 0;
    const wrapped = this.seconds % periodSec;
    return Math.max(0, Math.min(1, wrapped / periodSec));
  }

  /** Advance the ambient clock; wrapped at WRAP_SECONDS like the Kotlin frame loop. */
  advance(dtSeconds: number): void {
    if (!Number.isFinite(dtSeconds) || dtSeconds <= 0) return;
    this.seconds = (this.seconds + dtSeconds) % WRAP_SECONDS;
  }

  /** Frame-skip aware advance: only updates on every Nth frame for the active quality. */
  advanceFrame(frameIndex: number, elapsedSeconds: number): void {
    const skip = motionFrameSkip(this.quality);
    if (frameIndex % skip === 0) {
      this.seconds = ((elapsedSeconds % WRAP_SECONDS) + WRAP_SECONDS) % WRAP_SECONDS;
    }
  }
}

/** Kotlin detectMotionQuality over navigator hints; falls back to BALANCED. */
export function detectMotionQuality(): MotionQuality {
  try {
    if (typeof navigator === "undefined") return MotionQuality.BALANCED;
    const cores = Number(navigator.hardwareConcurrency) || 0;
    const nav = navigator as Navigator & { deviceMemory?: number };
    const ramGb = Number(nav.deviceMemory) || 0;
    const ramMb = ramGb * 1024;
    if (cores > 0 && cores <= 2) return MotionQuality.LEAN;
    if (ramMb > 0 && ramMb <= 1536) return MotionQuality.LEAN;
    if (cores >= 8 && ramMb >= 4096) return MotionQuality.FULL;
    return MotionQuality.BALANCED;
  } catch {
    return MotionQuality.BALANCED;
  }
}
