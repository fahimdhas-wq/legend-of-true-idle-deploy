// offline_engine.rs — offline simulation (Rust port of Kotlin OfflineEngine)

use crate::core::balance;
use crate::core::combat_math;
use crate::core::stage_hierarchy;
use crate::engine::frame::Frame;
use crate::model::{GameState, LootItem, OfflineLoot, PlayerState};
use crate::core::derived_stats::Derived;
use crate::core::loot_tables;
use crate::core::stage_hierarchy::Tier;
use rand::Rng;
use std::collections::HashMap;

pub const SAFETY: f64 = 1.25;
pub const MAX_OFFLINE_STAGES: i64 = 20_000;

pub struct OfflineEngine;

impl OfflineEngine {
    pub fn new() -> Self {
        OfflineEngine
    }

    pub fn compute(&self, frame: &Frame, away_ms: i64) -> OfflineLoot {
        let state = &frame.view();
        let derived = frame.derived();
        let d: &Derived = &derived;

        let safe_away_ms = away_ms.max(0);
        let effective_away_ms = safe_away_ms.min(balance::OFFLINE_CAP_MS);
        let cap_applied = safe_away_ms >= balance::OFFLINE_CAP_MS;
        let away_seconds = effective_away_ms as f64 / 1000.0;

        let efficiency = balance::OFFLINE_EFFICIENCY;
        let mut remaining = away_seconds * efficiency;

        let dps = combat_math::dps_total(state, d);
        let start_stage = state.player.stage_index.max(1);
        let start_floor = stage_hierarchy::floor_of(start_stage);
        let mut stage = start_stage;

        let preserve_rank = state
            .essence
            .upgrades
            .iter()
            .find(|u| u.id == "faith_preserve")
            .map(|u| u.rank)
            .unwrap_or(0);
        let drain_mult = balance::faith_drain_multiplier(preserve_rank);
        let drain_per_sec = balance::FAITH_DRAIN_BASE_PER_SEC * drain_mult;

        let aegis_seconds = if state.essence.aegis_active && drain_per_sec > 0.0 {
            let faith_covered = (state.essence.faith as f64 / drain_per_sec).min(away_seconds);
            faith_covered.min(away_seconds)
        } else {
            0.0
        };
        let aegis_fraction = if away_seconds > 0.0 {
            (aegis_seconds / away_seconds).max(0.0).min(1.0)
        } else {
            0.0
        };

        // Retreat walk: fall back until the fight is survivable.
        let retreat_steps = [
            stage_hierarchy::ENCOUNTERS_PER_FLOOR,
            stage_hierarchy::ENCOUNTERS_PER_SECTOR,
            stage_hierarchy::ENCOUNTERS_PER_ZONE,
            1,
        ];
        for &step in &retreat_steps {
            let step = step as i32;
            while stage > step
                && !floor_stats(stage, dps, d, state, aegis_fraction).survivable
            {
                stage -= step;
            }
        }
        while stage > 1 && !floor_stats(stage, dps, d, state, aegis_fraction).survivable {
            stage -= 1;
        }
        let stage_after_retreat = stage;

        let mut kills: i64 = 0;
        let mut gold: i64 = 0;
        let mut xp: i64 = 0;
        let mut faith: i64 = 0;
        let mut boss_kills: i64 = 0;
        let mut slayer_kills: i64 = 0;
        let mut stages_gained: i64 = 0;
        let mut per_floor_kills: HashMap<i32, i64> = HashMap::new();

        let slayer_target = if state.slayer.current_task.is_completed {
            None
        } else {
            Some(state.slayer.current_task.target_name.clone())
        };

        // Offline clears ordinary encounters and advances through them, but never enters a
        // guardian encounter.
        if remaining > 0.0 {
            let mut guard: i64 = 0;
            while remaining > 0.0 && guard < MAX_OFFLINE_STAGES {
                guard += 1;
                let st = floor_stats(stage, dps, d, state, aegis_fraction);
                if !st.survivable {
                    break;
                }
                let cost = st.per_kill_s.max(0.05);
                if remaining < cost {
                    break;
                }
                let next = stage + 1;
                let blocked = next > balance::MAX_STAGE
                    || stage_hierarchy::tier_of(next) != stage_hierarchy::Tier::Encounter;
                let kills_here = if blocked {
                    (remaining / cost).floor() as i64
                } else {
                    1
                };
                if kills_here > 0 {
                    award(
                        stage,
                        kills_here,
                        &mut kills,
                        &mut gold,
                        &mut xp,
                        &mut faith,
                        &mut boss_kills,
                        &mut slayer_kills,
                        &slayer_target,
                        d,
                        &dps,
                        &mut per_floor_kills,
                    );
                    remaining -= kills_here as f64 * cost;
                }
                if blocked {
                    break;
                }
                stage = next;
                stages_gained += 1;
            }
        }

        let floor = stage_hierarchy::floor_of(stage);
        let floor_after_retreat = stage_hierarchy::floor_of(stage_after_retreat);
        let floors_lost = (start_floor - floor_after_retreat).max(0);

        let player_levels_gained = compute_player_levels_gained(&state.player, xp);
        let boss_talent_points = boss_kills as i32 * 2;

        // Kotlin OfflineEngine: binomial taming, Soul Siphon bones, loot buckets.
        let kill_count = kills.min(i32::MAX as i64) as i32;
        let mut rng = rand::thread_rng();
        let tamed = binomial(&mut rng, kill_count, d.tame_chance)
            .min((balance::BEAST_CAP - state.beasts.beasts.len() as i32).max(0));
        let bone_mult = 1.0 + 0.25 * state
            .necro
            .upgrades
            .iter()
            .find(|u| u.id == "necro_harvest")
            .map(|u| u.rank)
            .unwrap_or(0) as f64;
        let bones = (kills as f64 * 2.0 * bone_mult) as i64;

        let groups = crate::core::equipment::GROUPS;
        let mut equip_counts: HashMap<(String, i32), i64> = HashMap::new();
        let mut ore_counts: HashMap<String, i64> = HashMap::new();
        let mut herb_counts: HashMap<String, i64> = HashMap::new();
        let mut floor_dist: Vec<(i32, i64)> = if !per_floor_kills.is_empty() {
            per_floor_kills.iter().map(|(f, k)| (*f, *k)).collect()
        } else if kill_count > 0 {
            vec![(floor, kills)]
        } else {
            vec![]
        };
        // Kotlin LinkedHashMap keeps insertion (ascending floor) order.
        floor_dist.sort_by_key(|(f, _)| *f);
        // Kotlin OfflineEngine.addBuckets: cap random samples and spread the count over them.
        fn add_buckets(total: i64, max_samples: i64, mut pick: impl FnMut(i64)) {
            if total <= 0 { return; }
            if total <= max_samples {
                for _ in 0..total { pick(1); }
            } else {
                let base = total / max_samples;
                let mut extra = total % max_samples;
                for _ in 0..max_samples {
                    let qty = base + if extra > 0 { extra -= 1; 1 } else { 0 };
                    if qty > 0 { pick(qty); }
                }
            }
        }
        for (fl, floor_kills) in &floor_dist {
            let rolls = binomial(&mut rng, (*floor_kills).min(i32::MAX as i64) as i32, d.loot_chance);
            if rolls <= 0 { continue; }
            let eq = binomial(&mut rng, rolls, loot_tables::EQUIPMENT_DROP_SHARE);
            let mats = rolls - eq;
            add_buckets(eq as i64, 24, |qty| {
                let group = groups[rng.gen_range(0..groups.len())];
                let tier = loot_tables::roll_equipment_tier(*fl, Tier::Encounter, &mut rng);
                *equip_counts.entry((group.to_string(), tier)).or_insert(0) += qty;
            });
            if mats > 0 {
                let ore_total = binomial(&mut rng, mats, 0.5);
                add_buckets(ore_total as i64, 12, |qty| {
                    let name = loot_tables::ore_for_floor(*fl, Some(&mut rng));
                    *ore_counts.entry(name).or_insert(0) += qty;
                });
                add_buckets((mats - ore_total) as i64, 12, |qty| {
                    let name = loot_tables::herb_for_floor(*fl, Some(&mut rng));
                    *herb_counts.entry(name).or_insert(0) += qty;
                });
            }
        }
        if boss_kills > 0 {
            add_buckets(boss_kills, 12, |qty| {
                let group = groups[rng.gen_range(0..groups.len())];
                let tier = loot_tables::roll_equipment_tier(floor, Tier::ZoneBoss, &mut rng);
                *equip_counts.entry((group.to_string(), tier)).or_insert(0) += qty;
            });
            let boss_ore = loot_tables::ore_for_floor(floor, Some(&mut rng));
            *ore_counts.entry(boss_ore).or_insert(0) += boss_kills;
            let boss_herb = loot_tables::herb_for_floor(floor, Some(&mut rng));
            *herb_counts.entry(boss_herb).or_insert(0) += boss_kills;
        }
        let mut equip_vec: Vec<((String, i32), i64)> = equip_counts.into_iter().collect();
        equip_vec.sort_by(|a, b| {
            b.0.1.cmp(&a.0.1).then_with(|| {
                let ia = groups.iter().position(|g| *g == a.0.0).unwrap_or(99);
                let ib = groups.iter().position(|g| *g == b.0.0).unwrap_or(99);
                ia.cmp(&ib)
            })
        });
        let equip_items: Vec<LootItem> = equip_vec
            .iter()
            .map(|((slot, tier), count)| LootItem {
                name: loot_tables::create_equipment_item("preview".into(), slot, *tier, 1.0).name,
                count: (*count).min(i32::MAX as i64) as i32,
                category: "Equipment".into(),
                tier: *tier,
                slot: slot.clone(),
            })
            .collect();
        let mut ore_vec: Vec<(String, i64)> = ore_counts.into_iter().collect();
        ore_vec.sort_by(|a, b| loot_tables::ore_index(&b.0).cmp(&loot_tables::ore_index(&a.0)));
        let ore_items: Vec<LootItem> = ore_vec.iter().map(|(n, c)| LootItem {
            name: n.clone(), count: (*c).min(i32::MAX as i64) as i32, category: "Resource".into(), ..Default::default()
        }).collect();
        let mut herb_vec: Vec<(String, i64)> = herb_counts.into_iter().collect();
        herb_vec.sort_by(|a, b| loot_tables::herb_index(&b.0).cmp(&loot_tables::herb_index(&a.0)));
        let herb_items: Vec<LootItem> = herb_vec.iter().map(|(n, c)| LootItem {
            name: n.clone(), count: (*c).min(i32::MAX as i64) as i32, category: "Resource".into(), ..Default::default()
        }).collect();
        let total_equip_count: i64 = equip_items.iter().map(|i| i.count as i64).sum();
        let top_equip_tier = equip_items.first().map(|i| i.tier).unwrap_or(0);
        let total_ores: i64 = ore_items.iter().map(|i| i.count as i64).sum();
        let total_herbs: i64 = herb_items.iter().map(|i| i.count as i64).sum();
        let top_ore_name = ore_items.first().map(|i| i.name.clone());
        let top_herb_name = herb_items.first().map(|i| i.name.clone());
        let mut all_items = equip_items.clone();
        if boss_kills > 0 {
            all_items.push(LootItem {
                name: "Boss Trophy".into(),
                count: boss_kills.min(i32::MAX as i64) as i32,
                category: "Trophy".into(),
                ..Default::default()
            });
        }
        all_items.extend(ore_items.clone());
        all_items.extend(herb_items.clone());
        let farming_summary = if total_herbs <= 0 {
            "No herbs gathered".to_string()
        } else if herb_items.len() == 1 && top_herb_name.is_some() {
            format!("{} {} gathered", total_herbs, top_herb_name.clone().unwrap())
        } else if let Some(ref top) = top_herb_name {
            format!("{} herbs gathered (top: {})", total_herbs, top)
        } else {
            format!("{} herbs gathered", total_herbs)
        };
        let mining_summary = if total_ores <= 0 {
            "No ore mined".to_string()
        } else if ore_items.len() == 1 && top_ore_name.is_some() {
            format!("{} {} mined", total_ores, top_ore_name.clone().unwrap())
        } else if let Some(ref top) = top_ore_name {
            format!("{} ore mined (top: {})", total_ores, top)
        } else {
            format!("{} ore mined", total_ores)
        };
        let drops_summary: Vec<String> = all_items.iter().take(6).map(|item| {
            if item.category == "Equipment" {
                let tier_id = crate::core::tier_config::for_ordinal(item.tier).id;
                format!("{}x [{}] {}", item.count, tier_id, item.name)
            } else {
                format!("{} {}", item.count, item.name)
            }
        }).collect();

        let effective_hours = (effective_away_ms as f64 / 3_600_000.0).max(0.01);
        let k_per_hour = (kills as f64 / effective_hours) as i64;
        let g_per_hour = (gold as f64 / effective_hours) as i64;
        let x_per_hour = (xp as f64 / effective_hours) as i64;

        let mut timeline = Vec::new();
        timeline.push(format!(
            "AWAY {} AT {}% EFFICIENCY",
            duration(effective_away_ms as f64 / 1000.0),
            (efficiency * 100.0) as i32
        ));
        if floors_lost > 0 {
            timeline.push(format!(
                "THREAT EXCEEDED DEFENSES AT FLOOR {}: FELL BACK TO FLOOR {}",
                start_floor, floor_after_retreat
            ));
        }
        let mut dist_sorted: Vec<(i32, i64)> = per_floor_kills.iter().map(|(f, k)| (*f, *k)).collect();
        dist_sorted.sort_by_key(|(f, _)| *f);
        let dist_len = dist_sorted.len();
        for (f, k) in dist_sorted.into_iter().skip(dist_len.saturating_sub(5)) {
            timeline.push(format!("FLOOR {} · {} hostiles neutralized", f, k));
        }
        if dist_len > 5 {
            timeline.push(format!("... and {} earlier floor engagement(s)", dist_len - 5));
        }
        if stages_gained > 0 {
            timeline.push(format!(
                "CLEARED {} ENCOUNTERS UNTIL THE NEXT GUARDIAN",
                stages_gained
            ));
        }
        if floor > start_floor {
            timeline.push(format!(
                "ADVANCED {} FLOOR(S): {} -> {}",
                floor - start_floor, start_floor, floor
            ));
        } else if floor < start_floor {
            timeline.push(format!(
                "FINAL POSITION: FLOOR {} (STARTED AT {})",
                floor, start_floor
            ));
        } else {
            timeline.push(format!(
                "HELD FLOOR {} with no fatal breaches",
                floor
            ));
        }
        if boss_kills > 0 {
            timeline.push(format!(
                "BOSS KILLS: {} (+{} TP, +{} TROPHY)",
                boss_kills, boss_talent_points, boss_kills
            ));
        }
            if slayer_kills > 0 {
            if let Some(ref target) = slayer_target {
                timeline.push(format!(
                    "SLAYER DIRECTIVE: +{} kills on {}",
                    slayer_kills,
                    target.to_uppercase()
                ));
            }
        }

        if total_equip_count > 0 {
            let top_id = crate::core::tier_config::for_ordinal(top_equip_tier).id;
            timeline.push(format!("RECOVERED {} EQUIPMENT PIECE(S) (TOP [{}])", total_equip_count, top_id));
        }
        timeline.push(format!(
            "SECURED +{} CREDITS, +{} XP, +{} BONE ESSENCE, +{} FAITH",
            gold, xp, bones, faith
        ));
        if cap_applied {
            timeline.push(format!(
                "{}-HOUR CAP ENGAGED",
                balance::OFFLINE_CAP_MS / 3_600_000
            ));
        }

        OfflineLoot {
            time_away_seconds: effective_away_ms as i64 / 1000,
            raw_away_seconds: safe_away_ms / 1000,
            effective_seconds: (away_seconds * efficiency) as i64,
            kills,
            gold_earned: gold,
            xp_earned: xp,
            bones_earned: bones,
            faith_earned: faith,
            player_levels_gained,
            talent_points_gained: boss_talent_points,
            floors_gained: (floor - start_floor).max(0) as i32,
            start_floor: start_floor as i32,
            final_floor: floor as i32,
            start_stage: start_stage as i32,
            final_stage: stage as i32,
            stages_gained: stages_gained as i32,
            stages_lost: (start_stage - stage_after_retreat).max(0) as i32,
            kills_in_stage: 0,
            efficiency,
            cap_applied,
            kills_per_hour: k_per_hour,
            gold_per_hour: g_per_hour,
            xp_per_hour: x_per_hour,
            items: all_items,
            beasts_tamed: tamed,
            farming_gains_summary: farming_summary,
            mining_gains_summary: mining_summary,
            drops_summary,
            timeline_log: timeline,
            faith_drained: 0,
            boss_kills: boss_kills as i32,
            floors_lost: floors_lost as i32,
            slayer_kills: slayer_kills as i32,
            aegis_coverage_pct: (aegis_fraction * 100.0).round() as i32,
            dps,
            xp_multiplier: d.xp_gain,
        }
    }
}

