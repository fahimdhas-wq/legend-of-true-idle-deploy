// forge.rs — forging discipline (smelting, merging, auto craft) mirrored from Kotlin
// SmeltingSystem / BarMergeSystem / CraftingSystem.

use crate::core::{balance, content_catalog, forging_catalog as fc};
use crate::model::{GameState, InventoryItem, LogEntry, SmeltingBatch};
use rand::Rng;

pub struct ForgeTick {
    automation_cooldown: f64,
    craft_cooldown: f64,
}

impl ForgeTick {
    pub fn new() -> Self {
        Self {
            automation_cooldown: 0.0,
            craft_cooldown: 0.0,
        }
    }

    pub fn tick(&mut self, state: &mut GameState, dt_s: f64) {
        let dt = dt_s.max(0.0);
        self.smelting_tick(state, dt);

        self.automation_cooldown -= dt;
        self.craft_cooldown -= dt;

        if self.automation_cooldown <= 0.0 {
            self.automation_cooldown = balance::FORGE_AUTOMATION_INTERVAL_SECONDS;
            let keep = fc::reserve_for_usage(state.automation.auto_bar_usage_pct);
            if state.forge.auto_smelting && fc::automation_unlocked(&state.forge.smelting_upgrades) {
                let batches = fc::automated_batches(&state.forge.smelting_upgrades);
                start_smelting(state, batches, keep);
            }
            if state.forge.auto_merge && fc::merge_automation_unlocked(&state.forge.merge_upgrades) {
                auto_merge(state, keep);
            }
        }

        if self.craft_cooldown <= 0.0 && state.forge.auto_craft {
            let tier = state.forge.auto_craft_tier;
            if can_auto_craft(state, tier) {
                self.craft_cooldown = balance::FORGE_CRAFT_INTERVAL_SECONDS;
                craft_tier_set(state, tier);
            }
        }
    }

    fn smelting_tick(&mut self, state: &mut GameState, dt: f64) {
        smelting_tick(state, dt);
    }
}

pub fn smelting_tick(state: &mut GameState, dt: f64) {
    let mut completed: Vec<(String, i64)> = Vec::new();
    for batch in state.forge.batches.iter_mut() {
        batch.remaining_seconds -= dt;
        if batch.remaining_seconds <= 0.0 {
            completed.push((batch.ore.clone(), batch.bars));
        }
    }
    if completed.is_empty() {
        return;
    }
    state.forge.batches.retain(|b| b.remaining_seconds > 0.0);
    for (ore, bars) in &completed {
        let bar = fc::bar_name(ore);
        add_to_inventory(state, &bar, *bars);
        state.forge.bars_smelted = state.forge.bars_smelted.saturating_add(*bars);
    }
    if completed.len() == 1 {
        let (ore, bars) = &completed[0];
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "gain",
            &format!("SMELTING COMPLETE: {}x {} from {}", bars, fc::bar_name(ore), ore),
        );
    } else {
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "gain",
            &format!("SMELTING COMPLETE: {} batches delivered", completed.len()),
        );
    }
}

fn resource_count(state: &GameState, name: &str) -> i64 {
    state
        .inventory
        .iter()
        .find(|i| i.name == name && i.category == "Resource")
        .map(|i| i.count.floor() as i64)
        .unwrap_or(0)
}

/// Kotlin SmeltingSystem.possibleBatches: free bays, ore and coal all bound the count.
pub fn possible_batches(state: &GameState, ore: &str, reserve_pct: i32) -> i32 {
    let upgrades = &state.forge.smelting_upgrades;
    let free = fc::furnace_bays(upgrades) - state.forge.batches.len() as i32;
    if free <= 0 {
        return 0;
    }
    let ore_each = fc::ore_per_batch(upgrades);
    let coal_each = fc::coal_per_batch(upgrades);
    let keep = reserve_pct.clamp(0, 100) as f64 / 100.0;
    let usable_ore = (resource_count(state, ore) as f64 * (1.0 - keep)).floor() as i64;
    let usable_coal = (resource_count(state, "Coal") as f64 * (1.0 - keep)).floor() as i64;
    let by_ore = if ore_each > 0 { usable_ore / ore_each } else { 0 };
    let by_coal = if coal_each > 0 { usable_coal / coal_each } else { i64::MAX };
    free.min(by_ore.min(by_coal).min(i32::MAX as i64) as i32).max(0)
}

