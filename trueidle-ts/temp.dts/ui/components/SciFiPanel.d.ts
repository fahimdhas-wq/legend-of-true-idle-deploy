import "./components.css";
export declare const SCIFI_PANEL_CLASS = "sui-panel sui-root";
export declare const SCIFI_PANEL_HEADER_CLASS = "sui-panel-header";
export declare const SCIFI_PANEL_TITLE_CLASS = "sui-panel-title sui-title";
export declare const SCIFI_PANEL_TAG_CLASS = "sui-panel-tag";
export declare const SCIFI_PANEL_BODY_CLASS = "sui-panel-body";
export interface SciFiPanelProps {
    title: string;
    /** Pre-rendered body markup. */
    body?: string;
    accent?: string;
    tag?: string | null;
    containerColor?: string;
    borderColor?: string;
    className?: string;
    testId?: string;
}
/**
 * SciFiPanel(title, accent = PrimaryNeon, tag?, containerColor, borderColor, shape, content).
 * The title itself uses the on-surface text colour; the accent only paints the bar and tag.
 */
export declare function sciFiPanelHTML(props: SciFiPanelProps): string;
