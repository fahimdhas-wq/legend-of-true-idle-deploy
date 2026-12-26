// SciFiIcons.ts — inline SVG port of Kotlin ui/components/SciFiIcons.kt.
//
// The Kotlin ImageVector paths are translated 1:1 to SVG path data. No sprite
// sheet or external asset is needed: every icon is a self-contained <svg>.

import { colors } from "../theme";
import { dataAttrs, escapeAttr, escapeHtml } from "./render_utils";
import "./components.css";

export type SciFiIconType = "CREDIT" | "DIAMOND" | "ESSENCE" | "WEAPON" | "SHIELD";

export type SciFiVectorName =
  | "Credit"
  | "Diamond"
  | "Essence"
  | "Weapon"
  | "Shield"
  | "Combat"
  | "SkillsMatrix"
  | "Stats"
  | "Forge"
  | "Alchemy"
  | "Harvest"
  | "Genesis"
  | "Training"
  | "Slayer"
  | "Talents"
  | "Overview"
  | "Armour";

export const SCIFI_ICON_TYPES: readonly SciFiIconType[] = [
  "CREDIT",
  "DIAMOND",
  "ESSENCE",
  "WEAPON",
  "SHIELD",
];

export const SCIFI_VECTOR_NAMES: readonly SciFiVectorName[] = [
  "Credit",
  "Diamond",
  "Essence",
  "Weapon",
  "Shield",
  "Combat",
  "SkillsMatrix",
  "Stats",
  "Forge",
  "Alchemy",
  "Harvest",
  "Genesis",
  "Training",
  "Slayer",
  "Talents",
  "Overview",
  "Armour",
];

/** Fill rules and path data, verbatim from the Kotlin vectors. */
const VECTORS: Record<SciFiVectorName, { fillRule?: "evenodd"; d: string }> = {
  Credit: {
    d:
      "M12 2L21 7L21 17L12 22L3 17L3 7Z " +
      "M12 5.5L5.5 9.2L5.5 14.8L12 18.5L18.5 14.8L18.5 9.2Z " +
      "M10 9L14 9L14 11L11 11L11 13L14 13L14 15L10 15Z",
  },
  Diamond: {
    d:
      "M6 3L18 3L22 9L12 22L2 9Z " +
      "M7.5 8.5L12 19.2L16.5 8.5Z",
  },
  Essence: {
    fillRule: "evenodd",
    d:
      "M12 2C7 2 3.5 5.6 3.5 10.2C3.5 13.2 5 15.4 7 16.6L7 20C7 20.6 7.4 21 8 21L16 21C16.6 21 17 20.6 17 20L17 16.6C19 15.4 20.5 13.2 20.5 10.2C20.5 5.6 17 2 12 2Z " +
      "M6.4 10.8A2.2 2.2 0 1 0 10.8 10.8A2.2 2.2 0 1 0 6.4 10.8Z " +
      "M13.2 10.8A2.2 2.2 0 1 0 17.6 10.8A2.2 2.2 0 1 0 13.2 10.8Z " +
      "M12 13L13 15.4L11 15.4Z " +
      "M9.7 17.8L10.3 17.8L10.3 20.4L9.7 20.4Z " +
      "M11.7 17.8L12.3 17.8L12.3 20.4L11.7 20.4Z " +
      "M13.7 17.8L14.3 17.8L14.3 20.4L13.7 20.4Z",
  },
  Weapon: {
    d:
      "M6.92 5L5 6.92L8.08 10L3 15.08L3 17L4.92 17L10 11.92L13.08 15L15 13.08L11.92 10L17 4.92L17 3L15.08 3L10 8.08Z " +
      "M18.08 16.08L21 19L19 21L16.08 18.08Z",
  },
  Shield: {
    d:
      "M12 2L21 5L21 12L17 18L12 22L7 18L3 12L3 5Z " +
      "M12 5L18 7.5L18 11.5L15 16L12 19L9 16L6 11.5L6 7.5Z",
  },
  Combat: {
    d:
      "M6.92 5L5 6.92L8.08 10L3 15.08L3 17L4.92 17L10 11.92L13.08 15L15 13.08L11.92 10L17 4.92L17 3L15.08 3L10 8.08Z " +
      "M18.08 16.08L21 19L19 21L16.08 18.08Z",
  },
  SkillsMatrix: {
    d:
      "M12 2L15 5L13 5L13 9L11 9L11 5L9 5Z " +
      "M12 22L9 19L11 19L11 15L13 15L13 19L15 19Z " +
      "M2 12L5 9L5 11L9 11L9 13L5 13L5 15Z " +
      "M22 12L19 15L19 13L15 13L15 11L19 11L19 9Z " +
      "M10 10L14 10L14 14L10 14Z",
  },
  Stats: {
    d:
      "M2 20L22 20L22 22L2 22Z " +
      "M4 14L8 14L8 19L4 19Z " +
      "M10 6L14 6L14 19L10 19Z " +
      "M16 10L20 10L20 19L16 19Z",
  },
  Forge: {
    d:
      "M3 9L21 9L19 12L15 12L15 16L19 19L5 19L9 16L9 12L5 12Z " +
      "M12 3L14 6L12 8L10 6Z",
  },
  Alchemy: {
    d:
      "M10 3L14 3L14 7L19 17C19.5 18 19 21 17 21L7 21C5 21 4.5 18 5 17L10 7Z " +
      "M8.5 15L15.5 15L17 18.5L7 18.5Z",
  },
  Harvest: {
    d:
      "M20 4C13 4 6 8 5 16C4.5 19.5 7.5 20.5 10 20C17 18.5 20 11 20 4Z " +
      "M8.5 16.5L15 10Z",
  },
  Genesis: {
    d:
      "M12 12C8.5 12 7 15 7 18C7 21 10 22 12 22C14 22 17 21 17 18C17 15 15.5 12 12 12Z " +
      "M5 10C4 10 3.5 8 5 7C6.5 6 7.5 8 6.5 10Z " +
      "M9.5 6C8.5 6 8 4 9.5 3C11 2 12 4 11 6Z " +
      "M14.5 6C13.5 6 13 4 14.5 3C16 2 17 4 16 6Z " +
      "M19 10C18 10 17.5 8 19 7C20.5 6 21.5 8 20.5 10Z",
  },
  Training: {
    d:
      "M8 11L16 11L16 13L8 13Z " +
      "M6 7L8 7L8 17L6 17Z " +
      "M16 7L18 7L18 17L16 17Z " +
      "M3 9L5 9L5 15L3 15Z " +
      "M19 9L21 9L21 15L19 15Z",
  },
  Slayer: {
    d:
      "M11 2L13 2L13 6L11 6Z " +
      "M11 18L13 18L13 22L11 22Z " +
      "M2 11L6 11L6 13L2 13Z " +
      "M18 11L22 11L22 13L18 13Z " +
      "M12 8L16 12L12 16L8 12Z",
  },
  Talents: {
    d: "M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z",
  },
  Overview: {
    d:
      "M12 3L20 8L20 16L12 21L4 16L4 8Z " +
      "M12 8L16 12L12 16L8 12Z",
  },
  Armour: {
    d:
      "M5 4L19 4L21 11L12 21L3 11Z " +
      "M8 7L16 7L17 11L12 17L7 11Z",
  },
};

