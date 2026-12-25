// game_engine.rs — TrueIdle engine shell (Rust port of Kotlin GameEngine)

use crate::engine::frame::Frame;
use crate::engine::combat_resolution::CombatResolution;
use crate::engine::achievements;
use crate::engine::forge::ForgeTick;
use crate::engine::offline_engine::OfflineEngine;
use crate::engine::alchemy;
use crate::model::{EssenceState, GameState, QuestPeriodState};
use crate::core::{combat_speed, saturating_add};

pub struct GameEngine {
    pub state: GameState,
    combat: CombatResolution,
    quest_cooldown: f64,
    quest_interval: f64,
    forge: ForgeTick,
    respawn_left: f64,
    play_time_subsec: f64,
    slayer_automation: crate::engine::slayer_automation::SlayerAutomationController,
}

impl GameEngine {
    pub fn new(initial: GameState) -> Self {
        let id = initial.meta.next_id;
        let combat = CombatResolution::new(Box::new(move |ty, text| crate::model::LogEntry {
            id,
            text: text.into(),
            log_type: ty.into(),
            timestamp_ms: 0,
        }));
        GameEngine {
            state: initial,
            combat,
            quest_cooldown: 0.0,
            quest_interval: crate::core::balance::QUEST_EVALUATE_INTERVAL_SECONDS,
            forge: ForgeTick::new(),
            respawn_left: 0.0,
            play_time_subsec: 0.0,
            slayer_automation: crate::engine::slayer_automation::SlayerAutomationController::new(),
        }
    }

    /// Kotlin GameEngine.tick order. `dt_ms` is real elapsed milliseconds.
    pub fn tick(&mut self, dt_ms: f64) {
        let safe_dt_ms = dt_ms.max(0.0);
        let dt_s = safe_dt_ms / 1000.0;
        let speed = self.state.dev.game_speed.clamp(1, 10) as f64;
        let combat_speed = combat_speed::sanitize(self.state.player.combat_speed, self.state.player.lvl) as f64;
        let scaled_dt = dt_s * speed;
        let combat_dt = scaled_dt * combat_speed;

        // Play time advances in whole seconds.
        self.play_time_subsec += scaled_dt;
        if self.play_time_subsec >= 1.0 {
            let whole = self.play_time_subsec.floor() as i64;
            self.play_time_subsec -= whole as f64;
            self.state.lifetime.play_time_seconds = self.state.lifetime.play_time_seconds.saturating_add(whole);
        }

        // Kotlin HarvestSystem.tick runs on every path, before recovery and respawn gating.
        crate::engine::harvest_system::tick(&mut self.state, scaled_dt);

        let mut frame = Frame::new(&self.state);

        // Kotlin tick order: buffs/talent timers and auto-trigger run on every path.
        crate::engine::talent_system::tick_timers(&mut frame.talent.active_talents, combat_dt);
        crate::engine::talent_system::auto_trigger_frame(&mut frame, self.respawn_left);

        // Kotlin tickDevOverrides: debug mana/invulnerability flags.
        if self.state.dev.infinite_mana || self.state.dev.invulnerable {
            let d = crate::core::derived_stats::of(&frame.view());
            if self.state.dev.infinite_mana {
                frame.player.mana = d.max_mana;
            }
            if self.state.dev.invulnerable {
                frame.player.hp = d.max_hp;
                frame.player.shield = d.max_shield;
            }
        }

        // Subsystems that must keep running while the hero is down or waiting to respawn.
        if frame.player.recover_left > 0.0 {
            for b in &mut frame.active_buffs {
                b.duration_remaining -= combat_dt;
            }
            frame.active_buffs.retain(|b| b.duration_remaining > 0.0);
            let remaining = (frame.player.recover_left - combat_dt).max(0.0);
            if remaining == 0.0 {
                let d = crate::core::derived_stats::of(&frame.view());
                frame.player.recover_left = 0.0;
                frame.player.hp = d.max_hp;
                frame.player.shield = d.max_shield;
                let id = frame.base.meta.next_id;
                frame.logs.push(crate::model::LogEntry {
                    id,
                    text: "SYSTEMS REBOOTED: Defensive shields and vital reserves restored.".into(),
                    log_type: "system".into(),
                    timestamp_ms: 0,
                });
            } else {
                frame.player.recover_left = remaining;
            }
            self.state = frame.commit();
            self.forge.tick(&mut self.state, scaled_dt);
            self.slayer_automation.tick(&mut self.state, scaled_dt);
            self.tick_quests(scaled_dt);
            achievements::evaluate_achievements(&mut self.state);
            return;
        }

        if self.respawn_left > 0.0 {
            for b in &mut frame.active_buffs {
                b.duration_remaining -= combat_dt;
            }
            frame.active_buffs.retain(|b| b.duration_remaining > 0.0);
            self.state = frame.commit();
            self.respawn_left = (self.respawn_left - combat_dt).max(0.0);
            self.forge.tick(&mut self.state, scaled_dt);
            self.slayer_automation.tick(&mut self.state, scaled_dt);
            self.tick_quests(scaled_dt);
            achievements::evaluate_achievements(&mut self.state);
            return;
        }

        self.combat.tick(&mut frame, combat_dt);
        let gap = frame.respawn_gap;
        self.state = frame.commit();
        if gap > 0.0 {
            self.respawn_left = gap;
        }

        self.forge.tick(&mut self.state, scaled_dt);
        self.slayer_automation.tick(&mut self.state, scaled_dt);
        self.tick_quests(scaled_dt);
        achievements::evaluate_achievements(&mut self.state);
    }

    fn tick_quests(&mut self, dt_s: f64) {
        self.quest_cooldown -= dt_s;
        if self.quest_cooldown <= 0.0 {
            self.quest_cooldown = self.quest_interval;
            self.evaluate_quest_periods();
        }
    }

    pub fn brew_potion(&mut self, name: &str, req_herb: &str, qty: i32) -> bool {
        alchemy::brew_potion(&mut self.state, name, req_herb, qty)
    }

    // ---- Kotlin EconomySystem actions ----
    pub fn sell_item(&mut self, item_id: &str, count: i32) -> bool {
        crate::engine::economy_system::sell_item(&mut self.state, item_id, count)
    }
    pub fn equip_item(&mut self, item_id: &str) -> bool {
        crate::engine::economy_system::equip_item(&mut self.state, item_id)
    }
    pub fn unequip_item(&mut self, item_id: &str) -> bool {
        crate::engine::economy_system::unequip_item(&mut self.state, item_id)
    }
    pub fn set_active_weapon_slot(&mut self, slot: &str) -> bool {
        crate::engine::economy_system::set_active_weapon_slot(&mut self.state, slot)
    }
    pub fn set_hp_auto_threshold(&mut self, pct: i32) {
        crate::engine::economy_system::set_hp_auto_threshold(&mut self.state, pct)
    }
    pub fn set_mp_auto_threshold(&mut self, pct: i32) {
        crate::engine::economy_system::set_mp_auto_threshold(&mut self.state, pct)
    }
    pub fn select_hp_potion(&mut self, name: &str) -> bool {
        crate::engine::economy_system::select_hp_potion(&mut self.state, name)
    }
    pub fn select_mp_potion(&mut self, name: &str) -> bool {
        crate::engine::economy_system::select_mp_potion(&mut self.state, name)
    }
    pub fn auto_equip_best_gear(&mut self, respect_manual_slots: bool) -> bool {
        crate::engine::economy_system::auto_equip_best_gear(&mut self.state, respect_manual_slots)
    }
    pub fn dismantle_equipment(&mut self, item_id: &str, count: i32) -> Option<i64> {
        crate::engine::economy_system::dismantle_equipment(&mut self.state, item_id, count)
    }
    pub fn dismantle_all_unequipped(&mut self) -> i64 {
        crate::engine::economy_system::dismantle_all_unequipped(&mut self.state)
    }
    pub fn merge_equipment(&mut self, item_id: &str) -> bool {
        crate::engine::economy_system::merge_equipment(&mut self.state, item_id)
    }
    pub fn merge_all_equipment(&mut self) -> i32 {
        crate::engine::economy_system::merge_all_equipment(&mut self.state)
    }

