// BulkSelector.ts — batch-size row, ported from Kotlin ui/components/BulkSelector.kt
export const BULK_BATCH_OPTIONS = ["1", "10", "100", "1000", "MAX"];
export function bulkModeLabel(mode) {
    return mode === "MAX" ? "MAX" : mode + "x";
}
export function bulkSelectorButtonsHTML(selected, accent, tagPrefix = "bulk", options = BULK_BATCH_OPTIONS) {
    return options
        .map((mode) => {
        const filled = selected === mode;
        return `<button class="bulk-mode ${filled ? "filled" : ""}" style="--bulk-accent:${accent}" data-bulk-mode="${mode}" data-tag="${tagPrefix}_mode_${mode}">${bulkModeLabel(mode)}</button>`;
    })
        .join("");
}
export function bulkSelectorHTML(props) {
    const selected = props.selectedMode ?? "1";
    const tagPrefix = props.tagPrefix ?? "bulk";
    const buttons = BULK_BATCH_OPTIONS.map((mode) => {
        const filled = selected === mode;
        return `<button class="bulk-mode ${filled ? "filled" : ""}" data-bulk-mode="${mode}" data-tag="${tagPrefix}_mode_${mode}">${bulkModeLabel(mode)}</button>`;
    }).join("");
    return `
    <div class="${props.className ?? "bulk-selector"}">
      <span class="bulk-available">AVAILABLE ${props.available}</span>
      <span class="bulk-total">${props.totalShort}</span>
      <div class="bulk-modes">${buttons}</div>
      <button class="bulk-buy">${props.buyLabel}</button>
    </div>
  `;
}
