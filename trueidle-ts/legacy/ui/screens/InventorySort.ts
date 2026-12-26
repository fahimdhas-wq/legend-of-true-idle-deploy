// InventorySort.ts — TS port of Kotlin ui/screens/InventorySort.kt.
// The three inventory orderings and the single comparator shared by the equipped
// list and the unequipped stacks.

import { InventoryItem } from "../../model/GameState";
import { baseAttack, baseDefense, baseVit, isEquipmentItem, isWeapon } from "../../core/ContentCatalog";
import { StackedEquipment } from "../../core/EquipmentMerger";

export enum InventorySort {
  RANK = "RANK",
  STAT = "STAT",
  TIER = "TIER",
}

export const INVENTORY_SORT_LABELS: Readonly<Record<InventorySort, string>> = {
  [InventorySort.RANK]: "RANK",
  [InventorySort.STAT]: "STAT",
  [InventorySort.TIER]: "TIER",
};

export const INVENTORY_SORT_OPTIONS: readonly InventorySort[] = [
  InventorySort.RANK,
  InventorySort.STAT,
  InventorySort.TIER,
];

export enum SortDirection {
  DESCENDING = "▼",
  ASCENDING = "▲",
}

export const SORT_DIRECTION_LABELS: Readonly<Record<SortDirection, string>> = {
  [SortDirection.DESCENDING]: "▼",
  [SortDirection.ASCENDING]: "▲",
};

export function flipSortDirection(direction: SortDirection): SortDirection {
  return direction === SortDirection.DESCENDING ? SortDirection.ASCENDING : SortDirection.DESCENDING;
}

export interface InventorySortKey {
  stars: number;
  tier: number;
  stat: number;
  name: string;
}

/** Primary stat of a piece of gear, matching the numbers shown on the gear cards. */
export function inventoryStatOf(item: InventoryItem): number {
  if (!isEquipmentItem(item)) return 0;
  if (isWeapon(item.slot)) return baseAttack(item);
  return baseDefense(item) + baseVit(item);
}

export function itemSortKey(item: InventoryItem): InventorySortKey {
  return {
    stars: item.stars,
    tier: item.tier,
    stat: isEquipmentItem(item) ? inventoryStatOf(item) : item.count,
    name: item.name.toLowerCase(),
  };
}

export function stackSortKey(stack: StackedEquipment): InventorySortKey {
  const stat = isWeapon(stack.slot) ? stack.baseAtk : stack.baseDef + stack.baseVit;
  return {
    stars: stack.stars,
    tier: stack.tier,
    stat,
    name: stack.name.toLowerCase(),
  };
}

function compareValues<T extends number | string>(a: T, b: T): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

function compareKeys(a: InventorySortKey, b: InventorySortKey, sort: InventorySort): number {
  const primary = sort === InventorySort.RANK
    ? compareValues(a.stars, b.stars)
    : sort === InventorySort.TIER
      ? compareValues(a.tier, b.tier)
      : compareValues(a.stat, b.stat);
  if (primary !== 0) return primary;

  const tier = compareValues(a.tier, b.tier);
  if (tier !== 0) return tier;

  const stars = compareValues(a.stars, b.stars);
  if (stars !== 0) return stars;

  const stat = compareValues(a.stat, b.stat);
  if (stat !== 0) return stat;

  return compareValues(a.name, b.name);
}

/**
 * Kotlin List<T>.sortedForInventory.
 * Descending is "best first" for every field, with the remaining fields as deterministic
 * tie-breakers, so two rows with the same primary value never swap on re-render.
 */
export function sortedForInventory<T>(
  items: readonly T[],
  sort: InventorySort,
  direction: SortDirection,
  key: (item: T) => InventorySortKey,
): T[] {
  const ascending = items.slice().sort((a, b) => compareKeys(key(a), key(b), sort));
  return direction === SortDirection.DESCENDING ? ascending.reverse() : ascending;
}

/** Convenience wrappers for the two row shapes the Arsenal screen renders. */
export function sortedItemsForInventory(
  items: readonly InventoryItem[],
  sort: InventorySort,
  direction: SortDirection,
): InventoryItem[] {
  return sortedForInventory(items, sort, direction, itemSortKey);
}

export function sortedStacksForInventory(
  stacks: readonly StackedEquipment[],
  sort: InventorySort,
  direction: SortDirection,
): StackedEquipment[] {
  return sortedForInventory(stacks, sort, direction, stackSortKey);
}
