// economy_system.rs — Rust port of Kotlin engine/EconomySystem.kt state actions.

use crate::core::{equipment, tier_config};
use crate::engine::potion_system;
use crate::core::saturating_math::{saturating_add, saturating_mul};
use crate::model::{GameState, InventoryItem, LogEntry};

fn push_log(state: &mut GameState, log_type: &str, text: String) {
    let id = state.meta.next_id;
    state.meta.next_id += 1;
    state.logs.push(LogEntry {
        id,
        text,
        log_type: log_type.to_string(),
        timestamp_ms: 0,
    });
    if state.logs.len() > 40 {
        let drain = state.logs.len() - 40;
        state.logs.drain(0..drain);
    }
}

fn is_equipment_item(item: &InventoryItem) -> bool {
    item.category.eq_ignore_ascii_case("Equipment") || matches!(item.category.as_str(), "Weapon" | "Armor" | "Accessory")
}

fn canonical_of(item: &InventoryItem) -> String {
    equipment::canonical_slot(item.slot.as_str()).to_string()
}

fn add_equipment(inventory: &mut Vec<InventoryItem>, item: InventoryItem) {
    if !item.is_equipped {
        if let Some(existing) = inventory.iter_mut().find(|i| {
            !i.is_equipped
                && is_equipment_item(i)
                && i.name.eq_ignore_ascii_case(&item.name)
                && i.tier == item.tier
                && i.stars == item.stars
                && canonical_of(i).eq_ignore_ascii_case(&canonical_of(&item))
        }) {
            existing.count += item.count;
            return;
        }
    }
    inventory.push(item);
}

fn resolve_active_weapon_slot(state: &GameState) -> Option<String> {
    let active = equipment::canonical_slot(&state.player.active_weapon_slot).to_string();
    let has_equipped = |slot: &str| {
        state.inventory.iter().any(|i| {
            i.is_equipped && is_equipment_item(i) && canonical_of(i).eq_ignore_ascii_case(slot)
        })
    };
    if equipment::is_weapon(&active) && has_equipped(&active) {
        return Some(active);
    }
    for slot in equipment::WEAPON_SLOTS {
        if has_equipped(slot) {
            return Some((*slot).to_string());
        }
    }
    None
}

/// Kotlin EconomySystem.sellItem. Returns true when a sale happened.
pub fn sell_item(state: &mut GameState, item_id: &str, count: i32) -> bool {
    let Some(idx) = state.inventory.iter().position(|i| i.id == item_id) else {
        return false;
    };
    let item = state.inventory[idx].clone();
    if item.is_equipped {
        push_log(state, "system", format!("SALE REFUSED: {} is equipped.", item.name));
        return false;
    }
    let actual = (count as f64).clamp(1.0, item.count);
    let gold = (actual * item.sell_value as f64) as i64;
    if item.count > actual {
        state.inventory[idx].count = item.count - actual;
    } else {
        state.inventory.remove(idx);
    }
    state.player.gold = saturating_add(state.player.gold, gold);
    push_log(
        state,
        "gain",
        format!("ITEM SOLD: {:.0} x {} for +{} CREDITS.", actual.floor(), item.name, gold),
    );
    true
}

/// Kotlin EconomySystem.equipItem: potions redirect to usePotion; equipment swaps per slot.
pub fn equip_item(state: &mut GameState, item_id: &str) -> bool {
    let Some(idx) = state.inventory.iter().position(|i| i.id == item_id) else {
        return false;
    };
    let item = state.inventory[idx].clone();
    if item.category.eq_ignore_ascii_case("Potion") {
        return potion_system::apply(state, &item.name);
    }
    if !is_equipment_item(&item) || item.slot.trim().is_empty() {
        return false;
    }
    let canonical = canonical_of(&item);
    for other in state.inventory.iter_mut() {
        if is_equipment_item(other)
            && canonical_of(other).eq_ignore_ascii_case(&canonical)
            && other.is_equipped
        {
            other.is_equipped = false;
        }
    }
    if item.count > 1.0 {
        state.inventory[idx].count = item.count - 1.0;
        state.inventory[idx].is_equipped = false;
        let id = format!("eq_{}", state.meta.next_id);
        state.meta.next_id += 1;
        let mut worn = item.clone();
        worn.id = id;
        worn.count = 1.0;
        worn.is_equipped = true;
        state.inventory.push(worn);
    } else {
        state.inventory[idx].is_equipped = true;
    }
    if equipment::is_weapon(&canonical) {
        state.player.active_weapon_slot = canonical.clone();
    }
    if !state
        .automation
        .manual_equip_slots
        .iter()
        .any(|s| s.eq_ignore_ascii_case(&canonical))
    {
        state.automation.manual_equip_slots.push(canonical);
    }
    push_log(
        state,
        "system",
        format!("GEAR EQUIPPED: {} -> {}.", item.name.to_uppercase(), item.slot),
    );
    true
}

