// slayer_system.rs — Kotlin SlayerSystem reroll / completeWithDiamonds port.

use crate::core::{slayer_math, tier_config};
use crate::core::xp_curves as xp;
use crate::model::{GameState, LogEntry, SlayerTask};
use rand::Rng;

const MAX_REROLL_CHARGES: i32 = 5;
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

/// Kotlin SlayerSystem.ensure wrapper using thread RNG.
pub fn ensure_tasks(state: &GameState) -> Vec<SlayerTask> {
    let mut rng = rand::thread_rng();
    slayer_math::ensure_tasks(state, &state.slayer.tasks, &mut rng)
}

/// Kotlin SlayerSystem.reroll: free charge first, otherwise gold cost with pity.
pub fn reroll(state: &mut GameState, task_id: &str) -> bool {
    let mut tasks = ensure_tasks(state);
    let idx = if !task_id.is_empty() {
        tasks.iter().position(|t| t.id == task_id)
    } else {
        if tasks.is_empty() { None } else { Some(0) }
    };
    let Some(idx) = idx else {
        state.slayer.tasks = tasks;
        return false;
    };
    let slayer = state.slayer.clone();
    let has_charge = slayer.reroll_charges > 0;
    let gold_cost = if has_charge { 0 } else { slayer_math::reroll_gold_cost(slayer.lvl, slayer.reroll_streak) };
    if !has_charge && state.player.gold < gold_cost {
        state.slayer.tasks = tasks;
        return false;
    }
    let old_task = tasks[idx].clone();
    let old_rank = tier_config::rank_of(&old_task.tier).max(0);
    let pity_ready = slayer.bonus_pity + 1 >= slayer_math::REROLL_PITY;
    let new_task = {
        let mut rng = rand::thread_rng();
        slayer_math::new_task(state, &old_task.id, None, old_rank, pity_ready, &mut rng)
    };
    tasks[idx] = new_task.clone();
    let paid_premium = new_task.reward_diamonds > 0 || new_task.reward_faith > 0 || new_task.reward_bones > 0;
    let price_label = if has_charge { "1 FREE CHARGE".to_string() } else { format!("{} CR", gold_cost) };
    let pity_label = if pity_ready { " · PITY SPOILS" } else { "" };
    if gold_cost > 0 {
        state.player.gold = state.player.gold.saturating_sub(gold_cost);
    }
    state.slayer.tasks = tasks;
    state.slayer.current_task = state.slayer.tasks.first().cloned().unwrap_or(new_task.clone());
    if has_charge {
        state.slayer.reroll_charges -= 1;
        state.slayer.reroll_streak = 0;
    } else {
        state.slayer.reroll_streak = (state.slayer.reroll_streak + 1).min(64);
    }
    state.slayer.bonus_pity = if paid_premium { 0 } else { (state.slayer.bonus_pity + 1).min(64) };
    state.lifetime.rerolls = state.lifetime.rerolls.saturating_add(1);
    push_log(
        state,
        "system",
        &format!(
            "SLAYER CONTRACT REROLLED [{}]: {} → {}, {} kills{}",
            price_label, old_task.tier, new_task.tier, new_task.required_kills, pity_label
        ),
    );
    true
}

