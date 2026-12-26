// StageSpriteCache.ts — TS port of Kotlin ui/stage/StageSpriteCache.kt.
// Loads the copied Kotlin stage sprite sheets (biome backdrops, 3x3 monster sheets,
// hero nano-suit base, muzzle FX, drone sheet) with an in-memory cache.
import { assetUrl } from "../assets/assetUrl";
import { BiomeBackdropKind } from "./CyberSectorBiome";
import { MonsterArchetype } from "./StageModels";
/** Kotlin StageSpriteCache.getMonsterFrames mapping (3x3 grids of 128x128 cells). */
export const MONSTER_SHEETS = {
    [MonsterArchetype.SPIDER_MECH]: { file: "img_stage_enemies_sheet.png", cells: [0, 1, 2] },
    [MonsterArchetype.CYBER_TITAN]: { file: "img_stage_enemies_sheet.png", cells: [3, 4, 5, 8] },
    [MonsterArchetype.PROWLER]: { file: "img_stage_monsters_pack1.png", cells: [0, 1, 2] },
    [MonsterArchetype.GOLEM]: { file: "img_stage_monsters_pack1.png", cells: [3, 4, 5] },
    [MonsterArchetype.WRAITH]: { file: "img_stage_monsters_pack1.png", cells: [6, 7, 8] },
    [MonsterArchetype.SORCERER]: { file: "img_stage_monsters_pack2.png", cells: [0, 1, 2] },
    [MonsterArchetype.CYBER_DRAKE]: { file: "img_stage_monsters_pack2.png", cells: [3, 4, 5] },
    [MonsterArchetype.SINGULARITY_CORE]: { file: "img_stage_monsters_pack2.png", cells: [6, 7, 8] },
    [MonsterArchetype.UNKNOWN]: { file: "", cells: [] },
};
export const STAGE_SPRITE_FILES = {
    biomeNeon: "img_stage_biome_neon.png",
    biomeAbyss: "img_stage_biome_abyss.png",
    enemies: "img_stage_enemies_sheet.png",
    monstersPack1: "img_stage_monsters_pack1.png",
    monstersPack2: "img_stage_monsters_pack2.png",
    drones: "img_stage_drone_sheet.png",
    heroBase: "img_hero_nano_suit_base.png",
    heroArmorFed: "img_hero_armor_fed.png",
    heroWeaponsFed: "img_hero_weapons_fed.png",
    heroMuzzleFx: "img_hero_muzzle_fx.png",
};
export const SHEET_COLS = 3;
export const SHEET_ROWS = 3;
export const HERO_GRID_COLS = 18;
const imageCache = new Map();
const pendingCallbacks = new Set();
let preloadStarted = false;
function entryFor(file) {
    const existing = imageCache.get(file);
    if (existing)
        return existing;
    const img = new Image();
    const entry = { img, loaded: false, failed: false };
    imageCache.set(file, entry);
    img.onload = () => {
        entry.loaded = true;
        for (const cb of pendingCallbacks) {
            try {
                cb();
            }
            catch { /* listener errors are ignored */ }
        }
    };
    img.onerror = () => {
        entry.failed = true;
    };
    img.src = assetUrl(file);
    return entry;
}
/** Returns the decoded image or null while it is still loading / failed. */
export function getStageImage(file) {
    if (!file)
        return null;
    const entry = entryFor(file);
    return entry.loaded && entry.img.naturalWidth > 0 ? entry.img : null;
}
/** Start loading an image now (safe to call every frame). */
export function warmStageImage(file) {
    if (file)
        entryFor(file);
}
/** Kotlin StageSpriteCache.getMonsterFrames: sheet + cell list for an archetype. */
export function getMonsterSheet(archetype) {
    const spec = MONSTER_SHEETS[archetype];
    if (!spec || !spec.file)
        return null;
    const img = getStageImage(spec.file);
    return img ? { img, spec } : null;
}
export function getBiomeBackdropImage(kind) {
    const file = kind === BiomeBackdropKind.ABYSS_FORTRESS ? STAGE_SPRITE_FILES.biomeAbyss : STAGE_SPRITE_FILES.biomeNeon;
    return getStageImage(file);
}
export function getHeroBaseImage() {
    return getStageImage(STAGE_SPRITE_FILES.heroBase);
}
export function getHeroMuzzleFxImage() {
    return getStageImage(STAGE_SPRITE_FILES.heroMuzzleFx);
}
export function getDroneSheetImage() {
    return getStageImage(STAGE_SPRITE_FILES.drones);
}
export function onStageSpritesChanged(cb) {
    pendingCallbacks.add(cb);
    return () => pendingCallbacks.delete(cb);
}
/** Preload every stage image once (Kotlin preloadStageSprites). */
export function preloadStageSprites() {
    if (preloadStarted)
        return;
    preloadStarted = true;
    for (const file of Object.values(STAGE_SPRITE_FILES))
        warmStageImage(file);
}
/** Kotlin trimMemory: drop loaded images so they reload on demand. */
export function trimStageSpriteCache() {
    imageCache.clear();
    preloadStarted = false;
}
