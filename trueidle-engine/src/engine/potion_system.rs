// engine/potion_system.rs — Rust port of Kotlin PotionSystem.apply and EconomySystem potion use.

use crate::core::{derived_stats, item_catalog};
use crate::model::{ActiveBuff, GameState, LogEntry};

fn log(state: &mut GameState, log_type: &str, text: String) {
    let id = state.meta.next_id;
    state.meta.next_id += 1;
    state.logs.push(LogEntry { id, text, log_type: log_type.into(), timestamp_ms: 0 });
}

fn add_buff(state: &mut GameState, prefix: &str, name: &str, ty: &str, value: f64, duration: f64) {
    state.active_buffs.retain(|b| !(b.buff_type == ty && b.name == name));
    let id = state.meta.next_id;
    state.meta.next_id += 1;
    state.active_buffs.push(ActiveBuff {
        id: format!("buff_{}_{}", prefix, id),
        name: name.into(),
        buff_type: ty.into(),
        value,
        duration_remaining: duration,
        total_duration: duration,
    });
}

/// Kotlin EconomySystem.usePotionByName: hold check, then PotionSystem.apply.
pub fn use_by_name(state: &mut GameState, name: &str) -> bool {
    if state.player.recover_left > 0.0 {
        return false;
    }
    let def = match item_catalog::potion(name) {
        Some(d) => *d,
        None => return false,
    };
    let derived = derived_stats::of(state);
    let hp_full = state.player.hp >= derived.max_hp;
    let mana_full = state.player.mana >= derived.max_mana;
    let heals_hp = def.direct_missing_hp_pct > 0.0 || def.direct_max_hp_pct > 0.0 || def.regen_hp_pct_per_sec > 0.0;
    let heals_mana = def.direct_missing_mana_pct > 0.0 || def.regen_mana_pct_per_sec > 0.0;
    let grants_buff = def.shield_pct_max_hp > 0.0
        || def.damage_reduction_pct > 0.0
        || def.lifesteal_pct > 0.0
        || def.heal_boost_pct > 0.0
        || def.cleanse_negatives;
    let wasted = !grants_buff && (!heals_hp || hp_full) && (!heals_mana || mana_full);
    if wasted {
        let pool = if heals_hp && heals_mana {
            "health and mana"
        } else if heals_hp {
            "health"
        } else {
            "mana"
        };
        log(state, "system", format!("POTION HELD: {} already full.", pool));
        return false;
    }
    apply(state, name)
}

/// Kotlin PotionSystem.apply: direct heals, cleanse and timed buffs; consumes one item.
pub fn apply(state: &mut GameState, potion_name: &str) -> bool {
    let idx = state
        .inventory
        .iter()
        .position(|i| i.name.eq_ignore_ascii_case(potion_name) && i.category == "Potion");
    let idx = match idx {
        Some(i) => i,
        None => return false,
    };
    let item_name = state.inventory[idx].name.clone();
    let def = match item_catalog::potion(&item_name) {
        Some(d) => *d,
        None => return false,
    };
    let d = derived_stats::of(state);

    let missing_hp = (d.max_hp - state.player.hp).max(0.0);
    let mut healed_hp = missing_hp * def.direct_missing_hp_pct * (1.0 + d.heal_boost);
    if def.direct_max_hp_pct > 0.0 {
        healed_hp += d.max_hp * def.direct_max_hp_pct * (1.0 + d.heal_boost);
    }
    let missing_mana = (d.max_mana - state.player.mana).max(0.0);
    let healed_mana = missing_mana * def.direct_missing_mana_pct;

    state.player.hp = (state.player.hp + healed_hp).min(d.max_hp);
    state.player.mana = (state.player.mana + healed_mana).min(d.max_mana);
    if def.cleanse_negatives {
        state.player.failures_in_row = 0;
    }

    if def.regen_hp_pct_per_sec > 0.0 {
        add_buff(state, "hp", &format!("{} Regen", item_name), "REGEN_HP", def.regen_hp_pct_per_sec, def.regen_duration_sec);
    }
    if def.regen_mana_pct_per_sec > 0.0 {
        add_buff(state, "mp", &format!("{} Mana Regen", item_name), "REGEN_MANA", def.regen_mana_pct_per_sec, def.regen_duration_sec);
    }
    if def.shield_pct_max_hp > 0.0 {
        add_buff(state, "shd", &format!("{} Shield", item_name), "SHIELD", def.shield_pct_max_hp, def.shield_duration_sec);
    }
    if def.damage_reduction_pct > 0.0 {
        add_buff(state, "red", &format!("{} Protection", item_name), "DAMAGE_REDUCTION", def.damage_reduction_pct, def.damage_reduction_duration_sec);
    }
    if def.lifesteal_pct > 0.0 {
        add_buff(state, "ls", &format!("{} Lifesteal", item_name), "LIFESTEAL", def.lifesteal_pct, def.lifesteal_duration_sec);
    }
    if def.heal_boost_pct > 0.0 {
        add_buff(state, "hb", &format!("{} Heal Boost", item_name), "HEAL_BOOST", def.heal_boost_pct, def.heal_boost_duration_sec);
    }

    if state.inventory[idx].count > 1.0 {
        state.inventory[idx].count -= 1.0;
    } else {
        state.inventory.remove(idx);
    }
    log(state, "loot", format!("POTION DEPLOYED: {}.", item_name));
    true
}

