import "./components.css";
export type SciFiIconType = "CREDIT" | "DIAMOND" | "ESSENCE" | "WEAPON" | "SHIELD";
export type SciFiVectorName = "Credit" | "Diamond" | "Essence" | "Weapon" | "Shield" | "Combat" | "SkillsMatrix" | "Stats" | "Forge" | "Alchemy" | "Harvest" | "Genesis" | "Training" | "Slayer" | "Talents" | "Overview" | "Armour";
export declare const SCIFI_ICON_TYPES: readonly SciFiIconType[];
export declare const SCIFI_VECTOR_NAMES: readonly SciFiVectorName[];
export declare function iconTintForType(type: SciFiIconType): string;
export declare function badgeTextColorForType(type: SciFiIconType): string;
export interface SciFiVectorProps {
    size?: number;
    color?: string;
    className?: string;
    /** Accessible name; pass null for a purely decorative icon. */
    title?: string | null;
    testId?: string;
}
/**
 * Render any SciFiVectors icon as an inline SVG string.
 * `color` fills the path via `currentColor`.
 */
export declare function scifiVectorSVG(name: SciFiVectorName, props?: SciFiVectorProps): string;
export interface SciFiIconProps {
    size?: number;
    tint?: string;
    className?: string;
    /** Defaults to the Kotlin enum name; set null to hide from accessibility tree. */
    label?: string | null;
    testId?: string;
}
/** SciFiIcon(type, size = 14, tint = type default). */
export declare function scifiIconHTML(type: SciFiIconType, props?: SciFiIconProps): string;
export interface SciFiBadgeProps {
    type: SciFiIconType;
    label: string;
    textColor?: string;
    iconTint?: string;
    iconSize?: number;
    className?: string;
    testId?: string;
}
/**
 * SciFiBadge(type, label): icon + text in a row.
 * Kotlin uses the same colour for text and icon by default.
 */
export declare function scifiBadgeHTML(props: SciFiBadgeProps): string;
