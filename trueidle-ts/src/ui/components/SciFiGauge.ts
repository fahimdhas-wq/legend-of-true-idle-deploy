// SciFiGauge.ts — HTML-string port of Kotlin ui/components/SciFiGauge.kt
//
// Compact labelled bar: label on the left, value readout on the right, 4px fill
// track beneath. Unlike CombatGauge it has no ghost/ticks/effects.

import { dataAttrs, escapeAttr, escapeHtml, themeVars } from "./render_utils";
import "./components.css";

export const SCIFI_GAUGE_CLASS = "scifi-gauge sui-root";
export const SCIFI_GAUGE_LABEL_CLASS = "scifi-gauge-label";
export const SCIFI_GAUGE_VALUE_CLASS = "scifi-gauge-value";
export const SCIFI_GAUGE_TRACK_CLASS = "scifi-gauge-track";
export const SCIFI_GAUGE_FILL_CLASS = "scifi-gauge-fill";

export interface SciFiGaugeProps {
  label: string;
  valueText: string;
  /** 0..1, clamped. */
  ratio: number;
  color: string;
  className?: string;
  testId?: string;
}

export function scifiGaugeHTML(props: SciFiGaugeProps): string {
  const raw = Number.isFinite(props.ratio) ? props.ratio : 0;
  const ratio = Math.max(0, Math.min(1, raw));
  const className = props.className ? ` ${props.className}` : "";
  return `
    <div class="${SCIFI_GAUGE_CLASS}${className}" style="${themeVars()}"
         ${dataAttrs({ testid: props.testId })}
         role="progressbar" aria-label="${escapeAttr(`${props.label} ${props.valueText}`)}"
         aria-valuemin="0" aria-valuemax="1" aria-valuenow="${ratio.toFixed(3)}">
      <div class="scifi-gauge-head">
        <span class="${SCIFI_GAUGE_LABEL_CLASS}">${escapeHtml(props.label)}</span>
        <span class="${SCIFI_GAUGE_VALUE_CLASS}">${escapeHtml(props.valueText)}</span>
      </div>
      <div class="${SCIFI_GAUGE_TRACK_CLASS}">
        <div class="${SCIFI_GAUGE_FILL_CLASS}"
             style="width:${(ratio * 100).toFixed(2)}%;background:${escapeAttr(props.color)}"></div>
      </div>
    </div>`;
}
