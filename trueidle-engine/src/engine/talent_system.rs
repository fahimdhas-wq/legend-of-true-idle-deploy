// engine/talent_system.rs — Rust port of Kotlin TalentSystem + GameEngine talent actions.

use crate::core::{combat_math, derived_stats, talent_math};
use crate::engine::frame::Frame;
use crate::model::{GameState, LogEntry, Talent};

fn log(state: &mut GameState, log_type: &str, text: &str) {
    let id = state.meta.next_id;
    state.meta.next_id += 1;
    state.logs.push(LogEntry { id, text: text.into(), log_type: log_type.into(), timestamp_ms: 0 });
}

fn t(id: &str, name: &str, desc: &str, ty: &str, cd: f64, dur: f64) -> Talent {
    Talent {
        id: id.into(),
        name: name.into(),
        description: desc.into(),
        talent_type: ty.into(),
        rank: 1,
        max_rank: 10,
        cooldown_seconds: cd,
        duration_seconds: dur,
        ..Default::default()
    }
}

/// Default 6 active talents (TS Defaults) plus ContentCatalog extras: phoenix_protocol, void_pulse.
pub fn default_active_talents() -> Vec<Talent> {
    vec![
        t("berserk", "Berserk Overdrive", "+50% ATK Speed & +35% Damage for 10s (20 Mana)", "ACTIVE", 30.0, 10.0),
        t("nanite_heal", "Nanite Repair", "Instantly restores 40% Max HP & 25% Shield (15 Mana)", "ACTIVE", 25.0, 0.0),
        t("support_overclock", "Legion Overclock", "Minions and Beasts deal 300% DPS for 12s (30 Mana)", "ACTIVE", 40.0, 12.0),
        t("mana_rampage", "Mana Tempest", "Consumes 25 Mana to strike enemy with 250% Arcane Damage", "ACTIVE", 20.0, 0.0),
        t("aegis_bastion", "Aegis Bastion", "Deploys a defensive kinetic barrier (+60% Max Shield, 20 Mana)", "ACTIVE", 35.0, 0.0),
        t("arcane_enchant", "Enchantment Matrix", "+25% Critical Strike Chance & +50% Crit DMG for 12s (25 Mana)", "ACTIVE", 30.0, 12.0),
        t("phoenix_protocol", "Phoenix Protocol", "Restores 65% Max HP & 40% Shield instantly (35 Mana)", "ACTIVE", 60.0, 0.0),
        t("void_pulse", "Void Pulse", "Detonates a 300% attack pulse on the target (35 Mana)", "ACTIVE", 45.0, 0.0),
    ]
}

/// Default 4 struggle talents (TS Defaults) plus ContentCatalog extra: struggle_shield.
pub fn default_struggle_talents() -> Vec<Talent> {
    vec![
        t("struggle_hp", "Pain Adaptation (HP)", "+5 Max HP per 100 DMG taken per rank", "PASSIVE_STRUGGLE", 30.0, 10.0),
        t("struggle_def", "Kinetic Hardening (DEF)", "+1 DEF per 500 DMG taken per rank", "PASSIVE_STRUGGLE", 30.0, 10.0),
        t("struggle_mana", "Neural Siphon (MANA)", "+3 Max Mana per 150 DMG taken per rank", "PASSIVE_STRUGGLE", 30.0, 10.0),
        t("struggle_atk", "Vengeful Rebound (ATK)", "+2 Base ATK per 250 DMG taken per rank", "PASSIVE_STRUGGLE", 30.0, 10.0),
        t("struggle_shield", "Barrier Memory (SHIELD)", "+2 Max Shield per 200 DMG taken per rank", "PASSIVE_STRUGGLE", 30.0, 10.0),
    ]
}

