export declare const Diagnostics: {
    /** Record a log line into the bounded ring. */
    readonly record: (tag: string, message: string, error?: unknown) => void;
    /** Install a window error handler once (previous handler is preserved by the browser). */
    readonly installUncaughtHandler: () => void;
    /** The captured crash, if any. */
    readonly lastCrash: () => string | null;
    /** Text block for the diagnostics export. Empty when nothing was ever recorded. */
    readonly dump: () => string;
    /** Clear the buffer and captured crash (test seam). */
    readonly reset: () => void;
    readonly size: number;
};
export declare function record(tag: string, message: string, error?: unknown): void;
export declare function installUncaughtHandler(): void;
export declare function lastCrash(): string | null;
export declare function dump(): string;
export declare function reset(): void;
