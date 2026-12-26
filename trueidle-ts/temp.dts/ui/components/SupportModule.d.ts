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
export declare function supportModuleHTML(group: SupportGroup, _secondGroup: SupportGroup, _key: string, _manageLabel: string, _manageKey: string): string;
