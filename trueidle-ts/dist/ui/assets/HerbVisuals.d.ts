/** Kotlin HerbVisuals.drawableFor — returns the asset file name, or null. */
export declare function herbAssetFor(herbName: string): string | null;
/** Kotlin HerbVisuals.tierColor — maps herb/potion tier (1..20) to a progression colour. */
export declare function herbTierColor(tier: number): string;
/** Kotlin HerbSprite. Falls back to the first letters when the herb has no sprite. */
export declare function herbSpriteHTML(herbName: string, size?: number, className?: string): string;
/** Kotlin BotanicalTierChip. Returns an empty string for tier <= 0. */
export declare function botanicalTierChipHTML(tier: number): string;
