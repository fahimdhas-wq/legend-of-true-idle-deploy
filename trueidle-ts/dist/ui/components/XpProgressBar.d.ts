import "./components.css";
export declare const XP_PROGRESS_CLASS = "xp-progress sui-root";
export declare const XP_PROGRESS_HEAD_CLASS = "xp-progress-head";
export declare const XP_PROGRESS_LABEL_CLASS = "xp-progress-label";
export declare const XP_PROGRESS_LEVEL_CLASS = "xp-progress-level";
export declare const XP_PROGRESS_READOUT_CLASS = "xp-progress-readout";
export declare const XP_PROGRESS_TRACK_CLASS = "xp-progress-track";
export declare const XP_PROGRESS_FILL_CLASS = "xp-progress-fill";
export declare const XP_PROGRESS_REMAINING_CLASS = "xp-progress-remaining";
export interface XpProgressBarProps {
    /** Kotlin `className`: the skill/class name shown in the header. */
    className?: string;
    level: number;
    currentXp: number;
    requiredXp: number;
    barColor?: string;
    isMaxLevel?: boolean;
    skillName?: string;
    showRemaining?: boolean;
    /** Set true for the frame(s) after a level-up to run the flash sweep. */
    levelUp?: boolean;
    /** Optional HTML class for positioning. */
    cssClass?: string;
    testId?: string;
}
export declare function xpProgressBarHTML(props: XpProgressBarProps): string;
