// balance.rs — stage generation and upgrade math (Rust port of Kotlin Balance)

use crate::model::{GameState, Monster, SlayerTask};
use crate::core::stage_hierarchy;

pub fn generate_monster_for_stage(stage_index: i32, player_power: f64) -> Monster {
    let base = base_monster(stage_index);
    let scale = difficulty_multiplier_for(stage_index, player_power);
    if scale <= 1.0 {
        return base;
    }
    let hp = base.max_hp * scale;
    let shield = base.max_shield * scale;
    Monster {
        hp,
        max_hp: hp,
        shield,
        max_shield: shield,
        damage: base.damage * scale,
        ..base
    }
}

pub fn base_monster(stage_index: i32) -> Monster {
    let safe_stage = stage_index.max(1).min(stage_hierarchy::TOTAL_ENCOUNTERS);
    let tier = stage_hierarchy::tier_of(safe_stage);
    let pos = stage_hierarchy::position(safe_stage);
    let d = depth(safe_stage);
    let name = match tier {
        stage_hierarchy::Tier::Encounter => MOB_NAMES[(safe_stage - 1) as usize % MOB_NAMES.len()].to_string(),
        stage_hierarchy::Tier::ZoneBoss => BOSS_NAMES[(pos.floor + pos.zone - 2) as usize % BOSS_NAMES.len()].to_string(),
        stage_hierarchy::Tier::SectorGuardian => SECTOR_GUARDIAN_NAMES[(pos.floor + pos.sector - 2) as usize % SECTOR_GUARDIAN_NAMES.len()].to_string(),
        stage_hierarchy::Tier::FloorGuardian => FLOOR_GUARDIAN_NAMES[(pos.floor - 1) as usize % FLOOR_GUARDIAN_NAMES.len()].to_string(),
    };

    let scale = 1.15_f64.powi(d as i32 - 1);
    let base_hp = 55.0 * scale + d * 20.0;

    let hp_multiplier = match tier {
        stage_hierarchy::Tier::Encounter => 1.0,
        stage_hierarchy::Tier::ZoneBoss => 4.0,
        stage_hierarchy::Tier::SectorGuardian => 6.0,
        stage_hierarchy::Tier::FloorGuardian => 8.0,
    };

    let final_hp = base_hp * hp_multiplier * MONSTER_TOUGHNESS;

    let base_dmg = 7.0 * 1.11_f64.powi(d as i32 - 1) + d * 2.8;
    let spiked = d > MONSTER_SPIKE_AFTER_FLOOR;
    let damage_multiplier = if spiked { LATE_FLOOR_DAMAGE_MULTIPLIER } else { 1.0 };
    let _armor_multiplier = if spiked { LATE_FLOOR_ARMOR_MULTIPLIER } else { 1.0 };

    let tier_damage = match tier {
        stage_hierarchy::Tier::Encounter => 1.0,
        stage_hierarchy::Tier::ZoneBoss => 2.5,
        stage_hierarchy::Tier::SectorGuardian => 2.8,
        stage_hierarchy::Tier::FloorGuardian => 3.0,
    };

    let final_dmg = base_dmg * tier_damage * MONSTER_TOUGHNESS * damage_multiplier;
    let is_boss = tier != stage_hierarchy::Tier::Encounter;
    let shield = if is_boss {
        final_hp * 0.35
    } else if d > 3.0 {
        final_hp * 0.18
    } else {
        0.0
    };

    let stage_credit_mult = credit_multiplier(d);
    let gold_multiplier = match tier {
        stage_hierarchy::Tier::Encounter => 1.0,
        stage_hierarchy::Tier::ZoneBoss => 5.0,
        stage_hierarchy::Tier::SectorGuardian => 8.0,
        stage_hierarchy::Tier::FloorGuardian => 12.0,
    };

    let gold_reward = (8.0 * d * stage_credit_mult * gold_multiplier / REWARD_DIVISOR).round() as i64;
    let xp_reward =
        (15.0 * d * (if is_boss { 4.0 } else { 1.0 }) / REWARD_DIVISOR).round() as i64;
    let armor = (1.5_f64.max(d * 2.2)) * if spiked { LATE_FLOOR_ARMOR_MULTIPLIER } else { 1.0 };

    Monster {
        name,
        lvl: (d.ceil() as i32).max(1),
        hp: final_hp,
        max_hp: final_hp,
        shield,
        max_shield: shield,
        damage: final_dmg,
        armor,
        tag: if is_boss { "BOSS".into() } else { "Normal".into() },
        is_boss,
        gold_reward: gold_reward.max(1),
        xp_reward: xp_reward.max(1),
        kills_required: crate::core::stage_rules::kills_required_for(safe_stage),
    }
}