/// Kotlin TalentSystem.apply: direct effects of a talent at a rank.
pub fn apply(state: &mut GameState, talent_id: &str, rank: i32) {
    let d = derived_stats::of(state);
    let scale = talent_math::rank_scale(rank.max(1));
    let strike = |monster: &mut crate::model::Monster, multiplier: f64| {
        let dps = combat_math::hero_dps(
            d.str_, d.weapon_dmg, d.ring_bonus, d.smite_bonus, d.struggle_atk_bonus,
            d.atk_speed, d.dmg_multiplier, d.crit_chance, d.crit_damage,
        );
        let burst = combat_math::hero_hit_damage(dps, d.atk_speed) * multiplier * combat_math::mitigation(monster.armor);
        let absorbed = monster.shield.min(burst);
        monster.shield -= absorbed;
        let rest = burst - absorbed;
        if rest > 0.0 {
            monster.hp = (monster.hp - rest).max(0.0);
        }
    };
    match talent_id {
        "nanite_heal" => {
            state.player.hp = (state.player.hp + d.max_hp * 0.40 * scale).min(d.max_hp);
            state.player.shield = (state.player.shield + d.max_shield * 0.25 * scale).min(d.max_shield);
        }
        "mana_rampage" => strike(&mut state.monster, 2.5 * scale),
        "aegis_bastion" => {
            state.player.shield = (state.player.shield + d.max_shield * 0.60 * scale).min(d.max_shield * 1.5);
        }
        "phoenix_protocol" => {
            state.player.hp = d.max_hp;
            state.player.shield = (state.player.shield + d.max_shield * 0.40 * scale).min(d.max_shield);
        }
        "void_pulse" => strike(&mut state.monster, 3.0 * scale),
        _ => {} // Timed buffs are applied by DerivedStats while active.
    }
}

/// Kotlin TalentSystem.tickTimers.
pub fn tick_timers(talents: &mut [Talent], dt: f64) {
    for talent in talents.iter_mut() {
        if talent.cooldown_remaining <= 0.0 && talent.duration_remaining <= 0.0 && !talent.is_active {
            continue;
        }
        let duration = (talent.duration_remaining - dt).max(0.0);
        talent.cooldown_remaining = (talent.cooldown_remaining - dt).max(0.0);
        talent.duration_remaining = duration;
        talent.is_active = duration > 0.0;
    }
}

/// Kotlin GameEngine.activateTalent.
pub fn activate(state: &mut GameState, respawn_left: f64, talent_id: &str) -> bool {
    let talent = match state.talent.active_talents.iter().find(|t| t.id == talent_id).cloned() {
        Some(t) => t,
        None => return false,
    };
    if talent.cooldown_remaining > 0.0 || state.player.recover_left > 0.0 || respawn_left > 0.0 {
        return false;
    }
    let cost = talent_math::mana_cost(talent_id);
    if state.player.mana < cost {
        return false;
    }
    state.player.mana -= cost;
    let rank = talent.rank.max(1);
    apply(state, talent_id, rank);
    let duration = talent_math::duration_seconds(&talent, rank);
    let cooldown = talent_math::cooldown_seconds(&talent, rank);
    if let Some(slot) = state.talent.active_talents.iter_mut().find(|t| t.id == talent_id) {
        slot.is_active = talent.duration_seconds > 0.0;
        slot.duration_remaining = duration;
        slot.cooldown_remaining = cooldown;
    }
    log(state, "milestone", &format!("TALENT DEPLOYED: {} (Rank {}).", talent.name, rank));
    true
}

/// Kotlin GameEngine.upgradeTalent: rank-climbing TP cost, active then struggle trees.
pub fn upgrade(state: &mut GameState, talent_id: &str) -> bool {
    let tp = state.talent.talent_points;
    if let Some(active) = state.talent.active_talents.iter_mut().find(|t| t.id == talent_id) {
        if active.rank >= active.max_rank {
            return false;
        }
        let cost = talent_math::upgrade_cost(active.rank);
        if tp < cost {
            return false;
        }
        state.talent.talent_points = (tp - cost).max(0);
        active.rank += 1;
        return true;
    }
    let mut cost = 0;
    let mut can = false;
    if let Some(struggle) = state.talent.struggle_talents.iter().find(|t| t.id == talent_id) {
        if struggle.rank < struggle.max_rank {
            cost = talent_math::upgrade_cost(struggle.rank);
            can = tp >= cost;
        }
    }
    if !can {
        return false;
    }
    state.talent.talent_points = (tp - cost).max(0);
    if let Some(struggle) = state.talent.struggle_talents.iter_mut().find(|t| t.id == talent_id) {
        struggle.rank += 1;
    }
    true
}

