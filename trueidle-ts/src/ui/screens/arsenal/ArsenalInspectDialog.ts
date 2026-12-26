// Arsenal inspect dialog (TS) — upgraded port of Kotlin ui/screens/arsenal/ArsenalInspectDialog.kt.

import { colors } from "../../../ui/theme";
import { TierColors } from "../../../ui/TierStyling";
import { GameState } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
import { weaponAmmoLine } from "../../../core/WeaponAmmo";
import { compareGear } from "./ArsenalCompare";
import { shortSlotLabel, compactTierBadge } from "./index";

export function arsenalInspectDialogHTML(state: GameState, slot: string): string {
  const worn = equipped(state, slot);
  const candidates = state.inventory.filter((i) => i.category === "Equipment" && i.slot === slot && !i.isEquipped);
  const item = worn ?? candidates[0];
  if (!item) {
    return `<div class="inspect-empty" style="padding:8px;font-size:11px;color:${colors.textSecondary};">NO ${shortSlotLabel(slot)} EQUIPPED OR STORED.</div>`;
  }
  const accent = TierColors.colorForOrdinal(item.tier);
  const ammoLine = weaponAmmoLine(item.slot, item.tier);
  const delta = worn ? null : compareGear(candidates[0], worn);
  const stars = item.stars > 0 ? " " + "★".repeat(Math.min(8, item.stars)) : "";
  const statRows = [
    ["ATK", fmtShort(baseAttack(item))],
    ["DEF", fmtShort(baseDefense(item))],
    ["VIT", fmtShort(baseVit(item))],
  ].map(([k, v]) => `<span style="display:flex;justify-content:space-between;font-size:11px;color:${colors.textSecondary};"><span>${k}</span><span style="color:${colors.textPrimary};">${v}</span></span>`).join("");
  return `
    <div class="inspect-dialog" data-slot="${slot}" style="padding:8px;background:${colors.card};border:1px solid ${accent};border-top:3px solid ${accent};">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
        <div class="inspect-header" style="font-size:13px;font-weight:700;color:${colors.textPrimary};">${item.name}${stars}</div>
        <div class="inspect-tier" style="font-size:11px;padding:1px 5px;background:${accent};color:${colors.base};">${compactTierBadge(`T${item.tier}`)}${compactTierBadge(`T${item.tier}`) !== `T${item.tier}` ? " · " + `T${item.tier}` : ""}</div>
      </div>
      <div style="font-size:10px;color:${colors.textSecondary};margin:2px 0 4px;">${shortSlotLabel(slot)}${item.isEquipped ? " · EQUIPPED" : " · STORED"}${ammoLine ? ` · ${ammoLine}` : ""}</div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;">${statRows}</div>
      ${item.statDesc ? `<div style="margin-top:4px;font-size:11px;color:${colors.credits};">${item.statDesc}</div>` : ""}
      ${delta ? `<div style="margin-top:4px;font-size:11px;color:${delta.isUpgrade ? colors.success : delta.isDowngrade ? colors.danger : colors.textSecondary};">VS WORN: ${delta.amount > 0 ? "+" : ""}${fmtShort(delta.amount)} ${delta.label}</div>` : ""}
      <div class="inspect-actions" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;">
        ${item.isEquipped ? `<button class="inspect-btn unequip" data-arsenal-inspect-action="unequip" data-id="${item.id}" style="min-height:32px;padding:0 8px;font-size:11px;background:${colors.raised};border:1px solid ${colors.border};color:${colors.textPrimary};cursor:pointer;">UNEQUIP</button>` : `<button class="inspect-btn equip" data-arsenal-inspect-action="equip" data-id="${item.id}" style="min-height:32px;padding:0 8px;font-size:11px;background:${colors.raised};border:1px solid ${colors.success};color:${colors.success};cursor:pointer;">EQUIP</button>`}
        <button class="inspect-btn sell" data-arsenal-inspect-action="sell" data-id="${item.id}" style="min-height:32px;padding:0 8px;font-size:11px;background:${colors.raised};border:1px solid ${colors.danger};color:${colors.danger};cursor:pointer;">SELL ${fmtShort(item.sellValue)} CR</button>
        <button class="inspect-btn" data-arsenal-inspect-action="close" style="min-height:32px;padding:0 8px;font-size:11px;background:${colors.raised};border:1px solid ${colors.border};color:${colors.textSecondary};cursor:pointer;">CLOSE</button>
      </div>
    </div>
  `;
}
