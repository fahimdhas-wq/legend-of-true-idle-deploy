// slayer_automation.rs — Kotlin SlayerAutomationPolicy + SlayerAutomationController port.

use crate::core::{slayer_math, tier_config};
use crate::model::{GameState, LogEntry, SlayerAutomationSettings, SlayerTask};

pub const SLOT_INHERIT: i32 = -1;
pub const MIN_INTERVAL_MS: i32 = 200;
pub const MAX_INTERVAL_MS: i32 = 5_000;
pub const DEFAULT_INTERVAL_MS: i32 = 500;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum SlayerAutomationAction {
    Reroll { slot_index: usize, task_id: String },
    CompleteWithDiamonds { slot_index: usize, task_id: String, cost: i64 },
    QuickHuntSatisfied,
}

/// Kotlin SlayerAutomationPolicy.unlockedRank.
pub fn unlocked_rank(state: &GameState) -> i32 {
    slayer_math::max_tier_rank_for_level(state.slayer.lvl)
}

/// Kotlin SlayerAutomationPolicy.targetForSlot.
pub fn target_for_slot(settings: &SlayerAutomationSettings, slot_index: usize, unlocked: i32) -> i32 {
    let raw = match settings.strategy.to_uppercase().as_str() {
        "QUICK_HUNT" => settings.quick_hunt_target_rank,
        "MAXIMUM_RANK" => unlocked,
        "CUSTOM" => {
            let ov = settings.slot_target_ranks.get(slot_index).copied().unwrap_or(SLOT_INHERIT);
            if ov >= 0 { ov } else { settings.global_target_rank }
        }
        _ => settings.global_target_rank, // MAINTAIN_BOARD
    };
    if raw < 0 {
        return -1;
    }
    raw.clamp(0, unlocked)
}

/// Kotlin SlayerAutomationPolicy.hasTarget.
pub fn has_target(settings: &SlayerAutomationSettings, unlocked: i32) -> bool {
    let _ = unlocked;
    match settings.strategy.to_uppercase().as_str() {
        "MAXIMUM_RANK" => true,
        "QUICK_HUNT" => settings.quick_hunt_target_rank >= 0,
        _ => {
            settings.global_target_rank >= 0
                || (settings.strategy.eq_ignore_ascii_case("CUSTOM")
                    && settings.slot_target_ranks.iter().any(|&r| r >= 0))
        }
    }
}

/// Kotlin SlayerAutomationPolicy.rerollCostNow.
pub fn reroll_cost_now(state: &GameState) -> i64 {
    slayer_math::next_reroll_cost(
        state.slayer.lvl,
        state.slayer.reroll_charges,
        state.slayer.reroll_streak,
    )
}

/// Kotlin SlayerAutomationPolicy.canAffordReroll.
pub fn can_afford_reroll(state: &GameState, settings: &SlayerAutomationSettings) -> bool {
    let cost = reroll_cost_now(state);
    if cost <= 0 {
        return state.slayer.reroll_charges > 0;
    }
    if !settings.allow_gold_spending {
        return false;
    }
    if settings.gold_budget_per_action > 0 && cost > settings.gold_budget_per_action {
        return false;
    }
    state.player.gold >= cost && state.player.gold - cost >= settings.gold_reserve
}

/// Kotlin SlayerAutomationPolicy.completionCost.
pub fn completion_cost(task: &SlayerTask) -> i64 {
    slayer_math::diamond_completion_cost(tier_config::rank_of(&task.tier).max(0), task.required_kills)
}

/// Kotlin SlayerAutomationPolicy.canCompleteWithDiamonds.
pub fn can_complete_with_diamonds(
    state: &GameState,
    settings: &SlayerAutomationSettings,
    task: &SlayerTask,
) -> bool {
    if !settings.auto_complete_with_diamonds || task.is_completed {
        return false;
    }
    let cost = completion_cost(task);
    if settings.diamond_budget_per_contract > 0 && cost > settings.diamond_budget_per_contract {
        return false;
    }
    if settings.diamond_session_budget > 0
        && settings.diamonds_spent_this_session + cost > settings.diamond_session_budget
    {
        return false;
    }
    if state.player.diamonds < cost {
        return false;
    }
    state.player.diamonds - cost >= settings.diamond_reserve
}

