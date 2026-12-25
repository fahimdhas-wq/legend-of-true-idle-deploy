import { colors, spacing, type, sizing } from "../theme";
import { sectionChromeHTML } from "../components/SectionChrome";
import { segmentedTabsHTML } from "../components/SegmentedTabs";
import { bulkSelectorHTML } from "../components/BulkSelector";

export interface ForgeScreenProps {
  selectedKind?: "smithing" | "smelting" | "merging";
  className?: string;
}

export function forgeScreenHTML(props: ForgeScreenProps): string {
  const { selectedKind = "smithing", className = "forge-screen" } = props;
  const tabs = [
    { id: "smithing", label: "SMITHING" },
    { id: "smelting", label: "SMELTING" },
    { id: "merging", label: "MERGING" },
  ];
  return `
    <div class="${className}">
      ${sectionChromeHTML({ badge: "FORGE", title: "CITY OF FORGE", accent: colors.credits })}
      ${segmentedTabsHTML(tabs, selectedKind, colors.chrome)}
      <div class="forge-section">
        ${forgeSectionHTML(selectedKind)}
      </div>
    </div>
  `;
}

function forgeSectionHTML(kind: string): string {
  if (kind === "smithing") {
    return `
      <div class="forge-smithing">
        ${bulkSelectorHTML({
          available: 0,
          perStep: 1,
          minStep: 0,
          maxStep: 0,
          current: 0,
          totalShort: "—",
          buyLabel: "FORGE",
          className: "forge-bulk",
        })}
      </div>
    `;
  }
  if (kind === "smelting") {
    return `
      <div class="forge-smelting">
        <p class="forge-smelting-empty" style="color:${colors.textDisabled};">SMELTING SECTION</p>
      </div>
    `;
  }
  return `
    <div class="forge-merging">
      <p class="forge-merging-empty" style="color:${colors.textDisabled};">MERGING SECTION</p>
    </div>
  `;
}

export const FORGE_SCREEN_CLASS = "forge-screen";
export const FORGE_SECTION_CLASS = "forge-section";
export const FORGE_SMITHING_CLASS = "forge-smithing";
export const FORGE_SMELTING_CLASS = "forge-smelting";
export const FORGE_MERGING_CLASS = "forge-merging";
export const FORGE_BULK_CLASS = "forge-bulk";
export const FORGE_SMELTING_EMPTY_CLASS = "forge-smelting-empty";
export const FORGE_MERGING_EMPTY_CLASS = "forge-merging-empty";
