// combat_resolution.rs — combat damage + kill/death resolution (Rust port of Kotlin CombatResolution)

use crate::core::combat_math;
use crate::engine::frame::Frame;
use crate::model::LogEntry;


#[derive(Clone, Debug)]
pub struct SplitDamage {
    pub shield: f64,
    pub hp: f64,
}

fn split_damage(shield: f64, hp: f64, amount: f64) -> SplitDamage {
    if amount <= 0.0 {
        return SplitDamage { shield, hp };
    }
    let mut remaining = amount;
    let mut after_shield = shield;
    if after_shield > 0.0 {
        let absorbed = remaining.min(after_shield);
        after_shield -= absorbed;
        remaining -= absorbed;
    }
    let after_hp = if remaining > 0.0 { (hp - remaining).max(0.0) } else { hp };
    SplitDamage { shield: after_shield, hp: after_hp }
}

pub struct CombatResolution {
    log: Box<dyn Fn(String, String) -> LogEntry>,
    hp_potion_cooldown: f64,
    mp_potion_cooldown: f64,
}

impl CombatResolution {
    pub fn new(log: Box<dyn Fn(String, String) -> LogEntry>) -> Self {
        CombatResolution {
            log,
            hp_potion_cooldown: 0.0,
            mp_potion_cooldown: 0.0,
        }
    }

    fn log(&self, log_type: &str, text: &str) -> LogEntry {
        (self.log)(log_type.to_string(), text.to_string())
    }

    fn dps_view(&self, frame: &Frame) -> combat_math::DerivedStatsView {
        let d = frame.derived();
        combat_math::DerivedStatsView {
            str_: d.str_,
            weapon_dmg: d.weapon_dmg,
            ring_bonus: d.ring_bonus,
            smite_bonus: d.smite_bonus,
            struggle_atk_bonus: d.struggle_atk_bonus,
            atk_speed: d.atk_speed,
            dmg_multiplier: d.dmg_multiplier,
            crit_chance: d.crit_chance,
            crit_damage: d.crit_damage,
            max_hp: d.max_hp,
            max_shield: d.max_shield,
            armor_def: d.armor_def,
            damage_reduction: d.damage_reduction,
        }
    }

    fn total_dps_from_frame(&self, frame: &Frame) -> f64 {
        let d_view = self.dps_view(frame);
        let state = frame.view();
        let minion_multiplier =
            if state.talent.active_talents.iter().any(|t| t.id == "support_overclock" && t.is_active) {
                3.0
            } else {
                1.0
            };
        let hero = combat_math::hero_dps(
            d_view.str_,
            d_view.weapon_dmg,
            d_view.ring_bonus,
            d_view.smite_bonus,
            d_view.struggle_atk_bonus,
            d_view.atk_speed,
            d_view.dmg_multiplier,
            d_view.crit_chance,
            d_view.crit_damage,
        );
        let beasts = frame.beasts.clone();
        let necro = frame.necro.clone();
        let beast_total = beasts
            .beasts
            .iter()
            .map(|b| combat_math::beast_dps(b))
            .sum::<f64>()
            * combat_math::ferocity_multiplier(&beasts);
        let army_total = necro
            .army
            .iter()
            .map(|m| combat_math::minion_dps(m))
            .sum::<f64>()
            * combat_math::grave_momentum(&necro);
        hero + (beast_total + army_total) * minion_multiplier
    }

    pub fn ordinary_stages_left_in_zone(stage_index: i32) -> i32 {
        use crate::core::stage_hierarchy as sh;
        let pos = sh::position(stage_index);
        if pos.tier != sh::Tier::Encounter {
            return 1;
        }
        (sh::GUARDIAN_ENCOUNTER - pos.encounter)
            .max(1)
            .min(sh::GUARDIAN_ENCOUNTER)
    }

