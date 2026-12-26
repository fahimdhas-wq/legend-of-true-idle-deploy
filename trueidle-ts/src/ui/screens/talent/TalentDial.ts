// TalentDial.ts — TS port of Kotlin ui/screens/TalentDial.kt.
//
// One cell of the auto-combat dial matrix. Kotlin draws the progress arc with a Canvas;
// the DOM version uses a masked conic-gradient ring so it stays crisp and resolution-free.

import type { Talent } from "../../../model/GameState";
import { cooldownSeconds } from "../../../core/TalentMath";
import { talentAccentVar, talentCode } from "./TalentVisuals";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function trunc(value: number): number {
  return Math.trunc(Number.isFinite(value) ? value : 0);
}

/** One dial cell. Mirrors TalentDial(talentId, name, remaining, total, isActive, activeRemaining). */
export function talentDialHTML(talent: Talent): string {
  const total = cooldownSeconds(talent, talent.rank);
  const remaining = Math.max(0, talent.cooldownRemaining);
  const isActive = talent.isActive;
  const cooling = !isActive && remaining > 0;
  const isReady = !isActive && !cooling;

  const progress = cooling ? (total > 0 ? (total - remaining) / total : 1) : 1;
  const clamped = Math.max(0, Math.min(1, progress));

  const ringColor = isActive
    ? "var(--talent-green)"
    : cooling
      ? "var(--talent-gold)"
      : talentAccentVar(talent.id);

  const stateClass = isActive ? "is-active" : cooling ? "is-cooling" : "is-ready";
  const timerText = isActive
    ? `${trunc(talent.durationRemaining)}s`
    : cooling
      ? `${trunc(remaining)}s`
      : "READY";

  return `
    <div class="talent-dial ${stateClass}" data-talent-dial="${esc(talent.id)}"
      style="--talent-accent:${talentAccentVar(talent.id)};--talent-ring:${ringColor};--talent-progress:${(clamped * 360).toFixed(2)}deg;">
      <div class="talent-dial-face">
        <span class="talent-dial-halo" aria-hidden="true"></span>
        <span class="talent-dial-ring" aria-hidden="true"></span>
        ${isReady ? '<span class="talent-dial-glint" aria-hidden="true"></span>' : ""}
        <span class="talent-dial-glyph ${cooling ? "is-cooling" : ""}" aria-hidden="true">${esc(talentCode(talent.id))}</span>
        <span class="talent-dial-timer">${esc(timerText)}</span>
      </div>
      <span class="talent-dial-name">${esc(talent.name.toUpperCase())}</span>
      <span class="talent-dial-total">of ${trunc(total)}s</span>
    </div>`;
}