/// Kotlin truth: killsRequiredFor(stageIndex) = 1 everywhere (StageRules.killsRequiredFor).
pub fn kills_required_for(_stage_index: i32) -> i32 {
    KILLS_REQUIRED_BASE
}

pub fn credit_multiplier(depth: f64) -> f64 {
    crate::core::stage_rules::credit_multiplier(depth)
}

pub fn difficulty_cap_for(depth: f64) -> f64 {
    let max_depth = stage_hierarchy::depth(stage_hierarchy::TOTAL_ENCOUNTERS);
    let safe_depth = depth.max(1.0).min(max_depth);
    (1.0 + 0.04 * (safe_depth - 1.0)).min(2.5)
}

pub fn expected_power_for(stage_index: i32) -> f64 {
    let base = generate_monster_for_stage(stage_index, 0.0);
    let expected_dps = (base.max_hp + base.max_shield) / 6.0;
    let expected_ehp = base.damage * 30.0;
    (expected_dps * expected_ehp).max(1.0)
}

pub fn difficulty_multiplier_for(stage_index: i32, player_power: f64) -> f64 {
    if !player_power.is_finite() || player_power <= 0.0 {
        return 1.0;
    }
    let ratio = player_power / expected_power_for(stage_index);
    if ratio <= 1.0 {
        return 1.0;
    }
    ratio.sqrt().min(difficulty_cap_for(stage_hierarchy::depth(stage_index)))
}

fn depth(stage_index: i32) -> f64 {
    let safe = stage_index.max(1).min(stage_hierarchy::TOTAL_ENCOUNTERS);
    1.0 + (safe - 1) as f64 / stage_hierarchy::ENCOUNTERS_PER_FLOOR as f64
}

const KILLS_REQUIRED_BASE: i32 = 1;
const MONSTER_TOUGHNESS: f64 = 1.5;
const MONSTER_SPIKE_AFTER_FLOOR: f64 = 5.0;
const LATE_FLOOR_DAMAGE_MULTIPLIER: f64 = 1.40;
const LATE_FLOOR_ARMOR_MULTIPLIER: f64 = 1.20;
const REWARD_DIVISOR: f64 = stage_hierarchy::ENCOUNTERS_PER_FLOOR as f64 / 100.0;

pub const AEGIS_DRAIN_PER_SEC: f64 = 0.5;
pub const AUTO_POTION_COOLDOWN_SECONDS: f64 = 1.0;
pub const RECOVERY_SECONDS: f64 = 3.0;
pub const RESPAWN_GAP_SECONDS: f64 = 0.5;
pub const OFFLINE_EFFICIENCY: f64 = 0.65;
pub const OFFLINE_CAP_MS: i64 = 8 * 3_600_000;
pub const RETREAT_FAILURE_THRESHOLD: i32 = 3;

pub const FLOOR_DIFFICULTY_CAP_BASE: f64 = 1.0;
pub const FLOOR_DIFFICULTY_CAP_PER_FLOOR: f64 = 0.04;
pub const FLOOR_DIFFICULTY_CAP_MAX: f64 = 2.5;
pub const TARGET_SECONDS_TO_KILL: f64 = 6.0;
pub const TARGET_SECONDS_TO_SURVIVE: f64 = 30.0;
pub const AEGIS_DAMAGE_REDUCTION: f64 = 0.2;
pub const MINION_SOAK: f64 = 15.0;
pub const MAX_FLOOR: i32 = stage_hierarchy::FLOORS;
pub const MINION_TYPES: &[&str] = &[
    "Skeleton", "Bone Mage", "Dread Knight", "Bone Lich",
    "Bone Wyrm", "Soul Reaper", "Void Herald",
];
pub const TIER_NAMES: &[&str] = &[
    "Novice Vanguard", "Ironbound Warden", "Crypt Cleaver", "Aether Sentinel",
    "Dawnbreaker", "Void Sovereign", "Abyssal Juggernaut", "Eclipse Titan",
    "Solar Warlord", "Apex Immortal", "Storm Herald", "Rift Strider",
    "Obsidian Marshal", "Crimson Arbiter", "Nova Ascendant", "Eternal Sentinel",
    "Starforged Champion", "Dread Colossus", "Celestial Overlord", "Singularity Prime",
];

pub const MAX_STAGE: i32 = stage_hierarchy::TOTAL_ENCOUNTERS;
pub const BEAST_CAP: i32 = 100;
pub const MINION_CAP: i32 = 500;
pub const LOG_CAP: i32 = 40;

pub const FAITH_DRAIN_BASE_PER_SEC: f64 = 0.5;

