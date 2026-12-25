// migrations.rs — Rust port of Kotlin data/Migrations.kt (raw JSON reshaping before decode).

use serde_json::{json, Map, Value};

pub const CURRENT_SCHEMA: i64 = 1;

fn obj_mut<'a>(root: &'a mut Value, key: &str) -> Option<&'a mut Map<String, Value>> {
    root.get_mut(key).and_then(|v| v.as_object_mut())
}

fn as_i64(v: Option<&Value>) -> Option<i64> {
    match v? {
        Value::Number(n) => n.as_i64().or_else(|| n.as_f64().map(|f| f as i64)),
        Value::String(s) => s.parse::<i64>().ok(),
        _ => None,
    }
}

fn as_f64(v: Option<&Value>) -> Option<f64> {
    match v? {
        Value::Number(n) => n.as_f64(),
        Value::String(s) => s.parse::<f64>().ok(),
        _ => None,
    }
}

fn as_bool(v: Option<&Value>) -> Option<bool> {
    match v? {
        Value::Bool(b) => Some(*b),
        _ => None,
    }
}

fn as_str(v: Option<&Value>) -> Option<&str> {
    v?.as_str()
}

fn suffix_number(id: &str) -> Option<i64> {
    let idx = id.rfind(|c| c == '_' || c == '-')?;
    let rest = &id[idx + 1..];
    if rest.is_empty() || !rest.bytes().all(|b| b.is_ascii_digit()) { return None; }
    rest.parse::<i64>().ok()
}

fn highest_log_id(root: &Map<String, Value>) -> i64 {
    root.get("logs").and_then(|v| v.as_array()).map(|logs| {
        logs.iter().filter_map(|l| as_i64(l.get("id"))).max().unwrap_or(0)
    }).unwrap_or(0)
}

fn highest_numeric_suffix(root: &Map<String, Value>) -> i64 {
    let mut max = 0;
    let mut scan = |arr: Option<&Value>| {
        if let Some(items) = arr.and_then(|v| v.as_array()) {
            for item in items {
                if let Some(id) = as_str(item.get("id")) {
                    if let Some(n) = suffix_number(id) { max = max.max(n); }
                }
            }
        }
    };
    scan(root.get("inventory"));
    scan(root.get("beasts").and_then(|b| b.get("beasts")));
    scan(root.get("necro").and_then(|n| n.get("army")));
    max
}

/// Parse the first "+N" / "+N.N" value in a stat description.
fn parse_stat_value(desc: &str) -> Option<f64> {
    let plus = desc.find('+')?;
    let rest = &desc[plus + 1..];
    let end = rest.find(|c: char| !(c.is_ascii_digit() || c == '.')).unwrap_or(rest.len());
    rest[..end].parse::<f64>().ok()
}

/// schema 0 -> 1: discipline renames, crafted equipment stats, ids, identity rename.
fn migrate_v0_to_v1(mut root: Value) -> Value {
    for (old_key, new_key) in [("gathering", "harvest"), ("crafting", "armory"), ("sanctified", "essence")] {
        if let Some(map) = root.as_object_mut() {
            if let Some(v) = map.remove(old_key) {
                map.entry(new_key.to_string()).or_insert(v);
            }
        }
    }

    // Recompute ATK/DEF for crafted equipment from the displayed stat text.
    if let Some(items) = root.get_mut("inventory").and_then(|v| v.as_array_mut()) {
        for item in items.iter_mut() {
            let Some(map) = item.as_object_mut() else { continue };
            if map.get("category").and_then(Value::as_str) != Some("Equipment") { continue; }
            let slot = map.get("slot").and_then(Value::as_str).unwrap_or("").to_string();
            let canon = crate::core::equipment::canonical_slot(&slot).to_string();
            let tier = as_i64(map.get("tier")).unwrap_or(1) as f64;
            let stat_desc = map.get("statDesc").and_then(Value::as_str).unwrap_or("").to_string();
            let parsed = parse_stat_value(&stat_desc);
            let existing_atk = as_f64(map.get("atk"));
            let existing_def = as_f64(map.get("def"));
            let is_weapon = crate::core::equipment::is_weapon(&canon) || slot == "Weapon";
            let is_armor = crate::core::equipment::is_armor_or_node(&canon) || slot == "Armor";
            let atk = if is_weapon {
                parsed.unwrap_or(tier * 12.0)
            } else if slot == "Ring" {
                existing_atk.unwrap_or(tier * 3.0)
            } else {
                existing_atk.unwrap_or(0.0)
            };
            let def = if is_armor {
                parsed.unwrap_or(tier * 8.0)
            } else if slot == "Amulet" {
                existing_def.unwrap_or(tier * 3.0)
            } else {
                existing_def.unwrap_or(0.0)
            };
            map.insert("atk".into(), json!(atk));
            map.insert("def".into(), json!(def));
        }
    }

    // ids: scan every id-bearing collection, not just logs.
    let root_map = root.as_object().cloned().unwrap_or_default();
    let mut meta = root_map.get("meta").and_then(Value::as_object).cloned().unwrap_or_default();
    let next_id = [
        as_i64(meta.get("nextId")).unwrap_or(0),
        highest_numeric_suffix(&root_map),
        highest_log_id(&root_map) + 1,
        100,
    ].into_iter().max().unwrap_or(100);
    meta.insert("nextId".into(), json!(next_id));
    if let Some(agent) = meta.get("agentName").cloned() {
        if !meta.contains_key("playerName") {
            meta.insert("playerName".into(), agent);
        }
    }
    if let Some(map) = root.as_object_mut() {
        map.insert("meta".into(), Value::Object(meta));
        map.remove("lastSaveTimestamp");
        map.remove("totalKills");
        map.remove("rank");
    }
    root
}

