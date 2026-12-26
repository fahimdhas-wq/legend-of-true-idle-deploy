export declare const SaturatingMath: {
    /** Saturating add (Kotlin Long bounds -> JS safe-integer bounds). */
    readonly add: (a: number, b: number) => number;
    readonly addNonNegative: (a: number, b: number) => number;
    readonly addNonNegativeInt: (a: number, b: number) => number;
    readonly multiply: (a: number, b: number) => number;
};
export declare function safeAddNonNegative(a: number, b: number): number;
export declare function addNonNegative(a: number, b: number): number;
export declare function addNonNegativeInt(a: number, b: number): number;
export declare function multiply(a: number, b: number): number;
export declare const saturatingAdd: (a: number, b: number) => number;
export declare const saturatingAddNonNegative: (a: number, b: number) => number;
export declare const saturatingAddNonNegativeInt: (a: number, b: number) => number;
export declare const saturatingMultiply: (a: number, b: number) => number;