fn consume_resource(state: &mut GameState, name: &str, qty: i64) {
    if qty <= 0 {
        return;
    }
    if let Some(item) = state
        .inventory
        .iter_mut()
        .find(|i| i.name == name && i.category == "Resource")
    {
        item.count -= qty as f64;
        if item.count <= 0.0 {
            let id = item.id.clone();
            state.inventory.retain(|i| i.id != id);
        }
    }
}

pub fn start_smelting(state: &mut GameState, batches: i32, reserve_pct: i32) {
    let ore = state.forge.selected_ore.clone();
    for _ in 0..batches {
        if possible_batches(state, &ore, reserve_pct) <= 0 {
            break;
        }
        let upgrades = state.forge.smelting_upgrades.clone();
        let ore_each = fc::ore_per_batch(&upgrades);
        let coal_each = fc::coal_per_batch(&upgrades);
        consume_resource(state, &ore, ore_each);
        consume_resource(state, "Coal", coal_each);
        state.forge.batches.push(SmeltingBatch {
            ore: ore.clone(),
            bars: fc::bars_per_batch(&upgrades),
            remaining_seconds: fc::smelt_seconds(&upgrades),
        });
    }
}

fn get_bar_count(state: &GameState, bar_name: &str) -> i64 {
    state
        .inventory
        .iter()
        .find(|i| i.name == bar_name && i.category == "Resource")
        .map(|i| i.count.floor() as i64)
        .unwrap_or(0)
}

fn consume_bars(state: &mut GameState, bar_name: &str, qty: i64) {
    if let Some(item) = state
        .inventory
        .iter_mut()
        .find(|i| i.name == bar_name && i.category == "Resource")
    {
        item.count -= qty as f64;
        if item.count <= 0.0 {
            let id = item.id.clone();
            state.inventory.retain(|i| i.id != id);
        }
    }
}

/// Kotlin BarMergeSystem.autoMerge: one bounded pass, first affordable tier, one merge at a time.
pub fn auto_merge(state: &mut GameState, reserve_pct: i32) {
    let merge_upgrades = state.forge.merge_upgrades.clone();
    if !fc::merge_automation_unlocked(&merge_upgrades) {
        return;
    }
    let ceiling = fc::merge_ceiling(&merge_upgrades);
    let passes = fc::merges_per_automation_pass(&merge_upgrades);
    for _ in 0..passes {
        let mut merged = false;
        for tier in 1..ceiling {
            let from_bar = match fc::bar_at_tier(tier) {
                Some(b) => b,
                None => continue,
            };
            let to_bar = match fc::bar_at_tier(tier + 1) {
                Some(b) => b,
                None => continue,
            };
            let count = get_bar_count(state, &from_bar);
            let affordable = fc::affordable_merges(count, tier, &merge_upgrades, ceiling, 1, reserve_pct);
            if affordable > 0 {
                let ratio = fc::merge_ratio(tier, &merge_upgrades);
                consume_bars(state, &from_bar, ratio * affordable as i64);
                add_to_inventory(state, &to_bar, affordable as i64);
                state.forge.merges_done = state.forge.merges_done.saturating_add(affordable as i64);
                push_log(
                    &mut state.logs,
                    &mut state.meta.next_id,
                    "gain",
                    &format!(
                        "BAR MERGE: {} {} -> {} {}",
                        ratio * affordable as i64,
                        from_bar,
                        affordable,
                        to_bar
                    ),
                );
                merged = true;
                break;
            }
        }
        if !merged {
            break;
        }
    }
}

/// Kotlin GameEngine.canAutoCraft: true when at least one slot of the tier is affordable.
fn can_auto_craft(state: &GameState, tier: i32) -> bool {
    crate::core::equipment::GROUPS.iter().any(|slot| {
        match content_catalog::recipe_for(slot, tier) {
            Some(recipe) => state
                .inventory
                .iter()
                .any(|i| i.name == recipe.req_bar && i.count >= recipe.req_qty as f64),
            None => false,
        }
    })
}

fn short_qty(v: f64) -> String {
    if (v - v.trunc()).abs() < 1e-9 {
        format!("{}", v as i64)
    } else {
        format!("{:.1}", v)
    }
}

