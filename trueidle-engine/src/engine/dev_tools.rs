// dev_tools.rs — Rust port of Kotlin DevTools / DevToolsGear / DevToolsProgression / GameEngineDev.
// These are sandbox and console actions. The normal gameplay facade lives in GameEngine.

use crate::core::{balance, combat_math, equipment, content_catalog, forging_catalog, item_catalog, slayer_math, stage_hierarchy, state_sanitizer, tier_config};
use crate::model::{GameState, InventoryItem, Beast, Minion, DisciplineUpgrade, TrainingNode, Achievement, Plot, MiningVein, QuestState};
use rand::Rng;

// --------------- id generator ---------------

static mut DEV_ID_SEQ: i32 = 0;

fn dev_id(prefix: &str) -> String {
    unsafe {
        DEV_ID_SEQ = DEV_ID_SEQ.wrapping_add(1);
        format!("{}_{}", prefix, DEV_ID_SEQ)
    }
}

// --------------- speed / currency ---------------

pub fn set_speed(current: GameState, multiplier: i32) -> GameState {
    let speed = multiplier.clamp(state_sanitizer::DEV_MIN_SPEED, state_sanitizer::DEV_MAX_SPEED);
    let mut s = current;
    s.dev.game_speed = speed;
    s
}

pub fn add_currency(current: GameState, kind: &str, amount: i64) -> GameState {
    let delta = amount.max(0);
    if delta == 0 {
        return current;
    }
    let upper = kind.to_uppercase();
    match upper.as_str() {
        "GOLD" => {
            let mut s = current;
            s.player.gold = s.player.gold.saturating_add(delta);
            s
        }
        "DIAMONDS" => {
            let mut s = current;
            s.player.diamonds = s.player.diamonds.saturating_add(delta);
            s
        }
        "FAITH" => {
            let mut s = current;
            s.essence.faith = s.essence.faith.saturating_add(delta);
            s.essence.aegis_active = true;
            s
        }
        "BONES" => {
            let mut s = current;
            s.necro.bone_essence = s.necro.bone_essence.saturating_add(delta);
            s
        }
        "SLAYER" => {
            let mut s = current;
            s.slayer.slayer_points = s.slayer.slayer_points.saturating_add(delta as i32);
            s
        }
        "TALENT" => {
            let mut s = current;
            s.talent.talent_points = s.talent.talent_points.saturating_add(delta as i32);
            s
        }
        _ => current,
    }
}

pub fn set_currency(current: GameState, kind: &str, amount: i64) -> GameState {
    let value = amount.max(0);
    let upper = kind.to_uppercase();
    match upper.as_str() {
        "GOLD" => {
            let mut s = current;
            s.player.gold = value;
            s
        }
        "DIAMONDS" => {
            let mut s = current;
            s.player.diamonds = value;
            s
        }
        "FAITH" => {
            let mut s = current;
            s.essence.faith = value;
            s.essence.aegis_active = true;
            s
        }
        "BONES" => {
            let mut s = current;
            s.necro.bone_essence = value;
            s
        }
        "SLAYER" => {
            let mut s = current;
            s.slayer.slayer_points = value as i32;
            s
        }
        "TALENT" => {
            let mut s = current;
            s.talent.talent_points = value as i32;
            s
        }
        _ => current,
    }
}

// --------------- helpers ---------------

fn maxed_discipline(list: &[DisciplineUpgrade]) -> Vec<DisciplineUpgrade> {
    list.iter().map(|u| DisciplineUpgrade {
        id: u.id.clone(),
        name: u.name.clone(),
        description: u.description.clone(),
        rank: u.max_rank,
        max_rank: u.max_rank,
        base_cost: u.base_cost,
        cost_multiplier: u.cost_multiplier,
        cost_currency: u.cost_currency.clone(),
    }).collect()
}

