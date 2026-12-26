"use strict";
// core/HarvestXp.ts — TS port of Kotlin core/HarvestXp.kt
// XP for the actual quantity of a harvested resource: 12 XP per tier per item.
Object.defineProperty(exports, "__esModule", { value: true });
exports.XP_PER_TIER_UNIT = void 0;
exports.xpPerItem = xpPerItem;
exports.forYield = forYield;
exports.XP_PER_TIER_UNIT = 12;
const ORES = [
    "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
    "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
    "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
    "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];
const HERBS = [
    "Healing Herb", "Lesser Healing Herb", "Mana Herb", "Antidote Herb", "Vitality Herb",
    "Spirit Grass", "Moonshade Herb", "Sunroot Herb", "Silverleaf Herb", "Windwhisper Grass",
    "Bloodroot", "Frostbloom", "Emberleaf", "Dreamer's Sage", "Golden Ginseng",
    "Moonlight Blossom", "Sacred Lotus", "Mandrake Root", "Spiritbloom", "Worldtree Leaf",
];
const ORE_TIERS = new Map(ORES.map((n, i) => [n.toLowerCase(), i + 1]));
const HERB_TIERS = new Map(HERBS.map((n, i) => [n.toLowerCase(), i + 1]));
const ALIASES = {
    "felweed": "healing herb",
    "moonflower": "moonlight blossom",
    "starbloom": "spiritbloom",
    "voidcap": "worldtree leaf",
    "obsidian ore": "obsidian",
};
function xpPerItem(resourceName) {
    const raw = resourceName.toLowerCase();
    const key = ALIASES[raw] ?? raw;
    const tier = ORE_TIERS.get(key) ?? HERB_TIERS.get(key) ?? 1;
    return exports.XP_PER_TIER_UNIT * tier;
}
function forYield(resourceName, actualItemYield) {
    if (Number.isNaN(actualItemYield) || actualItemYield <= 0)
        return 0;
    if (!Number.isFinite(actualItemYield))
        return Number.MAX_VALUE;
    const xp = actualItemYield * xpPerItem(resourceName);
    return Number.isFinite(xp) ? xp : Number.MAX_VALUE;
}