/// Kotlin OfflineEngine.binomial: exact loop for n <= 30, normal approximation above.
pub fn binomial<R: Rng>(rng: &mut R, n: i32, p: f64) -> i32 {
    if n <= 0 || p <= 0.0 { return 0; }
    if p >= 1.0 { return n; }
    if n <= 30 {
        return (0..n).filter(|_| rng.gen::<f64>() < p).count() as i32;
    }
    let u = rng.gen::<f64>().max(1e-12);
    let v = rng.gen::<f64>();
    let z = (-2.0 * u.ln()).sqrt() * (2.0 * std::f64::consts::PI * v).cos();
    let mean = n as f64 * p;
    let sd = (n as f64 * p * (1.0 - p)).sqrt();
    (mean + sd * z).round().clamp(0.0, n as f64) as i32
}

struct FloorStats {
    per_kill_s: f64,
    survivable: bool,
}

fn floor_stats(
    stage: i32,
    dps: f64,
    d: &Derived,
    state: &GameState,
    aegis_fraction: f64,
) -> FloorStats {
    let m = balance::generate_monster_for_stage(stage, combat_math::player_power(d, dps));
    let eff_dps = dps * combat_math::mitigation(m.armor);
    let ttk = (m.max_hp + m.max_shield) / eff_dps.max(1e-6);
    let aegis_red = combat_math::aegis_reduction(&state.essence);
    let incoming = combat_math::incoming_per_sec(&m, d.armor_def, d.damage_reduction, aegis_red)
        * aegis_fraction
        + combat_math::incoming_per_sec(&m, d.armor_def, d.damage_reduction, 0.0)
            * (1.0 - aegis_fraction);
    let ehp = d.max_hp + d.max_shield;
    let regen = d.health_regen + d.shield_regen;
    let kills_required = m.kills_required as f64;
    let fight_s = (ttk + balance::RESPAWN_GAP_SECONDS) * kills_required;
    let sustained = (ehp + regen * fight_s) / incoming;
    FloorStats {
        per_kill_s: ttk + balance::RESPAWN_GAP_SECONDS,
        survivable: sustained > fight_s * SAFETY,
    }
}

