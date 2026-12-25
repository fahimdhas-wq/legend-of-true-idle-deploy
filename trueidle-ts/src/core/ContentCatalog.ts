// ContentCatalog.ts — equipment groups, forge recipes and catalog additions
// (mirror of Kotlin core/ContentCatalog.kt + core/Equipment.kt).

import { Achievement, DisciplineUpgrade, InventoryItem, Talent, TrainingNode } from "../model/GameState";
import { ORE_PER_BATCH, ORES, barName } from "./ForgingCatalog";
import { TIER_IDS } from "./TierConfig";
import * as TrainingCaps from "./TrainingCaps";

/** Kotlin ContentCatalog.normalizeNode: clamp rank/level, cap maxLevel, set next price. */
export function normalizeNode(node: TrainingNode): TrainingNode {
  const cap = TrainingCaps.maxLevel(node.id);
  const perRank = TrainingCaps.levelsPerRank(node.id);
  let rank = 0;
  let level = 0;
  if (perRank > 0) {
    const storedTotal = Math.max(0, Math.min(TrainingCaps.MAX_RANK, node.rank)) * perRank + Math.max(0, node.level);
    const total = Math.max(0, Math.min(TrainingCaps.maxTotalLevel(node.id), storedTotal));
    rank = Math.min(TrainingCaps.MAX_RANK, Math.trunc(total / perRank));
    level = Math.max(0, Math.min(cap, total - rank * perRank));
  } else {
    level = Math.max(0, Math.min(cap, node.level));
  }
  const normalized = node.maxLevel === cap && node.rank === rank && node.level === level
    ? node : { ...node, maxLevel: cap, rank, level };
  const expectedPrice = TrainingCaps.nextPrice(normalized.id, TrainingCaps.totalLevel(normalized.id, normalized.rank, normalized.level));
  return normalized.costGold === expectedPrice ? normalized : { ...normalized, costGold: expectedPrice };
}

export const EXTRA_PLOTS = [] as const;
export const EXTRA_VEINS = [] as const;
export const EXTRA_TRAINING_NODES = [] as const;

// ---- Equipment groups (Kotlin Equipment.kt) ----

export const SLOT_RIFLE = "Rifle";
export const SLOT_SIDEARM = "Sidearm";
export const SLOT_BLADE = "Blade";
export const SLOT_VISOR = "Visor";
export const SLOT_VEST = "Vest";
export const SLOT_GRIPS = "Grips";
export const SLOT_PANTS = "Pants";
export const SLOT_BOOTS = "Boots";
export const SLOT_DUSTER = "Duster";
export const SLOT_RIG = "Rig";
export const SLOT_NODE_I = "Node I";
export const SLOT_NODE_II = "Node II";
export const SLOT_NODE_III = "Node III";

export const WEAPON_SLOTS: readonly string[] = [SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE];
export const ARMOR_SLOTS: readonly string[] = [
  SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS, SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG,
];
export const NODE_SLOTS: readonly string[] = [SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III];

export const GROUPS: readonly string[] = [
  SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III,
  SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE,
  SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS, SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG,
];

export const SLOTS: readonly string[] = [...WEAPON_SLOTS, ...ARMOR_SLOTS, ...NODE_SLOTS];

export const LEGACY_NAMES: Record<string, string> = {
  "Iron Greatsword": SLOT_BLADE,
  "Steel Plate": SLOT_VEST,
  "Rusty Blade": SLOT_BLADE,
  "Tattered Leather": SLOT_DUSTER,
  "Ember Band": SLOT_NODE_I,
  "Warden Sigil": SLOT_NODE_II,
};

export function canonicalSlot(slot: string, name: string = ""): string {
  if (name in LEGACY_NAMES) return LEGACY_NAMES[name];
  if (slot === "Weapon") return SLOT_RIFLE;
  if (slot === "Armor") return SLOT_VEST;
  if (slot === "Ring") return SLOT_NODE_I;
  if (slot === "Amulet") return SLOT_NODE_II;
  return slot;
}

export function isWeapon(slot: string): boolean {
  return WEAPON_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase()) || slot.toLowerCase() === "weapon";
}

export function isArmorOrNode(slot: string): boolean {
  return ARMOR_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase())
    || NODE_SLOTS.some(s => s.toLowerCase() === slot.toLowerCase())
    || ["armor", "ring", "amulet"].includes(slot.toLowerCase());
}

export function isEquipmentSlot(slot: string): boolean {
  return GROUPS.some(g => g.toLowerCase() === slot.toLowerCase());
}

