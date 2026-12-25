// core/state_sanitizer.rs — Rust port of Kotlin engine/StateSanitizer.sanitize().

use crate::core::{balance, combat_speed, content_catalog, equipment, item_catalog, tier_config, training_caps};
use crate::model::*;

pub const DEV_MIN_SPEED: i32 = 1;
pub const DEV_MAX_SPEED: i32 = 100;
pub const DEV_MAX_CURRENCY: i64 = 10_000_000_000_000;
pub const DEV_MAX_CLASS_LEVEL: i32 = 100;
pub const DEV_MAX_SLAYER_POINTS: i32 = 1_000_000;
pub const DEV_DEFAULT_TALENT_POINTS: i32 = 50;
pub const RESERVED_ID_FLOOR: i64 = 100;
pub const MAX_LEVEL: i32 = 100;
pub const AUTO_COLLECT_LEVEL: i32 = 10;
pub const AUTO_POTION_THRESHOLDS: [i32; 4] = [0, 30, 50, 75];

fn clamp_f64(v: f64, lo: f64, hi: f64) -> f64 {
    if v.is_nan() { lo } else { v.clamp(lo, hi) }
}

fn suffix_number(id: &str) -> Option<i64> {
    let idx = id.rfind(|c| c == '_' || c == '-')?;
    let rest = &id[idx + 1..];
    if rest.is_empty() || !rest.bytes().all(|b| b.is_ascii_digit()) { return None; }
    rest.parse::<i64>().ok()
}

/// Kotlin StateSanitizer.nextIdFrom: recover the counter from logs and item ids.
pub fn next_id_from(source: &GameState) -> i64 {
    let mut max = RESERVED_ID_FLOOR - 1;
    for log in &source.logs { max = max.max(log.id); }
    for id in source.inventory.iter().map(|i| i.id.as_str())
        .chain(source.beasts.beasts.iter().map(|b| b.id.as_str()))
        .chain(source.necro.army.iter().map(|m| m.id.as_str()))
    {
        if let Some(n) = suffix_number(id) { max = max.max(n); }
    }
    (max + 1).max(source.meta.next_id).max(RESERVED_ID_FLOOR)
}

fn clamp_upgrades(list: &mut [DisciplineUpgrade]) {
    for u in list.iter_mut() {
        u.rank = u.rank.clamp(0, u.max_rank.max(0));
    }
}

fn clamp_talents(list: &mut [Talent]) {
    for t in list.iter_mut() {
        t.rank = t.rank.clamp(0, t.max_rank.max(0));
        t.cooldown_remaining = t.cooldown_remaining.max(0.0);
        t.duration_remaining = t.duration_remaining.max(0.0);
        t.proficiency_xp = t.proficiency_xp.max(0);
    }
}

