// SciFiControls.ts — HTML-string ports of the controls in Kotlin
// ui/components/SciFiControls.kt: the rich cut-corner button, the compact toggle
// switch, and the modal shell.
//
// The older `buttonHTML` in SciFiButton.ts is unchanged; this module is additive.
// All actions expose `data-action` so GameUI can delegate clicks.

import { colors } from "../theme";
import { dataAttrs, escapeAttr, escapeHtml, themeVars } from "./render_utils";
import "./components.css";

export const SCIFI_BUTTON_CLASS = "sui-btn";
export const SCIFI_SWITCH_CLASS = "sui-switch";
export const SCIFI_DIALOG_CLASS = "sui-dialog";
export const SCIFI_DIALOG_SCRIM_CLASS = "sui-dialog-scrim";

export interface SciFiButtonProps {
  label: string;
  /** Pre-rendered rich content; when omitted, the escaped label is used. */
  content?: string;
  color?: string;
  filled?: boolean;
  disabled?: boolean;
  soundEffect?: string;
  /** Click delegation hook, emitted as `data-action`. */
  dataAction?: string;
  /** Additional data-* hooks emitted verbatim (keys without the `data-` prefix). */
  extraAttrs?: Record<string, string | number | boolean | null | undefined>;
  className?: string;
  testId?: string;
}

/** Rich SciFiButton (dual chamfer, pressed scale, optional filled style). */
export function scifiButtonHTML(props: SciFiButtonProps): string {
  const color = props.color ?? colors.chrome;
  const className = props.className ? ` ${props.className}` : "";
  const content = props.content ?? escapeHtml(props.label);
  return `
    <button type="button"
            class="${SCIFI_BUTTON_CLASS}${props.filled ? " sui-btn--filled" : ""}${className}"
            style="${themeVars()};--btn-color:${escapeAttr(color)}"
            ${props.disabled ? "disabled" : ""}
            ${dataAttrs({
              ...props.extraAttrs,
              action: props.dataAction,
              soundEffect: props.soundEffect,
              testid: props.testId,
            })}
            aria-label="${escapeAttr(props.label)}">
      ${content}
    </button>`;
}

export interface SciFiSwitchProps {
  selected: boolean;
  label: string;
  color?: string;
  disabled?: boolean;
  soundEffect?: string;
  dataAction?: string;
  className?: string;
  testId?: string;
}

/** Compact cut-corner toggle switch (harvest auto-queue rows). */
export function scifiSwitchHTML(props: SciFiSwitchProps): string {
  const color = props.color ?? colors.chrome;
  const className = props.className ? ` ${props.className}` : "";
  return `
    <button type="button" role="switch"
            class="${SCIFI_SWITCH_CLASS}${className}"
            style="${themeVars()};--btn-color:${escapeAttr(color)}"
            aria-checked="${props.selected}" aria-label="${escapeAttr(props.label)}"
            ${props.disabled ? "disabled" : ""}
            ${dataAttrs({
              action: props.dataAction,
              soundEffect: props.soundEffect,
              testid: props.testId,
            })}>
      <span class="sui-switch-lamp" aria-hidden="true"></span>
      <span class="sui-tag" style="color:${escapeAttr(props.disabled ? colors.textDisabled : color)}">${escapeHtml(props.label)}</span>
    </button>`;
}

export interface SciFiDialogProps {
  title: string;
  /** Pre-rendered body markup. */
  content?: string;
  /** Pre-rendered footer actions (typically scifiButtonHTML calls). */
  actions?: string;
  accent?: string;
  dismissible?: boolean;
  className?: string;
  testId?: string;
}

/**
 * Modal shell matching SciFiDialog. The scrim and dialog carry
 * `data-dismissible`; GameUI should close only when that value is "true"
 * (backdrop click / Escape). `data-dismiss` is provided as the delegation hook.
 */
export function scifiDialogHTML(props: SciFiDialogProps): string {
  const accent = props.accent ?? colors.chrome;
  const dismissible = props.dismissible ?? true;
  const className = props.className ? ` ${props.className}` : "";
  return `
    <div class="${SCIFI_DIALOG_SCRIM_CLASS}"
         style="${themeVars()}" data-scifi-dialog-scrim data-dismissible="${dismissible}"
         ${dataAttrs({ dismiss: "dialog", testid: props.testId ? `${props.testId}-scrim` : undefined })}>
      <div class="${SCIFI_DIALOG_CLASS}${className}"
           role="dialog" aria-modal="true" aria-label="${escapeAttr(props.title)}"
           style="--dialog-accent:${escapeAttr(accent)}"
           data-scifi-dialog data-dismissible="${dismissible}"${dataAttrs({ testid: props.testId })}>
        <div class="sui-dialog-title-row">
          <span class="sui-dialog-accent" aria-hidden="true"></span>
          <h2 class="sui-dialog-title sui-title">${escapeHtml(props.title)}</h2>
        </div>
        <div class="sui-dialog-body">${props.content ?? ""}</div>
        ${props.actions ? `<div class="sui-dialog-actions">${props.actions}</div>` : ""}
      </div>
    </div>`;
}
