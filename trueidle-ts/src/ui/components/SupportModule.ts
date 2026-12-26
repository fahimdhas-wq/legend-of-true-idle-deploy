// SupportModule.ts — combat support roster, ported from Kotlin ui/components/SupportModule.kt

export interface SupportItem {
  name: string;
  rank: number;
  stars: number;
  dpsText: string;
  meta: string;
}

export interface SupportGroup {
  count: number;
  cap: number;
  totalDps: string;
  emptyText: string;
  top: SupportItem[];
}

export interface SupportModuleProps {
  firstGroup: SupportGroup;
  secondGroup: SupportGroup;
  key: string;
  manageLabel: string;
  manageKey: string;
}

export function supportModuleHTML(props: SupportModuleProps): string {
  const renderGroup = (group: SupportGroup) => {
    if (group.count === 0) {
      return `<div class="support-module"><div class="support-empty">${group.emptyText}</div></div>`;
    }
    const rows = group.top
      .map(
        (item) =>
          `<div class="support-row"><span class="support-name">${item.name}</span><span class="support-meta">${item.meta}</span><span class="support-dps">${item.dpsText}</span></div>`
      )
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

export function supportModuleLegacyHTML(
  group: SupportGroup,
  _secondGroup: SupportGroup,
  _key: string,
  _manageLabel: string,
  _manageKey: string,
): string {
  return supportModuleHTML({
    firstGroup: group,
    secondGroup: _secondGroup,
    key: _key,
    manageLabel: _manageLabel,
    manageKey: _manageKey,
  });
}
