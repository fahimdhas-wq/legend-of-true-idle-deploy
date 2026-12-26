"use strict";
// core/StageHierarchy.ts — stage-indexed world map (mirror of Kotlin core/StageHierarchy.kt).
Object.defineProperty(exports, "__esModule", { value: true });
exports.GUARDIAN_ENCOUNTER = exports.ENCOUNTERS_MAX = exports.TOTAL_ENCOUNTERS = exports.ENCOUNTERS_PER_FLOOR = exports.ENCOUNTERS_PER_SECTOR = exports.ENCOUNTERS_PER_ZONE = exports.ZONES_PER_SECTOR = exports.SECTORS_PER_FLOOR = exports.FLOORS = exports.WORLDS = void 0;
exports.positionOf = positionOf;
exports.indexOf = indexOf;
exports.floorStart = floorStart;
exports.tierOf = tierOf;
exports.isGuardian = isGuardian;
exports.encounterCode = encounterCode;
exports.floorOf = floorOf;
exports.sectorOf = sectorOf;
exports.zoneOf = zoneOf;
exports.encounterOf = encounterOf;
exports.depthOf = depthOf;
exports.killsRequiredFor = killsRequiredFor;
exports.floorName = floorName;
exports.floorTitle = floorTitle;
exports.sectorName = sectorName;
exports.sectorTitle = sectorTitle;
exports.zoneNames = zoneNames;
exports.zoneName = zoneName;
exports.zoneTitle = zoneTitle;
exports.WORLDS = 1;
exports.FLOORS = 100;
exports.SECTORS_PER_FLOOR = 10;
exports.ZONES_PER_SECTOR = 10;
exports.ENCOUNTERS_PER_ZONE = 10;
exports.ENCOUNTERS_PER_SECTOR = exports.ZONES_PER_SECTOR * exports.ENCOUNTERS_PER_ZONE;
exports.ENCOUNTERS_PER_FLOOR = exports.SECTORS_PER_FLOOR * exports.ENCOUNTERS_PER_SECTOR;
exports.TOTAL_ENCOUNTERS = exports.FLOORS * exports.ENCOUNTERS_PER_FLOOR;
exports.ENCOUNTERS_MAX = exports.TOTAL_ENCOUNTERS;
exports.GUARDIAN_ENCOUNTER = exports.ENCOUNTERS_PER_ZONE;
const FLOOR_NAMES = [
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
const SECTOR_ARCHETYPES = [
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
function clampInt(value, low, high) {
    return Math.max(low, Math.min(high, Math.trunc(value)));
}
function safeIndex(stageIndex) {
    return clampInt(stageIndex, 1, exports.TOTAL_ENCOUNTERS);
}
function archetype(floor, sector) {
    const f = clampInt(floor, 1, exports.FLOORS);
    const s = clampInt(sector, 1, exports.SECTORS_PER_FLOOR);
    const index = (((f - 1) * 3 + (s - 1)) % SECTOR_ARCHETYPES.length + SECTOR_ARCHETYPES.length) % SECTOR_ARCHETYPES.length;
    return SECTOR_ARCHETYPES[index];
}
function positionOf(stageIndex) {
    const safe = safeIndex(stageIndex);
    const zero = safe - 1;
    const floor = Math.floor(zero / exports.ENCOUNTERS_PER_FLOOR) + 1;
    const sector = Math.floor((zero % exports.ENCOUNTERS_PER_FLOOR) / exports.ENCOUNTERS_PER_SECTOR) + 1;
    const zone = Math.floor((zero % exports.ENCOUNTERS_PER_SECTOR) / exports.ENCOUNTERS_PER_ZONE) + 1;
    const encounter = (zero % exports.ENCOUNTERS_PER_ZONE) + 1;
    let tier;
    if (encounter !== exports.GUARDIAN_ENCOUNTER) {
        tier = "ENCOUNTER";
    }
    else if (zone < exports.ZONES_PER_SECTOR) {
        tier = "ZONE_BOSS";
    }
    else if (sector < exports.SECTORS_PER_FLOOR) {
        tier = "SECTOR_GUARDIAN";
    }
    else {
        tier = "FLOOR_GUARDIAN";
    }
    const encounterCode = String(encounter).padStart(2, "0");
    const label = tier === "ENCOUNTER" ? `ENCOUNTER ${encounterCode}` : tier.replace("_", " ");
    return { index: safe, floor, sector, zone, encounter, tier, encounterCode, label };
}
function indexOf(floor, sector, zone, encounter) {
    const f = clampInt(floor, 1, exports.FLOORS);
    const s = clampInt(sector, 1, exports.SECTORS_PER_FLOOR);
    const z = clampInt(zone, 1, exports.ZONES_PER_SECTOR);
    const e = clampInt(encounter, 1, exports.ENCOUNTERS_PER_ZONE);
    return (f - 1) * exports.ENCOUNTERS_PER_FLOOR
        + (s - 1) * exports.ENCOUNTERS_PER_SECTOR
        + (z - 1) * exports.ENCOUNTERS_PER_ZONE
        + e;
}
function floorStart(floor) {
    return indexOf(floor, 1, 1, 1);
}
// ---------------------------------------------------------------- tiers
function tierOf(stageIndex) {
    return positionOf(stageIndex).tier;
}
function isGuardian(stageIndex) {
    return tierOf(stageIndex) !== "ENCOUNTER";
}
// encounter number within the current zone, 1..ENCOUNTERS_PER_ZONE (Kotlin position().encounter)
function encounterCode(stageIndex) {
    return positionOf(stageIndex).encounter;
}
function floorOf(stageIndex) {
    return positionOf(stageIndex).floor;
}
function sectorOf(stageIndex) {
    return positionOf(stageIndex).sector;
}
function zoneOf(stageIndex) {
    return positionOf(stageIndex).zone;
}
function encounterOf(stageIndex) {
    return positionOf(stageIndex).encounter;
}
// Kotlin truth: 1.0 at the first encounter, 100.999 at the last encounter.
function depthOf(stageIndex) {
    const safe = safeIndex(stageIndex);
    return 1 + (safe - 1) / exports.ENCOUNTERS_PER_FLOOR;
}
function killsRequiredFor(stageIndex) {
    return 1;
}
// ---------------------------------------------------------------- names
function floorName(floor) {
    return FLOOR_NAMES[clampInt(floor, 1, exports.FLOORS) - 1];
}
function floorTitle(floor) {
    const safe = clampInt(floor, 1, exports.FLOORS);
    return `FLOOR ${String(safe).padStart(2, "0")} — ${floorName(safe)}`;
}
function sectorName(floor, sector) {
    return archetype(floor, sector).name;
}
function sectorTitle(floor, sector) {
    const s = clampInt(sector, 1, exports.SECTORS_PER_FLOOR);
    return `Sector ${String(s).padStart(2, "0")} — ${sectorName(floor, s)}`;
}
function zoneNames(floor, sector) {
    return archetype(floor, sector).zones;
}
function zoneName(floor, sector, zone) {
    return zoneNames(floor, sector)[clampInt(zone, 1, exports.ZONES_PER_SECTOR) - 1];
}
function zoneTitle(floor, sector, zone) {
    const z = clampInt(zone, 1, exports.ZONES_PER_SECTOR);
    return `Zone ${String(z).padStart(2, "0")} — ${zoneName(floor, sector, z)}`;
}
