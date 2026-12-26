export declare const HERO_FED_CELL = 256;
export declare const HERO_FED_ARMOR_COLS = 9;
export declare const HERO_FED_ARMOR_ROWS = 7;
export declare const HERO_FED_WEAPON_COLS = 9;
export declare const HERO_FED_WEAPON_ROWS = 3;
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
export declare function loadHeroFedSheets(): HeroFedSheetAssets;
/** Cell rectangle in img_hero_armor_fed.png (9 cols x 7 rows of 256x256). */
export declare function heroFedArmorCell(col: number, row: number): HeroFedCellRect;
/** Cell rectangle in img_hero_weapons_fed.png (9 cols x 3 rows of 256x256). */
export declare function heroFedWeaponCell(col: number, row: number): HeroFedCellRect;
/** CSS background crop for one fed sheet cell (used by Arsenal focus panels). */
export declare function heroFedCellCss(kind: "armor" | "weapon", col: number, row: number, sizePx: number): string;
