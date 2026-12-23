// core/talent_math.rs — Rust port of Kotlin TalentMath.

use crate::model::Talent;

pub fn rank_scale(rank: i32) -> f64 {
    1.0 + 0.1 * (rank.max(1) - 1) as f64
}

pub fn duration_seconds(talent: &Talent, rank: i32) -> f64 {
    talent.duration_seconds * rank_scale(rank)
}

pub fn cooldown_seconds(talent: &Talent, rank: i32) -> f64 {
    (talent.cooldown_seconds * (1.0 - 0.05 * (rank.max(1) - 1) as f64)).max(5.0)
}

/// TP needed to go from current_rank to the next rank: 1, 1, 2, 3, 5, 6, 8, 10, 12, 14.
pub fn upgrade_cost(current_rank: i32) -> i32 {
    let rank = current_rank.max(0);
    (1 + (rank as f64).powf(1.5) as i32 / 2).max(1)
}

pub fn total_upgrade_cost(from_rank: i32, to_rank: i32) -> i32 {
    (from_rank..to_rank).map(upgrade_cost).sum()
}

pub fn struggle_power_multiplier(rank: i32) -> f64 {
    if rank <= 0 { 0.0 } else { 2f64.powi(rank - 1) }
}

pub fn proficiency_requirement(rank: i32) -> i64 {
    crate::core::xp_curves::talent_proficiency_req(rank)
}

pub fn proficiency_remaining(rank: i32, current_xp: i64) -> i64 {
    (proficiency_requirement(rank) - current_xp).max(0)
}

pub fn mana_cost(talent_id: &str) -> f64 {
    match talent_id {
        "berserk" => 20.0,
        "nanite_heal" => 15.0,
        "support_overclock" => 30.0,
        "mana_rampage" => 25.0,
        "aegis_bastion" => 20.0,
        "arcane_enchant" => 25.0,
        "phoenix_protocol" => 35.0,
        "void_pulse" => 35.0,
        _ => 0.0,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn costs_and_scales_match_kotlin() {
        let costs: Vec<i32> = (0..10).map(upgrade_cost).collect();
        assert_eq!(costs, vec![1, 1, 2, 3, 5, 6, 8, 10, 12, 14]);
        assert_eq!(rank_scale(1), 1.0);
        assert!((rank_scale(4) - 1.3).abs() < 1e-9);
        assert_eq!(struggle_power_multiplier(0), 0.0);
        assert_eq!(struggle_power_multiplier(3), 4.0);
        let t = Talent { duration_seconds: 10.0, cooldown_seconds: 20.0, ..Default::default() };
        assert!((cooldown_seconds(&t, 1) - 20.0).abs() < 1e-9);
        assert!((duration_seconds(&t, 2) - 11.0).abs() < 1e-9);
        assert_eq!(mana_cost("berserk"), 20.0);
        assert_eq!(mana_cost("unknown"), 0.0);
    }
}
