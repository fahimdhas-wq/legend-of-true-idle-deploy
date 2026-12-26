import { GameState } from "../../model/GameState";
import { derivedStats } from "../../core/DerivedStats";
export declare function statsScreenBody(state: GameState): string;
export declare function statsStatSection(state: GameState, d: ReturnType<typeof derivedStats>, trueDps: number): string;
export declare function statsArmourySection(state: GameState, d: ReturnType<typeof derivedStats>): string;
export declare function bindStatsTabs(container: HTMLElement | null): void;
