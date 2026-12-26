export interface SegOption {
    id: string;
    label: string;
}
export declare function segmentedTabsHTML(options: SegOption[], selectedId: string, accentColor: string): string;
export declare function bindSegmentedTabs(container: HTMLElement | null, onSelect: (id: string) => void): void;
