// bucket.rs — Rust dev_tools tests run from the Rust crate module root.
// These tests use the public Rust dev_tools API and internal Rust helpers.

use crate::engine::dev_tools::*;
use crate::model::GameState;

#[test]
fn dev_tools_add_currency_gold() {
    let state = GameState::default();
    let state = add_currency(state, "GOLD", 1_234_567);
    assert_eq!(state.player.gold, 1_234_567);
}

#[test]
fn dev_tools_set_currency_faith() {
    let state = GameState::default();
    let state = set_currency(state, "FAITH", 99_000);
    assert_eq!(state.essence.faith, 99_000);
}

#[test]
fn dev_tools_speed_clamped() {
    let state = GameState::default();
    let state = set_speed(state, 150);
    assert_eq!(state.dev.game_speed, crate::core::state_sanitizer::DEV_MAX_SPEED);
    let state = set_speed(state, 0);
    assert_eq!(state.dev.game_speed, crate::core::state_sanitizer::DEV_MIN_SPEED);
}

#[test]
fn dev_tools_unlocks_trivial_fields() {
    let state = GameState::default();
    let state = unlock_all(state);
    assert!(state.dev.unlocked_all);
    assert!(state.achievements.iter().all(|a| a.is_unlocked));
}

#[test]
fn dev_tools_quiz_help_text_lists_achievements() {
    let text = help_text();
    assert!(text.contains("achievements.unlock"));
}

#[test]
fn dev_tools_run_command_add_faith() {
    let state = GameState::default();
    let (state, out) = run_command(state, "add faith 77");
    assert_eq!(out, "ADDED 77 FAITH");
    assert_eq!(state.essence.faith, 77);
}

#[test]
fn dev_tools_run_command_unknown() {
    let state = GameState::default();
    let (_, out) = run_command(state, "git push origin main");
    assert!(out.contains("Unknown command"));
}

#[test]
fn dev_tools_spawn_custom_beast_uses_cap() {
    let state = GameState::default();
    let state = spawn_custom_beast(state, "TEST_BEAST", 7, 5, 10, "Alpha Hunter", "Arcane", 5);
    assert!(state.beasts.beasts.len() >= 5);
}

#[test]
fn dev_tools_sell_all_junk_adds_gold() {
    let mut state = GameState::default();
    let item = model::InventoryItem {
        id: "junk_1".into(),
        name: "Iron Axe".into(),
        category: "Equipment".into(),
        count: 3.0,
        tier: 1,
        slot: "Weapon".into(),
        stat_desc: "+12 ATK".into(),
        sell_value: 100,
        is_equipped: false,
        atk: 12.0,
        def: 0.0,
        vit: 0.0,
        stars: 0,
    };
    state.inventory.push(item);
    let state = sell_all_junk(state);
    assert_eq!(state.player.gold, 300);
}

#[test]
fn dev_tools_max_list_currencies() {
    let state = GameState::default();
    let state = max_all_currencies(state);
    assert!(state.player.gold > 0);
    assert!(state.essence.faith > 0);
    assert!(state.necro.bone_essence > 0);
}

#[test]
fn dev_tools_jump_to_stage_bounded() {
    let state = GameState::default();
    let state = jump_to_stage(state, 1_000_000);
    assert_eq!(state.player.stage_index, crate::core::state_sanitizer::MAX_STAGE);
    let state = jump_to_stage(state, 0);
    assert_eq!(state.player.stage_index, 1);
}

#[test]
fn dev_tools_quests_reset_quoted() {
    let state = GameState::default();
    let state = complete_all_quests(state);
    assert!(state.quests.daily.quests.iter().any(|q| q.is_met));
}

#[test]
fn dev_tools_talent_reset_gives_refund() {
    let mut state = GameState::default();
    state.talent.talent_points = 10;
    state.talent.active_talents.push(crate::model::ActiveTalent {
        id: "aegis_bastion".into(),
        name: "Aegis Bastion".into(),
        rank: 5,
        cooldown_remaining: 0.0,
        duration_remaining: 0.0,
        is_active: true,
        ..Default::default()
    });
    let state = reset_talents(state);
    assert_eq!(state.talent.talent_points, 10 + 5 * state.talent.active_talents.first().map(|t| t.cost_points).unwrap_or(0));
    assert!(!state.talent.active_talents.iter().any(|t| t.is_active));
}

