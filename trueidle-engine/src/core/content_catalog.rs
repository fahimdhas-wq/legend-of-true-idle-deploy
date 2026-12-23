// content_catalog.rs — forge recipe catalog (Rust port of Kotlin core/ContentCatalog RECIPES_BY_GROUP).

use crate::core::{equipment, forging_catalog, tier_config, training_caps};

pub fn is_weapon(slot: &str) -> bool {
    equipment::is_weapon(slot)
}
use crate::model::{DisciplineUpgrade, GameState, TrainingNode};

pub struct ForgeRecipe {
    pub name: String,
    pub tier: i32,
    pub slot: String,
    pub req_bar: String,
    pub req_qty: i64,
    pub stat_preview: String,
}

fn base_req_qty(tier: i32) -> i64 {
    if tier == 1 {
        5
    } else if tier == 2 {
        15
    } else if tier == 3 {
        40
    } else if tier == 4 {
        120
    } else if tier == 5 {
        500
    } else if tier <= 10 {
        1_000 * (tier - 4) as i64 * 2
    } else if tier <= 20 {
        50_000 * (tier - 9) as i64 * 3
    } else if tier <= 35 {
        5_000_000 * (tier - 19) as i64 * 2
    } else if tier <= 50 {
        500_000_000 * (tier - 34) as i64 * 2
    } else if tier <= 70 {
        50_000_000_000 * (tier - 49) as i64 * 3
    } else {
        (5_000_000_000_000_i64 * (tier - 69).max(1) as i64 * 4).max(20_000_000_000_000)
    }
}

fn family_for_tier(tier: i32) -> &'static str {
    if tier <= 6 {
        "Recon"
    } else if tier <= 15 {
        "Tactical"
    } else if tier <= 24 {
        "Juggernaut"
    } else if tier <= 34 {
        "Flux"
    } else if tier <= 49 {
        "Phase"
    } else if tier <= 69 {
        "Sovereign"
    } else {
        "Apex"
    }
}

fn slot_label(slot: &str) -> &'static str {
    match slot {
        "Rifle" => "Carbine",
        "Sidearm" => "Vulcan",
        "Blade" => "Blade",
        "Visor" => "Visor",
        "Vest" => "Vest",
        "Grips" => "Grips",
        "Pants" => "Pants",
        "Boots" => "Boots",
        "Duster" => "Duster",
        "Rig" => "Rig",
        "Node I" => "Node I",
        "Node II" => "Node II",
        "Node III" => "Node III",
        _ => "Gear",
    }
}

/// Deterministic generated name (mirrors TS canonicalNameFor; the authored catalogue table is not ported yet).
pub fn canonical_name_for(slot: &str, tier: i32) -> String {
    let canonical = equipment::canonical_slot(slot);
    let safe_tier = tier.clamp(1, tier_config::SIZE);
    let mark = ["I", "II", "III", "IV", "V", "VI"][(safe_tier - 1) as usize % 6];
    format!("{} {} MK-{}", family_for_tier(safe_tier), slot_label(canonical), mark)
}

pub fn recipe_for(slot: &str, tier: i32) -> Option<ForgeRecipe> {
    let canonical = equipment::canonical_slot(slot);
    if !equipment::GROUPS.contains(&canonical) {
        return None;
    }
    let safe_tier = tier.clamp(1, tier_config::SIZE);
    let ore_idx = (((safe_tier - 1) * forging_catalog::ORES.len() as i32) / tier_config::SIZE)
        .clamp(0, forging_catalog::ORES.len() as i32 - 1) as usize;
    let req_bar = forging_catalog::bar_name(forging_catalog::ORES[ore_idx]);
    let req_qty = (base_req_qty(safe_tier) + forging_catalog::ORE_PER_BATCH - 1)
        / forging_catalog::ORE_PER_BATCH;
    let stat_preview = if equipment::is_weapon(canonical) {
        format!("+{} ATK", safe_tier * 12)
    } else {
        format!("+{} DEF, +{} VIT", safe_tier * 8, safe_tier * 4)
    };
    Some(ForgeRecipe {
        name: canonical_name_for(canonical, safe_tier),
        tier: safe_tier,
        slot: canonical.to_string(),
        req_bar,
        req_qty,
        stat_preview,
    })
}

/// Kotlin ContentCatalog.normalizeNode: clamp rank/level, cap maxLevel, set next price.
pub fn normalize_node(node: &TrainingNode) -> TrainingNode {
    let cap = training_caps::max_level(&node.id);
    let per_rank = training_caps::levels_per_rank(&node.id);
    let (rank, level) = if per_rank > 0 {
        let stored_total = node.rank.clamp(0, training_caps::MAX_RANK) as i64 * per_rank as i64
            + node.level.max(0) as i64;
        let total = stored_total.clamp(0, training_caps::max_total_level(&node.id) as i64);
        let rank = (total / per_rank as i64) as i32;
        let rank = rank.min(training_caps::MAX_RANK);
        let level = (total - rank as i64 * per_rank as i64) as i32;
        (rank, level.clamp(0, cap))
    } else {
        (0, node.level.clamp(0, cap))
    };
    let mut normalized = node.clone();
    normalized.max_level = cap;
    normalized.rank = rank;
    normalized.level = level;
    let expected = training_caps::next_price(&normalized.id, training_caps::total_level(&normalized.id, rank, level));
    if normalized.cost_gold != expected {
        normalized.cost_gold = expected;
    }
    normalized
}