    // ---- Kotlin forge actions ----
    pub fn select_smelting_ore(&mut self, ore: &str) -> bool {
        crate::engine::forge::select_smelting_ore(&mut self.state, ore)
    }
    pub fn merge_bars(&mut self, tier: i32, requested: i32, reserve_pct: i32) -> i32 {
        crate::engine::forge::merge_bars(&mut self.state, tier, requested, reserve_pct)
    }
    pub fn max_merges(&self, tier: i32, reserve_pct: i32) -> i32 {
        crate::engine::forge::max_merges(&self.state, tier, reserve_pct)
    }
    pub fn set_auto_smelt(&mut self, enabled: bool) {
        crate::engine::forge::set_auto_smelt(&mut self.state, enabled)
    }
    pub fn set_auto_merge(&mut self, enabled: bool) {
        crate::engine::forge::set_auto_merge(&mut self.state, enabled)
    }
    pub fn set_auto_craft(&mut self, enabled: bool) {
        crate::engine::forge::set_auto_craft(&mut self.state, enabled)
    }
    pub fn set_auto_craft_tier(&mut self, tier: i32) {
        crate::engine::forge::set_auto_craft_tier(&mut self.state, tier)
    }
    pub fn set_auto_bar_usage(&mut self, pct: i32) {
        crate::engine::forge::set_auto_bar_usage(&mut self.state, pct)
    }
    pub fn forge_catch_up(&mut self, seconds: f64) {
        crate::engine::forge::catch_up(&mut self.state, seconds)
    }
    pub fn craft_tier_set_action(&mut self, tier: i32) -> bool {
        crate::engine::forge::craft_tier_set(&mut self.state, tier)
    }
    pub fn craft_equipment_action(
        &mut self,
        name: &str,
        tier: i32,
        slot: &str,
        req_bar: &str,
        req_qty: i64,
    ) -> bool {
        crate::engine::forge::craft_equipment(&mut self.state, name, tier, slot, req_bar, req_qty)
    }
    pub fn craft_highest_possible_action(&mut self) -> bool {
        crate::engine::forge::craft_highest_possible(&mut self.state)
    }

    // ---- Kotlin harvest actions ----
    pub fn harvest_plot(&mut self, plot_id: i32) -> bool {
        crate::engine::harvest_system::harvest_plot(&mut self.state, plot_id)
    }
    pub fn mine_vein(&mut self, vein_id: i32) -> bool {
        crate::engine::harvest_system::mine_vein(&mut self.state, vein_id)
    }
    pub fn toggle_plot_auto_queue(&mut self, plot_id: i32) -> bool {
        crate::engine::harvest_system::toggle_plot_auto_queue(&mut self.state, plot_id)
    }
    pub fn toggle_vein_auto_queue(&mut self, vein_id: i32) -> bool {
        crate::engine::harvest_system::toggle_vein_auto_queue(&mut self.state, vein_id)
    }

    // ---- Kotlin slayer actions ----
    pub fn reroll_slayer_task(&mut self, task_id: &str) -> bool {
        crate::engine::slayer_system::reroll(&mut self.state, task_id)
    }
    pub fn complete_slayer_task_by_diamonds(&mut self, task_id: &str) -> bool {
        crate::engine::slayer_system::complete_with_diamonds(&mut self.state, task_id)
    }

    // ---- Kotlin slayer automation facade ----
    pub fn set_slayer_automation_enabled(&mut self, enabled: bool) {
        let was_enabled = self.state.slayer.automation.enabled;
        if enabled && !was_enabled {
            self.slayer_automation.reset();
        }
        let fresh = enabled && !self.state.slayer.automation.enabled;
        self.state.slayer.automation.enabled = enabled;
        if fresh {
            self.state.slayer.automation.actions_this_session = 0;
            self.state.slayer.automation.diamonds_spent_this_session = 0;
        }
        let text = if enabled { "SLAYER AUTOMATION ENGAGED." } else { "SLAYER AUTOMATION STOPPED." };
        let id = self.state.meta.next_id;
        self.state.logs.push(crate::model::LogEntry {
            id,
            text: text.into(),
            log_type: "system".into(),
            timestamp_ms: 0,
        });
        self.state.meta.next_id += 1;
        if self.state.logs.len() > crate::core::balance::LOG_CAP as usize {
            let drain = self.state.logs.len() - crate::core::balance::LOG_CAP as usize;
            self.state.logs.drain(0..drain);
        }
    }

    pub fn stop_slayer_automation(&mut self) {
        self.set_slayer_automation_enabled(false);
    }

    pub fn set_slayer_automation_strategy(&mut self, strategy: &str) {
        self.slayer_automation.reset();
        let s = strategy.to_uppercase();
        self.state.slayer.automation.strategy = s;
        self.normalize_slayer_automation();
    }

    pub fn set_slayer_quick_hunt_target(&mut self, rank: i32) {
        self.state.slayer.automation.quick_hunt_target_rank = rank;
        self.normalize_slayer_automation();
    }

    /// Kotlin updateSlayerAutomation: one edit to the policy, clamped to legal ranks,
    /// budgets and intervals.
    pub fn update_slayer_automation<F: FnOnce(&crate::model::SlayerAutomationSettings) -> crate::model::SlayerAutomationSettings>(&mut self, f: F) {
        let edited = f(&self.state.slayer.automation);
        self.state.slayer.automation = edited;
        self.normalize_slayer_automation();
    }

    fn normalize_slayer_automation(&mut self) {
        let unlocked = crate::engine::slayer_automation::unlocked_rank(&self.state);
        let a = &mut self.state.slayer.automation;
        let strategy = a.strategy.to_uppercase();
        a.strategy = if matches!(strategy.as_str(), "QUICK_HUNT" | "MAINTAIN_BOARD" | "MAXIMUM_RANK" | "CUSTOM") {
            strategy
        } else {
            "MAINTAIN_BOARD".into()
        };
        a.quick_hunt_target_rank = a.quick_hunt_target_rank.clamp(-1, unlocked);
        a.global_target_rank = a.global_target_rank.clamp(-1, unlocked);
        let max_tasks = crate::core::slayer_math::MAX_TASKS as usize;
        a.slot_target_ranks = (0..max_tasks)
            .map(|i| a.slot_target_ranks.get(i).copied().unwrap_or(-1).clamp(-1, unlocked))
            .collect();
        a.gold_reserve = a.gold_reserve.max(0);
        a.gold_budget_per_action = a.gold_budget_per_action.max(0);
        a.diamond_reserve = a.diamond_reserve.max(0);
        a.diamond_budget_per_contract = a.diamond_budget_per_contract.max(0);
        a.diamond_session_budget = a.diamond_session_budget.max(0);
        a.interval_ms = a.interval_ms.clamp(
            crate::engine::slayer_automation::MIN_INTERVAL_MS,
            crate::engine::slayer_automation::MAX_INTERVAL_MS,
        );
        a.actions_this_session = a.actions_this_session.max(0);
        a.diamonds_spent_this_session = a.diamonds_spent_this_session.max(0);
    }

    pub fn set_slayer_slot_target(&mut self, index: i32, rank: i32) {
        let mut s = self.state.slayer.automation.clone();
        if index >= 0 && (index as usize) < s.slot_target_ranks.len() {
            s.slot_target_ranks[index as usize] = rank;
        }
        self.state.slayer.automation = s;
        self.normalize_slayer_automation();
    }

    pub fn set_all_slayer_slot_targets(&mut self, rank: i32) {
        let max_tasks = crate::core::slayer_math::MAX_TASKS as usize;
        self.state.slayer.automation.slot_target_ranks = vec![rank; max_tasks];
        self.normalize_slayer_automation();
    }

    pub fn clear_slayer_slot_targets(&mut self) {
        let max_tasks = crate::core::slayer_math::MAX_TASKS as usize;
        self.state.slayer.automation.slot_target_ranks =
            vec![crate::engine::slayer_automation::SLOT_INHERIT; max_tasks];
        self.normalize_slayer_automation();
    }

