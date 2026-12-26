// BattleStageFrame.ts — TS port of Kotlin ui/stage/BattleStageFrame.kt.
// Frame choreography: advances a BattleStageEngine with the latest snapshot and
// returns the viewport/stance data needed to render one frame.

import { BattleStageEngine } from "./BattleStageEngine";
import { BattleStageSnapshot } from "./BattleStageCombatSteps";
import { computeStageViewport, StageViewport } from "./BattleStageViewport";

export interface BattleStageFrameData {
  viewport: StageViewport;
  engine: BattleStageEngine;
  snapshot: BattleStageSnapshot;
}

/** Advance the choreographer by dt seconds for one frame. */
export function advanceBattleStageFrame(
  engine: BattleStageEngine,
  snapshot: BattleStageSnapshot,
  width: number,
  height: number,
  dtSeconds: number,
): BattleStageFrameData {
  engine.update(dtSeconds, snapshot);
  return {
    viewport: computeStageViewport(width, height),
    engine,
    snapshot,
  };
}