/// Kotlin GameEngine.autoTriggerTalents on a GameState.
pub fn auto_trigger(state: &mut GameState) {
    if state.player.recover_left > 0.0 {
        return;
    }
    let count = state.talent.active_talents.len();
    for i in 0..count {
        let (id, rank, cd) = {
            let t = &state.talent.active_talents[i];
            (t.id.clone(), t.rank, t.cooldown_remaining)
        };
        if rank <= 0 || cd > 0.0 {
            continue;
        }
        let cost = talent_math::mana_cost(&id);
        if state.player.mana < cost {
            continue;
        }
        state.player.mana -= cost;
        let rank = rank.max(1);
        apply(state, &id, rank);
        let t = &mut state.talent.active_talents[i];
        let duration = talent_math::duration_seconds(t, rank);
        let cooldown = talent_math::cooldown_seconds(t, rank);
        t.is_active = t.duration_seconds > 0.0;
        t.duration_remaining = duration;
        t.cooldown_remaining = cooldown;
    }
}

/// Auto-trigger on an in-flight combat frame (same rules, copied back to the frame).
pub fn auto_trigger_frame(frame: &mut Frame, respawn_left: f64) {
    if frame.player.recover_left > 0.0 || respawn_left > 0.0 {
        return;
    }
    let mut view = frame.view();
    let before = view.logs.len();
    auto_trigger(&mut view);
    let new_logs = view.logs.split_off(before);
    frame.player = view.player;
    frame.monster = view.monster;
    frame.talent = view.talent;
    frame.logs.extend(new_logs);
    frame.invalidate_derived();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_match_ts_catalog() {
        assert_eq!(default_active_talents().len(), 8);
        assert_eq!(default_struggle_talents().len(), 5);
        assert!(default_active_talents().iter().any(|t| t.id == "phoenix_protocol"));
    }

    #[test]
    fn nanite_heal_spends_mana_and_heals() {
        let mut state = GameState::default();
        state.talent.active_talents = default_active_talents();
        state.player.hp = 10.0;
        state.player.mana = 100.0;
        let d = derived_stats::of(&state);
        assert!(activate(&mut state, 0.0, "nanite_heal"));
        assert!((state.player.mana - 85.0).abs() < 1e-9);
        assert!((state.player.hp - (10.0 + d.max_hp * 0.40).min(d.max_hp)).abs() < 1e-6);
        let t = state.talent.active_talents.iter().find(|t| t.id == "nanite_heal").unwrap();
        assert!(t.cooldown_remaining > 0.0);
        assert!(!activate(&mut state, 0.0, "nanite_heal"));
    }

    #[test]
    fn upgrade_cost_climbs_and_rejects_poor() {
        let mut state = GameState::default();
        state.talent.active_talents = default_active_talents();
        state.talent.talent_points = 1;
        assert!(upgrade(&mut state, "berserk"));
        assert_eq!(state.talent.talent_points, 0);
        assert!(!upgrade(&mut state, "berserk"));
        state.talent.talent_points = 10;
        assert!(upgrade(&mut state, "berserk")); // rank 2 -> 3 costs 2 TP
        assert_eq!(state.talent.talent_points, 8);
        assert_eq!(state.talent.active_talents[0].rank, 3);
        assert!(upgrade(&mut state, "struggle_hp")); // struggle rank 1 -> 2 costs 1 TP
        assert_eq!(state.talent.talent_points, 7);
    }

    #[test]
    fn void_pulse_strikes_monster() {
        let mut state = GameState::default();
        state.talent.active_talents = default_active_talents();
        state.player.mana = 100.0;
        let hp = state.monster.hp;
        assert!(activate(&mut state, 0.0, "void_pulse"));
        assert!(state.monster.hp < hp || state.monster.shield < 0.0 || state.monster.hp < hp);
    }

    #[test]
    fn timers_decay_and_clear_active_flag() {
        let mut talents = default_active_talents();
        talents[0].is_active = true;
        talents[0].duration_remaining = 1.0;
        talents[0].cooldown_remaining = 2.0;
        tick_timers(&mut talents, 1.5);
        assert_eq!(talents[0].duration_remaining, 0.0);
        assert!(!talents[0].is_active);
        assert!((talents[0].cooldown_remaining - 0.5).abs() < 1e-9);
    }
}
