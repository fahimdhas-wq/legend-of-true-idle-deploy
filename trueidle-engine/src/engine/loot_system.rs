// engine/loot_system.rs — Rust port of Kotlin engine/LootSystem.kt for live combat.

use crate::core::{balance, equipment, loot_tables, stage_hierarchy::{self, Tier}};
use crate::engine::frame::Frame;
use crate::model::{Beast, InventoryItem, LogEntry, Monster};
use rand::Rng;
use std::sync::atomic::{AtomicI64, Ordering};

const EQUIPMENT_GROUPS: [&str; 8] = ["Rifle", "Sidearm", "Blade", "Visor", "Vest", "Grips", "Node I", "Node II"];
static LOOT_SEQ: AtomicI64 = AtomicI64::new(0);

/// Frame.base is immutable, so loot ids come from a process-wide counter seeded from the save.
fn next_id(frame: &Frame) -> i64 {
    let cur = LOOT_SEQ.load(Ordering::Relaxed);
    let base = frame.base.meta.next_id.max(1);
    let next = if cur < base { base } else { cur + 1 };
    LOOT_SEQ.store(next, Ordering::Relaxed);
    next
}

fn log(frame: &mut Frame, ty: &str, text: &str) {
    let id = next_id(frame);
    frame.logs.push(LogEntry { id, text: text.into(), log_type: ty.into(), timestamp_ms: 0 });
}

fn add_item(frame: &mut Frame, name: &str, qty: f64) {
    if let Some(existing) = frame.inventory.iter_mut().find(|i| i.name == name && i.category != "Equipment") {
        existing.count += qty;
        return;
    }
    let id = format!("item_{}", next_id(frame));
    frame.inventory.push(InventoryItem { id, name: name.into(), category: "Resource".into(), count: qty, ..Default::default() });
}

fn add_equipment(frame: &mut Frame, item: InventoryItem) {
    if let Some(existing) = frame.inventory.iter_mut().find(|i| {
        !i.is_equipped && i.category == "Equipment"
            && i.slot.eq_ignore_ascii_case(&item.slot)
            && i.tier == item.tier && i.stars == item.stars
            && i.name.eq_ignore_ascii_case(&item.name)
    }) {
        existing.count += item.count;
        return;
    }
    frame.inventory.push(item);
}

fn award_ore(frame: &mut Frame, floor: i32, count: i32) {
    let ore = {
        let mut rng = rand::thread_rng();
        loot_tables::ore_for_floor(floor, Some(&mut rng))
    };
    add_item(frame, &ore, count as f64);
    frame.lifetime.ores_mined = frame.lifetime.ores_mined.saturating_add(count as i64);
    let qty = if count > 1 { format!("{}x ", count) } else { String::new() };
    log(frame, "loot", &format!("SALVAGE ACQUIRED: {}{}", qty, ore));
}

fn award_herb(frame: &mut Frame, floor: i32, count: i32) {
    let herb = {
        let mut rng = rand::thread_rng();
        loot_tables::herb_for_floor(floor, Some(&mut rng))
    };
    add_item(frame, &herb, count as f64);
    frame.lifetime.herbs_harvested = frame.lifetime.herbs_harvested.saturating_add(count as i64);
    let qty = if count > 1 { format!("{}x ", count) } else { String::new() };
    log(frame, "loot", &format!("SALVAGE ACQUIRED: {}{}", qty, herb));
}

fn award_equipment_drop(frame: &mut Frame, floor: i32, stage_tier: Tier, count: i32) {
    let group = EQUIPMENT_GROUPS[rand::thread_rng().gen_range(0..EQUIPMENT_GROUPS.len())];
    let tier = {
        let mut rng = rand::thread_rng();
        loot_tables::roll_equipment_tier(floor, stage_tier, &mut rng)
    };
    let id = format!("loot_{}", next_id(frame));
    let item = loot_tables::create_equipment_item(id, group, tier, count as f64);
    let qty = if count > 1 { format!("{}x ", count) } else { String::new() };
    let stat_desc = item.stat_desc.clone();
    let name = item.name.clone();
    add_equipment(frame, item);
    log(frame, "loot", &format!("TACTICAL DROP: Secured {}[T{}] {} ({})", qty, tier, name, stat_desc));
}

/// Kotlin LootSystem.rollLoot: drop rolls against loot chance; 35% equipment share.
pub fn roll_loot(frame: &mut Frame, loot_chance: f64, rolls: i32) -> bool {
    let floor = stage_hierarchy::floor_of(frame.player.stage_index);
    let stage_tier = stage_hierarchy::tier_of(frame.player.stage_index);
    let mut equip_dropped = false;
    for _ in 0..rolls.max(1) {
        let hit = { rand::thread_rng().gen::<f64>() < loot_chance };
        if !hit { continue; }
        let is_equip = { rand::thread_rng().gen::<f64>() < loot_tables::EQUIPMENT_DROP_SHARE };
        if is_equip {
            award_equipment_drop(frame, floor, stage_tier, 1);
            equip_dropped = true;
        } else if rand::thread_rng().gen_bool(0.5) {
            award_ore(frame, floor, 1);
        } else {
            award_herb(frame, floor, 1);
        }
    }
    equip_dropped
}

/// Kotlin LootSystem.grantTrophy: boss trophy, guaranteed gear and guardian bonus materials.
pub fn grant_trophy(frame: &mut Frame, stage_tier: Tier) {
    add_item(frame, "Boss Trophy", 1.0);
    log(frame, "loot", "TROPHY CLAIMED: Boss Trophy");
    let floor = stage_hierarchy::floor_of(frame.player.stage_index);
    let boss_tier = if stage_tier.is_boss() { stage_tier } else { Tier::ZoneBoss };
    award_equipment_drop(frame, floor, boss_tier, 1);
    let bonus = loot_tables::boss_bonus_material_count(boss_tier);
    if bonus > 0 {
        award_ore(frame, floor, bonus);
        award_herb(frame, floor, bonus);
    }
}

