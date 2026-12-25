// alchemy.rs — Alchemy (herblore/potion brewing) discipline, aligned to Kotlin CraftingSystem.brewPotion

use crate::model::{GameState, InventoryItem, LogEntry};
use crate::core::xp_curves;

const BREW_BATCH_LIMIT: i32 = 1000;

#[allow(dead_code)]
struct PotionRecipe {
    name: &'static str,
    herb: &'static str,
    herb_cost: i32,
    effect_desc: &'static str,
    tier: i32,
    base_value: i64,
}

const POTION_RECIPES: &[PotionRecipe] = &[
    PotionRecipe { name: "Minor Health Flask", herb: "Healing Herb", herb_cost: 4, effect_desc: "Restores 5% of current missing HP.", tier: 1, base_value: 20 },
    PotionRecipe { name: "Lesser Health Draught", herb: "Lesser Healing Herb", herb_cost: 4, effect_desc: "Restores 10% of current missing HP.", tier: 1, base_value: 30 },
    PotionRecipe { name: "Mana Infusion Tonic", herb: "Mana Herb", herb_cost: 4, effect_desc: "Restores 25% of current missing mana.", tier: 1, base_value: 40 },
    PotionRecipe { name: "Cleansing Antidote", herb: "Antidote Herb", herb_cost: 5, effect_desc: "Cleanses negative status and restores 5% Max HP.", tier: 1, base_value: 50 },
    PotionRecipe { name: "Vitality Elixir", herb: "Vitality Herb", herb_cost: 5, effect_desc: "Restores 15% missing HP, +2.5% max HP/s regen for 15s.", tier: 2, base_value: 70 },
    PotionRecipe { name: "Spirit Grass Philter", herb: "Spirit Grass", herb_cost: 5, effect_desc: "Restores 20% missing HP, +4% max mana/s regen for 12s.", tier: 2, base_value: 80 },
    PotionRecipe { name: "Moonshade Concoction", herb: "Moonshade Herb", herb_cost: 6, effect_desc: "Restores 25% missing HP, +12% max HP shield for 15s.", tier: 2, base_value: 100 },
    PotionRecipe { name: "Sunroot Extract", herb: "Sunroot Herb", herb_cost: 6, effect_desc: "Restores 30% missing HP, +1.5% max mana/s regen for 12s.", tier: 2, base_value: 120 },
    PotionRecipe { name: "Silverleaf Cordial", herb: "Silverleaf Herb", herb_cost: 6, effect_desc: "Restores 35% missing HP, reduces incoming damage by 6% for 14s.", tier: 2, base_value: 140 },
    PotionRecipe { name: "Windwhisper Brew", herb: "Windwhisper Grass", herb_cost: 7, effect_desc: "Restores 40% missing HP, +5% max mana/s regen for 12s.", tier: 3, base_value: 160 },
    PotionRecipe { name: "Bloodroot Restorative", herb: "Bloodroot", herb_cost: 7, effect_desc: "Restores 45% missing HP, 8% damage dealt back as HP for 10s.", tier: 3, base_value: 190 },
    PotionRecipe { name: "Frostbloom Draught", herb: "Frostbloom", herb_cost: 7, effect_desc: "Restores 50% missing HP, reduces incoming damage by 8% for 14s.", tier: 3, base_value: 220 },
    PotionRecipe { name: "Emberleaf Tincture", herb: "Emberleaf", herb_cost: 8, effect_desc: "Restores 55% missing HP, increases healing received by 10% for 12s.", tier: 3, base_value: 260 },
    PotionRecipe { name: "Dreamer's Balm", herb: "Dreamer's Sage", herb_cost: 8, effect_desc: "Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.", tier: 3, base_value: 300 },
    PotionRecipe { name: "Golden Ginseng Panacea", herb: "Golden Ginseng", herb_cost: 8, effect_desc: "Restores 70% missing HP, +6% max HP/s regen for 18s.", tier: 4, base_value: 360 },
    PotionRecipe { name: "Moonlight Blossom Philter", herb: "Moonshade Herb", herb_cost: 9, effect_desc: "Restores 75% missing HP, +7% max mana/s regen for 16s.", tier: 4, base_value: 420 },
    PotionRecipe { name: "Sacred Lotus Ambrosia", herb: "Sacred Lotus", herb_cost: 9, effect_desc: "Restores 85% missing HP, +18% max HP shield for 20s.", tier: 4, base_value: 500 },
    PotionRecipe { name: "Mandrake Elixir", herb: "Mandrake Root", herb_cost: 9, effect_desc: "Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.", tier: 4, base_value: 600 },
    PotionRecipe { name: "Spiritbloom Nectar", herb: "Spiritbloom", herb_cost: 10, effect_desc: "Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.", tier: 5, base_value: 720 },
    PotionRecipe { name: "Worldtree Dew", herb: "Worldtree Leaf", herb_cost: 10, effect_desc: "Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried.", tier: 5, base_value: 900 },
];

