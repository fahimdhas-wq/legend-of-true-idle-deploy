// core/StageHierarchy.ts — stage-indexed world map (mirror of Kotlin core/StageHierarchy.kt).

import { Tier } from "../model/GameState";

export const WORLDS = 1;
export const FLOORS = 100;
export const SECTORS_PER_FLOOR = 10;
export const ZONES_PER_SECTOR = 10;
export const ENCOUNTERS_PER_ZONE = 10;
export const ENCOUNTERS_PER_SECTOR = ZONES_PER_SECTOR * ENCOUNTERS_PER_ZONE;
export const ENCOUNTERS_PER_FLOOR = SECTORS_PER_FLOOR * ENCOUNTERS_PER_SECTOR;
export const TOTAL_ENCOUNTERS = FLOORS * ENCOUNTERS_PER_FLOOR;
export const ENCOUNTERS_MAX = TOTAL_ENCOUNTERS;
export const GUARDIAN_ENCOUNTER = ENCOUNTERS_PER_ZONE;

const FLOOR_NAMES: readonly string[] = [
  // I — Subterranean
  "SUBTERRANEAN DRIFT", "SUNKEN CAUSEWAY", "ROOTWAY MAZE", "CAVERN OF ECHOES",
  "FLOODED MINE", "MOSSGROVE HOLLOW", "SPINE OF THE EARTH", "BURIED CITADEL",
  "PALE UNDERWORLD", "DEEP ROOT ABYSS",
  // II — Volcanic
  "EMBERFALL SHALLOWS", "MOLTEN WORKS", "CINDER GALLERIES", "FURNACE DEEP",
  "OBSIDIAN STEPS", "ASH VEIL", "MAGMA NERVE", "SLAGHEAP SPIRAL",
  "PYROCLAST BASIN", "CALDERA THRONE",
  // III — Frozen
  "FROSTBITE PASS", "GLACIER TEETH", "SVALBARD VAULTS", "ICEHOLLOW MARCH",
  "RIMEFANG CAVERNS", "WHITEOUT RIDGE", "CRYPT OF SIGHING SNOW", "PERMAFROST CORE",
  "AURORA FISSURE", "ETERNAL WINTER",
  // IV — Verdant
  "OVERGROWN SPIRE", "SPOREWOOD", "THORNKEEPER'S GROVE", "PETRIFIED JUNGLE",
  "MOSS TEMPLE", "ROT ROOT", "SILVAN RELIQUARY", "BLOOMFALL GARDEN",
  "THOUSAND-LEAF LABYRINTH", "HEARTWOOD SANCTUM",
  // V — Ruined
  "COLLAPSED SPRAWL", "GLASS RECKONING", "FALLEN TRANSIT", "RUST CARAVAN",
  "BROKEN MARKET", "HOLLOW PLAZA", "TOMB OF SIGNALS", "CRUMBLING HIGHRISE",
  "DERELICT SPIRE", "DEADLINE TOWER",
  // VI — Oceanic
  "TIDEBREAK SHELF", "SALTMAW TRENCH", "CORAL LATTICE", "ABYSSAL CURRENT",
  "DROWNED ARCHIVE", "KELPEN CATHEDRAL", "MARIANA STAIR", "PRESSURE VAULT",
  "LEVIATHAN GRAVE", "TRENCH OF WHISPERS",
  // VII — Machine
  "SERVO DEPTHS", "ASSEMBLY CRYPT", "GEARWORKS", "PISTON HOLLOW",
  "COOLANT RIVER", "BATTERY FARM", "FOUNDRY SPINE", "CALIBRATION MAZE",
  "REACTOR VEIN", "TURBINE CORE",
  // VIII — Void
  "STATIC SHORES", "NULL CAVERN", "GLITCH GALLERY", "ABSENCE CHAMBER",
  "ANTIMATTER TRENCH", "GRAVITY WELL", "SILENCE FLOOR", "UNWRITTEN HALL",
  "ENTROPY STAIR", "VOID ANCHOR",
  // IX — Celestial
  "STARFALL LANDING", "COMET CLOISTER", "SOLAR AISLE", "NEBULA GALLERY",
  "ASTRAL FORUM", "PULSAR CHAPEL", "ORBITAL OSSUARY", "CONSTELLATION VAULT",
  "NOVA THRESHOLD", "HELIOS PRIORY",
  // X — Terminal
  "EVENT HORIZON", "SINGULARITY RIM", "TIME FRACTURE", "CAUSAL LOOP",
  "RECURSION PIT", "OMEGA GATE", "LAST SANCTUM", "THRONE OF ECHOES",
  "TRUE IDLE", "TERMINAL HORIZON",
];

