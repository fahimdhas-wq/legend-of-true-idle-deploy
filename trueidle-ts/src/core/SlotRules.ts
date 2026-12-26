// SlotRules.ts — canonical equipment slot identities and helpers from Kotlin Equipment.kt.
// Kept separate from ContentCatalog so visual catalogues can import slot rules without a cycle.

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
