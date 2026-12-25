// progression_system.rs — Kotlin ProgressionSystem actions plus essence/promotion actions.

use crate::core::{balance, stage_hierarchy, training_caps, xp_curves};
use crate::engine::economy_system;
use crate::model::{Beast, DisciplineUpgrade, GameState, LogEntry, Minion, TrainingNode};

const MAX_LEVEL: i32 = 100;

fn push_log(state: &mut GameState, log_type: &str, text: &str) {
    state.logs.push(LogEntry {
        id: state.meta.next_id,
        text: text.into(),
        log_type: log_type.into(),
        timestamp_ms: 0,
    });
    state.meta.next_id += 1;
    if state.logs.len() > 40 {
        let drain = state.logs.len() - 40;
        state.logs.drain(0..drain);
    }
}

fn grant_track_xp(lvl: &mut i32, xp: &mut i64, gain: i64, class_name: &str, state: &mut GameState, log_text: &str) {
    let mut level = (*lvl).clamp(1, MAX_LEVEL);
    let mut cur_xp = if level >= MAX_LEVEL { 0 } else { (*xp).max(0).saturating_add(gain.max(0)) };
    push_log(state, "loot", log_text);
    while level < MAX_LEVEL && cur_xp >= xp_curves::class_xp(level) {
        cur_xp -= xp_curves::class_xp(level);
        level += 1;
        push_log(state, "class", &format!("CLASS LEVEL UP: {} reached Level {}!", class_name, level));
    }
    if level >= MAX_LEVEL { cur_xp = 0; }
    *lvl = level;
    *xp = cur_xp;
}

fn trained_node(node: &TrainingNode) -> TrainingNode {
    let per_rank = training_caps::levels_per_rank(&node.id);
    let next_level = node.level + 1;
    let promotes = per_rank > 0 && next_level >= node.max_level && node.rank < training_caps::MAX_RANK;
    let rank = if promotes { node.rank + 1 } else { node.rank };
    let level = if promotes { 0 } else { next_level.min(node.max_level) };
    let total = training_caps::total_level(&node.id, rank, level);
    TrainingNode {
        rank,
        level,
        max_level: training_caps::max_level(&node.id),
        cost_gold: training_caps::next_price(&node.id, total),
        ..node.clone()
    }
}

fn training_log_message(before: &TrainingNode, after: &TrainingNode) -> String {
    if after.rank > before.rank {
        let label = training_caps::basic_stat_name(&before.id)
            .map(|n| training_caps::display_name(n, after.rank))
            .unwrap_or_else(|| before.name.clone());
        let total = training_caps::total_level(&before.id, after.rank, after.level);
        format!("DOJO RANK UP: {} unlocked at Level {}.", label, total)
    } else {
        format!("DOJO ENHANCEMENT: {} upgraded to Level {}.", before.name, after.level)
    }
}

pub fn train_node(state: &mut GameState, node_id: &str) -> bool {
    let Some(idx) = state.training.nodes.iter().position(|n| n.id == node_id) else { return false; };
    let node = state.training.nodes[idx].clone();
    if node.level >= node.max_level && node.rank >= training_caps::MAX_RANK { return false; }
    if state.player.gold < node.cost_gold { return false; }
    let cost = node.cost_gold;
    let trained = trained_node(&node);
    let text = training_log_message(&node, &trained);
    state.player.gold = state.player.gold.saturating_sub(cost);
    state.training.nodes[idx] = trained;
    let mut lvl = state.training.lvl;
    let mut xp = state.training.xp;
    grant_track_xp(&mut lvl, &mut xp, 40, "Training", state, &text);
    state.training.lvl = lvl;
    state.training.xp = xp;
    true
}

pub fn train_node_bulk(state: &mut GameState, node_id: &str, count: i32) -> i32 {
    let Some(_) = state.training.nodes.iter().position(|n| n.id == node_id) else { return 0; };
    let mut bought = 0;
    while bought < count {
        if !train_node(state, node_id) { break; }
        bought += 1;
    }
    bought
}

