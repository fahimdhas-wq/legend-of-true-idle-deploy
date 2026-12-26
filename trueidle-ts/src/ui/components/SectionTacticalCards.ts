// SectionTacticalCards.ts — TS port of Kotlin ui/components/SectionTacticalCards.kt.
// Shared card frames: TacticalCard, GearCard, BenchCard and AnalysisCard.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";

function cardTitleRow(title: string, accent: string, tag: string | null): string {
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;">
      <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:12px;font-weight:700;letter-spacing:0.8px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;">${escapeHtml(title)}</span>
      ${tag ? `<span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;color:${accent};white-space:nowrap;">${escapeHtml(tag)}</span>` : ""}
    </div>
  `;
}

/** Kotlin TacticalCard: hard left rail, accent divider under the title row. */
export function tacticalCardHTML(input: { title: string; accent: string; tag?: string | null; body: string }): string {
  const tag = input.tag ?? null;
  return `
    <div class="tactical-card" style="position:relative;width:100%;padding:8px 9px 9px 11px;background:${colors.raised};border:1px solid ${colors.border};border-radius:6px;">
      <span style="position:absolute;left:0;top:0;bottom:0;width:2px;background:${input.accent};"></span>
      ${cardTitleRow(input.title, input.accent, tag)}
      <div style="height:3px;"></div>
      <div style="height:1px;width:100%;background:linear-gradient(90deg, ${input.accent}8c, transparent);"></div>
      <div style="height:6px;"></div>
      ${input.body}
    </div>
  `;
}

/** Kotlin GearCard: raised surface with right-side accent rail and numbered bottom bar. */
export function gearCardHTML(input: { title: string; accent: string; tag?: string | null; body: string }): string {
  const tag = input.tag ?? null;
  return `
    <div class="gear-card" style="position:relative;width:100%;background:${colors.card};border:1px solid ${input.accent}4d;">
      <span style="position:absolute;right:0;top:0;bottom:0;width:2px;background:${input.accent}cc;"></span>
      <div style="padding:6px 9px;background:${input.accent}21;">${cardTitleRow(input.title, input.accent, tag)}</div>
      <div style="padding:8px;">${input.body}</div>
      <div style="height:2px;width:100%;background:linear-gradient(90deg, ${input.accent}, ${input.accent}1a);"></div>
    </div>
  `;
}

/** Kotlin BenchCard: top gradient slab over a recessed work surface. */
export function benchCardHTML(input: { title: string; accent: string; tag?: string | null; body: string }): string {
  const tag = input.tag ?? null;
  return `
    <div class="bench-card" style="width:100%;background:${colors.raised};border:1px solid ${input.accent}61;border-radius:6px;overflow:hidden;">
      <div style="height:3px;width:100%;background:linear-gradient(90deg, rgba(255,255,255,0.45), ${input.accent}, ${input.accent}1f);"></div>
      <div style="padding:9px;">
        ${cardTitleRow(input.title, input.accent, tag)}
        <div style="height:6px;"></div>
        <div style="padding:8px;background:${colors.base};border:1px solid ${colors.border};">${input.body}</div>
      </div>
    </div>
  `;
}

/** Kotlin AnalysisCard: bracket-cornered frame with a dotted leader under the title. */
export function analysisCardHTML(input: { title: string; accent: string; tag?: string | null; body: string }): string {
  const tag = input.tag ?? null;
  return `
    <div class="analysis-card" style="position:relative;width:100%;background:${colors.raised};border:1px solid ${colors.border};">
      <span style="position:absolute;left:0;top:0;width:10px;height:10px;border-left:1px solid ${input.accent}a6;border-top:1px solid ${input.accent}a6;pointer-events:none;"></span>
      <span style="position:absolute;right:0;bottom:0;width:10px;height:10px;border-right:1px solid ${input.accent}a6;border-bottom:1px solid ${input.accent}a6;pointer-events:none;"></span>
      <div style="display:flex;align-items:center;gap:6px;padding:7px 9px;width:100%;">
        <span style="font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.9px;color:${input.accent};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;">[ ${escapeHtml(input.title)} ]</span>
        ${tag ? `<span style="padding:2px 6px;background:${input.accent}1a;border:1px solid ${input.accent}59;font-size:11px;color:${input.accent};white-space:nowrap;">${escapeHtml(tag)}</span>` : ""}
      </div>
      <div style="height:1px;width:100%;background-image:linear-gradient(90deg, ${input.accent}8c 50%, transparent 50%);background-size:6px 1px;"></div>
      <div style="padding:9px;">${input.body}</div>
    </div>
  `;
}
