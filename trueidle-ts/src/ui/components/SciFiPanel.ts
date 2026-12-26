// SciFiPanel.ts — HTML-string port of Kotlin ui/components/SciFiPanel.kt
//
// Title row (3px accent bar + ellipsized title, optional tag on the right) over
// caller-provided body HTML. `body` is trusted markup from sibling renderers;
// `title` and `tag` are escaped here.

import { colors } from "../theme";
import { dataAttrs, escapeAttr, escapeHtml, themeVars } from "./render_utils";
import "./components.css";

export const SCIFI_PANEL_CLASS = "sui-panel sui-root";
export const SCIFI_PANEL_HEADER_CLASS = "sui-panel-header";
export const SCIFI_PANEL_TITLE_CLASS = "sui-panel-title sui-title";
export const SCIFI_PANEL_TAG_CLASS = "sui-panel-tag";
export const SCIFI_PANEL_BODY_CLASS = "sui-panel-body";

export interface SciFiPanelProps {
  title: string;
  /** Pre-rendered body markup. */
  body?: string;
  accent?: string;
  tag?: string | null;
  containerColor?: string;
  borderColor?: string;
  className?: string;
  testId?: string;
}

/**
 * SciFiPanel(title, accent = PrimaryNeon, tag?, containerColor, borderColor, shape, content).
 * The title itself uses the on-surface text colour; the accent only paints the bar and tag.
 */
export function sciFiPanelHTML(props: SciFiPanelProps): string {
  const accent = props.accent ?? colors.chrome;
  const container = props.containerColor ?? colors.card;
  const border = props.borderColor ?? colors.border;
  const className = props.className ? ` ${props.className}` : "";
  const tag = props.tag
    ? `<span class="${SCIFI_PANEL_TAG_CLASS}" style="color:${escapeAttr(accent)}">${escapeHtml(props.tag)}</span>`
    : "";
  return `
    <section class="${SCIFI_PANEL_CLASS}${className}"
             style="${themeVars()};background:${escapeAttr(container)};border:1px solid ${escapeAttr(border)};--panel-accent:${escapeAttr(accent)}"
             ${dataAttrs({ testid: props.testId })}>
      <header class="${SCIFI_PANEL_HEADER_CLASS}">
        <span class="sui-panel-accent" aria-hidden="true"></span>
        <h3 class="${SCIFI_PANEL_TITLE_CLASS}">${escapeHtml(props.title)}</h3>
        ${tag}
      </header>
      <div class="${SCIFI_PANEL_BODY_CLASS}">${props.body ?? ""}</div>
    </section>`;
}
