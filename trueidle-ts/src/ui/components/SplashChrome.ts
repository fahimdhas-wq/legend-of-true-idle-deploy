// SplashChrome.ts — TS port of Kotlin ui/components/SplashChrome.kt.
// SFX toggle chip, gold pixel corner notches, and the Dragonfall crest lockup.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";
import { assetUrl, spriteImgHTML } from "../assets/assetUrl";

/** Kotlin AudioEqualizerGlyph: 3-bar equalizer (CSS bars), muted draws the slash. */
export function audioEqualizerGlyphHTML(active: boolean, accent: string, seconds = 0): string {
  const heights = active
    ? [
        0.42 + 0.48 * Math.abs(Math.sin(seconds * 5.2)),
        0.55 + 0.45 * Math.abs(Math.sin(seconds * 6.8 + 1.1)),
        0.36 + 0.54 * Math.abs(Math.sin(seconds * 4.4 + 2.2)),
      ]
    : [0.25, 0.25, 0.25];
  const bars = heights.map((h) => {
    const pct = Math.round(Math.max(0.2, Math.min(1, h)) * 100);
    return `<span style="flex:1 1 0;height:${pct}%;background:${accent};align-self:flex-end;"></span>`;
  }).join("");
  const slash = active
    ? ""
    : `<span aria-hidden="true" style="position:absolute;left:0;top:50%;width:100%;height:1.5px;background:${accent};transform:rotate(-30deg);"></span>`;
  return `<span style="position:relative;display:inline-flex;align-items:flex-end;gap:1px;width:14px;height:14px;">${bars}${slash}</span>`;
}

/** Kotlin SplashSoundToggleChip. Emits data-boot-sound button (min 48px touch target). */
export function splashSoundToggleChipHTML(input: {
  soundEnabled: boolean;
  testTag: string;
  seconds?: number;
}): string {
  const accent = input.soundEnabled ? colors.chrome : colors.textDisabled;
  const border = input.soundEnabled ? "rgba(110, 198, 255, 0.65)" : colors.border;
  return `
    <button type="button" class="splash-sound-toggle" data-boot-sound data-testid="${escapeHtml(input.testTag)}"
      style="min-height:48px;display:inline-flex;align-items:center;gap:5px;padding:0 10px;background:rgba(18, 20, 25, 0.86);border:1px solid ${border};border-radius:6px;cursor:pointer;">
      ${audioEqualizerGlyphHTML(input.soundEnabled, accent, input.seconds ?? 0)}
      <span style="font-size:11px;line-height:14px;color:${input.soundEnabled ? colors.chrome : colors.textSecondary};white-space:nowrap;">${input.soundEnabled ? "SFX" : "MUTE"}</span>
    </button>
  `;
}

/** Kotlin DragonfallCrestLockup: metallic emblem + TRUE IDLE title lockup. */
export function dragonfallCrestLockupHTML(input: {
  sectorTag?: string;
  subtitle?: string;
} = {}): string {
  const sectorTag = input.sectorTag ?? "APEX PROTOCOL";
  const subtitle = input.subtitle ?? "SPEC-OPS IDLE RPG";
  return `
    <div class="dragonfall-crest-lockup" style="display:flex;align-items:center;gap:10px;min-width:0;">
      <span style="width:44px;height:44px;flex:0 0 44px;background:${colors.base};border:1px solid rgba(245, 197, 66, 0.72);overflow:hidden;display:inline-flex;">
        <img src="${assetUrl("img_true_idle_emblem.jpg")}" alt="True IDLE emblem" width="44" height="44" style="width:44px;height:44px;object-fit:cover;">
      </span>
      <div style="flex:1 1 auto;min-width:0;">
        <div style="display:flex;align-items:center;gap:5px;">
          <span style="width:5px;height:5px;background:${colors.chrome};flex:0 0 5px;"></span>
          <span style="font-size:11px;letter-spacing:0.6px;color:${colors.chrome};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sectorTag)}</span>
        </div>
        <div style="height:2px;"></div>
        <div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:21px;font-weight:900;letter-spacing:2.2px;line-height:26px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">TRUE IDLE</div>
        <div style="font-size:11px;letter-spacing:1.2px;color:${colors.credits};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(subtitle)}</div>
      </div>
    </div>
  `;
}

/**
 * Kotlin Modifier.goldPixelCornerNotches: chunky stepped 16-bit gold corner notches.
 * In the HTML port these are four CSS corner spans; include the returned markup inside a
 * position:relative container.
 */
export function goldPixelCornerNotchesHTML(notchColor: string = colors.credits, outlineColor: string = colors.base, stepPx = 2.5): string {
  const s = stepPx;
  const horizontal = `${s * 3}px ${s}px`;
  const vertical = `${s}px ${s * 3}px`;
  const corner = (pos: string) =>
    `<span aria-hidden="true" style="position:absolute;${pos};width:${s * 3}px;height:${s * 3}px;pointer-events:none;background:` +
    `linear-gradient(${notchColor}, ${notchColor}) left bottom / ${horizontal} no-repeat, ` +
    `linear-gradient(${notchColor}, ${notchColor}) left bottom / ${vertical} no-repeat;` +
    `filter: drop-shadow(0 0 0 ${outlineColor});"></span>`;
  return `${corner("left:0;top:0;transform:rotate(180deg)")}${corner("right:0;top:0;transform:rotate(270deg)")}${corner("left:0;bottom:0;transform:rotate(90deg)")}${corner("right:0;bottom:0")}`;
}

/** Splash backdrop image stacks (uses the Kotlin splash art copied into public/assets/kotlin). */
export function splashBackdropLayersHTML(): string {
  return `
    <div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;">
      <img src="${assetUrl("img_splash_dragonfall_bg.png")}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0.92;">
      <img src="${assetUrl("img_splash_slain_wyrm.png")}" alt="" style="position:absolute;left:50%;bottom:12%;transform:translateX(-50%);max-width:60%;opacity:0.85;">
    </div>
  `;
}

/** Small helper to reuse the emblem image with a custom size. */
export function emblemImageHTML(size = 44): string {
  return spriteImgHTML("img_true_idle_emblem.jpg", "True IDLE emblem", size);
}