    /// Kotlin SlayerAutomationPolicy.status exposed for the Command Center.
    pub fn slayer_automation_status(&self) -> &'static str {
        crate::engine::slayer_automation::status(&self.state)
    }

    // ---- Kotlin progression / essence / promotion actions ----
    pub fn train_node(&mut self, node_id: &str) -> bool {
        crate::engine::progression_system::train_node(&mut self.state, node_id)
    }
    pub fn train_node_bulk(&mut self, node_id: &str, count: i32) -> i32 {
        crate::engine::progression_system::train_node_bulk(&mut self.state, node_id, count)
    }
    pub fn summon_minion(&mut self, minion_type: &str) -> bool {
        crate::engine::progression_system::summon_minion(&mut self.state, minion_type)
    }
    pub fn summon_minion_batch(&mut self, minion_type: &str, batch_count: i32) -> i32 {
        crate::engine::progression_system::summon_minion_batch(&mut self.state, minion_type, batch_count)
    }
    pub fn merge_beasts(&mut self, beast_id1: &str, beast_id2: &str) -> bool {
        crate::engine::progression_system::merge_beasts(&mut self.state, beast_id1, beast_id2)
    }
    pub fn fuse_all_duplicate_beasts(&mut self) -> i32 {
        crate::engine::progression_system::fuse_all_duplicate_beasts(&mut self.state)
    }
    pub fn salvage_beasts(&mut self, ids: &[String]) -> (i64, i64) {
        crate::engine::progression_system::salvage_beasts(&mut self.state, ids)
    }
    pub fn upgrade_discipline(&mut self, category: &str, upgrade_id: &str) -> bool {
        crate::engine::progression_system::upgrade_discipline(&mut self.state, category, upgrade_id)
    }
    pub fn toggle_essence_aegis(&mut self) -> bool {
        crate::engine::progression_system::toggle_essence_aegis(&mut self.state)
    }
    pub fn upgrade_essence_smite(&mut self) -> bool {
        crate::engine::progression_system::upgrade_essence_smite(&mut self.state)
    }
    pub fn fight_promotion_boss(&mut self) -> bool {
        crate::engine::progression_system::fight_promotion_boss(&mut self.state)
    }

    pub fn buy_forge_upgrade(&mut self, upgrade_id: &str) -> bool {
        let f = &mut self.state.forge;
        let in_smelt = f.smelting_upgrades.iter().any(|u| u.id == upgrade_id);
        let list = if in_smelt { &mut f.smelting_upgrades } else { &mut f.merge_upgrades };
        let Some(u) = list.iter_mut().find(|u| u.id == upgrade_id) else { return false; };
        if u.rank >= u.max_rank { return false; }
        let cost = (u.base_cost as f64 * u.cost_multiplier.powi(u.rank)).floor() as i64;
        if self.state.player.gold < cost { return false; }
        self.state.player.gold -= cost;
        u.rank += 1;
        true
    }

    pub fn dismiss_craft_celebration(&mut self) {
        self.state.pending_craft_celebration = None;
    }

    pub fn set_agent_boot_complete(&mut self, name: &str) {
        let trimmed = name.trim();
        self.state.meta.player_name = if trimmed.is_empty() { "Agent".into() } else { trimmed.into() };
        self.state.meta.has_completed_boot_sequence = true;
    }

    pub fn clear_logs(&mut self) {
        self.state.logs.clear();
    }

    pub fn export_save_json(&self) -> String {
        crate::save_contract::encode_save_text(&self.state)
    }

    pub fn import_save_json(&mut self, json: &str) -> bool {
        let Ok(loaded) = crate::save_contract::decode_bytes(json.trim()) else { return false; };
        self.state = loaded;
        self.slayer_automation.reset();
        self.state.pending_offline_loot = None;
        self.state.logs.push(crate::model::LogEntry {
            id: self.state.meta.next_id,
            text: "SAVE RESTORED: game state imported from archive.".into(),
            log_type: "system".into(),
            timestamp_ms: 0,
        });
        self.state.meta.next_id += 1;
        true
    }

    pub fn reset_game(&mut self) {
        self.state = GameState::default();
        self.respawn_left = 0.0;
        self.slayer_automation.reset();
        self.state.logs.push(crate::model::LogEntry {
            id: self.state.meta.next_id,
            text: "SYSTEM RESET: factory protocol restored.".into(),
            log_type: "system".into(),
            timestamp_ms: 0,
        });
        self.state.meta.next_id += 1;
    }

    // ---- Kotlin GameEngineSettings toggles ----
    pub fn toggle_auto_advance(&mut self) {
        self.state.player.auto_advance = !self.state.player.auto_advance;
    }
    pub fn set_combat_speed(&mut self, speed: i32) {
        self.state.player.combat_speed = speed;
    }
    pub fn toggle_auto_collect(&mut self) {
        self.state.harvest.auto_collect_enabled = !self.state.harvest.auto_collect_enabled;
    }
    pub fn toggle_auto_equip_best_gear(&mut self) {
        self.state.automation.auto_equip_best_gear = !self.state.automation.auto_equip_best_gear;
    }
    pub fn toggle_auto_merge_beasts(&mut self) {
        self.state.automation.auto_merge_beasts = !self.state.automation.auto_merge_beasts;
    }
    pub fn toggle_run_in_background(&mut self) {
        self.state.automation.run_in_background = !self.state.automation.run_in_background;
    }
    pub fn toggle_sound(&mut self) {
        self.state.automation.sound_enabled = !self.state.automation.sound_enabled;
    }
    pub fn toggle_reduced_motion(&mut self) {
        self.state.automation.reduced_motion = !self.state.automation.reduced_motion;
    }
    pub fn toggle_haptics(&mut self) {
        self.state.automation.haptics_enabled = !self.state.automation.haptics_enabled;
    }
    pub fn toggle_adaptive_quality(&mut self) {
        self.state.automation.adaptive_quality_enabled = !self.state.automation.adaptive_quality_enabled;
    }
    pub fn set_craft_material_usage(&mut self, pct: i32) {
        self.state.automation.craft_material_usage_pct = pct.clamp(0, 100);
    }
    pub fn update_automation<F: FnOnce(&crate::model::AutomationSettings) -> crate::model::AutomationSettings>(&mut self, f: F) {
        let mut edited = f(&self.state.automation);
        edited.craft_material_usage_pct = edited.craft_material_usage_pct.clamp(0, 100);
        edited.master_volume_pct = edited.master_volume_pct.clamp(0, 100);
        edited.sfx_volume_pct = edited.sfx_volume_pct.clamp(0, 100);
        edited.animation_speed_pct = edited.animation_speed_pct.clamp(50, 200);
        edited.battery_saver_threshold_pct = edited.battery_saver_threshold_pct.clamp(5, 50);
        let profile = edited.battery_saver_profile.to_uppercase();
        edited.battery_saver_profile = if matches!(profile.as_str(), "ECO" | "PERFORMANCE" | "BALANCED") { profile } else { "BALANCED".into() };
        edited.autosave_interval_sec = edited.autosave_interval_sec.clamp(10, 300);
        self.state.automation = edited;
    }
    pub fn apply_power_profile(&mut self, profile: &str) {
        let normalized = match profile.to_uppercase().as_str() {
            "ECO" => "ECO",
            "PERFORMANCE" => "PERFORMANCE",
            _ => "BALANCED",
        };
        self.state.automation.battery_saver_profile = normalized.into();
        match normalized {
            "ECO" => {
                self.state.automation.battery_saver_enabled = true;
                self.state.automation.reduced_motion = true;
                self.state.automation.screen_shake_enabled = false;
                self.state.automation.particle_effects_enabled = false;
                self.state.automation.scanline_effects_enabled = false;
                self.state.automation.animation_speed_pct = 75;
                self.state.automation.autosave_interval_sec = 60;
            }
            "PERFORMANCE" => {
                self.state.automation.battery_saver_enabled = false;
                self.state.automation.reduced_motion = false;
                self.state.automation.screen_shake_enabled = true;
                self.state.automation.particle_effects_enabled = true;
                self.state.automation.scanline_effects_enabled = true;
                self.state.automation.animation_speed_pct = 100;
                self.state.automation.autosave_interval_sec = 30;
            }
            _ => {
                self.state.automation.battery_saver_enabled = false;
                self.state.automation.reduced_motion = false;
                self.state.automation.screen_shake_enabled = true;
                self.state.automation.particle_effects_enabled = true;
                self.state.automation.scanline_effects_enabled = true;
                self.state.automation.animation_speed_pct = 100;
                self.state.automation.autosave_interval_sec = 30;
            }
        }
    }
    pub fn set_notation(&mut self, notation: &str) {
        let upper = notation.to_uppercase();
        let mode = if matches!(upper.as_str(), "ALPHABETIC" | "COMPACT" | "GROUPED" | "SCIENTIFIC") { upper } else { "ALPHABETIC".into() };
        self.state.display.notation = mode;
    }

    /// Kotlin GameEngine.drainFaith: whole faith drained for the away window, remainder cleared.
    fn drain_faith(essence: &EssenceState, away_ms: i64) -> EssenceState {
        if !essence.aegis_active {
            return essence.clone();
        }
        let rank = essence
            .upgrades
            .iter()
            .find(|u| u.id == "faith_preserve")
            .map(|u| u.rank)
            .unwrap_or(0);
        let mult = crate::core::balance::faith_drain_multiplier(rank);
        let drain = ((away_ms.max(0) as f64 / 1000.0)
            * crate::core::balance::AEGIS_DRAIN_PER_SEC
            * mult) as i64;
        let faith = (essence.faith - drain).max(0);
        let mut out = essence.clone();
        out.faith = faith;
        out.faith_remainder = 0.0;
        out.aegis_active = faith > 0;
        out
    }

    /// Kotlin GameEngine.resume: keep an unclaimed report pending, re-anchor the save clock,
    /// otherwise compute the away report (with drained faith) and keep harvest untouched.
    /// Returns true when a new offline report was created.
    pub fn resume(&mut self, now_wall_ms: i64, now_elapsed_ms: i64) -> bool {
        if self.state.pending_offline_loot.is_some() {
            self.state.meta.saved_wall_ms = now_wall_ms;
            self.state.meta.saved_elapsed_ms = now_elapsed_ms;
            return false;
        }
        let away_ms = if self.state.meta.saved_wall_ms > 0 {
            now_wall_ms - self.state.meta.saved_wall_ms
        } else {
            0
        };
        const OFFLINE_MIN_AWAY_MS: i64 = 5000;
        if away_ms < OFFLINE_MIN_AWAY_MS {
            self.state.meta.saved_wall_ms = now_wall_ms;
            self.state.meta.saved_elapsed_ms = now_elapsed_ms;
            return false;
        }
        let frame = Frame::new(&self.state);
        let computed = OfflineEngine::new().compute(&frame, away_ms);
        let drained = Self::drain_faith(&self.state.essence, away_ms);
        let mut loot = computed;
        loot.raw_away_seconds = away_ms.max(0) / 1000;
        loot.faith_drained = (self.state.essence.faith - drained.faith).max(0);
        self.state.essence = drained;
        self.state.pending_offline_loot = Some(loot);
        self.state.meta.saved_wall_ms = now_wall_ms;
        self.state.meta.saved_elapsed_ms = now_elapsed_ms;
        true
    }

    /// Kotlin GameEngine.claimOfflineLoot: apply the pending report atomically, run the forge
    /// catch-up for the away window, then evaluate achievements.
    pub fn claim_offline_loot(&mut self) {
        let loot = match self.state.pending_offline_loot.take() {
            Some(loot) => loot,
            None => return,
        };
        let final_stage = loot.final_stage.clamp(1, crate::core::balance::MAX_STAGE);
        let derived = crate::core::derived_stats::of(&self.state);
        let dps = crate::core::combat_math::dps_total(&self.state, &derived);
        let power = crate::core::combat_math::player_power(&derived, dps);
        self.state.monster = crate::core::balance::generate_monster_for_stage(final_stage, power);

        for item in &loot.items {
            if item.count <= 0 {
                continue;
            }
            let is_equipment = item.category.eq_ignore_ascii_case("Equipment")
                && !item.slot.is_empty()
                && item.tier > 0;
            if is_equipment {
                let id = format!("loot_{}", self.state.meta.next_id);
                self.state.meta.next_id += 1;
                let tier = item.tier;
                let is_wep = matches!(item.slot.as_str(), "Rifle" | "Sidearm" | "Blade" | "Dagger");
                let atk = if is_wep { tier as f64 * 12.0 } else { 0.0 };
                let def = if is_wep { 0.0 } else { tier as f64 * 8.0 };
                let vit = if is_wep { 0.0 } else { tier as f64 * 4.0 };
                let stat_desc = if is_wep {
                    format!("+{} ATK", atk as i64)
                } else {
                    format!("+{} DEF, +{} VIT", def as i64, vit as i64)
                };
                let name = if item.name.is_empty() {
                    format!("{} T{}", item.slot, tier)
                } else {
                    item.name.clone()
                };
                self.state.inventory.push(crate::model::InventoryItem {
                    id,
                    name,
                    category: "Equipment".into(),
                    count: 1.0,
                    tier,
                    slot: item.slot.clone(),
                    stat_desc,
                    sell_value: tier as i64 * 35,
                    is_equipped: false,
                    atk,
                    def,
                    vit,
                    stars: 0,
                });
            } else {
                add_resource(&mut self.state, &item.name, item.count as f64);
            }
        }

        // Slayer kills earned offline credit every active contract at once.
        let mut slayer_gold: i64 = 0;
        let mut slayer_diamonds: i64 = 0;
        let mut slayer_faith: i64 = 0;
        let mut slayer_bones: i64 = 0;
        let mut slayer_completed: i64 = 0;
        if loot.slayer_kills > 0 {
            let mut rng = rand::thread_rng();
            let mut tasks = crate::core::slayer_math::ensure_tasks(
                &self.state,
                &self.state.slayer.tasks,
                &mut rng,
            );
            for task in tasks.iter_mut() {
                if task.is_completed {
                    continue;
                }
                let kills = task.current_kills.saturating_add(loot.slayer_kills);
                if kills < task.required_kills {
                    task.current_kills = kills;
                    continue;
                }
                slayer_gold = saturating_add(slayer_gold, task.reward_gold);
                slayer_diamonds = saturating_add(slayer_diamonds, task.reward_diamonds);
                slayer_faith = saturating_add(slayer_faith, task.reward_faith);
                slayer_bones = saturating_add(slayer_bones, task.reward_bones);
                let tier_rank = crate::core::tier_config::rank_of(&task.tier).max(0);
                let xp_earned = crate::core::slayer_math::contract_xp(tier_rank);
                let mut slvl = self.state.slayer.lvl.clamp(1, 100);
                let mut sxp = if slvl >= 100 {
                    0
                } else {
                    crate::core::saturating_add_non_negative(self.state.slayer.xp, xp_earned)
                };
                while slvl < 100 && sxp >= crate::core::xp_curves::slayer_xp_req(slvl) {
                    sxp -= crate::core::xp_curves::slayer_xp_req(slvl);
                    slvl += 1;
                }
                if slvl >= 100 {
                    sxp = 0;
                }
                self.state.slayer.lvl = slvl;
                self.state.slayer.xp = sxp;
                self.state.slayer.slayer_points = self.state.slayer.slayer_points.saturating_add(task.reward_points).max(0);
                self.state.slayer.reroll_charges = (self.state.slayer.reroll_charges + 1).min(5);
                self.state.slayer.reroll_streak = 0;
                slayer_completed += 1;
                // A finished slot is immediately refilled (Kotlin SlayerSystem.newTask).
                let slot_id = task.id.clone();
                *task = crate::core::slayer_math::new_task(&self.state, &slot_id, None, 0, false, &mut rng);
            }
            self.state.slayer.tasks = tasks;
            if let Some(first) = self.state.slayer.tasks.first().cloned() {
                self.state.slayer.current_task = first;
            }
        }

        // Player level-up from offline XP.
        let mut lvl = self.state.player.lvl.clamp(1, 100);
        let mut xp = if lvl >= 100 {
            0
        } else {
            crate::core::saturating_add_non_negative(self.state.player.xp, loot.xp_earned)
        };
        let mut levels_gained: i32 = 0;
        while lvl < 100 && xp >= crate::core::balance::player_xp_req(lvl) {
            xp -= crate::core::balance::player_xp_req(lvl);
            lvl += 1;
            levels_gained += 1;
        }
        if lvl >= 100 {
            xp = 0;
        }

        self.state.player.gold = saturating_add(saturating_add(self.state.player.gold, loot.gold_earned), slayer_gold);
        self.state.player.diamonds = saturating_add(self.state.player.diamonds, slayer_diamonds);
        self.state.player.xp = xp;
        self.state.player.lvl = lvl;
        self.state.player.stage_index = final_stage;
        self.state.player.max_stage_index = self.state.player.max_stage_index.max(final_stage);
        self.state.player.kills_in_stage = 0;
        self.state.player.failures_in_row = 0;
        if levels_gained > 0 {
            let d = crate::core::derived_stats::of(&self.state);
            self.state.player.hp = d.max_hp;
            self.state.player.shield = d.max_shield;
            self.state.player.mana = d.max_mana;
        }

        self.state.necro.bone_essence = saturating_add(saturating_add(self.state.necro.bone_essence, loot.bones_earned), slayer_bones);
        self.state.essence.faith = saturating_add(saturating_add(self.state.essence.faith, loot.faith_earned), slayer_faith);
        self.state.talent.talent_points = (self.state.talent.talent_points as i64
            + levels_gained as i64
            + loot.talent_points_gained as i64)
            .max(0)
            .min(i32::MAX as i64) as i32;
        self.state.lifetime.total_kills = saturating_add(self.state.lifetime.total_kills, loot.kills);
        self.state.lifetime.slayer_missions = saturating_add(self.state.lifetime.slayer_missions, slayer_completed);

        push_log(
            &mut self.state,
            "milestone",
            &format!(
                "OFFLINE REPORT PROCESSED: +{} CREDITS, +{} XP, +{} BONE ESSENCE, +{} FAITH ({} kills).",
                loot.gold_earned, loot.xp_earned, loot.bones_earned, loot.faith_earned, loot.kills
            ),
        );

        // Forge catch-up for the away window (bounded; mirrors tickForgeOffline intent).
        let seconds = loot.raw_away_seconds.max(loot.effective_seconds).min(8 * 3600);
        if seconds > 0 {
            let steps = (seconds * 20).min(2_000) as usize;
            for _ in 0..steps {
                self.forge.tick(&mut self.state, 0.05);
            }
        }

        achievements::evaluate_achievements(&mut self.state);
    }
}

