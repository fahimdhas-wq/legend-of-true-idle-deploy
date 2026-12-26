// Arsenal focus card (TS) — port of Kotlin ui/screens/arsenal/ArsenalFocusCard.kt.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { compactTierBadge } from "./index";

export function focusCardHTML(tier: number, stars: number, isBest: boolean, isUpgrade: boolean): string {
  const accent = TierColors.colorForOrdinal(tier);
  const tierBadge = compactTierBadge(`T${tier}`);
  const starHTML = stars > 0 ? `${"★".repeat(Math.min(8, stars))}` : "";
  const quality = isBest ? "BEST IN SLOT" : isUpgrade ? "UPGRADE" : "STANDARD";
  const qualityColor = isBest ? colors.credits : isUpgrade ? colors.success : colors.textSecondary;
  return `
    <div class="focus-card" style="display:flex;align-items:center;gap:6px;padding:4px 6px;background:${colors.raised};border:1px solid ${accent};border-left:3px solid ${accent};font-size:11px;">
      <span class="focus-card-tier" style="padding:1px 5px;background:${accent};color:${colors.base};">${tierBadge}</span>
      <span class="focus-card-stars" style="flex:1 1 auto;color:${colors.credits};">${starHTML}${isBest ? " ★" : ""}${isUpgrade ? " ▲" : ""}</span>
      <span style="color:${qualityColor};white-space:nowrap;">${quality}</span>
    </div>
  `;
}
