/** Kotlin SkillVisuals.drawableFor — returns the asset file name, or null. */
export declare function skillDrawableFor(talentId: string): string | null;
/** Kotlin SkillVisuals.codeFor. */
export declare function skillCodeFor(talentId: string): string;
/** Kotlin SkillVisuals.accentFor mapped onto the TS palette. */
export declare function skillAccentFor(talentId: string): string;
/** Kotlin SkillSprite with a glyph fallback when the talent has no sprite. */
export declare function skillSpriteHTML(talentId: string, size?: number, className?: string): string;
