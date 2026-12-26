// SupportModule.ts — minimal stub for CombatScreen
// TODO: full component when UI work continues.
export function supportModuleHTML(group, _secondGroup, _key, _manageLabel, _manageKey) {
    if (group.count === 0) {
        return `<div class="support-module"><div class="support-empty">${group.emptyText}</div></div>`;
    }
    const rows = group.top
        .map((item) => `<div class="support-row"><span class="support-name">${item.name}</span><span class="support-meta">${item.meta}</span><span class="support-dps">${item.dpsText}</span></div>`)
        .join("");
    return `
    <div class="support-module">
      <div class="support-header">${group.count}/${group.cap} · ${group.totalDps}</div>
      ${rows}
    </div>
  `;
}
