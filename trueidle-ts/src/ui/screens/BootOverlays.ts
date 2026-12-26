// BootOverlays.ts — TS port of Kotlin ui/screens/BootOverlays.kt.
// Tactical boot header, ignition gate, log rows, segmented boot bar and caret line.

import { colors } from "../theme";
import { escapeHtml } from "../components/render_utils";

export interface BootLog {
  message: string;
  state: string;
}

/** Kotlin WyrmCorePulseWave: 8-bar miniature telemetry wave (CSS bars, reduced-motion safe). */
export function wyrmCorePulseWaveHTML(accent: string, coreColor: string, seconds = 0): string {
  const bars = 8;
  const parts: string[] = [];
  for (let i = 0; i < bars; i++) {
    const wave = 0.22 + 0.78 * Math.abs(Math.sin(seconds * 4.2 + i * 0.75));
    const barH = Math.round(Math.max(0.2, Math.min(1, wave)) * 100);
    const spike = wave > 0.74;
    const color = spike ? coreColor : accent;
    parts.push(`<span style="flex:1 1 0;align-self:flex-end;height:${barH}%;background:${color};${spike ? "" : "opacity:0.78;"}"></span>`);
  }
  return `<span class="wyrm-core-pulse" style="display:inline-flex;align-items:flex-end;gap:2px;width:42px;height:12px;">${parts.join("")}</span>`;
}

/** Kotlin TacticalBootHeader. */
export function tacticalBootHeaderHTML(input: {
  sectorCode: string;
  statusLabel: string;
  accent: string;
  title?: string | null;
  showCoreWave?: boolean;
  seconds?: number;
}): string {
  const showWave = input.showCoreWave !== false;
  const title = input.title
    ? `<div style="font-family:Orbitron,Rajdhani,sans-serif;font-size:16px;font-weight:700;letter-spacing:1.2px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(input.title)}</div>`
    : "";
  return `
    <div class="tactical-boot-header" style="width:100%;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
        <div style="display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;">
          <span style="width:6px;height:6px;background:${input.accent};flex:0 0 6px;"></span>
          <div style="flex:1 1 auto;min-width:0;">
            <div style="font-size:11px;font-weight:700;letter-spacing:1.4px;color:${input.accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(input.sectorCode)}</div>
            ${title}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          ${showWave ? wyrmCorePulseWaveHTML(input.accent, colors.credits, input.seconds ?? 0) : ""}
          <span style="padding:2px 6px;background:${input.accent}24;border:1px solid ${input.accent}8c;font-size:11px;font-weight:700;color:${input.accent};white-space:nowrap;">${escapeHtml(input.statusLabel)}</span>
        </div>
      </div>
      <div style="height:6px;"></div>
      <div style="height:1px;width:100%;background:linear-gradient(90deg, ${input.accent}8c, transparent);"></div>
    </div>
  `;
}

/** Kotlin IgnitionGate: first gate of the boot sequence (idle terminal, no telemetry yet). */
export function ignitionGateHTML(): string {
  return `
    <div class="ignition-gate">
      ${tacticalBootHeaderHTML({
        sectorCode: "SEC-01 // STANDBY",
        statusLabel: "IDLE",
        accent: colors.textDisabled,
        title: "SECTOR TERMINAL STANDBY",
      })}
      <div style="height:10px;"></div>
      <p style="font-size:11px;line-height:15px;color:${colors.textDisabled};">Sector diagnostics paused. Run telemetry checks to lock the uplink and register your Operative callsign.</p>
      <div style="height:12px;"></div>
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;">
        <span style="font-size:11px;letter-spacing:1.2px;color:${colors.textDisabled};">BOOT SEQUENCE</span>
        <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;color:${colors.credits};">STANDBY</span>
      </div>
      <div style="height:6px;"></div>
      ${segmentedBootBarHTML(0, colors.chrome)}
      <div style="height:10px;"></div>
      ${blinkingCaretLineHTML("AWAITING SECTOR IGNITION")}
      <div style="height:16px;"></div>
      <button type="button" class="btn primary" data-boot-ignite data-testid="boot_ignite_btn" style="width:100%;height:52px;">PRESS TO BOOT</button>
      <div style="height:6px;"></div>
      <div style="font-size:11px;letter-spacing:1px;color:${colors.textDisabled};text-align:center;width:100%;">TAP TO START SECTOR DIAGNOSTICS</div>
    </div>
  `;
}

/** Kotlin BootLogRow: square marker, subsystem message and right-aligned status tag. */
export function bootLogRowHTML(log: BootLog, highlight: boolean, activeLabel?: string | null): string {
  const accent = highlight || log.state === "TERMINATED" ? colors.credits : colors.chrome;
  return `
    <div class="boot-log-row" style="display:flex;align-items:center;gap:7px;width:100%;">
      <span style="width:5px;height:5px;background:${accent};flex:0 0 5px;"></span>
      <span style="flex:1 1 auto;min-width:0;font-size:11px;letter-spacing:0.6px;color:${highlight ? colors.textPrimary : colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(log.message)}</span>
      <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;letter-spacing:0.6px;color:${accent};white-space:nowrap;">${escapeHtml(activeLabel ?? log.state)}</span>
    </div>
  `;
}

/** Kotlin SegmentedBootBar: discrete 24-cell meter. */
export function segmentedBootBarHTML(progress: number, accent: string, tipGlow?: string | null, segments = 24): string {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));
  const filled = Math.round(clamped * segments);
  const cells: string[] = [];
  for (let i = 0; i < segments; i++) {
    const isTip = Boolean(tipGlow) && i === filled - 1 && filled >= 1 && filled < segments;
    const color = isTip ? (tipGlow as string) : i < filled ? accent : `${accent}24`;
    cells.push(`<span style="flex:1 1 0;height:10px;background:${color};"></span>`);
  }
  return `<div class="segmented-boot-bar" style="display:flex;gap:2px;width:100%;height:10px;">${cells.join("")}</div>`;
}

/** Kotlin BlinkingCaretLine: telemetry status line with a breathing HUD cursor. */
export function blinkingCaretLineHTML(prompt = "AWAITING SECTOR UPLINK", accent?: string | null): string {
  const resolved = accent ?? colors.chrome;
  return `
    <div class="blinking-caret-line" style="display:flex;align-items:center;gap:5px;">
      <span style="font-size:11px;letter-spacing:0.9px;color:${colors.textSecondary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(prompt)}</span>
      <span class="boot-caret" style="font-size:11px;color:${resolved};">▌</span>
    </div>
  `;
}