/// Kotlin CraftingSystem.craftTierSet: one recipe per equipment group at the chosen tier.
pub fn craft_tier_set(state: &mut GameState, tier: i32) -> bool {
    let clamped = tier.clamp(1, crate::core::tier_config::SIZE);
    let usage_pct = state.automation.craft_material_usage_pct;
    let recycle_rank = fc::rank_of(&state.armory.upgrades, "resource_saving");
    let mut chosen: Vec<content_catalog::ForgeRecipe> = Vec::new();
    for slot in crate::core::equipment::GROUPS {
        let recipe = match content_catalog::recipe_for(slot, clamped) {
            Some(r) => r,
            None => continue,
        };
        let bar_idx = state
            .inventory
            .iter()
            .position(|i| i.name == recipe.req_bar && i.category == "Resource");
        let owned = bar_idx.map(|i| state.inventory[i].count).unwrap_or(0.0);
        if bar_idx.is_none() || owned < recipe.req_qty as f64 {
            continue;
        }
        let remaining_after = owned - recipe.req_qty as f64;
        let reserve = owned * (100 - usage_pct) as f64 / 100.0;
        if usage_pct > 0 && remaining_after < reserve {
            continue;
        }
        let conserve_chance = (0.12 * recycle_rank as f64).min(0.60);
        let conserved = recycle_rank > 0 && rand::thread_rng().gen::<f64>() < conserve_chance;
        if !conserved {
            let idx = bar_idx.unwrap();
            if state.inventory[idx].count > recipe.req_qty as f64 {
                state.inventory[idx].count -= recipe.req_qty as f64;
            } else {
                state.inventory.remove(idx);
            }
        }
        chosen.push(recipe);
    }
    if chosen.is_empty() {
        let tier_id = crate::core::tier_config::for_ordinal(clamped).id;
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "system",
            &format!("AUTO-FORGE FAILED: Insufficient bars to craft {} set.", tier_id),
        );
        return false;
    }
    let count = chosen.len();
    let mut celebration: Option<crate::model::CraftCelebration> = None;
    for (index, recipe) in chosen.iter().enumerate() {
        let is_wep = crate::core::equipment::is_weapon(&recipe.slot);
        let atk = if is_wep { recipe.tier as f64 * 12.0 } else { 0.0 };
        let def = if is_wep { 0.0 } else { recipe.tier as f64 * 8.0 };
        let vit = if is_wep { 0.0 } else { recipe.tier as f64 * 4.0 };
        let stat_desc = if is_wep {
            format!("+{} ATK", atk as i64)
        } else {
            format!("+{} DEF, +{} VIT", def as i64, vit as i64)
        };
        let id = format!("craft_{}_{}", state.meta.next_id, index);
        state.inventory.push(InventoryItem {
            id,
            name: recipe.name.clone(),
            category: "Equipment".into(),
            count: 1.0,
            tier: recipe.tier,
            slot: recipe.slot.clone(),
            stat_desc: stat_desc.clone(),
            sell_value: recipe.tier as i64 * 35,
            is_equipped: false,
            atk,
            def,
            vit,
            stars: 0,
        });
        state.meta.next_id += 1;
        let key = format!("{}_{}", recipe.slot, recipe.tier);
        if !state.armory.discovered_recipes.iter().any(|r| r == &key) {
            state.armory.discovered_recipes.push(key);
            if celebration.is_none() {
                celebration = Some(crate::model::CraftCelebration {
                    item_name: recipe.name.clone(),
                    tier: recipe.tier,
                    slot: recipe.slot.clone(),
                    stat_desc,
                });
            }
        }
    }
    grant_smithing_xp(state, 50 * count as i64);
    state.lifetime.forged = state.lifetime.forged.saturating_add(count as i64);
    if let Some(c) = celebration {
        state.pending_craft_celebration = Some(c);
    }
    let tier_id = crate::core::tier_config::for_ordinal(clamped).id;
    push_log(
        &mut state.logs,
        &mut state.meta.next_id,
        "gain",
        &format!(
            "AUTO-FORGE COMPLETE: Fabricated {}/{} {} set items.",
            count,
            crate::core::equipment::GROUPS.len(),
            tier_id
        ),
    );
    if state.automation.auto_equip_best_gear {
        crate::engine::economy_system::auto_equip_best_gear(state, true);
    }
    true
}