pub fn summon_minion(state: &mut GameState, minion_type: &str) -> bool {
    let kind = balance::minion_type_for(minion_type);
    let cost = balance::minion_cost(&kind);
    let army_size: i32 = state.necro.army.iter().map(|m| m.count).sum();
    if army_size >= balance::MINION_CAP {
        push_log(state, "system", &format!("REANIMATION REFUSED: legion at {}/{}.", balance::MINION_CAP, balance::MINION_CAP));
        return false;
    }
    if state.necro.bone_essence < cost { return false; }
    if let Some(existing) = state.necro.army.iter_mut().find(|m| m.minion_type == kind) {
        existing.count += 1;
    } else {
        state.necro.army.push(Minion {
            id: format!("minion_{}", state.meta.next_id),
            minion_type: kind.clone(),
            count: 1,
            lvl: 1,
            xp: 0,
            dps: balance::minion_dps(&kind),
            soak: balance::MINION_SOAK,
        });
        state.meta.next_id += 1;
    }
    state.necro.bone_essence -= cost;
    let mut lvl = state.necro.lvl;
    let mut xp = state.necro.xp;
    grant_track_xp(&mut lvl, &mut xp, 20, "Necromancy", state, &format!("NECRO ANIMATION: reanimated {} for {} BONE ESSENCE.", kind, cost));
    state.necro.lvl = lvl;
    state.necro.xp = xp;
    true
}

pub fn summon_minion_batch(state: &mut GameState, minion_type: &str, batch_count: i32) -> i32 {
    let kind = balance::minion_type_for(minion_type);
    let cost = balance::minion_cost(&kind);
    if cost <= 0 { return 0; }
    let army_size: i32 = state.necro.army.iter().map(|m| m.count).sum();
    let capacity = (balance::MINION_CAP - army_size).max(0);
    if capacity <= 0 {
        push_log(state, "system", &format!("REANIMATION REFUSED: legion at {}/{}.", balance::MINION_CAP, balance::MINION_CAP));
        return 0;
    }
    let affordable = (state.necro.bone_essence / cost).min(i32::MAX as i64) as i32;
    let to_summon = batch_count.min(capacity).min(affordable);
    if to_summon <= 0 {
        push_log(state, "system", &format!("REANIMATION FAILED: Insufficient Bone Essence (costs {} each).", cost));
        return 0;
    }
    let total_cost = cost.saturating_mul(to_summon as i64);
    if let Some(existing) = state.necro.army.iter_mut().find(|m| m.minion_type == kind) {
        existing.count += to_summon;
    } else {
        state.necro.army.push(Minion {
            id: format!("minion_{}", state.meta.next_id),
            minion_type: kind.clone(),
            count: to_summon,
            lvl: 1,
            xp: 0,
            dps: balance::minion_dps(&kind),
            soak: balance::MINION_SOAK,
        });
        state.meta.next_id += 1;
    }
    state.necro.bone_essence -= total_cost;
    let mut lvl = state.necro.lvl;
    let mut xp = state.necro.xp;
    grant_track_xp(&mut lvl, &mut xp, 20 * to_summon as i64, "Necromancy", state, &format!("REANIMATION SWARM: Reanimated {}x {} for {} BONE ESSENCE.", to_summon, kind, total_cost));
    state.necro.lvl = lvl;
    state.necro.xp = xp;
    to_summon
}

fn upgraded_beast(first: &Beast, second: &Beast) -> Beast {
    let evolves = first.stars >= 5;
    let new_rank = if evolves { (first.rank + 1).min(7) } else { first.rank };
    let new_stars = if evolves { 1 } else { first.stars + 1 };
    let hp_mult = if evolves { 1.6 } else { 1.4 };
    Beast {
        rank: new_rank,
        stars: new_stars,
        lvl: first.lvl.max(second.lvl),
        xp: first.xp.max(second.xp),
        dps: first.dps * if evolves { 1.8 } else { 1.5 },
        max_hp: first.max_hp * hp_mult,
        hp: first.max_hp * hp_mult,
        ..first.clone()
    }
}

pub fn merge_beasts(state: &mut GameState, beast_id1: &str, beast_id2: &str) -> bool {
    if beast_id1 == beast_id2 { return false; }
    let first = state.beasts.beasts.iter().find(|b| b.id == beast_id1).cloned();
    let second = state.beasts.beasts.iter().find(|b| b.id == beast_id2).cloned();
    let (Some(first), Some(second)) = (first, second) else { return false; };
    if first.name != second.name || first.rank != second.rank || first.stars != second.stars { return false; }
    if first.rank >= 7 && first.stars >= 5 { return false; }
    let evolves = first.stars >= 5;
    let upgraded = upgraded_beast(&first, &second);
    let msg = if evolves {
        format!("BEAST EVOLUTION: {} ascended to Rank {} ({}) ★1!", upgraded.name, upgraded.rank, upgraded.rank_name())
    } else {
        format!("BEAST SYNTHESIS: {} upgraded to ★{} (Rank {} - {}).", upgraded.name, upgraded.stars, upgraded.rank, upgraded.rank_name())
    };
    state.beasts.beasts.retain(|b| b.id != beast_id1 && b.id != beast_id2);
    state.beasts.beasts.push(upgraded);
    let mut lvl = state.beasts.lvl;
    let mut xp = state.beasts.xp;
    grant_track_xp(&mut lvl, &mut xp, if evolves { 150 } else { 60 }, "Beast Taming", state, &msg);
    state.beasts.lvl = lvl;
    state.beasts.xp = xp;
    true
}