/// Kotlin SlayerSystem.completeWithDiamonds: buy one contract out, pay its bounty, refill slot.
pub fn complete_with_diamonds(state: &mut GameState, task_id: &str) -> bool {
    let mut tasks = ensure_tasks(state);
    let Some(idx) = tasks.iter().position(|t| t.id == task_id) else {
        state.slayer.tasks = tasks;
        return false;
    };
    let task = tasks[idx].clone();
    if task.is_completed {
        state.slayer.tasks = tasks;
        return false;
    }
    let tier_rank = tier_config::rank_of(&task.tier).max(0);
    let cost = slayer_math::diamond_completion_cost(tier_rank, task.required_kills);
    if state.player.diamonds < cost {
        state.slayer.tasks = tasks;
        return false;
    }
    let mut slvl = state.slayer.lvl.clamp(1, MAX_LEVEL);
    let mut sxp = if slvl >= MAX_LEVEL { 0 } else { state.slayer.xp.max(0).saturating_add(slayer_math::contract_xp(tier_rank)) };
    let mut levels_gained = 0;
    while slvl < MAX_LEVEL && sxp >= xp::slayer_xp_req(slvl) {
        sxp -= xp::slayer_xp_req(slvl);
        slvl += 1;
        levels_gained += 1;
    }
    if slvl >= MAX_LEVEL { sxp = 0; }
    let new_task = {
        let mut rng = rand::thread_rng();
        slayer_math::new_task(state, &task.id, None, 0, false, &mut rng)
    };
    tasks[idx] = new_task;
    state.player.gold = state.player.gold.saturating_add(task.reward_gold);
    state.player.diamonds = state.player.diamonds.saturating_sub(cost).saturating_add(task.reward_diamonds);
    state.lifetime.slayer_missions = state.lifetime.slayer_missions.saturating_add(1);
    state.lifetime.diamonds_spent = state.lifetime.diamonds_spent.saturating_add(cost);
    state.slayer.lvl = slvl;
    state.slayer.xp = sxp;
    state.slayer.slayer_points = state.slayer.slayer_points.saturating_add(task.reward_points);
    state.slayer.reroll_charges = (state.slayer.reroll_charges + slayer_math::REROLL_CHARGES_PER_COMPLETION).min(MAX_REROLL_CHARGES);
    state.slayer.reroll_streak = 0;
    state.slayer.tasks = tasks;
    state.slayer.current_task = state.slayer.tasks.first().cloned().unwrap_or(task.clone());
    if task.reward_faith > 0 {
        state.essence.faith = state.essence.faith.saturating_add(task.reward_faith);
    }
    if task.reward_bones > 0 {
        state.necro.bone_essence = state.necro.bone_essence.saturating_add(task.reward_bones);
    }
    let mut bonus_desc = String::new();
    if task.reward_faith > 0 { bonus_desc.push_str(&format!(", +{} FAITH", task.reward_faith)); }
    if task.reward_bones > 0 { bonus_desc.push_str(&format!(", +{} BONE", task.reward_bones)); }
    push_log(
        state,
        "milestone",
        &format!(
            "SLAYER CONTRACT BOUGHT OUT [{}]: {} for {} DIAMONDS (+{} CR, +{} PTS{})",
            task.tier, task.target_name, cost, task.reward_gold, task.reward_points, bonus_desc
        ),
    );
    if levels_gained > 0 {
        push_log(state, "class", &format!("CLASS LEVEL UP: Slayer reached Level {}!", slvl));
    }
    true
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::GameState;

    #[test]
    fn reroll_spends_charge_or_gold() {
        let mut s = GameState::default();
        s.slayer.lvl = 10;
        s.slayer.reroll_charges = 1;
        s.slayer.tasks = ensure_tasks(&s);
        let old = s.slayer.tasks[0].id.clone();
        assert!(reroll(&mut s, &old));
        assert_eq!(s.slayer.reroll_charges, 0);
        assert_eq!(s.lifetime.rerolls, 1);
    }

    #[test]
    fn diamond_completion_pays_bounty_and_refills() {
        let mut s = GameState::default();
        s.slayer.lvl = 10;
        s.slayer.tasks = ensure_tasks(&s);
        s.player.diamonds = 10_000;
        let task = s.slayer.tasks[0].clone();
        let gold_before = s.player.gold;
        assert!(complete_with_diamonds(&mut s, &task.id));
        assert!(s.player.gold >= gold_before);
        assert!(!s.slayer.tasks[0].is_completed);
        assert_eq!(s.lifetime.slayer_missions, 1);
        assert!(!complete_with_diamonds(&mut s, "missing"));
    }
}