/// Kotlin SlayerAutomationPolicy.nextAction.
pub fn next_action(state: &GameState, cursor: usize) -> Option<SlayerAutomationAction> {
    let settings = &state.slayer.automation;
    if !settings.enabled {
        return None;
    }
    let unlocked = unlocked_rank(state);
    if !has_target(settings, unlocked) {
        return None;
    }
    let tasks = &state.slayer.tasks;
    let count = tasks.len();
    if count == 0 {
        return None;
    }

    if settings.strategy.eq_ignore_ascii_case("QUICK_HUNT") {
        let target = target_for_slot(settings, 0, unlocked);
        if target >= 0
            && tasks.iter().any(|t| tier_config::rank_of(&t.tier).max(0) >= target)
        {
            return Some(SlayerAutomationAction::QuickHuntSatisfied);
        }
    }

    let start = cursor % count;
    if settings.auto_complete_with_diamonds {
        for offset in 0..count {
            let index = (start + offset) % count;
            let task = &tasks[index];
            if can_complete_with_diamonds(state, settings, task) {
                return Some(SlayerAutomationAction::CompleteWithDiamonds {
                    slot_index: index,
                    task_id: task.id.clone(),
                    cost: completion_cost(task),
                });
            }
        }
    }

    if settings.auto_reroll && can_afford_reroll(state, settings) {
        for offset in 0..count {
            let index = (start + offset) % count;
            let task = &tasks[index];
            if task.is_completed {
                continue;
            }
            let target = target_for_slot(settings, index, unlocked);
            if target < 0 {
                continue;
            }
            if tier_config::rank_of(&task.tier).max(0) < target {
                return Some(SlayerAutomationAction::Reroll {
                    slot_index: index,
                    task_id: task.id.clone(),
                });
            }
        }
    }
    None
}

/// Kotlin SlayerAutomationStatus as a string.
pub fn status(state: &GameState) -> &'static str {
    let settings = &state.slayer.automation;
    let unlocked = unlocked_rank(state);
    if !has_target(settings, unlocked) {
        return "NO_TARGET";
    }
    let tasks = &state.slayer.tasks;
    if settings.strategy.eq_ignore_ascii_case("QUICK_HUNT") {
        let target = target_for_slot(settings, 0, unlocked);
        let secured = tasks.iter().any(|t| {
            !t.is_completed && tier_config::rank_of(&t.tier).max(0) >= target
        });
        if target >= 0 && secured {
            return "TARGET_SECURED";
        }
    }
    if !settings.enabled {
        return "OFF";
    }
    if !settings.auto_reroll && !settings.auto_complete_with_diamonds {
        return "NOTHING_ENABLED";
    }
    if next_action(state, 0).is_some() {
        return "RUNNING";
    }
    let mut reroll_waiting = false;
    let mut completion_waiting = false;
    for (index, task) in tasks.iter().enumerate() {
        if task.is_completed {
            continue;
        }
        if settings.auto_complete_with_diamonds {
            completion_waiting = true;
        }
        if settings.auto_reroll {
            let target = target_for_slot(settings, index, unlocked);
            if target >= 0 && tier_config::rank_of(&task.tier).max(0) < target {
                reroll_waiting = true;
            }
        }
    }
    if reroll_waiting {
        return "BLOCKED_GOLD";
    }
    if completion_waiting {
        return "BLOCKED_DIAMONDS";
    }
    "RUNNING"
}

fn push_log(state: &mut GameState, log_type: &str, text: &str) {
    state.logs.push(LogEntry {
        id: state.meta.next_id,
        text: text.into(),
        log_type: log_type.into(),
        timestamp_ms: 0,
    });
    state.meta.next_id += 1;
    if state.logs.len() > crate::core::balance::LOG_CAP as usize {
        let drain = state.logs.len() - crate::core::balance::LOG_CAP as usize;
        state.logs.drain(0..drain);
    }
}

/// Kotlin SlayerAutomationController: transient scheduler state only.
#[derive(Debug, Clone, Default)]
pub struct SlayerAutomationController {
    cooldown_seconds: f64,
    cursor: usize,
}

impl SlayerAutomationController {
    pub fn new() -> Self {
        Self::default()
    }

    /// Clears the timing window and slot cursor; used on restore, start and strategy changes.
    pub fn reset(&mut self) {
        self.cooldown_seconds = 0.0;
        self.cursor = 0;
    }

