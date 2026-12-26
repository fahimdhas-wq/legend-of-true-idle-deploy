// PotionVisuals.ts — TS port of Kotlin ui/assets/PotionVisuals.kt.
// Maps canonical Alchemy potions and synthesis protocols to their pixel-art sprites.

import { glyphSpriteHTML, spriteImgHTML } from "./assetUrl";

const POTION_FILES: Readonly<Record<string, string>> = {
  "minor health flask": "img_potion_minor_health_flask.png",
  "lesser health draught": "img_potion_lesser_health_draught.png",
  "mana infusion tonic": "img_potion_mana_infusion_tonic.png",
  "cleansing antidote": "img_potion_cleansing_antidote.png",
  "vitality elixir": "img_potion_vitality_elixir.png",
  "spirit grass philter": "img_potion_spirit_grass_philter.png",
  "moonshade concoction": "img_potion_moonshade_concoction.png",
  "sunroot extract": "img_potion_sunroot_extract.png",
  "silverleaf cordial": "img_potion_silverleaf_cordial.png",
  "windwhisper brew": "img_potion_windwhisper_brew.png",
  "bloodroot restorative": "img_potion_bloodroot_restorative.png",
  "frostbloom draught": "img_potion_frostbloom_draught.png",
  "emberleaf tincture": "img_potion_emberleaf_tincture.png",
  "dreamer's balm": "img_potion_dreamers_balm.png",
  "golden ginseng panacea": "img_potion_golden_ginseng_panacea.png",
  "moonlight blossom philter": "img_potion_moonlight_blossom_philter.png",
  "sacred lotus ambrosia": "img_potion_sacred_lotus_ambrosia.png",
  "mandrake elixir": "img_potion_mandrake_elixir.png",
  "spiritbloom nectar": "img_potion_spiritbloom_nectar.png",
  "worldtree dew": "img_potion_worldtree_dew.png",
};

const PROTOCOL_FILES: Readonly<Record<string, string>> = {
  alchemy_potency: "img_alchemy_protocol_alchemy_potency.png",
  herb_yield: "img_alchemy_protocol_herb_yield.png",
  herb_conservation: "img_alchemy_protocol_herb_conservation.png",
  elixir_longevity: "img_alchemy_protocol_elixir_longevity.png",
  botanical_transmutation: "img_alchemy_protocol_botanical_transmutation.png",
};

/** Kotlin PotionVisuals.drawableFor — returns the asset file name, or null. */
export function potionAssetFor(potionName: string): string | null {
  return POTION_FILES[(potionName ?? "").trim().toLowerCase()] ?? null;
}

/** Kotlin PotionVisuals.protocolDrawableFor — returns the asset file name, or null. */
export function protocolAssetFor(upgradeId: string): string | null {
  return PROTOCOL_FILES[(upgradeId ?? "").trim().toLowerCase()] ?? null;
}

/** Kotlin PotionSprite. Falls back to the first letters when the potion has no sprite. */
export function potionSpriteHTML(potionName: string, size = 24, className = "potion-sprite"): string {
  const file = potionAssetFor(potionName);
  if (file) return spriteImgHTML(file, potionName, size, className);
  return glyphSpriteHTML((potionName ?? "?").slice(0, 2).toUpperCase(), size, className);
}

/** Kotlin AlchemyProtocolSprite. */
export function protocolSpriteHTML(upgradeId: string, size = 24, className = "protocol-sprite"): string {
  const file = protocolAssetFor(upgradeId);
  if (file) return spriteImgHTML(file, upgradeId, size, className);
  return glyphSpriteHTML((upgradeId ?? "?").slice(0, 2).toUpperCase(), size, className);
}
