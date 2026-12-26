// FloorSelector.ts — TS port of Kotlin ui/components/FloorSelector.kt.
// Floor controls card: prev/next floor, auto-advance toggle and clear progress bar.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";

export interface FloorControlsProps {
  currentFloor: number;
  maxFloor: number;
  autoAdvance: boolean;
  killsOnFloor: number;
  killsRequired: number;
}

/** Kotlin FloorControls. Emits data-floor-nav (-1/1) and data-floor-auto controls. */
export function floorControlsHTML(props: FloorControlsProps): string {
  const { currentFloor, maxFloor, autoAdvance, killsOnFloor, killsRequired } = props;
  const pct = killsRequired > 0 ? Math.max(0, Math.min(1, killsOnFloor / killsRequired)) * 100 : 0;
  const canPrev = currentFloor > 1;
  const canNext = currentFloor < maxFloor;
  const navBtn = (dir: -1 | 1, label: string, enabled: boolean, tag: string) => `
    <button type="button" class="btn" data-floor-nav="${dir}" data-testid="${tag}" ${enabled ? "" : "disabled"}
      style="width:40px;height:40px;padding:0;display:inline-flex;align-items:center;justify-content:center;border:1px solid ${enabled ? "rgba(110, 198, 255, 0.5)" : colors.border};background:${colors.card};color:${colors.chrome};border-radius:6px;font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;cursor:${enabled ? "pointer" : "default"};">${label}</button>
  `;
  return `
    <div class="floor-controls-card" data-testid="floor_controls_card" style="width:100%;padding:10px;background:${colors.raised};border:1px solid ${colors.border};">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:4px;">
          ${navBtn(-1, "◄", canPrev, "floor_prev_button")}
          <div data-testid="floor_readout" style="height:48px;display:flex;align-items:center;padding:0 11px;background:${colors.base};border:1px solid rgba(110, 198, 255, 0.6);font-family:Orbitron,Rajdhani,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.8px;color:${colors.chrome};white-space:nowrap;">FLOOR ${String(currentFloor).padStart(2, "0")}</div>
          ${navBtn(1, "►", canNext, "floor_next_button")}
        </div>
        <button type="button" class="btn ${autoAdvance ? "primary" : ""}" data-floor-auto data-testid="auto_advance_switch"
          style="min-height:48px;padding:0 10px;border:1px solid ${autoAdvance ? colors.success : colors.border};background:${autoAdvance ? "rgba(52, 211, 153, 0.12)" : colors.card};color:${autoAdvance ? colors.success : colors.textSecondary};border-radius:6px;font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;cursor:pointer;">${autoAdvance ? "AUTO: ON" : "AUTO: OFF"}</button>
      </div>
      <div style="height:8px;"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <span style="font-family:Rajdhani,sans-serif;font-size:12px;font-weight:600;letter-spacing:0.8px;color:${colors.textSecondary};">CLEAR PROGRESS</span>
        <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:13px;font-weight:700;color:${colors.credits};">${escapeHtml(`${killsOnFloor} / ${killsRequired} TARGETS`)}</span>
      </div>
      <div style="height:3px;"></div>
      <div style="position:relative;width:100%;height:6px;background:${colors.base};border:1px solid ${colors.border};">
        <div style="position:absolute;left:0;top:0;bottom:0;width:${pct.toFixed(2)}%;background:${colors.credits};"></div>
      </div>
    </div>
  `;
}