    pub fn tick(&mut self, frame: &mut Frame, dt: f64) {
        let d = frame.derived();

        self.hp_potion_cooldown = (self.hp_potion_cooldown - dt).max(0.0);
        self.mp_potion_cooldown = (self.mp_potion_cooldown - dt).max(0.0);

        let total_dps = self.total_dps_from_frame(frame);
        let monster = frame.monster.clone();

        let dealt = total_dps * combat_math::mitigation(monster.armor) * dt;
        let dealt_split = split_damage(monster.shield, monster.hp, dealt);
        frame.monster.shield = dealt_split.shield;
        frame.monster.hp = dealt_split.hp;

        let soak_rank = frame
            .necro
            .upgrades
            .iter()
            .find(|u| u.id == "necro_soak")
            .map(|u| u.rank)
            .unwrap_or(0);
        let soak: f64 = frame
            .necro
            .army
            .iter()
            .map(|m| m.soak * m.count as f64)
            .sum();
        let soak_reduction = combat_math::minion_soak_reduction(soak, soak_rank);
        let aegis_reduction = combat_math::aegis_reduction(&frame.essence);
        let incoming_rate = combat_math::incoming_per_sec(
            &frame.monster,
            d.armor_def,
            d.damage_reduction,
            aegis_reduction,
        ) * (1.0 - soak_reduction);
        let monster_damage = incoming_rate * dt;

        // Regeneration (Kotlin CombatResolution.tick): health, mana and shield per second.
        frame.player.hp = (frame.player.hp + d.health_regen * dt).min(d.max_hp);
        frame.player.mana = (frame.player.mana + d.mana_regen * dt).min(d.max_mana);
        frame.player.shield = (frame.player.shield + d.shield_regen * dt).min(d.max_shield);

        let taken = split_damage(frame.player.shield, frame.player.hp, monster_damage);
        frame.player.hp = taken.hp;
        frame.player.shield = taken.shield;

        if d.lifesteal > 0.0 && dealt > 0.0 {
            let stolen = dealt * d.lifesteal;
            frame.player.hp = (frame.player.hp + stolen).min(d.max_hp);
        }

        // Auto-potion deploy (Kotlin CombatResolution.tick): 1 s cooldown per pool.
        let ps = frame.potion_settings.clone();
        if self.hp_potion_cooldown <= 0.0 && (ps.hp_auto_threshold_pct as f64) > 0.0 && d.max_hp > 0.0 {
            let hp_pct = frame.player.hp / d.max_hp * 100.0;
            if hp_pct <= ps.hp_auto_threshold_pct as f64 && !ps.selected_hp_potion.is_empty() {
                let mut view = frame.view();
                let before = view.logs.len();
                if crate::engine::potion_system::use_by_name(&mut view, &ps.selected_hp_potion) {
                    let new_logs = view.logs.split_off(before);
                    frame.player = view.player;
                    frame.active_buffs = view.active_buffs;
                    frame.inventory = view.inventory;
                    frame.logs.extend(new_logs);
                    self.hp_potion_cooldown = 1.0;
                }
            }
        }
        if self.mp_potion_cooldown <= 0.0 && (ps.mp_auto_threshold_pct as f64) > 0.0 && d.max_mana > 0.0 {
            let mp_pct = frame.player.mana / d.max_mana * 100.0;
            if mp_pct <= ps.mp_auto_threshold_pct as f64 && !ps.selected_mp_potion.is_empty() {
                let mut view = frame.view();
                let before = view.logs.len();
                if crate::engine::potion_system::use_by_name(&mut view, &ps.selected_mp_potion) {
                    let new_logs = view.logs.split_off(before);
                    frame.player = view.player;
                    frame.active_buffs = view.active_buffs;
                    frame.inventory = view.inventory;
                    frame.logs.extend(new_logs);
                    self.mp_potion_cooldown = 1.0;
                }
            }
        }

        let total_damage_endured = monster_damage.max(0.0);
        if total_damage_endured > 0.0 {
            let accumulated = frame.talent.struggle_damage_fraction + total_damage_endured;
            let whole = accumulated as i64;
            frame.talent.struggle_damage_fraction = accumulated - whole as f64;
            frame.talent.struggle_damage_taken =
                frame.talent.struggle_damage_taken.saturating_add(whole);
        }

        let killed_this_tick = frame.monster.hp <= 0.0;
        if killed_this_tick {
            let monster_ehp = (frame.monster.max_hp + frame.monster.max_shield).max(1.0);
            let overkill_ratio = if monster_ehp > 0.0 { dealt / monster_ehp } else { 0.0 };
            let hits_per_sec = d.atk_speed;
            let raw_batch = if
                (hits_per_sec > 10.0 || overkill_ratio >= 2.0)
                    && !frame.monster.is_boss
                    && frame.player.auto_advance
            {
                overkill_ratio as i32
            } else {
                1
            }
            .max(1)
            .min(200);
            let batch_count = if frame.monster.is_boss {
                1
            } else {
                raw_batch.min(CombatResolution::ordinary_stages_left_in_zone(frame.player.stage_index))
            };
            self.resolve_kill(frame, d, batch_count);
        }

        // A kill and a defeat can land in the same tick; the kill wins, so the death path is
        // skipped rather than resetting the floor the reward just advanced.
        if !killed_this_tick && frame.player.hp <= 0.0 {
            self.resolve_death(frame);
        }

        // Timed buffs decay in combat seconds; expired buffs are removed.
        for buff in &mut frame.active_buffs {
            buff.duration_remaining = (buff.duration_remaining - dt).max(0.0);
        }
        frame.active_buffs.retain(|b| b.duration_remaining > 0.0);
    }

