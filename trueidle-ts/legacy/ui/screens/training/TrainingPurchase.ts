// TrainingPurchase.ts — parity module for Kotlin ui/screens/training/TrainingPurchase.kt.
import { TrainingNode } from "../../../model/GameState";
import { maxTotalLevel } from "./TrainingNodeRow";

/** Gold cost of the next level for a training node. */
export function trainingNextCost(node: TrainingNode): number {
  return Math.max(0, node.costGold ?? 0);
}

/** True when the player can buy the next training level. */
export function canPurchaseTraining(node: TrainingNode, gold: number): boolean {
  const perRank = node.id === "luck_bonus" ? 100 : 1_000_000;
  const totalLevel = node.rank * perRank + node.level;
  const max = node.maxLevel > 0 ? node.maxLevel : maxTotalLevel(node);
  if (node.maxed || totalLevel >= max) return false;
  return gold >= trainingNextCost(node);
}
