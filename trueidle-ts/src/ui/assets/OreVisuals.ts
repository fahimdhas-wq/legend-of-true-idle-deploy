// OreVisuals.ts — TS port of Kotlin ui/assets/OreVisuals.kt.
// Maps canonical mining ores to the pixel-art boulder sprites.

import { glyphSpriteHTML, spriteImgHTML } from "./assetUrl";

const ORE_FILES: Readonly<Record<string, string>> = {
  stone: "img_ore_stone.png",
  coal: "img_ore_coal.png",
  copper: "img_ore_copper.png",
  "copper ore": "img_ore_copper.png",
  iron: "img_ore_iron.png",
  "iron ore": "img_ore_iron.png",
  tin: "img_ore_tin.png",
  "tin ore": "img_ore_tin.png",
  silver: "img_ore_silver.png",
  "silver ore": "img_ore_silver.png",
  gold: "img_ore_gold.png",
  "gold ore": "img_ore_gold.png",
  quartz: "img_ore_quartz.png",
  diamond: "img_ore_diamond.png",
  emerald: "img_ore_emerald.png",
  ruby: "img_ore_ruby.png",
  sapphire: "img_ore_sapphire.png",
  "lapis lazuli": "img_ore_lapis_lazuli.png",
  redstone: "img_ore_redstone.png",
  obsidian: "img_ore_obsidian.png",
  "obsidian ore": "img_ore_obsidian.png",
  "platinum ore": "img_ore_platinum.png",
  "titanium ore": "img_ore_titanium.png",
  "cobalt ore": "img_ore_cobalt.png",
  "uranium ore": "img_ore_uranium.png",
  "mithril ore": "img_ore_mithril.png",
};

/** Kotlin OreVisuals.drawableFor — returns the asset file name, or null. */
export function oreAssetFor(oreName: string): string | null {
  return ORE_FILES[(oreName ?? "").trim().toLowerCase()] ?? null;
}

/** Kotlin OreSprite. Falls back to the first letters when the ore has no sprite. */
export function oreSpriteHTML(oreName: string, size = 24, className = "ore-sprite"): string {
  const file = oreAssetFor(oreName);
  if (file) return spriteImgHTML(file, oreName, size, className);
  return glyphSpriteHTML((oreName ?? "?").slice(0, 2).toUpperCase(), size, className);
}
