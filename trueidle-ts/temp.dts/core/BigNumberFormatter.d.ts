export type Mode = "ALPHABETIC" | "COMPACT" | "GROUPED" | "SCIENTIFIC";
export type Rounding = "HALF_UP" | "DOWN" | "UP" | "HALF_EVEN";
export interface Config {
    mode: Mode;
    firstSuffixExponent: number;
    exponentStep: number;
    suffixAlphabet: string;
    compactLetters: string;
    compactFirstExponent: number;
    decimals: number;
    rounding: Rounding;
    useGrouping: boolean;
    groupSeparator: string;
    groupSize: number;
    scientificDigits: number;
    carryThresholdMantissa: number | null;
}
export declare const DEFAULT_CONFIG: Config;
export declare function setConfig(cfg: Config): void;
export declare function format(value: number): string;
export declare function formatDecimal(value: number, cfg: Config): string;
export declare function formatLong(value: number, cfg: Config): string;
export declare function formatLongSimple(value: number): string;
export declare function formatDouble(value: number, cfg: Config): string;
export declare function short(value: number): string;
export declare function duration(seconds: number): string;