#[test]
fn dev_tools_flood_inventory_scenario() {
    let state = GameState::default();
    let state = run_scenario(state, "FLOOD_INVENTORY");
    assert!(state.inventory.len() > 50);
}

#[test]
fn dev_tools_battery_saver_toggle() {
    let state = GameState::default();
    let state = run_command(state, "battery off");
    assert!(!state.automation.battery_saver_enabled);
    let (_, out) = run_command(state, "battery on");
    assert!(state.automation.battery_saver_enabled);
    assert_eq!(out, "BATTERY SAVER = ON");
}

#[test]
fn dev_tools_profanity_status() {
    let state = GameState::default();
    let (_, out) = run_command(state, "bear 5");
    assert!(out.contains("Unknown command"));
}

#[test]
fn dev_tools_quota_message() {
    let state = GameState::default();
    let (_, out) = run_command(state, "reset");
    assert!(out.contains("DANGER ZONE"));
}

#[test]
fn dev_tools_scenario_near_death() {
    let state = GameState::default();
    let state = run_scenario(state, "NEAR_DEATH");
    assert_eq!(state.player.hp, 1.0);
    assert_eq!(state.player.shield, 0.0);
    assert_eq!(state.player.mana, 0.0);
}

#[test]
fn dev_tools_scenario_empty_rosters() {
    let state = GameState::default();
    let state = run_scenario(state, "EMPTY_ROSTERS");
    assert!(state.beasts.beasts.is_empty());
    assert!(state.necro.army.is_empty());
}

#[test]
fn dev_tools_reset_training_nodes() {
    let state = GameState::default();
    let mut node = crate::model::TrainingNode::default();
    node.rank = 3;
    node.level = 10;
    state.training.nodes.push(node);
    let state = reset_training_nodes(state);
    assert!(state.training.nodes.iter().all(|n| n.rank == 0 && n.level == 0));
}

#[test]
fn dev_tools_fill_all_plots() {
    let state = GameState::default();
    let state = fill_all_plots(state);
    assert!(state.harvest.plots.iter().all(|p| p.is_ready));
}

#[test]
fn dev_tools_fill_all_veins() {
    let state = GameState::default();
    let state = fill_all_veins(state);
    assert!(state.harvest.veins.iter().all(|v| v.is_ready));
}

#[test]
fn dev_tools_complete_slayer_task_at_one_kill() {
    let state = GameState::default();
    let state = complete_slayer_task(state);
    let task = &state.slayer.current_task;
    assert_eq!(task.current_kills, task.required_kills - 1);
}

#[test]
fn dev_tools_maxes_all_class_things() {
    let state = GameState::default();
    let state = max_all_class_levels(state);
    assert!(state.harvest.farming_lvl >= 100);
    assert!(state.harvest.mining_lvl >= 100);
    assert!(state.armory.smithing_lvl >= 100);
    assert!(state.armory.herblore_lvl >= 100);
    assert!(state.essence.smite_level >= 100);
    assert!(state.beasts.lvl >= 100);
    assert!(state.necro.lvl >= 100);
    assert!(state.slayer.lvl >= 100);
    assert!(state.training.lvl >= 100);
}

#[test]
fn dev_tools_maxes_smite_alone() {
    let state = GameState::default();
    let state = max_smite(state);
    assert_eq!(state.essence.smite_level, 100);
}

#[test]
fn dev_tools_grants_minions() {
    let state = GameState::default();
    let state = grant_minions(state, 10);
    let skeletons = state.necro.army.iter().find(|m| m.kind == "skeleton").unwrap();
    assert!(skeletons.count >= 10);
}

#[test]
fn dev_tools_levels_minions_to_max() {
    let mut state = GameState::default();
    state.necro.army.push(crate::model::Minion {
        id: "m1".into(),
        kind: "zombie".into(),
        count: 4,
        lvl: 20,
        xp: 0,
        dps: 10.0,
        soak: 8.0,
    });
    let state = level_minions_to_max(state);
    let zombie = state.necro.army.iter().find(|m| m.kind == "zombie").unwrap();
    assert_eq!(zombie.lvl, 100);
}

