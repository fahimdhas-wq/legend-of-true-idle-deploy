// stage_rules.rs — shared stage pacing, pack geometry, guardian gating and credit curve
// (Rust port of Kotlin core/StageRules.kt).

use crate::core::stage_hierarchy;

/// Sprites drawn in the enemy line on an ordinary encounter.
pub const PACK_SIZE: i32 = 5;

/// Kills that clear one encounter.
pub const KILLS_PER_ENCOUNTER: i32 = 1;

pub fn kills_required_for(_stage_index: i32) -> i32 {
    KILLS_PER_ENCOUNTER
}

pub fn wave_kills_for(_stage_index: i32) -> i32 {
    0
}

pub fn is_boss_encounter(stage_index: i32) -> bool {
    stage_hierarchy::tier_of(stage_index).is_boss()
}

/// Bosses stand alone; an ordinary encounter shows its pack for the whole fight.
pub fn visible_pack_count(_stage_index: i32, kills_in_stage: i32, is_boss: bool) -> i32 {
    if is_boss {
        return 1;
    }
    let killed_in_pack = kills_in_stage.max(0) % PACK_SIZE;
    (PACK_SIZE - killed_in_pack).clamp(1, PACK_SIZE)
}

/// True when the snapshot advanced past a cleared pack or encounter.
pub fn cleared_pack_or_stage(prev_kills: i32, new_kills: i32, stage_changed: bool) -> bool {
    stage_changed || new_kills > prev_kills
}

/// Stage credit drop multiplier: 2.0x at depth 1, 2.5x up to depth 2, then 2.5 × 1.155^(depth − 2).
pub fn credit_multiplier(depth: f64) -> f64 {
    let max_depth = stage_hierarchy::depth(stage_hierarchy::TOTAL_ENCOUNTERS);
    let safe = depth.clamp(1.0, max_depth);
    if safe <= 1.0 {
        2.0
    } else if safe <= 2.0 {
        2.5
    } else {
        2.5 * 1.155_f64.powf(safe - 2.0)
    }
}
