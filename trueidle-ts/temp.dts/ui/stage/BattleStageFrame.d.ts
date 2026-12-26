import { BattleStageEngine } from "./BattleStageEngine";
import { BattleStageSnapshot } from "./BattleStageCombatSteps";
import { StageViewport } from "./BattleStageViewport";
export interface BattleStageFrameData {
    viewport: StageViewport;
    engine: BattleStageEngine;
    snapshot: BattleStageSnapshot;
}
/** Advance the choreographer by dt seconds for one frame. */
export declare function advanceBattleStageFrame(engine: BattleStageEngine, snapshot: BattleStageSnapshot, width: number, height: number, dtSeconds: number): BattleStageFrameData;
