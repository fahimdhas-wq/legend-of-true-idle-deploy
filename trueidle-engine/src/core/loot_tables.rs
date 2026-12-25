// loot_tables.rs — drop tables and tier mapping (Rust port of Kotlin LootTables)

use crate::core::stage_hierarchy;
use crate::core::tier_config;
use rand::Rng;

pub const EQUIPMENT_DROP_SHARE: f64 = 0.35;

pub fn base_equipment_tier_for_floor(floor: i32) -> i32 {
    let clamped = floor.max(1).min(stage_hierarchy::FLOORS);
    (((clamped - 1) as f64 / (stage_hierarchy::FLOORS - 1) as f64) * (tier_config::SIZE - 1) as f64)
        .floor() as i32
        + 1
        .max(1)
        .min(tier_config::SIZE)
}

pub fn roll_equipment_tier(floor: i32, stage_tier: stage_hierarchy::Tier, rng: &mut impl Rng) -> i32 {
    let base = base_equipment_tier_for_floor(floor);
    let delta = match stage_tier {
        stage_hierarchy::Tier::Encounter => {
            let roll = rng.gen::<f64>();
            if roll < 0.20 {
                1
            } else if roll < 0.30 && floor > 1 {
                -1
            } else {
                0
            }
        }
        stage_hierarchy::Tier::ZoneBoss => {
            if rng.gen::<f64>() < 0.25 { 2 } else { 1 }
        }
        stage_hierarchy::Tier::SectorGuardian => {
            if rng.gen::<f64>() < 0.25 { 3 } else { 2 }
        }
        stage_hierarchy::Tier::FloorGuardian => {
            if rng.gen::<f64>() < 0.25 { 4 } else { 3 }
        }
    };
    (base + delta).max(1).min(tier_config::SIZE)
}

pub fn material_band_index(floor: i32) -> i32 {
    let clamped = floor.max(1).min(stage_hierarchy::FLOORS);
    ((clamped - 1) / 5).max(0).min(19)
}

pub fn ore_for_floor(floor: i32, rng: Option<&mut impl Rng>) -> String {
    let base = material_band_index(floor);
    let idx = match rng {
        Some(r) => {
            let roll = r.gen::<f64>();
            let shifted = if roll < 0.10 && base > 0 {
                base - 1
            } else if roll >= 0.90 && base < 19 {
                base + 1
            } else {
                base
            };
            shifted.max(0).min(19) as usize
        }
        None => base.max(0).min(19) as usize,
    };
    ORE_NAMES[idx].to_string()
}

pub fn herb_for_floor(floor: i32, rng: Option<&mut impl Rng>) -> String {
    let base = material_band_index(floor);
    let idx = match rng {
        Some(r) => {
            let roll = r.gen::<f64>();
            let shifted = if roll < 0.10 && base > 0 {
                base - 1
            } else if roll >= 0.90 && base < 19 {
                base + 1
            } else {
                base
            };
            shifted.max(0).min(19) as usize
        }
        None => base.max(0).min(19) as usize,
    };
    HERB_NAMES[idx].to_string()
}

pub fn boss_bonus_material_count(stage_tier: stage_hierarchy::Tier) -> i32 {
    match stage_tier {
        stage_hierarchy::Tier::Encounter => 0,
        stage_hierarchy::Tier::ZoneBoss => 1,
        stage_hierarchy::Tier::SectorGuardian => 2,
        stage_hierarchy::Tier::FloorGuardian => 3,
    }
}

pub fn create_equipment_item(
    id: String,
    slot: &str,
    tier: i32,
    count: f64,
) -> crate::model::InventoryItem {
    let clamped_tier = tier.max(1).min(tier_config::SIZE);
    let canonical_slot = crate::core::equipment::canonical_slot(slot);
    let is_wep = crate::core::equipment::is_weapon(&canonical_slot);
    let atk = if is_wep { clamped_tier as f64 * 12.0 } else { 0.0 };
    let def = if !is_wep { clamped_tier as f64 * 8.0 } else { 0.0 };
    let vit = if !is_wep { clamped_tier as f64 * 4.0 } else { 0.0 };
    let name = crate::core::equipment::canonical_name_for(&canonical_slot, clamped_tier);
    let stat_desc = if is_wep {
        format!("+{} ATK", atk as i64)
    } else {
        format!("+{} DEF, +{} VIT", def as i64, vit as i64)
    };
    crate::model::InventoryItem {
        id,
        name,
        category: "Equipment".into(),
        count: count.max(1.0),
        tier: clamped_tier,
        slot: canonical_slot.to_string(),
        stat_desc,
        sell_value: clamped_tier as i64 * 35,
        is_equipped: false,
        atk,
        def,
        vit,
        stars: 0,
    }
}

const ORE_NAMES: &[&str] = &[
    "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
    "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
    "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
    "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];

/// Kotlin ItemCatalog.HERBS.indexOf (0-based, -1 when unknown).
pub fn herb_index(name: &str) -> i32 {
    HERB_NAMES.iter().position(|h| *h == name).map(|i| i as i32).unwrap_or(-1)
}

pub fn ore_index(name: &str) -> i32 {
    ORE_NAMES.iter().position(|o| *o == name).map(|i| i as i32).unwrap_or(-1)
}

const HERB_NAMES: &[&str] = &[
    "Healing Herb", "Lesser Healing Herb", "Mana Herb", "Antidote Herb", "Vitality Herb",
    "Spirit Grass", "Moonshade Herb", "Sunroot Herb", "Silverleaf Herb", "Windwhisper Grass",
    "Bloodroot", "Frostbloom", "Emberleaf", "Dreamer's Sage", "Golden Ginseng",
    "Moonlight Blossom", "Sacred Lotus", "Mandrake Root", "Spiritbloom", "Worldtree Leaf",
];
