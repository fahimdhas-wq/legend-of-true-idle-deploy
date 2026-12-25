// model.rs — TrueIdle data model (Rust port of Kotlin data classes)

use serde::{Deserialize, Serialize};

// ---------- Discipline upgrade ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DisciplineUpgrade {
    pub id: String,
    pub name: String,
    pub description: String,
    pub rank: i32,
    pub max_rank: i32,
    pub base_cost: i64,
    pub cost_multiplier: f64,
    pub cost_currency: String, // "GOLD", "FAITH", "BONE", "SLAYER"
}

impl Default for DisciplineUpgrade {
    fn default() -> Self {
        Self {
            id: String::new(),
            name: String::new(),
            description: String::new(),
            rank: 0,
            max_rank: 10,
            base_cost: 100,
            cost_multiplier: 1.5,
            cost_currency: "GOLD".into(),
        }
    }
}

// ---------- Beast ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Beast {
    pub id: String,
    pub name: String,
    pub rank: i32,   // 1..7
    pub stars: i32,  // 1..5
    pub lvl: i32,    // 1..100
    pub xp: i64,
    pub dps: f64,
    pub hp: f64,
    pub max_hp: f64,
    #[serde(rename = "trait")]
    pub trait_: String,
    pub element: String,
}

impl Beast {
    pub fn rank_name(&self) -> &str {
        match self.rank {
            1 => "Common",
            2 => "Uncommon",
            3 => "Rare",
            4 => "Epic",
            5 => "Legendary",
            6 => "Mythical",
            _ => "Divine",
        }
    }
}

impl Default for Beast {
    fn default() -> Self {
        Self {
            id: String::new(),
            name: String::new(),
            rank: 1,
            stars: 1,
            lvl: 1,
            xp: 0,
            dps: 4.0,
            hp: 40.0,
            max_hp: 40.0,
            trait_: "Fierce".into(),
            element: "Physical".into(),
        }
    }
}

// ---------- Minion ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Minion {
    pub id: String,
    #[serde(rename = "type")]
    pub minion_type: String,
    pub count: i32,
    pub lvl: i32,
    pub xp: i64,
    pub dps: f64,
    pub soak: f64,
}

impl Default for Minion {
    fn default() -> Self {
        Self {
            id: String::new(),
            minion_type: "Skeleton".into(),
            count: 1,
            lvl: 1,
            xp: 0,
            dps: 3.0,
            soak: 5.0,
        }
    }
}

// ---------- Necromancy state ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct NecromancyState {
    pub lvl: i32,
    pub xp: i64,
    pub bone_essence: i64,
    pub army: Vec<Minion>,
    pub upgrades: Vec<DisciplineUpgrade>,
}

impl Default for NecromancyState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            bone_essence: 20,
            army: vec![Minion {
                id: "minion_1".into(),
                minion_type: "Skeleton".into(),
                count: 2,
                lvl: 1,
                xp: 0,
                dps: 5.0,
                soak: 10.0,
            }],
            upgrades: vec![],
        }
    }
}

// ---------- Beast taming state ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct BeastTamingState {
    pub lvl: i32,
    pub xp: i64,
    pub beasts: Vec<Beast>,
    pub upgrades: Vec<DisciplineUpgrade>,
}

impl Default for BeastTamingState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            beasts: vec![Beast {
                id: "beast_1".into(),
                name: "Dusk Wolf".into(),
                rank: 1,
                stars: 1,
                lvl: 1,
                xp: 0,
                dps: 6.0,
                hp: 50.0,
                max_hp: 50.0,
                trait_: "Pack Hunter".into(),
                element: "Physical".into(),
            }],
            upgrades: vec![],
        }
    }
}

// ---------- Talent ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Talent {
    pub id: String,
    pub name: String,
    pub description: String,
    pub talent_type: String, // "ACTIVE" | "PASSIVE_STRUGGLE"
    pub rank: i32,
    pub max_rank: i32,
    pub cooldown_seconds: f64,
    pub cooldown_remaining: f64,
    pub duration_seconds: f64,
    pub duration_remaining: f64,
    pub is_active: bool,
    pub cost_points: i32,
    pub proficiency_xp: i64,
}

