// ForgeTierPreset.ts — HTML/CSS port of Kotlin ui/tier/ForgeTierPreset.kt.
import { size, forOrdinal } from "../core/TierConfig";
import { TierColors } from "./TierStyling";
export const ForgeTierPreset = {
    emphasis(ordinal) {
        const o = Math.max(1, Math.min(ordinal, size()));
        return (o - 1) / Math.max(1, size() - 1);
    },
    colorFor(ordinal) {
        return TierColors.colorForOrdinal(ordinal);
    },
    bracketCue(bracketName) {
        if (["TRANSCENDENT", "UNIVERSAL", "INFINITY"].includes(bracketName))
            return "PREMIUM TIER";
        if (["HEROIC", "ASCENDANT"].includes(bracketName))
            return "ELITE TIER";
        return null;
    },
    tierId(ordinal) {
        return forOrdinal(ordinal).id;
    },
    isKnown(ordinal) {
        return ordinal >= 1 && ordinal <= size();
    },
};
