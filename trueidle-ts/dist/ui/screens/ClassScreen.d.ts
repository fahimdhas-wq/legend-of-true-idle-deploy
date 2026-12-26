import { GameState } from "../../model/GameState";
export declare function classScreenBody(state: GameState): string;
export declare function classScreenHTML(props: {
    state: GameState;
    activeSection?: any;
    onSelectSection?: any;
    slayerHTML?: string;
    harvestHTML?: string;
    forgeHTML?: string;
    alchemyHTML?: string;
    genesisHTML?: string;
    slayerTabHTML?: string;
    talentHTML?: string;
}): string;
export type ClassSubSection = string;