/// Kotlin StateSanitizer.sanitize.
pub fn sanitize(input: GameState) -> GameState {
    let mut s = input.clone();

    // ---- Meta ----
    s.meta.saved_wall_ms = s.meta.saved_wall_ms.max(0);
    s.meta.saved_elapsed_ms = s.meta.saved_elapsed_ms.max(0);
    s.meta.boot_count = s.meta.boot_count.max(0);
    let name = s.meta.player_name.trim();
    let clipped: String = name.chars().take(24).collect();
    s.meta.player_name = if clipped.is_empty() { "Commander".into() } else { clipped };
    s.meta.next_id = next_id_from(&input).max(RESERVED_ID_FLOOR);

    // ---- Player ----
    let p = &mut s.player;
    p.lvl = p.lvl.clamp(1, MAX_LEVEL);
    p.xp = p.xp.max(0);
    p.gold = p.gold.max(0);
    p.diamonds = p.diamonds.max(0);
    p.hp = p.hp.max(0.0);
    p.shield = p.shield.max(0.0);
    p.mana = p.mana.max(0.0);
    p.max_stage_index = p.max_stage_index.clamp(1, balance::MAX_STAGE);
    p.stage_index = p.stage_index.clamp(1, p.max_stage_index);
    let required = balance::kills_required_for(p.stage_index);
    p.kills_in_stage = p.kills_in_stage.clamp(0, required);
    p.recover_left = clamp_f64(p.recover_left, 0.0, balance::RECOVERY_SECONDS);
    p.failures_in_row = p.failures_in_row.max(0);
    p.combat_speed = combat_speed::sanitize(p.combat_speed, p.lvl);

    // ---- Inventory: canonicalize equipment slots, dedupe equipped ----
    let mut seen_equipped: Vec<String> = Vec::new();
    for item in s.inventory.iter_mut() {
        let is_equip = item.category == "Equipment"
            || equipment::GROUPS.contains(&equipment::canonical_slot(&item.slot));
        if !is_equip { continue; }
        let migrated = equipment::canonical_slot(&item.slot).to_string();
        let is_wep = equipment::is_weapon(&migrated);
        let tier = item.tier;
        let atk = if is_wep { if item.atk > 0.0 { item.atk } else { tier as f64 * 12.0 } } else { 0.0 };
        let def = if !is_wep { if item.def > 0.0 { item.def } else { tier as f64 * 8.0 } } else { 0.0 };
        let vit = if !is_wep { if item.vit > 0.0 { item.vit } else { tier as f64 * 4.0 } } else { 0.0 };
        let stat_desc = if is_wep {
            format!("+{} ATK", atk as i64)
        } else {
            format!("+{} DEF, +{} VIT", def as i64, vit as i64)
        };
        let key = migrated.to_lowercase();
        let equipped = item.is_equipped && !seen_equipped.contains(&key);
        if equipped { seen_equipped.push(key); }
        item.slot = migrated;
        item.atk = atk;
        item.def = def;
        item.vit = vit;
        item.stat_desc = stat_desc;
        item.is_equipped = equipped;
    }
    // Active weapon slot: preferred equipped weapon, else Blade -> Rifle -> Sidearm.
    let canonical_active = equipment::canonical_slot(&s.player.active_weapon_slot).to_string();
    let has_equipped = |slot: &str| s.inventory.iter().any(|i| {
        i.is_equipped && equipment::canonical_slot(&i.slot).eq_ignore_ascii_case(slot)
    });
    let resolved = if equipment::is_weapon(&canonical_active) && has_equipped(&canonical_active) {
        Some(canonical_active.clone())
    } else {
        ["Blade", "Rifle", "Sidearm"].iter().find(|slot| has_equipped(slot)).map(|s| s.to_string())
    };
    s.player.active_weapon_slot = resolved.unwrap_or_else(|| {
        if equipment::is_weapon(&canonical_active) { canonical_active } else { "Blade".into() }
    });

    // ---- Monster: regenerate on stale floor / impossible hp ----
    let expected = balance::generate_monster_for_stage(s.player.stage_index, 0.0);
    let m = &s.monster;
    if m.hp <= 0.0 || m.max_hp <= 0.0 || m.lvl != expected.lvl || m.is_boss != expected.is_boss {
        s.monster = expected;
    } else {
        s.monster.hp = clamp_f64(s.monster.hp, 0.0, s.monster.max_hp);
        let max_shield = s.monster.max_shield.max(0.0);
        s.monster.shield = clamp_f64(s.monster.shield, 0.0, max_shield);
    }

    // ---- Potions / buffs / dev ----
    if !AUTO_POTION_THRESHOLDS.contains(&s.potion_settings.hp_auto_threshold_pct) {
        s.potion_settings.hp_auto_threshold_pct = 0;
    }
    if !AUTO_POTION_THRESHOLDS.contains(&s.potion_settings.mp_auto_threshold_pct) {
        s.potion_settings.mp_auto_threshold_pct = 0;
    }
    if item_catalog::potion(&s.potion_settings.selected_hp_potion).is_none() {
        s.potion_settings.selected_hp_potion = "Minor Health Flask".into();
    }
    if item_catalog::potion(&s.potion_settings.selected_mp_potion).is_none() {
        s.potion_settings.selected_mp_potion = "Mana Infusion Tonic".into();
    }
    s.active_buffs.retain(|b| b.duration_remaining > 0.0);
    s.dev.game_speed = s.dev.game_speed.clamp(DEV_MIN_SPEED, DEV_MAX_SPEED);

    // ---- Necro ----
    s.necro.lvl = s.necro.lvl.clamp(1, MAX_LEVEL);
    s.necro.xp = s.necro.xp.max(0);
    s.necro.bone_essence = s.necro.bone_essence.max(0);
    let mut remaining = balance::MINION_CAP;
    let mut army: Vec<Minion> = Vec::new();
    for minion in &s.necro.army {
        if remaining <= 0 { break; }
        let count = minion.count.clamp(1, remaining);
        remaining -= count;
        let mut m = minion.clone();
        m.count = count;
        m.lvl = m.lvl.clamp(1, MAX_LEVEL);
        army.push(m);
    }
    s.necro.army = army;
    clamp_upgrades(&mut s.necro.upgrades);

    // ---- Harvest ----
    s.harvest.farming_lvl = s.harvest.farming_lvl.clamp(1, MAX_LEVEL);
    s.harvest.mining_lvl = s.harvest.mining_lvl.clamp(1, MAX_LEVEL);
    s.harvest.farming_xp = if s.harvest.farming_xp.is_finite() { s.harvest.farming_xp.max(0.0) } else { 0.0 };
    s.harvest.mining_xp = if s.harvest.mining_xp.is_finite() { s.harvest.mining_xp.max(0.0) } else { 0.0 };
    s.harvest.auto_collect_unlocked = s.harvest.auto_collect_unlocked
        || s.harvest.farming_lvl >= AUTO_COLLECT_LEVEL
        || s.harvest.mining_lvl >= AUTO_COLLECT_LEVEL;
    let farm_lvl = s.harvest.farming_lvl;
    let farm_cap = 1 + farm_lvl / 10;
    let mut farm_queues = 0;
    for (idx, plot) in s.harvest.plots.iter_mut().enumerate() {
        let req = if idx == 0 { 1 } else { idx as i32 * 5 };
        let allowed = plot.auto_queue && farm_lvl >= req && farm_queues < farm_cap;
        if allowed { farm_queues += 1; }
        plot.id = idx as i32;
        plot.req_lvl = req;
        plot.growth_progress = clamp_f64(plot.growth_progress, 0.0, 1.0);
        plot.is_ready = plot.is_ready && farm_lvl >= req;
        plot.auto_queue = allowed;
        plot.proficiency_level = plot.proficiency_level.clamp(1, 100);
        plot.proficiency_xp = plot.proficiency_xp.max(0);
    }
    let mine_lvl = s.harvest.mining_lvl;
    let mine_cap = 1 + mine_lvl / 10;
    let mut mine_queues = 0;
    for (idx, vein) in s.harvest.veins.iter_mut().enumerate() {
        let req = if idx == 0 { 1 } else { idx as i32 * 5 };
        let allowed = vein.auto_queue && mine_lvl >= req && mine_queues < mine_cap;
        if allowed { mine_queues += 1; }
        vein.id = idx as i32;
        vein.req_lvl = req;
        vein.mining_progress = clamp_f64(vein.mining_progress, 0.0, 1.0);
        vein.is_ready = vein.is_ready && mine_lvl >= req;
        vein.auto_queue = allowed;
        vein.proficiency_level = vein.proficiency_level.clamp(1, 100);
        vein.proficiency_xp = vein.proficiency_xp.max(0);
    }
    clamp_upgrades(&mut s.harvest.upgrades);

    // ---- Armory / Forge ----
    s.armory.smithing_lvl = s.armory.smithing_lvl.clamp(1, MAX_LEVEL);
    s.armory.herblore_lvl = s.armory.herblore_lvl.clamp(1, MAX_LEVEL);
    s.armory.smithing_xp = s.armory.smithing_xp.max(0);
    s.armory.herblore_xp = s.armory.herblore_xp.max(0);
    clamp_upgrades(&mut s.armory.upgrades);

    clamp_upgrades(&mut s.forge.smelting_upgrades);
    clamp_upgrades(&mut s.forge.merge_upgrades);
    for batch in s.forge.batches.iter_mut() {
        batch.remaining_seconds = if batch.remaining_seconds.is_finite() {
            clamp_f64(batch.remaining_seconds, 0.0, 20.0)
        } else { 5.0 };
        batch.bars = batch.bars.clamp(1, 11);
    }
    s.forge.auto_craft_tier = s.forge.auto_craft_tier.clamp(1, tier_config::SIZE);
    s.forge.bars_smelted = s.forge.bars_smelted.max(0);
    s.forge.merges_done = s.forge.merges_done.max(0);

    // ---- Training / Essence / Beasts ----
    s.training.lvl = s.training.lvl.clamp(1, MAX_LEVEL);
    s.training.xp = s.training.xp.max(0);
    s.training.nodes = s.training.nodes.iter().map(content_catalog::normalize_node).collect();

    s.essence.lvl = s.essence.lvl.clamp(1, MAX_LEVEL);
    s.essence.xp = s.essence.xp.max(0);
    s.essence.faith = s.essence.faith.max(0);
    s.essence.faith_remainder = clamp_f64(s.essence.faith_remainder, 0.0, 1.0);
    s.essence.smite_level = s.essence.smite_level.clamp(1, MAX_LEVEL);
    clamp_upgrades(&mut s.essence.upgrades);

    s.beasts.lvl = s.beasts.lvl.clamp(1, MAX_LEVEL);
    s.beasts.xp = s.beasts.xp.max(0);
    s.beasts.beasts.truncate(balance::BEAST_CAP as usize);
    for b in s.beasts.beasts.iter_mut() {
        b.rank = b.rank.clamp(1, 7);
        b.stars = b.stars.clamp(1, 5);
        b.lvl = b.lvl.clamp(1, 100);
        b.xp = b.xp.max(0);
    }
    clamp_upgrades(&mut s.beasts.upgrades);

    // ---- Talent ----
    s.talent.talent_points = s.talent.talent_points.max(0);
    s.talent.struggle_damage_taken = s.talent.struggle_damage_taken.max(0);
    s.talent.struggle_damage_fraction = clamp_f64(s.talent.struggle_damage_fraction, 0.0, 1.0);
    clamp_talents(&mut s.talent.active_talents);
    clamp_talents(&mut s.talent.struggle_talents);

    // ---- Slayer ----
    s.slayer.lvl = s.slayer.lvl.clamp(1, MAX_LEVEL);
    s.slayer.xp = s.slayer.xp.max(0);
    s.slayer.slayer_points = s.slayer.slayer_points.max(0);
    s.slayer.reroll_charges = s.slayer.reroll_charges.clamp(0, 3);
    s.slayer.reroll_streak = s.slayer.reroll_streak.clamp(0, 64);
    s.slayer.bonus_pity = s.slayer.bonus_pity.clamp(0, 64);
    let fix_task = |t: &mut SlayerTask| {
        t.current_kills = t.current_kills.max(0);
        t.required_kills = t.required_kills.max(1);
    };
    fix_task(&mut s.slayer.current_task);
    for t in s.slayer.tasks.iter_mut() { fix_task(t); }
    let au = &mut s.slayer.automation;
    au.quick_hunt_target_rank = au.quick_hunt_target_rank.clamp(-1, tier_config::SIZE - 1);
    au.global_target_rank = au.global_target_rank.clamp(-1, tier_config::SIZE - 1);
    let mut ranks = vec![-1; 10];
    for (i, slot) in ranks.iter_mut().enumerate() {
        *slot = au.slot_target_ranks.get(i).copied().unwrap_or(-1).clamp(-1, tier_config::SIZE - 1);
    }
    au.slot_target_ranks = ranks;
    au.gold_reserve = au.gold_reserve.max(0);
    au.gold_budget_per_action = au.gold_budget_per_action.max(0);
    au.diamond_reserve = au.diamond_reserve.max(0);
    au.diamond_budget_per_contract = au.diamond_budget_per_contract.max(0);
    au.diamond_session_budget = au.diamond_session_budget.max(0);
    au.interval_ms = au.interval_ms.clamp(1000, 600_000);
    au.actions_this_session = au.actions_this_session.max(0);
    au.diamonds_spent_this_session = au.diamonds_spent_this_session.max(0);

    // ---- Promotion / Automation / Daily login ----
    s.promotion.max_tier = s.promotion.max_tier.max(1);
    s.promotion.tier = s.promotion.tier.clamp(1, s.promotion.max_tier);
    s.promotion.bonus_percent = s.promotion.bonus_percent.max(0);
    s.promotion.required_gear_score = s.promotion.required_gear_score.max(0);

    let allowed_slots = ["Rifle", "Sidearm", "Blade", "Visor", "Vest", "Grips", "Node I", "Node II"];
    let mut cleaned: Vec<String> = Vec::new();
    for raw in &s.automation.manual_equip_slots {
        if let Some(exact) = allowed_slots.iter().find(|g| g.eq_ignore_ascii_case(raw)) {
            if !cleaned.iter().any(|c| c == exact) { cleaned.push((*exact).to_string()); }
        }
    }
    s.automation.manual_equip_slots = cleaned;
    let a = &mut s.automation;
    a.craft_material_usage_pct = a.craft_material_usage_pct.clamp(0, 100);
    a.auto_bar_usage_pct = a.auto_bar_usage_pct.clamp(0, 100);
    a.master_volume_pct = a.master_volume_pct.clamp(0, 100);
    a.sfx_volume_pct = a.sfx_volume_pct.clamp(0, 100);
    a.animation_speed_pct = a.animation_speed_pct.clamp(50, 200);
    a.battery_saver_threshold_pct = a.battery_saver_threshold_pct.clamp(5, 50);
    let profile = a.battery_saver_profile.to_uppercase();
    a.battery_saver_profile = if ["ECO", "BALANCED", "PERFORMANCE"].contains(&profile.as_str()) {
        profile
    } else { "BALANCED".into() };
    a.autosave_interval_sec = a.autosave_interval_sec.clamp(10, 300);

    s.daily_login.sprint7_claimed_days = s.daily_login.sprint7_claimed_days.clamp(0, 7);
    s.daily_login.calendar30_claimed_days = s.daily_login.calendar30_claimed_days.clamp(0, 30);
    s.daily_login.total_logins = s.daily_login.total_logins.max(1);

    s
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitize_clamps_corrupt_fields() {
        let mut s = GameState::default();
        s.player.lvl = 0;
        s.player.gold = -500;
        s.player.max_stage_index = 999_999;
        s.player.stage_index = 500_000;
        s.meta.player_name = "   ".into();
        s.dev.game_speed = 500;
        s.potion_settings.hp_auto_threshold_pct = 42;
        s.potion_settings.selected_hp_potion = "Nope".into();
        s.daily_login.sprint7_claimed_days = 99;
        s.promotion.max_tier = 0;
        s.promotion.tier = 5;
        s.automation.animation_speed_pct = 10;
        s.automation.battery_saver_profile = "weird".into();
        s.talent.struggle_damage_fraction = 7.0;
        s.essence.faith_remainder = 4.0;
        s.necro.army = vec![Minion { id: "m1".into(), count: 9999, ..Default::default() }];
        let out = sanitize(s);
        assert_eq!(out.player.lvl, 1);
        assert_eq!(out.player.gold, 0);
        assert_eq!(out.player.max_stage_index, balance::MAX_STAGE);
        assert_eq!(out.player.stage_index, balance::MAX_STAGE);
        assert_eq!(out.meta.player_name, "Commander");
        assert_eq!(out.dev.game_speed, 100);
        assert_eq!(out.potion_settings.hp_auto_threshold_pct, 0);
        assert_eq!(out.potion_settings.selected_hp_potion, "Minor Health Flask");
        assert_eq!(out.daily_login.sprint7_claimed_days, 7);
        assert_eq!(out.promotion.max_tier, 1);
        assert_eq!(out.promotion.tier, 1);
        assert_eq!(out.automation.animation_speed_pct, 50);
        assert_eq!(out.automation.battery_saver_profile, "BALANCED");
        assert_eq!(out.talent.struggle_damage_fraction, 1.0);
        assert_eq!(out.essence.faith_remainder, 1.0);
        assert_eq!(out.necro.army[0].count, balance::MINION_CAP);
    }

    #[test]
    fn next_id_recovers_from_item_suffix() {
        let mut s = GameState::default();
        s.meta.next_id = 0;
        s.inventory.push(InventoryItem { id: "item_rifle_777".into(), ..Default::default() });
        let out = sanitize(s);
        assert_eq!(out.meta.next_id, 778);
    }

    #[test]
    fn sanitize_dedupes_equipped_and_normalizes_training() {
        let mut s = GameState::default();
        s.inventory.push(InventoryItem { id: "a".into(), name: "x".into(), category: "Equipment".into(), slot: "Rifle".into(), tier: 1, is_equipped: true, ..Default::default() });
        s.inventory.push(InventoryItem { id: "b".into(), name: "y".into(), category: "Equipment".into(), slot: "Rifle".into(), tier: 2, is_equipped: true, ..Default::default() });
        s.training.nodes.push(TrainingNode { id: "str_bonus".into(), rank: 99, level: 5_000_000, max_level: 1, ..Default::default() });
        let out = sanitize(s);
        assert_eq!(out.inventory.iter().filter(|i| i.is_equipped && i.slot == "Rifle").count(), 1);
        let n = &out.training.nodes[0];
        assert_eq!(n.max_level, training_caps::max_level("str_bonus"));
        assert_eq!(n.rank, training_caps::MAX_RANK);
    }
}
