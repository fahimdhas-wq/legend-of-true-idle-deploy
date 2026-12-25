// xp_curves.rs — XP requirement curves (Rust port of Kotlin XpCurves)

pub const GATHERING_CLASS_MAX_LEVEL: i32 = 100;
pub const GATHERING_SKILL_MAX_LEVEL: i32 = 100;
pub const PLAYER_XP_HARDNESS: f64 = 5.0;
pub const PROFICIENCY_XP_BASE: f64 = 100.0;
pub const PROFICIENCY_XP_STEP: f64 = 1.5;

/// Kotlin class curve: floor(90.0 * lvl^2.3).coerceAtLeast(100)
pub fn class_xp(lvl: i32) -> i64 {
    let level = lvl.max(1);
    (90.0_f64 * (level as f64).powf(2.3)).floor().max(100.0) as i64
}

/// Kotlin slayer curve: floor(25.0 * lvl^2.3).coerceAtLeast(50)
pub fn slayer_xp_req(lvl: i32) -> i64 {
    let level = lvl.max(1);
    (25.0_f64 * (level as f64).powf(2.3)).floor().max(50.0) as i64
}

/// Kotlin player curve: floor(PLAYER_XP_HARDNESS * (60.0 * lvl^2 + 40.0 * lvl)).coerceAtLeast(500)
pub fn player_xp_req(lvl: i32) -> i64 {
    let level = lvl.max(1);
    (PLAYER_XP_HARDNESS * (60.0 * (level as f64) * (level as f64) + 40.0 * (level as f64)))
        .floor()
        .max(500.0) as i64
}

/// Kotlin proficiency curve: floor(40.0 * lvl^7 + 10.0 * lvl).coerceAtLeast(50)
pub fn proficiency(lvl: i32) -> i64 {
    let level = lvl.max(1).min(100);
    (40.0_f64 * (level as f64).powf(7.0) + 10.0 * (level as f64))
        .floor()
        .max(50.0) as i64
}

/// Kotlin beast curve: floor(45.0 * lvl^2.1 + 30.0 * lvl).coerceAtLeast(80)
pub fn beast_xp(lvl: i32) -> i64 {
    let level = lvl.max(1).min(100);
    (45.0_f64 * (level as f64).powf(2.1) + 30.0 * (level as f64))
        .floor()
        .max(80.0) as i64
}

/// Kotlin minion curve: floor(35.0 * lvl^2.0 + 20.0 * lvl).coerceAtLeast(50)
pub fn minion_xp(lvl: i32) -> i64 {
    let level = lvl.max(1).min(100);
    (35.0_f64 * (level as f64).powi(2) + 20.0 * (level as f64))
        .floor()
        .max(50.0) as i64
}

/// Kotlin talent proficiency: floor(100.0 * 1.5^rank).coerceAtLeast(100)
pub fn talent_proficiency_req(rank: i32) -> i64 {
    let r = rank.max(0).min(15);
    (PROFICIENCY_XP_BASE * PROFICIENCY_XP_STEP.powf(r as f64)).floor().max(100.0) as i64
}

/// Kotlin gathering curves use lvl^2.3 * base * 1.2^(lvl - 1).
/// Farming base = 100.0, mining base = 150.0.
pub fn farming_skill_xp(lvl: i32) -> i64 {
    let level = lvl.max(1).min(GATHERING_SKILL_MAX_LEVEL);
    let requirement = 100.0_f64
        * (level as f64).powf(2.3)
        * 1.2_f64.powf((level - 1) as f64);
    if requirement.is_finite() {
        requirement.floor() as i64
    } else {
        i64::MAX
    }
}

pub fn mining_skill_xp(lvl: i32) -> i64 {
    let level = lvl.max(1).min(GATHERING_SKILL_MAX_LEVEL);
    let requirement = 150.0_f64
        * (level as f64).powf(2.3)
        * 1.2_f64.powf((level - 1) as f64);
    if requirement.is_finite() {
        requirement.floor() as i64
    } else {
        i64::MAX
    }
}

pub fn smithing_skill_xp(lvl: i32) -> i64 {
    class_xp(lvl)
}

pub fn herblore_skill_xp(lvl: i32) -> i64 {
    class_xp(lvl)
}

pub fn training_xp(lvl: i32) -> i64 {
    class_xp(lvl)
}

pub fn essence_xp(lvl: i32) -> i64 {
    class_xp(lvl)
}

pub fn beasts_xp(lvl: i32) -> i64 {
    beast_xp(lvl)
}

pub fn necro_xp(lvl: i32) -> i64 {
    minion_xp(lvl)
}

/// Kotlin XpCurves.proficiencyYieldMultiplier: 2^(capped level - 1).
pub fn proficiency_yield_multiplier(lvl: i32) -> f64 {
    let capped = lvl.clamp(1, 100);
    2.0_f64.powf((capped - 1) as f64)
}

#[cfg(test)]
mod parity_tests {
    use super::*;

    #[test]
    fn xp_curves_match_kotlin_vectors() {
        assert_eq!(player_xp_req(1), 500);
        assert_eq!(player_xp_req(10), 32000);
        assert_eq!(class_xp(1), 100);
        assert_eq!(slayer_xp_req(1), 50);
        assert_eq!(proficiency(3), 87510);
        assert_eq!(beast_xp(5), (45.0_f64 * 5.0_f64.powf(2.1) + 150.0).floor() as i64);
        assert_eq!(minion_xp(10), 3700);
        assert_eq!(talent_proficiency_req(3), 337);
        // Kotlin classXp has no level-100 cap.
        assert_eq!(class_xp(150), (90.0_f64 * 150.0_f64.powf(2.3)).floor() as i64);
    }
}



