"use strict";
// ContentCatalog.ts — equipment groups, forge recipes and catalog additions
// (mirror of Kotlin core/ContentCatalog.kt + core/Equipment.kt).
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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXTRA_ACHIEVEMENTS = exports.EXTRA_STRUGGLE_TALENTS = exports.EXTRA_ACTIVE_TALENTS = exports.EXTRA_ESSENCE_UPGRADES = exports.EXTRA_HARVEST_UPGRADES = exports.FORGE_RECIPES = exports.RECIPES_BY_GROUP = exports.canonicalNameFor = exports.EXTRA_TRAINING_NODES = exports.EXTRA_VEINS = exports.EXTRA_PLOTS = void 0;
exports.normalizeNode = normalizeNode;
exports.equipped = equipped;
exports.weaponDisplayRole = weaponDisplayRole;
exports.isArmorOrNode = isArmorOrNode;
exports.isEquipmentSlot = isEquipmentSlot;
exports.isEquipmentItem = isEquipmentItem;
exports.baseAttack = baseAttack;
exports.baseDefense = baseDefense;
exports.baseVit = baseVit;
exports.slotStatScore = slotStatScore;
exports.pickBestCandidate = pickBestCandidate;
exports.resolveActiveWeaponSlot = resolveActiveWeaponSlot;
exports.familyForTier = familyForTier;
exports.recipeFor = recipeFor;
exports.mergeById = mergeById;
const ForgingCatalog_1 = require("./ForgingCatalog");
const TierConfig_1 = require("./TierConfig");
const TrainingCaps = __importStar(require("./TrainingCaps"));
const EquipmentVisualCatalogue_1 = require("./EquipmentVisualCatalogue");
Object.defineProperty(exports, "canonicalNameFor", { enumerable: true, get: function () { return EquipmentVisualCatalogue_1.canonicalNameFor; } });
/** Kotlin ContentCatalog.normalizeNode: clamp rank/level, cap maxLevel, set next price. */
function normalizeNode(node) {
    const cap = TrainingCaps.maxLevel(node.id);
    const perRank = TrainingCaps.levelsPerRank(node.id);
    let rank = 0;
    let level = 0;
    if (perRank > 0) {
        const storedTotal = Math.max(0, Math.min(TrainingCaps.MAX_RANK, node.rank)) * perRank + Math.max(0, node.level);
        const total = Math.max(0, Math.min(TrainingCaps.maxTotalLevel(node.id), storedTotal));
        rank = Math.min(TrainingCaps.MAX_RANK, Math.trunc(total / perRank));
        level = Math.max(0, Math.min(cap, total - rank * perRank));
    }
    else {
        level = Math.max(0, Math.min(cap, node.level));
    }
    const normalized = node.maxLevel === cap && node.rank === rank && node.level === level
        ? node : { ...node, maxLevel: cap, rank, level };
    const expectedPrice = TrainingCaps.nextPrice(normalized.id, TrainingCaps.totalLevel(normalized.id, normalized.rank, normalized.level));
    return normalized.costGold === expectedPrice ? normalized : { ...normalized, costGold: expectedPrice };
}
exports.EXTRA_PLOTS = [];
exports.EXTRA_VEINS = [];
exports.EXTRA_TRAINING_NODES = [];
// ---- Equipment groups (Kotlin Equipment.kt) ----
const SlotRules_1 = require("./SlotRules");
__exportStar(require("./SlotRules"), exports);
/** Kotlin Equipment.equipped: first equipped inventory item matching a canonical slot. */
function equipped(state, slot) {
    const canonical = (0, SlotRules_1.canonicalSlot)(slot);
    return state.inventory.find((item) => item.isEquipped &&
        (0, SlotRules_1.canonicalSlot)(item.slot, item.name).toLowerCase() === canonical.toLowerCase());
}
/** Kotlin Equipment.weaponDisplayRole. */
function weaponDisplayRole(slot) {
    switch ((0, SlotRules_1.canonicalSlot)(slot)) {
        case SlotRules_1.SLOT_BLADE:
            return "DAGGER";
        case SlotRules_1.SLOT_RIFLE:
            return "RIFLE";
        case SlotRules_1.SLOT_SIDEARM:
            return "MINIGUN";
        default:
            return slot.toUpperCase();
    }
}
function isArmorOrNode(slot) {
    return SlotRules_1.ARMOR_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase())
        || SlotRules_1.NODE_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase())
        || ["armor", "ring", "amulet"].includes(slot.toLowerCase());
}
function isEquipmentSlot(slot) {
    return SlotRules_1.GROUPS.some(g => g.toLowerCase() === slot.toLowerCase());
}
/** Kotlin Equipment.isEquipment: category Equipment, a canonical slot, or a legacy slot alias. */
function isEquipmentItem(item) {
    return item.category.toLowerCase() === "equipment"
        || isEquipmentSlot(item.slot)
        || ["weapon", "armor", "ring", "amulet"].includes(item.slot.toLowerCase());
}
/** Kotlin Equipment.baseAttack (stars multiply, weapon slots fall back to tier * 12). */
function baseAttack(item) {
    if (!item)
        return 0;
    const starMult = 1 + 0.25 * Math.max(0, item.stars);
    if (item.atk > 0)
        return item.atk * starMult;
    if ((0, SlotRules_1.isWeapon)((0, SlotRules_1.canonicalSlot)(item.slot, item.name)))
        return item.tier * 12 * starMult;
    return 0;
}
/** Kotlin Equipment.baseDefense (stars multiply, armor/node slots fall back to tier * 8). */
function baseDefense(item) {
    if (!item)
        return 0;
    const starMult = 1 + 0.25 * Math.max(0, item.stars);
    if (item.def > 0)
        return item.def * starMult;
    if (isArmorOrNode((0, SlotRules_1.canonicalSlot)(item.slot, item.name)))
        return item.tier * 8 * starMult;
    return 0;
}
function baseVit(item) {
    if (!item)
        return 0;
    return item.vit * (1 + 0.25 * Math.max(0, item.stars));
}
function slotStatScore(slot, item) {
    return (0, SlotRules_1.isWeapon)(slot) ? baseAttack(item) : baseDefense(item) + baseVit(item);
}
/** Kotlin Equipment.pickBestCandidate: score, then tier, stars, already-equipped. */
function pickBestCandidate(slot, candidates) {
    let best;
    for (const c of candidates) {
        if (!best) {
            best = c;
            continue;
        }
        const a = [slotStatScore(slot, c), c.tier, c.stars, c.isEquipped ? 1 : 0];
        const b = [slotStatScore(slot, best), best.tier, best.stars, best.isEquipped ? 1 : 0];
        for (let i = 0; i < a.length; i++) {
            if (a[i] !== b[i]) {
                if (a[i] > b[i])
                    best = c;
                break;
            }
        }
    }
    return best;
}
/** Kotlin Equipment.resolveActiveWeaponSlot: preferred slot, else Blade -> Rifle -> Sidearm. */
function resolveActiveWeaponSlot(state) {
    const equipped = new Set();
    for (const item of state.inventory) {
        if (item.isEquipped) {
            const s = (0, SlotRules_1.canonicalSlot)(item.slot, item.name);
            if ((0, SlotRules_1.isWeapon)(s))
                equipped.add(s);
        }
    }
    if (equipped.size === 0)
        return null;
    const preferred = (0, SlotRules_1.canonicalSlot)(state.player.activeWeaponSlot);
    for (const s of equipped) {
        if (s.toLowerCase() === preferred.toLowerCase())
            return s;
    }
    for (const candidate of [SlotRules_1.SLOT_BLADE, SlotRules_1.SLOT_RIFLE, SlotRules_1.SLOT_SIDEARM]) {
        for (const s of equipped) {
            if (s.toLowerCase() === candidate.toLowerCase())
                return s;
        }
    }
    return null;
}
// ---- Equipment naming ----
/** Tier family divisions mirrored from EquipmentVisualCatalogue.familyForTier. */
function familyForTier(tier) {
    if (tier <= 6)
        return "Recon";
    if (tier <= 15)
        return "Tactical";
    if (tier <= 24)
        return "Juggernaut";
    if (tier <= 34)
        return "Flux";
    if (tier <= 49)
        return "Phase";
    if (tier <= 69)
        return "Sovereign";
    return "Apex";
}
function baseReqQty(tier) {
    if (tier === 1)
        return 5;
    if (tier === 2)
        return 15;
    if (tier === 3)
        return 40;
    if (tier === 4)
        return 120;
    if (tier === 5)
        return 500;
    if (tier <= 10)
        return 1_000 * (tier - 4) * 2;
    if (tier <= 20)
        return 50_000 * (tier - 9) * 3;
    if (tier <= 35)
        return 5_000_000 * (tier - 19) * 2;
    if (tier <= 50)
        return 500_000_000 * (tier - 34) * 2;
    if (tier <= 70)
        return 50_000_000_000 * (tier - 49) * 3;
    return Math.max(20_000_000_000_000, 5_000_000_000_000 * Math.max(1, tier - 69) * 4);
}
exports.RECIPES_BY_GROUP = (() => {
    const out = {};
    for (const group of SlotRules_1.GROUPS) {
        out[group] = [];
        for (let tier = 1; tier <= TierConfig_1.TIER_IDS.length; tier++) {
            const oreIdx = Math.max(0, Math.min(ForgingCatalog_1.ORES.length - 1, Math.floor(((tier - 1) * ForgingCatalog_1.ORES.length) / TierConfig_1.TIER_IDS.length)));
            const reqBar = (0, ForgingCatalog_1.barName)(ForgingCatalog_1.ORES[oreIdx]);
            const reqQty = Math.ceil(baseReqQty(tier) / ForgingCatalog_1.ORE_PER_BATCH);
            const statPreview = (0, SlotRules_1.isWeapon)(group) ? `+${tier * 12} ATK` : `+${tier * 8} DEF, +${tier * 4} VIT`;
            out[group].push({ name: (0, EquipmentVisualCatalogue_1.canonicalNameFor)(group, tier), tier, slot: group, reqBar, reqQty, statPreview });
        }
    }
    return out;
})();
exports.FORGE_RECIPES = Object.values(exports.RECIPES_BY_GROUP).flat();
function recipeFor(group, tier) {
    return (exports.RECIPES_BY_GROUP[(0, SlotRules_1.canonicalSlot)(group)] ?? []).find(r => r.tier === tier) ?? null;
}
// ---- Catalog additions (Kotlin ContentCatalog EXTRA_* lists) ----
function upgrade(id, name, description, baseCost, costCurrency = "GOLD") {
    return { id, name, description, rank: 0, maxRank: 10, baseCost, costMultiplier: 1.5, costCurrency };
}
exports.EXTRA_HARVEST_UPGRADES = [
    upgrade("mining_yield", "Resonant Ore Sieve", "+1 additional ore per extraction", 200),
];
exports.EXTRA_ESSENCE_UPGRADES = [
    upgrade("smite_focus", "Prism Focus", "+5% Solar Smite damage per rank", 80, "FAITH"),
    upgrade("aegis_reserve", "Barrier Lattice", "+8% Max Shield per rank", 70, "FAITH"),
];
exports.EXTRA_ACTIVE_TALENTS = [
    {
        id: "phoenix_protocol", name: "Phoenix Protocol",
        description: "Restores 65% Max HP & 40% Shield instantly (35 Mana)", type: "ACTIVE",
        rank: 1, maxRank: 10, cooldownSeconds: 60, cooldownRemaining: 0, durationSeconds: 0,
        durationRemaining: 0, isActive: false, costPoints: 1, proficiencyXp: 0,
    },
    {
        id: "void_pulse", name: "Void Pulse",
        description: "Detonates a 300% attack pulse on the target (35 Mana)", type: "ACTIVE",
        rank: 1, maxRank: 10, cooldownSeconds: 45, cooldownRemaining: 0, durationSeconds: 0,
        durationRemaining: 0, isActive: false, costPoints: 1, proficiencyXp: 0,
    },
];
exports.EXTRA_STRUGGLE_TALENTS = [
    {
        id: "struggle_shield", name: "Barrier Memory (SHIELD)",
        description: "+2 Max Shield per 200 DMG taken per rank", type: "PASSIVE_STRUGGLE",
        rank: 1, maxRank: 10, cooldownSeconds: 30, cooldownRemaining: 0, durationSeconds: 10,
        durationRemaining: 0, isActive: false, costPoints: 1, proficiencyXp: 0,
    },
];
function ach(id, title, desc, target, rewardGold, rewardDiamonds, category) {
    return { id, title, desc, progress: 0, target, isUnlocked: false, isClaimed: false, rewardGold, rewardDiamonds, category };
}
/** Kotlin ContentCatalog.EXTRA_ACHIEVEMENTS (Volume I-II mastery, dedication, automation). */
exports.EXTRA_ACHIEVEMENTS = [
    ach("ach_kills_100", "Centurion Slayer", "Defeat 100 sector hostiles", 100, 50_000, 100, "COMBAT"),
    ach("ach_kills_1000", "Abyssal Reaper", "Defeat 1,000 sector hostiles", 1000, 5_000_000, 500, "COMBAT"),
    ach("ach_kills_10000", "Apex Annihilator", "Defeat 10,000 sector hostiles", 10000, 100_000_000, 2500, "COMBAT"),
    ach("ach_floor_25", "Sector Breach", "Breach and conquer Floor 25", 25, 100_000, 150, "EXPLORATION"),
    ach("ach_floor_50", "Deep Expanse", "Breach and conquer Floor 50", 50, 10_000_000, 1000, "EXPLORATION"),
    ach("ach_floor_100", "Singularity Horizon", "Conquer the terminal Floor 100", 100, 1_000_000_000, 10000, "EXPLORATION"),
    ach("ach_tamer_10", "Alpha Wrangler", "Tame 10 companion beasts", 10, 500_000, 250, "GENESIS"),
    ach("ach_tamer_25", "Colossus Menagerie", "Tame 25 companion beasts", 25, 25_000_000, 1500, "GENESIS"),
    ach("ach_necro_100", "Undead Legion", "Assemble an undead army of 100 minions", 100, 2_000_000, 500, "NECROMANCY"),
    ach("ach_necro_500", "Apocalyptic Host", "Reach the maximum army cap of 500 minions", 500, 50_000_000, 5000, "NECROMANCY"),
    ach("ach_miner_500", "Excavation Foreman", "Extract 500 raw ores from veins", 500, 250_000, 200, "MINING"),
    ach("ach_miner_5000", "Core Stripper", "Extract 5,000 raw ores from veins", 5000, 10_000_000, 2000, "MINING"),
    ach("ach_herbs_50", "Master Herbalist", "Harvest 50 cellular medicinal herbs", 50, 100_000, 100, "HARVEST"),
    ach("ach_forge_5", "Apprentice Blacksmith", "Fabricate 5 cybernetic gear pieces", 5, 25_000, 50, "FORGING"),
    ach("ach_forge_50", "Cybernetic Fabricator", "Fabricate 50 cybernetic gear pieces", 50, 1_000_000, 500, "FORGING"),
    ach("ach_forge_200", "Omega Artificer", "Fabricate 200 cybernetic gear pieces", 200, 50_000_000, 3000, "FORGING"),
    ach("ach_promo_2", "Ascended Vanguard", "Attain Promotion Rank 2", 2, 500_000, 300, "ASCENSION"),
    ach("ach_promo_5", "Sovereign Commander", "Attain Promotion Rank 5", 5, 20_000_000, 2000, "ASCENSION"),
    ach("ach_promo_10", "Immortal Apex", "Attain Promotion Rank 10", 10, 500_000_000, 10000, "ASCENSION"),
    ach("ach_gold_10m", "Multi-Millionaire", "Accumulate 10,000,000 Credits", 10, 1_000_000, 500, "ECONOMY"),
    ach("ach_gold_1t", "Credit Overlord", "Accumulate 1,000,000,000,000 Credits (1T)", 1000, 100_000_000_000, 25000, "ECONOMY"),
    ach("ach_kills_500", "Battle-Hardened", "Defeat 500 sector hostiles", 500, 500_000, 250, "COMBAT"),
    ach("ach_kills_50000", "Endless Tide", "Defeat 50,000 sector hostiles", 50000, 1_000_000_000, 15000, "COMBAT"),
    ach("ach_kills_100000", "Legend of the Rim", "Defeat 100,000 sector hostiles", 100000, 10_000_000_000, 40000, "COMBAT"),
    ach("ach_floor_5", "First Descent", "Reach Floor 5", 5, 10_000, 25, "EXPLORATION"),
    ach("ach_floor_75", "The Long Dark", "Reach Floor 75", 75, 75_000_000, 4000, "EXPLORATION"),
    ach("ach_slayer_lvl_10", "Guild Initiate", "Reach Slayer Level 10", 10, 200_000, 100, "SLAYER"),
    ach("ach_slayer_lvl_50", "Guild Master", "Reach Slayer Level 50", 50, 25_000_000, 1500, "SLAYER"),
    ach("ach_slayer_lvl_100", "Grandmaster of Contracts", "Reach Slayer Level 100", 100, 500_000_000, 10000, "SLAYER"),
    ach("ach_missions_10", "Contract Runner", "Complete 10 Slayer contracts", 10, 300_000, 150, "SLAYER"),
    ach("ach_missions_100", "Guild Regular", "Complete 100 Slayer contracts", 100, 10_000_000, 1000, "SLAYER"),
    ach("ach_missions_1000", "Bounty Legend", "Complete 1,000 Slayer contracts", 1000, 250_000_000, 7500, "SLAYER"),
    ach("ach_rerolls_25", "Tactical Shuffle", "Reroll contracts 25 times", 25, 150_000, 75, "AUTOMATION"),
    ach("ach_rerolls_250", "Board Engineer", "Reroll contracts 250 times", 250, 5_000_000, 600, "AUTOMATION"),
    ach("ach_diamonds_spent_100", "Diamond Investor", "Spend 100 diamonds on contract buy-outs", 100, 400_000, 100, "AUTOMATION"),
    ach("ach_diamonds_spent_5000", "Guild Financier", "Spend 5,000 diamonds on contract buy-outs", 5000, 20_000_000, 2000, "AUTOMATION"),
    ach("ach_tamer_50", "Legendary Menagerie", "Tame 50 companion beasts", 50, 150_000_000, 5000, "GENESIS"),
    ach("ach_necro_250", "Bone Sovereign", "Command 250 minions at once", 250, 15_000_000, 2500, "NECROMANCY"),
    ach("ach_miner_25000", "Sector Excavator", "Extract 25,000 raw ores", 25000, 100_000_000, 6000, "MINING"),
    ach("ach_herbs_500", "Apothecary Adept", "Harvest 500 herbs", 500, 2_000_000, 400, "HARVEST"),
    ach("ach_herbs_5000", "Botanical Overlord", "Harvest 5,000 herbs", 5000, 60_000_000, 4000, "HARVEST"),
    ach("ach_forge_1000", "Foundry Sovereign", "Forge 1,000 equipment pieces", 1000, 200_000_000, 8000, "FORGING"),
    ach("ach_brew_25", "Novice Alchemist", "Brew 25 potions", 25, 100_000, 100, "ALCHEMY"),
    ach("ach_brew_250", "Master Apothecary", "Brew 250 potions", 250, 8_000_000, 900, "ALCHEMY"),
    ach("ach_gold_100m", "War Chest", "Accumulate 100,000,000 Credits", 100, 5_000_000, 1000, "ECONOMY"),
    ach("ach_gold_1b", "Billionaire Protocol", "Accumulate 1,000,000,000 Credits", 1000, 50_000_000, 3000, "ECONOMY"),
    ach("ach_diamonds_100k", "Diamond Reserve", "Hold 100,000 diamonds", 100, 3_000_000, 1000, "ECONOMY"),
    ach("ach_diamonds_1m", "Crystal Monarch", "Hold 1,000,000 diamonds", 1000, 80_000_000, 10000, "ECONOMY"),
    ach("ach_promo_15", "Warlord Ascendant", "Attain Promotion Rank 15", 15, 2_000_000_000, 20000, "ASCENSION"),
    ach("ach_promo_20", "Terminal Authority", "Attain Promotion Rank 20", 20, 10_000_000_000, 50000, "ASCENSION"),
    ach("ach_training_1000", "Dojo Devotee", "Purchase 1,000 total training levels", 1000, 5_000_000, 500, "TRAINING"),
    ach("ach_training_100000", "Apex Prodigy", "Purchase 100,000 total training levels", 100000, 300_000_000, 9000, "TRAINING"),
    ach("ach_play_1h", "First Shift", "Play for 1 hour", 3600, 200_000, 100, "DEDICATION"),
    ach("ach_play_10h", "Long Deployment", "Play for 10 hours", 36000, 1_000_000, 1000, "DEDICATION"),
    ach("ach_play_100h", "True IDLE Veteran", "Play for 100 hours", 360000, 25_000_000_000, 30000, "DEDICATION"),
];
/** Union additions into an existing list by id, without touching entries the player already owns. */
function mergeById(existing, additions, key) {
    if (additions.length === 0)
        return existing;
    const known = new Set(existing.map(key));
    const missing = additions.filter(a => !known.has(key(a)));
    return missing.length === 0 ? existing : [...existing, ...missing.map(a => ({ ...a }))];
}
