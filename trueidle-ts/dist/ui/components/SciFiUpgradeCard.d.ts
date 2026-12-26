export interface SciFiUpgradeCardProps {
    name: string;
    description: string;
    rank: number;
    maxRank: number;
    costLabel: string;
    affordable: boolean;
    maxed: boolean;
    accent: string;
    progressNoun?: string;
    nameColor?: string;
    /** Raw click attributes, e.g. `data-upgrade-discipline="forge_quality"`. */
    attrs?: string;
    testTag?: string;
}
/** Kotlin SciFiUpgradeCard. */
export declare function sciFiUpgradeCardHTML(props: SciFiUpgradeCardProps): string;