impl GameEngine {
    pub fn quest_periods_mut(&mut self) -> QuestPeriodsView<'_> {
        QuestPeriodsView { engine: self }
    }

    fn apply_quest_reward(&mut self, reward: &QuestReward) {
        if reward.gold > 0 {
            self.state.player.gold = saturating_add(self.state.player.gold, reward.gold);
        }
        if reward.diamonds > 0 {
            self.state.player.diamonds = saturating_add(self.state.player.diamonds, reward.diamonds);
        }
        if reward.faith > 0 {
            self.state.essence.faith = saturating_add(self.state.essence.faith, reward.faith);
        }
        if reward.talent_points > 0 {
            self.state.talent.talent_points = self.state.talent.talent_points.saturating_add(reward.talent_points);
        }
    }

    fn evaluate_achievements(&mut self) {
        achievements::evaluate_achievements(&mut self.state);
    }

    pub fn claim_achievement(&mut self, achievement_id: &str) -> Result<crate::model::AchievementReward, crate::model::AchievementClaimError> {
        achievements::claim_achievement(&mut self.state, achievement_id)
    }

    fn current_quest_counters(&self) -> crate::model::QuestCounters {
        crate::model::QuestCounters {
            kills: self.state.lifetime.total_kills,
            ores: self.state.lifetime.ores_mined,
            herbs: self.state.lifetime.herbs_harvested,
            beasts: self.state.lifetime.beasts_tamed,
            forged: self.state.lifetime.forged,
            brewed: self.state.lifetime.brewed,
            slayer_missions: self.state.lifetime.slayer_missions,
            rerolls: self.state.lifetime.rerolls,
            diamonds_spent: self.state.lifetime.diamonds_spent,
            play_seconds: self.state.lifetime.play_time_seconds,
            max_floor: crate::core::stage_hierarchy::position(self.state.player.max_stage_index.max(1)).floor,
            promotions: self.state.promotion.tier,
            minions: self.state.necro.army.iter().map(|m| m.count).sum(),
            hero_level: self.state.player.lvl,
            gear_score: self.state.inventory.iter().filter(|i| i.is_equipped)
                .map(|i| i.atk + i.def + i.vit).sum::<f64>() as i32,
        }
    }

    /// Kotlin GameEngine.activateTalent / upgradeTalent.
    pub fn activate_talent(&mut self, talent_id: &str) -> bool {
        crate::engine::talent_system::activate(&mut self.state, self.respawn_left, talent_id)
    }

    pub fn upgrade_talent(&mut self, talent_id: &str) -> bool {
        crate::engine::talent_system::upgrade(&mut self.state, talent_id)
    }

    /// Kotlin GameEngine.claimDailyLogin: wrapping sprint/calendar tracks with saturating payout.
    pub fn claim_daily_login(&mut self, is_sprint: bool) -> bool {
        use crate::core::daily_login as dl;
        let now_ms = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as i64;
        let daily = self.state.daily_login.clone();
        if is_sprint {
            if !dl::can_claim_sprint(&daily, now_ms) { return false; }
        } else if !dl::can_claim_calendar(&daily, now_ms) {
            return false;
        }
        let next_day = if is_sprint { dl::next_sprint_day(&daily) } else { dl::next_calendar_day(&daily) };
        let reward = if is_sprint {
            dl::SPRINT_7_REWARDS.get((next_day - 1) as usize).copied()
        } else if (1..=30).contains(&next_day) {
            Some(dl::calendar_30_reward(next_day))
        } else {
            None
        };
        let reward = match reward { Some(r) => r, None => return false };

        self.state.player.gold = self.state.player.gold.saturating_add(reward.gold);
        self.state.player.diamonds = self.state.player.diamonds.saturating_add(reward.diamonds);
        if reward.faith > 0 {
            self.state.essence.faith = self.state.essence.faith.saturating_add(reward.faith);
        }
        if reward.bones > 0 {
            self.state.necro.bone_essence = self.state.necro.bone_essence.saturating_add(reward.bones);
        }
        if !reward.potion_name.is_empty() && reward.potion_count > 0 {
            add_resource(&mut self.state, reward.potion_name, reward.potion_count as f64);
        }
        let current_day = dl::current_epoch_day(now_ms);
        let d = &mut self.state.daily_login;
        if is_sprint {
            d.sprint7_claimed_days = next_day;
            d.last_claim_wall_ms = now_ms;
            d.last_sprint_claim_epoch_day = current_day;
            d.last_login_epoch_day = current_day;
        } else {
            d.calendar30_claimed_days = next_day;
            d.last_claim_wall_ms = now_ms;
            d.last_calendar_claim_epoch_day = current_day;
            d.last_login_epoch_day = current_day;
        }
        let text = format!(
            "DAILY REWARD CLAIMED [{}]: Day {} ({}) -> +{} CR, +{} DIA",
            if is_sprint { "7-DAY SPRINT" } else { "30-DAY CALENDAR" },
            next_day, reward.title, reward.gold, reward.diamonds
        );
        push_log(&mut self.state, "milestone", &text);
        true
    }

    pub fn claim_all_daily_login(&mut self) {
        self.claim_daily_login(true);
        self.claim_daily_login(false);
    }

    pub fn simulate_next_day(&mut self) {
        use crate::core::daily_login as dl;
        let now_ms = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as i64;
        let current_day = dl::current_epoch_day(now_ms);
        let d = &mut self.state.daily_login;
        let next_day = if d.last_login_epoch_day > 0 { d.last_login_epoch_day + 1 } else { current_day + 1 };
        d.last_sprint_claim_epoch_day = -1;
        d.last_calendar_claim_epoch_day = -1;
        d.last_login_epoch_day = next_day;
        d.total_logins += 1;
        push_log(&mut self.state, "system", "CALENDAR ADVANCE: Day rollover simulated! New daily rewards ready to claim.");
    }

    /// Kotlin EconomySystem.usePotion / usePotionByName / PotionSystem.
    pub fn use_potion(&mut self, item_id: &str) -> bool {
        crate::engine::potion_system::use_item(&mut self.state, item_id)
    }

    pub fn use_potion_by_name(&mut self, name: &str) -> bool {
        crate::engine::potion_system::use_by_name(&mut self.state, name)
    }

    /// Kotlin QuestSystem.evaluate: period keys, baseline deltas, catalog reconcile, repeated board.
    fn evaluate_quest_periods(&mut self) {
        let counters = self.current_quest_counters();
        let daily = reconcile_period(
            QuestPeriodName::Daily,
            self.state.quests.daily.clone(),
            quest_period_key(QuestPeriodName::Daily),
            &counters,
        );
        let weekly = reconcile_period(
            QuestPeriodName::Weekly,
            self.state.quests.weekly.clone(),
            quest_period_key(QuestPeriodName::Weekly),
            &counters,
        );
        let monthly = reconcile_period(
            QuestPeriodName::Monthly,
            self.state.quests.monthly.clone(),
            quest_period_key(QuestPeriodName::Monthly),
            &counters,
        );
        let repeated = reconcile_repeated(&self.state.quests.repeated, &counters);
        self.state.quests.daily = daily;
        self.state.quests.weekly = weekly;
        self.state.quests.monthly = monthly;
        self.state.quests.repeated = repeated;
    }
}

