/** Kotlin PotionVisuals.drawableFor — returns the asset file name, or null. */
export declare function potionAssetFor(potionName: string): string | null;
/** Kotlin PotionVisuals.protocolDrawableFor — returns the asset file name, or null. */
export declare function protocolAssetFor(upgradeId: string): string | null;
/** Kotlin PotionSprite. Falls back to the first letters when the potion has no sprite. */
export declare function potionSpriteHTML(potionName: string, size?: number, className?: string): string;
/** Kotlin AlchemyProtocolSprite. */
export declare function protocolSpriteHTML(upgradeId: string, size?: number, className?: string): string;