fn make_crafted_item(state: &mut GameState, name: &str, tier: i32, slot: &str, id_suffix: &str) -> InventoryItem {
    let is_wep = crate::core::equipment::is_weapon(slot);
    let atk = if is_wep { tier as f64 * 12.0 } else { 0.0 };
    let def = if is_wep { 0.0 } else { tier as f64 * 8.0 };
    let vit = if is_wep { 0.0 } else { tier as f64 * 4.0 };
    let stat_desc = if is_wep {
        format!("+{} ATK", atk as i64)
    } else {
        format!("+{} DEF, +{} VIT", def as i64, vit as i64)
    };
    let id = format!("craft_{}{}", state.meta.next_id, id_suffix);
    state.meta.next_id += 1;
    InventoryItem {
        id,
        name: name.to_string(),
        category: "Equipment".into(),
        count: 1.0,
        tier,
        slot: slot.to_string(),
        stat_desc,
        sell_value: tier as i64 * 35,
        is_equipped: false,
        atk,
        def,
        vit,
        stars: 0,
    }
}

/// Kotlin CraftingSystem.craftEquipment: one named recipe for the given bar cost.
pub fn craft_equipment(
    state: &mut GameState,
    name: &str,
    tier: i32,
    slot: &str,
    req_bar: &str,
    req_qty: i64,
) -> bool {
    if req_qty <= 0 {
        return false;
    }
    let bar_idx = state.inventory.iter().position(|i| i.name == req_bar);
    let owned = bar_idx.map(|i| state.inventory[i].count).unwrap_or(0.0);
    let needed = req_qty as f64;
    if bar_idx.is_none() || owned < needed {
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "system",
            &format!(
                "FORGE FAILED: requires {}x {} (have {}).",
                short_qty(needed),
                req_bar,
                short_qty(owned)
            ),
        );
        return false;
    }
    let usage_pct = state.automation.craft_material_usage_pct;
    let remaining_after = owned - needed;
    let reserve = owned * (100 - usage_pct) as f64 / 100.0;
    if usage_pct > 0 && remaining_after < reserve {
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "system",
            &format!(
                "FORGE REFUSED: {}% material-usage cap would be exceeded for {}.",
                usage_pct, req_bar
            ),
        );
        return false;
    }
    let recycle_rank = fc::rank_of(&state.armory.upgrades, "resource_saving");
    let conserve_chance = (0.12 * recycle_rank as f64).min(0.60);
    let conserved = recycle_rank > 0 && rand::thread_rng().gen::<f64>() < conserve_chance;
    if !conserved {
        let idx = bar_idx.unwrap();
        if state.inventory[idx].count > needed {
            state.inventory[idx].count -= needed;
        } else {
            state.inventory.remove(idx);
        }
    }
    let item = make_crafted_item(state, name, tier, slot, "");
    let stat_desc = item.stat_desc.clone();
    state.inventory.push(item);
    grant_smithing_xp(state, 50);
    let recipe_key = format!("{}_{}", slot, tier);
    let is_first_time = !state.armory.discovered_recipes.iter().any(|r| r == &recipe_key);
    if is_first_time {
        state.armory.discovered_recipes.push(recipe_key);
        state.pending_craft_celebration = Some(crate::model::CraftCelebration {
            item_name: name.to_string(),
            tier,
            slot: slot.to_string(),
            stat_desc,
        });
    }
    state.lifetime.forged = state.lifetime.forged.saturating_add(1);
    push_log(
        &mut state.logs,
        &mut state.meta.next_id,
        "gain",
        &format!("FORGE SUCCESS: Forged {} (Tier {}).", name, tier),
    );
    if state.automation.auto_equip_best_gear {
        crate::engine::economy_system::auto_equip_best_gear(state, true);
    }
    true
}

