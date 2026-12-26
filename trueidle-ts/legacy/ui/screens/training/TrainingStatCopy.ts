// TrainingStatCopy.ts — parity module for Kotlin ui/screens/training/TrainingStatCopy.kt.
import { TrainingNode } from "../../../model/GameState";

export interface TrainingStatCopy {
  name: string;
  stat: string;
  blurb: string;
}

const COPY: Record<string, { blurb: string }> = {
  str_bonus: { blurb: "+2 STR per level, scaling every weapon hit." },
  vit_bonus: { blurb: "+2 VIT per level, raising maximum health." },
  int_bonus: { blurb: "+2 INT per level, raising mana reserves." },
  luck_bonus: { blurb: "Improves rare drop chance over 1,000 luck levels." },
};

/** Display copy for a training node row (Kotlin TrainingStatCopy). */
export function trainingStatCopy(node: TrainingNode): TrainingStatCopy {
  const extra = COPY[node.id];
  return {
    name: node.name,
    stat: node.stat,
    blurb: extra ? extra.blurb : node.stat,
  };
}
