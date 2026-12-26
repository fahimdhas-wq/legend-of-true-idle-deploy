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
export declare function supportModuleHTML(props: SupportModuleProps): string;
export declare function supportModuleLegacyHTML(group: SupportGroup, _secondGroup: SupportGroup, _key: string, _manageLabel: string, _manageKey: string): string;
