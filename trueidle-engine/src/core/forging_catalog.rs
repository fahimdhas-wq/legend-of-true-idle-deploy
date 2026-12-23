// forging_catalog.rs — single source of truth for the Forgery production chain
// (Rust port of Kotlin core/ForgingCatalog.kt).

use crate::model::DisciplineUpgrade;

pub const ORE_PER_BATCH: i64 = 10;
pub const COAL_PER_BATCH: i64 = 2;
pub const SMELT_SECONDS: f64 = 30.0;
pub const BARS_PER_BATCH: i64 = 1;
pub const MIN_ORE_PER_BATCH: i64 = 5;
pub const MIN_COAL_PER_BATCH: i64 = 1;
pub const MIN_SMELT_SECONDS: f64 = 9.0;

pub const MERGE_BASE_RATIO: i32 = 3;
pub const MERGE_RATIO_CAP: i32 = 8;
pub const MERGE_INPUT_FLOOR: i32 = 2;
pub const BASE_MERGE_CEILING: i32 = 3;
pub const MERGE_CEILING_PER_RANK: i32 = 2;
pub const MAX_MERGE_BATCH: i32 = 1_000_000;

pub const UPG_SMELT_OVERCLOCK: &str = "smelt_overclock";
pub const UPG_SMELT_MASS: &str = "smelt_mass";
pub const UPG_SMELT_COAL: &str = "smelt_coal";
pub const UPG_SMELT_YIELD: &str = "smelt_yield";
pub const UPG_SMELT_EXPANSION: &str = "smelt_expansion";
pub const UPG_SMELT_AUTOMATION: &str = "smelt_automation";

pub const UPG_MERGE_COMPRESSION: &str = "merge_compression";
pub const UPG_MERGE_BATCH: &str = "merge_batch";
pub const UPG_MERGE_AUTOMATION: &str = "merge_automation";
pub const UPG_MERGE_PRECISION: &str = "merge_precision";
pub const UPG_MERGE_RESEARCH: &str = "merge_research";
pub const UPG_MERGE_CAPACITY: &str = "merge_capacity";