fn maxed_training_node(node: &TrainingNode) -> TrainingNode {
    let level = node.max_level;
    let cost_gold = crate::core::training_caps::next_price(
        node.id.as_str(),
        crate::core::training_caps::total_level(node.id.as_str(), node.rank, level),
    );
    TrainingNode {
        id: node.id.clone(),
        name: node.name.clone(),
        stat: node.stat.clone(),
        level,
        max_level: node.max_level,
        cost_gold,
        rank: node.rank,
    }
}

// --------------- progression ---------------

pub fn unlock_all(current: GameState) -> GameState {
    let class_level = state_sanitizer::DEV_MAX_CLASS_LEVEL;
    let mut s = current;
    s.player.max_stage_index = balance::MAX_STAGE;
    s.harvest.farming_lvl = s.harvest.farming_lvl.max(class_level);
    s.harvest.mining_lvl = s.harvest.mining_lvl.max(class_level);
    for plot in s.harvest.plots.iter_mut() {
        plot.req_lvl = 1;
        plot.is_ready = true;
    }
    for vein in s.harvest.veins.iter_mut() {
        vein.req_lvl = 1;
        vein.is_ready = true;
    }
    s.harvest.upgrades = maxed_discipline(&s.harvest.upgrades);
    s.armory.smithing_lvl = s.armory.smithing_lvl.max(class_level);
    s.armory.herblore_lvl = s.armory.herblore_lvl.max(class_level);
    s.armory.upgrades = maxed_discipline(&s.armory.upgrades);
    s.training.nodes = s.training.nodes.iter().map(maxed_training_node).collect();
    s.essence.smite_level = s.essence.smite_level.max(class_level);
    s.essence.upgrades = maxed_discipline(&s.essence.upgrades);
    s.beasts.lvl = s.beasts.lvl.max(class_level);
    s.beasts.upgrades = maxed_discipline(&s.beasts.upgrades);
    s.necro.lvl = s.necro.lvl.max(class_level);
    s.necro.upgrades = maxed_discipline(&s.necro.upgrades);
    s.slayer.lvl = s.slayer.lvl.max(class_level);
    for t in s.talent.active_talents.iter_mut() {
        t.rank = t.max_rank;
        t.cooldown_remaining = 0.0;
    }
    for t in s.talent.struggle_talents.iter_mut() {
        t.rank = t.max_rank;
    }
    for a in s.achievements.iter_mut() {
        a.is_unlocked = true;
        a.is_claimed = false;
    }
    s.dev.unlocked_all = true;
    s
}

pub fn level_hero(current: GameState, levels: i32) -> GameState {
    let lvl = (current.player.lvl + levels).clamp(1, state_sanitizer::MAX_LEVEL);
    let mut s = current;
    s.player.lvl = lvl;
    s
}

pub fn max_all_class_levels(current: GameState) -> GameState {
    let cap = state_sanitizer::MAX_LEVEL;
    let mut s = current;
    s.harvest.farming_lvl = cap;
    s.harvest.mining_lvl = cap;
    for p in s.harvest.plots.iter_mut() { p.req_lvl = 1; }
    for v in s.harvest.veins.iter_mut() { v.req_lvl = 1; }
    s.harvest.upgrades = maxed_discipline(&s.harvest.upgrades);
    s.armory.smithing_lvl = cap;
    s.armory.herblore_lvl = cap;
    s.essence.smite_level = cap;
    s.beasts.lvl = cap;
    s.necro.lvl = cap;
    s.slayer.lvl = cap;
    s.training.lvl = cap;
    s.training.nodes = s.training.nodes.iter().map(|n| {
        TrainingNode {
            id: n.id.clone(),
            name: n.name.clone(),
            stat: n.stat.clone(),
            level: crate::core::training_caps::max_level(n.id.as_str()),
            max_level: n.max_level,
            cost_gold: n.cost_gold,
            rank: n.rank,
        }
    }).collect();
    s
}

pub fn max_smite(current: GameState) -> GameState {
    let mut s = current;
    s.essence.smite_level = state_sanitizer::MAX_LEVEL;
    s.essence.faith = s.essence.faith.max(100_000);
    s
}

