"use strict";
// ForgingCatalog.ts — single source of truth for the Forgery production chain
// (mirror of Kotlin core/ForgingCatalog.kt).
Object.defineProperty(exports, "__esModule", { value: true });
exports.UPG_MERGE_CAPACITY = exports.UPG_MERGE_RESEARCH = exports.UPG_MERGE_PRECISION = exports.UPG_MERGE_AUTOMATION = exports.UPG_MERGE_BATCH = exports.UPG_MERGE_COMPRESSION = exports.UPG_SMELT_AUTOMATION = exports.UPG_SMELT_EXPANSION = exports.UPG_SMELT_YIELD = exports.UPG_SMELT_COAL = exports.UPG_SMELT_MASS = exports.UPG_SMELT_OVERCLOCK = exports.SMELT_RECIPES = exports.ORES = exports.MAX_MERGE_BATCH = exports.MERGE_CEILING_PER_RANK = exports.BASE_MERGE_CEILING = exports.MERGE_INPUT_FLOOR = exports.MERGE_RATIO_CAP = exports.MERGE_BASE_RATIO = exports.MIN_SMELT_SECONDS = exports.MIN_COAL_PER_BATCH = exports.MIN_ORE_PER_BATCH = exports.BARS_PER_BATCH = exports.SMELT_SECONDS = exports.COAL_PER_BATCH = exports.ORE_PER_BATCH = void 0;
exports.barName = barName;
exports.BAR_NAMES = BAR_NAMES;
exports.isBar = isBar;
exports.barTier = barTier;
exports.barAtTier = barAtTier;
exports.recipeForOre = recipeForOre;
exports.defaultSmeltingUpgrades = defaultSmeltingUpgrades;
exports.defaultMergeUpgrades = defaultMergeUpgrades;
exports.rankOf = rankOf;
exports.reserveForUsage = reserveForUsage;
exports.smeltSeconds = smeltSeconds;
exports.barsPerBatch = barsPerBatch;
exports.orePerBatch = orePerBatch;
exports.coalPerBatch = coalPerBatch;
exports.furnaceBays = furnaceBays;
exports.automatedBatches = automatedBatches;
exports.automationUnlocked = automationUnlocked;
exports.mergeRatio = mergeRatio;
exports.mergeCeiling = mergeCeiling;
exports.mergeBatchOptions = mergeBatchOptions;
exports.mergesPerAutomationPass = mergesPerAutomationPass;
exports.mergeAutomationUnlocked = mergeAutomationUnlocked;
exports.affordableMerges = affordableMerges;
exports.ORE_PER_BATCH = 10;
exports.COAL_PER_BATCH = 2;
exports.SMELT_SECONDS = 30.0;
exports.BARS_PER_BATCH = 1;
exports.MIN_ORE_PER_BATCH = 5;
exports.MIN_COAL_PER_BATCH = 1;
exports.MIN_SMELT_SECONDS = 9.0;
exports.MERGE_BASE_RATIO = 3;
exports.MERGE_RATIO_CAP = 8;
exports.MERGE_INPUT_FLOOR = 2;
exports.BASE_MERGE_CEILING = 3;
exports.MERGE_CEILING_PER_RANK = 2;
exports.MAX_MERGE_BATCH = 1_000_000;
// Canonical mining ores in exact order (Kotlin ItemCatalog.ORES).
exports.ORES = [
    "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
    "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
    "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
    "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];
function barName(ore) {
    const trimmed = ore.trim();
    const base = trimmed.toLowerCase().endsWith(" ore") ? trimmed.slice(0, -4) : trimmed;
    return `${base} Bar`;
}
exports.SMELT_RECIPES = exports.ORES.map((ore, index) => ({
    ore,
    bar: barName(ore),
    barTier: index + 1,
}));
function BAR_NAMES() {
    return exports.SMELT_RECIPES.map(r => r.bar);
}
function isBar(name) {
    return exports.SMELT_RECIPES.some(r => r.bar.toLowerCase() === name.toLowerCase());
}
function barTier(bar) {
    const found = exports.SMELT_RECIPES.find(r => r.bar.toLowerCase() === bar.toLowerCase());
    return found ? found.barTier : 0;
}
function barAtTier(tier) {
    const found = exports.SMELT_RECIPES.find(r => r.barTier === tier);
    return found ? found.bar : null;
}
function recipeForOre(ore) {
    const found = exports.SMELT_RECIPES.find(r => r.ore.toLowerCase() === ore.toLowerCase());
    return found ?? null;
}
exports.UPG_SMELT_OVERCLOCK = "smelt_overclock";
exports.UPG_SMELT_MASS = "smelt_mass";
exports.UPG_SMELT_COAL = "smelt_coal";
exports.UPG_SMELT_YIELD = "smelt_yield";
exports.UPG_SMELT_EXPANSION = "smelt_expansion";
exports.UPG_SMELT_AUTOMATION = "smelt_automation";
exports.UPG_MERGE_COMPRESSION = "merge_compression";
exports.UPG_MERGE_BATCH = "merge_batch";
exports.UPG_MERGE_AUTOMATION = "merge_automation";
exports.UPG_MERGE_PRECISION = "merge_precision";
exports.UPG_MERGE_RESEARCH = "merge_research";
exports.UPG_MERGE_CAPACITY = "merge_capacity";
function defaultSmeltingUpgrades() {
    return [
        { id: exports.UPG_SMELT_OVERCLOCK, name: "Furnace Overclock", description: "-8% smelting time per rank", rank: 0, maxRank: 10, baseCost: 120, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_SMELT_MASS, name: "Mass Production", description: "+1 bar produced per smelting batch per rank", rank: 0, maxRank: 5, baseCost: 400, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_SMELT_COAL, name: "Coal Conservation", description: "-1 coal per batch per rank (minimum 1)", rank: 0, maxRank: 2, baseCost: 250, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_SMELT_YIELD, name: "Metallurgical Yield", description: "-1 ore per batch per rank (minimum 5)", rank: 0, maxRank: 5, baseCost: 300, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_SMELT_EXPANSION, name: "Industrial Expansion", description: "+1 furnace bay per rank", rank: 0, maxRank: 3, baseCost: 600, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_SMELT_AUTOMATION, name: "Automated Smelting", description: "Rank 1 unlocks automation; each rank refills one more bay per pass", rank: 0, maxRank: 5, baseCost: 800, costMultiplier: 1.5, costCurrency: "GOLD" },
    ];
}
function defaultMergeUpgrades() {
    return [
        { id: exports.UPG_MERGE_COMPRESSION, name: "Advanced Compression", description: "-1 bar required per merge per rank (minimum 2)", rank: 0, maxRank: 4, baseCost: 500, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_MERGE_BATCH, name: "Multi-Merge", description: "Rank 1 unlocks x10, rank 2 x100, rank 3 MAX batches", rank: 0, maxRank: 3, baseCost: 350, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_MERGE_AUTOMATION, name: "Merge Automation", description: "Rank 1 unlocks automatic merging; each rank adds +2 merges per pass", rank: 0, maxRank: 5, baseCost: 900, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_MERGE_PRECISION, name: "Precision Refinement", description: "-1 bar required per two ranks (minimum 2)", rank: 0, maxRank: 6, baseCost: 450, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_MERGE_RESEARCH, name: "Tier Unlock Research", description: "+2 mergeable bar tiers per rank", rank: 0, maxRank: 9, baseCost: 250, costMultiplier: 1.5, costCurrency: "GOLD" },
        { id: exports.UPG_MERGE_CAPACITY, name: "Industrial Merger", description: "Increases automatic merge capacity per rank", rank: 0, maxRank: 5, baseCost: 700, costMultiplier: 1.5, costCurrency: "GOLD" },
    ];
}
function rankOf(upgrades, id) {
    const found = upgrades.find(u => u.id === id);
    return found ? found.rank : 0;
}
/** Turns the "share automation may spend" percentage into the "share to keep" reserve. */
function reserveForUsage(usagePct) {
    return 100 - Math.max(0, Math.min(100, usagePct));
}
function smeltSeconds(upgrades) {
    return Math.max(exports.MIN_SMELT_SECONDS, exports.SMELT_SECONDS * (1.0 - 0.08 * rankOf(upgrades, exports.UPG_SMELT_OVERCLOCK)));
}
function barsPerBatch(upgrades) {
    return exports.BARS_PER_BATCH + rankOf(upgrades, exports.UPG_SMELT_MASS);
}
function orePerBatch(upgrades) {
    return Math.max(exports.MIN_ORE_PER_BATCH, exports.ORE_PER_BATCH - rankOf(upgrades, exports.UPG_SMELT_YIELD));
}
function coalPerBatch(upgrades) {
    return Math.max(exports.MIN_COAL_PER_BATCH, exports.COAL_PER_BATCH - rankOf(upgrades, exports.UPG_SMELT_COAL));
}
function furnaceBays(upgrades) {
    return 1 + rankOf(upgrades, exports.UPG_SMELT_EXPANSION);
}
function automatedBatches(upgrades) {
    return rankOf(upgrades, exports.UPG_SMELT_AUTOMATION);
}
function automationUnlocked(upgrades) {
    return rankOf(upgrades, exports.UPG_SMELT_AUTOMATION) > 0;
}
function mergeRatio(fromTier, mergeUpgrades) {
    const base = Math.min(exports.MERGE_RATIO_CAP, exports.MERGE_BASE_RATIO + (fromTier - 1));
    const compression = rankOf(mergeUpgrades, exports.UPG_MERGE_COMPRESSION);
    const precision = Math.floor(rankOf(mergeUpgrades, exports.UPG_MERGE_PRECISION) / 2);
    return Math.max(exports.MERGE_INPUT_FLOOR, base - compression - precision);
}
function mergeCeiling(mergeUpgrades) {
    const research = rankOf(mergeUpgrades, exports.UPG_MERGE_RESEARCH);
    return Math.max(2, Math.min(exports.ORES.length, exports.BASE_MERGE_CEILING + exports.MERGE_CEILING_PER_RANK * research));
}
function mergeBatchOptions(mergeUpgrades) {
    const rank = rankOf(mergeUpgrades, exports.UPG_MERGE_BATCH);
    const options = [1];
    if (rank >= 1)
        options.push(10);
    if (rank >= 2)
        options.push(100);
    if (rank >= 3)
        options.push(exports.MAX_MERGE_BATCH);
    return options;
}
function mergesPerAutomationPass(mergeUpgrades) {
    const automation = rankOf(mergeUpgrades, exports.UPG_MERGE_AUTOMATION);
    if (automation <= 0)
        return 0;
    const capacity = rankOf(mergeUpgrades, exports.UPG_MERGE_CAPACITY);
    return automation + 2 * capacity;
}
function mergeAutomationUnlocked(mergeUpgrades) {
    return rankOf(mergeUpgrades, exports.UPG_MERGE_AUTOMATION) > 0;
}
function affordableMerges(available, tier, mergeUpgrades, ceiling, requested, reservePct = 0) {
    if (tier < 1 || tier + 1 > ceiling || tier + 1 > exports.ORES.length)
        return 0;
    const ratio = mergeRatio(tier, mergeUpgrades);
    if (ratio < exports.MERGE_INPUT_FLOOR)
        return 0;
    const usable = reservePct <= 0 ? available : Math.floor(available * (100 - Math.max(0, Math.min(100, reservePct))) / 100);
    const fits = Math.floor(usable / ratio);
    return Math.max(0, Math.min(fits, Math.max(0, requested)));
}
