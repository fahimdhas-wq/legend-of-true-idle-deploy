// core/DailyLogin.ts — TS port of Kotlin DailyLoginDetector + DailyRewardCatalog.

import type { DailyLoginState } from "../model/GameState";

export const SPRINT_DAYS = 7;
export const CALENDAR_DAYS = 30;

export interface DailyReward {
  day: number;
  gold: number;
  diamonds: number;
  faith: number;
  bones: number;
  potionName: string;
  potionCount: number;
  title: string;
}

const reward = (day: number, gold: number, diamonds: number, title: string,
  extra: Partial<DailyReward> = {}): DailyReward => ({
  day, gold, diamonds, faith: 0, bones: 0, potionName: "", potionCount: 0, title, ...extra,
});

export const SPRINT_7_REWARDS: DailyReward[] = [
  reward(1, 100_000_000, 100_000, "Vanguard Starter"),
  reward(2, 500_000_000, 250_000, "Recon Bounty"),
  reward(3, 2_500_000_000, 750_000, "War Chest"),
  reward(4, 15_000_000_000, 2_500_000, "Sector Cache"),
  reward(5, 80_000_000_000, 10_000_000, "Strike Fund"),
  reward(6, 350_000_000_000, 35_000_000, "Armory Reserve"),
  reward(7, 1_000_000_000_000, 100_000_000, "Apex Grand Jackpot"),
];

export const CALENDAR_30_REWARDS: DailyReward[] = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  if (day === 7) return reward(7, 100_000_000_000, 15_000_000, "Week 1 Imperial Cache", { faith: 1_000_000, bones: 1_000_000, potionName: "Vitality Elixir", potionCount: 50 });
  if (day === 14) return reward(14, 500_000_000_000, 50_000_000, "Fortnight Sovereign Treasury", { faith: 3_000_000, bones: 3_000_000, potionName: "Moonshade Concoction", potionCount: 75 });
  if (day === 21) return reward(21, 1_500_000_000_000, 150_000_000, "Three-Week Royal Bounty", { faith: 7_500_000, bones: 7_500_000, potionName: "Sacred Lotus Ambrosia", potionCount: 100 });
  if (day === 30) return reward(30, 10_000_000_000_000, 1_000_000_000, "Apex Grandmaster Trove", { faith: 20_000_000, bones: 20_000_000, potionName: "Worldtree Dew", potionCount: 200 });
  let gold: number;
  if (day < 7) gold = 100_000_000 * day * day;
  else if (day < 14) gold = 10_000_000_000 + (day - 7) * 40_000_000_000;
  else if (day < 21) gold = 150_000_000_000 + (day - 14) * 120_000_000_000;
  else gold = 1_000_000_000_000 + (day - 21) * 800_000_000_000;
  let dia: number;
  if (day < 7) dia = 100_000 + (day - 1) * 150_000;
  else if (day < 14) dia = 1_500_000 + (day - 7) * 3_000_000;
  else if (day < 21) dia = 25_000_000 + (day - 14) * 15_000_000;
  else dia = 100_000_000 + (day - 21) * 80_000_000;
  const faith = 100_000 + day * 150_000;
  const bones = 100_000 + day * 150_000;
  const potion: [string, number] = day % 5 === 0 ? ["Vitality Elixir", 25]
    : day % 5 === 1 ? ["Mana Infusion Tonic", 25]
    : day % 5 === 2 ? ["Moonshade Concoction", 30]
    : day % 5 === 3 ? ["Sacred Lotus Ambrosia", 30]
    : ["Worldtree Dew", 20];
  return reward(day, gold, dia, `Day ${day} Royal Supply`, {
    faith, bones, potionName: potion[0], potionCount: potion[1],
  });
});

export function nextSprintDay(daily: DailyLoginState): number {
  return daily.sprint7ClaimedDays >= SPRINT_DAYS ? 1 : daily.sprint7ClaimedDays + 1;
}

export function nextCalendarDay(daily: DailyLoginState): number {
  return daily.calendar30ClaimedDays >= CALENDAR_DAYS ? 1 : daily.calendar30ClaimedDays + 1;
}

/** Local calendar epoch day (days since 1970-01-01 in the user's timezone). */
export function currentEpochDay(nowMs: number = Date.now()): number {
  const offsetMs = -new Date(nowMs).getTimezoneOffset() * 60_000;
  return Math.floor((nowMs + offsetMs) / 86_400_000);
}

export function msUntilNextDay(nowMs: number = Date.now()): number {
  const d = new Date(nowMs);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, next.getTime() - nowMs);
}

export function formatCountdown(ms: number): string {
  const totalSecs = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSecs / 3600);
  const minutes = Math.floor((totalSecs % 3600) / 60);
  const seconds = totalSecs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
}

export function canClaimSprint(daily: DailyLoginState, nowMs: number = Date.now()): boolean {
  return daily.lastSprintClaimEpochDay !== currentEpochDay(nowMs);
}

export function canClaimCalendar(daily: DailyLoginState, nowMs: number = Date.now()): boolean {
  return daily.lastCalendarClaimEpochDay !== currentEpochDay(nowMs);
}

export function hasAnyUnclaimedReward(daily: DailyLoginState, nowMs: number = Date.now()): boolean {
  return canClaimSprint(daily, nowMs) || canClaimCalendar(daily, nowMs);
}