/// Kotlin CraftingSystem.craftHighestPossible: best affordable recipe per slot.
pub fn craft_highest_possible(state: &mut GameState) -> bool {
    let usage_pct = state.automation.craft_material_usage_pct;
    let recycle_rank = fc::rank_of(&state.armory.upgrades, "resource_saving");
    let mut created: Vec<InventoryItem> = Vec::new();
    let mut highest_tier = 0_i32;
    for slot in crate::core::equipment::GROUPS {
        let mut chosen: Option<content_catalog::ForgeRecipe> = None;
        for t in (1..=crate::core::tier_config::SIZE).rev() {
            let Some(r) = content_catalog::recipe_for(slot, t) else { continue; };
            let bar_idx = state
                .inventory
                .iter()
                .position(|i| i.name == r.req_bar && i.category == "Resource");
            let owned = bar_idx.map(|i| state.inventory[i].count).unwrap_or(0.0);
            if bar_idx.is_some() && owned >= r.req_qty as f64 {
                let remaining_after = owned - r.req_qty as f64;
                let reserve = owned * (100 - usage_pct) as f64 / 100.0;
                if usage_pct <= 0 || remaining_after >= reserve {
                    chosen = Some(r);
                    break;
                }
            }
        }
        let Some(recipe) = chosen else { continue; };
        let bar_idx = state
            .inventory
            .iter()
            .position(|i| i.name == recipe.req_bar && i.category == "Resource");
        let conserve_chance = (0.12 * recycle_rank as f64).min(0.60);
        let conserved = recycle_rank > 0 && rand::thread_rng().gen::<f64>() < conserve_chance;
        if !conserved {
            if let Some(idx) = bar_idx {
                if state.inventory[idx].count > recipe.req_qty as f64 {
                    state.inventory[idx].count -= recipe.req_qty as f64;
                } else {
                    state.inventory.remove(idx);
                }
            }
        }
        let item = make_crafted_item(
            state,
            &recipe.name,
            recipe.tier,
            &recipe.slot,
            &format!("_{}", created.len()),
        );
        if recipe.tier > highest_tier {
            highest_tier = recipe.tier;
        }
        created.push(item);
    }
    if created.is_empty() {
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "system",
            "HIGHEST GEAR FORGE: No affordable recipes found with current bar stockpile.",
        );
        return false;
    }
    let count = created.len() as i64;
    state.inventory.extend(created);
    grant_smithing_xp(state, 50 * count);
    state.lifetime.forged = state.lifetime.forged.saturating_add(count);
    let peak_id = crate::core::tier_config::for_ordinal(highest_tier).id;
    push_log(
        &mut state.logs,
        &mut state.meta.next_id,
        "gain",
        &format!(
            "APEX FORGE: Fabricated {} best-possible gear items (Peak: {}).",
            count, peak_id
        ),
    );
    if state.automation.auto_equip_best_gear {
        crate::engine::economy_system::auto_equip_best_gear(state, true);
    }
    true
}

fn grant_smithing_xp(state: &mut GameState, amount: i64) {
    let mut lvl = state.armory.smithing_lvl.clamp(1, 100);
    let mut xp = if lvl >= 100 {
        0
    } else {
        state.armory.smithing_xp.saturating_add(amount)
    };
    while lvl < 100 && xp >= crate::core::xp_curves::class_xp(lvl) {
        xp -= crate::core::xp_curves::class_xp(lvl);
        lvl += 1;
        push_log(
            &mut state.logs,
            &mut state.meta.next_id,
            "skill",
            &format!("CLASS LEVEL UP: Armory Smithing reached Level {}!", lvl),
        );
    }
    if lvl >= 100 {
        xp = 0;
    }
    state.armory.smithing_lvl = lvl;
    state.armory.smithing_xp = xp;
}

fn add_to_inventory(state: &mut GameState, name: &str, qty: i64) {
    if let Some(existing) = state
        .inventory
        .iter_mut()
        .find(|i| i.name == name && i.category != "Equipment" && i.category != "Potion")
    {
        existing.count += qty as f64;
    } else {
        state.inventory.push(InventoryItem {
            id: format!("item_{}", state.meta.next_id),
            name: name.into(),
            category: "Resource".into(),
            count: qty as f64,
            tier: 1,
            slot: String::new(),
            stat_desc: String::new(),
            sell_value: 10,
            is_equipped: false,
            atk: 0.0,
            def: 0.0,
            vit: 0.0,
            stars: 0,
        });
        state.meta.next_id += 1;
    }
}