// Kotlin SciFiVectors.Combat is an alias of Weapon.
const VECTOR_ALIASES: Partial<Record<SciFiVectorName, SciFiVectorName>> = {
  Combat: "Weapon",
};

export function iconTintForType(type: SciFiIconType): string {
  switch (type) {
    case "CREDIT":
      return colors.credits;
    case "DIAMOND":
      return colors.chrome;
    case "ESSENCE":
      return colors.mana;
    case "WEAPON":
      return colors.hp;
    case "SHIELD":
      return colors.shield;
  }
}

export function badgeTextColorForType(type: SciFiIconType): string {
  switch (type) {
    case "CREDIT":
      return colors.credits;
    case "DIAMOND":
      return colors.chrome;
    case "ESSENCE":
      return colors.mana;
    case "WEAPON":
      return colors.credits;
    case "SHIELD":
      return colors.shield;
  }
}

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
export function scifiVectorSVG(name: SciFiVectorName, props: SciFiVectorProps = {}): string {
  const vector = VECTORS[VECTOR_ALIASES[name] ?? name] ?? VECTORS.Weapon;
  const size = props.size ?? 14;
  const color = props.color ?? "currentColor";
  const fillRule = vector.fillRule ? ` fill-rule="${vector.fillRule}"` : "";
  const title =
    props.title === null
      ? ' aria-hidden="true" focusable="false"'
      : ` role="img" aria-label="${escapeAttr(props.title ?? name)}" focusable="false"`;
  return (
    `<svg class="sui-icon${props.className ? ` ${escapeAttr(props.className)}` : ""}" ` +
    `xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" ` +
    `fill="${escapeAttr(color)}"${fillRule}${title}${dataAttrs({ testid: props.testId })}>` +
    `<path d="${escapeAttr(vector.d)}"${fillRule ? ` fill-rule="${vector.fillRule}"` : ""}/>` +
    `</svg>`
  );
}

export interface SciFiIconProps {
  size?: number;
  tint?: string;
  className?: string;
  /** Defaults to the Kotlin enum name; set null to hide from accessibility tree. */
  label?: string | null;
  testId?: string;
}

/** SciFiIcon(type, size = 14, tint = type default). */
export function scifiIconHTML(type: SciFiIconType, props: SciFiIconProps = {}): string {
  const name: SciFiVectorName =
    type === "CREDIT" ? "Credit" : type === "DIAMOND" ? "Diamond" : type === "ESSENCE" ? "Essence" : type === "WEAPON" ? "Weapon" : "Shield";
  return scifiVectorSVG(name, {
    size: props.size,
    color: props.tint ?? iconTintForType(type),
    className: props.className,
    title: props.label === undefined ? type : props.label,
    testId: props.testId,
  });
}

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
export function scifiBadgeHTML(props: SciFiBadgeProps): string {
  const textColor = props.textColor ?? badgeTextColorForType(props.type);
  const className = props.className ? ` ${props.className}` : "";
  return (
    `<span class="sui-badge sui-root${className}" style="color:${escapeAttr(textColor)}"` +
    `${dataAttrs({ testid: props.testId })}>` +
    `${scifiIconHTML(props.type, {
      size: props.iconSize ?? 12,
      tint: props.iconTint ?? textColor,
      label: null,
    })}` +
    `<span class="sui-tag" style="color:${escapeAttr(textColor)}">${escapeHtml(props.label)}</span>` +
    `</span>`
  );
}
