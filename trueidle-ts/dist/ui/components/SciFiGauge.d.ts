import "./components.css";
export declare const SCIFI_GAUGE_CLASS = "scifi-gauge sui-root";
export declare const SCIFI_GAUGE_LABEL_CLASS = "scifi-gauge-label";
export declare const SCIFI_GAUGE_VALUE_CLASS = "scifi-gauge-value";
export declare const SCIFI_GAUGE_TRACK_CLASS = "scifi-gauge-track";
export declare const SCIFI_GAUGE_FILL_CLASS = "scifi-gauge-fill";
export interface SciFiGaugeProps {
    label: string;
    valueText: string;
    /** 0..1, clamped. */
    ratio: number;
    color: string;
    className?: string;
    testId?: string;
}
export declare function scifiGaugeHTML(props: SciFiGaugeProps): string;