pub struct QuestPeriodsView<'a> {
    engine: &'a mut GameEngine,
}

impl<'a> QuestPeriodsView<'a> {
    pub fn refresh_all(&mut self) {
        let counters = self.engine.current_quest_counters();
        self.engine.state.quests.daily = make_period_state(QuestPeriodName::Daily, counters.clone());
        self.engine.state.quests.weekly = make_period_state(QuestPeriodName::Weekly, counters.clone());
        self.engine.state.quests.monthly = make_period_state(QuestPeriodName::Monthly, counters.clone());
        self.engine.state.quests.repeated = reconcile_repeated(&[], &counters);
    }

    /// Kotlin truth: quest progress tracks deltas against the period baseline.
    pub fn advance_all(&mut self) {
        self.engine.evaluate_quest_periods();
    }

    /// Kotlin QuestSystem.claim: catalog lookup by id; repeated quests slide their own baseline.
    pub fn claim(&mut self, quest_id: &str, _period: QuestPeriodName) -> Option<QuestReward> {
        let def = quest_catalog().iter().find(|d| d.id == quest_id)?.clone();
        self.engine.evaluate_quest_periods();
        let counters = self.engine.current_quest_counters();

        if def.period == QuestPeriodName::Repeated {
            let entry = self.engine.state.quests.repeated.iter_mut().find(|e| e.id == quest_id)?;
            if entry.progress < def.target {
                return None;
            }
            let value = metric_value(&counters, def.metric);
            entry.baseline_value += def.target as i64;
            entry.progress = (value - entry.baseline_value).clamp(0, def.target as i64) as i32;
        } else {
            let period_state = match def.period {
                QuestPeriodName::Daily => &mut self.engine.state.quests.daily,
                QuestPeriodName::Weekly => &mut self.engine.state.quests.weekly,
                QuestPeriodName::Monthly => &mut self.engine.state.quests.monthly,
                QuestPeriodName::Repeated => return None,
            };
            let entry = period_state.quests.iter_mut().find(|e| e.id == quest_id)?;
            if entry.is_claimed || entry.progress < def.target {
                return None;
            }
            entry.is_claimed = true;
            entry.progress = def.target;
        }

        let reward = QuestReward { gold: def.gold_reward, diamonds: def.diamond_reward, faith: 0, talent_points: 0 };
        self.engine.state.logs.push(crate::model::LogEntry {
            id: self.engine.state.meta.next_id,
            text: format!(
                "QUEST COMPLETE [{}]: {} (+{} CR{})",
                def.period.label(),
                def.title,
                def.gold_reward,
                if def.diamond_reward > 0 { format!(", +{} DIAMONDS", def.diamond_reward) } else { String::new() }
            ),
            log_type: "milestone".into(),
            timestamp_ms: 0,
        });
        self.engine.state.meta.next_id += 1;
        self.engine.apply_quest_reward(&reward);
        Some(reward)
    }

