// BattleStageFrame.ts — TS port of Kotlin ui/stage/BattleStageFrame.kt.
// Frame choreography: advances a BattleStageEngine with the latest snapshot and
// returns the viewport/stance data needed to render one frame.
import { computeStageViewport } from "./BattleStageViewport";
/** Advance the choreographer by dt seconds for one frame. */
export function advanceBattleStageFrame(engine, snapshot, width, height, dtSeconds) {
    engine.update(dtSeconds, snapshot);
    return {
        viewport: computeStageViewport(width, height),
        engine,
        snapshot,
    };
}
