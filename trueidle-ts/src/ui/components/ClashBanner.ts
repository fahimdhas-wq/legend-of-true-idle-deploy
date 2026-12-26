// ClashBanner.ts — minimal stub for CombatScreen

export const CLASH_BANNER_CLASS = "clash-banner";
export const CLASH_BANNER_TEXT_CLASS = "clash-banner-text";
export function clashBannerHTML(text: string, color: string): string {
  return `<div class="clash-banner" style="--clash-color:${color}">${text}</div>`;
}
