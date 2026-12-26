import { GameState } from "../../model/GameState";
import { TrainingNode } from "../../model/GameState";
export declare function trainingScreenBody(state: GameState): string;
export declare function trainingNodeHTML(node: TrainingNode, gold: number, isBasic: boolean): string;
export declare function xpGauge(label: string, level: number, current: number, required: number, accentColor: string): string;
export declare function maxTotalLevel(node: TrainingNode): number;