    /// Mirrors TS `claimAchievement(achievementId)`.
        pub fn claim_slayer_task(&mut self, task_id: &str) -> Result<crate::model::SlayerTask, crate::model::SlayerClaimError> {
        // Find the task; give a clean not-found path.
        let not_found = || Err(crate::model::SlayerClaimError::NotFound);
        let task = self.engine.state.slayer.tasks.iter_mut().find(|t| t.id == task_id);
        let task = match task {
            Some(t) => t,
            None => return not_found()?,
        };
        if task.is_completed {
            return not_found()?;
        }
        if task.current_kills < task.required_kills {
            return Err(crate::model::SlayerClaimError::NotReady);
        }
        let completed = std::mem::take(task);
        task.is_completed = true;
        self.engine.state.lifetime.slayer_missions = self.engine.state.lifetime.slayer_missions.saturating_add(1);
        self.engine.state.player.gold = saturating_add(self.engine.state.player.gold, completed.reward_gold);
        self.engine.state.slayer.slayer_points = self.engine.state.slayer.slayer_points.saturating_add(completed.reward_points);
        self.engine.state.player.diamonds = saturating_add(self.engine.state.player.diamonds, completed.reward_diamonds);
        self.engine.state.essence.faith = saturating_add(self.engine.state.essence.faith, completed.reward_faith);
        self.engine.state.necro.bone_essence = saturating_add(self.engine.state.necro.bone_essence, completed.reward_bones);
        self.engine.state.logs.push(crate::model::LogEntry {
            id: self.engine.state.meta.next_id,
            text: format!("SLAYER CONTRACT COMPLETE (manual): {} ({} kills).", completed.target_name, completed.required_kills),
            log_type: "milestone".into(),
            timestamp_ms: 0,
        });
        self.engine.state.meta.next_id += 1;
        crate::engine::achievements::complete_slayer_task(&mut self.engine.state);
        Ok(completed)
    }

    pub fn claim_achievement(&mut self, achievement_id: &str) -> Result<crate::model::AchievementReward, crate::model::AchievementClaimError> {
        self.engine.claim_achievement(achievement_id)
    }

    /// Mirrors TS `evaluateAchievementsUnlocks()`.
    pub fn evaluate_achievements(&mut self) {
        self.engine.evaluate_achievements();
    }

    /// Seed default achievements if none are present, matching TS `ACHIEVEMENT_DEFS` intent.
    pub fn seed_default_achievements(&mut self) {
        if self.engine.state.achievements.is_empty() {
            for def in default_achievements() {
                self.engine.state.achievements.push(crate::model::Achievement {
                    id: def.id.into(),
                    title: def.title.into(),
                    desc: def.desc.into(),
                    progress: 0,
                    target: def.target,
                    is_unlocked: false,
                    is_claimed: false,
                    reward_gold: def.reward_gold,
                    reward_diamonds: def.reward_diamonds,
                    category: def.category.into(),
                });
            }
        }
    }
}

fn make_period_state(period: QuestPeriodName, baseline: crate::model::QuestCounters) -> crate::model::QuestPeriodState {
    let mut state = crate::model::QuestPeriodState {
        period_key: quest_period_key(period),
        baseline,
        quests: vec![],
    };
    for def in defs_for(period) {
        state.quests.push(def.into_entry(metric_value(&state.baseline, def.metric)));
    }
    state
}

