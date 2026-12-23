// achievements.rs — achievement evaluation + claim flow (Rust)

use crate::model::{AchievementClaimError, AchievementReward, LogEntry};
use crate::core::saturating_add;

/// Kotlin AchievementSystem.evaluate: recompute progress from live counters (not log text).
pub fn evaluate_achievements(state: &mut crate::model::GameState) {
    let updates: Vec<(String, i32)> = state
        .achievements
        .iter()
        .filter(|a| !a.is_unlocked)
        .map(|a| (a.id.clone(), progress_for(state, &a.id).min(a.target.max(0))))
        .collect();
    for (id, progress) in updates {
        if let Some(entry) = state.achievements.iter_mut().find(|e| e.id == id) {
            entry.progress = progress;
            if progress >= entry.target {
                entry.is_unlocked = true;
            }
        }
    }
    state.achievement_progress_start = state.logs.len();
}

fn clamp_int(v: i64) -> i32 {
    v.clamp(0, i32::MAX as i64) as i32
}

/// Kotlin AchievementSystem.progressFor counter mapping.
pub fn progress_for(state: &crate::model::GameState, id: &str) -> i32 {
    match id {
        "ach_first_blood" | "ach_kills_100" | "ach_kills_500" | "ach_kills_1000"
        | "ach_kills_10000" | "ach_kills_50000" | "ach_kills_100000" => {
            clamp_int(state.lifetime.total_kills)
        }
        "ach_floor_5" | "ach_floor_10" | "ach_floor_25" | "ach_floor_50" | "ach_floor_75"
        | "ach_floor_100" => crate::core::stage_hierarchy::position(state.player.max_stage_index).floor,
        "ach_tamer" | "ach_tamer_10" | "ach_tamer_25" | "ach_tamer_50" => {
            clamp_int(state.lifetime.beasts_tamed.saturating_add(1))
        }
        "ach_necro" | "ach_necro_100" | "ach_necro_250" | "ach_necro_500" => {
            state.necro.army.iter().map(|m| m.count).sum()
        }
        "ach_miner" | "ach_miner_500" | "ach_miner_5000" | "ach_miner_25000" => {
            clamp_int(state.lifetime.ores_mined)
        }
        "ach_herbs_50" | "ach_herbs_500" | "ach_herbs_5000" => clamp_int(state.lifetime.herbs_harvested),
        "ach_forge_5" | "ach_forge_50" | "ach_forge_200" | "ach_forge_1000" => {
            clamp_int(state.lifetime.forged)
        }
        "ach_brew_25" | "ach_brew_250" => clamp_int(state.lifetime.brewed),
        "ach_slayer_lvl_10" | "ach_slayer_lvl_50" | "ach_slayer_lvl_100" => state.slayer.lvl,
        "ach_missions_10" | "ach_missions_100" | "ach_missions_1000" => {
            clamp_int(state.lifetime.slayer_missions)
        }
        "ach_rerolls_25" | "ach_rerolls_250" => clamp_int(state.lifetime.rerolls),
        "ach_diamonds_spent_100" | "ach_diamonds_spent_5000" => {
            clamp_int(state.lifetime.diamonds_spent)
        }
        "ach_promo_2" | "ach_promo_5" | "ach_promo_10" | "ach_promo_15" | "ach_promo_20" => {
            state.promotion.tier
        }
        "ach_gold_10m" | "ach_gold_100m" | "ach_gold_1b" => clamp_int(state.player.gold / 1_000_000),
        "ach_gold_1t" => clamp_int(state.player.gold / 1_000_000_000),
        "ach_diamonds_100k" | "ach_diamonds_1m" => clamp_int(state.player.diamonds / 1_000),
        "ach_training_1000" | "ach_training_100000" => state
            .training
            .nodes
            .iter()
            .map(|n| crate::core::training_caps::total_level(&n.id, n.rank, n.level))
            .sum(),
        "ach_play_1h" | "ach_play_10h" | "ach_play_100h" => {
            clamp_int(state.lifetime.play_time_seconds)
        }
        _ => 0,
    }
}

pub fn complete_slayer_task(state: &mut crate::model::GameState) -> bool {
    let task = state.slayer.current_task.clone();
    if task.is_completed {
        return false;
    }
    if task.current_kills < task.required_kills {
        return false;
    }

    state.slayer.current_task.is_completed = true;
    state.lifetime.slayer_missions += 1;

    state.player.gold = saturating_add(state.player.gold, task.reward_gold);
    state.slayer.slayer_points = state.slayer.slayer_points.saturating_add(task.reward_points);
    state.player.diamonds = saturating_add(state.player.diamonds, task.reward_diamonds);
    state.essence.faith = saturating_add(state.essence.faith, task.reward_faith);
    state.necro.bone_essence = saturating_add(state.necro.bone_essence, task.reward_bones);

    state.logs.push(crate::model::LogEntry {
        id: state.meta.next_id,
        text: format!("SLAYER CONTRACT COMPLETE: {} ({} kills).", task.target_name, task.required_kills),
        log_type: "milestone".into(),
        timestamp_ms: 0,
    });
    state.meta.next_id += 1;

    true
}

pub fn claim_achievement(
    state: &mut crate::model::GameState,
    achievement_id: &str,
) -> Result<AchievementReward, AchievementClaimError> {
    let entry = state.achievements.iter_mut().find(|e| e.id == achievement_id)
        .ok_or(AchievementClaimError::NotFound)?;
    if !entry.is_unlocked {
        return Err(AchievementClaimError::NotUnlocked);
    }
    if entry.is_claimed {
        return Err(AchievementClaimError::AlreadyClaimed);
    }
    entry.is_claimed = true;

    let reward = AchievementReward {
        gold: entry.reward_gold,
        diamonds: entry.reward_diamonds,
    };

    if reward.gold > 0 {
        state.player.gold = saturating_add(state.player.gold, reward.gold);
    }
    if reward.diamonds > 0 {
        state.player.diamonds = saturating_add(state.player.diamonds, reward.diamonds);
    }

    state.logs.push(LogEntry {
        id: state.meta.next_id,
        text: format!("ACHIEVEMENT CLAIMED: {} completed.", entry.title),
        log_type: "milestone".into(),
        timestamp_ms: 0,
    });
    state.meta.next_id += 1;

    Ok(reward)
}
