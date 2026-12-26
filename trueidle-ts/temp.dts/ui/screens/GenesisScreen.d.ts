import { GameState } from "../../model/GameState";
import { BeastSortState } from "./BeastSortHelper";
export declare const MinionCatalogTypes: readonly ["Skeleton", "Bone Mage", "Dread Knight", "Bone Lich", "Bone Wyrm", "Soul Reaper", "Void Herald"];
export interface GenesisScreenProps {
    state: GameState;
    activeSubTab: "BEASTS" | "UNDEAD" | "UPGRADES";
    selectedRankFilter: number;
    beastSort: BeastSortState;
    selectedBeast1: string | null;
    selectedBeast2: string | null;
    salvageMode: boolean;
    salvageIds: Set<string>;
    onSelectSubTab: (tab: "BEASTS" | "UNDEAD" | "UPGRADES") => void;
    onSelectRankFilter: (rank: number) => void;
    onSetBeastSort: (sort: BeastSortState) => void;
    onSelectBeast: (id: string) => void;
    onToggleSalvageMode: () => void;
    onSelectAllSalvage: () => void;
    onConfirmSalvage: () => void;
    onMergeBeasts: (id1: string, id2: string) => void;
    onAutoFuseBeasts: () => void;
    onSummonMinion: (type: string) => void;
    onBatchSummonMinion: (type: string, qty: number) => void;
    onUpgradeDiscipline: (category: "BEAST" | "NECRO", id: string) => void;
}
export declare function genesisScreenHTML(props: GenesisScreenProps): string;
