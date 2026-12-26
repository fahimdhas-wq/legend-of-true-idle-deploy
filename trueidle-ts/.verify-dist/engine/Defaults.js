"use strict";
// Defaults.ts — Kotlin parity defaults for GameState content.
// Mirrors Kotlin: GameState.kt (inventory/logs/achievements), ArmoryState.kt (armory upgrades),
// HarvestState.kt (plots/veins/upgrades), TrainingState.kt (training nodes),
// CombatState.kt (talents), ArmyState.kt (beast/necro upgrades), EssenceState (essence upgrades),
// ForgingCatalog.kt (smelting/merge upgrades).
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.HERBS = void 0;
exports.defaultInventory = defaultInventory;
exports.defaultLogs = defaultLogs;
exports.defaultAchievements = defaultAchievements;
exports.defaultArmoryUpgrades = defaultArmoryUpgrades;
exports.defaultHarvestPlots = defaultHarvestPlots;
exports.defaultHarvestVeins = defaultHarvestVeins;
exports.defaultHarvestUpgrades = defaultHarvestUpgrades;
exports.defaultTrainingNodes = defaultTrainingNodes;
exports.defaultActiveTalents = defaultActiveTalents;
exports.defaultStruggleTalents = defaultStruggleTalents;
exports.defaultBeastUpgrades = defaultBeastUpgrades;
exports.defaultNecroUpgrades = defaultNecroUpgrades;
exports.defaultEssenceUpgrades = defaultEssenceUpgrades;
exports.reconcileDefaults = reconcileDefaults;
const ForgingCatalog_1 = require("../core/ForgingCatalog");
const ContentCatalog_1 = require("../core/ContentCatalog");
const contentCatalog = __importStar(require("../core/ContentCatalog"));
exports.HERBS = [
    "Healing Herb", "Lesser Healing Herb", "Mana Herb", "Antidote Herb", "Vitality Herb",
    "Spirit Grass", "Moonshade Herb", "Sunroot Herb", "Silverleaf Herb", "Windwhisper Grass",
    "Bloodroot", "Frostbloom", "Emberleaf", "Dreamer's Sage", "Golden Ginseng",
    "Moonlight Blossom", "Sacred Lotus", "Mandrake Root", "Spiritbloom", "Worldtree Leaf",
];
function upgrade(id, name, description, baseCost, costCurrency = "GOLD") {
    return { id, name, description, rank: 0, maxRank: 10, baseCost, costMultiplier: 1.5, costCurrency };
}
function defaultInventory() {
    const item = (id, name, category, count, slot, statDesc, sellValue, isEquipped, atk, def, vit) => ({
        id, name, category, count, tier: 1, slot, statDesc, sellValue, isEquipped, atk, def, vit, stars: 0,
    });
    return [
        item("item_rifle_f", "Scrapper Carbine Rifle", "Equipment", 1, "Rifle", "+12 ATK", 35, true, 12, 0, 0),
        item("item_vest_f", "Recon Vest", "Equipment", 1, "Vest", "+8 DEF, +4 VIT", 35, true, 0, 8, 4),
        item("item_blade_f", "Scrapper Dagger Blade", "Equipment", 1, "Blade", "+12 ATK", 35, true, 12, 0, 0),
        item("item_visor_f", "Recon Sealed Visor", "Equipment", 1, "Visor", "+8 DEF, +4 VIT", 35, true, 0, 8, 4),
        item("item_node1_f", "Recon Sensor Node I", "Equipment", 1, "Node I", "+8 DEF, +4 VIT", 35, true, 0, 8, 4),
        item("item_node2_f", "Scrapper Relay Node II", "Equipment", 1, "Node II", "+8 DEF, +4 VIT", 35, true, 0, 8, 4),
        item("item_hp_flask", "Minor Health Flask", "Potion", 5, "", "Restores 5% missing HP", 10, false, 0, 0, 0),
        item("item_mp_tonic", "Mana Infusion Tonic", "Potion", 5, "", "Restores 25% missing mana", 15, false, 0, 0, 0),
        item("item_copper", "Copper Ore", "Resource", 12, "", "Conductive red metal ore", 3, false, 0, 0, 0),
        item("item_healing_herb", "Healing Herb", "Resource", 8, "", "Cellular regenerative herb", 2, false, 0, 0, 0),
    ];
}
function defaultLogs() {
    return [
        { id: 1, text: "SYSTEM INITIALIZED: Welcome to True IDLE Sector 01.", type: "system", timestampMs: 0 },
        { id: 2, text: "RADAR CONTACT: Hostiles detected in perimeter.", type: "combat", timestampMs: 0 },
    ];
}
function defaultAchievements() {
    return [
        { id: "ach_first_blood", title: "First Blood", desc: "Defeat your first monster", progress: 0, target: 1, isUnlocked: false, isClaimed: false, rewardGold: 50, rewardDiamonds: 0, category: "COMBAT" },
        { id: "ach_floor_10", title: "Dungeon Crawler", desc: "Reach Floor 10", progress: 1, target: 10, isUnlocked: false, isClaimed: false, rewardGold: 250, rewardDiamonds: 0, category: "COMBAT" },
        { id: "ach_tamer", title: "Beast Whisperer", desc: "Tame 3 companion beasts", progress: 0, target: 3, isUnlocked: false, isClaimed: false, rewardGold: 200, rewardDiamonds: 0, category: "COMBAT" },
        { id: "ach_necro", title: "Lord of Bones", desc: "Summon an army of 10 minions", progress: 2, target: 10, isUnlocked: false, isClaimed: false, rewardGold: 300, rewardDiamonds: 0, category: "COMBAT" },
        { id: "ach_miner", title: "Master Miner", desc: "Mine 50 ores", progress: 0, target: 50, isUnlocked: false, isClaimed: false, rewardGold: 150, rewardDiamonds: 0, category: "COMBAT" },
    ];
}
function defaultArmoryUpgrades() {
    return [
        upgrade("forge_quality", "Molecular Tempering", "+12% ATK & DEF rating on forged equipment", 120),
        upgrade("resource_saving", "Alloy Recycling", "12% chance to conserve crafting materials", 180),
        upgrade("nano_reinforce", "Nano-Alloy Reinforcement", "+10% Gear VIT & Armor DEF effectiveness", 250),
        upgrade("alchemy_potency", "Nanite Catalyst", "+25% Potion healing & regeneration potency", 100),
        upgrade("herb_yield", "Herbal Yield Mastery", "+15% Extra herb yield when harvesting crops", 140),
        upgrade("herb_conservation", "Catalyst Conservation", "+10% Chance to retain herbs during potion brewing", 160),
        upgrade("elixir_longevity", "Elixir Longevity", "+20% Extended potion buff duration & efficiency", 200),
        upgrade("botanical_transmutation", "Botanical Transmutation", "Generate +2 Faith & Essence when brewing potions", 250),
    ];
}
function defaultHarvestPlots() {
    const names = [
        ["Healing Herb", 1, 4], ["Lesser Healing Herb", 5, 5], ["Mana Herb", 10, 6], ["Antidote Herb", 15, 7],
        ["Vitality Herb", 20, 8], ["Spirit Grass", 25, 10], ["Moonshade Herb", 30, 12], ["Sunroot Herb", 35, 14],
        ["Silverleaf Herb", 40, 16], ["Windwhisper Grass", 45, 18], ["Bloodroot", 50, 20], ["Frostbloom", 55, 22],
        ["Emberleaf", 60, 24], ["Dreamer's Sage", 65, 26], ["Golden Ginseng", 70, 28], ["Moonlight Blossom", 75, 30],
        ["Sacred Lotus", 80, 32], ["Mandrake Root", 85, 35], ["Spiritbloom", 90, 38], ["Worldtree Leaf", 95, 42],
    ];
    return names.map(([herbName, reqLvl, durationSeconds], id) => ({
        id, herbName, reqLvl, growthProgress: 0, durationSeconds, isReady: false,
        autoQueue: false, proficiencyLevel: 1, proficiencyXp: 0,
    }));
}
function defaultHarvestVeins() {
    const names = [
        ["Stone", 1, 3], ["Coal", 5, 4], ["Copper Ore", 10, 5], ["Iron Ore", 15, 6],
        ["Tin Ore", 20, 7], ["Silver Ore", 25, 8], ["Gold Ore", 30, 10], ["Quartz", 35, 12],
        ["Diamond", 40, 14], ["Emerald", 45, 16], ["Ruby", 50, 18], ["Sapphire", 55, 20],
        ["Lapis Lazuli", 60, 22], ["Redstone", 65, 24], ["Obsidian", 70, 26], ["Platinum Ore", 75, 28],
        ["Titanium Ore", 80, 30], ["Cobalt Ore", 85, 32], ["Uranium Ore", 90, 35], ["Mithril Ore", 95, 40],
    ];
    return names.map(([oreName, reqLvl, durationSeconds], id) => ({
        id, oreName, reqLvl, miningProgress: 0, durationSeconds, isReady: false,
        autoQueue: false, proficiencyLevel: 1, proficiencyXp: 0,
    }));
}
function defaultHarvestUpgrades() {
    return [
        upgrade("harvest_speed", "Accelerated Bio-Growth", "-8% Farm plot growth duration per rank", 80),
        upgrade("mining_speed", "Sonic Laser Drills", "-8% Ore extraction time per rank", 100),
        upgrade("harvest_yield", "Rich Bio-Extracts", "+1 additional resource yield per harvest", 150),
    ];
}
function defaultTrainingNodes() {
    const node = (id, name, stat, maxLevel, costGold) => ({
        id, name, stat, level: 0, maxLevel, costGold, rank: 0,
    });
    return [
        node("str_bonus", "Strength", "+2r-1 STR per level (r^2 total)", 1_000_000, 1),
        node("vit_bonus", "Vitality", "+2r-1 VIT per level (r^2 total)", 1_000_000, 1),
        node("int_bonus", "Intelligence", "+2r-1 INT per level (r^2 total)", 1_000_000, 1),
        node("luck_bonus", "Luck", "5% -> 100% drop chance over 1,000 levels (100 per rank)", 100, 1),
        node("shield_bonus", "Layered Plating", "+5% Max Shield per level", 1_000_000, 50),
        node("regen_bonus", "Cellular Repair", "+4% HP & Shield regen per level", 1_000_000, 70),
        node("speed_bonus", "Swift Strikes", "+5% Attack Speed per level (max +100%)", 20, 1000),
        node("crit_bonus", "Precision Targeting", "+0.5% Crit Chance per level (max 100%)", 200, 3000),
        node("xp_bonus", "Data Assimilation", "+0.001% XP gain per level (max +1%)", 1000, 3000),
    ];
}
function talent(id, name, description, type, cooldownSeconds, durationSeconds, costPoints = 1) {
    return {
        id, name, description, type, rank: 1, maxRank: 10, cooldownSeconds, cooldownRemaining: 0,
        durationSeconds, durationRemaining: 0, isActive: false, costPoints, proficiencyXp: 0,
    };
}
function defaultActiveTalents() {
    return [
        talent("berserk", "Berserk Overdrive", "+50% ATK Speed & +35% Damage for 10s (20 Mana)", "ACTIVE", 30, 10),
        talent("nanite_heal", "Nanite Repair", "Instantly restores 40% Max HP & 25% Shield (15 Mana)", "ACTIVE", 25, 0),
        talent("support_overclock", "Legion Overclock", "Minions and Beasts deal 300% DPS for 12s (30 Mana)", "ACTIVE", 40, 12),
        talent("mana_rampage", "Mana Tempest", "Consumes 25 Mana to strike enemy with 250% Arcane Damage", "ACTIVE", 20, 0),
        talent("aegis_bastion", "Aegis Bastion", "Deploys a defensive kinetic barrier (+60% Max Shield, 20 Mana)", "ACTIVE", 35, 0),
        talent("arcane_enchant", "Enchantment Matrix", "+25% Critical Strike Chance & +50% Crit DMG for 12s (25 Mana)", "ACTIVE", 30, 12),
    ];
}
function defaultStruggleTalents() {
    return [
        talent("struggle_hp", "Pain Adaptation (HP)", "+5 Max HP per 100 DMG taken per rank", "PASSIVE_STRUGGLE", 30, 10),
        talent("struggle_def", "Kinetic Hardening (DEF)", "+1 DEF per 500 DMG taken per rank", "PASSIVE_STRUGGLE", 30, 10),
        talent("struggle_mana", "Neural Siphon (MANA)", "+3 Max Mana per 150 DMG taken per rank", "PASSIVE_STRUGGLE", 30, 10),
        talent("struggle_atk", "Vengeful Rebound (ATK)", "+2 Base ATK per 250 DMG taken per rank", "PASSIVE_STRUGGLE", 30, 10),
    ];
}
function defaultBeastUpgrades() {
    return [
        upgrade("beast_ferocity", "Predatory Conditioning", "+15% Companion beast DPS per rank", 150),
        upgrade("beast_tame_rate", "Pheromone Baits", "+5% Beast taming encounter chance per floor", 200),
        upgrade("beast_vitality", "Primal Constitution", "+25% Companion beast Max HP per rank", 250),
        upgrade("beast_xp_boost", "Alpha Mentorship", "+25% Companion beast battle XP gain per rank", 300),
        upgrade("beast_crit", "Savage Claws", "+5% Companion beast Critical Strike chance per rank", 350),
    ];
}
function defaultNecroUpgrades() {
    return [
        upgrade("necro_soak", "Hardened Bone Plating", "+20% Minion damage absorption per rank", 30, "BONE"),
        upgrade("necro_harvest", "Soul Siphon", "+25% Bone essence salvage from fallen foes", 50, "BONE"),
        upgrade("necro_dps", "Grave Momentum", "+15% Reanimation Corps DPS per rank", 80, "BONE"),
        upgrade("necro_xp_boost", "Necrotic Catalyst", "+25% Minion battle XP gain per rank", 100, "BONE"),
        upgrade("necro_capacity", "Tomb Expansion", "+50 Max minion army capacity per rank", 150, "BONE"),
    ];
}
function defaultEssenceUpgrades() {
    return [
        upgrade("essence_shield", "Radiant Capacitor", "+20% Aegis barrier absorption efficiency", 40, "FAITH"),
        upgrade("smite_overdrive", "Solar Lance", "+30% Smite burst damage per rank", 50, "FAITH"),
        upgrade("faith_preserve", "Aura Efficiency", "-15% Faith drain rate during Aegis deployment", 60, "FAITH"),
    ];
}
/**
 * ContentCatalog-style reconcile for loaded saves: every canonical list gets its default
 * entries back when an older or partial save is missing them, without touching existing rows.
 */