fn award(
    stage: i32,
    k: i64,
    kills: &mut i64,
    gold: &mut i64,
    xp: &mut i64,
    faith: &mut i64,
    boss_kills: &mut i64,
    slayer_kills: &mut i64,
    slayer_target: &Option<String>,
    d: &Derived,
    dps: &f64,
    per_floor_kills: &mut HashMap<i32, i64>,
) {
    if k <= 0 {
        return;
    }
    let m = balance::generate_monster_for_stage(stage, combat_math::player_power(d, *dps));
    *kills = kills.saturating_add(k);
    *gold = gold.saturating_add(k.saturating_mul(m.gold_reward));
    let single_xp = (m.xp_reward.max(1) as f64 * d.xp_gain).max(1.0) as i64;
    *xp = xp.saturating_add(k.saturating_mul(single_xp));
    *faith = faith.saturating_add(k.saturating_mul(if m.is_boss { 5 } else { 1 }));
    if m.is_boss {
        *boss_kills += k;
    }
    if let Some(ref target) = slayer_target {
        if slayer_matches_target(target, &m.name) {
            *slayer_kills += k;
        }
    }
    *per_floor_kills.entry(stage_hierarchy::floor_of(stage)).or_insert(0) += k;
}

fn slayer_matches_target(target: &str, monster_name: &str) -> bool {
    if target == "Any Hostile" {
        return true;
    }
    monster_name.contains(target)
}

fn compute_player_levels_gained(player: &PlayerState, xp_gain: i64) -> i32 {
    let max_level = 100;
    let mut lvl = player.lvl.max(1).min(max_level);
    let mut xp = if lvl >= max_level {
        0
    } else {
        player.xp.saturating_add(xp_gain)
    };
    let mut levels = 0i32;
    while lvl < max_level && xp >= balance::player_xp_req(lvl) {
        xp -= balance::player_xp_req(lvl);
        lvl += 1;
        levels += 1;
    }
    levels
}

fn duration(seconds: f64) -> String {
    if seconds < 60.0 {
        return format!("{}s", seconds.floor() as i64);
    }
    if seconds < 3600.0 {
        return format!("{}m", (seconds / 60.0).floor() as i64);
    }
    if seconds < 86400.0 {
        return format!(
            "{}h {}m",
            (seconds / 3600.0).floor() as i64,
            ((seconds % 3600.0) / 60.0).floor() as i64
        );
    }
    format!(
        "{}d {}h",
        (seconds / 86400.0).floor() as i64,
        ((seconds % 86400.0) / 3600.0).floor() as i64
    )
}
