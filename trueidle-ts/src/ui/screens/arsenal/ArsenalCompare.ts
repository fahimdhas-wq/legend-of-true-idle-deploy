// Arsenal compare (TS) — full port of Kotlin ui/screens/arsenal/ArsenalCompare.kt.
// Pure comparison maths: weapons on ATK only; armour/nodes on DEF+VIT.

import { colors } from "../../../ui/theme";
import { GameState, InventoryItem } from "../../../model/GameState";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";

const EPSILON = 0.05;
const WEAPON_SLOTS = new Set(["Rifle", "Sidearm", "Blade"]);

export function isWeaponSlot(slot: string): boolean {
  return WEAPON_SLOTS.has(slot);
}

export interface GearPower {
  atk: number;
  def: number;
  vit: number;
  readonly total: number;
}

export function gearPower(atk = 0, def = 0, vit = 0): GearPower {
  return {
    atk, def, vit,
    get total() { return this.atk + this.def + this.vit; },
  };
}

export const ZERO_POWER: GearPower = gearPower();

export function powerOfItem(item: InventoryItem): GearPower {
  return gearPower(baseAttack(item), baseDefense(item), baseVit(item));
}

export function addPower(a: GearPower, b: GearPower): GearPower {
  return gearPower(a.atk + b.atk, a.def + b.def, a.vit + b.vit);
}

export function powerOfItems(items: Iterable<InventoryItem>): GearPower {
  let acc = gearPower();
  for (const item of items) acc = addPower(acc, powerOfItem(item));
  return acc;
}

export interface GearDelta {
  label: string;
  amount: number;
  isUpgrade: boolean;
  isDowngrade: boolean;
  isEven: boolean;
}

function makeDelta(label: string, amount: number): GearDelta {
  const isUpgrade = amount > EPSILON;
  const isDowngrade = amount < -EPSILON;
  return { label, amount, isUpgrade, isDowngrade, isEven: !isUpgrade && !isDowngrade };
}

/** `ATK` for weapons, `DEF+VIT` for everything else. */
export function statLabel(slot: string): string {
  return isWeaponSlot(slot) ? "ATK" : "DEF+VIT";
}

export function statOfItem(item: InventoryItem): number {
  return isWeaponSlot(item.slot) ? baseAttack(item) : baseDefense(item) + baseVit(item);
}

/** Compare a candidate against the worn piece. null = open slot (no delta invented). */
export function compareGear(candidate: InventoryItem, worn: InventoryItem | undefined | null): GearDelta | null {
  if (!worn) return null;
  return makeDelta(statLabel(candidate.slot), statOfItem(candidate) - statOfItem(worn));
}

/** Map of lowercase slot -> equipped item, using the engine's canonical equipped() lookup. */
export function equippedBySlot(state: GameState): Map<string, InventoryItem> {
  const map = new Map<string, InventoryItem>();
  for (const item of state.inventory) {
    if (item.category !== "Equipment") continue;
    const canonical = (item.slot || "").toLowerCase();
    if (!canonical || map.has(canonical)) continue;
    const worn = equipped(state, item.slot);
    if (worn) map.set(canonical, worn);
  }
  return map;
}

/** Keys of every stack that would improve on (or fill) the worn piece in its slot. */
export function upgradeKeys(stacks: InventoryItem[], wornBySlot: Map<string, InventoryItem>): Set<string> {
  const keys = new Set<string>();
  for (const stack of stacks) {
    const worn = wornBySlot.get((stack.slot || "").toLowerCase());
    const delta = compareGear(stack, worn);
    if (delta === null || delta.isUpgrade) keys.add(stack.id);
  }
  return keys;
}

function beats(candidate: InventoryItem, current: InventoryItem): boolean {
  const byStat = statOfItem(candidate) - statOfItem(current);
  if (Math.abs(byStat) > EPSILON) return byStat > 0;
  if (candidate.tier !== current.tier) return candidate.tier > current.tier;
  return candidate.stars > current.stars;
}

/** slot -> best stored stack id for that slot. */
export function bestKeyBySlot(stacks: InventoryItem[]): Map<string, string> {
  const best = new Map<string, InventoryItem>();
  for (const stack of stacks) {
    const slot = (stack.slot || "").toLowerCase();
    const current = best.get(slot);
    if (!current || beats(stack, current)) best.set(slot, stack);
  }
  const out = new Map<string, string>();
  for (const [slot, item] of best) out.set(slot, item.id);
  return out;
}

function deltaLabel(delta: GearDelta | null): string {
  if (!delta) return "SLOT FREE";
  const sign = delta.amount > 0 ? "+" : "";
  return `${sign}${fmtShort(delta.amount)} ${delta.label}`;
}

/** Compact comparison summary shown above the vault grid. */
export function arsenalCompareHTML(state: GameState): string {
  const wornBySlot = equippedBySlot(state);
  const stored = state.inventory.filter((i) => i.category === "Equipment" && !i.isEquipped);
  const upgrades = upgradeKeys(stored, wornBySlot);
  const best = bestKeyBySlot(stored);
  if (stored.length === 0) {
    return `<div class="compare-empty" style="padding:6px 10px;font-size:11px;color:${colors.textSecondary};">NO STORED GEAR TO COMPARE — EQUIP DROPS FROM COMBAT.</div>`;
  }
  const rows = stored.map((item) => {
    const worn = wornBySlot.get((item.slot || "").toLowerCase());
    const delta = compareGear(item, worn);
    const isBest = best.get((item.slot || "").toLowerCase()) === item.id;
    const isUp = upgrades.has(item.id);
    const deltaColor = !delta ? colors.textSecondary : delta.isUpgrade ? colors.success : delta.isDowngrade ? colors.danger : colors.textSecondary;
    return `
      <div class="compare-item" data-id="${item.id}" style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 6px;border-bottom:1px solid ${colors.border};font-size:11px;">
        <span style="flex:1 1 auto;min-width:0;color:${colors.textPrimary};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isBest ? "★ " : ""}${isUp ? "▲ " : ""}${item.name}</span>
        <span style="color:${deltaColor};white-space:nowrap;">${deltaLabel(delta)}</span>
      </div>
    `;
  }).join("");
  return `
    <div class="compare-section" style="margin:4px 0;padding:4px 6px;background:${colors.raised};border:1px solid ${colors.border};">
      <div style="font-size:11px;letter-spacing:0.6px;color:${colors.chrome};margin-bottom:2px;">LOADOUT COMPARE · ${upgrades.size} UPGRADE${upgrades.size === 1 ? "" : "S"}</div>
      ${rows}
    </div>
  `;
}
