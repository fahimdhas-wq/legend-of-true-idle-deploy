// Arsenal stack inspectors (TS) — upgraded port of Kotlin ui/screens/arsenal/ArsenalStackInspectors.kt.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
import { compactTierBadge } from "./index";
import { compareGear, isWeaponSlot } from "./ArsenalCompare";

export function arsenalStackInspectorsHTML(state: GameState, selectedStackId?: string): string {
  const stacks = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped);
  if (stacks.length === 0) {
    return `<div class="inspect-empty" style="padding:6px 10px;font-size:11px;color:${colors.textSecondary};">NO STORED GEAR STACKS TO INSPECT.</div>`;
  }
  const html = stacks.map((stack) => {
    const isSelected = stack.id === selectedStackId;
    const accent = TierColors.colorForOrdinal(stack.tier);
    const worn = equipped(state, stack.slot);
    const delta = compareGear(stack, worn);
    const statLine = isWeaponSlot(stack.slot)
      ? `ATK ${fmtShort(baseAttack(stack))}`
      : `DEF ${fmtShort(baseDefense(stack))} · VIT ${fmtShort(baseVit(stack))}`;
    const deltaText = !delta ? "SLOT FREE" : `${delta.amount > 0 ? "+" : ""}${fmtShort(delta.amount)} ${delta.label}`;
    const deltaColor = !delta ? colors.textSecondary : delta.isUpgrade ? colors.success : delta.isDowngrade ? colors.danger : colors.textSecondary;
    return `
      <div class="inspect-stack ${isSelected ? "selected" : ""}" data-id="${stack.id}" style="display:flex;align-items:center;gap:6px;padding:4px 6px;background:${colors.raised};border:1px solid ${isSelected ? accent : colors.border};border-left:3px solid ${accent};">
        <span class="inspect-tier" style="font-size:10px;color:${accent};">${compactTierBadge(`T${stack.tier}`)}</span>
        <span class="inspect-name" style="flex:1 1 auto;min-width:0;font-size:11px;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${stack.name}</span>
        <span class="inspect-count" style="font-size:10px;color:${colors.textSecondary};">×${stack.count}${stack.stars > 0 ? ` · ${stack.stars}★` : ""}</span>
        <span style="font-size:10px;color:${colors.textSecondary};white-space:nowrap;">${statLine}</span>
        <span style="font-size:10px;color:${deltaColor};white-space:nowrap;">${deltaText}</span>
      </div>
    `;
  }).join("");
  return `<div class="inspect-stacks" style="display:flex;flex-direction:column;gap:3px;">${html}</div>`;
}
