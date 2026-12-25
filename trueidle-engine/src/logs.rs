// model/logs.rs — LogEntry, LootItem, OfflineLoot, CraftCelebration, Achievement

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LogEntry {
    pub id: i64,
    pub text: String,
    pub log_type: String,
    pub timestamp_ms: i64,
}

impl Default for LogEntry {
    fn default() -> Self {
        Self {
            id: 0,
            text: String::new(),
            log_type: "info".into(),
            timestamp_ms: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LootItem {
    pub name: String,
    pub count: i32,
    pub category: String,
    pub tier: i32,
    pub slot: String,
}

impl Default for LootItem {
    fn default() -> Self {
        Self {
            name: String::new(),
            count: 0,
            category: "Resource".into(),
            tier: 0,
            slot: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OfflineLoot {
    pub time_away_seconds: i64,
    pub kills: i64,
    pub gold_earned: i64,
    pub xp_earned: i64,
    pub bones_earned: i64,
    pub player_levels_gained: i32,
    pub talent_points_gained: i32,
    pub floors_gained: i32,
    pub start_floor: i32,
    pub final_floor: i32,
    pub start_stage: i32,
    pub final_stage: i32,
    pub stages_gained: i32,
    pub stages_lost: i32,
    pub kills_in_stage: i32,
    pub efficiency: f64,
    pub cap_applied: bool,
    pub kills_per_hour: i64,
    pub gold_per_hour: i64,
    pub xp_per_hour: i64,
    pub items: Vec<LootItem>,
    pub beasts_tamed: i32,
    pub farming_gains_summary: String,
    pub mining_gains_summary: String,
    pub drops_summary: Vec<String>,
    pub timeline_log: Vec<String>,
    pub raw_away_seconds: i64,
    pub effective_seconds: i64,
    pub faith_earned: i64,
    pub faith_drained: i64,
    pub boss_kills: i32,
    pub floors_lost: i32,
    pub slayer_kills: i32,
    pub aegis_coverage_pct: i32,
    pub dps: f64,
    pub xp_multiplier: f64,
}

impl Default for OfflineLoot {
    fn default() -> Self {
        Self {
            time_away_seconds: 0,
            kills: 0,
            gold_earned: 0,
            xp_earned: 0,
            bones_earned: 0,
            player_levels_gained: 0,
            talent_points_gained: 0,
            floors_gained: 0,
            start_floor: 1,
            final_floor: 1,
            start_stage: 1,
            final_stage: 1,
            stages_gained: 0,
            stages_lost: 0,
            kills_in_stage: 0,
            efficiency: 0.65,
            cap_applied: false,
            kills_per_hour: 0,
            gold_per_hour: 0,
            xp_per_hour: 0,
            items: vec![],
            beasts_tamed: 0,
            farming_gains_summary: String::new(),
            mining_gains_summary: String::new(),
            drops_summary: vec![],
            timeline_log: vec![],
            raw_away_seconds: 0,
            effective_seconds: 0,
            faith_earned: 0,
            faith_drained: 0,
            boss_kills: 0,
            floors_lost: 0,
            slayer_kills: 0,
            aegis_coverage_pct: 0,
            dps: 0.0,
            xp_multiplier: 1.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CraftCelebration {
    pub item_name: String,
    pub tier: i32,
    pub slot: String,
    pub stat_desc: String,
}

impl Default for CraftCelebration {
    fn default() -> Self {
        Self {
            item_name: String::new(),
            tier: 0,
            slot: String::new(),
            stat_desc: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Achievement {
    pub id: String,
    pub title: String,
    pub desc: String,
    pub progress: i32,
    pub target: i32,
    pub is_unlocked: bool,
    pub is_claimed: bool,
    pub reward_gold: i64,
    pub reward_diamonds: i64,
    pub category: String,
}

impl Default for Achievement {
    fn default() -> Self {
        Self {
            id: String::new(),
            title: String::new(),
            desc: String::new(),
            progress: 0,
            target: 1,
            is_unlocked: false,
            is_claimed: false,
            reward_gold: 0,
            reward_diamonds: 0,
            category: "COMBAT".into(),
        }
    }
}