fn reconcile_period(
    period: QuestPeriodName,
    current: crate::model::QuestPeriodState,
    key: String,
    counters: &crate::model::QuestCounters,
) -> crate::model::QuestPeriodState {
    if current.period_key != key {
        return make_period_state(period, counters.clone());
    }
    let baseline = current.baseline.clone();
    let existing = current.quests.clone();
    let mut quests = Vec::new();
    for def in defs_for(period) {
        let mut entry = existing
            .iter()
            .find(|e| e.id == def.id)
            .cloned()
            .unwrap_or_else(|| def.into_entry(metric_value(&baseline, def.metric)));
        entry.target = def.target;
        entry.gold_reward = def.gold_reward;
        entry.diamond_reward = def.diamond_reward;
        entry.faith_reward = 0;
        entry.talent_point_reward = 0;
        entry.metric = def.metric;
        if !entry.is_claimed {
            let value = metric_value(counters, def.metric);
            let base = metric_value(&baseline, def.metric);
            entry.progress = (value - base).clamp(0, def.target as i64) as i32;
        }
        quests.push(entry);
    }
    crate::model::QuestPeriodState { period_key: key, baseline, quests }
}

fn reconcile_repeated(
    existing: &[crate::model::QuestEntryState],
    counters: &crate::model::QuestCounters,
) -> Vec<crate::model::QuestEntryState> {
    defs_for(QuestPeriodName::Repeated)
        .iter()
        .map(|def| {
            let mut entry = existing
                .iter()
                .find(|e| e.id == def.id)
                .cloned()
                .unwrap_or_else(|| def.into_entry(metric_value(counters, def.metric)));
            entry.target = def.target;
            entry.gold_reward = def.gold_reward;
            entry.diamond_reward = def.diamond_reward;
            entry.metric = def.metric;
            let value = metric_value(counters, def.metric);
            entry.progress = (value - entry.baseline_value).clamp(0, def.target as i64) as i32;
            entry
        })
        .collect()
}

fn metric_value(counters: &crate::model::QuestCounters, metric: QuestMetric) -> i64 {
    match metric {
        QuestMetric::Kills => counters.kills,
        QuestMetric::Ores => counters.ores,
        QuestMetric::Herbs => counters.herbs,
        QuestMetric::Beasts => counters.beasts,
        QuestMetric::Forged => counters.forged,
        QuestMetric::Brewed => counters.brewed,
        QuestMetric::SlayerMissions => counters.slayer_missions,
        QuestMetric::Rerolls => counters.rerolls,
        QuestMetric::DiamondsSpent => counters.diamonds_spent,
        QuestMetric::PlaySeconds => counters.play_seconds,
        QuestMetric::MaxFloor => counters.max_floor as i64,
        QuestMetric::Promotions => counters.promotions as i64,
        QuestMetric::Minions => counters.minions as i64,
        QuestMetric::HeroLevel => counters.hero_level as i64,
        QuestMetric::GearScore => counters.gear_score as i64,
    }
}

struct AchievementDefinition {
    id: &'static str,
    title: &'static str,
    desc: &'static str,
    target: i32,
    reward_gold: i64,
    reward_diamonds: i64,
    category: &'static str,
}

fn default_achievements() -> Vec<AchievementDefinition> {
    // Kotlin GameState() defaults (ContentCatalog extra achievements are merged by ContentCatalog.reconcile).
    vec![
        AchievementDefinition { id: "ach_first_blood", title: "First Blood", desc: "Defeat your first monster", target: 1, reward_gold: 50, reward_diamonds: 0, category: "combat" },
        AchievementDefinition { id: "ach_floor_10", title: "Dungeon Crawler", desc: "Reach Floor 10", target: 10, reward_gold: 250, reward_diamonds: 0, category: "exploration" },
        AchievementDefinition { id: "ach_tamer", title: "Beast Whisperer", desc: "Tame 3 companion beasts", target: 3, reward_gold: 200, reward_diamonds: 0, category: "genesis" },
        AchievementDefinition { id: "ach_necro", title: "Lord of Bones", desc: "Summon an army of 10 minions", target: 10, reward_gold: 300, reward_diamonds: 0, category: "necromancy" },
        AchievementDefinition { id: "ach_miner", title: "Master Miner", desc: "Mine 50 ores", target: 50, reward_gold: 150, reward_diamonds: 0, category: "mining" },
    ]
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum QuestPeriodName {
    Daily,
    Weekly,
    Monthly,
    Repeated,
}

impl QuestPeriodName {
    pub fn label(&self) -> &'static str {
        match self {
            QuestPeriodName::Daily => "DAILY",
            QuestPeriodName::Weekly => "WEEKLY",
            QuestPeriodName::Monthly => "MONTHLY",
            QuestPeriodName::Repeated => "REPEATED",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq, Debug, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "SCREAMING_SNAKE_CASE")]
pub enum QuestMetric {
    Kills,
    Ores,
    Herbs,
    Beasts,
    Forged,
    Brewed,
    SlayerMissions,
    Rerolls,
    DiamondsSpent,
    PlaySeconds,
    MaxFloor,
    Promotions,
    Minions,
    HeroLevel,
    GearScore,
}

impl Default for QuestMetric {
    fn default() -> Self {
        QuestMetric::Kills
    }
}

pub struct QuestReward {
    pub gold: i64,
    pub diamonds: i64,
    pub faith: i64,
    pub talent_points: i32,
}

#[derive(Clone)]
struct QuestDefinition {
    id: &'static str,
    title: &'static str,
    period: QuestPeriodName,
    metric: QuestMetric,
    target: i32,
    gold_reward: i64,
    diamond_reward: i64,
}

const fn qdef(
    id: &'static str, title: &'static str, period: QuestPeriodName, metric: QuestMetric,
    target: i32, gold_reward: i64, diamond_reward: i64,
) -> QuestDefinition {
    QuestDefinition { id, title, period, metric, target, gold_reward, diamond_reward }
}

/// Kotlin core/QuestCatalog.kt: 6 daily, 6 weekly, 6 monthly, 6 repeated (24 total).
fn quest_catalog() -> &'static [QuestDefinition] {
    use QuestMetric::*;
    use QuestPeriodName::*;
    static CATALOG: &[QuestDefinition] = &[
        qdef("qd_purge_250", "Sector Purge", Daily, Kills, 250, 2_500_000, 250),
        qdef("qd_ore_40", "Ore Detail", Daily, Ores, 40, 1_500_000, 150),
        qdef("qd_herb_40", "Herb Detail", Daily, Herbs, 40, 1_500_000, 150),
        qdef("qd_contract_5", "Guild Shift", Daily, SlayerMissions, 5, 3_000_000, 300),
        qdef("qd_breed_2", "Genesis Sampling", Daily, Beasts, 2, 2_000_000, 200),
        qdef("qd_floor_3", "Forward Push", Daily, MaxFloor, 3, 4_000_000, 400),
        qdef("qw_kills_2500", "Weekly Attrition", Weekly, Kills, 2500, 40_000_000, 2000),
        qdef("qw_ore_500", "Bulk Extraction", Weekly, Ores, 500, 25_000_000, 1200),
        qdef("qw_forge_25", "Production Quota", Weekly, Forged, 25, 30_000_000, 1500),
        qdef("qw_contract_40", "Guild Week", Weekly, SlayerMissions, 40, 50_000_000, 2500),
        qdef("qw_floor_15", "Deep Advance", Weekly, MaxFloor, 15, 60_000_000, 3000),
        qdef("qw_play_3600", "Field Hours", Weekly, PlaySeconds, 3600, 20_000_000, 1000),
        qdef("qm_kills_25000", "Monthly Carnage", Monthly, Kills, 25000, 750_000_000, 20000),
        qdef("qm_forge_200", "Industrial Month", Monthly, Forged, 200, 500_000_000, 15000),
        qdef("qm_brew_200", "Alchemy Month", Monthly, Brewed, 200, 500_000_000, 15000),
        qdef("qm_promo_3", "Career Ascent", Monthly, Promotions, 3, 900_000_000, 25000),
        qdef("qm_contract_500", "Guild Dynasty", Monthly, SlayerMissions, 500, 1_000_000_000, 30000),
        qdef("qm_floor_60", "Sector Sovereignty", Monthly, MaxFloor, 60, 1_200_000_000, 35000),
        qdef("qr_kills_100", "Bounty Loop", Repeated, Kills, 100, 500_000, 50),
        qdef("qr_ore_100", "Ore Circuit", Repeated, Ores, 100, 350_000, 35),
        qdef("qr_herb_100", "Herb Circuit", Repeated, Herbs, 100, 350_000, 35),
        qdef("qr_forge_10", "Forge Cycle", Repeated, Forged, 10, 600_000, 60),
        qdef("qr_contract_10", "Contract Cycle", Repeated, SlayerMissions, 10, 800_000, 80),
        qdef("qr_reroll_25", "Guild Favour", Repeated, Rerolls, 25, 400_000, 40),
    ];
    CATALOG
}