        fn resolve_kill(&mut self, frame: &mut Frame, d: crate::core::derived_stats::Derived, batch_count: i32) {
        let monster = frame.monster.clone();
        let count = batch_count.max(1);

        let mut xp_gained = monster.xp_reward.max(1) as i64;
        xp_gained = xp_gained.saturating_mul(d.xp_gain.max(1.0) as i64);
        xp_gained = xp_gained.saturating_mul(count as i64);

        let gold_gained = monster.gold_reward.saturating_mul(count as i64);

        frame.lifetime.total_kills = frame.lifetime.total_kills.saturating_add(count as i64);

        if count > 1 {
            frame.logs.push(self.log("gain", &format!(
                "HIGH-SPEED ENGAGEMENT: x{} {} NEUTRALIZED (+{} CREDITS, +{} XP)",
                count,
                monster.name.to_uppercase(),
                gold_gained,
                xp_gained
            )));
        } else {
            frame.logs.push(self.log("gain", &format!(
                "HOSTILE NEUTRALIZED: {} (+{} CREDITS, +{} XP)",
                monster.name.to_uppercase(),
                gold_gained,
                xp_gained
            )));
        }

        let max_level = 100;
        let mut lvl = frame.player.lvl.max(1).min(max_level);
        let mut xp = if lvl >= max_level {
            0
        } else {
            frame.player.xp.saturating_add(xp_gained)
        };

        #[cfg(test)]
        {
            let _ = (lvl, xp, count);
        }


        let mut levels = 0;
        while lvl < max_level && xp >= crate::core::xp_curves::player_xp_req(lvl) {
            xp -= crate::core::xp_curves::player_xp_req(lvl);
            lvl += 1;
            levels += 1;
        }
        if lvl >= max_level {
            xp = 0;
        }

        let mut player = frame.player.clone();
        player.gold = player.gold.saturating_add(gold_gained);
        player.xp = xp;
        player.lvl = lvl;
        player.kills_in_stage = player.kills_in_stage.saturating_add(count as i32);

        if levels > 0 {
            let mut view_after = frame.view();
            view_after.player = player.clone();
            let after = crate::core::derived_stats::of(&view_after);
            player.hp = after.max_hp;
            player.shield = after.max_shield;
            player.mana = after.max_mana;
            frame.talent.talent_points = crate::core::saturating_math::saturating_add_non_negative_int(frame.talent.talent_points as i64, levels as i64) as i32;
            frame.logs.push(self.log("skill", &format!("PLAYER LEVEL UP: Advanced to Level {}", lvl)));
        }

        if monster.is_boss {
            frame.talent.talent_points = crate::core::saturating_math::saturating_add_non_negative_int(frame.talent.talent_points as i64, (2 * count) as i64) as i32;
        }
        frame.player = player;

        let passive_prof_gain = (10 * monster.lvl as i64).saturating_mul(count as i64);
        let updated_passives: Vec<crate::model::Talent> = frame
            .talent
            .struggle_talents.clone()
            .into_iter()
            .map(|st| {
                if st.rank >= st.max_rank {
                    return st;
                }
                let mut r = st.rank;
                let mut xp = crate::core::saturating_math::saturating_add_non_negative(st.proficiency_xp, passive_prof_gain);
                let mut ranked_up = false;
                loop {
                    let req = crate::core::balance::talent_proficiency_req(r);
                    if r >= st.max_rank || xp < req {
                        break;
                    }
                    xp -= req;
                    r += 1;
                    ranked_up = true;
                }
                if r >= st.max_rank {
                    xp = 0;
                }
                if ranked_up {
                    frame.logs.push(self.log("skill", &format!(
                        "TALENT PROFICIENCY RANK UP: {} reached Rank {}",
                        st.name,
                        r
                    )));
                }
                crate::model::Talent { rank: r, proficiency_xp: xp, ..st }
            })
            .collect();
        frame.talent.struggle_talents = updated_passives;

        let bone_mult = 1.0 + 0.25 * frame
            .necro
            .upgrades
            .iter()
            .find(|u| u.id == "necro_harvest")
            .map(|u| u.rank)
            .unwrap_or(0) as f64;
        let bone_roll: i64 = {
            use rand::Rng;
            rand::thread_rng().gen_range(1..4_i64)
        };
        let bones = (((bone_roll as f64) * bone_mult) as i64).max(1).saturating_mul(count as i64);
        frame.necro.bone_essence = frame.necro.bone_essence.saturating_add(bones);

        if !frame.beasts.beasts.is_empty() {
            let beast_xp_boost = 1.0 + 0.25 * frame
                .beasts
                .upgrades
                .iter()
                .find(|u| u.id == "beast_xp_boost")
                .map(|u| u.rank)
                .unwrap_or(0) as f64;
            let base_beast_combat_xp = (monster.xp_reward.max(1) as f64 * 0.4) as i64;
            let beast_combat_xp = (base_beast_combat_xp as f64 * beast_xp_boost) as i64;
            let beast_combat_xp = beast_combat_xp.max(1).saturating_mul(count as i64);
            let any_beast_leveled = self.level_beasts(frame, beast_combat_xp);
            let taming_max_level = 100;
            let mut taming_lvl = frame.beasts.lvl.max(1).min(taming_max_level);
            let mut taming_xp = if taming_lvl >= taming_max_level {
                0
            } else {
                crate::core::saturating_math::saturating_add_non_negative(frame.beasts.xp, (beast_combat_xp / 2).max(1))
            };
            frame.beasts.xp = taming_xp;
            while taming_lvl < taming_max_level && taming_xp >= crate::core::balance::skill_xp_req(taming_lvl) {
                taming_xp -= crate::core::balance::skill_xp_req(taming_lvl);
                taming_lvl += 1;
            }
            if taming_lvl >= taming_max_level {
                taming_xp = 0;
            }
            frame.beasts.lvl = taming_lvl;
            frame.beasts.xp = taming_xp;
            if any_beast_leveled {
                frame.logs.push(self.log("skill", "COMPANION SURGE: Active beasts gained combat XP and leveled up!"));
            }
        }

        if !frame.necro.army.is_empty() {
            let necro_xp_boost = 1.0 + 0.25 * frame
                .necro
                .upgrades
                .iter()
                .find(|u| u.id == "necro_xp_boost")
                .map(|u| u.rank)
                .unwrap_or(0) as f64;
            let base_minion_combat_xp = (monster.xp_reward.max(1) as f64 * 0.35) as i64;
            let minion_combat_xp = (base_minion_combat_xp as f64 * necro_xp_boost) as i64;
            let minion_combat_xp = minion_combat_xp.max(1).saturating_mul(count as i64);
            let any_minion_leveled = self.level_minions(frame, minion_combat_xp);
            let necro_max_level = 100;
            let mut necro_lvl = frame.necro.lvl.max(1).min(necro_max_level);
            let mut necro_xp = if necro_lvl >= necro_max_level {
                0
            } else {
                crate::core::saturating_math::saturating_add_non_negative(frame.necro.xp, (minion_combat_xp / 2).max(1))
            };
            frame.necro.xp = necro_xp;
            while necro_lvl < necro_max_level && necro_xp >= crate::core::balance::skill_xp_req(necro_lvl) {
                necro_xp -= crate::core::balance::skill_xp_req(necro_lvl);
                necro_lvl += 1;
            }
            if necro_lvl >= necro_max_level {
                necro_xp = 0;
            }
            frame.necro.lvl = necro_lvl;
            frame.necro.xp = necro_xp;
            if any_minion_leveled {
                frame.logs.push(self.log("skill", "NECROTIC SURGE: Undead army absorbed combat essence and leveled up!"));
            }
        }

        // Faith grant on kill: Kotlin CombatResolution.grantFaith((boss ? 5L : 1L) * count).
        frame.essence.faith = frame
            .essence
            .faith
            .saturating_add((if monster.is_boss { 5_i64 } else { 1_i64 }).saturating_mul(count as i64));

        // Essence XP grant on kill: Kotlin CombatResolution.grantEssenceXp((boss ? 25L : 5L) * count, frame).
        {
            let essence_xp = if monster.is_boss { 25_i64 } else { 5_i64 };
            let essence_xp = essence_xp.saturating_mul(count as i64);
            let mut essence = frame.essence.clone();
            let max_level = 100;
            let mut lvl = essence.lvl.max(1).min(max_level);
            let mut xp = if lvl >= max_level {
                0
            } else {
                crate::core::saturating_math::saturating_add_non_negative(essence.xp, essence_xp)
            };
            let mut leveled = false;
            while lvl < max_level && xp >= crate::core::balance::skill_xp_req(lvl) {
                xp -= crate::core::balance::skill_xp_req(lvl);
                lvl += 1;
                leveled = true;
            }
            if lvl >= max_level {
                xp = 0;
            }
            essence.lvl = lvl;
            essence.xp = xp;
            if leveled {
                frame.logs.push(self.log("class", &format!("CLASS LEVEL UP: Essence reached Level {}", lvl)));
            }
            frame.essence = essence;
        }

        let stage_tier = crate::core::stage_hierarchy::tier_of(frame.player.stage_index);
        crate::engine::loot_system::roll_tame(frame, &monster, d.tame_chance);
        let _equip_dropped = crate::engine::loot_system::roll_loot(frame, d.loot_chance, count);
        if monster.is_boss {
            crate::engine::loot_system::grant_trophy(frame, stage_tier);
        }
        self.grant_slayer_progress(frame, count);
        self.advance_stage(frame, &monster, if monster.is_boss { 1 } else { count });
        if frame.base.automation.auto_merge_beasts {
            crate::engine::loot_system::auto_merge_beasts(frame);
        }
        frame.invalidate_derived();
    }

