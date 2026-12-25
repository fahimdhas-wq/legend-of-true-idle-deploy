// stage_hierarchy.rs — TrueIdle stage-indexed world (Rust port of Kotlin StageHierarchy)

pub const WORLDS: i32 = 1;
pub const FLOORS: i32 = 100;
pub const SECTORS_PER_FLOOR: i32 = 10;
pub const ZONES_PER_SECTOR: i32 = 10;
pub const ENCOUNTERS_PER_ZONE: i32 = 10;
pub const ENCOUNTERS_PER_SECTOR: i32 = ZONES_PER_SECTOR * ENCOUNTERS_PER_ZONE;
pub const ENCOUNTERS_PER_FLOOR: i32 = SECTORS_PER_FLOOR * ENCOUNTERS_PER_SECTOR;
pub const TOTAL_ENCOUNTERS: i32 = WORLDS * FLOORS * ENCOUNTERS_PER_FLOOR;
pub const GUARDIAN_ENCOUNTER: i32 = ENCOUNTERS_PER_ZONE;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Tier {
    Encounter,
    ZoneBoss,
    SectorGuardian,
    FloorGuardian,
}

impl Tier {
    /// Kalin Kotlin `Tier.label`: "ENCOUNTER", "ZONE BOSS", "SECTOR GUARDIAN", "FLOOR GUARDIAN".
    pub fn label(&self) -> &'static str {
        match self {
            Tier::Encounter => "ENCOUNTER",
            Tier::ZoneBoss => "ZONE BOSS",
            Tier::SectorGuardian => "SECTOR GUARDIAN",
            Tier::FloorGuardian => "FLOOR GUARDIAN",
        }
    }

    pub fn short_label(&self) -> &'static str {
        self.label()
    }

    pub fn is_boss(&self) -> bool {
        *self != Tier::Encounter
    }
}

pub fn safe_index(stage_index: i32) -> i32 {
    stage_index.clamp(1, TOTAL_ENCOUNTERS)
}

#[derive(Debug, Clone, Copy)]
pub struct Position {
    pub index: i32,
    pub floor: i32,
    pub sector: i32,
    pub zone: i32,
    pub encounter: i32,
    pub tier: Tier,
}

impl Position {
    /// `01`-padded encounter number, e.g. `07`.
    pub fn encounter_code(&self) -> String {
        format!("{:02}", self.encounter)
    }

    /// `ENCOUNTER 04`, `ZONE BOSS`, `SECTOR GUARDIAN`, `FLOOR GUARDIAN`.
    pub fn label(&self) -> String {
        if self.tier == Tier::Encounter {
            format!("ENCOUNTER {}", self.encounter_code())
        } else {
            self.tier.label().to_string()
        }
    }
}

pub fn floor_of(stage_index: i32) -> i32 {
    position(stage_index).floor
}

pub fn sector_of(stage_index: i32) -> i32 {
    position(stage_index).sector
}

pub fn zone_of(stage_index: i32) -> i32 {
    position(stage_index).zone
}

pub fn encounter_of(stage_index: i32) -> i32 {
    position(stage_index).encounter
}

pub fn position(stage_index: i32) -> Position {
    let safe = safe_index(stage_index);
    let zero = safe - 1;
    let floor = zero / ENCOUNTERS_PER_FLOOR + 1;
    let sector = (zero % ENCOUNTERS_PER_FLOOR) / ENCOUNTERS_PER_SECTOR + 1;
    let zone = (zero % ENCOUNTERS_PER_SECTOR) / ENCOUNTERS_PER_ZONE + 1;
    let encounter = zero % ENCOUNTERS_PER_ZONE + 1;
    let tier = if encounter != GUARDIAN_ENCOUNTER {
        Tier::Encounter
    } else if zone < ZONES_PER_SECTOR {
        Tier::ZoneBoss
    } else if sector < SECTORS_PER_FLOOR {
        Tier::SectorGuardian
    } else {
        Tier::FloorGuardian
    };
    Position { index: safe, floor, sector, zone, encounter, tier }
}

pub fn tier_of(stage_index: i32) -> Tier {
    position(stage_index).tier
}

pub fn is_guardian(stage_index: i32) -> bool {
    tier_of(stage_index).is_boss()
}