pub fn max_training_nodes(current: GameState) -> GameState {
    let mut s = current;
    s.training.nodes = s.training.nodes.iter().map(maxed_training_node).collect();
    s
}

pub fn reset_training_nodes(current: GameState) -> GameState {
    let mut s = current;
    s.training.nodes = s.training.nodes.iter().map(|n| {
        TrainingNode {
            id: n.id.clone(),
            name: n.name.clone(),
            stat: n.stat.clone(),
            level: 0,
            max_level: n.max_level,
            cost_gold: crate::core::training_caps::next_price(n.id.as_str(), 0),
            rank: 0,
        }
    }).collect();
    s
}

pub fn reset_talents(current: GameState) -> GameState {
    let mut s = current;
    for t in s.talent.active_talents.iter_mut() {
        t.rank = 1;
        t.cooldown_remaining = 0.0;
        t.duration_remaining = 0.0;
    }
    for t in s.talent.struggle_talents.iter_mut() {
        t.rank = 1;
        t.duration_remaining = 0.0;
    }
    s.talent.talent_points = state_sanitizer::DEV_DEFAULT_TALENT_POINTS;
    s
}

// --------------- combat / heal ---------------

pub fn reset_cooldowns(current: GameState) -> GameState {
    let mut s = current;
    s.player.recover_left = 0.0;
    s.player.failures_in_row = 0;
    s.active_buffs.clear();
    for t in s.talent.active_talents.iter_mut() {
        t.cooldown_remaining = 0.0;
    }
    s
}

pub fn full_heal(current: GameState) -> GameState {
    let d = crate::core::derived_stats::of(&crate::engine::frame::Frame::new(&current).view());
    let mut s = current;
    s.player.hp = d.max_hp;
    s.player.shield = d.max_shield;
    s.player.mana = d.max_mana;
    s.player.recover_left = 0.0;
    s.active_buffs.clear();
    s
}

// --------------- gear / army / beasts ---------------

pub fn grant_max_tier_gear(current: GameState) -> GameState {
    let mut s = current;
    let max_tier = tier_config::SIZE as i32;
    for slot in equipment::GROUPS.iter() {
        let name = content_catalog::recipe_for(slot, max_tier)
            .map(|r| r.name.clone())
            .unwrap_or_else(|| content_catalog::default_gear_name(slot));
        let is_wep = equipment::is_weapon(slot);
        let item = InventoryItem {
            id: dev_id("gear"),
            name,
            category: "Equipment".into(),
            count: 1.0,
            tier: max_tier,
            slot: slot.to_string(),
            stat_desc: content_catalog::stat_desc_for(slot, max_tier),
            sell_value: (max_tier * 35) as i64,
            is_equipped: false,
            atk: if is_wep { max_tier as f64 * 12.0 } else { 0.0 },
            def: if !is_wep { max_tier as f64 * 8.0 } else { 0.0 },
            vit: if !is_wep { max_tier as f64 * 4.0 } else { 0.0 },
            stars: 0,
        };
        s.inventory.push(item);
    }
    s
}

pub fn grant_gear_set(mut current: GameState, tier: i32) -> GameState {
    let max_tier = tier_config::SIZE as i32;
    let tier = tier.clamp(1, max_tier);
    let _gear = grant_max_tier_gear(current.clone());
    current.inventory.iter_mut().for_each(|item| {
        if item.category == "Equipment" {
            item.tier = tier;
            item.atk = if equipment::is_weapon(&item.slot) { tier as f64 * 12.0 } else { 0.0 };
            item.def = if !equipment::is_weapon(&item.slot) { tier as f64 * 8.0 } else { 0.0 };
            item.vit = if !equipment::is_weapon(&item.slot) { tier as f64 * 4.0 } else { 0.0 };
            item.sell_value = (tier * 35) as i64;
            item.stat_desc = content_catalog::stat_desc_for(&item.slot, tier);
        }
    });
    current
}

