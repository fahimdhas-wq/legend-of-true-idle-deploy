// core/daily_login.rs — Rust port of Kotlin DailyLoginDetector + DailyRewardCatalog.

use crate::model::DailyLoginState;

pub const SPRINT_DAYS: i32 = 7;
pub const CALENDAR_DAYS: i32 = 30;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct DailyReward {
    pub day: i32,
    pub gold: i64,
    pub diamonds: i64,
    pub faith: i64,
    pub bones: i64,
    pub potion_name: &'static str,
    pub potion_count: i32,
    pub title: &'static str,
}

const fn r(day: i32, gold: i64, diamonds: i64, title: &'static str) -> DailyReward {
    DailyReward { day, gold, diamonds, faith: 0, bones: 0, potion_name: "", potion_count: 0, title }
}

pub const SPRINT_7_REWARDS: [DailyReward; 7] = [
    r(1, 100_000_000, 100_000, "Vanguard Starter"),
    r(2, 500_000_000, 250_000, "Recon Bounty"),
    r(3, 2_500_000_000, 750_000, "War Chest"),
    r(4, 15_000_000_000, 2_500_000, "Sector Cache"),
    r(5, 80_000_000_000, 10_000_000, "Strike Fund"),
    r(6, 350_000_000_000, 35_000_000, "Armory Reserve"),
    r(7, 1_000_000_000_000, 100_000_000, "Apex Grand Jackpot"),
];

/// Kotlin CALENDAR_30_REWARDS: (1..30).map { ... } with fixed days 7, 14, 21, 30.
pub fn calendar_30_reward(day: i32) -> DailyReward {
    match day {
        7 => DailyReward { day: 7, gold: 100_000_000_000, diamonds: 15_000_000, faith: 1_000_000, bones: 1_000_000, potion_name: "Vitality Elixir", potion_count: 50, title: "Week 1 Imperial Cache" },
        14 => DailyReward { day: 14, gold: 500_000_000_000, diamonds: 50_000_000, faith: 3_000_000, bones: 3_000_000, potion_name: "Moonshade Concoction", potion_count: 75, title: "Fortnight Sovereign Treasury" },
        21 => DailyReward { day: 21, gold: 1_500_000_000_000, diamonds: 150_000_000, faith: 7_500_000, bones: 7_500_000, potion_name: "Sacred Lotus Ambrosia", potion_count: 100, title: "Three-Week Royal Bounty" },
        30 => DailyReward { day: 30, gold: 10_000_000_000_000, diamonds: 1_000_000_000, faith: 20_000_000, bones: 20_000_000, potion_name: "Worldtree Dew", potion_count: 200, title: "Apex Grandmaster Trove" },
        d => {
            let gold: i64 = if d < 7 {
                100_000_000 * (d as i64) * (d as i64)
            } else if d < 14 {
                10_000_000_000 + (d as i64 - 7) * 40_000_000_000
            } else if d < 21 {
                150_000_000_000 + (d as i64 - 14) * 120_000_000_000
            } else {
                1_000_000_000_000 + (d as i64 - 21) * 800_000_000_000
            };
            let dia: i64 = if d < 7 {
                100_000 + (d as i64 - 1) * 150_000
            } else if d < 14 {
                1_500_000 + (d as i64 - 7) * 3_000_000
            } else if d < 21 {
                25_000_000 + (d as i64 - 14) * 15_000_000
            } else {
                100_000_000 + (d as i64 - 21) * 80_000_000
            };
            let faith = 100_000 + d as i64 * 150_000;
            let bones = faith;
            let (potion_name, potion_count) = match d % 5 {
                0 => ("Vitality Elixir", 25),
                1 => ("Mana Infusion Tonic", 25),
                2 => ("Moonshade Concoction", 30),
                3 => ("Sacred Lotus Ambrosia", 30),
                _ => ("Worldtree Dew", 20),
            };
            // "Day N Royal Supply" cannot be const; use a static match table instead.
            const TITLES: [&str; 31] = [
                "", "Day 1 Royal Supply", "Day 2 Royal Supply", "Day 3 Royal Supply", "Day 4 Royal Supply",
                "Day 5 Royal Supply", "Day 6 Royal Supply", "Day 7 Royal Supply", "Day 8 Royal Supply",
                "Day 9 Royal Supply", "Day 10 Royal Supply", "Day 11 Royal Supply", "Day 12 Royal Supply",
                "Day 13 Royal Supply", "Day 14 Royal Supply", "Day 15 Royal Supply", "Day 16 Royal Supply",
                "Day 17 Royal Supply", "Day 18 Royal Supply", "Day 19 Royal Supply", "Day 20 Royal Supply",
                "Day 21 Royal Supply", "Day 22 Royal Supply", "Day 23 Royal Supply", "Day 24 Royal Supply",
                "Day 25 Royal Supply", "Day 26 Royal Supply", "Day 27 Royal Supply", "Day 28 Royal Supply",
                "Day 29 Royal Supply", "Day 30 Royal Supply",
            ];
            let title = TITLES.get(d as usize).copied().unwrap_or("Royal Supply");
            DailyReward { day: d, gold, diamonds: dia, faith, bones, potion_name, potion_count, title }
        }
    }
}

