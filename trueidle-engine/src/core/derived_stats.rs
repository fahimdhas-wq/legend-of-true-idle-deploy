// derived_stats.rs — Derived stat computation (Rust port of Kotlin DerivedStats)

use crate::model::{GameState, InventoryItem};
use crate::core::combat_math;

#[derive(Clone)]
pub struct Derived {
    pub str_: f64,
    pub int_val: f64,
    pub vit: f64,
    pub luck: f64,
    pub atk_speed: f64,
    pub max_hp: f64,
    pub max_shield: f64,
    pub max_mana: f64,
    pub weapon_dmg: f64,
    pub armor_def: f64,
    pub loot_chance: f64,
    pub tame_chance: f64,
    pub smite_bonus: f64,
    pub ring_bonus: f64,
    pub dmg_multiplier: f64,
    pub crit_chance: f64,
    pub crit_damage: f64,
    pub xp_gain: f64,
    pub physical_damage: f64,
    pub gear_score: i64,
    pub health_regen: f64,
    pub shield_regen: f64,
    pub mana_regen: f64,
    pub damage_reduction: f64,
    pub lifesteal: f64,
    pub heal_boost: f64,
    pub struggle_hp_bonus: f64,
    pub struggle_def_bonus: f64,
    pub struggle_mana_bonus: f64,
    pub struggle_atk_bonus: f64,
    pub struggle_shield_bonus: f64,
}