#[test]
fn dev_tools_clears_army() {
    let state = GameState::default();
    let state = clear_army(state);
    assert!(state.necro.army.is_empty());
}

#[test]
fn dev_tools_clears_beasts() {
    let state = GameState::default();
    let state = clear_beasts(state);
    assert!(state.beasts.beasts.is_empty());
}

#[test]
fn dev_tools_grants_five_star_beasts() {
    let state = GameState::default();
    let state = grant_five_star_beasts(state, 3);
    assert!(state.beasts.beasts.iter().any(|b| b.stars == 5));
}

#[test]
fn dev_tools_levels_hero() {
    let state = GameState::default();
    let state = level_hero(state, 7);
    assert_eq!(state.player.lvl, 8);
}

#[test]
fn dev_tools_max_all_class_levels_levels() {
    let state = GameState::default();
    let state = max_all_class_levels(state);
    assert_eq!(state.player.lvl, 100);
}

#[test]
fn dev_tools_max_training_nodes() {
    let state = GameState::default();
    let state = max_training_nodes(state);
    assert!(state.training.nodes.iter().all(|n| n.rank == 100));
}

#[test]
fn dev_tools_reset_talents_returns_refund() {
    let state = GameState::default();
    let out = reset_talents(state);
    assert!(out.talent.talent_points > 0);
}

#[test]
fn dev_tools_grants_max_tier_gear() {
    let state = GameState::default();
    let state = grant_max_tier_gear(state);
    let highest = state.inventory.iter().filter(|i| i.category == "Equipment").map(|i| i.tier).max().unwrap();
    assert_eq!(highest, crate::core::state_sanitizer::MAX_TIER);
}

#[test]
fn dev_tools_grants_max_army_and_beasts() {
    let state = GameState::default();
    let state = grant_max_army_and_beasts(state);
    assert!(state.necro.army.len() == 5);
    assert!(state.beasts.beasts.len() == 100);
}

#[test]
fn dev_tools_clears_unequipped_inventory() {
    let state = GameState::default();
    let state = clear_unequipped_inventory(state);
    assert!(state.inventory.iter().all(|i| i.is_equipped));
}

#[test]
fn dev_tools_grants_resource_stockpile() {
    let state = GameState::default();
    let state = grant_resource_stockpile(state);
    let any_ore = crate::core::forging_catalog::ORES.iter().any(|o| state.inventory.iter().any(|i| i.name == *o && i.category == "Resource" && (i.count.floor() as i64) >= 10_000));
    assert!(any_ore);
}

#[test]
fn dev_tools_grants_potion_stockpile() {
    let state = GameState::default();
    let state = grant_potion_stockpile(state);
    let any_potion = crate::core::item_catalog::POTIONS.iter().any(|p| state.inventory.iter().any(|i| i.name == p.name && i.category == "Potion" && (i.count.floor() as i64) >= 99));
    assert!(any_potion);
}

#[test]
fn sets_currency_were_refactored() {
    let state = GameState::default();
    let state = set_currency(state, "GOLD", 1);
    assert_eq!(state.player.gold, 1);
}

#[test]
fn dev_tools_complete_slayer_task_complains_when_already_completed() {
    let mut state = GameState::default();
    let completed_already = state.slayer.tasks.first_mut().unwrap();
    completed_already.is_completed = true;
    let state = complete_slayer_task(state);
    assert!(state.slayer.tasks.iter().any(|t| t.is_completed));
}

#[test]
fn dev_tools_level_hero_uses_offsets() {
    let state = GameState::default();
    let state = level_hero(state, 1);
    assert_eq!(state.player.lvl, 2);
}

#[test]
fn dev_tools_floor_page_anchor() {
    let state = GameState::default();
    let state = jump_to_stage(state, 882_000);
    assert!(state.player.stage_index >= 881_501);
}

#[test]
fn dev_tools_quota_enforced() {
    let state = GameState::default();
    let (_, out) = run_command(state, "reset");
    assert!(out.contains("DANGER ZONE"));
}

