// slayer_math.rs — Slayer reward scaling, contract economy and task generation
// (Rust port of Kotlin core/SlayerMath.kt and engine/SlayerSystem.kt newTask/ensure).

use crate::core::tier_config;
use crate::model::{GameState, SlayerTask};
use rand::Rng;

pub const LEVELS_PER_BONUS_POINT: i32 = 10;
pub const ANY_HOSTILE: &str = "Any Hostile";
pub const REROLL_CHARGES_PER_COMPLETION: i32 = 1;
pub const MAX_TASKS: i32 = 10;
pub const REROLL_PITY: i32 = 3;
pub const MAX_FLOOR: i32 = 1000;

pub fn kill_count_pool(tier_rank: i32) -> Vec<i32> {
    if tier_rank >= 24 {
        vec![333, 777, 1111]
    } else if tier_rank >= 8 {
        vec![25, 50, 111, 333]
    } else {
        vec![5, 7, 11, 25]
    }
}

pub fn matches_target(target_name: &str, monster_name: &str) -> bool {
    let target = target_name.trim();
    if target.is_empty() || target.eq_ignore_ascii_case(ANY_HOSTILE) {
        return true;
    }
    target.eq_ignore_ascii_case(monster_name.trim())
}

pub fn bonus_points(level: i32) -> i32 {
    (level.max(1) - 1) / LEVELS_PER_BONUS_POINT
}

pub fn bonus_gold_percent(level: i32) -> i32 {
    (level.max(1) - 1) * 2
}

pub fn scaled_points(base_points: i32, level: i32) -> i32 {
    base_points + bonus_points(level)
}

pub fn scaled_gold(base_gold: i64, level: i32) -> i64 {
    ((base_gold as i128 * (100 + bonus_gold_percent(level)) as i128) / 100) as i64
}

pub fn contract_xp(tier_rank: i32) -> i64 {
    (100.0 * (1.0 + tier_rank.max(0) as f64 * 0.25)) as i64
}

pub fn diamond_completion_cost(tier_rank: i32, required_kills: i32) -> i64 {
    let raw = 2 + tier_rank.max(0) / 3 + required_kills.max(1) / 25;
    raw.clamp(2, 500) as i64
}

pub fn reroll_gold_cost(level: i32, paid_streak: i32) -> i64 {
    let base = 10.0 + level.max(1) as f64 * 2.0;
    let escalated = base * 2f64.powi(paid_streak.clamp(0, 6));
    escalated.trunc().clamp(10.0, 5_000_000.0) as i64
}

pub fn next_reroll_cost(level: i32, charges: i32, paid_streak: i32) -> i64 {
    if charges > 0 {
        0
    } else {
        reroll_gold_cost(level, paid_streak)
    }
}

pub fn max_tasks_for_level(slayer_lvl: i32) -> usize {
    slayer_lvl.clamp(1, MAX_TASKS) as usize
}

pub fn max_tier_rank_for_level(slayer_lvl: i32) -> i32 {
    (slayer_lvl.max(1) - 1).clamp(0, tier_config::SIZE - 1)
}

pub struct BonusRewards {
    pub diamonds: i64,
    pub faith: i64,
    pub bones: i64,
    pub extra_gold: i64,
}

pub fn roll_bonus_rewards(tier_rank: i32, base_gold: i64, rng: &mut impl Rng, force: bool) -> BonusRewards {
    if tier_rank < 8 {
        return BonusRewards { diamonds: 0, faith: 0, bones: 0, extra_gold: 0 };
    }
    let diff = (tier_rank - 7) as i64;
    let mut diamonds = 0_i64;
    let mut faith = 0_i64;
    let mut bones = 0_i64;
    let mut extra_gold = 0_i64;
    let roll = rng.gen_range(0..4);
    if roll == 0 {
        diamonds = (diff * 2).max(1);
        if tier_rank >= 16 {
            extra_gold = (base_gold as f64 * 0.4) as i64;
        }
    } else if roll == 1 {
        faith = (diff * 25).max(10);
        if tier_rank >= 16 {
            diamonds = diff.max(1);
        }
    } else if roll == 2 {
        bones = (diff * 20).max(10);
        if tier_rank >= 16 {
            diamonds = diff.max(1);
        }
    } else {
        extra_gold = (base_gold as f64 * 0.5 * (1.0 + diff as f64 * 0.05)) as i64;
        diamonds = diff.max(1);
    }
    if tier_rank >= 25 {
        diamonds = diamonds.max(diff * 3);
        faith = faith.max(diff * 30);
        bones = bones.max(diff * 25);
    }
    if force {
        diamonds = diamonds.max(diff * 3 + 2);
        faith = faith.max(diff * 25);
        bones = bones.max(diff * 20);
    }
    BonusRewards { diamonds, faith, bones, extra_gold }
}