    /// Kotlin CombatResolution.spawnFor: floor spawn from current combat power so adaptive
    /// difficulty applies to advance, retreat and respawn alike.
    fn spawn_for(frame: &Frame, stage_index: i32) -> crate::model::Monster {
        let view = frame.view();
        let d = crate::core::derived_stats::of(&view);
        let dps = combat_math::dps_total(&view, &d);
        let power = combat_math::player_power(&d, dps);
        crate::core::balance::generate_monster_for_stage(stage_index, power)
    }

    /// Kotlin CombatResolution.advanceStage.
    fn advance_stage(&mut self, frame: &mut Frame, monster: &crate::model::Monster, cleared: i32) {
        use crate::core::stage_hierarchy::Tier;
        let clear_count = cleared.max(1);
        let start_stage = frame.player.stage_index;
        let start_tier = crate::core::stage_hierarchy::tier_of(start_stage);
        let last_cleared = (start_stage + clear_count - 1).min(crate::core::balance::MAX_STAGE);
        let previous_max = frame.player.max_stage_index;
        let next_stage = (last_cleared + 1).min(crate::core::balance::MAX_STAGE);

        if start_tier.is_boss() && start_stage >= previous_max {
            let reward: i64 = match start_tier {
                Tier::ZoneBoss => 5,
                Tier::SectorGuardian => 15,
                Tier::FloorGuardian => 50,
                Tier::Encounter => 0,
            };
            if reward > 0 {
                frame.player.diamonds = frame.player.diamonds.saturating_add(reward);
                frame.logs.push(self.log(
                    "milestone",
                    &format!(
                        "DIAMONDS EARNED: +{} for a {} first clear.",
                        reward,
                        start_tier.label()
                    ),
                ));
            }
        }

        if next_stage > previous_max {
            let unlocked = crate::core::stage_hierarchy::position(next_stage);
            frame.logs.push(self.log(
                "milestone",
                &format!(
                    "PROGRESS UNLOCKED: Floor {} / Sector {} / Zone {} / Encounter {}.",
                    unlocked.floor,
                    unlocked.sector,
                    unlocked.zone,
                    unlocked.encounter_code()
                ),
            ));
            if start_tier.is_boss() {
                frame.logs.push(self.log(
                    "milestone",
                    &format!(
                        "{} DEFEATED: {} neutralized.",
                        start_tier.label(),
                        monster.name.to_uppercase()
                    ),
                ));
            }
        }

        let destination = if frame.player.auto_advance {
            next_stage
        } else {
            start_stage
        };
        frame.player.stage_index = destination;
        frame.player.max_stage_index = previous_max.max(next_stage);
        frame.player.kills_in_stage = 0;
        frame.player.failures_in_row = 0;
        frame.respawn_gap = crate::core::balance::RESPAWN_GAP_SECONDS;
        frame.invalidate_derived();
        frame.monster = Self::spawn_for(frame, destination);
    }

