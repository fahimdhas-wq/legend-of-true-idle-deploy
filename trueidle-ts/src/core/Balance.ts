// core/Balance.ts — game balance constants + monster generation

import { Monster, Tier } from "../model/GameState";
import {
  floorOf,
  ENCOUNTERS_PER_FLOOR,
  ENCOUNTERS_MAX,
  sectorOf,
  zoneOf,
  encounterOf,
  tierOf,
  depthOf,
  positionOf,
} from "./StageHierarchy";
import {
  classXpReq, playerXpReq, slayerXpReq,
  farmingClassXp, farmingSkillXp, miningClassXp, miningSkillXp, talentProficiency,
} from "./XpCurves";
import { creditMultiplier, killsRequiredFor } from "./StageRules";

export const OFFLINE_CAP_MS = 8 * 3600_000;
export const OFFLINE_EFFICIENCY = 0.65;
export const OFFLINE_MIN_AWAY_MS = 5000;
export const RECOVERY_SECONDS = 3.0;
export const AUTO_POTION_COOLDOWN_SECONDS = 1.0;
export const MONSTER_TOUGHNESS = 1.5;
export const MONSTER_SPIKE_AFTER_FLOOR = 5;
export const LATE_FLOOR_DAMAGE_MULTIPLIER = 1.40;
export const LATE_FLOOR_ARMOR_MULTIPLIER = 1.20;
export const LOG_CAP = 40;
export const BEAST_CAP = 100;
export const MINION_CAP = 500;
export const RESPAWN_GAP_SECONDS = 0.5;
export const RETREAT_FAILURE_THRESHOLD = 3;
export const AEGIS_DRAIN_PER_SEC = 0.5;
export const AEGIS_DAMAGE_REDUCTION = 0.2;
export const FLOOR_DIFFICULTY_CAP_BASE = 1.0;
export const FLOOR_DIFFICULTY_CAP_PER_FLOOR = 0.04;
export const FLOOR_DIFFICULTY_CAP_MAX = 2.5;
export const TARGET_SECONDS_TO_KILL = 6.0;
export const TARGET_SECONDS_TO_SURVIVE = 30.0;
export const MAX_FLOOR = ENCOUNTERS_MAX / ENCOUNTERS_PER_FLOOR;
export const MINION_SOAK = 15.0;
export const MINION_TYPES = [
  "Skeleton", "Bone Mage", "Dread Knight", "Bone Lich",
  "Bone Wyrm", "Soul Reaper", "Void Herald",
];

export const MOB_NAMES = [
  "Cave Rat", "Goblin Scout", "Crypt Spider", "Skeletal Raider",
  "Bandit Marauder", "Dungeon Ogre", "Shadow Wraith", "Infernal Hound",
  "Stone Golem", "Dark Sorcerer", "Abyssal Drake", "Void Fiend"
];

export const BOSS_NAMES = [
  "Broodmother Spider", "Goblin King Gorm", "Bone Dragon Malgok",
  "Overlord of Embers", "Arch-Lich Valok", "Hydra of the Deeps",
  "Void Reaver Titan", "Grand Patriarch Xur",
  "Chronos Singularity", "Omega Prime Sovereign"
];

export const SECTOR_GUARDIAN_NAMES = [
  "Ossuary Warden", "Tidebound Sentinel", "Forge Custodian", "Rimekeeper",
  "Rootbound Colossus", "Circuit Prelate", "Glass Arbiter", "Null Warden",
  "Starforged Keeper", "Threshold Guardian"
];

export const FLOOR_GUARDIAN_NAMES = [
  "Drift Sovereign", "Ember Tyrant", "Winter Monarch", "Verdant Usurper",
  "Ruin Marshal", "Abyssal Sovereign", "Machine Regent", "Void Emperor",
  "Celestial Imperator", "Horizon Absolute"
];

export const TIER_NAMES = [
  "Novice Vanguard", "Ironbound Warden", "Crypt Cleaver", "Aether Sentinel",
  "Dawnbreaker", "Void Sovereign", "Abyssal Juggernaut", "Eclipse Titan",
  "Solar Warlord", "Apex Immortal", "Storm Herald", "Rift Strider",
  "Obsidian Marshal", "Crimson Arbiter", "Nova Ascendant", "Eternal Sentinel",
  "Starforged Champion", "Dread Colossus", "Celestial Overlord", "Singularity Prime"
];

export const REWARD_DIVISOR = ENCOUNTERS_PER_FLOOR / 100.0;

export function expectedPowerFor(stageIndex: number): number {
  const base = baseMonster(stageIndex, "ENCOUNTER");
  const expectedDps = (base.maxHp + base.maxShield) / 6.0;
  const expectedEhp = base.damage * 30.0;
  return Math.max(1.0, expectedDps * expectedEhp);
}

export function difficultyMultiplierFor(stageIndex: number, playerPower: number): number {
  if (!isFinite(playerPower) || playerPower <= 0) return 1.0;
  const ratio = playerPower / expectedPowerFor(stageIndex);
  if (ratio <= 1.0) return 1.0;
  return Math.min(difficultyCapFor(depthOf(stageIndex)), Math.pow(ratio, 0.5));
}

