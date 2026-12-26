// SectionChrome.ts — minimal stub for ForgeScreen, GenesisScreen
// TODO: full component when UI work continues.
export function sectionChromeHTML(props) {
    return `
    <div class="section-chrome" style="--section-accent:${props.accent}">
      <span class="section-badge">${props.badge}</span>
      <span class="section-title">${props.title}</span>
    </div>
  `;
}