    /// Kotlin CombatResolution.resolveDeath.
    pub fn resolve_death(&mut self, frame: &mut Frame) {
        let player = frame.player.clone();
        let failures = player.failures_in_row + 1;
        frame.lifetime.defeats = frame.lifetime.defeats.saturating_add(1);
        frame.logs.push(self.log(
            "combat",
            "SYSTEMS REBOOTING: Hull compromised. Initializing emergency stasis.",
        ));

        let mut stage = player.stage_index;
        let mut new_failures = failures;
        if failures >= crate::core::balance::RETREAT_FAILURE_THRESHOLD && player.stage_index > 1 {
            stage = player.stage_index - 1;
            new_failures = 0;
            let retreat = crate::core::stage_hierarchy::position(stage);
            frame.logs.push(self.log(
                "system",
                &format!(
                    "RETREAT PROTOCOL ENGAGED: falling back to Floor {} / Sector {} / Zone {} / Encounter {}.",
                    retreat.floor,
                    retreat.sector,
                    retreat.zone,
                    retreat.encounter_code()
                ),
            ));
        }

        frame.player.hp = 0.0;
        frame.player.recover_left = crate::core::balance::RECOVERY_SECONDS;
        frame.player.failures_in_row = new_failures;
        frame.player.stage_index = stage;
        frame.player.kills_in_stage = 0;
        frame.respawn_gap = 0.0;
        frame.invalidate_derived();
        frame.monster = Self::spawn_for(frame, stage);
    }

