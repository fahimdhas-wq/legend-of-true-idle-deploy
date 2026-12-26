// ProgressionBanner.ts — minimal stub for CombatScreen

export const PROGRESSION_BANNER_CLASS = "progression-banner";
export const PROGRESSION_CODE_CLASS = "progression-code";
export const PROGRESSION_NAME_CLASS = "progression-name";
export const PROGRESSION_MAP_HINT_CLASS = "progression-map-hint";
export const PROGRESSION_RAIL_CLASS = "progression-rail";
export const PROGRESSION_ZONE_CLASS = "progression-zone";
export type ProgressionPosition = {
  floor: number;
  sector: number;
  zone: number;
  encounterCode: string;
  tierIsBoss: boolean;
  tierLabel: string;
  sectorName: string;
  zoneName: string;
};

export function progressionBannerHTML(
  position: ProgressionPosition,
  _depth: number,
  _hint: string,
  accentColor: string
): string {
  return `
    <div class="progression-banner" style="--accent:${accentColor}">
      <span class="progression-code">${position.encounterCode}</span>
      <span class="progression-sector">${position.sectorName}</span>
      <span class="progression-zone">${position.zoneName}</span>
      ${position.tierIsBoss ? '<span class="progression-boss">BOSS</span>' : ''}
    </div>
  `;
}
