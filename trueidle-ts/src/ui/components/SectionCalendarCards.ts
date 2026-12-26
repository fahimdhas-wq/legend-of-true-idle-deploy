// SectionCalendarCards.ts — TS port of Kotlin ui/components/SectionCalendarCards.kt.
// Daily sprint / 30-day calendar / growth / ritual / ladder cards used by the DAILY board.

import { colors } from "../theme";
import { escapeHtml } from "./render_utils";
import { fmtShort } from "../../core/format";

export interface CalendarDayCell {
  day: number;
  claimed: boolean;
  current: boolean;
  rewardLabel: string;
}

/** Kotlin CalendarCard: 30-day login calendar grid with claimed/current/today states. */
export function calendarCardHTML(input: {
  title?: string;
  subtitle?: string;
  days: readonly CalendarDayCell[];
  columns?: number;
  accent?: string;
}): string {
  const accent = input.accent ?? colors.credits;
  const cols = input.columns ?? 6;
  const claimed = input.days.filter((d) => d.claimed).length;
  const cells = input.days.map((d) => {
    const bg = d.claimed ? accent + "26" : d.current ? colors.chrome + "1f" : colors.raised;
    const border = d.claimed ? accent : d.current ? colors.chrome : colors.border;
    return `
      <div class="calendar-day ${d.claimed ? "claimed" : ""} ${d.current ? "current" : ""}" data-day="${d.day}"
        style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:44px;padding:2px;background:${bg};border:1px solid ${border};">
        <span style="font-size:9px;color:${d.claimed ? accent : colors.textSecondary};">DAY ${d.day}</span>
        <span style="font-size:10px;font-weight:700;color:${d.claimed ? accent : colors.textPrimary};white-space:nowrap;">${escapeHtml(d.rewardLabel)}</span>
        <span style="font-size:9px;color:${d.claimed ? accent : colors.textDisabled};">${d.claimed ? "✓" : d.current ? "TODAY" : "—"}</span>
      </div>
    `;
  }).join("");
  return `
    <div class="calendar-card" style="padding:8px;background:${colors.card};border:1px solid ${accent}66;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:6px;">
        <div>
          <div style="font-size:11px;font-weight:700;letter-spacing:0.6px;color:${accent};">${escapeHtml(input.title ?? "LOGIN CALENDAR")}</div>
          ${input.subtitle ? `<div style="font-size:10px;color:${colors.textSecondary};">${escapeHtml(input.subtitle)}</div>` : ""}
        </div>
        <span style="font-size:10px;color:${colors.textSecondary};">${claimed}/${input.days.length} CLAIMED</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:3px;">${cells}</div>
    </div>
  `;
}

/** Kotlin GrowthCard: progress summary card with label, value and meter. */
export function growthCardHTML(input: {
  title: string;
  value: string;
  progress: number;
  accent?: string;
  subtitle?: string;
  footer?: string;
}): string {
  const accent = input.accent ?? colors.chrome;
  const pct = Math.max(0, Math.min(100, Math.round((Number.isFinite(input.progress) ? input.progress : 0) * 100)));
  return `
    <div class="growth-card" style="padding:8px;background:${colors.raised};border:1px solid ${colors.border};border-left:3px solid ${accent};">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span style="font-size:11px;font-weight:700;color:${accent};">${escapeHtml(input.title)}</span>
        <span style="font-size:12px;font-weight:700;color:${colors.textPrimary};">${escapeHtml(input.value)}</span>
      </div>
      ${input.subtitle ? `<div style="font-size:10px;color:${colors.textSecondary};margin-top:1px;">${escapeHtml(input.subtitle)}</div>` : ""}
      <div style="margin-top:4px;height:5px;background:${colors.base};border:1px solid ${colors.border};">
        <div style="height:100%;width:${pct}%;background:${accent};"></div>
      </div>
      ${input.footer ? `<div style="font-size:9px;color:${colors.textSecondary};margin-top:2px;">${escapeHtml(input.footer)}</div>` : ""}
    </div>
  `;
}