/// Kotlin BarMergeSystem.maxMerges.
pub fn max_merges(state: &GameState, tier: i32, reserve_pct: i32) -> i32 {
    let ceiling = fc::merge_ceiling(&state.forge.merge_upgrades);
    let Some(bar) = fc::bar_at_tier(tier) else { return 0 };
    let available = get_bar_count(state, &bar);
    fc::affordable_merges(
        available, tier, &state.forge.merge_upgrades, ceiling, fc::MAX_MERGE_BATCH, reserve_pct,
    )
}

/// Kotlin BarMergeSystem.merge: executes up to `requested` merges of a tier. Returns merges done.
pub fn merge_bars(state: &mut GameState, tier: i32, requested: i32, reserve_pct: i32) -> i32 {
    let ceiling = fc::merge_ceiling(&state.forge.merge_upgrades);
    let Some(from_bar) = fc::bar_at_tier(tier) else { return 0 };
    let Some(to_bar) = fc::bar_at_tier(tier + 1) else { return 0 };
    let count = fc::affordable_merges(
        get_bar_count(state, &from_bar),
        tier,
        &state.forge.merge_upgrades,
        ceiling,
        requested.min(fc::MAX_MERGE_BATCH),
        reserve_pct,
    );
    if count <= 0 {
        return 0;
    }
    let ratio = fc::merge_ratio(tier, &state.forge.merge_upgrades);
    consume_bars(state, &from_bar, ratio * count as i64);
    add_to_inventory(state, &to_bar, count as i64);
    state.forge.merges_done = state.forge.merges_done.saturating_add(count as i64);
    push_log(
        &mut state.logs,
        &mut state.meta.next_id,
        "gain",
        &format!(
            "BAR MERGE: {}x {} -> {}x {}",
            ratio * count as i64, from_bar, count, to_bar
        ),
    );
    count
}

/// Kotlin SmeltingSystem.catchUp: finish running bays, then auto-load the selected ore while time allows.
pub fn catch_up(state: &mut GameState, seconds: f64) {
    let mut remaining = seconds.max(0.0);
    if remaining <= 0.0 {
        return;
    }
    if !state.forge.batches.is_empty() {
        let shortest = state
            .forge
            .batches
            .iter()
            .map(|b| b.remaining_seconds)
            .fold(f64::INFINITY, f64::min);
        let window = remaining.min(shortest);
        smelting_tick(state, window);
        remaining -= window;
    }
    if !state.forge.auto_smelting || !fc::automation_unlocked(&state.forge.smelting_upgrades) {
        return;
    }
    let per_batch = fc::smelt_seconds(&state.forge.smelting_upgrades);
    let mut guard = 0;
    while remaining > 0.0 && guard < 10_000 {
        guard += 1;
        let free = fc::furnace_bays(&state.forge.smelting_upgrades) - state.forge.batches.len() as i32;
        if free <= 0 {
            let Some(next) = state.forge.batches.iter().map(|b| b.remaining_seconds).fold(None, |acc: Option<f64>, v| Some(acc.map_or(v, |a| a.min(v)))) else { break };
            let window = remaining.min(next);
            smelting_tick(state, window);
            remaining -= window;
            if window <= 0.0 {
                break;
            }
            continue;
        }
        let before = state.forge.batches.len();
        let keep = fc::reserve_for_usage(state.automation.auto_bar_usage_pct);
        let batches = fc::automated_batches(&state.forge.smelting_upgrades);
        start_smelting(state, batches, keep);
        if state.forge.batches.len() == before {
            break;
        }
        if per_batch > remaining {
            break;
        }
        smelting_tick(state, per_batch);
        remaining -= per_batch;
    }
}

/// Kotlin GameEngine.selectSmeltingOre: only a known ore can be selected.
pub fn select_smelting_ore(state: &mut GameState, ore: &str) -> bool {
    if !fc::ORES.contains(&ore) {
        return false;
    }
    state.forge.selected_ore = ore.to_string();
    true
}

pub fn set_auto_smelt(state: &mut GameState, enabled: bool) {
    state.forge.auto_smelting = enabled;
}

pub fn set_auto_merge(state: &mut GameState, enabled: bool) {
    state.forge.auto_merge = enabled;
}

pub fn set_auto_craft(state: &mut GameState, enabled: bool) {
    state.forge.auto_craft = enabled;
}

pub fn set_auto_craft_tier(state: &mut GameState, tier: i32) {
    state.forge.auto_craft_tier = tier.clamp(1, crate::core::tier_config::SIZE);
}

