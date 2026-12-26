export const DEFAULT_TAB_SOUND = "UI_TAP";
let tabSoundFallback = DEFAULT_TAB_SOUND;
/** Current ambient tab/section sound fallback. */
export function tabSoundFallbackEffect() {
    return tabSoundFallback;
}
/** Override the ambient fallback (Kotlin CompositionLocalProvider(LocalTabSound provides ...)). */
export function setTabSoundFallback(effect) {
    tabSoundFallback = effect;
}
export function resetTabSoundFallback() {
    tabSoundFallback = DEFAULT_TAB_SOUND;
}