pub fn depth(stage_index: i32) -> f64 {
    let safe = safe_index(stage_index);
    1.0 + (safe - 1) as f64 / ENCOUNTERS_PER_FLOOR as f64
}

/// Kotlin `indexOf`: every coordinate is clamped into its valid range.
pub fn index_of(floor: i32, sector: i32, zone: i32, encounter: i32) -> i32 {
    let f = floor.clamp(1, FLOORS);
    let s = sector.clamp(1, SECTORS_PER_FLOOR);
    let z = zone.clamp(1, ZONES_PER_SECTOR);
    let e = encounter.clamp(1, ENCOUNTERS_PER_ZONE);
    (f - 1) * ENCOUNTERS_PER_FLOOR
        + (s - 1) * ENCOUNTERS_PER_SECTOR
        + (z - 1) * ENCOUNTERS_PER_ZONE
        + e
}

pub fn floor_start(floor: i32) -> i32 {
    index_of(floor, 1, 1, 1)
}

// ---------------------------------------------------------------- authored names

pub const FLOOR_NAMES: [&str; 100] = [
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

pub struct SectorArchetype {
    pub name: &'static str,
    pub zones: [&'static str; 10],
}

pub const SECTOR_ARCHETYPES: [SectorArchetype; 10] = [
    SectorArchetype {
        name: "Neon Perimeter",
        zones: ["Entrance", "Perimeter Walk", "Checkpoint Nine", "Vent Cluster", "Signalfire Yard", "Fallen Billboard", "Rainline Alley", "Neon Stacks", "Warden's Round", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Reactor Foundry",
        zones: ["Intake", "Slag Channel", "Coolant Basin", "Crucible Row", "Piston Hall", "Furnace Mouth", "Overheat Gallery", "Smelter Deep", "Foundry Warden", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Forgotten Caverns",
        zones: ["Entrance", "Collapsed Passage", "Underground Lake", "Ancient Ruins", "Crystal Mines", "Dark Tunnels", "Abyssal Chamber", "Lost Sanctuary", "Guardian's Domain", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Sunken Vaults",
        zones: ["Floodgate", "Tidal Stair", "Drowned Hall", "Briny Archive", "Pressure Door", "Air Pocket", "Deep Cistern", "Reliquary Cell", "Drowned Warden", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Fungal Hollow",
        zones: ["Spore Gate", "Rot Garden", "Mycelium Lattice", "Pale Bloom", "Cap Forest", "Fungal Deep", "Choking Hollow", "Root Nursery", "Bloomkeeper", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Bone Cathedral",
        zones: ["Ossuary Steps", "Rib Gallery", "Femur Nave", "Silent Choir", "Marrow Crypt", "Skull Vault", "Sepulcher Deep", "Relic Throne", "Pale Hierarch", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Rift Scar",
        zones: ["Fracture Mouth", "Static Edge", "Glitch Shelf", "Null Corridor", "Gravity Notch", "Echo Split", "Unwritten Room", "Falling Deep", "Rift Warden", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Obsidian Spires",
        zones: ["Glass Approach", "Shard Walk", "Black Mirror Hall", "Volcanic Stair", "Smoke Landing", "Molten Rift", "Obsidian Heart", "Smoldering Vault", "Glass Sentinel", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Machine Depths",
        zones: ["Servo Gate", "Conveyor Deep", "Piston Gallery", "Battery Garden", "Gear Lattice", "Coolant Fall", "Assembly Crypt", "Turbine Heart", "Machine Warden", "Sector Boss Arena"],
    },
    SectorArchetype {
        name: "Guardian Sanctum",
        zones: ["Outer Seal", "Warden's Approach", "Broken Oath", "Hall of Names", "Trial Grounds", "Sanctum Step", "Guardian's Antechamber", "Sealed Court", "Sanctum Warden", "Sector Boss Arena"],
    },
];

fn archetype(floor: i32, sector: i32) -> &'static SectorArchetype {
    let f = floor.clamp(1, FLOORS);
    let s = sector.clamp(1, SECTORS_PER_FLOOR);
    let index = (((f - 1) * 3 + (s - 1)) % SECTOR_ARCHETYPES.len() as i32) as usize;
    &SECTOR_ARCHETYPES[index]
}

pub fn floor_name(floor: i32) -> &'static str {
    FLOOR_NAMES[(floor.clamp(1, FLOORS) - 1) as usize]
}

pub fn floor_title(floor: i32) -> String {
    let safe = floor.clamp(1, FLOORS);
    format!("FLOOR {:02} — {}", safe, floor_name(safe))
}

pub fn sector_name(floor: i32, sector: i32) -> &'static str {
    archetype(floor, sector).name
}

pub fn sector_title(floor: i32, sector: i32) -> String {
    let s = sector.clamp(1, SECTORS_PER_FLOOR);
    format!("Sector {:02} — {}", s, sector_name(floor, s))
}

pub fn zone_names(floor: i32, sector: i32) -> &'static [&'static str; 10] {
    &archetype(floor, sector).zones
}

pub fn zone_name(floor: i32, sector: i32, zone: i32) -> &'static str {
    zone_names(floor, sector)[(zone.clamp(1, ZONES_PER_SECTOR) - 1) as usize]
}

pub fn zone_title(floor: i32, sector: i32, zone: i32) -> String {
    let z = zone.clamp(1, ZONES_PER_SECTOR);
    format!("Zone {:02} — {}", z, zone_name(floor, sector, z))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn total_encounters_is_one_hundred_thousand() {
        assert_eq!(TOTAL_ENCOUNTERS, 100_000);
    }

    #[test]
    fn first_encounter_is_extraordinary() {
        assert_eq!(tier_of(1), Tier::Encounter);
        assert_eq!(encounter_of(1), 1);
    }

    #[test]
    fn zone_boss_is_last_encounter_of_non_last_zone() {
        let stage = index_of(1, 1, 1, 10);
        assert_eq!(tier_of(stage), Tier::ZoneBoss);
        assert_eq!(tier_of(index_of(1, 1, 1, 9)), Tier::Encounter);
    }

    #[test]
    fn sector_guardian_is_last_encounter_of_last_zone_of_non_last_sector() {
        let stage = index_of(1, 1, 10, 10);
        assert_eq!(tier_of(stage), Tier::SectorGuardian);
    }

    #[test]
    fn floor_guardian_is_last_encounter_of_last_sector_of_last_floor() {
        let stage = index_of(100, 10, 10, 10);
        assert_eq!(tier_of(stage), Tier::FloorGuardian);
    }

    #[test]
    fn depth_at_start_is_one() {
        assert!((depth(1) - 1.0).abs() < 1e-9);
    }

    #[test]
    fn depth_at_last_encounter() {
        // Kotlin truth: 1.0 + (safe - 1) / ENCOUNTERS_PER_FLOOR = 1 + 99999 / 1000 = 100.999.
        let d = depth(TOTAL_ENCOUNTERS);
        assert!((d - 100.999).abs() < 1e-9);
    }

    #[test]
    fn labels_match_kotlin() {
        assert_eq!(position(1).label(), "ENCOUNTER 01");
        assert_eq!(position(1).encounter_code(), "01");
        assert_eq!(tier_of(index_of(1, 1, 1, 10)).label(), "ZONE BOSS");
        assert_eq!(tier_of(index_of(1, 1, 10, 10)).label(), "SECTOR GUARDIAN");
        assert_eq!(tier_of(index_of(100, 10, 10, 10)).label(), "FLOOR GUARDIAN");
        assert_eq!(position(1).index, 1);
    }

    #[test]
    fn names_match_kotlin_examples() {
        assert_eq!(floor_title(1), "FLOOR 01 — SUBTERRANEAN DRIFT");
        assert_eq!(sector_name(1, 3), "Forgotten Caverns");
        assert_eq!(sector_title(1, 3), "Sector 03 — Forgotten Caverns");
        assert_eq!(zone_title(1, 3, 7), "Zone 07 — Abyssal Chamber");
        assert_eq!(floor_name(100), "TERMINAL HORIZON");
        assert_eq!(index_of(1, 3, 7, 1), floor_start(1) + 2 * ENCOUNTERS_PER_SECTOR + 6 * ENCOUNTERS_PER_ZONE);
        assert_eq!(index_of(0, 99, -2, 500), index_of(1, 10, 1, 10));
    }
}
