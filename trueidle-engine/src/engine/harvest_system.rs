// harvest_system.rs — Kotlin HarvestSystem.tick port: growth, auto-collect, yield, XP and levels.

use crate::core::balance;
use crate::core::xp_curves;
use crate::model::{GameState, InventoryItem, LogEntry, MiningVein, Plot};
use crate::core::state_sanitizer::{AUTO_COLLECT_LEVEL, MAX_LEVEL};

const MAX_CYCLES_PER_TICK: i32 = 500;

const ORE_NAMES: [&str; 20] = [
    "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore", "Silver Ore", "Gold Ore", "Platinum Ore",
    "Mithril Ore", "Adamantite Ore", "Orichalcum Ore", "Runite Ore", "Dragonite Ore", "Titanium Ore",
    "Aetherium Ore", "Voidstone Ore", "Celestium Ore", "Nebulite Ore", "Primordium Ore", "Infinitium Ore",
];
const HERB_NAMES: [&str; 12] = [
    "Healing Herb", "Moonlight Blossom", "Spiritbloom", "Worldtree Leaf", "Ember Root", "Frost Lotus",
    "Storm Thistle", "Shadow Fern", "Radiant Clover", "Voidcap", "Dragonpetal", "Starlight Reed",
];

fn xp_per_item(resource_name: &str) -> i64 {
    let raw = resource_name.to_lowercase();
    let key = match raw.as_str() {
        "felweed" => "healing herb",
        "moonflower" => "moonlight blossom",
        "starbloom" => "spiritbloom",
        "voidcap" => "worldtree leaf",
        "obsidian ore" => "obsidian ore",
        other => other,
    };
    let ore_tier = ORE_NAMES.iter().position(|n| n.to_lowercase() == key).map(|i| i as i64 + 1);
    let herb_tier = HERB_NAMES.iter().position(|n| n.to_lowercase() == key).map(|i| i as i64 + 1);
    let tier = ore_tier.or(herb_tier).unwrap_or(1);
    12 * tier
}

pub fn xp_per_item_public(resource_name: &str) -> i64 { xp_per_item(resource_name) }

pub fn for_yield(resource_name: &str, actual_item_yield: f64) -> f64 {
    if actual_item_yield.is_nan() || actual_item_yield <= 0.0 {
        return 0.0;
    }
    if actual_item_yield.is_infinite() {
        return f64::MAX;
    }
    let xp = actual_item_yield * xp_per_item(resource_name) as f64;
    if xp.is_finite() { xp } else { f64::MAX }
}

fn safe_add_non_negative(current: f64, amount: f64) -> f64 {
    let base = if current.is_nan() || current < 0.0 { 0.0 } else if current.is_infinite() { f64::MAX } else { current };
    let inc = if amount.is_nan() || amount < 0.0 { 0.0 } else if amount.is_infinite() { f64::MAX } else { amount };
    let sum = base + inc;
    if sum.is_finite() { sum } else { f64::MAX }
}

fn advance_proficiency(current_lvl: i32, current_xp: i64, gain: i64) -> (i32, i64) {
    let mut lvl = current_lvl.clamp(1, 100);
    let safe_xp = current_xp.max(0);
    let safe_gain = gain.max(0);
    let mut xp = safe_xp.saturating_add(safe_gain);
    while lvl < 100 && xp >= xp_curves::proficiency(lvl) {
        xp -= xp_curves::proficiency(lvl);
        lvl += 1;
    }
    if lvl >= 100 {
        xp = 0;
    }
    (lvl, xp)
}