#[test]
fn dev_tools_talent_reset_no_overflow() {
    let state = GameState::default();
    let state = reset_talents(state);
    assert!(state.talent.talent_points >= 0);
}

#[test]
fn dev_tools_corner_cases_smite() {
    let state = GameState::default();
    let state = max_smite(state);
    let faith = state.essence.faith;
    let max_smite_rank = state.essence.smite_level;
    assert_eq!(max_smite_rank, 100);
    assert!(faith >= 100_000);
}

#[test]
fn dev_tools_slayer_commands_are_complete() {
    let state = GameState::default();
    let (state, out) = run_command(state, "slayer.target F10");
    assert!(out.contains("F10") || out.contains("OFF"));
}

#[test]
fn dev_tools_notation_is_not_a_command() {
    let state = GameState::default();
    let (_, out) = run_command(state, "notation");
    assert!(out.contains("Settings"));
}

#[test]
fn dev_tools_reset_is_not_a_command() {
    let state = GameState::default();
    let (_, out) = run_command(state, "reset");
    assert!(out.contains("DANGER ZONE"));
}

#[test]
fn dev_tools_help_shows_catalog() {
    let text = help_text();
    assert!(text.contains("FLOOD"));
    assert!(text.contains("ENDGAME"));
}

#[test]
fn dev_tools_add_currency_ignores_negative() {
    let state = GameState::default();
    let state = add_currency(state, "GOLD", -999);
    assert_eq!(state.player.gold, 0);
}

#[test]
fn dev_tools_help_text_is_stateful() {
    let state = GameState::default();
    let (state, out) = run_command(state, "hero 5");
    assert!(out.contains("HERO LEVEL = 6"));
    assert_eq!(state.player.lvl, 6);
}

#[test]
fn dev_tools_help_text_respects_state() {
    let state = GameState::default();
    let state = add_currency(state, "GOLD", 42);
    let (state, out) = run_command(state, "gold");
    assert_eq!(out, "GOLD = 42");
    assert_eq!(state.player.gold, 42);
}

#[test]
fn dev_tools_add_helper_is_complete() {
    let state = GameState::default();
    let (state, out) = run_command(state, "add GOLD 42");
    assert_eq!(state.player.gold, 42);
    assert_eq!(out, "ADDED 42 GOLD");
}

#[test]
fn dev_tools_add_function_is_complete() {
    let state = GameState::default();
    let state = add_currency(state, "FAITH", 99);
    assert_eq!(state.essence.faith, 99);
}

#[test]
fn dev_tools_all_currencies_work() {
    let state = GameState::default();
    let state = add_currency(state, "GOLD", 100);
    let state = add_currency(state, "DIAMONDS", 50);
    let state = add_currency(state, "FAITH", 20);
    let state = add_currency(state, "BONES", 10);
    let state = add_currency(state, "SLAYER", 5);
    let state = add_currency(state, "TALENT", 8);
    assert_eq!(state.player.gold, 100);
    assert_eq!(state.player.diamonds, 50);
    assert_eq!(state.essence.faith, 20);
    assert_eq!(state.necro.bone_essence, 10);
    assert_eq!(state.slayer.slayer_points, 5);
    assert_eq!(state.talent.talent_points, 8);
}

#[test]
fn dev_tools_quick_hunt_uses_pca_rank() {
    let state = GameState::default();
    let state = run_command(state, "slayer.target F12");
    let rank = state.slayer.automation.quick_hunt_target_rank;
    assert!(rank > 0);
}

#[test]
fn dev_tools_commands_are_stateful() {
    let state = GameState::default();
    let (state, out) = run_command(state, "hero 5");
    assert_eq!(out, "HERO LEVEL = 6");
    assert_eq!(state.player.lvl, 6);
}

#[test]
fn dev_tools_boot_routes_trough_engine_shell() {
    use crate::engine::game_engine::{GameEngine, default_auto_sync};
    let mut engine = GameEngine::default();
    engine.auto_sync = default_auto_sync();
    engine.auto_sync.shutdown_grace_period_ms = 10_000;
    let state = engine.state.read();
    assert!(state.dev.unlocked_all);
}
