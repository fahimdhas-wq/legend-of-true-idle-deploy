import { colors, spacing, type, sizing } from "../theme";
import { sectionChromeHTML } from "../components/SectionChrome";
import { rosterRowHTML } from "../components/RosterRow";
import { segmentedTabsHTML } from "../components/SegmentedTabs";
import { tierStarsHTML } from "../components/TierStars";

export interface GenesisScreenProps {
  selectedKind?: "beasts" | "necromancy" | "upgrades";
  className?: string;
  [key: string]: any;
}

export function genesisScreenHTML(props: GenesisScreenProps): string {
  const { selectedKind = "beasts", className = "genesis-screen" } = props;
  const tabs = [
    { id: "beasts", label: "BEASTS" },
    { id: "necromancy", label: "NECROMANCY" },
    { id: "upgrades", label: "UPGRADES" },
  ];
  return `
    <div class="${className}">
      ${sectionChromeHTML({ badge: "GENESIS", title: "CREATION", accent: colors.hp })}
      ${segmentedTabsHTML(tabs, selectedKind, colors.chrome)}
      <div class="genesis-section">
        ${genesisSectionHTML(selectedKind)}
      </div>
    </div>
  `;
}

function genesisSectionHTML(kind: string): string {
  if (kind === "beasts") {
    return `
      <div class="genesis-beasts">
        <div class="genesis-beast-row">
          <p class="genesis-beast-name" style="color:${colors.textPrimary};">BEAST</p>
          ${tierStarsHTML({ stars: 0, lastStarFull: true, accent: colors.hp })}
        </div>
      </div>
    `;
  }
  if (kind === "necromancy") {
    return `
      <div class="genesis-necromancy">
        <p class="genesis-necromancy-empty" style="color:${colors.textDisabled};">NECROMANCY SECTION</p>
      </div>
    `;
  }
  return `
    <div class="genesis-upgrades">
      <p class="genesis-upgrades-empty" style="color:${colors.textDisabled};">UPGRADES SECTION</p>
    </div>
    ${rosterRowHTML({name:"BEAST",rank:1,stars:1,dpsText:"1 DPS",meta:"META"})}
  `;
}

export const GENESIS_SCREEN_CLASS = "genesis-screen";
export const GENESIS_SECTION_CLASS = "genesis-section";
export const GENESIS_BEASTS_CLASS = "genesis-beasts";
export const GENESIS_NECROMANCY_CLASS = "genesis-necromancy";
export const GENESIS_UPGRADES_CLASS = "genesis-upgrades";
export const GENESIS_BEAST_ROW_CLASS = "genesis-beast-row";
export const GENESIS_BEAST_NAME_CLASS = "genesis-beast-name";
export const GENESIS_NECROMANCY_EMPTY_CLASS = "genesis-necromancy-empty";
export const GENESIS_UPGRADES_EMPTY_CLASS = "genesis-upgrades-empty";
