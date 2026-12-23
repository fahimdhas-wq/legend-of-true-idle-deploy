// training_caps.rs — training caps, rank tiers and dojo price table
// (Rust port of Kotlin TrainingCaps.kt, TrainingTiers.kt and TrainingPrices.kt).

pub const STAT_LEVELS_PER_RANK: i32 = 1_000_000;
pub const LUCK_LEVELS_PER_RANK: i32 = 100;
pub const LUCK_MAX_LEVEL: i32 = 1_000;
pub const DEFAULT_MAX_LEVEL: i32 = STAT_LEVELS_PER_RANK;
pub const CRIT_MAX_LEVEL: i32 = 200;
pub const SPEED_MAX_LEVEL: i32 = 20;
pub const DROP_RATE_BASE: f64 = 0.05;
pub const DROP_RATE_MAX: f64 = 1.0;
pub const DROP_RATE_MAX_LEVEL: i32 = LUCK_MAX_LEVEL;
pub const XP_MAX_LEVEL: i32 = 1_000;
pub const XP_BONUS_PER_LEVEL: f64 = 0.00001;
pub const XP_BONUS_CAP: f64 = 0.01;
pub const SPEED_BONUS_CAP: f64 = 1.0;

pub const TIER_NAMES: [&str; 10] = [
    "Novice", "Apprentice", "Initiate", "Journeyman", "Adept",
    "Veteran", "Expert", "Master", "Grandmaster", "Apex",
];
pub const MAX_RANK: i32 = 9;

pub const BASIC_STAT_IDS: [&str; 4] = ["str_bonus", "vit_bonus", "int_bonus", "luck_bonus"];

pub const ALL_NODE_IDS: [&str; 9] = [
    "str_bonus", "vit_bonus", "int_bonus", "luck_bonus", "shield_bonus",
    "regen_bonus", "speed_bonus", "crit_bonus", "xp_bonus",
];

pub const SMALL_STEP: i64 = 2;
pub const BAND_STEP: i64 = 3;
const PRICE_CEILING: i64 = i64::MAX - 10_000;

/// Levels in one rank of `id`, or 0 when the node has no rank ladder.
pub fn levels_per_rank(id: &str) -> i32 {
    match id {
        "str_bonus" | "vit_bonus" | "int_bonus" => STAT_LEVELS_PER_RANK,
        "luck_bonus" => LUCK_LEVELS_PER_RANK,
        _ => 0,
    }
}

/// Cap of ONE rank for the ranked basics; the flat cap for every unranked node.
pub fn max_level(id: &str) -> i32 {
    match id {
        "crit_bonus" => CRIT_MAX_LEVEL,
        "speed_bonus" => SPEED_MAX_LEVEL,
        "luck_bonus" => LUCK_LEVELS_PER_RANK,
        "xp_bonus" => XP_MAX_LEVEL,
        _ => DEFAULT_MAX_LEVEL,
    }
}

pub fn basic_stat_name(id: &str) -> Option<&'static str> {
    match id {
        "str_bonus" => Some("Strength"),
        "vit_bonus" => Some("Vitality"),
        "int_bonus" => Some("Intelligence"),
        "luck_bonus" => Some("Luck"),
        _ => None,
    }
}

pub fn is_basic_stat(id: &str) -> bool {
    BASIC_STAT_IDS.contains(&id)
}

/// Total levels bought across every rank of `id`. Never exceeds `max_total_level`.
pub fn total_level(id: &str, rank: i32, level: i32) -> i32 {
    let per_rank = levels_per_rank(id);
    if per_rank == 0 {
        return level.clamp(0, max_level(id));
    }
    let total = rank.clamp(0, MAX_RANK) as i64 * per_rank as i64 + level.max(0) as i64;
    total.clamp(0, max_total_level(id) as i64) as i32
}

/// Highest cumulative level `id` can reach.
pub fn max_total_level(id: &str) -> i32 {
    let per_rank = levels_per_rank(id);
    if per_rank == 0 {
        max_level(id)
    } else {
        per_rank * TIER_NAMES.len() as i32
    }
}

pub fn total_cap(id: &str) -> i32 {
    max_total_level(id)
}

pub fn tier_for_rank(rank: i32) -> &'static str {
    TIER_NAMES[rank.clamp(0, MAX_RANK) as usize]
}

pub fn display_name(stat_name: &str, rank: i32) -> String {
    format!("{} {}", tier_for_rank(rank), stat_name)
}

