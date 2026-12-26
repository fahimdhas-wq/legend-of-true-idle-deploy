import { BiomeBackdropKind } from "./CyberSectorBiome";
import { MonsterArchetype } from "./StageModels";
export interface MonsterSheetSpec {
    file: string;
    /** Cell indices (0..8) inside the 3x3 sheet, left-to-right row-major. */
    cells: readonly number[];
}
/** Kotlin StageSpriteCache.getMonsterFrames mapping (3x3 grids of 128x128 cells). */
export declare const MONSTER_SHEETS: Readonly<Record<string, MonsterSheetSpec>>;
export declare const STAGE_SPRITE_FILES: {
    readonly biomeNeon: "img_stage_biome_neon.png";
    readonly biomeAbyss: "img_stage_biome_abyss.png";
    readonly enemies: "img_stage_enemies_sheet.png";
    readonly monstersPack1: "img_stage_monsters_pack1.png";
    readonly monstersPack2: "img_stage_monsters_pack2.png";
    readonly drones: "img_stage_drone_sheet.png";
    readonly heroBase: "img_hero_nano_suit_base.png";
    readonly heroArmorFed: "img_hero_armor_fed.png";
    readonly heroWeaponsFed: "img_hero_weapons_fed.png";
    readonly heroMuzzleFx: "img_hero_muzzle_fx.png";
};
export declare const SHEET_COLS = 3;
export declare const SHEET_ROWS = 3;
export declare const HERO_GRID_COLS = 18;
/** Returns the decoded image or null while it is still loading / failed. */
export declare function getStageImage(file: string): HTMLImageElement | null;
/** Start loading an image now (safe to call every frame). */
export declare function warmStageImage(file: string): void;
/** Kotlin StageSpriteCache.getMonsterFrames: sheet + cell list for an archetype. */
export declare function getMonsterSheet(archetype: MonsterArchetype): {
    img: HTMLImageElement;
    spec: MonsterSheetSpec;
} | null;
export declare function getBiomeBackdropImage(kind: BiomeBackdropKind): HTMLImageElement | null;
export declare function getHeroBaseImage(): HTMLImageElement | null;
export declare function getHeroMuzzleFxImage(): HTMLImageElement | null;
export declare function getDroneSheetImage(): HTMLImageElement | null;
export declare function onStageSpritesChanged(cb: () => void): () => void;
/** Preload every stage image once (Kotlin preloadStageSprites). */
export declare function preloadStageSprites(): void;
/** Kotlin trimMemory: drop loaded images so they reload on demand. */
export declare function trimStageSpriteCache(): void;
