import { GameState } from "../../../model/GameState";
export interface ArsenalScreenProps {
    state: GameState;
    vaultTab?: string;
    gearSubTab?: string;
    focusedSlot?: string | null;
    onSelectVaultTab?: (tab: string) => void;
    onSelectGearSubTab?: (sub: string) => void;
    onInspectSlot?: (slot: string) => void;
    onUnequipItem?: (id: string) => void;
    onEquipItem?: (id: string) => void;
    onSellItem?: (id: string) => void;
    onUseItem?: (id: string) => void;
    onMergeItem?: (id: string) => void;
}
export declare function arsenalScreenBody(props: ArsenalScreenProps): string;
