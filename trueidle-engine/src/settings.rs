// model/settings.rs — DisplaySettings, AutomationSettings, PotionSettings, DevSettings, DailyLoginState

use super::DisciplineUpgrade;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DisplaySettings {
    pub notation: String,
}

impl Default for DisplaySettings {
    fn default() -> Self {
        Self {
            notation: "ALPHABETIC".into(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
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
