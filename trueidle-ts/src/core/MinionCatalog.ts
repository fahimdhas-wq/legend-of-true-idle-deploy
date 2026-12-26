// core/MinionCatalog.ts — TS port of Kotlin core/MinionCatalog.kt
// Single minion table: types, DPS, cost, blurb.

export const SOAK = 15.0;

export const TYPES = [
  "Skeleton", "Bone Mage", "Dread Knight", "Bone Lich",
  "Bone Wyrm", "Soul Reaper", "Void Herald",
];

function normalized(type: string): string {
  for (const t of TYPES) {
    if (t.toLowerCase() === type.toLowerCase()) return t;
  }
  return "Skeleton";
}

export function dps(type: string): number {
  return dpsFor(normalized(type));
}

function dpsFor(type: string): number {
  switch (type) {
    case "Bone Mage":     return 8.0;
    case "Dread Knight": return 16.0;
    case "Bone Lich":    return 35.0;
    case "Bone Wyrm":    return 55.0;
    case "Soul Reaper":  return 85.0;
    case "Void Herald":  return 130.0;
    default:             return 4.0;
  }
}

export function cost(type: string): number {
  return costFor(normalized(type));
}

function costFor(type: string): number {
  switch (type) {
    case "Bone Mage":     return 25;
    case "Dread Knight": return 50;
    case "Bone Lich":    return 100;
    case "Bone Wyrm":    return 150;
    case "Soul Reaper":  return 220;
    case "Void Herald":  return 320;
    default:             return 10;
  }
}

export function blurb(type: string): string {
  const t = normalized(type);
  return `${Math.round(dpsFor(t))} DPS · ${blurbSuffix(t)}`;
}

function blurbSuffix(type: string): string {
  switch (type) {
    case "Bone Mage":     return "ranged arcane support";
    case "Dread Knight": return "frontline bruiser";
    case "Bone Lich":    return "apex reanimation";
    case "Bone Wyrm":    return "burrowing siege beast";
    case "Soul Reaper":  return "soul-harvesting executioner";
    case "Void Herald":  return "abyssal apex summon";
    default:             return "cheap frontline fodder";
  }
}