/// Training node progress was called `rank`; renames rank -> level, maxRank -> maxLevel.
fn migrate_training_node_keys(mut root: Value) -> Value {
    let Some(nodes) = root.get_mut("training").and_then(|t| t.get_mut("nodes")).and_then(|n| n.as_array_mut()) else {
        return root;
    };
    for node in nodes.iter_mut() {
        let Some(map) = node.as_object_mut() else { continue };
        if !map.contains_key("rank") && !map.contains_key("maxRank") { continue; }
        if let Some(rank) = map.remove("rank") {
            map.entry("level".to_string()).or_insert(rank);
        }
        if let Some(max_rank) = map.remove("maxRank") {
            map.entry("maxLevel".to_string()).or_insert(max_rank);
        }
    }
    root
}

/// Folds the old split Slayer automation models into one configuration.
fn migrate_slayer_automation(mut root: Value) -> Value {
    let Some(slayer) = root.get("slayer").and_then(Value::as_object).cloned() else { return root; };
    let legacy_target = as_i64(slayer.get("autoRunTarget")).unwrap_or(-1);
    let existing = slayer.get("automation").and_then(Value::as_object).cloned();
    let mut automation = existing.clone().unwrap_or_default();
    let mut changed = false;

    if existing.is_some() {
        if !automation.contains_key("strategy") {
            let always = as_bool(automation.get("autoRerollAlways")) == Some(true);
            let has_override = automation.get("slotTargetRanks").and_then(Value::as_array)
                .map(|a| a.iter().any(|e| as_i64(Some(e)).unwrap_or(-1) >= 0))
                .unwrap_or(false);
            let strategy = if always { "MAXIMUM_RANK" } else if has_override { "CUSTOM" } else { "MAINTAIN_BOARD" };
            automation.insert("strategy".into(), json!(strategy));
            changed = true;
        }
        if automation.remove("autoRerollAlways").is_some() { changed = true; }
        if let Some(v) = as_bool(automation.remove("useCredits").as_ref()) {
            automation.entry("allowGoldSpending".to_string()).or_insert(json!(v));
        }
        if let Some(v) = as_bool(automation.remove("autoBuyWithDiamonds").as_ref()) {
            automation.entry("autoCompleteWithDiamonds".to_string()).or_insert(json!(v));
        }
        if let Some(budget) = as_i64(automation.remove("diamondBudget").as_ref()) {
            automation.entry("diamondBudgetPerContract".to_string()).or_insert(json!(budget));
        }
    }

    if legacy_target >= 0 {
        let already_enabled = as_bool(automation.get("enabled")) == Some(true);
        if !already_enabled {
            automation.insert("enabled".into(), json!(true));
            automation.insert("strategy".into(), json!("QUICK_HUNT"));
            automation.insert("quickHuntTargetRank".into(), json!(legacy_target));
        }
        changed = true;
    }

    if !changed && !slayer.contains_key("autoRunTarget") {
        return root;
    }
    let mut migrated = slayer.clone();
    migrated.insert("automation".into(), Value::Object(automation));
    migrated.remove("autoRunTarget");
    if let Some(map) = root.as_object_mut() {
        map.insert("slayer".into(), Value::Object(migrated));
    }
    root
}

/// Seeds the furnace's selected ore on saves written before the forge existed.
fn migrate_forging(mut root: Value) -> Value {
    if root.get("forge").is_some() { return root; }
    let selected = root.get("inventory").and_then(Value::as_array).and_then(|items| {
        items.iter().find_map(|item| {
            let name = as_str(item.get("name"))?;
            let is_ore = crate::core::forging_catalog::ORES.iter().any(|o| o.eq_ignore_ascii_case(name));
            if is_ore && !name.eq_ignore_ascii_case("Coal") {
                Some(name.to_string())
            } else {
                None
            }
        })
    });
    if let Some(ore) = selected {
        if let Some(map) = root.as_object_mut() {
            map.insert("forge".into(), json!({ "selectedOre": ore }));
        }
    }
    root
}