pub fn set_auto_bar_usage(state: &mut GameState, pct: i32) {
    state.automation.auto_bar_usage_pct = pct.clamp(0, 100);
}

fn push_log(logs: &mut Vec<LogEntry>, next_id: &mut i64, log_type: &str, text: &str) {
    logs.push(LogEntry {
        id: *next_id,
        text: text.into(),
        log_type: log_type.into(),
        timestamp_ms: 0,
    });
    *next_id += 1;
    if logs.len() > 40 {
        let drain = logs.len() - 40;
        logs.drain(0..drain);
    }
}

#[cfg(test)]
mod action_tests {
    use super::*;
    use crate::model::GameState;

    #[test]
    fn bar_merge_action_follows_kotlin() {
        let mut s = GameState::default();
        s.forge.merge_upgrades = fc::merge_upgrades();
        let bar1 = fc::bar_at_tier(1).unwrap();
        let bar2 = fc::bar_at_tier(2).unwrap();
        add_to_inventory(&mut s, &bar1, 12);
        let reserve_free = max_merges(&s, 1, 0).min(1);
        assert_eq!(reserve_free, 1);
        let done = merge_bars(&mut s, 1, 1, 0);
        assert_eq!(done, 1);
        assert_eq!(get_bar_count(&s, &bar2), 1);
        let ratio = fc::merge_ratio(1, &s.forge.merge_upgrades);
        assert_eq!(get_bar_count(&s, &bar1), 12 - ratio);
        assert_eq!(s.forge.merges_done, 1);
        assert_eq!(merge_bars(&mut s, 99, 1, 0), 0);
    }

    #[test]
    fn forge_settings_and_catch_up_work() {
        let mut s = GameState::default();
        assert!(select_smelting_ore(&mut s, "Copper Ore"));
        assert!(!select_smelting_ore(&mut s, "Unobtainium"));
        set_auto_smelt(&mut s, true);
        assert!(s.forge.auto_smelting);
        set_auto_merge(&mut s, true);
        assert!(s.forge.auto_merge);
        set_auto_craft(&mut s, true);
        assert!(s.forge.auto_craft);
        set_auto_craft_tier(&mut s, 0);
        assert_eq!(s.forge.auto_craft_tier, 1);
        set_auto_bar_usage(&mut s, 500);
        assert_eq!(s.automation.auto_bar_usage_pct, 100);
        // Without automation unlocked, catch_up only finishes running batches.
        s.forge.auto_smelting = false;
        s.forge.batches.push(crate::model::SmeltingBatch {
            ore: "Copper Ore".into(),
            bars: 1,
            remaining_seconds: 1.0,
        });
        catch_up(&mut s, 2.0);
        assert!(s.forge.batches.is_empty());
    }

    #[test]
    fn craft_equipment_consumes_bar_and_adds_item() {
        let mut s = GameState::default();
        s.automation.auto_equip_best_gear = false;
        let bar = content_catalog::recipe_for("Blade", 1).unwrap().req_bar;
        add_to_inventory(&mut s, &bar, 10);
        assert!(!craft_equipment(&mut s, "Blade", 1, "Blade", &bar, 0));
        assert!(craft_equipment(&mut s, "Blade", 1, "Blade", &bar, 2));
        let equipped = s.inventory.iter().filter(|i| i.category == "Equipment").count();
        assert_eq!(equipped, 1);
        assert!(s.pending_craft_celebration.is_some());
        assert!(s.armory.discovered_recipes.contains(&"Blade_1".to_string()));
        // Usage cap refuses too much consumption.
        s.automation.craft_material_usage_pct = 100;
        assert!(!craft_equipment(&mut s, "Blade", 1, "Blade", &bar, 9));
    }

    #[test]
    fn craft_highest_possible_uses_best_affordable() {
        let mut s = GameState::default();
        s.automation.auto_equip_best_gear = false;
        let recipe = content_catalog::recipe_for("Visor", 1).unwrap();
        add_to_inventory(&mut s, &recipe.req_bar, recipe.req_qty as i64);
        assert!(craft_highest_possible(&mut s));
        assert!(s.inventory.iter().any(|i| i.category == "Equipment" && i.tier >= 1));
        assert!(!craft_highest_possible(&mut s));
    }
}
