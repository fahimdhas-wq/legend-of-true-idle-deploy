// XpProgressBar.ts — HTML-string port of Kotlin ui/components/XpProgressBar.kt
//
// Both Kotlin overloads (Long and Double) collapse into one API here. The Kotlin
// `className` parameter names the skill/class label, so it keeps that name;
// `cssClass` is the optional HTML class for layout.

import { colors } from "../theme";
import { short } from "../../core/BigNumberFormatter";
import { GameCaps } from "../../core/GameCaps";
import { dataAttrs, escapeAttr, escapeHtml, themeVars } from "./render_utils";
import "./components.css";

export const XP_PROGRESS_CLASS = "xp-progress sui-root";
export const XP_PROGRESS_HEAD_CLASS = "xp-progress-head";
export const XP_PROGRESS_LABEL_CLASS = "xp-progress-label";
export const XP_PROGRESS_LEVEL_CLASS = "xp-progress-level";
export const XP_PROGRESS_READOUT_CLASS = "xp-progress-readout";
export const XP_PROGRESS_TRACK_CLASS = "xp-progress-track";
export const XP_PROGRESS_FILL_CLASS = "xp-progress-fill";
export const XP_PROGRESS_REMAINING_CLASS = "xp-progress-remaining";

export interface XpProgressBarProps {
  /** Kotlin `className`: the skill/class name shown in the header. */
  className?: string;
  level: number;
  currentXp: number;
  requiredXp: number;
  barColor?: string;
  isMaxLevel?: boolean;
  skillName?: string;
  showRemaining?: boolean;
  /** Set true for the frame(s) after a level-up to run the flash sweep. */
  levelUp?: boolean;
  /** Optional HTML class for positioning. */
  cssClass?: string;
  testId?: string;
}

export function xpProgressBarHTML(props: XpProgressBarProps): string {
  const barColor = props.barColor ?? colors.success;
  const atMax = props.isMaxLevel === true || props.level >= GameCaps.MAX_LEVEL;
  const required = props.requiredXp;

  let progress: number;
  if (atMax) {
    progress = 1;
  } else if (!Number.isFinite(required) || required <= 0) {
    progress = 0;
  } else {
    let current = props.currentXp;
    if (!Number.isFinite(current) || current <= 0) current = 0;
    progress = Math.max(0, Math.min(1, current / required));
  }

  const label = props.className && props.className.length > 0 ? props.className : (props.skillName ?? "");
  const header = `◈ ${label.toUpperCase()}`;
  const levelText = atMax ? "MAX" : `LVL ${props.level}`;
  const readout = atMax
    ? "MAX LEVEL"
    : `${short(props.currentXp)} / ${short(required)} (${Math.trunc(progress * 100)}%)`;

  let remainingText = "";
  if (props.showRemaining && !atMax) {
    const current = Number.isFinite(props.currentXp) ? props.currentXp : 0;
    const remaining = Number.isFinite(required) ? Math.max(0, required - current) : 0;
    remainingText = `${short(remaining)} XP TO LEVEL ${props.level + 1}`;
  }

  const cssClass = props.cssClass ? ` ${props.cssClass}` : "";
  const tip = progress >= 0.02 && progress <= 0.99 ? '<span class="xp-progress-tip"></span>' : "";
  return `
    <div class="${XP_PROGRESS_CLASS}${props.levelUp ? " is-level-up" : ""}${cssClass}"
         style="${themeVars()};--xp-color:${escapeAttr(barColor)}"
         ${dataAttrs({ testid: props.testId })}
         data-xp-progress data-level="${props.level}" data-progress="${progress.toFixed(4)}"
         role="progressbar" aria-label="${escapeAttr(header)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${progress.toFixed(4)}">
      <div class="${XP_PROGRESS_HEAD_CLASS}">
        <span class="${XP_PROGRESS_LABEL_CLASS}">${escapeHtml(header)}</span>
        <span class="${XP_PROGRESS_LEVEL_CLASS}">${escapeHtml(levelText)}</span>
        <span class="${XP_PROGRESS_READOUT_CLASS}">${escapeHtml(readout)}</span>
      </div>
      <div class="${XP_PROGRESS_TRACK_CLASS}">
        <div class="${XP_PROGRESS_FILL_CLASS}" style="width:${(progress * 100).toFixed(2)}%">${tip}</div>
      </div>
      ${remainingText ? `<span class="${XP_PROGRESS_REMAINING_CLASS}">${escapeHtml(remainingText)}</span>` : ""}
    </div>`;
}
