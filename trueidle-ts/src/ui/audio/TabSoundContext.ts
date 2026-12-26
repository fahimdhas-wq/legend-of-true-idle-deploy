// TabSoundContext.ts — parity module for Kotlin ui/audio/TabSoundContext.kt.
// Kotlin: LocalTabSound defaults to SoundEffect.UI_TAP.
import type { SoundEffectTag } from "./SoundEffect";

export const DEFAULT_TAB_SOUND: SoundEffectTag = "UI_TAP";

let tabSoundFallback: SoundEffectTag = DEFAULT_TAB_SOUND;

/** Current ambient tab/section sound fallback. */
export function tabSoundFallbackEffect(): SoundEffectTag {
  return tabSoundFallback;
}

/** Override the ambient fallback (Kotlin CompositionLocalProvider(LocalTabSound provides ...)). */
export function setTabSoundFallback(effect: SoundEffectTag): void {
  tabSoundFallback = effect;
}

export function resetTabSoundFallback(): void {
  tabSoundFallback = DEFAULT_TAB_SOUND;
}
