import { Beast, BeastTamingState } from "../../../model/GameState";
import { BeastSortState } from "../../../ui/screens/BeastSortHelper";
export interface GenesisBeastsTabProps {
    beasts: BeastTamingState;
    filteredBeasts: Beast[];
    totalBeastDps: number;
    selectedRankFilter: number;
    beastSort: BeastSortState;
    selectedBeast1: string | null;
    selectedBeast2: string | null;
    salvageMode: boolean;
    salvageIds: Set<string>;
    salvageTargets: Beast[];
    onSelectRankFilter: (rank: number) => void;
    onSetBeastSort: (sort: BeastSortState) => void;
    onSelectBeast: (id: string) => void;
    onToggleSalvageMode: () => void;
    onSelectAllSalvage: () => void;
    onConfirmSalvage: () => void;
    onMergeBeasts: (id1: string, id2: string) => void;
    onAutoFuseBeasts: () => void;
}
export declare function genesisBeastsTabHTML(props: GenesisBeastsTabProps): string;
