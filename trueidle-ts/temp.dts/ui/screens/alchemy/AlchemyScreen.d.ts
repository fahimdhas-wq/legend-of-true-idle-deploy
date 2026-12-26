import "./alchemy.css";
import { GameState } from "../../../model/GameState";
import { ALCHEMY_BREW_BATCH_LIMIT } from "./alchemyCatalog";
export type { AlchemyQtyMode } from "./alchemyCatalog";
export interface AlchemyUiState {
    selectedQtyMode: "1" | "10" | "100" | "1000" | "MAX";
    lastBrewedPotion: string | null;
}
export declare const initialAlchemyUiState: AlchemyUiState;
export declare function alchemyScreenBody(props: {
    state: GameState;
    ui: AlchemyUiState;
}): string;
/** Exported for tests / future GameUI wiring: mirrors the Kotlin brew batch limit. */
export { ALCHEMY_BREW_BATCH_LIMIT };
