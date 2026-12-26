import type { SoundEffectTag } from "./SoundEffect";
export declare const DEFAULT_TAB_SOUND: SoundEffectTag;
/** Current ambient tab/section sound fallback. */
export declare function tabSoundFallbackEffect(): SoundEffectTag;
/** Override the ambient fallback (Kotlin CompositionLocalProvider(LocalTabSound provides ...)). */
export declare function setTabSoundFallback(effect: SoundEffectTag): void;
export declare function resetTabSoundFallback(): void;