    /// Kotlin CombatResolution.grantSlayerProgress: every open task advances on each kill;
    /// a finished task pays its rewards, banks a reroll and is refilled at once.
    fn grant_slayer_progress(&mut self, frame: &mut Frame, count: i32) {
        use rand::Rng;
        let mut rng = rand::thread_rng();
        let view0 = frame.view();
        let tasks = crate::core::slayer_math::ensure_tasks(&view0, &frame.slayer.tasks, &mut rng);
        let mut new_tasks = Vec::with_capacity(tasks.len());
        for mut task in tasks {
            if task.is_completed {
                new_tasks.push(task);
                continue;
            }
            let kills = task.current_kills.saturating_add(count);
            if kills < task.required_kills {
                task.current_kills = kills;
                new_tasks.push(task);
                continue;
            }
            frame.player.gold = frame.player.gold.saturating_add(task.reward_gold);
            frame.player.diamonds = frame.player.diamonds.saturating_add(task.reward_diamonds);
            frame.slayer.slayer_points = frame.slayer.slayer_points.saturating_add(task.reward_points);
            frame.slayer.reroll_charges = (frame.slayer.reroll_charges
                + crate::core::slayer_math::REROLL_CHARGES_PER_COMPLETION)
                .min(5);
            frame.slayer.reroll_streak = 0;
            frame.essence.faith = frame.essence.faith.saturating_add(task.reward_faith);
            frame.necro.bone_essence = frame.necro.bone_essence.saturating_add(task.reward_bones);

            let tier_rank = crate::core::tier_config::rank_of(&task.tier).max(0);
            let xp_earned = crate::core::slayer_math::contract_xp(tier_rank);
            let mut slvl = frame.slayer.lvl.clamp(1, 100);
            let mut sxp = if slvl >= 100 {
                0
            } else {
                crate::core::saturating_add_non_negative(frame.slayer.xp, xp_earned)
            };
            while slvl < 100 && sxp >= crate::core::xp_curves::slayer_xp_req(slvl) {
                sxp -= crate::core::xp_curves::slayer_xp_req(slvl);
                slvl += 1;
                frame.logs.push(self.log(
                    "class",
                    &format!("CLASS LEVEL UP: Slayer reached Level {}!", slvl),
                ));
            }
            if slvl >= 100 {
                sxp = 0;
            }
            frame.slayer.lvl = slvl;
            frame.slayer.xp = sxp;

            let mut bonus_desc = String::new();
            if task.reward_diamonds > 0 {
                bonus_desc.push_str(&format!(", +{} DIA", task.reward_diamonds));
            }
            if task.reward_faith > 0 {
                bonus_desc.push_str(&format!(", +{} FAITH", task.reward_faith));
            }
            if task.reward_bones > 0 {
                bonus_desc.push_str(&format!(", +{} BONE", task.reward_bones));
            }
            frame.logs.push(self.log(
                "milestone",
                &format!(
                    "SLAYER CONTRACT COMPLETE [{}]: {} (+{} CR, +{} PTS{})",
                    task.tier, task.target_name, task.reward_gold, task.reward_points, bonus_desc
                ),
            ));
            frame.lifetime.slayer_missions = frame.lifetime.slayer_missions.saturating_add(1);

            let view = frame.view();
            let fresh = crate::core::slayer_math::new_task(&view, &task.id, None, 0, false, &mut rng);
            new_tasks.push(fresh);
        }
        frame.slayer.tasks = new_tasks;
        frame.slayer.current_task = frame.slayer.tasks.first().cloned().unwrap_or_default();
    }

