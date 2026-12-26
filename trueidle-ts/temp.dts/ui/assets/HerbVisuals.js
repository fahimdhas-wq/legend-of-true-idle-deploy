// HerbVisuals.ts — TS port of Kotlin ui/assets/HerbVisuals.kt.
// Maps canonical farming herbs to their pixel-art sprites and tier colours.
import { colors } from "../theme";
import { escapeHtml } from "../components/render_utils";
import { glyphSpriteHTML, spriteImgHTML } from "./assetUrl";
const HERB_FILES = {
    "healing herb": "img_herb_healing_herb.png",
    felweed: "img_herb_healing_herb.png",
    "lesser healing herb": "img_herb_lesser_healing_herb.png",
    "mana herb": "img_herb_mana_herb.png",
    "antidote herb": "img_herb_antidote_herb.png",
    "vitality herb": "img_herb_vitality_herb.png",
    "spirit grass": "img_herb_spirit_grass.png",
    "moonshade herb": "img_herb_moonshade_herb.png",
    "sunroot herb": "img_herb_sunroot_herb.png",
    "silverleaf herb": "img_herb_silverleaf_herb.png",
    "windwhisper grass": "img_herb_windwhisper_grass.png",
    bloodroot: "img_herb_bloodroot.png",
    frostbloom: "img_herb_frostbloom.png",
    emberleaf: "img_herb_emberleaf.png",
    "dreamer's sage": "img_herb_dreamers_sage.png",
    dreamers_sage: "img_herb_dreamers_sage.png",
    "golden ginseng": "img_herb_golden_ginseng.png",
    "moonlight blossom": "img_herb_moonlight_blossom.png",
    moonflower: "img_herb_moonlight_blossom.png",
    "sacred lotus": "img_herb_sacred_lotus.png",
    "mandrake root": "img_herb_mandrake_root.png",
    spiritbloom: "img_herb_spiritbloom.png",
    starbloom: "img_herb_spiritbloom.png",
    "worldtree leaf": "img_herb_worldtree_leaf.png",
    voidcap: "img_herb_worldtree_leaf.png",
};
/** Kotlin HerbVisuals.drawableFor — returns the asset file name, or null. */
export function herbAssetFor(herbName) {
    return HERB_FILES[(herbName ?? "").trim().toLowerCase()] ?? null;
}
/** Kotlin HerbVisuals.tierColor — maps herb/potion tier (1..20) to a progression colour. */
export function herbTierColor(tier) {
    if (tier <= 0)
        return colors.textSecondary;
    if (tier <= 4)
        return colors.success;
    if (tier <= 8)
        return colors.chrome;
    if (tier <= 12)
        return colors.mana;
    if (tier <= 16)
        return colors.credits;
    return colors.diamonds;
}
/** Kotlin HerbSprite. Falls back to the first letters when the herb has no sprite. */
export function herbSpriteHTML(herbName, size = 24, className = "herb-sprite") {
    const file = herbAssetFor(herbName);
    if (file)
        return spriteImgHTML(file, herbName, size, className);
    return glyphSpriteHTML((herbName ?? "?").slice(0, 2).toUpperCase(), size, className);
}
/** Kotlin BotanicalTierChip. Returns an empty string for tier <= 0. */
export function botanicalTierChipHTML(tier) {
    if (tier <= 0)
        return "";
    const color = herbTierColor(tier);
    return `<span class="botanical-tier-chip" style="display:inline-block;padding:1px 5px;border:1px solid ${color}b3;background:${color}29;border-radius:6px;color:${color};font-size:11px;font-weight:700;line-height:14px;">${escapeHtml(`T${tier}`)}</span>`;
}