fn add_to_inventory(state: &mut GameState, name: &str, qty: f64) {
    if let Some(existing) = state
        .inventory
        .iter_mut()
        .find(|i| i.name == name && i.category != "Equipment" && i.category != "Potion")
    {
        existing.count += qty;
    } else {
        state.inventory.push(InventoryItem {
            id: format!("item_{}", state.meta.next_id),
            name: name.into(),
            category: "Resource".into(),
            count: qty,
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

fn push_log(state: &mut GameState, log_type: &str, text: &str) {
    state.logs.push(LogEntry {
        id: state.meta.next_id,
        text: text.into(),
        log_type: log_type.into(),
        timestamp_ms: 0,
    });
    state.meta.next_id += 1;
    if state.logs.len() > 40 {
        let drain = state.logs.len() - 40;
        state.logs.drain(0..drain);
    }
}

/// Kotlin HarvestSystem.harvestCycles: batches finished in `elapsed` plus leftover progress.
fn harvest_cycles(progress_at_start: f64, is_ready: bool, duration_seconds: f64, elapsed: f64) -> (i32, f64) {
    let duration = duration_seconds.max(0.1);
    let mut batches = 0;
    let mut progress;
    let mut remaining = elapsed.max(0.0);
    if is_ready || progress_at_start >= 1.0 {
        batches = 1;
        progress = 0.0;
    } else {
        progress = progress_at_start.clamp(0.0, 1.0);
    }
    while remaining > 0.0 && batches < MAX_CYCLES_PER_TICK {
        let needed = (1.0 - progress) * duration;
        if remaining >= needed {
            remaining -= needed;
            progress = 0.0;
            batches += 1;
        } else {
            progress += remaining / duration;
            remaining = 0.0;
        }
    }
    (batches, progress.clamp(0.0, 1.0))
}

/// Kotlin HarvestSystem.tick. `dt` is speed-scaled seconds.
pub fn tick(state: &mut GameState, dt: f64) {
    let harvest = state.harvest.clone();
    let speed_rank = harvest.upgrades.iter().find(|u| u.id == "harvest_speed").map(|u| u.rank).unwrap_or(0);
    let mining_rank = harvest.upgrades.iter().find(|u| u.id == "mining_speed").map(|u| u.rank).unwrap_or(0);
    let extra_yield = harvest.upgrades.iter().find(|u| u.id == "harvest_yield").map(|u| u.rank).unwrap_or(0)
        + state.armory.upgrades.iter().find(|u| u.id == "herb_yield").map(|u| u.rank).unwrap_or(0);
    let extra_ore_yield = harvest.upgrades.iter().find(|u| u.id == "mining_yield").map(|u| u.rank).unwrap_or(0);
    let farm_mult = (0.97_f64.powf((harvest.farming_lvl - 1) as f64) * 0.92_f64.powf(speed_rank as f64)).max(0.20);
    let mine_mult = (0.97_f64.powf((harvest.mining_lvl - 1) as f64) * 0.92_f64.powf(mining_rank as f64)).max(0.20);
    let auto_collect = harvest.auto_collect_unlocked && harvest.auto_collect_enabled;

    let mut herb_gains: Vec<(String, f64)> = Vec::new();
    let mut ore_gains: Vec<(String, f64)> = Vec::new();
    let mut farming_xp_gained = 0.0;
    let mut mining_xp_gained = 0.0;

    let mut plots: Vec<Plot> = Vec::with_capacity(harvest.plots.len());
    for plot in &harvest.plots {
        if harvest.farming_lvl < plot.req_lvl {
            let mut p = plot.clone();
            p.growth_progress = 0.0;
            p.is_ready = false;
            p.auto_queue = false;
            plots.push(p);
            continue;
        }
        let duration = (plot.duration_seconds * farm_mult).max(0.1);
        let should_auto = plot.auto_queue || auto_collect;
        let base_yield = (2.0 + extra_yield as f64) * xp_curves::proficiency_yield_multiplier(plot.proficiency_level);
        let proficiency_gain = (base_yield as i64).max(1);
        let mut p = plot.clone();
        if !should_auto {
            if !plot.is_ready {
                let progress = plot.growth_progress + dt / duration;
                if progress >= 1.0 {
                    p.growth_progress = 1.0;
                    p.is_ready = true;
                } else {
                    p.growth_progress = progress;
                }
            }
        } else {
            let (batches, progress) = harvest_cycles(plot.growth_progress, plot.is_ready, duration, dt);
            p.growth_progress = progress;
            p.is_ready = false;
            if batches > 0 {
                let qty = base_yield * batches as f64;
                if let Some(entry) = herb_gains.iter_mut().find(|(n, _)| *n == plot.herb_name) {
                    entry.1 += qty;
                } else {
                    herb_gains.push((plot.herb_name.clone(), qty));
                }
                farming_xp_gained = safe_add_non_negative(farming_xp_gained, for_yield(&plot.herb_name, base_yield) * batches as f64);
                let mut lvl = plot.proficiency_level;
                let mut xp = plot.proficiency_xp;
                for _ in 0..batches {
                    let (nl, nx) = advance_proficiency(lvl, xp, proficiency_gain);
                    lvl = nl;
                    xp = nx;
                }
                p.proficiency_level = lvl;
                p.proficiency_xp = xp;
            }
        }
        plots.push(p);
    }

    let mut veins: Vec<MiningVein> = Vec::with_capacity(harvest.veins.len());
    for vein in &harvest.veins {
        if harvest.mining_lvl < vein.req_lvl {
            let mut v = vein.clone();
            v.mining_progress = 0.0;
            v.is_ready = false;
            v.auto_queue = false;
            veins.push(v);
            continue;
        }
        let duration = (vein.duration_seconds * mine_mult).max(0.1);
        let should_auto = vein.auto_queue || auto_collect;
        let base_yield = (3.0 + (extra_yield + extra_ore_yield) as f64) * xp_curves::proficiency_yield_multiplier(vein.proficiency_level);
        let proficiency_gain = (base_yield as i64).max(1);
        let mut v = vein.clone();
        if !should_auto {
            if !vein.is_ready {
                let progress = vein.mining_progress + dt / duration;
                if progress >= 1.0 {
                    v.mining_progress = 1.0;
                    v.is_ready = true;
                } else {
                    v.mining_progress = progress;
                }
            }
        } else {
            let (batches, progress) = harvest_cycles(vein.mining_progress, vein.is_ready, duration, dt);
            v.mining_progress = progress;
            v.is_ready = false;
            if batches > 0 {
                let qty = base_yield * batches as f64;
                if let Some(entry) = ore_gains.iter_mut().find(|(n, _)| *n == vein.ore_name) {
                    entry.1 += qty;
                } else {
                    ore_gains.push((vein.ore_name.clone(), qty));
                }
                mining_xp_gained = safe_add_non_negative(mining_xp_gained, for_yield(&vein.ore_name, base_yield) * batches as f64);
                let mut lvl = vein.proficiency_level;
                let mut xp = vein.proficiency_xp;
                for _ in 0..batches {
                    let (nl, nx) = advance_proficiency(lvl, xp, proficiency_gain);
                    lvl = nl;
                    xp = nx;
                }
                v.proficiency_level = lvl;
                v.proficiency_xp = xp;
            }
        }
        veins.push(v);
    }

    let mut farming_xp = if harvest.farming_xp.is_finite() { harvest.farming_xp.max(0.0) } else { 0.0 };
    let mut mining_xp = if harvest.mining_xp.is_finite() { harvest.mining_xp.max(0.0) } else { 0.0 };
    let mut farming_lvl = harvest.farming_lvl.clamp(1, MAX_LEVEL);
    let mut mining_lvl = harvest.mining_lvl.clamp(1, MAX_LEVEL);

    if !herb_gains.is_empty() {
        let item_count = herb_gains.len() as i64;
        for (name, qty) in &herb_gains {
            add_to_inventory(state, name, *qty);
        }
        state.lifetime.herbs_harvested = state.lifetime.herbs_harvested.saturating_add(item_count);
        farming_xp = safe_add_non_negative(farming_xp, farming_xp_gained);
    }
    if !ore_gains.is_empty() {
        let item_count = ore_gains.len() as i64;
        for (name, qty) in &ore_gains {
            add_to_inventory(state, name, *qty);
        }
        state.lifetime.ores_mined = state.lifetime.ores_mined.saturating_add(item_count);
        mining_xp = safe_add_non_negative(mining_xp, mining_xp_gained);
    }
    while farming_lvl < 100 && farming_xp >= balance::farming_class_xp_req(farming_lvl) {
        farming_xp -= balance::farming_class_xp_req(farming_lvl);
        farming_lvl += 1;
        push_log(state, "class", &format!("CLASS LEVEL UP: Farming reached Level {}!", farming_lvl));
    }
    while mining_lvl < 100 && mining_xp >= balance::mining_class_xp_req(mining_lvl) {
        mining_xp -= balance::mining_class_xp_req(mining_lvl);
        mining_lvl += 1;
        push_log(state, "class", &format!("CLASS LEVEL UP: Mining reached Level {}!", mining_lvl));
    }
    if farming_lvl >= MAX_LEVEL { farming_xp = 0.0; }
    if mining_lvl >= MAX_LEVEL { mining_xp = 0.0; }

    state.harvest.plots = plots;
    state.harvest.veins = veins;
    state.harvest.farming_xp = farming_xp;
    state.harvest.farming_lvl = farming_lvl;
    state.harvest.mining_xp = mining_xp;
    state.harvest.mining_lvl = mining_lvl;
    state.harvest.auto_collect_unlocked = farming_lvl >= AUTO_COLLECT_LEVEL || mining_lvl >= AUTO_COLLECT_LEVEL;
}

fn grant_gathering_xp(state: &mut GameState, kind: &str, xp_gain: f64, success_text: &str) -> (i32, f64) {
    let (mut lvl, mut xp, req_fn) = if kind == "Farming" {
        (state.harvest.farming_lvl.clamp(1, MAX_LEVEL), state.harvest.farming_xp.max(0.0), balance::farming_class_xp_req as fn(i32) -> f64)
    } else {
        (state.harvest.mining_lvl.clamp(1, MAX_LEVEL), state.harvest.mining_xp.max(0.0), balance::mining_class_xp_req as fn(i32) -> f64)
    };
    push_log(state, "loot", success_text);
    if lvl < MAX_LEVEL {
        xp = safe_add_non_negative(xp, xp_gain);
        while lvl < MAX_LEVEL && xp >= req_fn(lvl) {
            xp -= req_fn(lvl);
            lvl += 1;
            push_log(state, "class", &format!("CLASS LEVEL UP: {} reached Level {}!", kind, lvl));
        }
    }
    if lvl >= MAX_LEVEL { xp = 0.0; }
    (lvl, xp)
}

/// Kotlin GameEngine.harvestPlot: manual collect of a ready plot.
pub fn harvest_plot(state: &mut GameState, plot_id: i32) -> bool {
    let Some(idx) = state.harvest.plots.iter().position(|p| p.id == plot_id) else { return false };
    let plot = state.harvest.plots[idx].clone();
    if state.harvest.farming_lvl < plot.req_lvl || !plot.is_ready { return false; }
    let extra_yield = state.harvest.upgrades.iter().find(|u| u.id == "harvest_yield").map(|u| u.rank).unwrap_or(0)
        + state.armory.upgrades.iter().find(|u| u.id == "herb_yield").map(|u| u.rank).unwrap_or(0);
    let yield_qty = (2.0 + extra_yield as f64) * xp_curves::proficiency_yield_multiplier(plot.proficiency_level);
    let prof_gain = (yield_qty as i64).max(1);
    let skill_xp = if state.harvest.farming_lvl < MAX_LEVEL { for_yield(&plot.herb_name, yield_qty) } else { 0.0 };
    add_to_inventory(state, &plot.herb_name, yield_qty);
    let (pl, px) = advance_proficiency(plot.proficiency_level, plot.proficiency_xp, prof_gain);
    let p = &mut state.harvest.plots[idx];
    p.growth_progress = 0.0;
    p.is_ready = false;
    p.proficiency_level = pl;
    p.proficiency_xp = px;
    let text = format!("FARMING: Collected {}x {} (+{} Farming XP, +{} Proficiency)", yield_qty, plot.herb_name, skill_xp, prof_gain);
    let (lvl, xp) = grant_gathering_xp(state, "Farming", skill_xp, &text);
    state.harvest.farming_lvl = lvl;
    state.harvest.farming_xp = xp;
    state.harvest.auto_collect_unlocked = lvl >= AUTO_COLLECT_LEVEL || state.harvest.mining_lvl >= AUTO_COLLECT_LEVEL;
    state.lifetime.herbs_harvested = state.lifetime.herbs_harvested.saturating_add(1);
    true
}

/// Kotlin GameEngine.mineVein: manual collect of a ready vein.
pub fn mine_vein(state: &mut GameState, vein_id: i32) -> bool {
    let Some(idx) = state.harvest.veins.iter().position(|v| v.id == vein_id) else { return false };
    let vein = state.harvest.veins[idx].clone();
    if state.harvest.mining_lvl < vein.req_lvl {
        push_log(state, "system", &format!("Level Too Low: {} requires Mining level {}.", vein.ore_name, vein.req_lvl));
        return false;
    }
    if !vein.is_ready { return false; }
    let extra_yield = state.harvest.upgrades.iter().find(|u| u.id == "harvest_yield").map(|u| u.rank).unwrap_or(0)
        + state.armory.upgrades.iter().find(|u| u.id == "herb_yield").map(|u| u.rank).unwrap_or(0);
    let extra_ore_yield = state.harvest.upgrades.iter().find(|u| u.id == "mining_yield").map(|u| u.rank).unwrap_or(0);
    let yield_qty = (3.0 + (extra_yield + extra_ore_yield) as f64) * xp_curves::proficiency_yield_multiplier(vein.proficiency_level);
    let prof_gain = (yield_qty as i64).max(1);
    let skill_xp = if state.harvest.mining_lvl < MAX_LEVEL { for_yield(&vein.ore_name, yield_qty) } else { 0.0 };
    add_to_inventory(state, &vein.ore_name, yield_qty);
    let (pl, px) = advance_proficiency(vein.proficiency_level, vein.proficiency_xp, prof_gain);
    let v = &mut state.harvest.veins[idx];
    v.mining_progress = 0.0;
    v.is_ready = false;
    v.proficiency_level = pl;
    v.proficiency_xp = px;
    let text = format!("ORE EXTRACTED: Excavated {}x {} (+{} Mining XP, +{} Proficiency)", yield_qty, vein.ore_name, skill_xp, prof_gain);
    let (lvl, xp) = grant_gathering_xp(state, "Mining", skill_xp, &text);
    state.harvest.mining_lvl = lvl;
    state.harvest.mining_xp = xp;
    state.harvest.auto_collect_unlocked = state.harvest.farming_lvl >= AUTO_COLLECT_LEVEL || lvl >= AUTO_COLLECT_LEVEL;
    state.lifetime.ores_mined = state.lifetime.ores_mined.saturating_add(1);
    true
}

pub fn toggle_plot_auto_queue(state: &mut GameState, plot_id: i32) -> bool {
    let Some(target) = state.harvest.plots.iter().find(|p| p.id == plot_id).cloned() else { return false };
    if state.harvest.farming_lvl < target.req_lvl { return false; }
    let enable = !target.auto_queue;
    let capacity = 1 + state.harvest.farming_lvl / 10;
    let active = state.harvest.plots.iter().filter(|p| p.auto_queue).count() as i32;
    if enable && active >= capacity {
        push_log(state, "system", &format!("AUTO-QUEUE FULL: {}/{} plots are already queued. Farming level {} adds another slot.", active, capacity, state.harvest.farming_lvl + 10));
        return false;
    }
    if let Some(p) = state.harvest.plots.iter_mut().find(|p| p.id == plot_id) {
        p.auto_queue = enable;
    }
    true
}

pub fn toggle_vein_auto_queue(state: &mut GameState, vein_id: i32) -> bool {
    let Some(target) = state.harvest.veins.iter().find(|v| v.id == vein_id).cloned() else { return false };
    if state.harvest.mining_lvl < target.req_lvl { return false; }
    let enable = !target.auto_queue;
    let capacity = 1 + state.harvest.mining_lvl / 10;
    let active = state.harvest.veins.iter().filter(|v| v.auto_queue).count() as i32;
    if enable && active >= capacity {
        push_log(state, "system", &format!("AUTO-QUEUE FULL: {}/{} veins are already queued. Mining level {} adds another slot.", active, capacity, state.harvest.mining_lvl + 10));
        return false;
    }
    if let Some(v) = state.harvest.veins.iter_mut().find(|v| v.id == vein_id) {
        v.auto_queue = enable;
    }
    true
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{GameState, Plot};

    #[test]
    fn harvest_xp_matches_kotlin_examples() {
        assert_eq!(xp_per_item("Stone"), 12);
        assert_eq!(xp_per_item("Coal"), 24);
        assert_eq!(for_yield("Stone", 3.0), 36.0);
        assert_eq!(for_yield("Stone", 0.0), 0.0);
    }

    #[test]
    fn auto_plot_collects_multiple_cycles() {
        let mut s = GameState::default();
        s.harvest.farming_lvl = 10;
        s.harvest.auto_collect_unlocked = true;
        s.harvest.auto_collect_enabled = true;
        s.harvest.plots = vec![Plot {
            id: 1, herb_name: "Healing Herb".into(), req_lvl: 1,
            growth_progress: 0.0, duration_seconds: 1.0, is_ready: false, auto_queue: false,
            proficiency_level: 1, proficiency_xp: 0,
        }];
        tick(&mut s, 3.5);
        assert_eq!(s.harvest.plots[0].proficiency_level, 1);
        assert!(s.harvest.plots[0].growth_progress > 0.0 && s.harvest.plots[0].growth_progress < 1.0);
        assert_eq!(s.lifetime.herbs_harvested, 1);
        assert!(s.harvest.farming_xp > 0.0);
    }

    #[test]
    fn locked_plot_resets_progress() {
        let mut s = GameState::default();
        s.harvest.farming_lvl = 1;
        s.harvest.plots = vec![Plot {
            id: 1, herb_name: "Healing Herb".into(), req_lvl: 5,
            growth_progress: 0.7, duration_seconds: 1.0, is_ready: false, auto_queue: true,
            proficiency_level: 1, proficiency_xp: 0,
        }];
        tick(&mut s, 1.0);
        assert_eq!(s.harvest.plots[0].growth_progress, 0.0);
        assert!(!s.harvest.plots[0].auto_queue);
    }
}