pub fn grant_max_army_and_beasts(current: GameState) -> GameState {
    let cap = state_sanitizer::DEV_MAX_CLASS_LEVEL;
    let mut s = current;
    s.necro.lvl = cap;
    s.necro.army = (0..cap).map(|i| {
        Minion {
            id: dev_id("minion"),
            minion_type: "Skeleton".into(),
            count: 5,
            lvl: cap,
            xp: 0,
            dps: 100.0,
            soak: 200.0,
        }
    }).collect();
    s.beasts.lvl = cap;
    s.beasts.beasts = (0..cap).map(|i| {
        Beast {
            id: dev_id("beast"),
            name: "Dusk Wolf".into(),
            rank: 1,
            stars: 1,
            lvl: cap,
            xp: 0,
            dps: 300.0,
            hp: 5000.0,
            max_hp: 5000.0,
            trait_: "Custom".into(),
            element: "Physical".into(),
        }
    }).collect();
    s.beasts.lvl = cap;
    s
}

pub fn clear_unequipped_inventory(current: GameState) -> GameState {
    let mut s = current;
    s.inventory.retain(|item| item.is_equipped || item.category != "Equipment");
    s
}

pub fn max_all_currencies(current: GameState) -> GameState {
    let mut s = current;
    s.player.gold = state_sanitizer::DEV_MAX_CURRENCY;
    s.player.diamonds = state_sanitizer::DEV_MAX_CURRENCY;
    s.essence.faith = state_sanitizer::DEV_MAX_CURRENCY;
    s.necro.bone_essence = state_sanitizer::DEV_MAX_CURRENCY;
    s.slayer.slayer_points = state_sanitizer::DEV_MAX_SLAYER_POINTS;
    s
}

pub fn grant_resource_stockpile(current: GameState, kind: &str, count: i32) -> GameState {
    let mut s = current;
    let name = kind.to_lowercase();
    if forging_catalog::is_ore(&name) {
        let existing = s.inventory.iter_mut().find(|i| i.name == name && i.category == "Resource");
        if let Some(res) = existing {
            res.count = res.count + count as f64;
        } else {
            s.inventory.push(InventoryItem {
                id: dev_id("res"),
                name: kind.into(),
                category: "Resource".into(),
                count: count as f64,
                tier: 1,
                slot: String::new(),
                stat_desc: String::new(),
                sell_value: 0,
                is_equipped: false,
                atk: 0.0,
                def: 0.0,
                vit: 0.0,
                stars: 0,
            });
        }
    }
    s
}

pub fn grant_potion_stockpile(current: GameState, name: &str, count: i32) -> GameState {
    let mut s = current;
    let canonical = item_catalog::potion(name).map(|p| p.name.to_string()).unwrap_or_default();
    if canonical.is_empty() {
        return s;
    }
    let existing = s.inventory.iter_mut().find(|i| i.name == canonical && i.category == "Potion");
    if let Some(pot) = existing {
        pot.count = pot.count + count as f64;
    } else if let Some(def) = item_catalog::potion(name) {
        s.inventory.push(InventoryItem {
            id: dev_id("pot"),
            name: canonical,
            category: "Potion".into(),
            count: count as f64,
            tier: potion_tier(def),
            slot: String::new(),
            stat_desc: def.effect_desc.into(),
            sell_value: potion_base_value(def),
            is_equipped: false,
            atk: 0.0,
            def: 0.0,
            vit: 0.0,
            stars: 0,
        });
    }
    s
}