interface SectorArchetype {
  name: string;
  zones: readonly string[];
}

const SECTOR_ARCHETYPES: readonly SectorArchetype[] = [
  {
    name: "Neon Perimeter",
    zones: ["Entrance", "Perimeter Walk", "Checkpoint Nine", "Vent Cluster", "Signalfire Yard", "Fallen Billboard", "Rainline Alley", "Neon Stacks", "Warden's Round", "Sector Boss Arena"],
  },
  {
    name: "Reactor Foundry",
    zones: ["Intake", "Slag Channel", "Coolant Basin", "Crucible Row", "Piston Hall", "Furnace Mouth", "Overheat Gallery", "Smelter Deep", "Foundry Warden", "Sector Boss Arena"],
  },
  {
    name: "Forgotten Caverns",
    zones: ["Entrance", "Collapsed Passage", "Underground Lake", "Ancient Ruins", "Crystal Mines", "Dark Tunnels", "Abyssal Chamber", "Lost Sanctuary", "Guardian's Domain", "Sector Boss Arena"],
  },
  {
    name: "Sunken Vaults",
    zones: ["Floodgate", "Tidal Stair", "Drowned Hall", "Briny Archive", "Pressure Door", "Air Pocket", "Deep Cistern", "Reliquary Cell", "Drowned Warden", "Sector Boss Arena"],
  },
  {
    name: "Fungal Hollow",
    zones: ["Spore Gate", "Rot Garden", "Mycelium Lattice", "Pale Bloom", "Cap Forest", "Fungal Deep", "Choking Hollow", "Root Nursery", "Bloomkeeper", "Sector Boss Arena"],
  },
  {
    name: "Bone Cathedral",
    zones: ["Ossuary Steps", "Rib Gallery", "Femur Nave", "Silent Choir", "Marrow Crypt", "Skull Vault", "Sepulcher Deep", "Relic Throne", "Pale Hierarch", "Sector Boss Arena"],
  },
  {
    name: "Rift Scar",
    zones: ["Fracture Mouth", "Static Edge", "Glitch Shelf", "Null Corridor", "Gravity Notch", "Echo Split", "Unwritten Room", "Falling Deep", "Rift Warden", "Sector Boss Arena"],
  },
  {
    name: "Obsidian Spires",
    zones: ["Glass Approach", "Shard Walk", "Black Mirror Hall", "Volcanic Stair", "Smoke Landing", "Molten Rift", "Obsidian Heart", "Smoldering Vault", "Glass Sentinel", "Sector Boss Arena"],
  },
  {
    name: "Machine Depths",
    zones: ["Servo Gate", "Conveyor Deep", "Piston Gallery", "Battery Garden", "Gear Lattice", "Coolant Fall", "Assembly Crypt", "Turbine Heart", "Machine Warden", "Sector Boss Arena"],
  },
  {
    name: "Guardian Sanctum",
    zones: ["Outer Seal", "Warden's Approach", "Broken Oath", "Hall of Names", "Trial Grounds", "Sanctum Step", "Guardian's Antechamber", "Sealed Court", "Sanctum Warden", "Sector Boss Arena"],
  },
];

function clampInt(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, Math.trunc(value)));
}

function safeIndex(stageIndex: number): number {
  return clampInt(stageIndex, 1, TOTAL_ENCOUNTERS);
}

function archetype(floor: number, sector: number): SectorArchetype {
  const f = clampInt(floor, 1, FLOORS);
  const s = clampInt(sector, 1, SECTORS_PER_FLOOR);
  const index = (((f - 1) * 3 + (s - 1)) % SECTOR_ARCHETYPES.length + SECTOR_ARCHETYPES.length) % SECTOR_ARCHETYPES.length;
  return SECTOR_ARCHETYPES[index];
}

// ---------------------------------------------------------------- position

export interface StagePosition {
  index: number;
  floor: number;
  sector: number;
  zone: number;
  encounter: number;
  tier: Tier;
  encounterCode: string;
  label: string;
}

