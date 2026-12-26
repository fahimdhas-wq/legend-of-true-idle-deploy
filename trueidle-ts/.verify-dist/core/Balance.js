"use strict";
// core/Balance.ts — game balance constants + monster generation
Object.defineProperty(exports, "__esModule", { value: true });
exports.slayerXpReq = exports.playerXpReq = exports.classXpReq = exports.killsRequiredFor = exports.creditMultiplier = exports.REWARD_DIVISOR = exports.TIER_NAMES = exports.FLOOR_GUARDIAN_NAMES = exports.SECTOR_GUARDIAN_NAMES = exports.BOSS_NAMES = exports.MOB_NAMES = exports.MINION_TYPES = exports.MINION_SOAK = exports.MAX_FLOOR = exports.TARGET_SECONDS_TO_SURVIVE = exports.TARGET_SECONDS_TO_KILL = exports.FLOOR_DIFFICULTY_CAP_MAX = exports.FLOOR_DIFFICULTY_CAP_PER_FLOOR = exports.FLOOR_DIFFICULTY_CAP_BASE = exports.AEGIS_DAMAGE_REDUCTION = exports.AEGIS_DRAIN_PER_SEC = exports.RETREAT_FAILURE_THRESHOLD = exports.RESPAWN_GAP_SECONDS = exports.MINION_CAP = exports.BEAST_CAP = exports.LOG_CAP = exports.LATE_FLOOR_ARMOR_MULTIPLIER = exports.LATE_FLOOR_DAMAGE_MULTIPLIER = exports.MONSTER_SPIKE_AFTER_FLOOR = exports.MONSTER_TOUGHNESS = exports.AUTO_POTION_COOLDOWN_SECONDS = exports.RECOVERY_SECONDS = exports.OFFLINE_MIN_AWAY_MS = exports.OFFLINE_EFFICIENCY = exports.OFFLINE_CAP_MS = void 0;
exports.expectedPowerFor = expectedPowerFor;
exports.difficultyMultiplierFor = difficultyMultiplierFor;
exports.generateMonsterForStage = generateMonsterForStage;
exports.baseMonster = baseMonster;
exports.difficultyCapFor = difficultyCapFor;
exports.upgradeCost = upgradeCost;
exports.talentManaCost = talentManaCost;
exports.faithDrainMultiplier = faithDrainMultiplier;
exports.skillXpReq = skillXpReq;
exports.farmingClassXpReq = farmingClassXpReq;
exports.farmingSkillXpReq = farmingSkillXpReq;
exports.miningClassXpReq = miningClassXpReq;
exports.miningSkillXpReq = miningSkillXpReq;
exports.talentProficiencyReq = talentProficiencyReq;
exports.smiteUpgradeCost = smiteUpgradeCost;
exports.minionTypeFor = minionTypeFor;
exports.minionDps = minionDps;
exports.minionCost = minionCost;
exports.stageCreditMultiplier = stageCreditMultiplier;
exports.tierName = tierName;
exports.requiredFloorFor = requiredFloorFor;
exports.requiredGearScoreFor = requiredGearScoreFor;
const StageHierarchy_1 = require("./StageHierarchy");
const XpCurves_1 = require("./XpCurves");
Object.defineProperty(exports, "classXpReq", { enumerable: true, get: function () { return XpCurves_1.classXpReq; } });
Object.defineProperty(exports, "playerXpReq", { enumerable: true, get: function () { return XpCurves_1.playerXpReq; } });
Object.defineProperty(exports, "slayerXpReq", { enumerable: true, get: function () { return XpCurves_1.slayerXpReq; } });
const StageRules_1 = require("./StageRules");
exports.OFFLINE_CAP_MS = 8 * 3600_000;
exports.OFFLINE_EFFICIENCY = 0.65;
exports.OFFLINE_MIN_AWAY_MS = 5000;
exports.RECOVERY_SECONDS = 3.0;
exports.AUTO_POTION_COOLDOWN_SECONDS = 1.0;
exports.MONSTER_TOUGHNESS = 1.5;
exports.MONSTER_SPIKE_AFTER_FLOOR = 5;
exports.LATE_FLOOR_DAMAGE_MULTIPLIER = 1.40;
exports.LATE_FLOOR_ARMOR_MULTIPLIER = 1.20;
exports.LOG_CAP = 40;
exports.BEAST_CAP = 100;
exports.MINION_CAP = 500;
exports.RESPAWN_GAP_SECONDS = 0.5;
exports.RETREAT_FAILURE_THRESHOLD = 3;
exports.AEGIS_DRAIN_PER_SEC = 0.5;
exports.AEGIS_DAMAGE_REDUCTION = 0.2;
exports.FLOOR_DIFFICULTY_CAP_BASE = 1.0;
exports.FLOOR_DIFFICULTY_CAP_PER_FLOOR = 0.04;
exports.FLOOR_DIFFICULTY_CAP_MAX = 2.5;
exports.TARGET_SECONDS_TO_KILL = 6.0;
exports.TARGET_SECONDS_TO_SURVIVE = 30.0;
exports.MAX_FLOOR = StageHierarchy_1.ENCOUNTERS_MAX / StageHierarchy_1.ENCOUNTERS_PER_FLOOR;
exports.MINION_SOAK = 15.0;
exports.MINION_TYPES = [
    "Skeleton", "Bone Mage", "Dread Knight", "Bone Lich",
    "Bone Wyrm", "Soul Reaper", "Void Herald",
];
exports.MOB_NAMES = [
    "Cave Rat", "Goblin Scout", "Crypt Spider", "Skeletal Raider",
    "Bandit Marauder", "Dungeon Ogre", "Shadow Wraith", "Infernal Hound",
    "Stone Golem", "Dark Sorcerer", "Abyssal Drake", "Void Fiend"
];
exports.BOSS_NAMES = [
    "Broodmother Spider", "Goblin King Gorm", "Bone Dragon Malgok",
    "Overlord of Embers", "Arch-Lich Valok", "Hydra of the Deeps",
    "Void Reaver Titan", "Grand Patriarch Xur",
    "Chronos Singularity", "Omega Prime Sovereign"
];
exports.SECTOR_GUARDIAN_NAMES = [
    "Ossuary Warden", "Tidebound Sentinel", "Forge Custodian", "Rimekeeper",
    "Rootbound Colossus", "Circuit Prelate", "Glass Arbiter", "Null Warden",
    "Starforged Keeper", "Threshold Guardian"
];
exports.FLOOR_GUARDIAN_NAMES = [
    "Drift Sovereign", "Ember Tyrant", "Winter Monarch", "Verdant Usurper",
    "Ruin Marshal", "Abyssal Sovereign", "Machine Regent", "Void Emperor",
    "Celestial Imperator", "Horizon Absolute"
];
exports.TIER_NAMES = [
    "Novice Vanguard", "Ironbound Warden", "Crypt Cleaver", "Aether Sentinel",
    "Dawnbreaker", "Void Sovereign", "Abyssal Juggernaut", "Eclipse Titan",
    "Solar Warlord", "Apex Immortal", "Storm Herald", "Rift Strider",
    "Obsidian Marshal", "Crimson Arbiter", "Nova Ascendant", "Eternal Sentinel",
    "Starforged Champion", "Dread Colossus", "Celestial Overlord", "Singularity Prime"
];
exports.REWARD_DIVISOR = StageHierarchy_1.ENCOUNTERS_PER_FLOOR / 100.0;
function expectedPowerFor(stageIndex) {
    const base = baseMonster(stageIndex, "ENCOUNTER");
    const expectedDps = (base.maxHp + base.maxShield) / 6.0;
    const expectedEhp = base.damage * 30.0;
    return Math.max(1.0, expectedDps * expectedEhp);
}
function difficultyMultiplierFor(stageIndex, playerPower) {
    if (!isFinite(playerPower) || playerPower <= 0)
        return 1.0;
    const ratio = playerPower / expectedPowerFor(stageIndex);
    if (ratio <= 1.0)
        return 1.0;
    return Math.min(difficultyCapFor((0, StageHierarchy_1.depthOf)(stageIndex)), Math.pow(ratio, 0.5));
}
/** Kotlin Balance.generateMonsterForStage: baseline curve, then adaptive hp/shield/damage only. */
function generateMonsterForStage(stageIndex, playerPower = 0) {
    const base = baseMonster(stageIndex);
    const scale = difficultyMultiplierFor(stageIndex, playerPower);
    if (scale <= 1.0)
        return base;
    const hp = base.maxHp * scale;
    const shield = base.maxShield * scale;
    return {
        ...base,
        hp,
        maxHp: hp,
        shield,
        maxShield: shield,
        damage: base.damage * scale,
    };
}
/** Kotlin Balance.baseMonster: authored curve with no adaptive scaling. */
function baseMonster(stageIndex, _tier) {
    const safeStage = Math.max(1, Math.min(StageHierarchy_1.ENCOUNTERS_MAX, stageIndex));
    const tier = (0, StageHierarchy_1.tierOf)(safeStage);
    const pos = (0, StageHierarchy_1.positionOf)(safeStage);
    const posFloor = pos.floor;
    const posSector = pos.sector;
    const posZone = pos.zone;
    const depthVal = (0, StageHierarchy_1.depthOf)(safeStage);
    let name;
    switch (tier) {
        case "ENCOUNTER":
            name = exports.MOB_NAMES[(safeStage - 1) % exports.MOB_NAMES.length];
            break;
        case "ZONE_BOSS":
            name = exports.BOSS_NAMES[(posFloor + posZone - 1) % exports.BOSS_NAMES.length];
            break;
        case "SECTOR_GUARDIAN":
            name = exports.SECTOR_GUARDIAN_NAMES[(posFloor + posSector - 1) % exports.SECTOR_GUARDIAN_NAMES.length];
            break;
        case "FLOOR_GUARDIAN":
            name = exports.FLOOR_GUARDIAN_NAMES[(posFloor - 1) % exports.FLOOR_GUARDIAN_NAMES.length];
            break;
        default: name = exports.MOB_NAMES[0];
    }
    const scale = Math.pow(1.15, depthVal - 1);
    const baseHp = 55.0 * scale + depthVal * 20.0;
    const hpMultiplier = tier === "ENCOUNTER" ? 1.0
        : tier === "ZONE_BOSS" ? 4.0
            : tier === "SECTOR_GUARDIAN" ? 6.0
                : tier === "FLOOR_GUARDIAN" ? 8.0 : 1.0;
    const finalHp = baseHp * hpMultiplier * exports.MONSTER_TOUGHNESS;
    const baseDmg = 7.0 * Math.pow(1.11, depthVal - 1) + depthVal * 2.8;
    const spiked = depthVal > exports.MONSTER_SPIKE_AFTER_FLOOR;
    const damageMultiplier = spiked ? exports.LATE_FLOOR_DAMAGE_MULTIPLIER : 1.0;
    const armorMultiplier = spiked ? exports.LATE_FLOOR_ARMOR_MULTIPLIER : 1.0;
    const tierDamage = tier === "ENCOUNTER" ? 1.0
        : tier === "ZONE_BOSS" ? 2.5
            : tier === "SECTOR_GUARDIAN" ? 2.8
                : tier === "FLOOR_GUARDIAN" ? 3.0 : 1.0;
    const finalDmg = baseDmg * tierDamage * exports.MONSTER_TOUGHNESS * damageMultiplier;
    const isBoss = tier !== "ENCOUNTER";
    const shield = isBoss ? finalHp * 0.35 : (depthVal > 3 ? finalHp * 0.18 : 0);
    const stageCreditMult = (0, StageRules_1.creditMultiplier)(depthVal);
    const goldMultiplier = tier === "ENCOUNTER" ? 1.0
        : tier === "ZONE_BOSS" ? 5.0
            : tier === "SECTOR_GUARDIAN" ? 8.0
                : tier === "FLOOR_GUARDIAN" ? 12.0 : 1.0;
    const baseGold = 8.0 * depthVal * stageCreditMult * goldMultiplier / exports.REWARD_DIVISOR;
    const baseXp = 15.0 * depthVal * (isBoss ? 4.0 : 1.0) / exports.REWARD_DIVISOR;
    const armor = Math.max(1.5, depthVal * 2.2) * armorMultiplier;
    return {
        name,
        lvl: Math.max(1, Math.ceil(depthVal)),
        hp: finalHp,
        maxHp: finalHp,
        shield,
        maxShield: shield,
        damage: finalDmg,
        armor,
        tag: isBoss ? "BOSS" : "Normal",
        isBoss,
        goldReward: Math.max(1, Math.min(50000000000, Math.round(baseGold))),
        xpReward: Math.max(1, Math.round(baseXp)),
        killsRequired: (0, StageRules_1.killsRequiredFor)(safeStage),
    };
}
// Staging rules live in StageRules; re-export so existing callers keep one truth.
var StageRules_2 = require("./StageRules");
Object.defineProperty(exports, "creditMultiplier", { enumerable: true, get: function () { return StageRules_2.creditMultiplier; } });
Object.defineProperty(exports, "killsRequiredFor", { enumerable: true, get: function () { return StageRules_2.killsRequiredFor; } });
function difficultyCapFor(d) {
    const maxDepth = (0, StageHierarchy_1.depthOf)(StageHierarchy_1.ENCOUNTERS_MAX);
    const safeDepth = Math.max(1, Math.min(maxDepth, d));
    return Math.min(2.5, 1.0 + 0.04 * (safeDepth - 1));
}
function upgradeCost(baseCost, rank, multiplier = 1.5) {
    return Math.floor(baseCost * Math.pow(multiplier, rank));
}
function talentManaCost(talentId) {
    const costs = {
        berserk: 20, nanite_heal: 15, support_overclock: 30,
        mana_rampage: 25, aegis_bastion: 20, arcane_enchant: 25,
        phoenix_protocol: 35, void_pulse: 35,
    };
    return costs[talentId] ?? 0;
}
// ---- Kotlin Balance parity helpers ----
function faithDrainMultiplier(rank) {
    return Math.max(0.2, 1.0 - 0.15 * rank);
}
function skillXpReq(lvl) { return (0, XpCurves_1.classXpReq)(lvl); }
function farmingClassXpReq(lvl) { return (0, XpCurves_1.farmingClassXp)(lvl); }
function farmingSkillXpReq(lvl) { return (0, XpCurves_1.farmingSkillXp)(lvl); }
function miningClassXpReq(lvl) { return (0, XpCurves_1.miningClassXp)(lvl); }
function miningSkillXpReq(lvl) { return (0, XpCurves_1.miningSkillXp)(lvl); }
function talentProficiencyReq(rank) { return (0, XpCurves_1.talentProficiency)(rank); }
function smiteUpgradeCost(smiteLevel) {
    return Math.floor(25.0 * Math.pow(1.5, Math.max(0, smiteLevel)));
}
function minionTypeFor(type) {
    const lower = type.toLowerCase();
    return exports.MINION_TYPES.find(t => t.toLowerCase() === lower) ?? "Skeleton";
}
function minionDps(type) {
    switch (minionTypeFor(type)) {
        case "Bone Mage": return 8.0;
        case "Dread Knight": return 16.0;
        case "Bone Lich": return 35.0;
        case "Bone Wyrm": return 55.0;
        case "Soul Reaper": return 85.0;
        case "Void Herald": return 130.0;
        default: return 4.0;
    }
}
function minionCost(type) {
    switch (minionTypeFor(type)) {
        case "Bone Mage": return 25;
        case "Dread Knight": return 50;
        case "Bone Lich": return 100;
        case "Bone Wyrm": return 150;
        case "Soul Reaper": return 220;
        case "Void Herald": return 320;
        default: return 10;
    }
}
function stageCreditMultiplier(stageIndex) {
    return (0, StageRules_1.creditMultiplier)((0, StageHierarchy_1.depthOf)(stageIndex));
}
function tierName(tier) {
    return exports.TIER_NAMES[tier - 1] ?? `Apex Rank ${tier}`;
}
function requiredFloorFor(tier) {
    return Math.max(1, Math.min(exports.MAX_FLOOR, 5 + 6 * (tier - 1)));
}
function requiredGearScoreFor(tier) {
    return (tier - 1) * 400;
}