/// Kotlin EconomySystem.usePotion: resolve item category, then apply by name.
pub fn use_item(state: &mut GameState, item_id: &str) -> bool {
    let name = match state.inventory.iter().find(|i| i.id == item_id) {
        Some(i) if i.category == "Potion" => i.name.clone(),
        _ => return false,
    };
    use_by_name(state, &name)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::InventoryItem;

    fn item(name: &str, count: f64) -> InventoryItem {
        InventoryItem {
            id: "test_potion".into(),
            name: name.into(),
            category: "Potion".into(),
            count,
            ..Default::default()
        }
    }

    #[test]
    fn minor_flask_heals_five_percent_of_missing_hp() {
        let mut state = GameState::default();
        let max_hp = derived_stats::of(&state).max_hp;
        state.player.hp = 50.0;
        let expected = 50.0 + (max_hp - 50.0) * 0.05;
        state.inventory.push(item("Minor Health Flask", 2.0));
        assert!(use_item(&mut state, "test_potion"));
        assert!((state.player.hp - expected).abs() < 1e-9, "hp={} expected={}", state.player.hp, expected);
        let flask = state.inventory.iter().find(|i| i.name == "Minor Health Flask").unwrap();
        assert_eq!(flask.count, 1.0);
    }

    #[test]
    fn full_hp_holds_potion_and_logs() {
        let mut state = GameState::default();
        state.player.hp = 180.0;
        state.inventory.push(item("Minor Health Flask", 1.0));
        assert!(!use_by_name(&mut state, "Minor Health Flask"));
        assert_eq!(state.inventory.iter().find(|i| i.name == "Minor Health Flask").unwrap().count, 1.0);
        assert!(state.logs.iter().any(|l| l.text == "POTION HELD: health already full."));
    }

    #[test]
    fn vitality_elixir_adds_regen_buff_and_downed_guard_blocks() {
        let mut state = GameState::default();
        state.player.hp = 50.0;
        state.inventory.push(item("Vitality Elixir", 1.0));
        assert!(use_by_name(&mut state, "Vitality Elixir"));
        assert!(state.active_buffs.iter().any(|b| b.buff_type == "REGEN_HP" && (b.value - 0.025).abs() < 1e-9));

        state.player.recover_left = 1.0;
        state.inventory.push(item("Vitality Elixir", 1.0));
        assert!(!use_by_name(&mut state, "Vitality Elixir"));
    }

    #[test]
    fn cleanse_antidote_resets_failures() {
        let mut state = GameState::default();
        state.player.hp = 100.0;
        state.player.failures_in_row = 4;
        state.inventory.push(item("Cleansing Antidote", 1.0));
        assert!(use_by_name(&mut state, "Cleansing Antidote"));
        assert_eq!(state.player.failures_in_row, 0);
    }
}
