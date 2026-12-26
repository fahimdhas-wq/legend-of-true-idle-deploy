// ClashBanner.ts — minimal stub for CombatScreen
// TODO: full component when UI work continues.
export const CLASH_BANNER_CLASS = "clash-banner";
export const CLASH_BANNER_TEXT_CLASS = "clash-banner-text";
export function clashBannerHTML(text, color) {
    return `<div class="clash-banner" style="--clash-color:${color}">${text}</div>`;
}