function reconcileDefaults(state) {
    if (state.inventory.length === 0)
        state.inventory = defaultInventory();
    if (state.logs.length === 0)
        state.logs = defaultLogs();
    if (state.achievements.length === 0)
        state.achievements = defaultAchievements();
    state.achievements = (0, ContentCatalog_1.mergeById)(state.achievements, ContentCatalog_1.EXTRA_ACHIEVEMENTS, a => a.id);
    if (state.armory.upgrades.length === 0)
        state.armory.upgrades = defaultArmoryUpgrades();
    if (state.harvest.plots.length === 0)
        state.harvest.plots = defaultHarvestPlots();
    if (state.harvest.veins.length === 0)
        state.harvest.veins = defaultHarvestVeins();
    if (state.harvest.upgrades.length === 0)
        state.harvest.upgrades = defaultHarvestUpgrades();
    state.harvest.upgrades = (0, ContentCatalog_1.mergeById)(state.harvest.upgrades, ContentCatalog_1.EXTRA_HARVEST_UPGRADES, u => u.id);
    if (state.training.nodes.length === 0)
        state.training.nodes = defaultTrainingNodes();
    state.training.nodes = state.training.nodes.map(contentCatalog.normalizeNode);
    if (state.talent.activeTalents.length === 0)
        state.talent.activeTalents = defaultActiveTalents();
    state.talent.activeTalents = (0, ContentCatalog_1.mergeById)(state.talent.activeTalents, ContentCatalog_1.EXTRA_ACTIVE_TALENTS, t => t.id);
    if (state.talent.struggleTalents.length === 0)
        state.talent.struggleTalents = defaultStruggleTalents();
    state.talent.struggleTalents = (0, ContentCatalog_1.mergeById)(state.talent.struggleTalents, ContentCatalog_1.EXTRA_STRUGGLE_TALENTS, t => t.id);
    if (state.beasts.upgrades.length === 0)
        state.beasts.upgrades = defaultBeastUpgrades();
    if (state.necro.upgrades.length === 0)
        state.necro.upgrades = defaultNecroUpgrades();
    if (state.essence.upgrades.length === 0)
        state.essence.upgrades = defaultEssenceUpgrades();
    state.essence.upgrades = (0, ContentCatalog_1.mergeById)(state.essence.upgrades, ContentCatalog_1.EXTRA_ESSENCE_UPGRADES, u => u.id);
    if (state.forge.smeltingUpgrades.length === 0)
        state.forge.smeltingUpgrades = (0, ForgingCatalog_1.defaultSmeltingUpgrades)();
    if (state.forge.mergeUpgrades.length === 0)
        state.forge.mergeUpgrades = (0, ForgingCatalog_1.defaultMergeUpgrades)();
}
