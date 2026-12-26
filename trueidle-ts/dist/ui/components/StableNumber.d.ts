/** Memoises the last formatted value. Invalidating clears both value and text. */
export declare class StableNumberText {
    private lastValue;
    private lastText;
    text(value: number): string;
    invalidate(): void;
}
/** Kotlin memoizedShort(value: Long|Double). Uses a shared holder (one slot in HTML-string renders). */
export declare function memoizedShort(value: number): string;
/** Separate holder for callers that need independent memoisation (e.g. per card). */
export declare function createMemoizedShort(): (value: number) => string;
export declare function resetMemoizedShort(): void;