pub fn fuse_all_duplicate_beasts(state: &mut GameState) -> i32 {
    let mut fusions: i32 = 0;
    let mut changed = true;
    while changed {
        changed = false;
        let mut found: Option<(Beast, Beast)> = None;
        'outer: for i in 0..state.beasts.beasts.len() {
            for j in (i + 1)..state.beasts.beasts.len() {
                let a = &state.beasts.beasts[i];
                let b = &state.beasts.beasts[j];
                if a.name == b.name && a.rank == b.rank && a.stars == b.stars && !(a.rank >= 7 && a.stars >= 5) {
                    found = Some((a.clone(), b.clone()));
                    break 'outer;
                }
            }
        }
        if let Some((a, b)) = found {
            let upgraded = upgraded_beast(&a, &b);
            state.beasts.beasts.retain(|x| x.id != a.id && x.id != b.id);
            state.beasts.beasts.push(upgraded);
            fusions += 1;
            changed = true;
        }
    }
    if fusions == 0 {
        push_log(state, "system", "No compatible duplicate beasts found.");
        return 0;
    }
    let mut lvl = state.beasts.lvl;
    let mut xp = state.beasts.xp;
    grant_track_xp(&mut lvl, &mut xp, 60i64 * fusions as i64, "Beast Taming", state, &format!("MASS BIO-FUSION: Synthesized {} companion pairs into higher star and rank evolutions!", fusions));
    state.beasts.lvl = lvl;
    state.beasts.xp = xp;
    fusions
}

pub fn salvage_beasts(state: &mut GameState, ids: &[String]) -> (i64, i64) {
    let selected: std::collections::HashSet<&String> = ids.iter().collect();
    if selected.is_empty() { return (0, 0); }
    let doomed: Vec<Beast> = state.beasts.beasts.iter().filter(|b| selected.contains(&b.id)).cloned().collect();
    if doomed.is_empty() { return (0, 0); }
    let mut bones: i64 = 0;
    let mut gold: i64 = 0;
    for b in &doomed {
        let shift = (b.stars - 1).clamp(0, 30) as u32;
        bones = bones.saturating_add(((5 + 3 * b.rank.max(1)) as i64).saturating_mul(1i64 << shift));
        gold = gold.saturating_add(50i64.saturating_mul(b.stars.max(1) as i64).saturating_mul(b.rank.max(1) as i64));
    }
    state.beasts.beasts.retain(|b| !selected.contains(&b.id));
    state.player.gold = state.player.gold.saturating_add(gold);
    state.necro.bone_essence = state.necro.bone_essence.saturating_add(bones);
    push_log(state, "loot", &format!("BEAST SALVAGE: {} beast(s) dismantled (+{} BONE ESSENCE, +{} CREDITS).", doomed.len(), bones, gold));
    (bones, gold)
}

pub fn upgrade_discipline(state: &mut GameState, category: &str, upgrade_id: &str) -> bool {
    let cat = category.to_uppercase();
    let list: &mut Vec<DisciplineUpgrade> = match cat.as_str() {
        "HARVEST" => &mut state.harvest.upgrades,
        "ARMORY" => &mut state.armory.upgrades,
        "GENESIS_BEAST" => &mut state.beasts.upgrades,
        "GENESIS_NECRO" => &mut state.necro.upgrades,
        "ESSENCE" => &mut state.essence.upgrades,
        _ => return false,
    };
    let Some(upgrade) = list.iter_mut().find(|u| u.id == upgrade_id) else { return false; };
    if upgrade.rank >= upgrade.max_rank { return false; }
    let cost = (upgrade.base_cost as f64 * upgrade.cost_multiplier.powi(upgrade.rank)).floor() as i64;
    let currency = upgrade.cost_currency.to_uppercase();
    let available = match currency.as_str() {
        "FAITH" => state.essence.faith,
        "BONE" => state.necro.bone_essence,
        "SLAYER" => state.slayer.slayer_points as i64,
        _ => state.player.gold,
    };
    if available < cost { return false; }
    match currency.as_str() {
        "FAITH" => state.essence.faith -= cost,
        "BONE" => state.necro.bone_essence -= cost,
        "SLAYER" => state.slayer.slayer_points -= cost as i32,
        _ => state.player.gold -= cost,
    }
    upgrade.rank += 1;
    let name = upgrade.name.clone();
    let rank = upgrade.rank;
    push_log(state, "milestone", &format!("UPGRADE COMPLETE: {} -> Rank {}.", name, rank));
    true
}

