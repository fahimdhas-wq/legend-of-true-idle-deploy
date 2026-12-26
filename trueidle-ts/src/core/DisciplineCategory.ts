export enum DisciplineCategory {
  ARMORY = "ARMORY",
  HERBLORE = "HERBLORE",
  HARVEST = "HARVEST",
  NECROMANCY = "NECROMANCY",
  BEASTS = "BEASTS",
  ESSENCE = "ESSENCE",
  SLAYER = "SLAYER",
  TRAINING = "TRAINING",
}

export function disciplineForSmithing(): DisciplineCategory {
  return DisciplineCategory.ARMORY;
}
