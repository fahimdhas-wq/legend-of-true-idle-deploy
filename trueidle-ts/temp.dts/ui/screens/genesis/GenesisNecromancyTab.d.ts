import { NecromancyState, Minion } from "../../../model/GameState";
export interface GenesisNecromancyTabProps {
    necro: NecromancyState;
    aggregatedArmy: Minion[];
    minionTypes: Array<readonly [string, number, string]>;
    totalMinions: number;
    roomRemaining: number;
    onSummonMinion: (type: string) => void;
    onBatchSummonMinion: (type: string, qty: number) => void;
}
export declare function genesisNecromancyTabHTML(props: GenesisNecromancyTabProps): string;