/// Kotlin LootSystem.rollTame.
pub fn roll_tame(frame: &mut Frame, monster: &Monster, tame_chance: f64) {
    if frame.beasts.beasts.len() >= balance::BEAST_CAP as usize { return; }
    if rand::thread_rng().gen::<f64>() >= tame_chance { return; }
    let id = format!("beast_{}", next_id(frame));
    let beast = Beast {
        id,
        name: monster.name.clone(),
        rank: 1,
        stars: 1,
        lvl: 1,
        xp: 0,
        dps: (monster.damage * 0.6).max(4.0),
        hp: monster.max_hp * 0.5,
        max_hp: monster.max_hp * 0.5,
        trait_: "Tamed Hunter".into(),
        element: String::new(),
    };
    log(frame, "loot", &format!("BEAST TAMED: Secured {} into the squad!", beast.name));
    frame.beasts.beasts.push(beast);
    frame.lifetime.beasts_tamed = frame.lifetime.beasts_tamed.saturating_add(1);
}

/// Kotlin LootSystem.autoMergeBeasts: merge matching pairs; five stars evolve to the next rank.
pub fn auto_merge_beasts(frame: &mut Frame) {
    loop {
        let beasts = &frame.beasts.beasts;
        let mut found: Option<(usize, usize)> = None;
        'outer: for i in 0..beasts.len() {
            let a = &beasts[i];
            if a.rank >= 7 && a.stars >= 5 { continue; }
            for j in (i + 1)..beasts.len() {
                let b = &beasts[j];
                if b.id != a.id && b.name == a.name && b.rank == a.rank && b.stars == a.stars {
                    found = Some((i, j));
                    break 'outer;
                }
            }
        }
        let (i, j) = match found { Some(p) => p, None => break };
        let pair = frame.beasts.beasts[i].clone();
        let partner = frame.beasts.beasts[j].clone();
        let evolves = pair.stars >= 5;
        let new_rank = if evolves { (pair.rank + 1).min(7) } else { pair.rank };
        let new_stars = if evolves { 1 } else { pair.stars + 1 };
        let base_dps = pair.dps.max(partner.dps);
        let base_hp = pair.max_hp.max(partner.max_hp);
        let dps_mult = if evolves { 1.8 } else { 1.5 };
        let hp_mult = if evolves { 1.6 } else { 1.4 };
        let mut upgraded = pair.clone();
        upgraded.rank = new_rank;
        upgraded.stars = new_stars;
        upgraded.lvl = pair.lvl.max(partner.lvl);
        upgraded.xp = pair.xp.max(partner.xp);
        upgraded.dps = base_dps * dps_mult;
        upgraded.hp = base_hp * hp_mult;
        upgraded.max_hp = base_hp * hp_mult;
        let (hi, lo) = if i > j { (i, j) } else { (j, i) };
        frame.beasts.beasts.remove(hi);
        frame.beasts.beasts.remove(lo);
        frame.beasts.beasts.push(upgraded);
        if evolves {
            log(frame, "milestone", &format!("AUTO-EVOLVE: {} ascended to Rank {} ★1!", pair.name, new_rank));
        } else {
            log(frame, "milestone", &format!("AUTO-MERGE: {} upgraded to ★{} (Rank {}).", pair.name, new_stars, new_rank));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::GameState;

    #[test]
    fn auto_merge_beasts_upgrades_stars() {
        let gs = GameState::default();
        let mut frame = Frame::new(&gs);
        let mk = |id: &str| Beast { id: id.into(), name: "Wolf".into(), rank: 1, stars: 1, lvl: 3, xp: 0, dps: 10.0, hp: 20.0, max_hp: 20.0, trait_: "".into(), element: "".into() };
        frame.beasts.beasts = vec![mk("a"), mk("b")];
        auto_merge_beasts(&mut frame);
        assert_eq!(frame.beasts.beasts.len(), 1);
        let b = &frame.beasts.beasts[0];
        assert_eq!(b.stars, 2);
        assert_eq!(b.rank, 1);
        assert!((b.dps - 15.0).abs() < 1e-9);
        assert!((b.max_hp - 28.0).abs() < 1e-9);
    }

    #[test]
    fn five_star_pair_evolves_rank() {
        let gs = GameState::default();
        let mut frame = Frame::new(&gs);
        let mk = |id: &str| Beast { id: id.into(), name: "Wolf".into(), rank: 2, stars: 5, lvl: 1, xp: 0, dps: 10.0, hp: 20.0, max_hp: 20.0, trait_: "".into(), element: "".into() };
        frame.beasts.beasts = vec![mk("a"), mk("b")];
        auto_merge_beasts(&mut frame);
        let b = &frame.beasts.beasts[0];
        assert_eq!(b.rank, 3);
        assert_eq!(b.stars, 1);
        assert!((b.dps - 18.0).abs() < 1e-9);
    }

    #[test]
    fn trophy_adds_trophy_and_logs() {
        let gs = GameState::default();
        let mut frame = Frame::new(&gs);
        grant_trophy(&mut frame, Tier::ZoneBoss);
        assert!(frame.inventory.iter().any(|i| i.name == "Boss Trophy"));
        assert!(frame.logs.iter().any(|l| l.text == "TROPHY CLAIMED: Boss Trophy"));
    }
}