pub const QUEST_EVALUATE_INTERVAL_SECONDS: f64 = 1.0;
pub const FORGE_AUTOMATION_INTERVAL_SECONDS: f64 = 0.5;
pub const FORGE_CRAFT_INTERVAL_SECONDS: f64 = 5.0;

/// Kotlin Balance.skillXpReq = classXpReq = XpCurves.classXp.
pub fn skill_xp_req(lvl: i32) -> i64 {
    crate::core::xp_curves::class_xp(lvl)
}

/// Kotlin Balance.talentProficiencyReq = XpCurves.talentProficiency.
pub fn talent_proficiency_req(rank: i32) -> i64 {
    crate::core::xp_curves::talent_proficiency_req(rank)
}

/// Kotlin mirrors `Balance.playerXpReq`.
pub fn player_xp_req(lvl: i32) -> i64 {
    crate::core::xp_curves::player_xp_req(lvl)
}

/// Kotlin mirrors `Balance.faithDrainMultiplier`.
/// Kotlin truth: faithDrainMultiplier(rank) = (1.0 - 0.15 * rank).coerceAtLeast(0.2)
pub fn faith_drain_multiplier(preserve_rank: i32) -> f64 {
    (1.0_f64 - 0.15 * preserve_rank.max(0) as f64).max(0.2)
}

fn gathering_req(base: f64, lvl: i32) -> f64 {
    let level = lvl.clamp(1, 100) as f64;
    let req = base * level.powf(2.3) * 1.2_f64.powf(level - 1.0);
    if req.is_finite() { req } else { f64::MAX }
}

/// Kotlin Balance.farmingClassXpReq = XpCurves.farmingClassXp (Double).
pub fn farming_class_xp_req(lvl: i32) -> f64 { gathering_req(100.0, lvl) }
pub fn farming_skill_xp_req(lvl: i32) -> f64 { farming_class_xp_req(lvl) }
pub fn mining_class_xp_req(lvl: i32) -> f64 { gathering_req(150.0, lvl) }
pub fn mining_skill_xp_req(lvl: i32) -> f64 { mining_class_xp_req(lvl) }

/// Kotlin Balance.smiteUpgradeCost = floor(25 * 1.5^smiteLevel).
pub fn smite_upgrade_cost(smite_level: i32) -> i64 {
    (25.0_f64 * 1.5_f64.powf(smite_level.max(0) as f64)).floor() as i64
}

pub fn talent_mana_cost(talent_id: &str) -> f64 {
    crate::core::talent_math::mana_cost(talent_id)
}

/// Kotlin MinionCatalog.normalized.
pub fn minion_type_for(minion_type: &str) -> String {
    let lower = minion_type.to_lowercase();
    MINION_TYPES.iter()
        .find(|t| t.to_lowercase() == lower)
        .map(|t| t.to_string())
        .unwrap_or_else(|| "Skeleton".to_string())
}

pub fn minion_dps(minion_type: &str) -> f64 {
    match minion_type_for(minion_type).as_str() {
        "Bone Mage" => 8.0,
        "Dread Knight" => 16.0,
        "Bone Lich" => 35.0,
        "Bone Wyrm" => 55.0,
        "Soul Reaper" => 85.0,
        "Void Herald" => 130.0,
        _ => 4.0,
    }
}

pub fn minion_cost(minion_type: &str) -> i64 {
    match minion_type_for(minion_type).as_str() {
        "Bone Mage" => 25,
        "Dread Knight" => 50,
        "Bone Lich" => 100,
        "Bone Wyrm" => 150,
        "Soul Reaper" => 220,
        "Void Herald" => 320,
        _ => 10,
    }
}

pub fn stage_credit_multiplier(stage_index: i32) -> f64 {
    credit_multiplier(stage_hierarchy::depth(stage_index))
}

/// Kotlin Balance.tierName.
pub fn tier_name(tier: i32) -> String {
    if tier >= 1 && (tier as usize) <= TIER_NAMES.len() {
        TIER_NAMES[(tier - 1) as usize].to_string()
    } else {
        format!("Apex Rank {}", tier)
    }
}

/// Kotlin Balance.requiredFloorFor = (5 + 6 * (tier - 1)).coerceIn(1, MAX_FLOOR).
pub fn required_floor_for(tier: i32) -> i32 {
    let raw = 5_i64 + 6 * (tier as i64 - 1);
    raw.clamp(1, MAX_FLOOR as i64) as i32
}

/// Kotlin Balance.requiredGearScoreFor = (tier - 1) * 400.
pub fn required_gear_score_for(tier: i32) -> i32 {
    (tier - 1).saturating_mul(400)
}

const MOB_NAMES: &[&str] = &[
    "Cave Rat", "Goblin Scout", "Crypt Spider", "Skeletal Raider",
    "Bandit Marauder", "Dungeon Ogre", "Shadow Wraith", "Infernal Hound",
    "Stone Golem", "Dark Sorcerer", "Abyssal Drake", "Void Fiend",
];