    fn level_beasts(&mut self, frame: &mut Frame, beast_combat_xp: i64) -> bool {
        let max_level = 100;
        let mut any_leveled = false;
        let updated_beasts: Vec<crate::model::Beast> = {
            let beasts = frame.beasts.beasts.clone();
            beasts
                .into_iter()
                .map(|beast| {
                    let current = beast.clone();
                    if current.lvl >= max_level {
                        return current;
                    }
                    let mut b_lvl = current.lvl;
                    let mut b_xp = crate::core::saturating_math::saturating_add_non_negative(current.xp, beast_combat_xp);
                    let mut leveled = false;
                    while b_lvl < max_level && b_xp >= crate::core::xp_curves::beast_xp(b_lvl) {
                        b_xp -= crate::core::xp_curves::beast_xp(b_lvl);
                        b_lvl += 1;
                        leveled = true;
                        any_leveled = true;
                    }
                    if b_lvl >= max_level {
                        b_xp = 0;
                    }
                    if leveled {
                        let base_dps = current.dps / (1.0 + 0.10 * (current.lvl - 1) as f64).max(1.0);
                        let base_hp = current.max_hp / (1.0 + 0.12 * (current.lvl - 1) as f64).max(1.0);
                        let new_dps = base_dps * (1.0 + 0.10 * (b_lvl - 1) as f64);
                        let new_hp = base_hp * (1.0 + 0.12 * (b_lvl - 1) as f64);
                        crate::model::Beast {
                            lvl: b_lvl,
                            xp: b_xp,
                            dps: new_dps,
                            max_hp: new_hp,
                            hp: new_hp,
                            ..current
                        }
                    } else {
                        crate::model::Beast { xp: b_xp, ..current }
                    }
                })
                .collect()
        };
        frame.beasts.beasts = updated_beasts;
        any_leveled
    }