pub fn node_name(id: &str, rank: i32, fallback_name: &str) -> String {
    match basic_stat_name(id) {
        Some(base) => display_name(base, rank),
        None => fallback_name.to_string(),
    }
}

/// Luck drop chance: linear climb from 5% at total level 0 to 100% at level 1,000.
pub fn drop_chance(level: i32) -> f64 {
    let fraction = level.clamp(0, DROP_RATE_MAX_LEVEL) as f64 / DROP_RATE_MAX_LEVEL as f64;
    DROP_RATE_BASE + (DROP_RATE_MAX - DROP_RATE_BASE) * fraction
}

pub fn step_for(id: &str) -> i64 {
    match id {
        "regen_bonus" | "speed_bonus" | "xp_bonus" => BAND_STEP,
        _ => SMALL_STEP,
    }
}

pub fn base_for(id: &str) -> i64 {
    match id {
        "str_bonus" | "vit_bonus" | "int_bonus" | "luck_bonus" => 1,
        "shield_bonus" => 50,
        "crit_bonus" => 3000,
        "regen_bonus" => 70,
        "speed_bonus" => 1000,
        "xp_bonus" => 3000,
        _ => 50,
    }
}

/// Price of the next level for a node at `level` (level -> level + 1).
pub fn next_price(id: &str, level: i32) -> i64 {
    let next = base_for(id).saturating_add(level as i64 * step_for(id));
    next.min(PRICE_CEILING)
}

/// Gold a run of `count` consecutive levels costs from `level`.
pub fn bulk_cost(id: &str, level: i32, count: i32) -> i64 {
    if count <= 0 {
        return 0;
    }
    let first = next_price(id, level);
    let step = step_for(id);
    let pairs = count as i64 * (count as i64 - 1) / 2;
    crate::core::saturating_add(
        crate::core::saturating_mul(first, count as i64),
        crate::core::saturating_mul(step, pairs),
    )
}

/// Largest run of levels from `level` that `gold` can pay for, never more than `remaining`.
pub fn affordable_levels(id: &str, level: i32, remaining: i32, gold: i64) -> i32 {
    if remaining <= 0 || gold <= 0 {
        return 0;
    }
    let mut low = 0;
    let mut high = remaining;
    while low < high {
        let mid = low + (high - low + 1) / 2;
        if bulk_cost(id, level, mid) <= gold {
            low = mid;
        } else {
            high = mid - 1;
        }
    }
    low
}

/// Exact total Credits required to max all 9 nodes from level 0.
pub fn total_max_cost() -> i64 {
    ALL_NODE_IDS.iter().fold(0_i64, |acc, id| {
        crate::core::saturating_add(acc, bulk_cost(id, 0, total_cap(id)))
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn caps_match_kotlin() {
        assert_eq!(levels_per_rank("str_bonus"), 1_000_000);
        assert_eq!(levels_per_rank("luck_bonus"), 100);
        assert_eq!(levels_per_rank("xp_bonus"), 0);
        assert_eq!(max_level("str_bonus"), 1_000_000);
        assert_eq!(max_level("xp_bonus"), 1_000);
        assert_eq!(max_level("crit_bonus"), 200);
        assert_eq!(max_level("speed_bonus"), 20);
        assert_eq!(max_total_level("luck_bonus"), 1_000);
        assert_eq!(max_total_level("str_bonus"), 10_000_000);
        assert!((drop_chance(0) - 0.05).abs() < 1e-12);
        assert!((drop_chance(1000) - 1.0).abs() < 1e-12);
        assert_eq!(node_name("str_bonus", 2, "x"), "Initiate Strength");
        assert_eq!(node_name("crit_bonus", 2, "Crit"), "Crit");
    }

    #[test]
    fn prices_match_kotlin_examples() {
        assert_eq!(next_price("str_bonus", 0), 1);
        assert_eq!(next_price("str_bonus", 1), 3);
        assert_eq!(next_price("xp_bonus", 0), 3000);
        assert_eq!(next_price("xp_bonus", 1), 3003);
        assert_eq!(bulk_cost("xp_bonus", 0, 1000), 4_498_500);
        assert_eq!(affordable_levels("xp_bonus", 0, 1000, 4_498_500), 1000);
        assert_eq!(bulk_cost("str_bonus", 0, 0), 0);
    }
}
