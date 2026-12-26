export interface BulkSelectorProps {
    available: number;
    perStep: number;
    minStep: number;
    maxStep: number;
    current: number;
    totalShort: string;
    buyLabel: string;
    className?: string;
}
export declare function bulkSelectorHTML(props: BulkSelectorProps): string;
