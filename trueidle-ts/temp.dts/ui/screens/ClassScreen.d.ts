import { GameState } from "../../model/GameState";
export type ClassSubSection = "OVERVIEW" | "HARVEST" | "FORGERY" | "ALCHEMY" | "GENESIS" | "SLAYER" | "TALENTS";
export interface ClassScreenProps {
    state: GameState;
    activeSection: ClassSubSection;
    onSelectSection: (section: ClassSubSection) => void;
    /** Pre-rendered panels (Kotlin renders each discipline screen inside ClassScreen). */
    slayerHTML?: string;
    harvestHTML?: string;
    forgeHTML?: string;
    genesisHTML?: string;
    alchemyHTML?: string;
    talentHTML?: string;
}
export declare function classScreenHTML(props: ClassScreenProps): string;
