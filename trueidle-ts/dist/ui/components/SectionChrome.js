// SectionChrome.ts — section banner and chrome, ported from Kotlin ui/components/SectionChrome.kt
export function sectionChromeHTML(props) {
    return `
    <div class="section-chrome" style="--section-accent:${props.accent}">
      <span class="section-badge">${props.badge}</span>
      <span class="section-title">${props.title}</span>
    </div>
  `;
}
export function sectionBannerHTML(props) {
    const readout = props.readout
        ? `<span class="section-readout" style="--section-accent:${props.accent}">${props.readout}</span>`
        : "";
    return `
    <div class="section-banner" style="--section-accent:${props.accent}">
      <span class="section-accent-bar"></span>
      <div class="section-banner-body">
        <span class="section-code">${props.code}</span>
        <span class="section-title">${props.title}</span>
        <span class="section-subtitle">${props.subtitle}</span>
      </div>
      ${readout}
    </div>
  `;
}
