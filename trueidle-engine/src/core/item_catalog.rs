// core/item_catalog.rs — Rust port of Kotlin ItemCatalog potion definitions (20 brews).

use crate::core::forging_catalog;

#[derive(Clone, Copy, Debug)]
pub struct PotionDef {
    pub name: &'static str,
    pub herb: &'static str,
    pub herb_cost: i32,
    pub effect_desc: &'static str,
    pub direct_missing_hp_pct: f64,
    pub direct_missing_mana_pct: f64,
    pub direct_max_hp_pct: f64,
    pub cleanse_negatives: bool,
    pub regen_hp_pct_per_sec: f64,
    pub regen_mana_pct_per_sec: f64,
    pub regen_duration_sec: f64,
    pub shield_pct_max_hp: f64,
    pub shield_duration_sec: f64,
    pub damage_reduction_pct: f64,
    pub damage_reduction_duration_sec: f64,
    pub lifesteal_pct: f64,
    pub lifesteal_duration_sec: f64,
    pub heal_boost_pct: f64,
    pub heal_boost_duration_sec: f64,
    pub grants_permanent_max_hp_while_carried: bool,
}

impl PotionDef {
    const fn base(name: &'static str, herb: &'static str, herb_cost: i32, effect_desc: &'static str) -> Self {
        Self {
            name, herb, herb_cost, effect_desc,
            direct_missing_hp_pct: 0.0, direct_missing_mana_pct: 0.0, direct_max_hp_pct: 0.0,
            cleanse_negatives: false,
            regen_hp_pct_per_sec: 0.0, regen_mana_pct_per_sec: 0.0, regen_duration_sec: 0.0,
            shield_pct_max_hp: 0.0, shield_duration_sec: 0.0,
            damage_reduction_pct: 0.0, damage_reduction_duration_sec: 0.0,
            lifesteal_pct: 0.0, lifesteal_duration_sec: 0.0,
            heal_boost_pct: 0.0, heal_boost_duration_sec: 0.0,
            grants_permanent_max_hp_while_carried: false,
        }
    }

    pub fn restores_hp(&self) -> bool {
        self.direct_missing_hp_pct > 0.0 || self.direct_max_hp_pct > 0.0 || self.regen_hp_pct_per_sec > 0.0
    }

    pub fn restores_mana(&self) -> bool {
        self.direct_missing_mana_pct > 0.0 || self.regen_mana_pct_per_sec > 0.0
    }
}

