// equipment.rs — equipment slot helpers (Rust port of Kotlin Equipment)

use crate::model::InventoryItem;

pub const SLOT_RIFLE: &str = "Rifle";
pub const SLOT_SIDEARM: &str = "Sidearm";
pub const SLOT_BLADE: &str = "Blade";
pub const SLOT_VISOR: &str = "Visor";
pub const SLOT_VEST: &str = "Vest";
pub const SLOT_GRIPS: &str = "Grips";
pub const SLOT_PANTS: &str = "Pants";
pub const SLOT_BOOTS: &str = "Boots";
pub const SLOT_DUSTER: &str = "Duster";
pub const SLOT_RIG: &str = "Rig";
pub const SLOT_NODE_I: &str = "Node I";
pub const SLOT_NODE_II: &str = "Node II";
pub const SLOT_NODE_III: &str = "Node III";
pub const SLOT_WEAPON: &str = "Weapon";
pub const SLOT_ARMOR: &str = "Armor";
pub const SLOT_RING: &str = "Ring";
pub const SLOT_AMULET: &str = "Amulet";

pub const WEAPON_SLOTS: &[&str] = &[SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE];
pub const ARMOR_SLOTS: &[&str] = &[
    SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS, SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG,
];
pub const NODE_SLOTS: &[&str] = &[SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III];
pub const GROUPS: &[&str] = &[
    SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III, SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE,
    SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS, SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG,
];
pub const SLOTS: &[&str] = &[
    SLOT_RIFLE, SLOT_SIDEARM, SLOT_BLADE, SLOT_VISOR, SLOT_VEST, SLOT_GRIPS, SLOT_PANTS,
    SLOT_BOOTS, SLOT_DUSTER, SLOT_RIG, SLOT_NODE_I, SLOT_NODE_II, SLOT_NODE_III,
];

pub fn canonical_slot(slot: &str) -> &str {
    match slot {
        SLOT_WEAPON => SLOT_RIFLE,
        SLOT_ARMOR => SLOT_VEST,
        SLOT_RING => SLOT_NODE_I,
        SLOT_AMULET => SLOT_NODE_II,
        _ => slot,
    }
}

pub fn is_weapon(slot: &str) -> bool {
    WEAPON_SLOTS.contains(&slot) || slot == SLOT_WEAPON
}

pub fn is_armor_or_node(slot: &str) -> bool {
    ARMOR_SLOTS.contains(&slot) || NODE_SLOTS.contains(&slot) || slot == SLOT_ARMOR || slot == SLOT_RING || slot == SLOT_AMULET
}

pub fn canonical_name_for(slot: &str, tier: i32) -> String {
    match slot {
        SLOT_RIFLE => format!("Item Rifle T{}", tier),
        SLOT_SIDEARM => format!("Item Sidearm T{}", tier),
        SLOT_BLADE => format!("Item Blade T{}", tier),
        SLOT_VISOR => format!("Item Visor T{}", tier),
        SLOT_VEST => format!("Item Vest T{}", tier),
        SLOT_GRIPS => format!("Item Grips T{}", tier),
        SLOT_PANTS => format!("Item Pants T{}", tier),
        SLOT_BOOTS => format!("Item Boots T{}", tier),
        SLOT_DUSTER => format!("Item Duster T{}", tier),
        SLOT_RIG => format!("Item Rig T{}", tier),
        SLOT_NODE_I => format!("Item Node I T{}", tier),
        SLOT_NODE_II => format!("Item Node II T{}", tier),
        SLOT_NODE_III => format!("Item Node III T{}", tier),
        _ => format!("Item T{}", tier),
    }
}

pub fn pick_best_candidate(slot: &str, candidates: &[crate::model::InventoryItem]) -> Option<crate::model::InventoryItem> {
    candidates
        .iter()
        .max_by(|a, b| {
            let score_a = if is_weapon(slot) {
                base_attack(a)
            } else {
                base_defense(a) + base_vit(a)
            };
            let score_b = if is_weapon(slot) {
                base_attack(b)
            } else {
                base_defense(b) + base_vit(b)
            };
            score_a.partial_cmp(&score_b).unwrap_or(std::cmp::Ordering::Equal)
                .then(a.tier.cmp(&b.tier))
                .then(a.stars.cmp(&b.stars))
                .then(a.is_equipped.cmp(&b.is_equipped))
        })
        .cloned()
}

/// Kotlin EquipmentMerger.cleanName: strip grade prefix, tier bracket/word, duplicate words.
pub fn clean_name(name: &str, slot: &str) -> String {
    let mut clean = name.to_string();
    let prefix_count = 34_usize.min(crate::core::tier_config::SIZE as usize);
    for i in 0..prefix_count {
        let Some(id) = crate::core::tier_config::id_at(i as i32) else { break };
        let prefix = format!("{} ", id);
        if clean.starts_with(&prefix) {
            clean = clean[prefix.len()..].trim().to_string();
            break;
        }
    }
    if clean.contains('[') {
        // Strip a leading [T<digits>] bracket and the space after it.
        if let Some(rest) = clean.strip_prefix('[') {
            if let Some(end) = rest.find(']') {
                let inner = &rest[..end];
                if inner.len() >= 2 && inner.starts_with('T') && inner[1..].chars().all(|c| c.is_ascii_digit()) {
                    clean = rest[end + 1..].trim_start().to_string();
                }
            }
        }
    }
    if clean.starts_with("Tier") {
        let rest = &clean[4..];
        let trimmed = rest.trim_start();
        let digits: String = trimmed.chars().take_while(|c| c.is_ascii_digit()).collect();
        if !digits.is_empty() {
            let after = &trimmed[digits.len()..];
            if let Some(stripped) = after.strip_prefix(' ') {
                clean = stripped.trim_start().to_string();
            } else {
                clean = after.to_string();
            }
        }
    }
    if !clean.is_empty() {
        let words: Vec<&str> = clean.split_whitespace().collect();
        let mut out: Vec<&str> = Vec::new();
        for word in words {
            if out.last().map(|w| w.eq_ignore_ascii_case(word)).unwrap_or(false) {
                continue;
            }
            out.push(word);
        }
        clean = out.join(" ");
    }
    if clean.trim().is_empty() {
        clean = if slot.trim().is_empty() { "Equipment".to_string() } else { slot.to_string() };
    }
    clean
}

/// Kotlin EquipmentMerger.dismantleUnitValue.
pub fn dismantle_unit_value(item: &InventoryItem) -> i64 {
    let base = if item.sell_value > 0 { item.sell_value } else { item.tier as i64 * 35 };
    let mult = 1.0 + 0.50 * item.stars.max(0) as f64;
    ((base as f64 * mult) as i64).max(10)
}

fn base_attack(item: &crate::model::InventoryItem) -> f64 {
    if item.atk > 0.0 {
        item.atk * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else if is_weapon(&item.slot) {
        item.tier as f64 * 12.0 * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else {
        0.0
    }
}

fn base_defense(item: &crate::model::InventoryItem) -> f64 {
    if item.def > 0.0 {
        item.def * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else if is_armor_or_node(&item.slot) {
        item.tier as f64 * 8.0 * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else {
        0.0
    }
}

fn base_vit(item: &crate::model::InventoryItem) -> f64 {
    item.vit * (1.0 + 0.25 * item.stars.max(0) as f64)
}