/// Folds pre-hierarchy floor/kill progression into the single encounter coordinate.
fn migrate_stage_hierarchy(mut root: Value) -> Value {
    let Some(player) = root.get("player").and_then(Value::as_object).cloned() else { return root; };
    if player.contains_key("stageIndex") { return root; }
    let floor = as_i64(player.get("currentFloor")).unwrap_or(1) as i32;
    let max_floor = as_i64(player.get("maxUnlockedFloor")).unwrap_or(floor as i64) as i32;
    let kills = as_i64(player.get("killsInStage"))
        .or_else(|| as_i64(player.get("killsOnFloor")))
        .unwrap_or(0);
    let required = as_i64(player.get("killsRequired")).unwrap_or(0);
    let floors = crate::core::stage_hierarchy::FLOORS;
    let per_floor = crate::core::stage_hierarchy::ENCOUNTERS_PER_FLOOR;
    let total = crate::core::stage_hierarchy::TOTAL_ENCOUNTERS;
    let safe_floor = floor.clamp(1, floors);
    let safe_max_floor = max_floor.clamp(1, floors);
    let progress = if required > 0 {
        ((kills as f64 / required as f64 * per_floor as f64) as i32).clamp(0, per_floor - 1)
    } else { 0 };
    let stage = (crate::core::stage_hierarchy::floor_start(safe_floor) + progress).clamp(1, total);
    let max_stage = crate::core::stage_hierarchy::floor_start(safe_max_floor).max(stage).min(total);
    let mut migrated = player.clone();
    migrated.remove("currentFloor");
    migrated.remove("maxUnlockedFloor");
    migrated.remove("killsOnFloor");
    migrated.remove("killsRequired");
    migrated.insert("stageIndex".into(), json!(stage));
    migrated.insert("maxStageIndex".into(), json!(max_stage));
    migrated.insert("killsInStage".into(), json!(0));
    if let Some(map) = root.as_object_mut() {
        map.insert("player".into(), Value::Object(migrated));
    }
    root
}

/// A save that already holds a player identity has been through the boot gate.
fn repair_boot_identity(mut root: Value) -> Value {
    let Some(meta) = root.get("meta").and_then(Value::as_object).cloned() else { return root; };
    if meta.contains_key("hasCompletedBootSequence") { return root; }
    let name = as_str(meta.get("playerName")).or_else(|| as_str(meta.get("agentName")));
    let Some(name) = name else { return root; };
    if name.trim().is_empty() { return root; }
    let mut migrated = meta.clone();
    migrated.insert("hasCompletedBootSequence".into(), json!(true));
    if let Some(map) = root.as_object_mut() {
        map.insert("meta".into(), Value::Object(migrated));
    }
    root
}

/// Kotlin Migrations.apply: stepwise reshape before decode. Does not sanitize or reconcile.
pub fn apply(mut root: Value, schema: i64) -> Result<GameState, String> {
    let mut current = schema;
    if current < 1 {
        root = migrate_v0_to_v1(root);
        current = 1;
    }
    if current != CURRENT_SCHEMA {
        return Err(format!("no migration path from schema {}", schema));
    }
    root = migrate_training_node_keys(root);
    root = migrate_slayer_automation(root);
    root = migrate_forging(root);
    root = migrate_stage_hierarchy(root);
    root = repair_boot_identity(root);
    serde_json::from_value::<GameState>(root).map_err(|e| format!("save payload decode error: {}", e))
}

