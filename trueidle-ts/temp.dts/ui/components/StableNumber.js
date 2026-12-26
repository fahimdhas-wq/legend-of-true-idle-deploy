// StableNumber.ts — TS port of Kotlin ui/components/StableNumber.kt + core/StableNumberText.kt.
// Formats a number once per distinct value so unrelated re-renders reuse the memoised string.
import { fmtShort } from "../../format";
/** Memoises the last formatted value. Invalidating clears both value and text. */
export class StableNumberText {
    lastValue = null;
    lastText = "";
    text(value) {
        if (this.lastValue === value)
            return this.lastText;
        this.lastValue = value;
        this.lastText = fmtShort(value);
        return this.lastText;
    }
    invalidate() {
        this.lastValue = null;
        this.lastText = "";
    }
}
let sharedHolder = new StableNumberText();
/** Kotlin memoizedShort(value: Long|Double). Uses a shared holder (one slot in HTML-string renders). */
export function memoizedShort(value) {
    return sharedHolder.text(value);
}
/** Separate holder for callers that need independent memoisation (e.g. per card). */
export function createMemoizedShort() {
    const holder = new StableNumberText();
    return (value) => holder.text(value);
}
export function resetMemoizedShort() {
    sharedHolder = new StableNumberText();
}