/// Kotlin EconomySystem.unequipItem.
pub fn unequip_item(state: &mut GameState, item_id: &str) -> bool {
    let Some(idx) = state.inventory.iter().position(|i| i.id == item_id) else {
        return false;
    };
    if !state.inventory[idx].is_equipped {
        return false;
    }
    let item = state.inventory[idx].clone();
    state.inventory[idx].is_equipped = false;
    if let Some(next_active) = resolve_active_weapon_slot(state) {
        state.player.active_weapon_slot = next_active;
    }
    let canonical = canonical_of(&item);
    if !state
        .automation
        .manual_equip_slots
        .iter()
        .any(|s| s.eq_ignore_ascii_case(&canonical))
    {
        state.automation.manual_equip_slots.push(canonical);
    }
    push_log(state, "system", format!("GEAR UNEQUIPPED: {}.", item.name.to_uppercase()));
    true
}

/// Kotlin EconomySystem.setActiveWeaponSlot: switches only to an equipped weapon.
pub fn set_active_weapon_slot(state: &mut GameState, slot: &str) -> bool {
    let canonical = equipment::canonical_slot(slot).to_string();
    if !equipment::is_weapon(&canonical) {
        return false;
    }
    let Some(weapon) = state.inventory.iter().find(|i| {
        i.is_equipped && is_equipment_item(i) && canonical_of(i).eq_ignore_ascii_case(&canonical)
    }) else {
        return false;
    };
    if state.player.active_weapon_slot.eq_ignore_ascii_case(&canonical) {
        return false;
    }
    let weapon_name = weapon.name.clone();
    state.player.active_weapon_slot = canonical;
    push_log(state, "system", format!("WEAPON DRAWN: {}.", weapon_name.to_uppercase()));
    true
}

pub fn set_hp_auto_threshold(state: &mut GameState, pct: i32) {
    state.potion_settings.hp_auto_threshold_pct = pct.clamp(0, 100);
}

pub fn set_mp_auto_threshold(state: &mut GameState, pct: i32) {
    state.potion_settings.mp_auto_threshold_pct = pct.clamp(0, 100);
}

/// Kotlin EconomySystem.selectHpPotion: unknown names are ignored.
pub fn select_hp_potion(state: &mut GameState, name: &str) -> bool {
    if crate::core::item_catalog::potion(name).is_none() {
        return false;
    }
    state.potion_settings.selected_hp_potion = name.to_string();
    true
}

/// Kotlin EconomySystem.selectMpPotion: unknown names are ignored.
pub fn select_mp_potion(state: &mut GameState, name: &str) -> bool {
    if crate::core::item_catalog::potion(name).is_none() {
        return false;
    }
    state.potion_settings.selected_mp_potion = name.to_string();
    true
}