export function positionOf(stageIndex: number): StagePosition {
  const safe = safeIndex(stageIndex);
  const zero = safe - 1;
  const floor = Math.floor(zero / ENCOUNTERS_PER_FLOOR) + 1;
  const sector = Math.floor((zero % ENCOUNTERS_PER_FLOOR) / ENCOUNTERS_PER_SECTOR) + 1;
  const zone = Math.floor((zero % ENCOUNTERS_PER_SECTOR) / ENCOUNTERS_PER_ZONE) + 1;
  const encounter = (zero % ENCOUNTERS_PER_ZONE) + 1;

  let tier: Tier;
  if (encounter !== GUARDIAN_ENCOUNTER) {
    tier = "ENCOUNTER";
  } else if (zone < ZONES_PER_SECTOR) {
    tier = "ZONE_BOSS";
  } else if (sector < SECTORS_PER_FLOOR) {
    tier = "SECTOR_GUARDIAN";
  } else {
    tier = "FLOOR_GUARDIAN";
  }

  const encounterCode = String(encounter).padStart(2, "0");
  const label = tier === "ENCOUNTER" ? `ENCOUNTER ${encounterCode}` : tier.replace("_", " ");
  return { index: safe, floor, sector, zone, encounter, tier, encounterCode, label };
}

export function indexOf(floor: number, sector: number, zone: number, encounter: number): number {
  const f = clampInt(floor, 1, FLOORS);
  const s = clampInt(sector, 1, SECTORS_PER_FLOOR);
  const z = clampInt(zone, 1, ZONES_PER_SECTOR);
  const e = clampInt(encounter, 1, ENCOUNTERS_PER_ZONE);
  return (f - 1) * ENCOUNTERS_PER_FLOOR
    + (s - 1) * ENCOUNTERS_PER_SECTOR
    + (z - 1) * ENCOUNTERS_PER_ZONE
    + e;
}

export function floorStart(floor: number): number {
  return indexOf(floor, 1, 1, 1);
}

// ---------------------------------------------------------------- tiers

export function tierOf(stageIndex: number): Tier {
  return positionOf(stageIndex).tier;
}

export function isGuardian(stageIndex: number): boolean {
  return tierOf(stageIndex) !== "ENCOUNTER";
}

// encounter number within the current zone, 1..ENCOUNTERS_PER_ZONE (Kotlin position().encounter)
export function encounterCode(stageIndex: number): number {
  return positionOf(stageIndex).encounter;
}

export function floorOf(stageIndex: number): number {
  return positionOf(stageIndex).floor;
}

export function sectorOf(stageIndex: number): number {
  return positionOf(stageIndex).sector;
}

export function zoneOf(stageIndex: number): number {
  return positionOf(stageIndex).zone;
}

export function encounterOf(stageIndex: number): number {
  return positionOf(stageIndex).encounter;
}

// Kotlin truth: 1.0 at the first encounter, 100.999 at the last encounter.
export function depthOf(stageIndex: number): number {
  const safe = safeIndex(stageIndex);
  return 1 + (safe - 1) / ENCOUNTERS_PER_FLOOR;
}

export function killsRequiredFor(stageIndex: number): number {
  return 1;
}

// ---------------------------------------------------------------- names

export function floorName(floor: number): string {
  return FLOOR_NAMES[clampInt(floor, 1, FLOORS) - 1];
}

export function floorTitle(floor: number): string {
  const safe = clampInt(floor, 1, FLOORS);
  return `FLOOR ${String(safe).padStart(2, "0")} — ${floorName(safe)}`;
}

export function sectorName(floor: number, sector: number): string {
  return archetype(floor, sector).name;
}

export function sectorTitle(floor: number, sector: number): string {
  const s = clampInt(sector, 1, SECTORS_PER_FLOOR);
  return `Sector ${String(s).padStart(2, "0")} — ${sectorName(floor, s)}`;
}

export function zoneNames(floor: number, sector: number): readonly string[] {
  return archetype(floor, sector).zones;
}

export function zoneName(floor: number, sector: number, zone: number): string {
  return zoneNames(floor, sector)[clampInt(zone, 1, ZONES_PER_SECTOR) - 1];
}

export function zoneTitle(floor: number, sector: number, zone: number): string {
  const z = clampInt(zone, 1, ZONES_PER_SECTOR);
  return `Zone ${String(z).padStart(2, "0")} — ${zoneName(floor, sector, z)}`;
}
