// core/ItemCatalog.ts — TS port of Kotlin ItemCatalog potion definitions (21 brews).

export interface PotionDef {
  name: string;
  herb: string;
  herbCost: number;
  effectDesc: string;
  directMissingHpPct: number;
  directMissingManaPct: number;
  directMaxHpPct: number;
  cleanseNegatives: boolean;
  regenHpPctPerSec: number;
  regenManaPctPerSec: number;
  regenDurationSec: number;
  shieldPctMaxHp: number;
  shieldDurationSec: number;
  damageReductionPct: number;
  damageReductionDurationSec: number;
  lifestealPct: number;
  lifestealDurationSec: number;
  healBoostPct: number;
  healBoostDurationSec: number;
  grantsPermanentMaxHpWhileCarried: boolean;
}

type PotionInput = Partial<Omit<PotionDef, "name" | "herb" | "herbCost" | "effectDesc">> & {
  name: string; herb: string; herbCost: number; effectDesc: string;
};

const ZERO: Omit<PotionDef, "name" | "herb" | "herbCost" | "effectDesc"> = {
  directMissingHpPct: 0, directMissingManaPct: 0, directMaxHpPct: 0, cleanseNegatives: false,
  regenHpPctPerSec: 0, regenManaPctPerSec: 0, regenDurationSec: 0,
  shieldPctMaxHp: 0, shieldDurationSec: 0,
  damageReductionPct: 0, damageReductionDurationSec: 0,
  lifestealPct: 0, lifestealDurationSec: 0,
  healBoostPct: 0, healBoostDurationSec: 0,
  grantsPermanentMaxHpWhileCarried: false,
};

const p = (input: PotionInput): PotionDef => ({ ...ZERO, ...input });

