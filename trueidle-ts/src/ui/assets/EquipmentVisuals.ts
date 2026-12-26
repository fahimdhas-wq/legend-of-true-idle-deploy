// EquipmentVisuals.ts — TS port of Kotlin ui/assets/EquipmentVisuals.kt (pure placement logic).
// Android composited 128x128 atlas cells into bitmaps; the web port renders the same atlas
// cells as CSS background crops so the copied Kotlin atlases in public/assets/kotlin are used.

import { assetUrl } from "./assetUrl";
import { EquipmentAssetIds } from "../../core/EquipmentAssetIds";
import { resolvePiece } from "../../core/EquipmentVisualIdentity";
import { stageForTier } from "../../core/EquipmentTierEvolution";

export const ATLAS_CELL_SIZE = 128;

export interface AtlasCellSpec {
  col: number;
  row: number;
  isNode: boolean;
  isFed: boolean;
}

/** Logical atlas asset ID -> copied Kotlin drawable file name. */
export const ATLAS_FILE_BY_ASSET_ID: Readonly<Record<string, string>> = {
  [EquipmentAssetIds.EQUIP_ICON_ATLAS]: "img_equip_icon_atlas.png",
  [EquipmentAssetIds.EQUIP_ICON_MK_STAGES]: "img_equip_icon_mk_stages.png",
  [EquipmentAssetIds.EQUIP_NANO_FED_ATLAS]: "img_equip_nano_fed_atlas.png",
  [EquipmentAssetIds.EQUIP_NANO_ASCENDANT_ATLAS]: "img_equip_nano_ascendant_atlas.png",
  [EquipmentAssetIds.EQUIP_NANO_TRANSCENDENT_ATLAS]: "img_equip_nano_transcendent_atlas.png",
  [EquipmentAssetIds.EQUIP_NANO_UNIVERSAL_ATLAS]: "img_equip_nano_universal_atlas.png",
  [EquipmentAssetIds.EQUIP_NANO_INFINITY_A_ATLAS]: "img_equip_nano_infinity_a_atlas.png",
  [EquipmentAssetIds.EQUIP_NANO_INFINITY_B_ATLAS]: "img_equip_nano_infinity_b_atlas.png",
  [EquipmentAssetIds.EQUIP_FED_ATLAS]: "img_equip_fed_atlas.png",
  [EquipmentAssetIds.EQUIP_ASCENDANT_ATLAS]: "img_equip_ascendant_atlas.png",
  [EquipmentAssetIds.EQUIP_TRANSCENDENT_ATLAS]: "img_equip_transcendent_atlas.png",
  [EquipmentAssetIds.EQUIP_UNIVERSAL_ATLAS]: "img_equip_universal_atlas.png",
  [EquipmentAssetIds.EQUIP_INFINITY_A_ATLAS]: "img_equip_infinity_a_atlas.png",
  [EquipmentAssetIds.EQUIP_INFINITY_B_ATLAS]: "img_equip_infinity_b_atlas.png",
};

const STAGE_ROWS: Readonly<Record<string, number>> = {
  rifle: 0, sidearm: 1, blade: 2,
  visor: 3, vest: 4, grips: 5, pants: 6, boots: 7, duster: 8, rig: 9,
  "node i": 10, "node ii": 11, "node iii": 12,
};

/** Kotlin stageRowForSlot: -1 when the slot has no atlas row. */
export function stageRowForSlot(canonicalSlot: string): number {
  return STAGE_ROWS[canonicalSlot.trim().toLowerCase()] ?? -1;
}

/** Kotlin atlasCellFor: resolve the atlas cell coordinate for a slot/name/tier/stars. */
export function atlasCellFor(canonicalSlot: string, itemName = "", tier = 1, stars = 0): AtlasCellSpec | null {
  const safeTier = Math.max(1, tier);
  const id = resolvePiece(canonicalSlot, itemName, safeTier, Math.max(0, stars));
  const coord = id.iconCoord;
  if (!coord) return null;
  return { col: coord.col, row: coord.row, isNode: coord.isNode, isFed: coord.isFed };
}

export function atlasFileForAssetId(assetId: string): string | null {
  return ATLAS_FILE_BY_ASSET_ID[assetId] ?? null;
}

export function atlasUrlForAssetId(assetId: string): string | null {
  const file = atlasFileForAssetId(assetId);
  return file ? assetUrl(file) : null;
}

function fallbackNanoColForStage(mkStage: number): number {
  switch (mkStage) {
    case 1: return 0;
    case 2: return 6;
    case 3: return 9;
    case 4: return 25;
    case 5: return 13;
    default: return 17;
  }
}

export interface AtlasPlacement {
  /** Logical atlas asset ID (see ATLAS_FILE_BY_ASSET_ID). */
  assetId: string;
  /** Cell coordinates inside the atlas. */
  srcCol: number;
  srcRow: number;
  /** Optional MK-stage overlay cell (weapons, non-fed pieces, mkStage 2+). */
  overlay: { assetId: string; col: number; row: number } | null;
  mkStage: number;
  isWeaponSlot: boolean;
  cell: AtlasCellSpec;
}