/** Kotlin Balance.generateMonsterForStage: baseline curve, then adaptive hp/shield/damage only. */
export function generateMonsterForStage(stageIndex: number, playerPower: number = 0): Monster {
  const base = baseMonster(stageIndex);
  const scale = difficultyMultiplierFor(stageIndex, playerPower);
  if (scale <= 1.0) return base;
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
export function baseMonster(stageIndex: number, _tier?: string): Monster {
  const safeStage = Math.max(1, Math.min(ENCOUNTERS_MAX, stageIndex));
  const tier = tierOf(safeStage);
  const pos = positionOf(safeStage);
  const posFloor = pos.floor;
  const posSector = pos.sector;
  const posZone = pos.zone;
  const depthVal = depthOf(safeStage);

  let name: string;
  switch (tier) {
    case "ENCOUNTER": name = MOB_NAMES[(safeStage - 1) % MOB_NAMES.length]; break;
    case "ZONE_BOSS": name = BOSS_NAMES[(posFloor + posZone - 1) % BOSS_NAMES.length]; break;
    case "SECTOR_GUARDIAN": name = SECTOR_GUARDIAN_NAMES[(posFloor + posSector - 1) % SECTOR_GUARDIAN_NAMES.length]; break;
    case "FLOOR_GUARDIAN": name = FLOOR_GUARDIAN_NAMES[(posFloor - 1) % FLOOR_GUARDIAN_NAMES.length]; break;
    default: name = MOB_NAMES[0];
  }

  const scale = Math.pow(1.15, depthVal - 1);
  const baseHp = 55.0 * scale + depthVal * 20.0;

  const hpMultiplier = tier === "ENCOUNTER" ? 1.0
    : tier === "ZONE_BOSS" ? 4.0
    : tier === "SECTOR_GUARDIAN" ? 6.0
    : tier === "FLOOR_GUARDIAN" ? 8.0 : 1.0;

  const finalHp = baseHp * hpMultiplier * MONSTER_TOUGHNESS;

  const baseDmg = 7.0 * Math.pow(1.11, depthVal - 1) + depthVal * 2.8;
  const spiked = depthVal > MONSTER_SPIKE_AFTER_FLOOR;
  const damageMultiplier = spiked ? LATE_FLOOR_DAMAGE_MULTIPLIER : 1.0;
  const armorMultiplier = spiked ? LATE_FLOOR_ARMOR_MULTIPLIER : 1.0;

  const tierDamage = tier === "ENCOUNTER" ? 1.0
    : tier === "ZONE_BOSS" ? 2.5
    : tier === "SECTOR_GUARDIAN" ? 2.8
    : tier === "FLOOR_GUARDIAN" ? 3.0 : 1.0;

  const finalDmg = baseDmg * tierDamage * MONSTER_TOUGHNESS * damageMultiplier;

  const isBoss = tier !== "ENCOUNTER";
  const shield = isBoss ? finalHp * 0.35 : (depthVal > 3 ? finalHp * 0.18 : 0);

  const stageCreditMult = creditMultiplier(depthVal);

  const goldMultiplier = tier === "ENCOUNTER" ? 1.0
    : tier === "ZONE_BOSS" ? 5.0
    : tier === "SECTOR_GUARDIAN" ? 8.0
    : tier === "FLOOR_GUARDIAN" ? 12.0 : 1.0;

  const baseGold = 8.0 * depthVal * stageCreditMult * goldMultiplier / REWARD_DIVISOR;
  const baseXp = 15.0 * depthVal * (isBoss ? 4.0 : 1.0) / REWARD_DIVISOR;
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
    killsRequired: killsRequiredFor(safeStage),
  };
}

// Staging rules live in StageRules; re-export so existing callers keep one truth.
export { creditMultiplier, killsRequiredFor } from "./StageRules";

export function difficultyCapFor(d: number): number {
  const maxDepth = depthOf(ENCOUNTERS_MAX);
  const safeDepth = Math.max(1, Math.min(maxDepth, d));
  return Math.min(2.5, 1.0 + 0.04 * (safeDepth - 1));
}

export function upgradeCost(baseCost: number, rank: number, multiplier: number = 1.5): number {
  return Math.floor(baseCost * Math.pow(multiplier, rank));
}

export function talentManaCost(talentId: string): number {
  const costs: Record<string, number> = {
    berserk: 20, nanite_heal: 15, support_overclock: 30,
    mana_rampage: 25, aegis_bastion: 20, arcane_enchant: 25,
    phoenix_protocol: 35, void_pulse: 35,
  };
  return costs[talentId] ?? 0;
}

// ---- Kotlin Balance parity helpers ----
export function faithDrainMultiplier(rank: number): number {
  return Math.max(0.2, 1.0 - 0.15 * rank);
}

export function skillXpReq(lvl: number): number { return classXpReq(lvl); }
export function farmingClassXpReq(lvl: number): number { return farmingClassXp(lvl); }
export function farmingSkillXpReq(lvl: number): number { return farmingSkillXp(lvl); }
export function miningClassXpReq(lvl: number): number { return miningClassXp(lvl); }
export function miningSkillXpReq(lvl: number): number { return miningSkillXp(lvl); }
export function talentProficiencyReq(rank: number): number { return talentProficiency(rank); }

export function smiteUpgradeCost(smiteLevel: number): number {
  return Math.floor(25.0 * Math.pow(1.5, Math.max(0, smiteLevel)));
}

export function minionTypeFor(type: string): string {
  const lower = type.toLowerCase();
  return MINION_TYPES.find(t => t.toLowerCase() === lower) ?? "Skeleton";
}

export function minionDps(type: string): number {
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

export function minionCost(type: string): number {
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

export function stageCreditMultiplier(stageIndex: number): number {
  return creditMultiplier(depthOf(stageIndex));
}

export function tierName(tier: number): string {
  return TIER_NAMES[tier - 1] ?? `Apex Rank ${tier}`;
}

export function requiredFloorFor(tier: number): number {
  return Math.max(1, Math.min(MAX_FLOOR, 5 + 6 * (tier - 1)));
}

export function requiredGearScoreFor(tier: number): number {
  return (tier - 1) * 400;
}

export { classXpReq, playerXpReq, slayerXpReq };

