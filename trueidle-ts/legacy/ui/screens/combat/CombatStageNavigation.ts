// CombatStageNavigation.ts — parity module for Kotlin ui/screens/combat/CombatStageNavigation.kt.
export {
  combatMapOverlayHTML,
  sectorName,
  zoneName,
  heroCardHTML,
  enemyCardHTML,
} from "../CombatScreen";

import { GameState } from "../../../model/GameState";
import * as stageFn from "../../../core/StageHierarchy";

/** Stage position summary used by the combat navigation area. */
export function combatStagePosition(state: GameState): {
  stage: number;
  sector: number;
  zone: number;
  floor: number;
  maxStage: number;
} {
  const idx = state.player.stageIndex;
  return {
    stage: idx,
    sector: stageFn.sectorOf(idx),
    zone: stageFn.zoneOf(idx),
    floor: stageFn.floorOf(idx),
    maxStage: state.player.maxStageIndex,
  };
}