/// Canonical mining ores in exact order (Kotlin ItemCatalog.ORES).
pub const ORES: [&str; 20] = [
    "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
    "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
    "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
    "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];

pub fn max_bar_tier() -> i32 {
    ORES.len() as i32
}

pub fn is_ore(name: &str) -> bool {
    ORES.iter().any(|o| o.eq_ignore_ascii_case(name))
}

/// "Copper Ore" -> "Copper Bar"; "Quartz" -> "Quartz Bar".
pub fn bar_name(ore: &str) -> String {
    let trimmed = ore.trim();
    let base = if trimmed.to_ascii_lowercase().ends_with(" ore") {
        &trimmed[..trimmed.len() - 4]
    } else {
        trimmed
    };
    format!("{} Bar", base)
}

pub fn bar_tier(bar: &str) -> i32 {
    ORES.iter()
        .position(|ore| bar_name(ore).eq_ignore_ascii_case(bar))
        .map(|idx| idx as i32 + 1)
        .unwrap_or(0)
}

pub fn bar_at_tier(tier: i32) -> Option<String> {
    if tier >= 1 && tier <= ORES.len() as i32 {
        Some(bar_name(ORES[(tier - 1) as usize]))
    } else {
        None
    }
}

fn upgrade(id: &str, name: &str, description: &str, max_rank: i32, base_cost: i64) -> DisciplineUpgrade {
    DisciplineUpgrade {
        id: id.into(),
        name: name.into(),
        description: description.into(),
        rank: 0,
        max_rank,
        base_cost,
        cost_multiplier: 1.5,
        cost_currency: "GOLD".into(),
    }
}

pub fn smelting_upgrades() -> Vec<DisciplineUpgrade> {
    vec![
        upgrade(UPG_SMELT_OVERCLOCK, "Furnace Overclock", "-8% smelting time per rank", 10, 120),
        upgrade(UPG_SMELT_MASS, "Mass Production", "+1 bar produced per smelting batch per rank", 5, 400),
        upgrade(UPG_SMELT_COAL, "Coal Conservation", "-1 coal per batch per rank (minimum 1)", 2, 250),
        upgrade(UPG_SMELT_YIELD, "Metallurgical Yield", "-1 ore per batch per rank (minimum 5)", 5, 300),
        upgrade(UPG_SMELT_EXPANSION, "Industrial Expansion", "+1 furnace bay per rank", 3, 600),
        upgrade(UPG_SMELT_AUTOMATION, "Automated Smelting", "Rank 1 unlocks automation; each rank refills one more bay per pass", 5, 800),
    ]
}

pub fn merge_upgrades() -> Vec<DisciplineUpgrade> {
    vec![
        upgrade(UPG_MERGE_COMPRESSION, "Advanced Compression", "-1 bar required per merge per rank (minimum 2)", 4, 500),
        upgrade(UPG_MERGE_BATCH, "Multi-Merge", "Rank 1 unlocks x10, rank 2 x100, rank 3 MAX batches", 3, 350),
        upgrade(UPG_MERGE_AUTOMATION, "Merge Automation", "Rank 1 unlocks automatic merging; each rank adds +2 merges per pass", 5, 900),
        upgrade(UPG_MERGE_PRECISION, "Precision Refinement", "-1 bar required per two ranks (minimum 2)", 6, 450),
        upgrade(UPG_MERGE_RESEARCH, "Tier Unlock Research", "+2 mergeable bar tiers per rank", 9, 250),
        upgrade(UPG_MERGE_CAPACITY, "Industrial Merger", "Increases automatic merge capacity per rank", 5, 700),
    ]
}

pub fn rank_of(upgrades: &[DisciplineUpgrade], id: &str) -> i32 {
    upgrades
        .iter()
        .find(|u| u.id == id)
        .map(|u| u.rank)
        .unwrap_or(0)
}

/// Turns "share automation may spend" into the "share to keep" reserve the systems take.
pub fn reserve_for_usage(usage_pct: i32) -> i32 {
    100 - usage_pct.clamp(0, 100)
}

pub fn smelt_seconds(upgrades: &[DisciplineUpgrade]) -> f64 {
    (SMELT_SECONDS * (1.0 - 0.08 * rank_of(upgrades, UPG_SMELT_OVERCLOCK) as f64))
        .max(MIN_SMELT_SECONDS)
}

pub fn bars_per_batch(upgrades: &[DisciplineUpgrade]) -> i64 {
    BARS_PER_BATCH + rank_of(upgrades, UPG_SMELT_MASS) as i64
}

pub fn ore_per_batch(upgrades: &[DisciplineUpgrade]) -> i64 {
    (ORE_PER_BATCH - rank_of(upgrades, UPG_SMELT_YIELD) as i64).max(MIN_ORE_PER_BATCH)
}

pub fn coal_per_batch(upgrades: &[DisciplineUpgrade]) -> i64 {
    (COAL_PER_BATCH - rank_of(upgrades, UPG_SMELT_COAL) as i64).max(MIN_COAL_PER_BATCH)
}

pub fn furnace_bays(upgrades: &[DisciplineUpgrade]) -> i32 {
    1 + rank_of(upgrades, UPG_SMELT_EXPANSION)
}

pub fn automated_batches(upgrades: &[DisciplineUpgrade]) -> i32 {
    rank_of(upgrades, UPG_SMELT_AUTOMATION)
}

pub fn automation_unlocked(upgrades: &[DisciplineUpgrade]) -> bool {
    rank_of(upgrades, UPG_SMELT_AUTOMATION) > 0
}

pub fn merge_ratio(from_tier: i32, merge_upgrades: &[DisciplineUpgrade]) -> i64 {
    let base = (MERGE_BASE_RATIO + (from_tier - 1)).min(MERGE_RATIO_CAP);
    let compression = rank_of(merge_upgrades, UPG_MERGE_COMPRESSION);
    let precision = rank_of(merge_upgrades, UPG_MERGE_PRECISION) / 2;
    (base - compression - precision).max(MERGE_INPUT_FLOOR) as i64
}

pub fn merge_ceiling(merge_upgrades: &[DisciplineUpgrade]) -> i32 {
    let research = rank_of(merge_upgrades, UPG_MERGE_RESEARCH);
    (BASE_MERGE_CEILING + MERGE_CEILING_PER_RANK * research).clamp(2, max_bar_tier())
}

pub fn merge_batch_options(merge_upgrades: &[DisciplineUpgrade]) -> Vec<i32> {
    let rank = rank_of(merge_upgrades, UPG_MERGE_BATCH);
    let mut out = vec![1];
    if rank >= 1 {
        out.push(10);
    }
    if rank >= 2 {
        out.push(100);
    }
    if rank >= 3 {
        out.push(MAX_MERGE_BATCH);
    }
    out
}

pub fn merges_per_automation_pass(merge_upgrades: &[DisciplineUpgrade]) -> i32 {
    let automation = rank_of(merge_upgrades, UPG_MERGE_AUTOMATION);
    if automation <= 0 {
        return 0;
    }
    let capacity = rank_of(merge_upgrades, UPG_MERGE_CAPACITY);
    automation + 2 * capacity
}

pub fn merge_automation_unlocked(merge_upgrades: &[DisciplineUpgrade]) -> bool {
    rank_of(merge_upgrades, UPG_MERGE_AUTOMATION) > 0
}

/// Whole merges the stock supports at `tier`, never above the batch request or the ceiling.
pub fn affordable_merges(
    available: i64,
    tier: i32,
    merge_upgrades: &[DisciplineUpgrade],
    ceiling: i32,
    requested: i32,
    reserve_pct: i32,
) -> i32 {
    if tier < 1 || tier + 1 > ceiling || tier + 1 > max_bar_tier() {
        return 0;
    }
    let ratio = merge_ratio(tier, merge_upgrades);
    if ratio < MERGE_INPUT_FLOOR as i64 {
        return 0;
    }
    let usable = if reserve_pct <= 0 {
        available
    } else {
        available * (100 - reserve_pct.clamp(0, 100)) as i64 / 100
    };
    let fits = usable / ratio;
    fits.min(requested.max(0) as i64).clamp(0, i32::MAX as i64) as i32
}