pub fn of(state: &GameState) -> Derived {
    let lvl = state.player.lvl;
    let bonus_mult = 1.0 + state.promotion.bonus_percent as f64 / 100.0;

    let mut raw_weapon_dmg = 0.0;
    let mut has_equipped_weapon = false;
    let mut raw_armor_def = 0.0;
    let mut raw_item_vit = 0.0;
    let mut ring_atk = 0.0;
    let mut amulet_def = 0.0;
    let mut has_worldtree_dew = false;

    for item in &state.inventory {
        if item.is_equipped {
            let slot = &item.slot;
            if is_weapon(slot) {
                has_equipped_weapon = true;
                raw_weapon_dmg += base_attack(item);
            } else if is_armor_or_node(slot) {
                raw_armor_def += base_defense(item);
                raw_item_vit += base_vit(item);
            }
            if slot == "Ring" {
                ring_atk = item.atk;
            }
            if slot == "Amulet" {
                amulet_def = item.def;
            }
        }
        if !has_worldtree_dew {
            let n = item.name.to_lowercase();
            if n == "worldtree leaf" || n == "worldtree dew" {
                has_worldtree_dew = true;
            }
        }
    }
    if !has_equipped_weapon {
        raw_weapon_dmg = 2.0;
    }

    let mut str_bonus_level = 0;
    let mut luck_bonus_level = 0;
    let mut vit_bonus_level = 0;
    let mut int_bonus_level = 0;
    let mut speed_bonus_level = 0;
    let mut crit_bonus_level = 0;
    let mut shield_bonus_level = 0;
    let mut regen_bonus_level = 0;
    let mut xp_bonus_level = 0;

    for node in &state.training.nodes {
        let level = crate::core::training_caps::total_level(&node.id, node.rank, node.level);
        match node.id.as_str() {
            "str_bonus" => str_bonus_level = level,
            "luck_bonus" => luck_bonus_level = level,
            "vit_bonus" => vit_bonus_level = level,
            "int_bonus" => int_bonus_level = level,
            "speed_bonus" => speed_bonus_level = level,
            "crit_bonus" => crit_bonus_level = level,
            "shield_bonus" => shield_bonus_level = level,
            "regen_bonus" => regen_bonus_level = level,
            "xp_bonus" => xp_bonus_level = level,
            _ => {}
        }
    }

    let str_from_bonus = (str_bonus_level as f64) * (str_bonus_level as f64);
    let vit_from_bonus = (vit_bonus_level as f64) * (vit_bonus_level as f64);
    let int_from_bonus = (int_bonus_level as f64) * (int_bonus_level as f64);
    let luck_from_bonus = ((luck_bonus_level as f64) * (luck_bonus_level as f64)).min(100.0);

    let raw_luck = 5.0 + luck_from_bonus;
    let str_ = if str_bonus_level == 0 { 1.0 } else { 10.0 + str_from_bonus } * bonus_mult;
    let luck = raw_luck * bonus_mult;
    let vit = if vit_bonus_level == 0 { 1.0 } else { 10.0 + vit_from_bonus + raw_item_vit } * bonus_mult;
    let int_val = if int_bonus_level == 0 { 1.0 } else { 10.0 + int_from_bonus } * bonus_mult;

    let struggle_damage = state.talent.struggle_damage_taken as f64;
    let mut struggle_hp_rank = 0;
    let mut struggle_def_rank = 0;
    let mut struggle_mana_rank = 0;
    let mut struggle_atk_rank = 0;
    let mut struggle_shield_rank = 0;

    for t in &state.talent.struggle_talents {
        match t.id.as_str() {
            "struggle_hp" => struggle_hp_rank = t.rank,
            "struggle_def" => struggle_def_rank = t.rank,
            "struggle_mana" => struggle_mana_rank = t.rank,
            "struggle_atk" => struggle_atk_rank = t.rank,
            "struggle_shield" => struggle_shield_rank = t.rank,
            _ => {}
        }
    }

    let hp_step = state.talent.struggle_hp_threshold.max(1) as f64;
    let def_step = state.talent.struggle_armor_threshold.max(1) as f64;
    let mana_step = state.talent.struggle_mana_threshold.max(1) as f64;
    let atk_step = state.talent.struggle_atk_threshold.max(1) as f64;
    let shield_step = state.talent.struggle_shield_threshold.max(1) as f64;
    let survival_unlocked = crate::core::training_caps::ALL_NODE_IDS.iter().all(|id| {
        state.training.nodes.iter().find(|n| n.id == *id).map_or(false, |n| {
            n.level >= n.max_level
                && (crate::core::training_caps::levels_per_rank(&n.id) == 0
                    || n.rank >= crate::core::training_caps::MAX_RANK)
        })
    });
    let struggle_hp = if survival_unlocked {
        (struggle_damage / hp_step) * 5.0 * struggle_power_multiplier(struggle_hp_rank)
    } else {
        0.0
    };
    let struggle_def = if survival_unlocked {
        (struggle_damage / def_step) * 1.0 * struggle_power_multiplier(struggle_def_rank)
    } else {
        0.0
    };
    let struggle_mana = if survival_unlocked {
        (struggle_damage / mana_step) * 3.0 * struggle_power_multiplier(struggle_mana_rank)
    } else {
        0.0
    };
    let struggle_atk = if survival_unlocked {
        (struggle_damage / atk_step) * 2.0 * struggle_power_multiplier(struggle_atk_rank)
    } else {
        0.0
    };
    let struggle_shield = if survival_unlocked {
        (struggle_damage / shield_step) * 2.0 * struggle_power_multiplier(struggle_shield_rank)
    } else {
        0.0
    };

    let mut is_berserk = false;
    let mut berserk_rank = 1;
    let mut is_enchant = false;
    let mut enchant_rank = 1;

    for t in &state.talent.active_talents {
        match t.id.as_str() {
            "berserk" => {
                is_berserk = t.is_active;
                berserk_rank = t.rank.max(1);
            }
            "arcane_enchant" => {
                is_enchant = t.is_active;
                enchant_rank = t.rank.max(1);
            }
            _ => {}
        }
    }

    let speed_multiplier = if is_berserk {
        1.0 + 0.5 * (1.0 + 0.1 * (berserk_rank - 1) as f64)
    } else {
        1.0
    };
    let dmg_multiplier = if is_berserk {
        1.0 + 0.35 * (1.0 + 0.1 * (berserk_rank - 1) as f64)
    } else {
        1.0
    };
    let extra_crit = if is_enchant {
        0.25 * (1.0 + 0.1 * (enchant_rank - 1) as f64)
    } else {
        0.0
    };
    let extra_crit_dmg = if is_enchant {
        0.50 * (1.0 + 0.1 * (enchant_rank - 1) as f64)
    } else {
        0.0
    };

    let mut forge_quality_rank = 0;
    let mut nano_reinforce_rank = 0;

    for u in &state.armory.upgrades {
        if u.id == "forge_quality" {
            forge_quality_rank = u.rank;
        } else if u.id == "nano_reinforce" {
            nano_reinforce_rank = u.rank;
        }
    }

    let gear_mult = (1.0 + 0.12 * forge_quality_rank as f64) * (1.0 + 0.10 * nano_reinforce_rank as f64);

    let weapon_dmg = raw_weapon_dmg * gear_mult * bonus_mult;
    let armor_def = (raw_armor_def + struggle_def) * gear_mult * bonus_mult;
    let ring_bonus = ring_atk * bonus_mult;

    let speed_bonus_level_d = speed_bonus_level as f64;
    let speed_node = (0.05 * speed_bonus_level_d).min(1.0);
    let atk_speed = (1.0 + speed_node) * speed_multiplier;

    let crit_chance = (0.124 + (raw_luck / 100.0) * 0.1 + extra_crit + 0.005 * crit_bonus_level as f64)
        .min(1.0);
    let crit_damage = 1.85 + extra_crit_dmg;

    let mut smite_rank = 0;
    let mut smite_focus_rank = 0;
    let mut aegis_reserve_rank = 0;

    for u in &state.essence.upgrades {
        if u.id == "smite_overdrive" {
            smite_rank = u.rank;
        } else if u.id == "smite_focus" {
            smite_focus_rank = u.rank;
        } else if u.id == "aegis_reserve" {
            aegis_reserve_rank = u.rank;
        }
    }

    let smite_bonus = state.essence.smite_level as f64
        * 3.0
        * (1.0 + 0.30 * smite_rank as f64)
        * (1.0 + 0.05 * smite_focus_rank as f64);

    let mut tame_rate_rank = 0;

    for u in &state.beasts.upgrades {
        if u.id == "beast_tame_rate" {
            tame_rate_rank = u.rank;
            break;
        }
    }

    let tame_chance = 0.10 + raw_luck / 100.0 + 0.05 * tame_rate_rank as f64;

    let mut buff_hp_regen_pct = 0.0;
    let mut buff_mana_regen_pct = 0.0;
    let mut buff_shield_pct = 0.0;
    let mut buff_dmg_reduction = 0.0;
    let mut buff_lifesteal = 0.0;
    let mut buff_heal_boost = 0.0;

    for b in &state.active_buffs {
        match b.buff_type.as_str() {
            "REGEN_HP" => buff_hp_regen_pct += b.value,
            "REGEN_MANA" => buff_mana_regen_pct += b.value,
            "SHIELD" => buff_shield_pct += b.value,
            "DAMAGE_REDUCTION" => buff_dmg_reduction += b.value,
            "LIFESTEAL" => buff_lifesteal += b.value,
            "HEAL_BOOST" => buff_heal_boost += b.value,
            _ => {}
        }
    }

    let buff_dmg_reduction = buff_dmg_reduction.min(0.75);

    let raw_vit = 10.0 + vit_from_bonus + raw_item_vit;
    let raw_int = 10.0 + int_from_bonus;

    let worldtree_hp_mult = if has_worldtree_dew { 1.01 } else { 1.0 };
    let max_hp = ((40.0 + 5.0 * raw_vit + 10.0 * lvl as f64 + 25.0 * vit_bonus_level as f64) * bonus_mult
        + struggle_hp) * worldtree_hp_mult;
    let base_shield = (20.0 + 5.0 * lvl as f64) * bonus_mult
        * (1.0 + 0.05 * shield_bonus_level as f64)
        * (1.0 + 0.08 * aegis_reserve_rank as f64)
        + struggle_shield;
    let max_shield = base_shield + max_hp * buff_shield_pct;
    let max_mana = (30.0 + 2.0 * raw_int + 15.0 * int_bonus_level as f64) * bonus_mult + struggle_mana;

    let physical_dmg = combat_math::hero_dps(
        str_,
        weapon_dmg,
        ring_bonus,
        smite_bonus,
        struggle_atk,
        atk_speed,
        dmg_multiplier,
        crit_chance,
        crit_damage,
    );

    let computed_gear_score = 1200_i64
        + (lvl as i64) * 15
        + (weapon_dmg * 20.0) as i64
        + (armor_def * 20.0) as i64
        + ((ring_bonus + amulet_def * bonus_mult) * 15.0 + raw_item_vit * 10.0) as i64;

    let base_hp_regen = max_hp * 0.015 * (1.0 + 0.04 * regen_bonus_level as f64);
    let total_hp_regen = base_hp_regen + max_hp * buff_hp_regen_pct;
    let total_mana_regen = 5.0 + max_mana * buff_mana_regen_pct;

    let loot_chance = crate::core::training_caps::drop_chance(luck_bonus_level);

    Derived {
        str_,
        int_val,
        vit,
        luck,
        atk_speed,
        max_hp,
        max_shield,
        max_mana,
        weapon_dmg,
        armor_def,
        loot_chance,
        tame_chance,
        smite_bonus,
        ring_bonus,
        dmg_multiplier,
        crit_chance,
        crit_damage,
        xp_gain: 1.0 + 0.02 * lvl as f64
            + (crate::core::training_caps::XP_BONUS_PER_LEVEL * xp_bonus_level as f64)
                .min(crate::core::training_caps::XP_BONUS_CAP),
        physical_damage: if state.dev.one_shot { physical_dmg * 1000.0 } else { physical_dmg },
        gear_score: computed_gear_score,
        health_regen: total_hp_regen,
        shield_regen: max_shield * 0.05 * (1.0 + 0.04 * regen_bonus_level as f64),
        mana_regen: total_mana_regen,
        damage_reduction: buff_dmg_reduction,
        lifesteal: buff_lifesteal,
        heal_boost: buff_heal_boost,
        struggle_hp_bonus: struggle_hp,
        struggle_def_bonus: struggle_def,
        struggle_mana_bonus: struggle_mana,
        struggle_atk_bonus: struggle_atk,
        struggle_shield_bonus: struggle_shield,
    }
}

