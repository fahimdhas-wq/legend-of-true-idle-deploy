// core/HarvestXp.ts — TS port of Kotlin core/HarvestXp.kt
// XP for the actual quantity of a harvested resource: 12 XP per tier per item.

export const XP_PER_TIER_UNIT = 12;

const ORES: readonly string[] = [
  "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
  "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
  "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
  "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];

const HERBS: readonly string[] = [
  "Healing Herb", "Lesser Healing Herb", "Mana Herb", "Antidote Herb", "Vitality Herb",
  "Spirit Grass", "Moonshade Herb", "Sunroot Herb", "Silverleaf Herb", "Windwhisper Grass",
  "Bloodroot", "Frostbloom", "Emberleaf", "Dreamer's Sage", "Golden Ginseng",
  "Moonlight Blossom", "Sacred Lotus", "Mandrake Root", "Spiritbloom", "Worldtree Leaf",
];

const ORE_TIERS = new Map<string, number>(ORES.map((n, i) => [n.toLowerCase(), i + 1]));
const HERB_TIERS = new Map<string, number>(HERBS.map((n, i) => [n.toLowerCase(), i + 1]));

const ALIASES: Record<string, string> = {
  "felweed": "healing herb",
  "moonflower": "moonlight blossom",
  "starbloom": "spiritbloom",
  "voidcap": "worldtree leaf",
  "obsidian ore": "obsidian",
};

export function xpPerItem(resourceName: string): number {
  const raw = resourceName.toLowerCase();
  const key = ALIASES[raw] ?? raw;
  const tier = ORE_TIERS.get(key) ?? HERB_TIERS.get(key) ?? 1;
  return XP_PER_TIER_UNIT * tier;
}

export function forYield(resourceName: string, actualItemYield: number): number {
  if (Number.isNaN(actualItemYield) || actualItemYield <= 0) return 0;
  if (!Number.isFinite(actualItemYield)) return Number.MAX_VALUE;
  const xp = actualItemYield * xpPerItem(resourceName);
  return Number.isFinite(xp) ? xp : Number.MAX_VALUE;
}