/// Kotlin EconomySystem.autoEquipBestGear: equips the best candidate per slot.
pub fn auto_equip_best_gear(state: &mut GameState, respect_manual_slots: bool) -> bool {
    let overrides: Vec<String> = if respect_manual_slots {
        state.automation.manual_equip_slots.iter().map(|s| s.to_lowercase()).collect()
    } else {
        vec![]
    };
    let mut changed = false;
    for slot in equipment::SLOTS {
        if overrides.iter().any(|s| s == &slot.to_lowercase()) {
            continue;
        }
        let candidates: Vec<InventoryItem> = state
            .inventory
            .iter()
            .filter(|i| is_equipment_item(i) && canonical_of(i).eq_ignore_ascii_case(slot))
            .cloned()
            .collect();
        if candidates.is_empty() {
            continue;
        }
        let Some(best) = equipment::pick_best_candidate(slot, &candidates) else {
            continue;
        };
        if best.is_equipped {
            continue;
        }
        let Some(best_idx) = state.inventory.iter().position(|i| i.id == best.id) else {
            continue;
        };
        for (i, item) in state.inventory.iter_mut().enumerate() {
            if i != best_idx && is_equipment_item(item)
                && canonical_of(item).eq_ignore_ascii_case(slot)
                && item.is_equipped
            {
                item.is_equipped = false;
            }
        }
        let chosen = state.inventory[best_idx].clone();
        if chosen.count > 1.0 {
            state.inventory[best_idx].count = chosen.count - 1.0;
            state.inventory[best_idx].is_equipped = false;
            let id = format!("eq_{}", state.meta.next_id);
            state.meta.next_id += 1;
            let mut worn = chosen;
            worn.id = id;
            worn.count = 1.0;
            worn.is_equipped = true;
            state.inventory.push(worn);
        } else {
            state.inventory[best_idx].is_equipped = true;
        }
        changed = true;
    }
    if changed {
        if let Some(resolved) = resolve_active_weapon_slot(state) {
            state.player.active_weapon_slot = resolved;
        }
        push_log(state, "system", "AUTO-EQUIP: best available gear equipped.".into());
    }
    if !respect_manual_slots && !state.automation.manual_equip_slots.is_empty() {
        state.automation.manual_equip_slots.clear();
    }
    changed
}

/// Kotlin EconomySystem.dismantleEquipment. Returns gold earned, or None when no target.
pub fn dismantle_equipment(state: &mut GameState, item_id: &str, count: i32) -> Option<i64> {
    let target = state
        .inventory
        .iter()
        .find(|i| i.id == item_id && !i.is_equipped && is_equipment_item(i))?
        .clone();
    let clean_target_name = equipment::clean_name(&target.name, &target.slot);
    let mut remaining = count.max(1);
    let mut total_coins: i64 = 0;
    let mut total_removed = 0;
    for item in state.inventory.iter_mut() {
        if remaining <= 0 {
            break;
        }
        if item.is_equipped || !is_equipment_item(item) {
            continue;
        }
        if item.tier != target.tier
            || !item.slot.eq_ignore_ascii_case(&target.slot)
            || item.stars != target.stars
            || !equipment::clean_name(&item.name, &item.slot).eq_ignore_ascii_case(&clean_target_name)
        {
            continue;
        }
        let available = (item.count as i32).max(1);
        let take = remaining.min(available);
        let unit = equipment::dismantle_unit_value(item);
        total_coins = saturating_add(total_coins, saturating_mul(unit, take as i64));
        total_removed += take;
        remaining -= take;
        if available > take {
            item.count -= take as f64;
        } else {
            item.count = 0.0;
        }
    }
    state.inventory.retain(|i| i.count > 0.0);
    state.player.gold = saturating_add(state.player.gold, total_coins);
    let star_text = if target.stars > 0 { format!(" {}★", target.stars) } else { String::new() };
    push_log(
        state,
        "gain",
        format!(
            "DISMANTLED: {}x {} [T{}{}] for +{} CREDITS.",
            total_removed, clean_target_name, target.tier, star_text, total_coins
        ),
    );
    Some(total_coins)
}

/// Kotlin EconomySystem.dismantleAllUnequipped.
pub fn dismantle_all_unequipped(state: &mut GameState) -> i64 {
    let unequipped: Vec<InventoryItem> = state
        .inventory
        .iter()
        .filter(|i| !i.is_equipped && is_equipment_item(i))
        .cloned()
        .collect();
    if unequipped.is_empty() {
        push_log(state, "system", "DISMANTLE: No unequipped gear in inventory.".into());
        return 0;
    }
    let mut total_coins: i64 = 0;
    let mut total_items = 0;
    for item in &unequipped {
        let c = (item.count as i32).max(1);
        total_coins = saturating_add(
            total_coins,
            saturating_mul(equipment::dismantle_unit_value(item), c as i64),
        );
        total_items += c;
    }
    state.inventory.retain(|i| i.is_equipped || !is_equipment_item(i));
    state.player.gold = saturating_add(state.player.gold, total_coins);
    push_log(
        state,
        "gain",
        format!(
            "TACTICAL SALVAGE: Dismantled {} unequipped items for +{} CREDITS.",
            total_items, total_coins
        ),
    );
    total_coins
}