impl Default for Talent {
    fn default() -> Self {
        Self {
            id: String::new(),
            name: String::new(),
            description: String::new(),
            talent_type: "ACTIVE".into(),
            rank: 1,
            max_rank: 10,
            cooldown_seconds: 30.0,
            cooldown_remaining: 0.0,
            duration_seconds: 10.0,
            duration_remaining: 0.0,
            is_active: false,
            cost_points: 1,
            proficiency_xp: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct TalentState {
    pub talent_points: i32,
    pub struggle_damage_taken: i64,
    pub struggle_damage_fraction: f64,
    pub struggle_hp_threshold: i64,
    pub struggle_armor_threshold: i64,
    pub struggle_mana_threshold: i64,
    pub struggle_atk_threshold: i64,
    pub struggle_shield_threshold: i64,
    pub active_talents: Vec<Talent>,
    pub struggle_talents: Vec<Talent>,
}

impl Default for TalentState {
    fn default() -> Self {
        Self {
            talent_points: 5,
            struggle_damage_taken: 0,
            struggle_damage_fraction: 0.0,
            struggle_hp_threshold: 100,
            struggle_armor_threshold: 500,
            struggle_mana_threshold: 150,
            struggle_atk_threshold: 250,
            struggle_shield_threshold: 200,
            active_talents: crate::engine::talent_system::default_active_talents(),
            struggle_talents: crate::engine::talent_system::default_struggle_talents(),
        }
    }
}

// ---------- Slayer ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SlayerTask {
    pub id: String,
    pub target_name: String,
    pub tier: String,
    pub target_floor: i32,
    pub current_kills: i32,
    pub required_kills: i32,
    pub reward_gold: i64,
    pub reward_points: i32,
    pub reward_diamonds: i64,
    pub reward_faith: i64,
    pub reward_bones: i64,
    pub is_completed: bool,
}

impl Default for SlayerTask {
    fn default() -> Self {
        Self {
            id: "slayer_1".into(),
            target_name: "Any Hostile".into(),
            tier: "F-".into(),
            target_floor: 1,
            current_kills: 0,
            required_kills: 15,
            reward_gold: 200,
            reward_points: 5,
            reward_diamonds: 0,
            reward_faith: 0,
            reward_bones: 0,
            is_completed: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SlayerAutomationSettings {
    pub enabled: bool,
    pub strategy: String, // "QUICK_HUNT" | "MAINTAIN_BOARD" | "MAXIMUM_RANK" | "CUSTOM"
    pub quick_hunt_target_rank: i32,
    pub global_target_rank: i32,
    pub slot_target_ranks: Vec<i32>,
    pub auto_reroll: bool,
    pub allow_gold_spending: bool,
    pub gold_reserve: i64,
    pub gold_budget_per_action: i64,
    pub auto_complete_with_diamonds: bool,
    pub diamond_reserve: i64,
    pub diamond_budget_per_contract: i64,
    pub diamond_session_budget: i64,
    pub interval_ms: i32,
    pub actions_this_session: i64,
    pub diamonds_spent_this_session: i64,
}

impl Default for SlayerAutomationSettings {
    fn default() -> Self {
        Self {
            enabled: false,
            strategy: "MAINTAIN_BOARD".into(),
            quick_hunt_target_rank: -1,
            global_target_rank: -1,
            slot_target_ranks: vec![-1; 10],
            auto_reroll: true,
            allow_gold_spending: false,
            gold_reserve: 0,
            gold_budget_per_action: 0,
            auto_complete_with_diamonds: false,
            diamond_reserve: 0,
            diamond_budget_per_contract: 0,
            diamond_session_budget: 0,
            interval_ms: 500,
            actions_this_session: 0,
            diamonds_spent_this_session: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SlayerState {
    pub lvl: i32,
    pub xp: i64,
    pub slayer_points: i32,
    pub current_task: SlayerTask,
    pub tasks: Vec<SlayerTask>,
    pub automation: SlayerAutomationSettings,
    pub reroll_charges: i32,
    pub reroll_streak: i32,
    pub bonus_pity: i32,
}

impl Default for SlayerState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            slayer_points: 10,
            current_task: SlayerTask::default(),
            tasks: vec![],
            automation: SlayerAutomationSettings::default(),
            reroll_charges: 3,
            reroll_streak: 0,
            bonus_pity: 0,
        }
    }
}

// ---------- Forge ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SmeltingBatch {
    pub ore: String,
    pub bars: i64,
    pub remaining_seconds: f64,
}

impl Default for SmeltingBatch {
    fn default() -> Self {
        Self { ore: String::new(), bars: 1, remaining_seconds: 0.0 }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ForgeState {
    pub selected_ore: String,
    pub batches: Vec<SmeltingBatch>,
    pub smelting_upgrades: Vec<DisciplineUpgrade>,
    pub merge_upgrades: Vec<DisciplineUpgrade>,
    pub auto_smelting: bool,
    pub auto_merge: bool,
    pub auto_craft: bool,
    pub auto_craft_tier: i32,
    pub bars_smelted: i64,
    pub merges_done: i64,
}

impl Default for ForgeState {
    fn default() -> Self {
        Self {
            selected_ore: "Copper Ore".into(),
            batches: vec![],
            smelting_upgrades: vec![],
            merge_upgrades: vec![],
            auto_smelting: false,
            auto_merge: false,
            auto_craft: false,
            auto_craft_tier: 1,
            bars_smelted: 0,
            merges_done: 0,
        }
    }
}

// ---------- Player / Monster / Inventory ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PlayerState {
    pub lvl: i32,
    pub xp: i64,
    pub gold: i64,
    pub diamonds: i64,
    pub hp: f64,
    pub shield: f64,
    pub mana: f64,
    pub stage_index: i32,
    pub max_stage_index: i32,
    pub kills_in_stage: i32,
    pub auto_advance: bool,
    pub recover_left: f64,
    pub failures_in_row: i32,
    pub active_weapon_slot: String,
    pub combat_speed: i32,
}

impl Default for PlayerState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            gold: 100,
            diamonds: 0,
            hp: 100.0,
            shield: 25.0,
            mana: 50.0,
            stage_index: 1,
            max_stage_index: 1,
            kills_in_stage: 0,
            auto_advance: true,
            recover_left: 0.0,
            failures_in_row: 0,
            active_weapon_slot: "Blade".into(),
            combat_speed: 1,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Monster {
    pub name: String,
    pub lvl: i32,
    pub hp: f64,
    pub max_hp: f64,
    pub shield: f64,
    pub max_shield: f64,
    pub damage: f64,
    pub armor: f64,
    pub tag: String,
    pub is_boss: bool,
    pub gold_reward: i64,
    pub xp_reward: i64,
    pub kills_required: i32,
}

impl Default for Monster {
    fn default() -> Self {
        Self {
            name: "Cave Rat".into(),
            lvl: 1,
            hp: 82.5,
            max_hp: 82.5,
            shield: 0.0,
            max_shield: 0.0,
            damage: 10.5,
            armor: 1.5,
            tag: "Normal".into(),
            is_boss: false,
            gold_reward: 5,
            xp_reward: 15,
            kills_required: 10,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct InventoryItem {
    pub id: String,
    pub name: String,
    pub category: String, // "Equipment" | "Potion" | "Resource" | "Trophy"
    pub count: f64,
    pub tier: i32,
    pub slot: String,
    pub stat_desc: String,
    pub sell_value: i64,
    pub is_equipped: bool,
    pub atk: f64,
    pub def: f64,
    pub vit: f64,
    pub stars: i32,
}

impl Default for InventoryItem {
    fn default() -> Self {
        Self {
            id: String::new(),
            name: String::new(),
            category: "Resource".into(),
            count: 1.0,
            tier: 1,
            slot: String::new(),
            stat_desc: String::new(),
            sell_value: 10,
            is_equipped: false,
            atk: 0.0,
            def: 0.0,
            vit: 0.0,
            stars: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ActiveBuff {
    pub id: String,
    pub name: String,
    #[serde(rename = "type")]
    pub buff_type: String, // "REGEN_HP" | "REGEN_MANA" | "SHIELD" | ...
    pub value: f64,
    pub duration_remaining: f64,
    pub total_duration: f64,
}

impl Default for ActiveBuff {
    fn default() -> Self {
        Self {
            id: String::new(),
            name: String::new(),
            buff_type: String::new(),
            value: 0.0,
            duration_remaining: 0.0,
            total_duration: 0.0,
        }
    }
}

// ---------- Progression / Settings ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct QuestCounters {
    pub kills: i64,
    pub ores: i64,
    pub herbs: i64,
    pub beasts: i64,
    pub forged: i64,
    pub brewed: i64,
    pub slayer_missions: i64,
    pub rerolls: i64,
    pub diamonds_spent: i64,
    pub play_seconds: i64,
    pub max_floor: i32,
    pub promotions: i32,
    pub minions: i32,
    pub hero_level: i32,
    pub gear_score: i32,
}

impl Default for QuestCounters {
    fn default() -> Self {
        Self {
            kills: 0, ores: 0, herbs: 0, beasts: 0, forged: 0, brewed: 0,
            slayer_missions: 0, rerolls: 0, diamonds_spent: 0, play_seconds: 0,
            max_floor: 1, promotions: 1, minions: 0, hero_level: 1, gear_score: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct QuestEntryState {
    pub id: String,
    pub progress: i32,
    pub baseline_value: i64,
    pub is_claimed: bool,
    pub gold_reward: i64,
    pub diamond_reward: i64,
    pub faith_reward: i64,
    pub talent_point_reward: i32,
    pub metric: crate::engine::game_engine::QuestMetric,
    pub target: i32,
}

impl Default for QuestEntryState {
    fn default() -> Self {
        Self {
            id: String::new(),
            progress: 0,
            baseline_value: 0,
            is_claimed: false,
            gold_reward: 0,
            diamond_reward: 0,
            faith_reward: 0,
            talent_point_reward: 0,
            metric: crate::engine::game_engine::QuestMetric::Kills,
            target: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct QuestPeriodState {
    pub period_key: String,
    pub baseline: QuestCounters,
    pub quests: Vec<QuestEntryState>,
}

impl Default for QuestPeriodState {
    fn default() -> Self {
        Self {
            period_key: String::new(),
            baseline: QuestCounters::default(),
            quests: vec![],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct QuestState {
    pub daily: QuestPeriodState,
    pub weekly: QuestPeriodState,
    pub monthly: QuestPeriodState,
    pub repeated: Vec<QuestEntryState>,
}

impl Default for QuestState {
    fn default() -> Self {
        Self {
            daily: QuestPeriodState::default(),
            weekly: QuestPeriodState::default(),
            monthly: QuestPeriodState::default(),
            repeated: vec![],
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DisplaySettings {
    pub notation: String, // "ALPHABETIC" | "COMPACT" | "GROUPED" | "SCIENTIFIC"
}

impl Default for DisplaySettings {
    fn default() -> Self {
        Self {
            notation: "ALPHABETIC".into(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct AutomationSettings {
    pub auto_equip_best_gear: bool,
    pub manual_equip_slots: Vec<String>,
    pub auto_merge_beasts: bool,
    pub craft_material_usage_pct: i32,
    pub auto_bar_usage_pct: i32,
    pub run_in_background: bool,
    pub sound_enabled: bool,
    pub reduced_motion: bool,
    pub haptics_enabled: bool,
    pub adaptive_quality_enabled: bool,
    pub master_volume_pct: i32,
    pub sfx_volume_pct: i32,
    pub celebration_sounds_enabled: bool,
    pub screen_shake_enabled: bool,
    pub particle_effects_enabled: bool,
    pub scanline_effects_enabled: bool,
    pub animation_speed_pct: i32,
    pub battery_saver_enabled: bool,
    pub battery_saver_auto: bool,
    pub battery_saver_threshold_pct: i32,
    pub battery_saver_profile: String,
    pub autosave_interval_sec: i32,
}

impl Default for AutomationSettings {
    fn default() -> Self {
        Self {
            auto_equip_best_gear: true,
            manual_equip_slots: vec![],
            auto_merge_beasts: false,
            craft_material_usage_pct: 100,
            auto_bar_usage_pct: 100,
            run_in_background: false,
            sound_enabled: true,
            reduced_motion: false,
            haptics_enabled: true,
            adaptive_quality_enabled: true,
            master_volume_pct: 100,
            sfx_volume_pct: 100,
            celebration_sounds_enabled: true,
            screen_shake_enabled: true,
            particle_effects_enabled: true,
            scanline_effects_enabled: true,
            animation_speed_pct: 100,
            battery_saver_enabled: false,
            battery_saver_auto: false,
            battery_saver_threshold_pct: 20,
            battery_saver_profile: "BALANCED".into(),
            autosave_interval_sec: 30,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct PotionSettings {
    pub hp_auto_threshold_pct: i32,
    pub mp_auto_threshold_pct: i32,
    pub selected_hp_potion: String,
    pub selected_mp_potion: String,
}

impl Default for PotionSettings {
    fn default() -> Self {
        Self {
            hp_auto_threshold_pct: 0,
            mp_auto_threshold_pct: 0,
            selected_hp_potion: "Minor Health Flask".into(),
            selected_mp_potion: "Mana Infusion Tonic".into(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DevSettings {
    pub game_speed: i32,
    pub unlocked_all: bool,
    pub invulnerable: bool,
    pub one_shot: bool,
    pub infinite_mana: bool,
    pub last_command: String,
    pub last_command_result: String,
}

impl Default for DevSettings {
    fn default() -> Self {
        Self {
            game_speed: 1,
            unlocked_all: false,
            invulnerable: false,
            one_shot: false,
            infinite_mana: false,
            last_command: String::new(),
            last_command_result: String::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LogEntry {
    pub id: i64,
    pub text: String,
    #[serde(rename = "type")]
    pub log_type: String, // "combat" | "loot" | "system" | "gain" | "milestone" | "skill" | "tame"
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
#[serde(rename_all = "camelCase", default)]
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
#[serde(rename_all = "camelCase", default)]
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
#[serde(rename_all = "camelCase", default)]
pub struct PromotionState {
    pub tier: i32,
    pub max_tier: i32,
    pub tier_name: String,
    pub required_floor: i32,
    pub required_gear_score: i32,
    pub bonus_percent: i32,
}

impl Default for PromotionState {
    fn default() -> Self {
        Self {
            tier: 1,
            max_tier: 20,
            tier_name: "Novice Vanguard".into(),
            required_floor: 5,
            required_gear_score: 0,
            bonus_percent: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct SaveMeta {
    pub saved_wall_ms: i64,
    pub saved_elapsed_ms: i64,
    pub boot_count: i32,
    pub next_id: i64,
    pub player_name: String,
    pub has_completed_boot_sequence: bool,
}

impl Default for SaveMeta {
    fn default() -> Self {
        Self {
            saved_wall_ms: 0,
            saved_elapsed_ms: 0,
            boot_count: 0,
            next_id: 100,
            player_name: "Hero".into(),
            has_completed_boot_sequence: false,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct LifetimeStats {
    pub total_kills: i64,
    pub ores_mined: i64,
    pub herbs_harvested: i64,
    pub beasts_tamed: i64,
    pub forged: i64,
    pub brewed: i64,
    pub defeats: i64,
    pub play_time_seconds: i64,
    pub slayer_missions: i64,
    pub rerolls: i64,
    pub diamonds_spent: i64,
}

impl Default for LifetimeStats {
    fn default() -> Self {
        Self {
            total_kills: 0,
            ores_mined: 0,
            herbs_harvested: 0,
            beasts_tamed: 0,
            forged: 0,
            brewed: 0,
            defeats: 0,
            play_time_seconds: 0,
            slayer_missions: 0,
            rerolls: 0,
            diamonds_spent: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct DailyLoginState {
    pub last_claim_wall_ms: i64,
    pub last_sprint_claim_epoch_day: i64,
    pub last_calendar_claim_epoch_day: i64,
    pub sprint7_claimed_days: i32,
    pub calendar30_claimed_days: i32,
    pub total_logins: i32,
    pub last_login_epoch_day: i64,
}

impl Default for DailyLoginState {
    fn default() -> Self {
        Self {
            last_claim_wall_ms: 0,
            last_sprint_claim_epoch_day: -1,
            last_calendar_claim_epoch_day: -1,
            sprint7_claimed_days: 0,
            calendar30_claimed_days: 0,
            total_logins: 1,
            last_login_epoch_day: -1,
        }
    }
}

// ---------- Harvest ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Plot {
    pub id: i32,
    pub herb_name: String,
    pub req_lvl: i32,
    pub growth_progress: f64,
    pub duration_seconds: f64,
    pub is_ready: bool,
    pub auto_queue: bool,
    pub proficiency_level: i32,
    pub proficiency_xp: i64,
}

impl Default for Plot {
    fn default() -> Self {
        Self {
            id: 0,
            herb_name: String::new(),
            req_lvl: 1,
            growth_progress: 0.0,
            duration_seconds: 10.0,
            is_ready: false,
            auto_queue: false,
            proficiency_level: 1,
            proficiency_xp: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct MiningVein {
    pub id: i32,
    pub ore_name: String,
    pub req_lvl: i32,
    pub mining_progress: f64,
    pub duration_seconds: f64,
    pub is_ready: bool,
    pub auto_queue: bool,
    pub proficiency_level: i32,
    pub proficiency_xp: i64,
}

impl Default for MiningVein {
    fn default() -> Self {
        Self {
            id: 0,
            ore_name: String::new(),
            req_lvl: 1,
            mining_progress: 0.0,
            duration_seconds: 5.0,
            is_ready: false,
            auto_queue: false,
            proficiency_level: 1,
            proficiency_xp: 0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct HarvestState {
    pub farming_lvl: i32,
    pub farming_xp: f64,
    pub mining_lvl: i32,
    pub mining_xp: f64,
    pub plots: Vec<Plot>,
    pub veins: Vec<MiningVein>,
    pub auto_collect_unlocked: bool,
    pub auto_collect_enabled: bool,
    pub upgrades: Vec<DisciplineUpgrade>,
}

impl Default for HarvestState {
    fn default() -> Self {
        Self {
            farming_lvl: 1,
            farming_xp: 0.0,
            mining_lvl: 1,
            mining_xp: 0.0,
            plots: vec![],
            veins: vec![],
            auto_collect_unlocked: false,
            auto_collect_enabled: false,
            upgrades: vec![],
        }
    }
}

// ---------- Training ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct TrainingNode {
    pub id: String,
    pub name: String,
    pub stat: String,
    pub level: i32,
    pub max_level: i32,
    pub cost_gold: i64,
    pub rank: i32,
}

impl Default for TrainingNode {
    fn default() -> Self {
        Self { id: String::new(), name: String::new(), stat: String::new(), level: 0, max_level: 10, cost_gold: 0, rank: 0 }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct TrainingState {
    pub lvl: i32,
    pub xp: i64,
    pub nodes: Vec<TrainingNode>,
}

impl Default for TrainingState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            nodes: vec![],
        }
    }
}

// ---------- Essence ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct EssenceState {
    pub lvl: i32,
    pub xp: i64,
    pub faith: i64,
    pub faith_remainder: f64,
    pub aegis_active: bool,
    pub smite_level: i32,
    pub upgrades: Vec<DisciplineUpgrade>,
}

impl Default for EssenceState {
    fn default() -> Self {
        Self {
            lvl: 1,
            xp: 0,
            faith: 50,
            faith_remainder: 0.0,
            aegis_active: true,
            smite_level: 1,
            upgrades: vec![],
        }
    }
}

// ---------- Armory ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct ArmoryState {
    pub smithing_lvl: i32,
    pub smithing_xp: i64,
    pub herblore_lvl: i32,
    pub herblore_xp: i64,
    pub upgrades: Vec<DisciplineUpgrade>,
    pub discovered_recipes: Vec<String>,
}

impl Default for ArmoryState {
    fn default() -> Self {
        Self {
            smithing_lvl: 1,
            smithing_xp: 0,
            herblore_lvl: 1,
            herblore_xp: 0,
            upgrades: vec![
                DisciplineUpgrade {
                    id: "forge_quality".into(),
                    name: "Molecular Tempering".into(),
                    description: "+12% ATK & DEF rating on forged equipment".into(),
                    rank: 0,
                    max_rank: 10,
                    base_cost: 120,
                    cost_multiplier: 1.5,
                    cost_currency: "GOLD".into(),
                },
                DisciplineUpgrade {
                    id: "resource_saving".into(),
                    name: "Alloy Recycling".into(),
                    description: "12% chance to conserve crafting materials".into(),
                    rank: 0,
                    max_rank: 10,
                    base_cost: 180,
                    cost_multiplier: 1.5,
                    cost_currency: "GOLD".into(),
                },
                DisciplineUpgrade {
                    id: "nano_reinforce".into(),
                    name: "Nano-Alloy Reinforcement".into(),
                    description: "+10% Gear VIT & Armor DEF effectiveness".into(),
                    rank: 0,
                    max_rank: 10,
                    base_cost: 250,
                    cost_multiplier: 1.5,
                    cost_currency: "GOLD".into(),
                },
            ],
            discovered_recipes: vec![],
        }
    }
}

// ---------- Achievement ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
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
            category: String::new(),
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum AchievementClaimError {
    NotFound,
    NotUnlocked,
    AlreadyClaimed,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum SlayerClaimError {
    NotFound,
    NotReady,
}

#[derive(Debug, Clone, Copy)]
pub struct AchievementReward {
    pub gold: i64,
    pub diamonds: i64,
}

// ---------- Craft celebration ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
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
            tier: 1,
            slot: String::new(),
            stat_desc: String::new(),
        }
    }
}

// ---------- The full GameState ----------

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct GameState {
    pub meta: SaveMeta,
    pub lifetime: LifetimeStats,
    pub player: PlayerState,
    pub monster: Monster,
    pub beasts: BeastTamingState,
    pub necro: NecromancyState,
    pub harvest: HarvestState,
    pub armory: ArmoryState,
    pub forge: ForgeState,
    pub training: TrainingState,
    pub essence: EssenceState,
    pub slayer: SlayerState,
    pub quests: QuestState,
    pub talent: TalentState,
    pub automation: AutomationSettings,
    pub display: DisplaySettings,
    pub promotion: PromotionState,
    pub potion_settings: PotionSettings,
    pub active_buffs: Vec<ActiveBuff>,
    pub daily_login: DailyLoginState,
    pub dev: DevSettings,
    pub inventory: Vec<InventoryItem>,
    pub logs: Vec<LogEntry>,
    pub pending_offline_loot: Option<OfflineLoot>,
    pub pending_craft_celebration: Option<CraftCelebration>,
    pub achievements: Vec<Achievement>,
    #[serde(skip)]
    pub achievement_progress_start: usize,
}

impl Default for GameState {
    fn default() -> Self {
        Self {
            meta: Default::default(),
            lifetime: Default::default(),
            player: Default::default(),
            monster: Default::default(),
            beasts: Default::default(),
            necro: Default::default(),
            harvest: Default::default(),
            armory: Default::default(),
            forge: Default::default(),
            training: Default::default(),
            essence: Default::default(),
            slayer: Default::default(),
            quests: Default::default(),
            talent: Default::default(),
            automation: Default::default(),
            display: Default::default(),
            promotion: Default::default(),
            potion_settings: Default::default(),
            active_buffs: Vec::new(),
            daily_login: Default::default(),
            dev: Default::default(),
            inventory: Vec::new(),
            logs: Vec::new(),
            pending_offline_loot: None,
            pending_craft_celebration: None,
            achievements: Vec::new(),
            achievement_progress_start: 0,
        }
    }
}