const BOSS_NAMES: &[&str] = &[
    "Broodmother Spider", "Goblin King Gorm", "Bone Dragon Malgok",
    "Overlord of Embers", "Arch-Lich Valok", "Hydra of the Deeps",
    "Void Reaver Titan", "Grand Patriarch Xur",
    "Chronos Singularity", "Omega Prime Sovereign",
];

const SECTOR_GUARDIAN_NAMES: &[&str] = &[
    "Ossuary Warden", "Tidebound Sentinel", "Forge Custodian", "Rimekeeper",
    "Rootbound Colossus", "Circuit Prelate", "Glass Arbiter", "Null Warden",
    "Starforged Keeper", "Threshold Guardian",
];

const FLOOR_GUARDIAN_NAMES: &[&str] = &[
    "Drift Sovereign", "Ember Tyrant", "Winter Monarch", "Verdant Usurper",
    "Ruin Marshal", "Abyssal Sovereign", "Machine Regent", "Void Emperor",
    "Celestial Imperator", "Horizon Absolute",
];

/// Delegates to the full Kotlin-parity generator in core::slayer_math.
#[cfg(test)]
mod parity_tests {
    use super::*;

    #[test]
    fn monster_generation_matches_kotlin_vectors() {
        let m = generate_monster_for_stage(1, 0.0);
        assert_eq!(m.name, "Cave Rat");
        assert_eq!(m.lvl, 1);
        assert!((m.hp - 112.5).abs() < 1e-9, "hp={}", m.hp);
        assert!((m.damage - 14.7).abs() < 1e-9, "dmg={}", m.damage);
        assert!((m.armor - 2.2).abs() < 1e-9, "armor={}", m.armor);
        assert_eq!(m.kills_required, 1);
        assert!(!m.is_boss);
        // Floor 1 has a difficulty cap of 1.0 (Kotlin FLOOR_DIFFICULTY_CAP_BASE), so it never scales.
        let capped = generate_monster_for_stage(1, 1e12);
        assert!((capped.hp - m.hp).abs() < 1e-9);
        // Deeper floors scale hp/shield/damage only; rewards stay on the authored curve.
        let base_deep = generate_monster_for_stage(1001, 0.0);
        let scaled = generate_monster_for_stage(1001, 1e12);
        assert!(scaled.hp > base_deep.hp);
        assert_eq!(scaled.gold_reward, base_deep.gold_reward);
        assert_eq!(scaled.xp_reward, base_deep.xp_reward);
    }

    #[test]
    fn boss_names_match_kotlin_arrays() {
        assert_eq!(BOSS_NAMES.len(), 10);
        assert_eq!(FLOOR_GUARDIAN_NAMES[8], "Celestial Imperator");
        assert_eq!(FLOOR_GUARDIAN_NAMES[9], "Horizon Absolute");
    }

    #[test]
    fn skill_and_talent_curves_match_kotlin() {
        assert_eq!(skill_xp_req(1), 100);
        assert_eq!(talent_proficiency_req(3), 337);
        assert_eq!(farming_class_xp_req(1), 100.0);
        assert_eq!(mining_class_xp_req(1), 150.0);
        assert_eq!(farming_skill_xp_req(2), farming_class_xp_req(2));
        assert_eq!(smite_upgrade_cost(0), 25);
        assert_eq!(smite_upgrade_cost(2), 56);
        assert_eq!(minion_type_for("bone mage"), "Bone Mage");
        assert_eq!(minion_type_for("???"), "Skeleton");
        assert_eq!(minion_cost("Bone Lich"), 100);
        assert_eq!(minion_cost("unknown"), 10);
        assert_eq!(minion_dps("Void Herald"), 130.0);
        assert_eq!(tier_name(1), "Novice Vanguard");
        assert_eq!(tier_name(21), "Apex Rank 21");
        assert_eq!(required_floor_for(1), 5);
        assert_eq!(required_floor_for(2), 11);
        assert_eq!(required_gear_score_for(3), 800);
        assert_eq!(stage_credit_multiplier(1), credit_multiplier(function_depth(1)));
    }

    fn function_depth(stage_index: i32) -> f64 {
        stage_hierarchy::depth(stage_index)
    }
}

pub fn new_slayer_task(
    state: &GameState,
    slot_id: &str,
    floor_override: Option<i32>,
    min_tier_rank: i32,
    force_bonus: bool,
) -> SlayerTask {
    let mut rng = rand::thread_rng();
    crate::core::slayer_math::new_task(state, slot_id, floor_override, min_tier_rank, force_bonus, &mut rng)
}
