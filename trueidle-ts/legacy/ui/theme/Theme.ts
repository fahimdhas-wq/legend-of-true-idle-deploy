// Theme.ts — parity module for Kotlin ui/theme/Theme.kt.
import { colors } from "./colors";
import { spacing, spacingPx } from "./spacing";
import { sizing, spacingBorder, spacingAccentEdge } from "./sizing";
import { shapes, shapeSharp, shapeAction } from "./shapes";
import { type } from "./type";

export { colors, spacing, spacingPx, sizing, spacingBorder, spacingAccentEdge, shapes, shapeSharp, shapeAction, type };

/** Aggregate theme token object for callers that need the whole theme. */
export const TrueIdleTheme = {
  colors,
  spacing,
  spacingPx,
  sizing,
  spacingBorder,
  spacingAccentEdge,
  shapes,
  shapeSharp,
  shapeAction,
  type,
} as const;