fn is_weapon(slot: &str) -> bool {
    matches!(slot, "Rifle" | "Sidearm" | "Blade" | "Weapon")
}

fn is_armor_or_node(slot: &str) -> bool {
    matches!(
        slot,
        "Visor" | "Vest" | "Grips" | "Pants" | "Boots" | "Duster" | "Rig" | "Node I" | "Node II" | "Node III"
            | "Armor" | "Ring" | "Amulet"
    )
}

fn base_attack(item: &InventoryItem) -> f64 {
    if item.atk > 0.0 {
        item.atk * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else if is_weapon(&item.slot) {
        item.tier as f64 * 12.0 * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else {
        0.0
    }
}

fn base_defense(item: &InventoryItem) -> f64 {
    if item.def > 0.0 {
        item.def * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else if is_armor_or_node(&item.slot) {
        item.tier as f64 * 8.0 * (1.0 + 0.25 * item.stars.max(0) as f64)
    } else {
        0.0
    }
}

fn base_vit(item: &InventoryItem) -> f64 {
    item.vit * (1.0 + 0.25 * item.stars.max(0) as f64)
}

fn struggle_power_multiplier(rank: i32) -> f64 {
    1.0 + 0.5 * rank as f64
}

#[cfg(test)]
mod parity_tests {
    use super::*;

    fn item(id: &str, slot: &str, atk: f64, def: f64, vit: f64) -> InventoryItem {
        InventoryItem {
            id: id.into(),
            name: id.into(),
            category: "Equipment".into(),
            count: 1.0,
            tier: 1,
            slot: slot.into(),
            stat_desc: String::new(),
            sell_value: 35,
            is_equipped: true,
            atk,
            def,
            vit,
            stars: 0,
        }
    }

    /// Kotlin DerivedStatsTest.testDefaultsMatchStartingValues
    #[test]
    fn derived_defaults_match_kotlin_vectors() {
        let mut state = GameState::default();
        state.inventory = vec![
            item("item_rifle_f", "Rifle", 12.0, 0.0, 0.0),
            item("item_vest_f", "Vest", 0.0, 8.0, 4.0),
            item("item_blade_f", "Blade", 12.0, 0.0, 0.0),
            item("item_visor_f", "Visor", 0.0, 8.0, 4.0),
            item("item_node1_f", "Node I", 0.0, 8.0, 4.0),
            item("item_node2_f", "Node II", 0.0, 8.0, 4.0),
        ];
        let d = of(&state);
        assert!((d.max_hp - 180.0).abs() < 1e-6, "max_hp={}", d.max_hp);
        assert!((d.max_shield - 25.0).abs() < 1e-6, "max_shield={}", d.max_shield);
        assert!((d.max_mana - 50.0).abs() < 1e-6, "max_mana={}", d.max_mana);
        assert!((d.loot_chance - 0.05).abs() < 1e-6, "loot={}", d.loot_chance);
        assert!((d.tame_chance - 0.15).abs() < 1e-6, "tame={}", d.tame_chance);
        assert!((d.weapon_dmg - 24.0).abs() < 1e-6, "weapon={}", d.weapon_dmg);
        assert!((d.armor_def - 32.0).abs() < 1e-6, "armor={}", d.armor_def);
    }

    #[test]
    fn derived_luck_drop_chance_matches_kotlin() {
        let mut state = GameState::default();
        state.inventory = vec![];
        state.training.nodes = vec![crate::model::TrainingNode {
            id: "luck_bonus".into(),
            level: 2,
            rank: 0,
            max_level: 1_000_000,
            ..Default::default()
        }];
        let d = of(&state);
        assert!((d.luck - 9.0).abs() < 1e-6, "luck={}", d.luck);
        assert!((d.loot_chance - 0.0519).abs() < 1e-9, "loot={}", d.loot_chance);
    }
}