/** Kotlin Equipment.isEquipment: category Equipment, a canonical slot, or a legacy slot alias. */
export function isEquipmentItem(item: InventoryItem): boolean {
  return item.category.toLowerCase() === "equipment"
    || isEquipmentSlot(item.slot)
    || ["weapon", "armor", "ring", "amulet"].includes(item.slot.toLowerCase());
}

/** Kotlin Equipment.baseAttack (stars multiply, weapon slots fall back to tier * 12). */
export function baseAttack(item: InventoryItem | undefined): number {
  if (!item) return 0;
  const starMult = 1 + 0.25 * Math.max(0, item.stars);
  if (item.atk > 0) return item.atk * starMult;
  if (isWeapon(canonicalSlot(item.slot, item.name))) return item.tier * 12 * starMult;
  return 0;
}

/** Kotlin Equipment.baseDefense (stars multiply, armor/node slots fall back to tier * 8). */
export function baseDefense(item: InventoryItem | undefined): number {
  if (!item) return 0;
  const starMult = 1 + 0.25 * Math.max(0, item.stars);
  if (item.def > 0) return item.def * starMult;
  if (isArmorOrNode(canonicalSlot(item.slot, item.name))) return item.tier * 8 * starMult;
  return 0;
}

export function baseVit(item: InventoryItem | undefined): number {
  if (!item) return 0;
  return item.vit * (1 + 0.25 * Math.max(0, item.stars));
}

export function slotStatScore(slot: string, item: InventoryItem): number {
  return isWeapon(slot) ? baseAttack(item) : baseDefense(item) + baseVit(item);
}

/** Kotlin Equipment.pickBestCandidate: score, then tier, stars, already-equipped. */
export function pickBestCandidate(slot: string, candidates: InventoryItem[]): InventoryItem | undefined {
  let best: InventoryItem | undefined;
  for (const c of candidates) {
    if (!best) { best = c; continue; }
    const a = [slotStatScore(slot, c), c.tier, c.stars, c.isEquipped ? 1 : 0];
    const b = [slotStatScore(slot, best), best.tier, best.stars, best.isEquipped ? 1 : 0];
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) {
        if (a[i] > b[i]) best = c;
        break;
      }
    }
  }
  return best;
}

/** Kotlin Equipment.resolveActiveWeaponSlot: preferred slot, else Blade -> Rifle -> Sidearm. */
export function resolveActiveWeaponSlot(state: {
  inventory: InventoryItem[];
  player: { activeWeaponSlot: string };
}): string | null {
  const equipped = new Set<string>();
  for (const item of state.inventory) {
    if (item.isEquipped) {
      const s = canonicalSlot(item.slot, item.name);
      if (isWeapon(s)) equipped.add(s);
    }
  }
  if (equipped.size === 0) return null;
  const preferred = canonicalSlot(state.player.activeWeaponSlot);
  for (const s of equipped) {
    if (s.toLowerCase() === preferred.toLowerCase()) return s;
  }
  for (const candidate of [SLOT_BLADE, SLOT_RIFLE, SLOT_SIDEARM]) {
    for (const s of equipped) {
      if (s.toLowerCase() === candidate.toLowerCase()) return s;
    }
  }
  return null;
}

// ---- Equipment naming ----

/** Tier family divisions mirrored from EquipmentVisualCatalogue.familyForTier. */
export function familyForTier(tier: number): string {
  if (tier <= 6) return "Recon";
  if (tier <= 15) return "Tactical";
  if (tier <= 24) return "Juggernaut";
  if (tier <= 34) return "Flux";
  if (tier <= 49) return "Phase";
  if (tier <= 69) return "Sovereign";
  return "Apex";
}

