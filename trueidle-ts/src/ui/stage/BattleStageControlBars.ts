// BattleStageControlBars.ts — TS port of Kotlin ui/stage/BattleStageControlBars.kt.
// Control-bar descriptors rendered under the battle stage (stage nav / auto / stance hints).

import { colors } from "../theme";
import { BattleStageSnapshot } from "./BattleStageCombatSteps";

export interface StageControlBarItem {
  id: "prev" | "next" | "auto" | "map" | "attack";
  label: string;
  hint: string;
  accent: string;
  enabled: boolean;
}

/** Build the control-bar items for the current snapshot. */
export function stageControlBarItems(snap: BattleStageSnapshot): StageControlBarItem[] {
  return [
    { id: "prev", label: "◀ PREV", hint: "STAGE -1", accent: colors.textSecondary, enabled: snap.stageIndex > 1 },
    { id: "attack", label: "▶ ATTACK", hint: "TAP STAGE TO STRIKE", accent: colors.chrome, enabled: !snap.recovering },
    { id: "next", label: "NEXT ▶", hint: "STAGE +1", accent: colors.textSecondary, enabled: snap.stageIndex < 100000 },
    { id: "auto", label: "AUTO", hint: "AUTO ADVANCE", accent: colors.credits, enabled: true },
    { id: "map", label: "JUMP MAP", hint: "FLOOR SELECT", accent: colors.mana, enabled: true },
  ];
}

/** Compact HTML control strip (optional alternative to canvas controls). */
export function stageControlBarHTML(snap: BattleStageSnapshot): string {
  const items = stageControlBarItems(snap);
  return `<div class="stage-control-bar" style="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;">${items
    .map((item) => `<span data-stage-control="${item.id}" style="padding:2px 8px;font-size:10px;letter-spacing:0.4px;background:${colors.raised};border:1px solid ${item.enabled ? item.accent : colors.border};color:${item.enabled ? item.accent : colors.textDisabled};">${item.label}</span>`)
    .join("")}</div>`;
}
