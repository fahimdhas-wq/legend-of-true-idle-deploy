export declare const ForgeTierPreset: {
    readonly emphasis: (ordinal: number) => number;
    readonly colorFor: (ordinal: number) => string;
    readonly bracketCue: (bracketName: string) => string | null;
    readonly tierId: (ordinal: number) => string;
    readonly isKnown: (ordinal: number) => boolean;
};