/** Kotlin RitualCard: streak/ritual card with day pips and claim state. */
export function ritualCardHTML(input: {
  title: string;
  subtitle?: string;
  days: readonly { label: string; done: boolean; current?: boolean }[];
  buttonLabel?: string;
  action?: string;
  value?: string | number;
  accent?: string;
  disabled?: boolean;
}): string {
  const accent = input.accent ?? colors.credits;
  const pips = input.days.map((d) => `
    <div style="display:flex;flex-direction:column;align-items:center;gap:1px;flex:1 1 0;padding:3px 1px;background:${d.done ? accent + "26" : colors.base};border:1px solid ${d.done ? accent : d.current ? colors.chrome : colors.border};">
      <span style="width:8px;height:8px;background:${d.done ? accent : d.current ? colors.chrome : colors.border};transform:rotate(45deg);"></span>
      <span style="font-size:9px;color:${d.done ? accent : colors.textSecondary};">${escapeHtml(d.label)}</span>
    </div>
  `).join("");
  const actionAttrs = input.action ? ` data-settings-action="${escapeHtml(input.action)}"${input.value !== undefined ? ` data-settings-value="${escapeHtml(input.value)}"` : ""}` : "";
  const btn = input.buttonLabel
    ? `<button type="button"${actionAttrs} ${input.disabled ? "disabled" : ""}
        style="width:100%;min-height:36px;margin-top:6px;padding:0 10px;background:${input.disabled ? colors.card : accent};color:${input.disabled ? colors.textSecondary : colors.base};border:1px solid ${input.disabled ? colors.border : accent};font-family:Orbitron,Rajdhani,sans-serif;font-size:11px;font-weight:700;cursor:${input.disabled ? "not-allowed" : "pointer"};">${escapeHtml(input.buttonLabel)}</button>`
    : "";
  return `
    <div class="ritual-card" style="padding:8px;background:${colors.card};border:1px solid ${accent}66;border-top:2px solid ${accent};">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <span style="font-size:11px;font-weight:700;letter-spacing:0.5px;color:${accent};">${escapeHtml(input.title)}</span>
        ${input.subtitle ? `<span style="font-size:10px;color:${colors.textSecondary};">${escapeHtml(input.subtitle)}</span>` : ""}
      </div>
      <div style="display:flex;gap:3px;margin-top:6px;">${pips}</div>
      ${btn}
    </div>
  `;
}

/** Kotlin LadderCard: tier ladder with current tier highlight and rewards. */
export function ladderCardHTML(input: {
  title?: string;
  tiers: readonly { label: string; value: string; current: boolean; reached: boolean }[];
  accent?: string;
}): string {
  const accent = input.accent ?? colors.chrome;
  const rows = input.tiers.map((tier) => `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 6px;background:${tier.current ? accent + "24" : tiersBg(tier.reached)};border:1px solid ${tier.current ? accent : colors.border};border-left:3px solid ${tier.reached ? accent : colors.border};">
      <span style="font-size:11px;color:${tier.current ? accent : tier.reached ? colors.textPrimary : colors.textSecondary};">${tier.current ? "▶ " : ""}${escapeHtml(tier.label)}</span>
      <span style="font-size:10px;color:${colors.textSecondary};">${escapeHtml(tier.value)}</span>
    </div>
  `).join("");
  return `
    <div class="ladder-card" style="padding:8px;background:${colors.card};border:1px solid ${colors.border};">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.5px;color:${accent};margin-bottom:5px;">${escapeHtml(input.title ?? "PROMOTION LADDER")}</div>
      <div style="display:flex;flex-direction:column;gap:3px;">${rows}</div>
    </div>
  `;
}

function tiersBg(reached: boolean): string {
  return reached ? colors.raised : colors.base;
}

/** Generic reward-day cell builder used by DailyBoard-style calendar feeds. */
export function buildCalendarDays(input: {
  totalDays: number;
  claimedDays: number;
  currentDay: number;
  rewardForDay: (day: number) => string;
}): CalendarDayCell[] {
  const out: CalendarDayCell[] = [];
  for (let day = 1; day <= Math.max(1, input.totalDays); day++) {
    out.push({
      day,
      claimed: day <= input.claimedDays,
      current: day === input.currentDay,
      rewardLabel: input.rewardForDay(day),
    });
  }
  return out;
}

/** Compact currency label helper for reward cells. */
export function rewardCellLabel(amount: number, currency: "CR" | "DIA" | "FAITH" | "TP"): string {
  return `${fmtShort(amount)} ${currency}`;
}