fn merged_item(state: &mut GameState, sample: &InventoryItem, new_tier: i32, count: f64, clean: &str) -> InventoryItem {
    let is_wep = equipment::is_weapon(&sample.slot);
    let base_atk = if is_wep { new_tier as f64 * 12.0 } else { 0.0 };
    let base_def = if !is_wep { new_tier as f64 * 8.0 } else { 0.0 };
    let base_vit = if !is_wep { new_tier as f64 * 4.0 } else { 0.0 };
    let stat_desc = if is_wep {
        format!("+{} ATK", base_atk as i64)
    } else {
        format!("+{} DEF, +{} VIT", base_def as i64, base_vit as i64)
    };
    let id = format!("merge_{}", state.meta.next_id);
    state.meta.next_id += 1;
    InventoryItem {
        id,
        name: clean.to_string(),
        category: "Equipment".into(),
        count,
        tier: new_tier,
        slot: sample.slot.clone(),
        stat_desc,
        sell_value: new_tier as i64 * 35,
        is_equipped: false,
        atk: base_atk,
        def: base_def,
        vit: base_vit,
        stars: sample.stars,
    }
}

/// Kotlin EconomySystem.mergeEquipment: 3 identical unequipped items into 1 at the next tier.
pub fn merge_equipment(state: &mut GameState, item_id: &str) -> bool {
    let Some(target) = state
        .inventory
        .iter()
        .find(|i| i.id == item_id && !i.is_equipped && is_equipment_item(i))
        .cloned()
    else {
        return false;
    };
    let clean_target_name = equipment::clean_name(&target.name, &target.slot);
    let target_canonical = canonical_of(&target);
    let matching: Vec<usize> = state
        .inventory
        .iter()
        .enumerate()
        .filter(|(_, i)| {
            !i.is_equipped
                && is_equipment_item(i)
                && i.tier == target.tier
                && i.stars == target.stars
                && canonical_of(i).eq_ignore_ascii_case(&target_canonical)
                && equipment::clean_name(&i.name, &i.slot).eq_ignore_ascii_case(&clean_target_name)
        })
        .map(|(idx, _)| idx)
        .collect();
    let total_available: i32 = matching
        .iter()
        .map(|&idx| (state.inventory[idx].count as i32).max(1))
        .sum();
    if total_available < 3 {
        push_log(
            state,
            "system",
            format!("MERGE FAILED: Requires 3x duplicate items (have {}).", total_available),
        );
        return false;
    }
    if target.tier >= tier_config::SIZE {
        push_log(
            state,
            "system",
            format!(
                "MERGE CAP: {} is already at the apex tier ({}).",
                clean_target_name,
                tier_config::for_ordinal(target.tier).id
            ),
        );
        return false;
    }
    let mut needed = 3;
    for idx in matching {
        if needed <= 0 {
            break;
        }
        let available = (state.inventory[idx].count as i32).max(1);
        let take = needed.min(available);
        needed -= take;
        if available > take {
            state.inventory[idx].count -= take as f64;
        } else {
            state.inventory[idx].count = 0.0;
        }
    }
    state.inventory.retain(|i| i.count > 0.0);
    let new_tier = target.tier + 1;
    let merged = merged_item(state, &target, new_tier, 1.0, &clean_target_name);
    add_equipment(&mut state.inventory, merged);
    let old_id = tier_config::for_ordinal(target.tier).id;
    let new_id = tier_config::for_ordinal(new_tier).id;
    push_log(
        state,
        "gain",
        format!(
            "EQUIPMENT MERGE: Fused 3x {} {} into 1x {} {}!",
            old_id, clean_target_name, new_id, clean_target_name
        ),
    );
    true
}