fn upg(id: &str, name: &str, desc: &str, cost: i64, currency: &str) -> DisciplineUpgrade {
    DisciplineUpgrade {
        id: id.into(), name: name.into(), description: desc.into(),
        rank: 0, base_cost: cost, cost_currency: currency.into(),
        ..Default::default()
    }
}

/// Kotlin ContentCatalog.EXTRA_NECRO_UPGRADES / EXTRA_BEAST_UPGRADES.
pub fn extra_necro_upgrades() -> Vec<DisciplineUpgrade> {
    vec![
        upg("necro_dps", "Grave Momentum", "+10% Reanimation Corps DPS per rank", 80, "BONE"),
        upg("necro_xp_boost", "Necrotic Catalyst", "+25% Minion battle XP gain per rank", 100, "BONE"),
        upg("necro_capacity", "Tomb Expansion", "+50 Max minion army capacity per rank", 150, "BONE"),
    ]
}

pub fn extra_beast_upgrades() -> Vec<DisciplineUpgrade> {
    vec![
        upg("beast_vitality", "Primal Constitution", "+25% Companion beast Max HP per rank", 250, "GOLD"),
        upg("beast_xp_boost", "Alpha Mentorship", "+25% Companion beast battle XP gain per rank", 300, "GOLD"),
        upg("beast_crit", "Savage Claws", "+5% Companion beast Critical Strike chance per rank", 350, "GOLD"),
    ]
}

fn merge_upgrades(list: &mut Vec<DisciplineUpgrade>, extras: Vec<DisciplineUpgrade>) {
    for extra in extras {
        if !list.iter().any(|u| u.id == extra.id) {
            list.push(extra);
        }
    }
}

/// Kotlin ContentCatalog.reconcile (the parts whose catalog lives in Rust).
/// Extras merge by id; training nodes are normalized against canonical caps and prices.
/// Base default lists for an empty save come from StateSanitizer, not from here.
pub fn reconcile_state(state: &mut GameState) {
    merge_upgrades(&mut state.necro.upgrades, extra_necro_upgrades());
    merge_upgrades(&mut state.beasts.upgrades, extra_beast_upgrades());
    for id in ["phoenix_protocol", "void_pulse"] {
        if !state.talent.active_talents.iter().any(|t| t.id == id) {
            if let Some(def) = crate::engine::talent_system::default_active_talents().into_iter().find(|t| t.id == id) {
                state.talent.active_talents.push(def);
            }
        }
    }
    if !state.talent.struggle_talents.iter().any(|t| t.id == "struggle_shield") {
        if let Some(def) = crate::engine::talent_system::default_struggle_talents().into_iter().find(|t| t.id == "struggle_shield") {
            state.talent.struggle_talents.push(def);
        }
    }
    state.training.nodes = state.training.nodes.iter().map(normalize_node).collect();
}

/// Shared helpers used by forge paths and dev_tools.
pub fn stat_desc_for(slot: &str, tier: i32) -> String {
    let safe_tier = tier.clamp(1, tier_config::SIZE);
    if equipment::is_weapon(slot) {
        format!("+{} ATK", safe_tier * 12)
    } else {
        format!("+{} DEF, +{} VIT", safe_tier * 8, safe_tier * 4)
    }
}

pub fn default_gear_name(slot: &str) -> String {
    canonical_name_for(slot, 1)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn normalize_node_clamps_and_reprices() {
        let bad = TrainingNode { id: "str_bonus".into(), name: "x".into(), stat: "STR".into(), rank: 99, level: 5_000_000, max_level: 1, cost_gold: 0 };
        let n = normalize_node(&bad);
        assert_eq!(n.max_level, training_caps::max_level("str_bonus"));
        assert!(n.cost_gold > 0);
        assert!(n.level <= n.max_level);
        assert!(n.rank <= training_caps::MAX_RANK);
        // max_level should be 1_000_000 for str_bonus
        assert_eq!(n.max_level, 1_000_000);
}

    #[test]
    fn stat_desc_for_mirrors_forge_preview() {
        let sword = stat_desc_for("Blade", 5);
        assert_eq!(sword, "+60 ATK");
        let vest = stat_desc_for("Vest", 5);
        assert_eq!(vest, "+40 DEF, +20 VIT");
        let apex = stat_desc_for("Blade", tier_config::SIZE);
        assert_eq!(apex, format!("+{} ATK", tier_config::SIZE * 12));
    }

    #[test]
    fn default_gear_name_is_deterministic() {
        let first = default_gear_name("Blade");
        let second = default_gear_name("Blade");
        assert_eq!(first, second);
        assert!(first.starts_with("Recon Blade MK-"));
    }
}
