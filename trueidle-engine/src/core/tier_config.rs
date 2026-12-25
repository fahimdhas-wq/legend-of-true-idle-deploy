// tier_config.rs — canonical tier ladder (Rust port of Kotlin TierConfig).

pub const SIZE: i32 = 109;
pub const UNKNOWN_RANK: i32 = -1;

/// Canonical progression, weakest first (Kotlin TierConfig.TIER_IDS).
pub const TIER_IDS: [&str; 109] = [
    "F-", "F", "F+",
    "E-", "E", "E+",
    "D-", "D", "D+",
    "C-", "C", "C+",
    "B-", "B", "B+",
    "A-", "A", "A+",
    "S-", "S", "S+",
    "SS-", "SS", "SS+",
    "SSS-", "SSS", "SSS+",
    "SSR", "SSR+",
    "UR", "UR+", "URR",
    "EX", "EX+",
    "Transcendent", "Transcendent+", "Transcendent++", "Transcendent+++", "Transcendent EX",
    "Ethereal", "Ethereal+", "Ethereal++", "Ethereal+++", "Ethereal EX",
    "Cosmic", "Cosmic+", "Cosmic++", "Cosmic+++", "Cosmic EX",
    "Omni", "Omni+", "Omni++", "Omni+++", "Omni EX",
    "Singularity", "Singularity+", "Singularity++", "Singularity+++", "Singularity EX",
    "Continuum", "Continuum+", "Continuum++", "Continuum+++", "Continuum EX",
    "Paradox", "Paradox+", "Paradox++", "Paradox+++", "Paradox EX",
    "Reality", "Reality+", "Reality++", "Reality+++", "Reality EX",
    "Chronos", "Chronos+", "Chronos++", "Chronos+++", "Chronos EX",
    "Eternal", "Eternal+", "Eternal++", "Eternal+++", "Eternal EX",
    "Absolute", "Absolute+", "Absolute++", "Absolute+++", "Absolute EX",
    "Omega", "Omega+", "Omega++", "Omega+++", "Omega EX",
    "Zenith", "Zenith+", "Zenith++", "Zenith+++", "Zenith EX",
    "Apotheosis", "Apotheosis+", "Apotheosis++", "Apotheosis+++", "Apotheosis EX",
    "Infinite", "Infinite+", "Infinite++", "Infinite+++", "Infinite EX",
];

/// Rank of an id, or UNKNOWN_RANK when the id is not in the table.
pub fn rank_of(id: &str) -> i32 {
    match TIER_IDS.iter().position(|tier| *tier == id) {
        Some(rank) => rank as i32,
        None => UNKNOWN_RANK,
    }
}

pub fn id_at(rank: i32) -> Option<&'static str> {
    if rank >= 0 && (rank as usize) < TIER_IDS.len() {
        Some(TIER_IDS[rank as usize])
    } else {
        None
    }
}

pub fn for_ordinal(ordinal: i32) -> TierInfo {
    let clamped = ordinal.max(1).min(SIZE);
    TierInfo {
        id: TIER_IDS[(clamped - 1) as usize].to_string(),
        ordinal: clamped,
    }
}

pub struct TierInfo {
    pub id: String,
    pub ordinal: i32,
}

impl TierInfo {
    pub fn label(&self) -> String {
        self.id.clone()
    }
}