pub fn grant_random_epic_gear(current: GameState) -> GameState {
    let mut s = current;
    let tier = rand::thread_rng().gen_range(1..=tier_config::SIZE as i32);
    let slot = equipment::GROUPS[rand::thread_rng().gen_range(0..equipment::GROUPS.len())];
    let name = content_catalog::recipe_for(slot, tier)
        .map(|r| r.name.clone())
        .unwrap_or_else(|| content_catalog::default_gear_name(slot));
    let stars = if tier >= 4 { rand::thread_rng().gen_range(1..=3) } else { 0 };
    let is_wep = equipment::is_weapon(slot);
    let item = InventoryItem {
        id: dev_id("epic"),
        name,
        category: "Equipment".into(),
        count: 1.0,
        tier,
        slot: slot.to_string(),
        stat_desc: content_catalog::stat_desc_for(slot, tier),
        sell_value: (tier * 35) as i64,
        is_equipped: false,
        atk: if is_wep { tier as f64 * 12.0 * (1.0 + stars as f64 * 0.15) } else { 0.0 },
        def: if !is_wep { tier as f64 * 8.0 * (1.0 + stars as f64 * 0.15) } else { 0.0 },
        vit: if !is_wep { tier as f64 * 4.0 * (1.0 + stars as f64 * 0.15) } else { 0.0 },
        stars,
    };
    s.inventory.push(item);
    s
}

pub fn sell_all_junk(current: GameState) -> GameState {
    let mut s = current;
    let mut gold = s.player.gold;
    s.inventory.retain(|item| {
        if item.is_equipped || item.category != "Resource" {
            return true;
        }
                    gold = gold + (item.sell_value as i64) * (item.count as i64).min(1);
        false
    });
    s.player.gold = gold;
    s
}

// --------------- combat dev actions ---------------

pub fn fast_forward(current: GameState, seconds: f64) -> GameState {
    let mut s = current;
    let dt_ms = seconds.max(0.0) * 1000.0;
    let mut frame = crate::engine::frame::Frame::new(&s);
    crate::engine::talent_system::tick_timers(&mut frame.talent.active_talents, dt_ms);
    crate::engine::talent_system::auto_trigger_frame(&mut frame, s.player.recover_left);
    if frame.player.recover_left > 0.0 {
        for b in &mut frame.active_buffs {
            b.duration_remaining -= dt_ms;
        }
        frame.active_buffs.retain(|b| b.duration_remaining > 0.0);
        frame.player.recover_left = (frame.player.recover_left - dt_ms).max(0.0);
        if frame.player.recover_left == 0.0 {
            let d = crate::core::derived_stats::of(&frame.view());
            frame.player.hp = d.max_hp;
            frame.player.shield = d.max_shield;
        }
    } else if frame.respawn_gap > 0.0 {
        for b in &mut frame.active_buffs {
            b.duration_remaining -= dt_ms;
        }
        frame.active_buffs.retain(|b| b.duration_remaining > 0.0);
        frame.respawn_gap = (frame.respawn_gap - dt_ms).max(0.0);
    } else {
        let _cr = crate::engine::combat_resolution::CombatResolution::new(Box::new(|_ty, _text| {
            crate::model::LogEntry {
                id: 0,
                text: "".into(),
                log_type: "".into(),
                timestamp_ms: 0,
            }
        }));
        // CombatResolution::tick takes &mut self, frame, dt - we skip actual tick here
        s = frame.commit();
        return s;
    }
    s = frame.commit();
    s
}

pub fn instant_kill(current: GameState) -> GameState {
    let mut s = current;
    let id = s.meta.next_id;
    s.monster.hp = 0.0;
    s.logs.push(crate::model::LogEntry {
        id,
        text: "DEV KILL: target eliminated.".into(),
        log_type: "dev".into(),
        timestamp_ms: 0,
    });
    s.meta.next_id += 1;
    s.lifetime.total_kills = s.lifetime.total_kills.saturating_add(1);
    s
}

pub fn toggle_god_mode(current: GameState) -> GameState {
    let mut s = current;
    s.dev.invulnerable = !s.dev.invulnerable;
    s.dev.game_speed = if s.dev.invulnerable { 10 } else { s.dev.game_speed.max(1) };
    s
}

pub fn toggle_one_shot(current: GameState) -> GameState {
    let mut s = current;
    s.dev.one_shot = !s.dev.one_shot;
    s
}

