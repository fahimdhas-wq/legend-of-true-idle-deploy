export interface BottomBarProps {
    activeTab: string;
    onSelectTab: (tab: string) => void;
}
export declare const BottomBar: {
    render(props: BottomBarProps): string;
    bind(container: HTMLElement | null, onSelectTab: (tab: string) => void): void;
};