    fn level_minions(&mut self, frame: &mut Frame, minion_combat_xp: i64) -> bool {
        let max_level = 100;
        let mut any_leveled = false;
        let updated_army: Vec<crate::model::Minion> = {
            let army = frame.necro.army.clone();
            army
                .into_iter()
                .map(|minion| {
                    let current = minion.clone();
                    if current.lvl >= max_level {
                        return current;
                    }
                    let mut m_lvl = current.lvl;
                    let mut m_xp = crate::core::saturating_math::saturating_add_non_negative(current.xp, minion_combat_xp);
                    let mut leveled = false;
                    while m_lvl < max_level && m_xp >= crate::core::xp_curves::minion_xp(m_lvl) {
                        m_xp -= crate::core::xp_curves::minion_xp(m_lvl);
                        m_lvl += 1;
                        leveled = true;
                        any_leveled = true;
                    }
                    if m_lvl >= max_level {
                        m_xp = 0;
                    }
                    if leveled {
                        let base_dps = 3.0;
                        let base_soak = 5.0;
                        let new_dps = base_dps * (1.0 + 0.08 * (m_lvl - 1) as f64);
                        let new_soak = base_soak * (1.0 + 0.10 * (m_lvl - 1) as f64);
                        crate::model::Minion {
                            lvl: m_lvl,
                            xp: m_xp,
                            dps: new_dps,
                            soak: new_soak,
                            ..current
                        }
                    } else {
                        crate::model::Minion { xp: m_xp, ..current }
                    }
                })
                .collect()
        };
        frame.necro.army = updated_army;
        any_leveled
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::{GameState, Monster, PlayerState};

    fn minimal_state() -> GameState {
        GameState {
            meta: crate::model::SaveMeta::default(),
            lifetime: crate::model::LifetimeStats::default(),
            player: PlayerState {
                lvl: 1,
                hp: 100.0,
                shield: 25.0,
                ..PlayerState::default()
            },
            monster: Monster {
                hp: 80.0,
                max_hp: 80.0,
                shield: 20.0,
                max_shield: 20.0,
                damage: 10.0,
                armor: 0.0,
                ..Monster::default()
            },
            beasts: crate::model::BeastTamingState::default(),
            necro: crate::model::NecromancyState::default(),
            essence: crate::model::EssenceState::default(),
            slayer: crate::model::SlayerState::default(),
            talent: crate::model::TalentState::default(),
            harvest: crate::model::HarvestState::default(),
            armory: crate::model::ArmoryState::default(),
            forge: crate::model::ForgeState::default(),
            training: crate::model::TrainingState::default(),
            quests: crate::model::QuestState::default(),
            automation: crate::model::AutomationSettings::default(),
            display: crate::model::DisplaySettings::default(),
            promotion: crate::model::PromotionState::default(),
            potion_settings: crate::model::PotionSettings::default(),
            active_buffs: vec![],
            daily_login: crate::model::DailyLoginState::default(),
            dev: crate::model::DevSettings::default(),
            inventory: vec![],
            logs: vec![],
            pending_offline_loot: None,
            pending_craft_celebration: None,
            achievements: vec![],
            achievement_progress_start: 0,
        }
    }

    #[test]
    fn split_damage_absorbs_shield_first() {
        let split = split_damage(20.0, 100.0, 30.0);
        assert!((split.shield - 0.0).abs() < 1e-9);
        assert!((split.hp - 90.0).abs() < 1e-9);
    }

    #[test]
    fn split_damage_leaves_hp_when_shield_tallies_out() {
        let split = split_damage(10.0, 50.0, 5.0);
        assert!((split.shield - 5.0).abs() < 1e-9);
        assert!((split.hp - 50.0).abs() < 1e-9);
    }

    #[test]
    fn split_damage_does_not_go_below_zero() {
        let split = split_damage(0.0, 10.0, 50.0);
        assert!((split.shield - 0.0).abs() < 1e-9);
        assert!((split.hp - 0.0).abs() < 1e-9);
    }

    #[allow(dead_code)]
    fn _used_only_to_keep_minimal_state_in_test_scope() {
        let _ = minimal_state;
    }
}