/// Kotlin SlayerSystem.newTask: a fresh directive over the reachable stage range,
/// tier matched to Slayer level, kill-count bounty against any hostile.
pub fn new_task(
    state: &GameState,
    slot_id: &str,
    floor_override: Option<i32>,
    min_tier_rank: i32,
    force_bonus: bool,
    rng: &mut impl Rng,
) -> SlayerTask {
    let reachable = state.player.max_stage_index.max(1).min(MAX_FLOOR);
    let current_floor = state.player.stage_index.max(1).clamp(1, reachable);
    let min_floor = (current_floor - 5).max(1);
    let max_floor = current_floor.min(reachable).max(min_floor);
    let floor = match floor_override {
        Some(f) => f.clamp(1, reachable),
        None => {
            if max_floor > min_floor {
                rng.gen_range(min_floor..=max_floor)
            } else {
                min_floor
            }
        }
    };

    let max_rank = max_tier_rank_for_level(state.slayer.lvl);
    let min_rank = (max_rank - 4).max(0);
    let rolled_rank = if max_rank > min_rank {
        rng.gen_range(min_rank..=max_rank)
    } else {
        min_rank
    };
    let tier_rank = rolled_rank.max(min_tier_rank.clamp(0, max_rank));
    let tier_id = tier_config::id_at(tier_rank).unwrap_or("F-");

    let pool = kill_count_pool(tier_rank);
    let required_kills = pool[rng.gen_range(0..pool.len())];
    let tier_multiplier = 1.0 + tier_rank as f64 * 0.35;
    let kill_multiplier = 1.0 + required_kills as f64 / 100.0;
    let raw_base_gold = ((floor as i64 * 35 + 100) as f64 * tier_multiplier * kill_multiplier) as i64;
    let reward_gold = scaled_gold(raw_base_gold, state.slayer.lvl);
    let base_points = (((3 + floor / 5 + tier_rank / 3) as f64) * (1.0 + required_kills as f64 / 250.0)) as i32;
    let reward_points = scaled_points(base_points.clamp(3, 500), state.slayer.lvl);
    let bonus = roll_bonus_rewards(tier_rank, reward_gold, rng, force_bonus);

    SlayerTask {
        id: slot_id.to_string(),
        target_name: ANY_HOSTILE.to_string(),
        tier: tier_id.to_string(),
        target_floor: floor,
        current_kills: 0,
        required_kills,
        reward_gold: reward_gold.saturating_add(bonus.extra_gold),
        reward_points,
        reward_diamonds: bonus.diamonds,
        reward_faith: bonus.faith,
        reward_bones: bonus.bones,
        is_completed: false,
    }
}

/// Kotlin SlayerSystem.ensure: one open contract per unlocked slot.
pub fn ensure_tasks(state: &GameState, tasks: &[SlayerTask], rng: &mut impl Rng) -> Vec<SlayerTask> {
    let slots = max_tasks_for_level(state.slayer.lvl);
    let mut list: Vec<SlayerTask> = tasks.iter().take(slots).cloned().collect();
    while list.len() < slots {
        let id = format!("slayer_{}_{}", list.len() + 1, rng.gen_range(1000..10000));
        let task = new_task(state, &id, None, 0, false, rng);
        list.push(task);
    }
    list
}
