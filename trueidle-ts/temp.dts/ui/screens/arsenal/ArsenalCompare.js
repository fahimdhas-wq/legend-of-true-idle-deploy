// Arsenal compare (TS) — full port of Kotlin ui/screens/arsenal/ArsenalCompare.kt.
// Pure comparison maths: weapons on ATK only; armour/nodes on DEF+VIT.
import { colors } from "../../../ui/theme";
import { baseAttack, baseDefense, baseVit, equipped } from "../../../core/ContentCatalog";
import { fmtShort } from "../../../core/format";
const EPSILON = 0.05;
const WEAPON_SLOTS = new Set(["Rifle", "Sidearm", "Blade"]);
export function isWeaponSlot(slot) {
    return WEAPON_SLOTS.has(slot);
}
export function gearPower(atk = 0, def = 0, vit = 0) {
    return {
        atk, def, vit,
        get total() { return this.atk + this.def + this.vit; },
    };
}
export const ZERO_POWER = gearPower();
export function powerOfItem(item) {
    return gearPower(baseAttack(item), baseDefense(item), baseVit(item));
}
export function addPower(a, b) {
    return gearPower(a.atk + b.atk, a.def + b.def, a.vit + b.vit);
}
export function powerOfItems(items) {
    let acc = gearPower();
    for (const item of items)
        acc = addPower(acc, powerOfItem(item));
    return acc;
}
function makeDelta(label, amount) {
    const isUpgrade = amount > EPSILON;
    const isDowngrade = amount < -EPSILON;
    return { label, amount, isUpgrade, isDowngrade, isEven: !isUpgrade && !isDowngrade };
}
/** `ATK` for weapons, `DEF+VIT` for everything else. */
export function statLabel(slot) {
    return isWeaponSlot(slot) ? "ATK" : "DEF+VIT";
}
export function statOfItem(item) {
    return isWeaponSlot(item.slot) ? baseAttack(item) : baseDefense(item) + baseVit(item);
}
/** Compare a candidate against the worn piece. null = open slot (no delta invented). */
export function compareGear(candidate, worn) {
    if (!worn)
        return null;
    return makeDelta(statLabel(candidate.slot), statOfItem(candidate) - statOfItem(worn));
}
/** Map of lowercase slot -> equipped item, using the engine's canonical equipped() lookup. */
export function equippedBySlot(state) {
    const map = new Map();
    for (const item of state.inventory) {
        if (item.category !== "Equipment")
            continue;
        const canonical = (item.slot || "").toLowerCase();
        if (!canonical || map.has(canonical))
            continue;
        const worn = equipped(state, item.slot);
        if (worn)
            map.set(canonical, worn);
    }
    return map;
}
/** Keys of every stack that would improve on (or fill) the worn piece in its slot. */
export function upgradeKeys(stacks, wornBySlot) {
    const keys = new Set();
    for (const stack of stacks) {
        const worn = wornBySlot.get((stack.slot || "").toLowerCase());
        const delta = compareGear(stack, worn);
        if (delta === null || delta.isUpgrade)
            keys.add(stack.id);
    }
    return keys;
}
function beats(candidate, current) {
    const byStat = statOfItem(candidate) - statOfItem(current);
    if (Math.abs(byStat) > EPSILON)
        return byStat > 0;
    if (candidate.tier !== current.tier)
        return candidate.tier > current.tier;
    return candidate.stars > current.stars;
}
/** slot -> best stored stack id for that slot. */
export function bestKeyBySlot(stacks) {
    const best = new Map();
    for (const stack of stacks) {
        const slot = (stack.slot || "").toLowerCase();
        const current = best.get(slot);
        if (!current || beats(stack, current))
            best.set(slot, stack);
    }
    const out = new Map();
    for (const [slot, item] of best)
        out.set(slot, item.id);
    return out;
}
function deltaLabel(delta) {
    if (!delta)
        return "SLOT FREE";
    const sign = delta.amount > 0 ? "+" : "";
    return `${sign}${fmtShort(delta.amount)} ${delta.label}`;
}
/** Compact comparison summary shown above the vault grid. */
export function arsenalCompareHTML(state) {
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