export const POTIONS: PotionDef[] = [
  p({ name: "Minor Health Flask", herb: "Healing Herb", herbCost: 4, effectDesc: "Restores 5% of current missing HP.", directMissingHpPct: 0.05 }),
  p({ name: "Lesser Health Draught", herb: "Lesser Healing Herb", herbCost: 4, effectDesc: "Restores 10% of current missing HP.", directMissingHpPct: 0.10 }),
  p({ name: "Mana Infusion Tonic", herb: "Mana Herb", herbCost: 4, effectDesc: "Restores 25% of current missing mana.", directMissingManaPct: 0.25 }),
  p({ name: "Cleansing Antidote", herb: "Antidote Herb", herbCost: 5, effectDesc: "Cleanses negative status and restores 5% Max HP.", cleanseNegatives: true, directMaxHpPct: 0.05 }),
  p({ name: "Vitality Elixir", herb: "Vitality Herb", herbCost: 5, effectDesc: "Restores 15% missing HP, +2.5% max HP/s regen for 15s.", directMissingHpPct: 0.15, regenHpPctPerSec: 0.025, regenDurationSec: 15.0 }),
  p({ name: "Spirit Grass Philter", herb: "Spirit Grass", herbCost: 5, effectDesc: "Restores 20% missing HP, +4% max mana/s regen for 12s.", directMissingHpPct: 0.20, regenManaPctPerSec: 0.04, regenDurationSec: 12.0 }),
  p({ name: "Moonshade Concoction", herb: "Moonshade Herb", herbCost: 6, effectDesc: "Restores 25% missing HP, +12% max HP shield for 15s.", directMissingHpPct: 0.25, shieldPctMaxHp: 0.12, shieldDurationSec: 15.0 }),
  p({ name: "Sunroot Extract", herb: "Sunroot Herb", herbCost: 6, effectDesc: "Restores 30% missing HP, +1.5% max mana/s regen for 12s.", directMissingHpPct: 0.30, regenManaPctPerSec: 0.015, regenDurationSec: 12.0 }),
  p({ name: "Silverleaf Cordial", herb: "Silverleaf Herb", herbCost: 6, effectDesc: "Restores 35% missing HP, reduces incoming damage by 6% for 14s.", directMissingHpPct: 0.35, damageReductionPct: 0.06, damageReductionDurationSec: 14.0 }),
  p({ name: "Windwhisper Brew", herb: "Windwhisper Grass", herbCost: 7, effectDesc: "Restores 40% missing HP, +5% max mana/s regen for 12s.", directMissingHpPct: 0.40, regenManaPctPerSec: 0.05, regenDurationSec: 12.0 }),
  p({ name: "Bloodroot Restorative", herb: "Bloodroot", herbCost: 7, effectDesc: "Restores 45% missing HP, 8% damage dealt back as HP for 10s.", directMissingHpPct: 0.45, lifestealPct: 0.08, lifestealDurationSec: 10.0 }),
  p({ name: "Frostbloom Draught", herb: "Frostbloom", herbCost: 7, effectDesc: "Restores 50% missing HP, reduces incoming damage by 8% for 14s.", directMissingHpPct: 0.50, damageReductionPct: 0.08, damageReductionDurationSec: 14.0 }),
  p({ name: "Emberleaf Tincture", herb: "Emberleaf", herbCost: 8, effectDesc: "Restores 55% missing HP, increases healing received by 10% for 12s.", directMissingHpPct: 0.55, healBoostPct: 0.10, healBoostDurationSec: 12.0 }),
  p({ name: "Dreamer's Balm", herb: "Dreamer's Sage", herbCost: 8, effectDesc: "Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.", directMissingHpPct: 0.20, directMissingManaPct: 0.20, regenManaPctPerSec: 0.03, regenDurationSec: 10.0 }),
  p({ name: "Golden Ginseng Panacea", herb: "Golden Ginseng", herbCost: 8, effectDesc: "Restores 70% missing HP, +6% max HP/s regen for 18s.", directMissingHpPct: 0.70, regenHpPctPerSec: 0.06, regenDurationSec: 18.0 }),
  p({ name: "Moonlight Blossom Philter", herb: "Moonlight Blossom", herbCost: 9, effectDesc: "Restores 75% missing HP, +7% max mana/s regen for 16s.", directMissingHpPct: 0.75, regenManaPctPerSec: 0.07, regenDurationSec: 16.0 }),
  p({ name: "Sacred Lotus Ambrosia", herb: "Sacred Lotus", herbCost: 9, effectDesc: "Restores 85% missing HP, +18% max HP shield for 20s.", directMissingHpPct: 0.85, shieldPctMaxHp: 0.18, shieldDurationSec: 20.0 }),
  p({ name: "Mandrake Elixir", herb: "Mandrake Root", herbCost: 9, effectDesc: "Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.", directMissingHpPct: 0.90, regenManaPctPerSec: 0.08, regenDurationSec: 18.0, damageReductionPct: 0.10, damageReductionDurationSec: 14.0 }),
  p({ name: "Spiritbloom Nectar", herb: "Spiritbloom", herbCost: 10, effectDesc: "Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.", directMissingHpPct: 0.95, directMissingManaPct: 0.25, regenHpPctPerSec: 0.09, regenDurationSec: 20.0 }),
  p({ name: "Worldtree Dew", herb: "Worldtree Leaf", herbCost: 10, effectDesc: "Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried in inventory.", directMissingHpPct: 1.00, directMissingManaPct: 0.40, regenManaPctPerSec: 0.10, regenDurationSec: 20.0, grantsPermanentMaxHpWhileCarried: true }),
];

export function potion(name: string): PotionDef | undefined {
  const key = name.toLowerCase();
  return POTIONS.find(pd => pd.name.toLowerCase() === key);
}

export function potionHeal(name: string): number {
  return potion(name)?.directMissingHpPct ?? 0.25;
}

export function restoresHp(d: PotionDef): boolean {
  return d.directMissingHpPct > 0 || d.directMaxHpPct > 0 || d.regenHpPctPerSec > 0;
}

export function restoresMana(d: PotionDef): boolean {
  return d.directMissingManaPct > 0 || d.regenManaPctPerSec > 0;
}

export const HP_POTIONS: PotionDef[] = POTIONS.filter(restoresHp);
export const MANA_POTIONS: PotionDef[] = POTIONS.filter(restoresMana);