    /// Kotlin SlayerAutomationController.tick: at most one action per scheduler window.
    pub fn tick(&mut self, state: &mut GameState, dt: f64) {
        let settings = state.slayer.automation.clone();
        if !settings.enabled {
            self.cooldown_seconds = 0.0;
            return;
        }

        if settings.strategy.eq_ignore_ascii_case("QUICK_HUNT") {
            let target = target_for_slot(&settings, 0, unlocked_rank(state));
            let secured = target >= 0
                && state
                    .slayer
                    .tasks
                    .iter()
                    .any(|t| !t.is_completed && tier_config::rank_of(&t.tier).max(0) >= target);
            if secured {
                finish_quick_hunt(state, &settings);
                return;
            }
        }

        self.cooldown_seconds -= dt;
        if self.cooldown_seconds > 0.0 {
            return;
        }

        let Some(action) = next_action(state, self.cursor) else { return; };
        let (spent_diamonds, slot_index) = match action {
            SlayerAutomationAction::QuickHuntSatisfied => {
                finish_quick_hunt(state, &settings);
                return;
            }
            SlayerAutomationAction::Reroll { slot_index, task_id } => {
                if !crate::engine::slayer_system::reroll(state, &task_id) {
                    return;
                }
                (0_i64, slot_index)
            }
            SlayerAutomationAction::CompleteWithDiamonds { slot_index, task_id, cost } => {
                if !crate::engine::slayer_system::complete_with_diamonds(state, &task_id) {
                    return;
                }
                (cost, slot_index)
            }
        };

        let interval = settings.interval_ms.clamp(MIN_INTERVAL_MS, MAX_INTERVAL_MS) as f64 / 1000.0;
        self.cooldown_seconds = interval;
        let slots = state.slayer.tasks.len();
        self.cursor = if slots > 0 { (slot_index + 1) % slots } else { 0 };

        state.slayer.automation.actions_this_session =
            state.slayer.automation.actions_this_session.saturating_add(1);
        state.slayer.automation.diamonds_spent_this_session = state
            .slayer
            .automation
            .diamonds_spent_this_session
            .saturating_add(spent_diamonds);
    }
}

fn finish_quick_hunt(state: &mut GameState, settings: &SlayerAutomationSettings) {
    if !settings.enabled {
        return;
    }
    let label = tier_config::id_at(settings.quick_hunt_target_rank).unwrap_or("?");
    state.slayer.automation.enabled = false;
    push_log(
        state,
        "milestone",
        &format!(
            "QUICK HUNT COMPLETE: a {} contract is on the board. Automation stopped.",
            label
        ),
    );
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::GameState;

    #[test]
    fn quick_hunt_secures_target_then_stops() {
        let mut s = GameState::default();
        s.slayer.lvl = 20;
        s.slayer.tasks = crate::engine::slayer_system::ensure_tasks(&s);
        s.slayer.automation.enabled = true;
        s.slayer.automation.strategy = "QUICK_HUNT".into();
        s.slayer.automation.quick_hunt_target_rank = 0;
        let mut ctrl = SlayerAutomationController::new();
        ctrl.tick(&mut s, 1.0);
        assert!(!s.slayer.automation.enabled);
        assert!(s.logs.iter().any(|l| l.text.contains("QUICK HUNT COMPLETE")));
    }

    #[test]
    fn maintain_board_rerolls_low_slot_round_robin() {
        let mut s = GameState::default();
        s.slayer.lvl = 20;
        s.slayer.tasks = crate::engine::slayer_system::ensure_tasks(&s);
        for t in &mut s.slayer.tasks {
            t.tier = "F-".into();
        }
        s.slayer.reroll_charges = 5;
        s.slayer.automation.enabled = true;
        s.slayer.automation.strategy = "MAINTAIN_BOARD".into();
        s.slayer.automation.global_target_rank = 5;
        let mut ctrl = SlayerAutomationController::new();
        ctrl.tick(&mut s, 1.0);
        assert_eq!(s.slayer.automation.actions_this_session, 1);
        assert_eq!(s.slayer.reroll_charges, 4);
        // Next tick inside the 500 ms window does nothing.
        ctrl.tick(&mut s, 0.1);
        assert_eq!(s.slayer.automation.actions_this_session, 1);
        // After the window it acts again.
        ctrl.tick(&mut s, 0.6);
        assert_eq!(s.slayer.automation.actions_this_session, 2);
    }

    #[test]
    fn status_reports_off_and_no_target() {
        let mut s = GameState::default();
        assert_eq!(status(&s), "NO_TARGET");
        s.slayer.automation.global_target_rank = 0;
        assert_eq!(status(&s), "OFF");
        s.slayer.automation.enabled = true;
        assert_eq!(status(&s), "RUNNING"); // board may still be empty -> next_action none
    }
}
