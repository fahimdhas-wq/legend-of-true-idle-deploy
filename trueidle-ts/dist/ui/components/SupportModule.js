// SupportModule.ts — combat support roster, ported from Kotlin ui/components/SupportModule.kt
export function supportModuleHTML(props) {
    const renderGroup = (group) => {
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
    };
    return `
    <div class="support-module-root" data-support-key="${props.key}">
      ${renderGroup(props.firstGroup)}
      ${renderGroup(props.secondGroup)}
      <button class="support-manage" data-support-manage="${props.manageKey}">${props.manageLabel}</button>
    </div>
  `;
}
export function supportModuleLegacyHTML(group, _secondGroup, _key, _manageLabel, _manageKey) {
    return supportModuleHTML({
        firstGroup: group,
        secondGroup: _secondGroup,
        key: _key,
        manageLabel: _manageLabel,
        manageKey: _manageKey,
    });
}
