// SettingsDailyComponents.ts — parity module for Kotlin ui/screens/settings/SettingsDailyComponents.kt.
// The live daily track uses SettingsDailySection.ts; this module exposes the component names.
export { dailySectionHTML, dailyRewardChipsHTML } from "./SettingsDailySection";
export type { DailyTrack, DailySectionProps } from "./SettingsDailySection";

/** Reset countdown banner (Kotlin ResetCountdownBanner). */
export function resetCountdownBannerHTML(msRemaining: number): string {
  const total = Math.max(0, Math.floor(msRemaining / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const text = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `<div class="reset-countdown-banner">RESETS IN <b>${text}</b></div>`;
}

/** Calendar day tile status label (Kotlin CalendarDayTile). */
export function calendarDayTileLabel(day: number, claimedDays: number, currentDay: number, ready: boolean): string {
  if (day <= claimedDays) return "CLAIMED";
  if (day === currentDay) return ready ? "READY" : "TOMORROW";
  return "LOCK";
}
