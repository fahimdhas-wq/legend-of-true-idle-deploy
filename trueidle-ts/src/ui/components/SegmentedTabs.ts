// SegmentedTabs.ts — minimal stub for StatsScreen, ForgeScreen, GenesisScreen

export interface SegOption {
  id: string;
  label: string;
}

export function segmentedTabsHTML(
  options: SegOption[],
  selectedId: string,
  accentColor: string
): string {
  const tabs = options
    .map(
      (opt) =>
        `<button class="seg-tab ${opt.id === selectedId ? "selected" : ""}" data-seg-tab="${opt.id}" style="--seg-accent:${accentColor}">${opt.label}</button>`
    )
    .join("");
  return `<div class="seg-tabs">${tabs}</div>`;
}

export function bindSegmentedTabs(
  container: HTMLElement | null,
  onSelect: (id: string) => void
): void {
  if (!container) return;
  container.querySelectorAll<HTMLButtonElement>("[data-seg-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onSelect(btn.dataset.segTab ?? "");
    });
  });
}
