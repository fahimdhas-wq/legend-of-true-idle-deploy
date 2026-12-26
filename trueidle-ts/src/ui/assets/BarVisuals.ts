// BarVisuals.ts — TS port of Kotlin ui/assets/BarVisuals.kt.
// Maps canonical smelted bars to the tiered pixel-art ingot sprites.

import { glyphSpriteHTML, spriteImgHTML } from "./assetUrl";

const BAR_FILES: Readonly<Record<string, string>> = {
  "stone bar": "img_bar_stone.png",
  "coal bar": "img_bar_coal.png",
  "copper bar": "img_bar_copper.png",
  "iron bar": "img_bar_iron.png",
  "tin bar": "img_bar_tin.png",
  "silver bar": "img_bar_silver.png",
  "gold bar": "img_bar_gold.png",
  "quartz bar": "img_bar_quartz.png",
  "diamond bar": "img_bar_diamond.png",
  "emerald bar": "img_bar_emerald.png",
  "ruby bar": "img_bar_ruby.png",
  "sapphire bar": "img_bar_sapphire.png",
  "lapis lazuli bar": "img_bar_lapis_lazuli.png",
  "redstone bar": "img_bar_redstone.png",
  "obsidian bar": "img_bar_obsidian.png",
  "platinum bar": "img_bar_platinum.png",
  "titanium bar": "img_bar_titanium.png",
  "cobalt bar": "img_bar_cobalt.png",
  "uranium bar": "img_bar_uranium.png",
  "mithril bar": "img_bar_mithril.png",
};

/** Kotlin BarVisuals.drawableFor — returns the asset file name, or null. */
export function barAssetFor(barName: string): string | null {
  return BAR_FILES[(barName ?? "").trim().toLowerCase()] ?? null;
}

/** Kotlin BarSprite. Falls back to the first letters when the bar has no sprite. */
export function barSpriteHTML(barName: string, size = 24, className = "bar-sprite"): string {
  const file = barAssetFor(barName);
  if (file) return spriteImgHTML(file, barName, size, className);
  return glyphSpriteHTML((barName ?? "?").slice(0, 2).toUpperCase(), size, className);
}
