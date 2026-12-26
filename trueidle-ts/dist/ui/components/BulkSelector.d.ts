export declare const BULK_BATCH_OPTIONS: string[];
export declare function bulkModeLabel(mode: string): string;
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
    onSelectMode?: string;
}
export declare function bulkSelectorButtonsHTML(selected: string, accent: string, tagPrefix?: string, options?: readonly string[]): string;
export declare function bulkSelectorHTML(props: BulkSelectorProps): string;
