import "./components.css";
export declare const SCIFI_BUTTON_CLASS = "sui-btn";
export declare const SCIFI_SWITCH_CLASS = "sui-switch";
export declare const SCIFI_DIALOG_CLASS = "sui-dialog";
export declare const SCIFI_DIALOG_SCRIM_CLASS = "sui-dialog-scrim";
export interface SciFiButtonProps {
    label: string;
    /** Pre-rendered rich content; when omitted, the escaped label is used. */
    content?: string;
    color?: string;
    filled?: boolean;
    disabled?: boolean;
    soundEffect?: string;
    /** Click delegation hook, emitted as `data-action`. */
    dataAction?: string;
    /** Additional data-* hooks emitted verbatim (keys without the `data-` prefix). */
    extraAttrs?: Record<string, string | number | boolean | null | undefined>;
    className?: string;
    testId?: string;
}
/** Rich SciFiButton (dual chamfer, pressed scale, optional filled style). */
export declare function scifiButtonHTML(props: SciFiButtonProps): string;
export interface SciFiSwitchProps {
    selected: boolean;
    label: string;
    color?: string;
    disabled?: boolean;
    soundEffect?: string;
    dataAction?: string;
    className?: string;
    testId?: string;
}
/** Compact cut-corner toggle switch (harvest auto-queue rows). */
export declare function scifiSwitchHTML(props: SciFiSwitchProps): string;
export interface SciFiDialogProps {
    title: string;
    /** Pre-rendered body markup. */
    content?: string;
    /** Pre-rendered footer actions (typically scifiButtonHTML calls). */
    actions?: string;
    accent?: string;
    dismissible?: boolean;
    className?: string;
    testId?: string;
}
/**
 * Modal shell matching SciFiDialog. The scrim and dialog carry
 * `data-dismissible`; GameUI should close only when that value is "true"
 * (backdrop click / Escape). `data-dismiss` is provided as the delegation hook.
 */
export declare function scifiDialogHTML(props: SciFiDialogProps): string;
