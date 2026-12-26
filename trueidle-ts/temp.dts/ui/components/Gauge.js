// Gauge.ts — minimal stub for all screens
// TODO: full gauge component when UI work continues.
export const GAUGE_CLASS = "gauge";
export const GAUGE_LABEL_CLASS = "gauge-label";
export const GAUGE_VALUE_CLASS = "gauge-value";
export const GAUGE_TRACK_CLASS = "gauge-track";
export const GAUGE_FILL_CLASS = "gauge-fill";
export function gaugeHTML(label, value, ratio, color) {
    const clamped = Math.max(0, Math.min(1, ratio));
    return `
    <div class="gauge">
      <div class="gauge-label">${label}</div>
      <div class="gauge-track">
        <div class="gauge-fill" style="width:${clamped * 100}%;background:${color}"></div>
      </div>
      <div class="gauge-value">${value}</div>
    </div>
  `;
}