pub fn brew_potion(state: &mut GameState, name: &str, req_herb: &str, qty: i32) -> bool {
    let batch = qty.max(1).min(BREW_BATCH_LIMIT);


    let recipe = POTION_RECIPES.iter().find(|r| r.name == name);
    let recipe = match recipe {
        Some(r) => r,
        None => {
            push_log(&mut state.logs, &mut state.meta.next_id, "system", &format!("ALCHEMY FAILED: unknown potion {}.", name));
            return false;
        }
    };

    // Kotlin CraftingSystem.brewPotion: if the potion herb is Healing Herb but only Felweed is
    // in stock, Felweed substitutes.
    let has_healing = state.inventory.iter().any(|i| i.name == "Healing Herb");
    let has_felweed = state.inventory.iter().any(|i| i.name == "Felweed");
    let herb_name: String = if recipe.herb == "Healing Herb" && !has_healing && has_felweed {
        "Felweed".to_string()
    } else {
        recipe.herb.to_string()
    };
    let herb_idx = state.inventory.iter().position(|i| i.name == herb_name && i.category == "Resource");
    let owned = match herb_idx {
        Some(idx) => state.inventory[idx].count as f64,
        None => 0.0,
    };
    let total_herb_cost = recipe.herb_cost as f64 * batch as f64;
    if owned < total_herb_cost {
        push_log(&mut state.logs, &mut state.meta.next_id, "system", &format!("ALCHEMY FAILED: requires {}x {} (have {}).", total_herb_cost as i64, herb_name, owned as i64));
        return false;
    }

    let conserve_rank = state.armory.upgrades.iter().find(|u| u.id == "herb_conservation").map(|u| u.rank).unwrap_or(0);
    // Kotlin conservation: one roll per brewed potion, chance = min(75%, 10% per rank).
    let conserve_chance = (conserve_rank as f64 * 0.10).clamp(0.0, 0.75);
    let mut actual_deduction = 0.0;
    for _ in 0..batch {
        let conserved = conserve_rank > 0 && {
            use rand::Rng;
            rand::thread_rng().gen::<f64>() < conserve_chance
        };
        if !conserved {
            actual_deduction += recipe.herb_cost as f64;
        }
    }

    if let Some(idx) = herb_idx {
        if state.inventory[idx].count > actual_deduction {
            state.inventory[idx].count -= actual_deduction;
        } else {
            state.inventory.remove(idx);
        }
    }

    let out_idx = state.inventory.iter().position(|i| i.name == name && i.category == "Potion");
    if let Some(idx) = out_idx {
        state.inventory[idx].count += batch as f64;
    } else {
        state.inventory.push(InventoryItem {
            id: format!("potion_{}", state.meta.next_id),
            name: name.into(),
            category: "Potion".into(),
            count: batch as f64,
            tier: recipe.tier,
            slot: "Potion".into(),
            stat_desc: recipe.effect_desc.into(),
            sell_value: recipe.base_value,
            is_equipped: false,
            atk: 0.0,
            def: 0.0,
            vit: 0.0,
            stars: 0,
        });
        state.meta.next_id += 1;
    }

    state.lifetime.brewed = state.lifetime.brewed.saturating_add(batch as i64);

    let lvl = state.armory.herblore_lvl.max(1);
    let skill_xp = xp_curves::class_xp(lvl) as f64 * batch as f64 / 100.0;
    state.armory.herblore_xp = (state.armory.herblore_xp + skill_xp as i64).max(0);

    let trans_rank = state.armory.upgrades.iter().find(|u| u.id == "botanical_transmutation").map(|u| u.rank).unwrap_or(0);
    if trans_rank > 0 {
        let faith_gain = (trans_rank as i64) * 2 * batch as i64;
        state.essence.faith = state.essence.faith.saturating_add(faith_gain);
        state.necro.bone_essence = state.necro.bone_essence.saturating_add(faith_gain);
        push_log(&mut state.logs, &mut state.meta.next_id, "gain", &format!("ALCHEMY SYNTHESIZED: {} x{} (botanical transmutation).", name, batch));
    } else {
        push_log(&mut state.logs, &mut state.meta.next_id, "gain", &format!("ALCHEMY SYNTHESIZED: {} x{}.", name, batch));
    }

    true
}

fn push_log(logs: &mut Vec<LogEntry>, next_id: &mut i64, log_type: &str, text: &str) {
    logs.push(LogEntry {
        id: *next_id,
        text: text.into(),
        log_type: log_type.into(),
        timestamp_ms: 0,
    });
    *next_id += 1;
}
