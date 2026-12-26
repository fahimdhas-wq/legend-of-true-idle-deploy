// BulkSelector.ts — batch-size row, ported from Kotlin ui/components/BulkSelector.kt

export const BULK_BATCH_OPTIONS: string[] = ["1", "10", "100", "1000", "MAX"];

export function bulkModeLabel(mode: string): string {
  return mode === "MAX" ? "MAX" : mode + "x";
}

export interface BulkSelectorProps {
  available: number;
  perStep: number;
  minStep: number;
  maxStep: number;
  current: number;
  totalShort: string;
  buyLabel: string;
  className?: string;
  selectedMode?: string;
  tagPrefix?: string;
  onSelectMode?: string; // data-action name for wiring
}

export function bulkSelectorButtonsHTML(
  selected: string,
  accent: string,
  tagPrefix: string = "bulk",
  options: readonly string[] = BULK_BATCH_OPTIONS,
): string {
  return options
    .map((mode) => {
      const filled = selected === mode;
      return `<button class="bulk-mode ${filled ? "filled" : ""}" style="--bulk-accent:${accent}" data-bulk-mode="${mode}" data-tag="${tagPrefix}_mode_${mode}">${bulkModeLabel(mode)}</button>`;
    })
    .join("");
}

export function bulkSelectorHTML(props: BulkSelectorProps): string {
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
