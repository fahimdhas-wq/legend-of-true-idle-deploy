// HeroFedSheetLoader.ts — TS port of Kotlin ui/stage/HeroFedSheetLoader.kt.
// Loads the F/E (fed) hero armor and weapon sheets copied from the Kotlin drawables and
// exposes 256x256 cell coordinates for the 9-column armor/weapon grids.

import { assetUrl } from "../assets/assetUrl";
import { STAGE_SPRITE_FILES, getStageImage, warmStageImage } from "./StageSpriteCache";

export const HERO_FED_CELL = 256;
export const HERO_FED_ARMOR_COLS = 9;
export const HERO_FED_ARMOR_ROWS = 7;
export const HERO_FED_WEAPON_COLS = 9;
export const HERO_FED_WEAPON_ROWS = 3;

export interface HeroFedSheetAssets {
  armorFed: HTMLImageElement | null;
  weaponsFed: HTMLImageElement | null;
  nanoSuitBase: HTMLImageElement | null;
}

export interface HeroFedCellRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/** Kotlin HeroFedSheetLoader.load: returns whatever sheets are decoded so far and warms the rest. */
export function loadHeroFedSheets(): HeroFedSheetAssets {
  warmStageImage(STAGE_SPRITE_FILES.heroArmorFed);
  warmStageImage(STAGE_SPRITE_FILES.heroWeaponsFed);
  warmStageImage(STAGE_SPRITE_FILES.heroBase);
  return {
    armorFed: getStageImage(STAGE_SPRITE_FILES.heroArmorFed),
    weaponsFed: getStageImage(STAGE_SPRITE_FILES.heroWeaponsFed),
    nanoSuitBase: getStageImage(STAGE_SPRITE_FILES.heroBase),
  };
}

/** Cell rectangle in img_hero_armor_fed.png (9 cols x 7 rows of 256x256). */
export function heroFedArmorCell(col: number, row: number): HeroFedCellRect {
  const c = Math.max(0, Math.min(HERO_FED_ARMOR_COLS - 1, Math.trunc(col)));
  const r = Math.max(0, Math.min(HERO_FED_ARMOR_ROWS - 1, Math.trunc(row)));
  return { sx: c * HERO_FED_CELL, sy: r * HERO_FED_CELL, sw: HERO_FED_CELL, sh: HERO_FED_CELL };
}

/** Cell rectangle in img_hero_weapons_fed.png (9 cols x 3 rows of 256x256). */
export function heroFedWeaponCell(col: number, row: number): HeroFedCellRect {
  const c = Math.max(0, Math.min(HERO_FED_WEAPON_COLS - 1, Math.trunc(col)));
  const r = Math.max(0, Math.min(HERO_FED_WEAPON_ROWS - 1, Math.trunc(row)));
  return { sx: c * HERO_FED_CELL, sy: r * HERO_FED_CELL, sw: HERO_FED_CELL, sh: HERO_FED_CELL };
}

/** CSS background crop for one fed sheet cell (used by Arsenal focus panels). */
export function heroFedCellCss(kind: "armor" | "weapon", col: number, row: number, sizePx: number): string {
  const file = kind === "armor" ? STAGE_SPRITE_FILES.heroArmorFed : STAGE_SPRITE_FILES.heroWeaponsFed;
  const cols = kind === "armor" ? HERO_FED_ARMOR_COLS : HERO_FED_WEAPON_COLS;
  const rows = kind === "armor" ? HERO_FED_ARMOR_ROWS : HERO_FED_WEAPON_ROWS;
  const c = Math.max(0, Math.min(cols - 1, Math.trunc(col)));
  const r = Math.max(0, Math.min(rows - 1, Math.trunc(row)));
  const px = Math.max(8, Math.round(sizePx));
  return (
    `background-image:url('${assetUrl(file)}');background-repeat:no-repeat;` +
    `background-size:${px * cols}px ${px * rows}px;background-position:-${c * px}px -${r * px}px;image-rendering:pixelated;`
  );
}