const SLOT_LABEL: Record<string, string> = {
  [SLOT_RIFLE]: "Carbine", [SLOT_SIDEARM]: "Vulcan", [SLOT_BLADE]: "Blade",
  [SLOT_VISOR]: "Visor", [SLOT_VEST]: "Vest", [SLOT_GRIPS]: "Grips", [SLOT_PANTS]: "Pants",
  [SLOT_BOOTS]: "Boots", [SLOT_DUSTER]: "Duster", [SLOT_RIG]: "Rig",
  [SLOT_NODE_I]: "Node I", [SLOT_NODE_II]: "Node II", [SLOT_NODE_III]: "Node III",
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/**
 * Deterministic item name. The Kotlin build reads authored names from the 511-line
 * EquipmentVisualCatalogue; this mirror keeps the same family + mark shape until that table is ported.
 */
export function canonicalNameFor(slot: string, tier: number): string {
  const canonical = canonicalSlot(slot);
  const safeTier = Math.max(1, Math.min(TIER_IDS.length, tier));
  const family = familyForTier(safeTier);
  const markIdx = Math.max(0, Math.min(ROMAN.length - 1, (safeTier - 1) % 6));
  return `${family} ${SLOT_LABEL[canonical] ?? canonical} MK-${ROMAN[markIdx]}`;
}

// ---- Forge recipes (Kotlin ContentCatalog.RECIPES_BY_GROUP) ----

export interface ForgeRecipe {
  name: string;
  tier: number;
  slot: string;
  reqBar: string;
  reqQty: number;
  statPreview: string;
}

function baseReqQty(tier: number): number {
  if (tier === 1) return 5;
  if (tier === 2) return 15;
  if (tier === 3) return 40;
  if (tier === 4) return 120;
  if (tier === 5) return 500;
  if (tier <= 10) return 1_000 * (tier - 4) * 2;
  if (tier <= 20) return 50_000 * (tier - 9) * 3;
  if (tier <= 35) return 5_000_000 * (tier - 19) * 2;
  if (tier <= 50) return 500_000_000 * (tier - 34) * 2;
  if (tier <= 70) return 50_000_000_000 * (tier - 49) * 3;
  return Math.max(20_000_000_000_000, 5_000_000_000_000 * Math.max(1, tier - 69) * 4);
}

export const RECIPES_BY_GROUP: Record<string, ForgeRecipe[]> = (() => {
  const out: Record<string, ForgeRecipe[]> = {};
  for (const group of GROUPS) {
    out[group] = [];
    for (let tier = 1; tier <= TIER_IDS.length; tier++) {
      const oreIdx = Math.max(0, Math.min(ORES.length - 1, Math.floor(((tier - 1) * ORES.length) / TIER_IDS.length)));
      const reqBar = barName(ORES[oreIdx]);
      const reqQty = Math.ceil(baseReqQty(tier) / ORE_PER_BATCH);
      const statPreview = isWeapon(group) ? `+${tier * 12} ATK` : `+${tier * 8} DEF, +${tier * 4} VIT`;
      out[group].push({ name: canonicalNameFor(group, tier), tier, slot: group, reqBar, reqQty, statPreview });
    }
  }
  return out;
})();

export const FORGE_RECIPES: ForgeRecipe[] = Object.values(RECIPES_BY_GROUP).flat();

export function recipeFor(group: string, tier: number): ForgeRecipe | null {
  return (RECIPES_BY_GROUP[canonicalSlot(group)] ?? []).find(r => r.tier === tier) ?? null;
}

// ---- Catalog additions (Kotlin ContentCatalog EXTRA_* lists) ----

function upgrade(id: string, name: string, description: string, baseCost: number, costCurrency: string = "GOLD"): DisciplineUpgrade {
  return { id, name, description, rank: 0, maxRank: 10, baseCost, costMultiplier: 1.5, costCurrency };
}

export const EXTRA_HARVEST_UPGRADES: DisciplineUpgrade[] = [
  upgrade("mining_yield", "Resonant Ore Sieve", "+1 additional ore per extraction", 200),
];

export const EXTRA_ESSENCE_UPGRADES: DisciplineUpgrade[] = [
  upgrade("smite_focus", "Prism Focus", "+5% Solar Smite damage per rank", 80, "FAITH"),
  upgrade("aegis_reserve", "Barrier Lattice", "+8% Max Shield per rank", 70, "FAITH"),
];

export const EXTRA_ACTIVE_TALENTS: Talent[] = [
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

export const EXTRA_STRUGGLE_TALENTS: Talent[] = [
  {
    id: "struggle_shield", name: "Barrier Memory (SHIELD)",
    description: "+2 Max Shield per 200 DMG taken per rank", type: "PASSIVE_STRUGGLE",
    rank: 1, maxRank: 10, cooldownSeconds: 30, cooldownRemaining: 0, durationSeconds: 10,
    durationRemaining: 0, isActive: false, costPoints: 1, proficiencyXp: 0,
  },
];

function ach(id: string, title: string, desc: string, target: number, rewardGold: number, rewardDiamonds: number, category: string): Achievement {
  return { id, title, desc, progress: 0, target, isUnlocked: false, isClaimed: false, rewardGold, rewardDiamonds, category };
}

/** Kotlin ContentCatalog.EXTRA_ACHIEVEMENTS (Volume I-II mastery, dedication, automation). */
export const EXTRA_ACHIEVEMENTS: Achievement[] = [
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
export function mergeById<T>(existing: T[], additions: T[], key: (item: T) => string | number): T[] {
  if (additions.length === 0) return existing;
  const known = new Set<string | number>(existing.map(key));
  const missing = additions.filter(a => !known.has(key(a)));
  return missing.length === 0 ? existing : [...existing, ...missing.map(a => ({ ...a }))];
}
