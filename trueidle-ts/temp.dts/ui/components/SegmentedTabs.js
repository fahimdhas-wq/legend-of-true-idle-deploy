// SegmentedTabs.ts — minimal stub for StatsScreen, ForgeScreen, GenesisScreen
// TODO: full component when UI work continues.
export function segmentedTabsHTML(options, selectedId, accentColor) {
    const tabs = options
        .map((opt) => `<button class="seg-tab ${opt.id === selectedId ? "selected" : ""}" data-seg-tab="${opt.id}" style="--seg-accent:${accentColor}">${opt.label}</button>`)
        .join("");
    return `<div class="seg-tabs">${tabs}</div>`;
}
export function bindSegmentedTabs(container, onSelect) {
    if (!container)
        return;
    container.querySelectorAll("[data-seg-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            onSelect(btn.dataset.segTab ?? "");
        });
    });
}