pub fn next_sprint_day(daily: &DailyLoginState) -> i32 {
    if daily.sprint7_claimed_days >= SPRINT_DAYS { 1 } else { daily.sprint7_claimed_days + 1 }
}

pub fn next_calendar_day(daily: &DailyLoginState) -> i32 {
    if daily.calendar30_claimed_days >= CALENDAR_DAYS { 1 } else { daily.calendar30_claimed_days + 1 }
}

/// UTC epoch day. Kotlin uses the local timezone offset; Rust has no timezone database yet.
pub fn current_epoch_day(now_ms: i64) -> i64 {
    now_ms.div_euclid(86_400_000)
}

pub fn can_claim_sprint(daily: &DailyLoginState, now_ms: i64) -> bool {
    daily.last_sprint_claim_epoch_day != current_epoch_day(now_ms)
}

pub fn can_claim_calendar(daily: &DailyLoginState, now_ms: i64) -> bool {
    daily.last_calendar_claim_epoch_day != current_epoch_day(now_ms)
}

pub fn has_any_unclaimed_reward(daily: &DailyLoginState, now_ms: i64) -> bool {
    can_claim_sprint(daily, now_ms) || can_claim_calendar(daily, now_ms)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn reward_tables_match_kotlin() {
        assert_eq!(SPRINT_7_REWARDS.len(), 7);
        assert_eq!(SPRINT_7_REWARDS[0].gold, 100_000_000);
        assert_eq!(SPRINT_7_REWARDS[6].diamonds, 100_000_000);
        let c = calendar_30_reward(30);
        assert_eq!(c.gold, 10_000_000_000_000);
        assert_eq!(c.potion_name, "Worldtree Dew");
        let d10 = calendar_30_reward(10);
        assert_eq!(d10.gold, 10_000_000_000 + 3 * 40_000_000_000);
        assert_eq!(d10.diamonds, 1_500_000 + 3 * 3_000_000);
        assert_eq!(d10.potion_name, "Vitality Elixir");
        assert_eq!(d10.potion_count, 25);
        assert_eq!(d10.title, "Day 10 Royal Supply");
        let d1 = calendar_30_reward(1);
        assert_eq!(d1.title, "Day 1 Royal Supply");
        assert_eq!(d1.potion_name, "Mana Infusion Tonic");
    }

    #[test]
    fn next_day_wraps_after_finished_track() {
        let mut d = DailyLoginState::default();
        assert_eq!(next_sprint_day(&d), 1);
        d.sprint7_claimed_days = 6;
        assert_eq!(next_sprint_day(&d), 7);
        d.sprint7_claimed_days = 7;
        assert_eq!(next_sprint_day(&d), 1);
        d.calendar30_claimed_days = 30;
        assert_eq!(next_calendar_day(&d), 1);
        d.calendar30_claimed_days = 29;
        assert_eq!(next_calendar_day(&d), 30);
    }

    #[test]
    fn claim_gate_blocks_same_day_only() {
        let d = DailyLoginState::default();
        assert!(can_claim_sprint(&d, 0));
        let mut claimed = d.clone();
        claimed.last_sprint_claim_epoch_day = current_epoch_day(0);
        assert!(!can_claim_sprint(&claimed, 12_000));
        assert!(can_claim_sprint(&claimed, 86_400_000));
    }
}