pub const POTIONS: &[PotionDef] = &[
    PotionDef { direct_missing_hp_pct: 0.05, ..PotionDef::base("Minor Health Flask", "Healing Herb", 4, "Restores 5% of current missing HP.") },
    PotionDef { direct_missing_hp_pct: 0.10, ..PotionDef::base("Lesser Health Draught", "Lesser Healing Herb", 4, "Restores 10% of current missing HP.") },
    PotionDef { direct_missing_mana_pct: 0.25, ..PotionDef::base("Mana Infusion Tonic", "Mana Herb", 4, "Restores 25% of current missing mana.") },
    PotionDef { cleanse_negatives: true, direct_max_hp_pct: 0.05, ..PotionDef::base("Cleansing Antidote", "Antidote Herb", 5, "Cleanses negative status and restores 5% Max HP.") },
    PotionDef { direct_missing_hp_pct: 0.15, regen_hp_pct_per_sec: 0.025, regen_duration_sec: 15.0, ..PotionDef::base("Vitality Elixir", "Vitality Herb", 5, "Restores 15% missing HP, +2.5% max HP/s regen for 15s.") },
    PotionDef { direct_missing_hp_pct: 0.20, regen_mana_pct_per_sec: 0.04, regen_duration_sec: 12.0, ..PotionDef::base("Spirit Grass Philter", "Spirit Grass", 5, "Restores 20% missing HP, +4% max mana/s regen for 12s.") },
    PotionDef { direct_missing_hp_pct: 0.25, shield_pct_max_hp: 0.12, shield_duration_sec: 15.0, ..PotionDef::base("Moonshade Concoction", "Moonshade Herb", 6, "Restores 25% missing HP, +12% max HP shield for 15s.") },
    PotionDef { direct_missing_hp_pct: 0.30, regen_mana_pct_per_sec: 0.015, regen_duration_sec: 12.0, ..PotionDef::base("Sunroot Extract", "Sunroot Herb", 6, "Restores 30% missing HP, +1.5% max mana/s regen for 12s.") },
    PotionDef { direct_missing_hp_pct: 0.35, damage_reduction_pct: 0.06, damage_reduction_duration_sec: 14.0, ..PotionDef::base("Silverleaf Cordial", "Silverleaf Herb", 6, "Restores 35% missing HP, reduces incoming damage by 6% for 14s.") },
    PotionDef { direct_missing_hp_pct: 0.40, regen_mana_pct_per_sec: 0.05, regen_duration_sec: 12.0, ..PotionDef::base("Windwhisper Brew", "Windwhisper Grass", 7, "Restores 40% missing HP, +5% max mana/s regen for 12s.") },
    PotionDef { direct_missing_hp_pct: 0.45, lifesteal_pct: 0.08, lifesteal_duration_sec: 10.0, ..PotionDef::base("Bloodroot Restorative", "Bloodroot", 7, "Restores 45% missing HP, 8% damage dealt back as HP for 10s.") },
    PotionDef { direct_missing_hp_pct: 0.50, damage_reduction_pct: 0.08, damage_reduction_duration_sec: 14.0, ..PotionDef::base("Frostbloom Draught", "Frostbloom", 7, "Restores 50% missing HP, reduces incoming damage by 8% for 14s.") },
    PotionDef { direct_missing_hp_pct: 0.55, heal_boost_pct: 0.10, heal_boost_duration_sec: 12.0, ..PotionDef::base("Emberleaf Tincture", "Emberleaf", 8, "Restores 55% missing HP, increases healing received by 10% for 12s.") },
    PotionDef { direct_missing_hp_pct: 0.20, direct_missing_mana_pct: 0.20, regen_mana_pct_per_sec: 0.03, regen_duration_sec: 10.0, ..PotionDef::base("Dreamer's Balm", "Dreamer's Sage", 8, "Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.") },
    PotionDef { direct_missing_hp_pct: 0.70, regen_hp_pct_per_sec: 0.06, regen_duration_sec: 18.0, ..PotionDef::base("Golden Ginseng Panacea", "Golden Ginseng", 8, "Restores 70% missing HP, +6% max HP/s regen for 18s.") },
    PotionDef { direct_missing_hp_pct: 0.75, regen_mana_pct_per_sec: 0.07, regen_duration_sec: 16.0, ..PotionDef::base("Moonlight Blossom Philter", "Moonlight Blossom", 9, "Restores 75% missing HP, +7% max mana/s regen for 16s.") },
    PotionDef { direct_missing_hp_pct: 0.85, shield_pct_max_hp: 0.18, shield_duration_sec: 20.0, ..PotionDef::base("Sacred Lotus Ambrosia", "Sacred Lotus", 9, "Restores 85% missing HP, +18% max HP shield for 20s.") },
    PotionDef { direct_missing_hp_pct: 0.90, regen_mana_pct_per_sec: 0.08, damage_reduction_pct: 0.10, damage_reduction_duration_sec: 14.0, regen_duration_sec: 18.0, ..PotionDef::base("Mandrake Elixir", "Mandrake Root", 9, "Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.") },
    PotionDef { direct_missing_hp_pct: 0.95, direct_missing_mana_pct: 0.25, regen_hp_pct_per_sec: 0.09, regen_duration_sec: 20.0, ..PotionDef::base("Spiritbloom Nectar", "Spiritbloom", 10, "Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.") },
    PotionDef { direct_missing_hp_pct: 1.00, direct_missing_mana_pct: 0.40, regen_mana_pct_per_sec: 0.10, regen_duration_sec: 20.0, grants_permanent_max_hp_while_carried: true, ..PotionDef::base("Worldtree Dew", "Worldtree Leaf", 10, "Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried in inventory.") },
];

pub fn potion(name: &str) -> Option<&'static PotionDef> {
    POTIONS.iter().find(|p| p.name.eq_ignore_ascii_case(name))
}

pub fn potion_heal(name: &str) -> f64 {
    potion(name).map(|p| p.direct_missing_hp_pct).unwrap_or(0.25)
}

pub fn potion_name(name: &str) -> String {
    potion(name).map(|p| p.name.to_string()).unwrap_or_default()
}

pub fn default_potion(name: &str) -> &'static PotionDef {
    POTIONS.first().unwrap_or(&POTIONS[0])
}

pub fn is_herb(name: &str) -> bool {
    POTIONS.iter().any(|p| p.herb.eq_ignore_ascii_case(name))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catalog_matches_kotlin_potions() {
        assert_eq!(POTIONS.len(), 20);
        assert_eq!(POTIONS.iter().filter(|p| p.restores_hp()).count(), 19);
        assert_eq!(POTIONS.iter().filter(|p| p.restores_mana()).count(), 9);
        assert_eq!(potion("minor health flask").unwrap().direct_missing_hp_pct, 0.05);
        assert_eq!(potion("Worldtree Dew").unwrap().herb_cost, 10);
        assert!(potion("nope").is_none());
    }
}