/// Convenience: parse payload text, migrate, then sanitize + reconcile like Kotlin load.
pub fn apply_and_load(payload_json: &str, schema: i64) -> Result<GameState, String> {
    let value: Value = serde_json::from_str(payload_json)
        .map_err(|e| format!("save payload parse error: {}", e))?;
    let state = apply(value, schema)?;
    let mut state = crate::core::state_sanitizer::sanitize(state);
    crate::core::content_catalog::reconcile_state(&mut state);
    Ok(state)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn training_rank_keys_become_level_keys() {
        let root = json!({
            "training": { "nodes": [ { "id": "str_bonus", "rank": 5, "maxRank": 10 } ] }
        });
        let out = migrate_training_node_keys(root);
        let node = &out["training"]["nodes"][0];
        assert_eq!(node["level"], json!(5));
        assert_eq!(node["maxLevel"], json!(10));
        assert!(node.get("rank").is_none());
        assert!(node.get("maxRank").is_none());
    }

    #[test]
    fn training_existing_level_wins() {
        let root = json!({
            "training": { "nodes": [ { "id": "luck_bonus", "rank": 2, "level": 9, "maxRank": 10 } ] }
        });
        let out = migrate_training_node_keys(root);
        assert_eq!(out["training"]["nodes"][0]["level"], json!(9));
        assert_eq!(out["training"]["nodes"][0]["maxLevel"], json!(10));
    }

    #[test]
    fn slayer_legacy_automation_folds_into_strategy() {
        let root = json!({
            "slayer": {
                "autoRunTarget": 3,
                "automation": { "autoRerollAlways": true, "useCredits": true, "diamondBudget": 50 }
            }
        });
        let out = migrate_slayer_automation(root);
        let s = &out["slayer"];
        assert!(s.get("autoRunTarget").is_none());
        assert_eq!(s["automation"]["strategy"], json!("QUICK_HUNT"));
        assert_eq!(s["automation"]["enabled"], json!(true));
        assert_eq!(s["automation"]["quickHuntTargetRank"], json!(3));
        assert_eq!(s["automation"]["allowGoldSpending"], json!(true));
        assert_eq!(s["automation"]["diamondBudgetPerContract"], json!(50));
        assert!(s["automation"].get("autoRerollAlways").is_none());
    }

    #[test]
    fn slayer_standing_policy_wins_over_legacy_target() {
        let root = json!({
            "slayer": {
                "autoRunTarget": 2,
                "automation": { "enabled": true, "strategy": "CUSTOM" }
            }
        });
        let out = migrate_slayer_automation(root);
        assert_eq!(out["slayer"]["automation"]["strategy"], json!("CUSTOM"));
    }

    #[test]
    fn stage_hierarchy_preserves_floor_and_fraction() {
        let root = json!({
            "player": { "currentFloor": 2, "maxUnlockedFloor": 3, "killsInStage": 5, "killsRequired": 10 }
        });
        let out = migrate_stage_hierarchy(root);
        let p = &out["player"];
        let start = crate::core::stage_hierarchy::floor_start(2);
        let per = crate::core::stage_hierarchy::ENCOUNTERS_PER_FLOOR;
        assert_eq!(p["stageIndex"], json!(start + per / 2));
        assert_eq!(p["maxStageIndex"], json!(crate::core::stage_hierarchy::floor_start(3)));
        assert_eq!(p["killsInStage"], json!(0));
        assert!(p.get("currentFloor").is_none());
        assert!(p.get("killsRequired").is_none());
        // Idempotent when stageIndex already exists.
        let again = migrate_stage_hierarchy(out.clone());
        assert_eq!(again, out);
    }

    #[test]
    fn forging_seeds_ore_from_inventory() {
        let root = json!({ "inventory": [ { "name": "Coal" }, { "name": "Iron Ore" } ] });
        let out = migrate_forging(root);
        assert_eq!(out["forge"]["selectedOre"], json!("Iron Ore"));
        let has_forge = json!({ "forge": { "selectedOre": "Copper Ore" } });
        assert_eq!(migrate_forging(has_forge.clone()), has_forge);
    }

    #[test]
    fn boot_identity_repair_marks_named_saves() {
        let root = json!({ "meta": { "playerName": "Ada" } });
        let out = repair_boot_identity(root);
        assert_eq!(out["meta"]["hasCompletedBootSequence"], json!(true));
        let blank = json!({ "meta": { "playerName": "  " } });
        assert!(repair_boot_identity(blank.clone())["meta"].get("hasCompletedBootSequence").is_none());
    }

    #[test]
    fn v0_migrates_blocks_and_equipment_stats() {
        let root = json!({
            "gathering": { "farmingLvl": 4 },
            "meta": { "agentName": "Old Name", "nextId": 3 },
            "logs": [ { "id": 12 } ],
            "inventory": [
                { "id": "item_rifle_5", "name": "Rifle", "category": "Equipment", "slot": "Rifle", "tier": 2, "statDesc": "+30 ATK" },
                { "id": "item_ring_1", "name": "Ring", "category": "Equipment", "slot": "Ring", "tier": 2, "statDesc": "+9 TRINKET" }
            ]
        });
        let out = migrate_v0_to_v1(root);
        assert!(out.get("harvest").is_some());
        assert!(out.get("gathering").is_none());
        assert_eq!(out["inventory"][0]["atk"], json!(30.0));
        // Ring ignores stat text: falls back to tier * 3 when the save has no atk field.
        assert_eq!(out["inventory"][1]["atk"], json!(6.0));
        assert_eq!(out["meta"]["playerName"], json!("Old Name"));
        // max(nextId 3, suffix 5, highest log 12 + 1, 100 floor) = 100
        assert_eq!(out["meta"]["nextId"], json!(100));
    }
}

use crate::model::GameState;