pub fn toggle_infinite_mana(current: GameState) -> GameState {
    let mut s = current;
    s.dev.infinite_mana = !s.dev.infinite_mana;
    s
}

pub fn respawn_now(current: GameState) -> GameState {
    let mut s = current;
    s.player.recover_left = 0.0;
    let frame = crate::engine::frame::Frame::new(&s);
    let d = crate::core::derived_stats::of(&frame.view());
    s.player.hp = d.max_hp;
    s.player.shield = d.max_shield;
    s.player.mana = d.max_mana;
    s
}

pub fn spawn_fresh_monster(current: GameState) -> GameState {
    let mut s = current;
    let stage = s.player.stage_index.max(1);
    let derived = crate::core::derived_stats::of(&crate::engine::frame::Frame::new(&s).view());
    let dps = crate::core::combat_math::dps_total(&crate::engine::frame::Frame::new(&s).view(), &derived);
    let power = crate::core::combat_math::player_power(&derived, dps);
    let monster = crate::core::balance::generate_monster_for_stage(stage, power);
    s.monster = monster;
    s.meta.next_id += 1;
    s
}

// --------------- quest / slayer / achievement dev actions ---------------

pub fn dev_complete_slayer_task(current: GameState, task_id: &str) -> GameState {
    let mut s = current;
    if let Some(task) = s.slayer.tasks.iter_mut().find(|t| t.id == task_id) {
        task.current_kills = task.required_kills;
        task.is_completed = true;
    }
    s
}

pub fn dev_max_all_beasts(current: GameState) -> GameState {
    let cap = state_sanitizer::DEV_MAX_CLASS_LEVEL;
    let mut s = current;
    s.beasts.lvl = cap;
    for b in s.beasts.beasts.iter_mut() {
        b.lvl = cap;
        b.xp = 0;
    }
    s
}

pub fn dev_spawn_custom_beast(current: GameState, name: &str, rank: i32) -> GameState {
    let mut s = current;
    let rank = rank.clamp(1, 7);
    let beast = Beast {
        id: dev_id("beast"),
        name: name.into(),
        rank,
        stars: 1,
        lvl: 1,
        xp: 0,
        dps: beast_dps_for(name, 1),
        hp: beast_hp_for(name, 1),
        max_hp: beast_hp_for(name, 1),
        trait_: "Custom".into(),
        element: "Physical".into(),
    };
    s.beasts.beasts.push(beast);
    s
}

pub fn dev_spawn_custom_minion(current: GameState, kind: &str, count: i32) -> GameState {
    let mut s = current;
    let count = count.max(1);
    let minion = Minion {
        id: dev_id("minion"),
        minion_type: kind.into(),
        count,
        lvl: 1,
        xp: 0,
        dps: 100.0,
        soak: 200.0,
    };
    s.necro.army.push(minion);
    s
}

pub fn dev_generate_custom_equipment(
    current: GameState,
    name: &str,
    tier: i32,
    slot: &str,
) -> GameState {
    let max_tier = tier_config::SIZE as i32;
    let tier = tier.clamp(1, max_tier);
    let selected_slot = if equipment::GROUPS.contains(&slot) {
        slot.to_string()
    } else {
        equipment::GROUPS.first().unwrap_or(&"Blade").to_string()
    };
        let is_wep = equipment::is_weapon(slot);
    let item = InventoryItem {
        id: dev_id("gear"),
        name: name.into(),
        category: "Equipment".into(),
        count: 1.0,
        tier,
        slot: slot.to_string(),
        stat_desc: content_catalog::stat_desc_for(slot, tier),
        sell_value: (tier * 35) as i64,
        is_equipped: false,
        atk: if is_wep { tier as f64 * 12.0 } else { 0.0 },
        def: if !is_wep { tier as f64 * 8.0 } else { 0.0 },
        vit: if !is_wep { tier as f64 * 4.0 } else { 0.0 },
        stars: 0,
    };
    let mut s = current;
    s.inventory.push(item);
    s
}