/// Kotlin EconomySystem.mergeAllEquipment: batch 3-to-1 merges up to 100 passes.
pub fn merge_all_equipment(state: &mut GameState) -> i32 {
    let mut total_merges = 0;
    for _ in 0..100 {
        let mut groups: Vec<(String, Vec<String>)> = vec![];
        for item in &state.inventory {
            if item.is_equipped || !is_equipment_item(item) || item.tier >= tier_config::SIZE {
                continue;
            }
            let c_name = equipment::clean_name(&item.name, &item.slot);
            let canonical = canonical_of(item);
            let key = format!("{}_{}_{}_s{}", c_name, item.tier, canonical, item.stars);
            match groups.iter_mut().find(|(k, _)| *k == key) {
                Some((_, ids)) => ids.push(item.id.clone()),
                None => groups.push((key, vec![item.id.clone()])),
            }
        }
        let mut pass_merges = 0;
        let mut pass_logs: Vec<String> = vec![];
        for (_, ids) in groups {
            let indices: Vec<usize> = ids
                .iter()
                .filter_map(|id| state.inventory.iter().position(|i| &i.id == id))
                .collect();
            let total: i32 = indices
                .iter()
                .map(|&idx| (state.inventory[idx].count as i32).max(1))
                .sum();
            let merges = total / 3;
            if merges <= 0 {
                continue;
            }
            let sample = state.inventory[indices[0]].clone();
            let old_tier = sample.tier;
            let new_tier = old_tier + 1;
            let clean = equipment::clean_name(&sample.name, &sample.slot);
            // Drain exactly merges*3 across this group's items.
            let mut needed = merges * 3;
            for &idx in &indices {
                if needed <= 0 {
                    break;
                }
                let available = (state.inventory[idx].count as i32).max(1);
                let take = needed.min(available);
                needed -= take;
                if available > take {
                    state.inventory[idx].count -= take as f64;
                } else {
                    state.inventory[idx].count = 0.0;
                }
            }
            state.inventory.retain(|i| i.count > 0.0);
            let merged = merged_item(state, &sample, new_tier, merges as f64, &clean);
            add_equipment(&mut state.inventory, merged);
            pass_merges += merges;
            let old_id = tier_config::for_ordinal(old_tier).id;
            let new_id = tier_config::for_ordinal(new_tier).id;
            pass_logs.push(format!(
                "EQUIPMENT MERGE: Fused {}x {} {} into {}x {} {}!",
                merges * 3, old_id, clean, merges, new_id, clean
            ));
        }
        if pass_merges == 0 {
            break;
        }
        total_merges += pass_merges;
        for line in pass_logs {
            push_log(state, "gain", line);
        }
    }
    if total_merges > 0 {
        push_log(
            state,
            "gain",
            format!("BATCH MERGE COMPLETE: Executed {} tactical equipment fusion(s)!", total_merges),
        );
    }
    total_merges
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::GameState;

    fn gear(id: &str, tier: i32, slot: &str, count: f64) -> InventoryItem {
        InventoryItem {
            id: id.into(),
            name: format!("Item {} T{}", slot, tier),
            category: "Equipment".into(),
            count,
            tier,
            slot: slot.into(),
            sell_value: tier as i64 * 35,
            ..Default::default()
        }
    }

    #[test]
    fn clean_name_and_dismantle_value_match_kotlin() {
        assert_eq!(equipment::clean_name("F- [T1] Vest Vest", "Vest"), "Vest");
        assert_eq!(equipment::clean_name("", "Grips"), "Grips");
        assert_eq!(equipment::clean_name("Item Vest T1", "Vest"), "Item Vest T1");
        let mut item = gear("a", 2, "Vest", 1.0);
        item.stars = 1;
        item.sell_value = 70;
        assert_eq!(equipment::dismantle_unit_value(&item), 105);
        item.sell_value = 0;
        item.tier = 1;
        item.stars = 0;
        assert_eq!(equipment::dismantle_unit_value(&item), 35);
    }

    #[test]
    fn sell_and_equip_actions_follow_kotlin_rules() {
        let mut s = GameState::default();
        let gold0 = s.player.gold;
        s.inventory.push(gear("g1", 2, "Blade", 2.0));
        assert!(sell_item(&mut s, "g1", 1));
        assert_eq!(s.player.gold, gold0 + 70);
        assert_eq!(s.inventory.iter().find(|i| i.id == "g1").unwrap().count, 1.0);

        assert!(equip_item(&mut s, "g1"));
        assert_eq!(s.player.active_weapon_slot, "Blade");
        let worn_id = {
            let worn = s.inventory.iter().find(|i| i.is_equipped).unwrap();
            assert_eq!(worn.count, 1.0);
            assert_eq!(worn.slot, "Blade");
            worn.id.clone()
        };
        assert_eq!(s.automation.manual_equip_slots, vec!["Blade".to_string()]);

        // Worn gear cannot be sold.
        let gold1 = s.player.gold;
        assert!(!sell_item(&mut s, &worn_id, 1));
        assert_eq!(s.player.gold, gold1);

        assert!(unequip_item(&mut s, &worn_id));
        assert!(!s.inventory.iter().any(|i| i.is_equipped));
        assert!(!set_active_weapon_slot(&mut s, "Rifle"));
    }

    #[test]
    fn auto_equip_and_potion_settings_work() {
        let mut s = GameState::default();
        s.inventory.push(gear("low", 1, "Vest", 1.0));
        s.inventory.push(gear("high", 3, "Vest", 1.0));
        assert!(auto_equip_best_gear(&mut s, false));
        let best = s.inventory.iter().find(|i| i.id == "high").unwrap();
        assert!(best.is_equipped);
        assert!(!s.inventory.iter().find(|i| i.id == "low").unwrap().is_equipped);
        set_hp_auto_threshold(&mut s, 150);
        set_mp_auto_threshold(&mut s, -5);
        assert_eq!(s.potion_settings.hp_auto_threshold_pct, 100);
        assert_eq!(s.potion_settings.mp_auto_threshold_pct, 0);
        assert!(select_hp_potion(&mut s, "Minor Health Flask"));
        assert!(!select_hp_potion(&mut s, "Not A Potion"));
        assert_eq!(s.potion_settings.selected_hp_potion, "Minor Health Flask");
        assert!(!select_mp_potion(&mut s, "Not A Potion"));
    }

    #[test]
    fn merge_and_dismantle_follow_kotlin_rules() {
        let mut s = GameState::default();
        s.inventory.push(gear("m1", 1, "Vest", 2.0));
        s.inventory.push(gear("m2", 1, "Vest", 1.0));
        assert!(merge_equipment(&mut s, "m1"));
        let merged = s.inventory.iter().find(|i| i.id.starts_with("merge_")).unwrap();
        assert_eq!(merged.tier, 2);
        assert_eq!(merged.count, 1.0);
        assert!(s.inventory.iter().all(|i| i.id != "m1" && i.id != "m2"));

        let mut s2 = GameState::default();
        s2.inventory.push(gear("b1", 1, "Grips", 6.0));
        assert_eq!(merge_all_equipment(&mut s2), 2);
        let t2 = s2.inventory.iter().find(|i| i.tier == 2).unwrap();
        assert_eq!(t2.count, 2.0);
        assert!(!s2.inventory.iter().any(|i| i.tier == 1));

        let mut s3 = GameState::default();
        let gold0 = s3.player.gold;
        s3.inventory.push(gear("d1", 3, "Vest", 1.0));
        let earned = dismantle_equipment(&mut s3, "d1", 1).unwrap();
        assert_eq!(earned, 105);
        assert_eq!(s3.player.gold, gold0 + 105);
        assert!(s3.inventory.iter().all(|i| i.id != "d1"));

        s3.inventory.push(gear("d2", 2, "Vest", 1.0));
        s3.inventory.push(gear("d3", 1, "Blade", 1.0));
        let gold1 = s3.player.gold;
        let earned_all = dismantle_all_unequipped(&mut s3);
        assert!(earned_all > 0);
        assert_eq!(s3.player.gold, gold1 + earned_all);
        assert!(s3.inventory.iter().all(|i| !is_equipment_item(i)));
    }
}