/** Pure placement resolution mirroring Kotlin EquipmentVisuals.rememberEquipmentBitmap. */
export function equipmentIconPlacement(
  slot: string,
  itemName = "",
  tier = 1,
  stars = 0,
): AtlasPlacement | null {
  const safeTier = Math.max(1, tier);
  const safeStars = Math.max(0, stars);
  const canonical = slot.trim().toLowerCase();
  const stageRow = stageRowForSlot(canonical);
  if (stageRow < 0) return null;
  const cell = atlasCellFor(canonical, itemName, safeTier, safeStars);
  if (!cell) return null;
  const mkStage = stageForTier(safeTier);
  const isWeaponSlot = stageRow >= 0 && stageRow <= 2;
  const stageCol = Math.max(0, Math.min(5, mkStage - 1));

  if (!isWeaponSlot) {
    const famCol = cell.isFed ? Math.max(0, Math.min(27, cell.col)) : fallbackNanoColForStage(mkStage);
    let assetId: string;
    if (famCol >= 9 && famCol <= 12) assetId = EquipmentAssetIds.EQUIP_NANO_ASCENDANT_ATLAS;
    else if (famCol >= 13 && famCol <= 16) assetId = EquipmentAssetIds.EQUIP_NANO_UNIVERSAL_ATLAS;
    else if (famCol >= 17 && famCol <= 20) assetId = EquipmentAssetIds.EQUIP_NANO_INFINITY_A_ATLAS;
    else if (famCol >= 21 && famCol <= 24) assetId = EquipmentAssetIds.EQUIP_NANO_INFINITY_B_ATLAS;
    else if (famCol >= 25 && famCol <= 27) assetId = EquipmentAssetIds.EQUIP_NANO_TRANSCENDENT_ATLAS;
    else assetId = EquipmentAssetIds.EQUIP_NANO_FED_ATLAS;
    let localCol = famCol;
    if (famCol >= 9 && famCol <= 12) localCol = famCol - 9;
    else if (famCol >= 13 && famCol <= 16) localCol = famCol - 13;
    else if (famCol >= 17 && famCol <= 20) localCol = famCol - 17;
    else if (famCol >= 21 && famCol <= 24) localCol = famCol - 21;
    else if (famCol >= 25 && famCol <= 27) localCol = famCol - 25;
    return {
      assetId,
      srcCol: localCol,
      srcRow: Math.max(0, Math.min(9, stageRow - 3)),
      overlay: null,
      mkStage,
      isWeaponSlot,
      cell,
    };
  }

  const c = cell.col;
  const isAscendantMod = cell.isFed && c >= 9 && c <= 12;
  const isUniversalMod = cell.isFed && c >= 13 && c <= 16;
  const isInfinityAMod = cell.isFed && c >= 17 && c <= 20;
  const isInfinityBMod = cell.isFed && c >= 21 && c <= 24;
  const isTranscendentMod = cell.isFed && c >= 25 && c <= 27;
  let assetId: string;
  let srcCol: number;
  if (isTranscendentMod) { assetId = EquipmentAssetIds.EQUIP_TRANSCENDENT_ATLAS; srcCol = c - 25; }
  else if (isInfinityBMod) { assetId = EquipmentAssetIds.EQUIP_INFINITY_B_ATLAS; srcCol = c - 21; }
  else if (isInfinityAMod) { assetId = EquipmentAssetIds.EQUIP_INFINITY_A_ATLAS; srcCol = c - 17; }
  else if (isUniversalMod) { assetId = EquipmentAssetIds.EQUIP_UNIVERSAL_ATLAS; srcCol = c - 13; }
  else if (isAscendantMod) { assetId = EquipmentAssetIds.EQUIP_ASCENDANT_ATLAS; srcCol = c - 9; }
  else if (cell.isFed) { assetId = EquipmentAssetIds.EQUIP_FED_ATLAS; srcCol = c; }
  else { assetId = EquipmentAssetIds.EQUIP_ICON_ATLAS; srcCol = c; }
  const overlay = stageCol > 0 && !cell.isFed
    ? { assetId: EquipmentAssetIds.EQUIP_ICON_MK_STAGES, col: stageCol, row: stageRow }
    : null;
  return { assetId, srcCol, srcRow: cell.row, overlay, mkStage, isWeaponSlot, cell };
}

/** CSS background crop for one 128x128 atlas cell rendered at `size` px. */
export function equipmentIconCss(placement: AtlasPlacement, size: number, overlay = false): string {
  const px = Math.max(8, Math.round(size));
  const cell = overlay && placement.overlay ? placement.overlay : { assetId: placement.assetId, col: placement.srcCol, row: placement.srcRow };
  const url = atlasUrlForAssetId(cell.assetId);
  if (!url) return "";
  const scale = px / ATLAS_CELL_SIZE;
  const cols = 8; // atlases are laid out in 8-column sheets; cell dimensions are square 128px
  void cols;
  return (
    `background-image:url('${url}');` +
    `background-repeat:no-repeat;` +
    `background-size:${ATLAS_CELL_SIZE * scale * 8}px auto;` +
    `background-position:-${cell.col * px}px -${cell.row * px}px;` +
    `image-rendering:pixelated;`
  );
}

/** HTML element showing an equipment atlas icon (base + MK-stage overlay when present). */
export function equipmentIconHTML(slot: string, itemName: string, tier: number, stars: number, size = 32): string {
  const placement = equipmentIconPlacement(slot, itemName, tier, stars);
  if (!placement) return "";
  const base = equipmentIconCss(placement, size, false);
  const overlay = placement.overlay ? equipmentIconCss(placement, size, true) : "";
  if (!base) return "";
  const overlayEl = overlay
    ? `<span aria-hidden="true" style="position:absolute;inset:0;${overlay}"></span>`
    : "";
  return `<span class="equip-icon" style="position:relative;display:inline-block;width:${size}px;height:${size}px;${base}">${overlayEl}</span>`;
}