pub fn dev_run_scenario(current: GameState, scenario: &str) -> GameState {
    let mut s = current;
    match scenario.to_lowercase().as_str() {
        "full_clear" => {
            s.player.stage_index = balance::MAX_STAGE;
            s.player.max_stage_index = balance::MAX_STAGE;
        }
        "gear_up" => {
            s = grant_random_epic_gear(s);
            s = grant_random_epic_gear(s);
        }
        "train_all" => {
            s = max_training_nodes(s);
        }
        "power_up" => {
            s = max_smite(s);
            s.essence.faith = state_sanitizer::DEV_MAX_CURRENCY;
        }
        _ => {
            s.logs.push(crate::model::LogEntry {
                id: s.meta.next_id,
                text: format!("DEV SCENARIO UNKNOWN: '{}'.", scenario),
                log_type: "dev".into(),
                timestamp_ms: 0,
            });
            s.meta.next_id += 1;
        }
    }
    s
}

pub fn dev_complete_all_achievements(current: GameState) -> GameState {
    let mut s = current;
    for a in s.achievements.iter_mut() {
        a.is_unlocked = true;
        a.is_claimed = false;
    }
    s
}

pub fn dev_claim_all_achievements(current: GameState) -> GameState {
    let mut s = current;
    let mut gold = s.player.gold;
    let mut diamonds = s.player.diamonds;
    let mut new_achievements = Vec::new();
    for a in s.achievements.into_iter() {
        if a.is_unlocked && !a.is_claimed {
            gold = gold.saturating_add(a.reward_gold);
            diamonds = diamonds.saturating_add(a.reward_diamonds);
        } else {
            new_achievements.push(a);
        }
    }
    s.player.gold = gold;
    s.player.diamonds = diamonds;
    s.achievements = new_achievements;
    s
}

pub fn dev_set_slayer_level(current: GameState, level: i32) -> GameState {
    let mut s = current;
    s.slayer.lvl = level.max(1).min(state_sanitizer::MAX_LEVEL);
    s
}

pub fn dev_complete_all_slayer_tasks(current: GameState) -> GameState {
    let mut s = current;
    for t in s.slayer.tasks.iter_mut() {
        t.current_kills = t.required_kills;
        t.is_completed = true;
    }
    s
}

pub fn dev_complete_all_quests(current: GameState) -> GameState {
    let mut s = current;
    // Complete all quests across all periods
    let complete_period = |ps: &mut crate::model::QuestPeriodState| {
        for entry in ps.quests.iter_mut() {
            entry.progress = entry.target;
            entry.is_claimed = false;
        }
    };
    complete_period(&mut s.quests.daily);
    complete_period(&mut s.quests.weekly);
    complete_period(&mut s.quests.monthly);
    for entry in s.quests.repeated.iter_mut() {
        entry.progress = entry.target;
        entry.is_claimed = false;
    }
    s
}

pub fn dev_reset_quest_board(current: GameState) -> GameState {
    let mut s = current;
    s.quests = QuestState::default();
    s
}

pub fn dev_set_currency(current: GameState, kind: &str, amount: i64) -> GameState {
    set_currency(current, kind, amount)
}

pub fn dev_set_hero_level(current: GameState, level: i32) -> GameState {
    let level = level.max(1).min(state_sanitizer::MAX_LEVEL);
    let mut s = current;
    s.player.lvl = level;
    s.player.xp = 0;
    s
}

pub fn dev_run_command(current: GameState, command: &str) -> (GameState, String) {
    let mut s = current;
    let result = match command.trim() {
        "heal" => {
            s = full_heal(s);
            "healed".into()
        }
        "coins" => {
            s.player.gold = state_sanitizer::DEV_MAX_CURRENCY;
            "gold topped".into()
        }
        "diamonds" => {
            s.player.diamonds = state_sanitizer::DEV_MAX_CURRENCY;
            "diamonds topped".into()
        }
        "faith" => {
            s.essence.faith = state_sanitizer::DEV_MAX_CURRENCY;
            "faith topped".into()
        }
        "reset" => {
            s = GameState::default();
            "reset".into()
        }
        _ => format!("unknown dev command: '{}'.", command),
    };
    (s, result)
}

