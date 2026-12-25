// frame.rs — mutable per-tick frame (Rust port of Kotlin Frame)

use crate::model::GameState;
use crate::model::{InventoryItem, ActiveBuff, LogEntry};
use crate::core::derived_stats;

pub struct Frame<'a> {
    pub base: &'a GameState,
    pub player: crate::model::PlayerState,
    pub monster: crate::model::Monster,
    pub necro: crate::model::NecromancyState,
    pub beasts: crate::model::BeastTamingState,
    pub essence: crate::model::EssenceState,
    pub slayer: crate::model::SlayerState,
    pub talent: crate::model::TalentState,
    pub lifetime: crate::model::LifetimeStats,
    pub inventory: Vec<InventoryItem>,
    pub active_buffs: Vec<ActiveBuff>,
    pub potion_settings: crate::model::PotionSettings,
    pub logs: Vec<LogEntry>,
    /// Seconds until the next spawn after a kill or a floor change (Kotlin setRespawnGap).
    pub respawn_gap: f64,
    derived_cache: Option<derived_stats::Derived>,
}

impl<'a> Frame<'a> {
    pub fn new(base: &'a GameState) -> Self {
        Frame {
            base,
            player: base.player.clone(),
            monster: base.monster.clone(),
            necro: base.necro.clone(),
            beasts: base.beasts.clone(),
            essence: base.essence.clone(),
            slayer: base.slayer.clone(),
            talent: base.talent.clone(),
            lifetime: base.lifetime.clone(),
            inventory: base.inventory.clone(),
            active_buffs: base.active_buffs.clone(),
            potion_settings: base.potion_settings.clone(),
            logs: vec![],
            respawn_gap: 0.0,
            derived_cache: None,
        }
    }

    pub fn derived_mut(&mut self) -> &mut derived_stats::Derived {
        if self.derived_cache.is_none() {
            self.derived_cache = Some(derived_stats::of(&self.view()));
        }
        self.derived_cache.as_mut().unwrap()
    }

    pub fn derived(&self) -> derived_stats::Derived {
        self.derived_cache.clone().unwrap_or_else(|| derived_stats::of(&self.view()))
    }

    pub fn invalidate_derived(&mut self) {
        self.derived_cache = None;
    }

    pub fn view(&self) -> GameState {
        GameState {
            meta: self.base.meta.clone(),
            lifetime: self.lifetime.clone(),
            player: self.player.clone(),
            monster: self.monster.clone(),
            necro: self.necro.clone(),
            beasts: self.beasts.clone(),
            harvest: self.base.harvest.clone(),
            armory: self.base.armory.clone(),
            forge: self.base.forge.clone(),
            training: self.base.training.clone(),
            essence: self.essence.clone(),
            slayer: self.slayer.clone(),
            quests: self.base.quests.clone(),
            talent: self.talent.clone(),
            automation: self.base.automation.clone(),
            display: self.base.display.clone(),
            promotion: self.base.promotion.clone(),
            potion_settings: self.potion_settings.clone(),
            active_buffs: self.active_buffs.clone(),
            daily_login: self.base.daily_login.clone(),
            dev: self.base.dev.clone(),
            inventory: self.inventory.clone(),
            logs: if self.logs.is_empty() {
                self.base.logs.clone()
            } else {
                let mut merged = Vec::with_capacity(self.base.logs.len() + self.logs.len());
                merged.extend_from_slice(&self.base.logs);
                merged.extend_from_slice(&self.logs);
                merged.truncate(40);
                merged
            },
            pending_offline_loot: self.base.pending_offline_loot.clone(),
            pending_craft_celebration: self.base.pending_craft_celebration.clone(),
            achievements: self.base.achievements.clone(),
            achievement_progress_start: self.base.achievement_progress_start,
        }
    }

    pub fn commit(&self) -> GameState {
        self.view()
    }
}
