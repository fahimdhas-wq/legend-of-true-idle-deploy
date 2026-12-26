// Panel.ts — minimal stub for all screens

export const PANEL_CLASS = "panel";
export const PANEL_TITLE_CLASS = "panel-title";
export const PANEL_ACCENT_CLASS = "panel-accent-bar";
export const PANEL_BODY_CLASS = "panel-body";
export const PANEL_TAG_CLASS = "panel-eyebrow";

export function panelHTML(
  title: string,
  accentColor: string,
  eyebrow: string,
  body: string,
  className?: string
): string {
  return `
    <div class="panel ${className ?? ""}">
      <div class="panel-title-row">
        <span class="panel-accent-bar" style="background:${accentColor}"></span>
        <h2 class="panel-title">${title}</h2>
        ${eyebrow ? `<span class="panel-eyebrow">${eyebrow}</span>` : ""}
      </div>
      <div class="panel-body">${body}</div>
    </div>
  `;
}