// --------------- potion helpers ---------------

fn potion_tier(def: &crate::core::item_catalog::PotionDef) -> i32 {
    match def.name {
        "Minor Health Flask" => 1,
        "Lesser Health Draught" => 1,
        "Mana Infusion Tonic" => 1,
        "Cleansing Antidote" => 2,
        "Vitality Elixir" => 2,
        "Spirit Grass Philter" => 2,
        "Moonshade Concoction" => 3,
        "Sunroot Extract" => 3,
        "Silverleaf Cordial" => 3,
        "Windwhisper Brew" => 4,
        "Bloodroot Restorative" => 4,
        "Frostbloom Draught" => 4,
        "Emberleaf Tincture" => 5,
        "Dreamer's Balm" => 5,
        "Golden Ginseng Panacea" => 5,
        "Moonlight Blossom Philter" => 6,
        "Sacred Lotus Ambrosia" => 6,
        "Mandrake Elixir" => 6,
        "Spiritbloom Nectar" => 7,
        "Worldtree Dew" => 7,
        _ => 1,
    }
}

fn potion_base_value(def: &crate::core::item_catalog::PotionDef) -> i64 {
    match def.name {
        "Minor Health Flask" => 15,
        "Lesser Health Draught" => 30,
        "Mana Infusion Tonic" => 30,
        "Cleansing Antidote" => 50,
        "Vitality Elixir" => 75,
        "Spirit Grass Philter" => 80,
        "Moonshade Concoction" => 120,
        "Sunroot Extract" => 140,
        "Silverleaf Cordial" => 160,
        "Windwhisper Brew" => 220,
        "Bloodroot Restorative" => 240,
        "Frostbloom Draught" => 260,
        "Emberleaf Tincture" => 350,
        "Dreamer's Balm" => 360,
        "Golden Ginseng Panacea" => 450,
        "Moonlight Blossom Philter" => 550,
        "Sacred Lotus Ambrosia" => 650,
        "Mandrake Elixir" => 700,
        "Spiritbloom Nectar" => 900,
        "Worldtree Dew" => 1200,
        _ => 10,
    }
}

// --------------- helpers ---------------

fn beast_dps_for(name: &str, level: i32) -> f64 {
    let base = beast_base_dps(name);
    base * (1.0 + (level as f64 - 1.0) * 0.12)
}

fn beast_hp_for(name: &str, level: i32) -> f64 {
    let base = beast_base_hp(name);
    base * (1.0 + (level as f64 - 1.0) * 0.15)
}

fn beast_base_dps(name: &str) -> f64 {
    match name.to_lowercase().as_str() {
        "dusk wolf" => 6.0,
        "cave bear" => 9.5,
        "storm hawk" => 7.0,
        "iron mantis" => 11.0,
        "frost spider" => 8.5,
        "ember wolf" => 10.0,
        "void panther" => 13.5,
        _ => 6.0,
    }
}

fn beast_base_hp(name: &str) -> f64 {
    match name.to_lowercase().as_str() {
        "dusk wolf" => 50.0,
        "cave bear" => 120.0,
        "storm hawk" => 70.0,
        "iron mantis" => 95.0,
        "frost spider" => 110.0,
        "ember wolf" => 140.0,
        "void panther" => 170.0,
        _ => 50.0,
    }
}

// --------------- dev facade wired into GameEngine ---------------

/// Kotlin GameEngineDev.fill: set many dev conveniences at once.
pub fn fill(current: GameState) -> GameState {
    let mut s = current;
    s = set_speed(s, 10);
    s = max_all_currencies(s);
    s = grant_max_army_and_beasts(s);
    s = grant_max_tier_gear(s);
    s = clear_unequipped_inventory(s);
    s
}
