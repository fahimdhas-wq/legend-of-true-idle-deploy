// CyberModifiers.ts — TS/CSS port of Kotlin ui/motion/CyberModifiers.kt.
// Compose draw modifiers become pure CSS style builders for the HTML port.

import { colors } from "../theme";

/** Kotlin pacedMs: decorative durations follow the animation-speed setting (100 = authored pace). */
export function pacedMs(baseMs: number, animScale: number): number {
  return Math.max(1, Math.round(baseMs / Math.max(0.25, animScale)));
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  if (h.length < 6) return [255, 255, 255];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function rgba(hex: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (hex.startsWith("rgb")) return hex;
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

export function lerpHex(from: string, to: string, t: number): string {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const k = Math.max(0, Math.min(1, t));
  const mix = (i: number) => Math.round(a[i] + (b[i] - a[i]) * k);
  return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}

/** Kotlin cyberFlashBorder: box-shadow ring that fades with intensity 1 -> 0. */
export function cyberFlashBorderCss(accent: string, intensity: number, widthPx = 1.5): string {
  if (intensity <= 0.01) return "box-shadow:none;";
  const ring = rgba(lerpHex(accent, "#FFFFFF", intensity * 0.65), intensity * 0.85);
  return `box-shadow: inset 0 0 0 ${widthPx}px ${ring};`;
}

/** Kotlin cyberScanlineSweep: gradient band moving from -band to width + band, pos in 0..1. */
export function cyberScanlineSweepCss(accent: string, pos: number): string {
  if (pos < 0 || pos > 1) return "";
  const x = -10 + 120 * pos;
  return (
    `background-image: linear-gradient(90deg, transparent, ${rgba(accent, 0.24)}, rgba(255,255,255,0.35), transparent);` +
    `background-size: 64px 100%;background-repeat: no-repeat;background-position: ${x.toFixed(2)}% 0;`
  );
}

/** Kotlin readyBeaconPulse: alpha for corner brackets under the shared ambient pulse clock. */
export function readyBeaconAlpha(active: boolean, reducedMotion: boolean, ambientPulse: number): number {
  if (!active) return 0;
  return reducedMotion ? 0.80 : 0.38 + 0.57 * ambientPulse;
}

/** Corner bracket markup (top-left + bottom-right), port of readyBeaconPulse / tierAura brackets. */
export function cornerBracketsHTML(accent: string, alpha: number, armPx = 7, strokePx = 1.5): string {
  const a = Math.max(0, Math.min(1, alpha));
  const col = rgba(accent, a);
  const arm = armPx;
  const s = strokePx;
  return (
    `<span aria-hidden="true" style="position:absolute;left:0;top:0;width:${arm}px;height:${arm}px;pointer-events:none;` +
    `border-left:${s}px solid ${col};border-top:${s}px solid ${col};"></span>` +
    `<span aria-hidden="true" style="position:absolute;right:0;bottom:0;width:${arm}px;height:${arm}px;pointer-events:none;` +
    `border-right:${s}px solid ${col};border-bottom:${s}px solid ${col};"></span>`
  );
}

/** Kotlin tierAura: box-shadow perimeter glow + brackets + optional travelling bottom glint. */
export function tierAuraCss(
  accent: string,
  strength: number,
  ambientPulse: number,
  options: { reducedMotion?: boolean; edgeAlpha?: number; baseline?: boolean } = {},
): { boxShadow: string; bracketAlpha: number; glintCss: string } {
  const s = Math.max(0, Math.min(1, strength));
  const reduced = options.reducedMotion === true;
  const edgeAlpha = options.edgeAlpha ?? 0.16;
  const breath = reduced ? 0.72 : 0.34 + 0.66 * ambientPulse;
  const glow = (0.35 + 0.65 * s) * breath;
  const boxShadow = `inset 0 0 0 1px ${rgba(accent, edgeAlpha * glow)}` + `, 0 0 10px ${rgba(accent, edgeAlpha * glow * 0.8)}`;
  const bracketAlpha = (edgeAlpha + 0.42) * glow;
  let glintCss = "";
  if (!reduced && s > 0.35) {
    const span = 3.6 - 1.4 * s;
    const phase = ((ambientPulse * 0.5 + 0.5) * span) % 1;
    const left = Math.max(0, Math.min(100, phase * 100));
    const alpha = 0.16 + 0.26 * s;
    glintCss =
      `background-image: linear-gradient(90deg, transparent ${Math.max(0, left - 8)}%, ${rgba("#FFFFFF", alpha)} ${left}%, transparent ${Math.min(100, left + 8)}%);` +
      `background-repeat: no-repeat;background-size: 100% 1.5px;background-position: 0 100%;`;
  }
  return { boxShadow, bracketAlpha, glintCss };
}

/** Kotlin tierTraitGlow: breathing underline + sweeping glint. */
export function tierTraitGlowCss(accent: string, strength: number, phase: number, reducedMotion: boolean, ambientPulse = 0.5): string {
  const s = Math.max(0, Math.min(1, strength));
  const breath = reducedMotion ? 0.78 : 0.35 + 0.65 * ambientPulse;
  const base = rgba(accent, (0.22 + 0.40 * s) * breath);
  if (reducedMotion) return `border-bottom:1.5px solid ${base};`;
  const glint = Math.max(0, Math.min(1, phase));
  const white = 0.20 + 0.22 * s;
  const x = glint * 100;
  return (
    `border-bottom:1.5px solid ${base};` +
    `background-image: linear-gradient(90deg, transparent ${Math.max(0, x - 10)}%, ${rgba("#FFFFFF", white)} ${x}%, transparent ${Math.min(100, x + 10)}%);` +
    `background-repeat:no-repeat;background-size:100% 1.5px;background-position:0 100%;`
  );
}

/** Kotlin tierRail: solid tier-coloured edge bar on the left, painted after the background. */
export function tierRailCss(accent: string, widthPx = 3): string {
  return `border-left:${widthPx}px solid ${accent};`;
}

/** Kotlin holographicReveal: 190ms scale + scanline entrance (returns CSS transition state for progress 0..1). */
export function holographicRevealCss(accent: string, progress: number, reducedMotion: boolean, animScale = 1): string {
  if (reducedMotion) return "opacity:1;transform:none;";
  const p = Math.max(0, Math.min(1, progress));
  const scaleY = 0.93 + 0.07 * p;
  const scaleX = 0.97 + 0.03 * p;
  const transitionMs = pacedMs(190, animScale);
  const bandAlpha = 0.55 * (1 - p);
  const band = p > 0.01 && p < 0.99
    ? `background-image: linear-gradient(180deg, transparent, ${rgba(accent, 0.25 * (1 - p))}, ${rgba("#FFFFFF", bandAlpha)});background-size:100% 18px;background-repeat:no-repeat;background-position:0 ${(p * 100).toFixed(2)}%;`
    : "";
  return `opacity:${p.toFixed(3)};transform:scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)});transition:opacity ${transitionMs}ms cubic-bezier(0.4,0,0.2,1), transform ${transitionMs}ms cubic-bezier(0.4,0,0.2,1);${band}`;
}

/** Ambient pulse helper equivalent to AmbientMotion.pulse (period 3.2s default). */
export function ambientPulseAt(seconds: number, periodSec = 3.2): number {
  return 0.5 + 0.5 * Math.sin((seconds / Math.max(0.001, periodSec)) * Math.PI * 2);
}

export const CYBER_ACCENTS = {
  primary: colors.chrome,
  gold: colors.credits,
  danger: colors.danger,
  success: colors.success,
} as const;
