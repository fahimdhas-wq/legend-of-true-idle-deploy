// core.rs — TrueIdle core math (Rust port of Kotlin core/)

pub mod xp_curves;
pub mod combat_math;
pub mod combat_speed;
pub mod derived_stats;
pub mod balance;
pub mod stage_hierarchy;
pub mod saturating_math;
pub mod loot_tables;
pub mod formatting;

// Re-export core helpers. The earlier glob re-export of `math::*` was removed
// because it was unused.

pub use xp_curves::{
    class_xp,
    farming_skill_xp,
    mining_skill_xp,
    proficiency,
    talent_proficiency_req,
};
pub use combat_math::*;
pub use combat_speed::*;

pub use balance::{
    generate_monster_for_stage,
    credit_multiplier,
    kills_required_for,
    faith_drain_multiplier,
    BEAST_CAP,
    MINION_CAP,
    LOG_CAP,
};
pub use stage_hierarchy::*;
pub use saturating_math::*;
pub use loot_tables::*;
pub use formatting::*;
pub use crate::save_contract::{envelope_with_payload, encode_save, decode_save, checksum_ok, crc32_of_ascii, CURRENT_SCHEMA};
pub use crate::save_contract::SaveEnvelope;
pub mod tier_config;
pub mod equipment;
pub mod training_caps;
pub mod forging_catalog;
pub mod content_catalog;
pub mod slayer_math;
pub mod stage_rules;
pub mod item_catalog;
pub mod daily_login;
pub mod talent_math;
pub mod state_sanitizer;
pub mod potions;

pub use forging_catalog::is_ore;
pub use item_catalog::{is_herb, potion_name, default_potion};
pub use state_sanitizer::{DEV_MAX_SLAYER_POINTS, DEV_DEFAULT_TALENT_POINTS};
pub use equipment::is_weapon;
pub use potions::is_bar;

// Potion helpers
pub use item_catalog::PotionDef;


// Removed re-export of math::* because it was unused.
