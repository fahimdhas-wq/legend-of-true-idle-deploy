// combat_res.rs — combat resolution subsystem (Rust port of Kotlin CombatResolution)

use crate::model::GameState;
use crate::core::derived_stats::Derived;
use crate::core::balance;
use crate::core::combat_math;

pub struct CombatResolution {
    pub alive: bool,
    pub hp_left: f64,
    pub stage: i32,
    pub kills: i64,
    pub gold_earned: i64,
    pub xp_earned: i64,
    pub boss_kills: i64,
    pub slayer_kills: i64,
}

#[derive(Default)]
pub struct CombatFrame {
    pub slayer_kills: i64,
}

impl CombatResolution {
    pub fn new() -> Self {
        Self {
            alive: true,
            hp_left: 0.0,
            stage: 1,
            kills: 0,
            gold_earned: 0,
            xp_earned: 0,
            boss_kills: 0,
            slayer_kills: 0,
        }
    }

    pub fn start(&mut self, state: &GameState, d: &Derived) {
        self.alive = true;
        self.hp_left = d.max_hp;
        self.stage = state.player.stage_index.max(1);
        self.kills = 0;
        self.gold_earned = 0;
        self.xp_earned = 0;
        self.boss_kills = 0;
        self.slayer_kills = 0;
    }

    pub fn simulate_fights(
        &mut self,
        state: &GameState,
        d: &Derived,
        dps: f64,
        kills_left: i64,
    ) -> i64 {
        let mut remaining = kills_left;
        while remaining > 0 && self.alive {
            let m = balance::generate_monster_for_stage(self.stage, combat_math::player_power(d, dps));
            let ttk = (m.max_hp + m.max_shield) / combat_math::mitigation(m.armor).max(1e-6);
            self.hp_left -= combat_math::incoming_per_sec(
                &m,
                d.armor_def,
                d.damage_reduction,
                combat_math::aegis_reduction(&state.essence),
            ) * ttk;
            if self.hp_left <= 0.0 {
                self.alive = false;
                break;
            }
            remaining -= 1;
            self.kills += 1;
            self.slayer_kills += 1;
        }
        remaining
    }

    pub fn continue_after_respawn(
        &mut self,
        state: &GameState,
        d: &Derived,
        dps: f64,
        kills_to_go: i64,
    ) -> i64 {
        self.alive = true;
        self.hp_left = d.max_hp;
        self.simulate_fights(state, d, dps, kills_to_go)
    }

    pub fn finish(&self) -> CombatFrame {
        CombatFrame {
            slayer_kills: self.slayer_kills,
        }
    }

    pub fn resume_offline_slayer(&self, state: &mut crate::model::GameState, kills: i64) {
        if kills <= 0 || state.slayer.current_task.is_completed {
            return;
        }
        let task = &mut state.slayer.current_task;
        task.current_kills = task.current_kills.saturating_add(kills as i32);
        if task.current_kills >= task.required_kills {
            crate::engine::achievements::complete_slayer_task(state);
        }
    }
}