pub fn toggle_essence_aegis(state: &mut GameState) -> bool {
    let next = !state.essence.aegis_active;
    if next && state.essence.faith <= 0 { return false; }
    state.essence.aegis_active = next;
    true
}

pub fn upgrade_essence_smite(state: &mut GameState) -> bool {
    if state.essence.smite_level >= MAX_LEVEL { return false; }
    let cost = balance::smite_upgrade_cost(state.essence.smite_level);
    if state.essence.faith < cost { return false; }
    state.essence.faith -= cost;
    state.essence.smite_level += 1;
    true
}

pub fn fight_promotion_boss(state: &mut GameState) -> bool {
    let d = crate::core::derived_stats::of(state);
    let floor = stage_hierarchy::floor_of(state.player.max_stage_index);
    if floor < state.promotion.required_floor || d.gear_score < state.promotion.required_gear_score as i64 {
        return false;
    }
    let next_tier = (state.promotion.tier + 1).min(state.promotion.max_tier);
    if next_tier == state.promotion.tier { return false; }
    state.promotion.tier = next_tier;
    state.promotion.tier_name = balance::tier_name(next_tier);
    state.promotion.required_floor = balance::required_floor_for(next_tier + 1);
    state.promotion.required_gear_score = balance::required_gear_score_for(next_tier + 1);
    state.promotion.bonus_percent += 8;
    push_log(state, "milestone", &format!("PROMOTION ACHIEVED: ascended to {} (+{}% all stats).", balance::tier_name(next_tier), state.promotion.bonus_percent));
    true
}

// Keep economy import referenced for future equip/sell hooks without warnings.
#[allow(dead_code)]
fn _keep() { let _ = economy_system::sell_item as fn(&mut GameState, &str, i32) -> bool; }

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::training_caps;

    #[test]
    fn training_and_minions_follow_kotlin() {
        let mut s = GameState::default();
        s.player.gold = 1_000_000;
        s.training.nodes.push(TrainingNode {
            id: "str_bonus".into(), name: "Strength".into(), stat: "STR".into(),
            level: 0, max_level: training_caps::max_level("str_bonus"), cost_gold: training_caps::next_price("str_bonus", 0), rank: 0,
        });
        assert!(train_node(&mut s, "str_bonus"));
        let n = s.training.nodes.iter().find(|n| n.id == "str_bonus").unwrap();
        assert_eq!(n.level, 1);
        assert_eq!(s.player.gold, 999_999);
        assert_eq!(train_node_bulk(&mut s, "str_bonus", 3), 3);
        s.necro.bone_essence = 10_000;
        let kind = balance::minion_type_for("Skeleton");
        let before: i32 = s.necro.army.iter().filter(|m| m.minion_type == kind).map(|m| m.count).sum();
        assert!(summon_minion(&mut s, "Skeleton"));
        assert_eq!(summon_minion_batch(&mut s, "Skeleton", 3), 3);
        let after: i32 = s.necro.army.iter().filter(|m| m.minion_type == kind).map(|m| m.count).sum();
        assert_eq!(after, before + 4);
    }

    #[test]
    fn beast_merge_and_salvage_work() {
        let mut s = GameState::default();
        let mk = |id: &str| Beast { id: id.into(), name: "Wolf".into(), rank: 1, stars: 1, lvl: 1, xp: 0, dps: 10.0, hp: 100.0, max_hp: 100.0, trait_: String::new(), element: String::new() };
        s.beasts.beasts = vec![mk("b1"), mk("b2")];
        assert!(merge_beasts(&mut s, "b1", "b2"));
        assert_eq!(s.beasts.beasts.len(), 1);
        assert_eq!(s.beasts.beasts[0].stars, 2);
        s.beasts.beasts = vec![mk("b3")];
        let (bones, gold) = salvage_beasts(&mut s, &["b3".to_string()]);
        assert_eq!(bones, 8);
        assert_eq!(gold, 50);
        assert!(s.beasts.beasts.is_empty());
    }

    #[test]
    fn essence_and_promotion_actions_work() {
        let mut s = GameState::default();
        s.essence.faith = 10_000;
        let aegis_before = s.essence.aegis_active;
        assert!(toggle_essence_aegis(&mut s));
        assert_eq!(s.essence.aegis_active, !aegis_before);
        let lvl = s.essence.smite_level;
        assert!(upgrade_essence_smite(&mut s));
        assert_eq!(s.essence.smite_level, lvl + 1);
        s.promotion.required_floor = 0;
        s.promotion.required_gear_score = 0;
        s.player.max_stage_index = 200_000;
        let tier = s.promotion.tier;
        assert!(fight_promotion_boss(&mut s));
        assert_eq!(s.promotion.tier, tier + 1);
    }
}
