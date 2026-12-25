// combat_math.rs — combat damage math (Rust port of Kotlin CombatMath)

pub const ARMOR_K: f64 = 100.0;

pub fn mitigation(armor: f64) -> f64 {
    ARMOR_K / (ARMOR_K + armor.max(0.0))
}

pub fn crit_multiplier(crit_chance: f64, crit_damage: f64) -> f64 {
    1.0 + crit_chance.max(0.0).min(1.0) * (crit_damage - 1.0).max(0.0)
}

pub fn hero_dps(
    str_: f64,
    weapon_dmg: f64,
    ring_bonus: f64,
    smite_bonus: f64,
    struggle_atk: f64,
    atk_speed: f64,
    dmg_multiplier: f64,
    crit_chance: f64,
    crit_damage: f64,
) -> f64 {
    let base = (str_ * 1.2 + weapon_dmg + ring_bonus + smite_bonus + struggle_atk)
        * atk_speed
        * dmg_multiplier;
    base * crit_multiplier(crit_chance, crit_damage)
}

pub fn hero_hit_damage(dps: f64, atk_speed: f64) -> f64 {
    dps / atk_speed.max(1e-6)
}

pub fn beast_dps(beast: &crate::model::Beast) -> f64 {
    beast.dps * beast.rank as f64 * (1.0 + (beast.stars - 1) as f64 * 0.25)
}

pub fn ferocity_multiplier(beasts: &crate::model::BeastTamingState) -> f64 {
    let rank = beasts
        .upgrades
        .iter()
        .find(|u| u.id == "beast_ferocity")
        .map(|u| u.rank)
        .unwrap_or(0);
    1.0 + 0.15 * rank as f64
}

pub fn beast_dps_total(beasts: &crate::model::BeastTamingState) -> f64 {
    beasts.beasts.iter().map(beast_dps).sum::<f64>() * ferocity_multiplier(beasts)
}

pub fn minion_dps(minion: &crate::model::Minion) -> f64 {
    minion.dps * minion.count as f64 * (1.0 + (minion.lvl - 1) as f64 * 0.2)
}

pub fn grave_momentum(necro: &crate::model::NecromancyState) -> f64 {
    let rank = necro
        .upgrades
        .iter()
        .find(|u| u.id == "necro_dps")
        .map(|u| u.rank)
        .unwrap_or(0);
    1.0 + 0.10 * rank as f64
}

pub fn army_dps(necro: &crate::model::NecromancyState) -> f64 {
    necro.army.iter().map(minion_dps).sum::<f64>() * grave_momentum(necro)
}

pub fn support_multiplier(state: &crate::model::GameState) -> f64 {
    if state
        .talent
        .active_talents
        .iter()
        .any(|t| t.id == "support_overclock" && t.is_active)
    {
        3.0
    } else {
        1.0
    }
}

pub fn dps_total(state: &crate::model::GameState, d: &crate::core::derived_stats::Derived) -> f64 {
    let minion_multiplier = support_multiplier(state);
    hero_dps(
        d.str_,
        d.weapon_dmg,
        d.ring_bonus,
        d.smite_bonus,
        d.struggle_atk_bonus,
        d.atk_speed,
        d.dmg_multiplier,
        d.crit_chance,
        d.crit_damage,
    ) + (beast_dps_total(&state.beasts) + army_dps(&state.necro)) * minion_multiplier
}

pub fn player_power(d: &crate::core::derived_stats::Derived, total_dps: f64) -> f64 {
    total_dps.max(0.0) * (d.max_hp + d.max_shield).max(1.0)
}

pub fn aegis_reduction(essence: &crate::model::EssenceState) -> f64 {
    if !essence.aegis_active {
        return 0.0;
    }
    let rank = essence
        .upgrades
        .iter()
        .find(|u| u.id == "essence_shield")
        .map(|u| u.rank)
        .unwrap_or(0);
    (0.2 * (1.0 + 0.20 * rank as f64)).min(0.80)
}

pub fn minion_soak_reduction(soak: f64, rank: i32) -> f64 {
    if soak > 0.0 {
        ((soak / (soak + 100.0)) * (1.0 + 0.2 * rank as f64)).max(0.5)
    } else {
        0.0
    }
}

pub fn incoming_per_sec(monster: &crate::model::Monster, armor_def: f64, damage_reduction: f64, aegis_reduction: f64) -> f64 {
    let raw = monster.damage
        * (1.0 - aegis_reduction.max(0.0).min(0.9))
        * (1.0 - damage_reduction.max(0.0).min(0.9));
    (raw - armor_def * 0.3).max(1.0)
}

pub struct DerivedStatsView {
    pub str_: f64,
    pub weapon_dmg: f64,
    pub ring_bonus: f64,
    pub smite_bonus: f64,
    pub struggle_atk_bonus: f64,
    pub atk_speed: f64,
    pub dmg_multiplier: f64,
    pub crit_chance: f64,
    pub crit_damage: f64,
    pub max_hp: f64,
    pub max_shield: f64,
    pub armor_def: f64,
    pub damage_reduction: f64,
}
