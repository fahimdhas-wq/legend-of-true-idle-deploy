import { GameState, BeastTamingState, NecromancyState } from "../../../model/GameState";
export interface GenesisUpgradesTabProps {
    state: GameState;
    beasts: BeastTamingState;
    necro: NecromancyState;
    onUpgradeDiscipline: (category: "BEAST" | "NECRO", id: string) => void;
}
export declare function genesisUpgradesTabHTML(props: GenesisUpgradesTabProps): string;