fn defs_for(period: QuestPeriodName) -> Vec<&'static QuestDefinition> {
    quest_catalog().iter().filter(|d| d.period == period).collect()
}

impl QuestDefinition {
    fn into_entry(&self, baseline_value: i64) -> crate::model::QuestEntryState {
        crate::model::QuestEntryState {
            id: self.id.into(),
            progress: 0,
            baseline_value,
            is_claimed: false,
            gold_reward: self.gold_reward,
            diamond_reward: self.diamond_reward,
            faith_reward: 0,
            talent_point_reward: 0,
            metric: self.metric,
            target: self.target,
        }
    }
}

/// Epoch-day bucket keys (Kotlin QuestCatalog.periodKey).
fn current_epoch_day() -> i64 {
    use std::time::{SystemTime, UNIX_EPOCH};
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs() as i64;
    now / 86400
}

fn civil_year_month(epoch_day: i64) -> (i64, u32) {
    let z = epoch_day + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let m = if mp < 10 { mp + 3 } else { mp - 9 } as u32;
    let year = y + if m <= 2 { 1 } else { 0 };
    (year, m)
}

fn quest_period_key(period: QuestPeriodName) -> String {
    let day = current_epoch_day();
    match period {
        QuestPeriodName::Daily => format!("D{}", day),
        QuestPeriodName::Weekly => format!("W{}", day.div_euclid(7)),
        QuestPeriodName::Monthly => {
            let (y, m) = civil_year_month(day);
            format!("M{:04}-{:02}", y, m)
        }
        QuestPeriodName::Repeated => "R".into(),
    }
}

#[cfg(test)]
mod quest_parity_tests {
    use super::*;

    #[test]
    fn quest_catalog_matches_kotlin_counts() {
        assert_eq!(defs_for(QuestPeriodName::Daily).len(), 6);
        assert_eq!(defs_for(QuestPeriodName::Weekly).len(), 6);
        assert_eq!(defs_for(QuestPeriodName::Monthly).len(), 6);
        assert_eq!(defs_for(QuestPeriodName::Repeated).len(), 6);
        assert_eq!(quest_catalog().len(), 24);
        assert_eq!(quest_catalog()[0].id, "qd_purge_250");
        assert_eq!(quest_catalog()[18].id, "qr_kills_100");
    }

    #[test]
    fn period_keys_use_daily_weekly_monthly_buckets() {
        let day = 100_i64;
        assert_eq!(civil_year_month(0), (1970, 1));
        assert_eq!(civil_year_month(day), (1970, 4));
        assert_eq!(day.div_euclid(7), 14);
        assert_eq!(quest_period_key(QuestPeriodName::Repeated), "R");
    }

    #[test]
    fn repeated_quest_slides_baseline_on_claim() {
        let mut engine = GameEngine::new(GameState::default());
        engine.evaluate_quest_periods();
        engine.state.lifetime.total_kills = 150;
        engine.evaluate_quest_periods();
        let entry = engine.state.quests.repeated.iter().find(|e| e.id == "qr_kills_100").unwrap();
        assert_eq!(entry.progress, 100);
        let gold_before = engine.state.player.gold;
        let reward = engine.quest_periods_mut().claim("qr_kills_100", QuestPeriodName::Repeated).expect("claim");
        assert_eq!(reward.gold, 500_000);
        assert_eq!(engine.state.player.gold, gold_before + 500_000);
        let entry = engine.state.quests.repeated.iter().find(|e| e.id == "qr_kills_100").unwrap();
        assert_eq!(entry.baseline_value, 100);
        assert_eq!(entry.progress, 50);
        assert!(!entry.is_claimed);
    }

    #[test]
    fn daily_quest_claim_pays_once() {
        let mut engine = GameEngine::new(GameState::default());
        engine.evaluate_quest_periods();
        engine.state.lifetime.total_kills = 300;
        engine.evaluate_quest_periods();
        let daily = &engine.state.quests.daily;
        let entry = daily.quests.iter().find(|e| e.id == "qd_purge_250").unwrap();
        assert_eq!(entry.progress, 250);
        assert!(engine.quest_periods_mut().claim("qd_purge_250", QuestPeriodName::Daily).is_some());
        assert!(engine.quest_periods_mut().claim("qd_purge_250", QuestPeriodName::Daily).is_none());
    }
}

fn add_resource(state: &mut GameState, name: &str, qty: f64) {
    if qty <= 0.0 {
        return;
    }
    if let Some(item) = state
        .inventory
        .iter_mut()
        .find(|i| i.name == name && i.category != "Equipment" && i.category != "Potion")
    {
        item.count += qty;
        return;
    }
    let id = format!("item_{}", state.meta.next_id);
    state.meta.next_id += 1;
    state.inventory.push(crate::model::InventoryItem {
        id,
        name: name.to_string(),
        category: "Resource".into(),
        count: qty,
        tier: 1,
        slot: String::new(),
        stat_desc: String::new(),
        sell_value: 5,
        is_equipped: false,
        atk: 0.0,
        def: 0.0,
        vit: 0.0,
        stars: 0,
    });
}

fn push_log(state: &mut GameState, log_type: &str, text: &str) {
    let id = state.meta.next_id;
    state.meta.next_id += 1;
    state.logs.push(crate::model::LogEntry {
        id,
        text: text.to_string(),
        log_type: log_type.to_string(),
        timestamp_ms: 0,
    });
    if state.logs.len() > 40 {
        let drain = state.logs.len() - 40;
        state.logs.drain(0..drain);
    }
}

#[cfg(test)]
mod settings_and_harvest_tests {
    use super::*;
    use crate::model::{GameState, Plot};

    #[test]
    fn settings_toggles_and_profiles_follow_kotlin() {
        let mut e = GameEngine::new(GameState::default());
        e.set_notation("scientific");
        assert_eq!(e.state.display.notation, "SCIENTIFIC");
        e.set_notation("bogus");
        assert_eq!(e.state.display.notation, "ALPHABETIC");
        e.apply_power_profile("eco");
        assert_eq!(e.state.automation.battery_saver_profile, "ECO");
        assert!(e.state.automation.battery_saver_enabled);
        assert_eq!(e.state.automation.autosave_interval_sec, 60);
        e.apply_power_profile("unknown");
        assert_eq!(e.state.automation.battery_saver_profile, "BALANCED");
        let before = e.state.player.auto_advance;
        e.toggle_auto_advance();
        assert_eq!(e.state.player.auto_advance, !before);
        e.set_craft_material_usage(500);
        assert_eq!(e.state.automation.craft_material_usage_pct, 100);
        e.toggle_auto_collect();
        assert!(e.state.harvest.auto_collect_enabled);
    }

    #[test]
    fn tick_runs_harvest_and_dev_overrides() {
        let mut e = GameEngine::new(GameState::default());
        e.state.harvest.farming_lvl = 10;
        e.state.harvest.auto_collect_unlocked = true;
        e.state.harvest.plots = vec![Plot {
            id: 1, herb_name: "Healing Herb".into(), req_lvl: 1,
            growth_progress: 0.0, duration_seconds: 0.5, is_ready: false, auto_queue: true,
            proficiency_level: 1, proficiency_xp: 0,
        }];
        e.state.dev.invulnerable = true;
        e.tick(1000.0);
        assert!(e.state.lifetime.herbs_harvested > 0);
        assert!(e.state.player.hp > 0.0);
    }
}
