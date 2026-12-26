// BulkSelector.ts — minimal stub for ForgeScreen
// TODO: full component when UI work continues.
export function bulkSelectorHTML(props) {
    return `
    <div class="${props.className ?? "bulk-selector"}">
      <span class="bulk-available">AVAILABLE ${props.available}</span>
      <span class="bulk-total">${props.totalShort}</span>
      <button class="bulk-buy">${props.buyLabel}</button>
    </div>
  `;
}
