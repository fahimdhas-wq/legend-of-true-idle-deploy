// core/QuestCatalog.ts — TS port of Kotlin core/QuestCatalog.kt (24 quests, 4 boards)

export type QuestPeriod = "DAILY" | "WEEKLY" | "MONTHLY" | "REPEATED";
export const QuestPeriod = {
  DAILY: "DAILY" as QuestPeriod,
  WEEKLY: "WEEKLY" as QuestPeriod,
  MONTHLY: "MONTHLY" as QuestPeriod,
  REPEATED: "REPEATED" as QuestPeriod,
} as const;
export function periodLabel(p: QuestPeriod): string {
  return p;
}

export interface QuestDefinition {
  id: string;
  title: string;
  desc: string;
  period: QuestPeriod;
  metric: string;
  target: number;
  rewardGold: number;
  rewardDiamonds: number;
}

const q = (
  id: string, title: string, desc: string, period: QuestPeriod, metric: string,
  target: number, rewardGold: number, rewardDiamonds: number,
): QuestDefinition => ({ id, title, desc, period, metric, target, rewardGold, rewardDiamonds });

export const DAILY: QuestDefinition[] = [
  q("qd_purge_250", "Sector Purge", "Defeat 250 sector hostiles.", "DAILY", "kills", 250, 2_500_000, 250),
  q("qd_ore_40", "Ore Detail", "Extract 40 ores from mining veins.", "DAILY", "ores", 40, 1_500_000, 150),
  q("qd_herb_40", "Herb Detail", "Harvest 40 medicinal herbs.", "DAILY", "herbs", 40, 1_500_000, 150),
  q("qd_contract_5", "Guild Shift", "Complete 5 Slayer contracts.", "DAILY", "slayerMissions", 5, 3_000_000, 300),
  q("qd_breed_2", "Genesis Sampling", "Tame 2 companion beasts.", "DAILY", "beasts", 2, 2_000_000, 200),
  q("qd_floor_3", "Forward Push", "Unlock 3 new sectors.", "DAILY", "maxFloor", 3, 4_000_000, 400),
];

export const WEEKLY: QuestDefinition[] = [
  q("qw_kills_2500", "Weekly Attrition", "Defeat 2,500 sector hostiles.", "WEEKLY", "kills", 2500, 40_000_000, 2000),
  q("qw_ore_500", "Bulk Extraction", "Extract 500 ores.", "WEEKLY", "ores", 500, 25_000_000, 1200),
  q("qw_forge_25", "Production Quota", "Forge 25 equipment pieces.", "WEEKLY", "forged", 25, 30_000_000, 1500),
  q("qw_contract_40", "Guild Week", "Complete 40 Slayer contracts.", "WEEKLY", "slayerMissions", 40, 50_000_000, 2500),
  q("qw_floor_15", "Deep Advance", "Unlock 15 new sectors.", "WEEKLY", "maxFloor", 15, 60_000_000, 3000),
  q("qw_play_3600", "Field Hours", "Spend 1 hour of active play.", "WEEKLY", "playSeconds", 3600, 20_000_000, 1000),
];

export const MONTHLY: QuestDefinition[] = [
  q("qm_kills_25000", "Monthly Carnage", "Defeat 25,000 sector hostiles.", "MONTHLY", "kills", 25000, 750_000_000, 20000),
  q("qm_forge_200", "Industrial Month", "Forge 200 equipment pieces.", "MONTHLY", "forged", 200, 500_000_000, 15000),
  q("qm_brew_200", "Alchemy Month", "Brew 200 potions.", "MONTHLY", "brewed", 200, 500_000_000, 15000),
  q("qm_promo_3", "Career Ascent", "Earn 3 promotion ranks.", "MONTHLY", "promotions", 3, 900_000_000, 25000),
  q("qm_contract_500", "Guild Dynasty", "Complete 500 Slayer contracts.", "MONTHLY", "slayerMissions", 500, 1_000_000_000, 30000),
  q("qm_floor_60", "Sector Sovereignty", "Unlock 60 new sectors.", "MONTHLY", "maxFloor", 60, 1_200_000_000, 35000),
];

export const REPEATED: QuestDefinition[] = [
  q("qr_kills_100", "Bounty Loop", "Defeat 100 hostiles. Repeatable.", "REPEATED", "kills", 100, 500_000, 50),
  q("qr_ore_100", "Ore Circuit", "Extract 100 ores. Repeatable.", "REPEATED", "ores", 100, 350_000, 35),
  q("qr_herb_100", "Herb Circuit", "Harvest 100 herbs. Repeatable.", "REPEATED", "herbs", 100, 350_000, 35),
  q("qr_forge_10", "Forge Cycle", "Forge 10 equipment pieces. Repeatable.", "REPEATED", "forged", 10, 600_000, 60),
  q("qr_contract_10", "Contract Cycle", "Complete 10 Slayer contracts. Repeatable.", "REPEATED", "slayerMissions", 10, 800_000, 80),
  q("qr_reroll_25", "Guild Favour", "Reroll 25 Slayer contracts. Repeatable.", "REPEATED", "rerolls", 25, 400_000, 40),
];

export const ALL: QuestDefinition[] = [...DAILY, ...WEEKLY, ...MONTHLY, ...REPEATED];
const BY_ID = new Map<string, QuestDefinition>(ALL.map(d => [d.id, d]));

export function byId(id: string): QuestDefinition | undefined {
  return BY_ID.get(id);
}

export function forPeriod(period: QuestPeriod): QuestDefinition[] {
  switch (period) {
    case "DAILY": return DAILY;
    case "WEEKLY": return WEEKLY;
    case "MONTHLY": return MONTHLY;
    case "REPEATED": return REPEATED;
  }
}

/** Local epoch day, same as Kotlin DailyLoginDetector.currentEpochDay. */
export function currentEpochDay(nowMs: number = Date.now()): number {
  const d = new Date(nowMs);
  return Math.floor((nowMs - d.getTimezoneOffset() * 60000) / 86400000);
}

export function periodKey(period: QuestPeriod, nowMs: number, epochDay: number): string {
  switch (period) {
    case "DAILY": return `D${epochDay}`;
    case "WEEKLY": return `W${Math.floor(epochDay / 7)}`;
    case "MONTHLY": {
      const d = new Date(nowMs);
      return `M${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    }
    case "REPEATED": return "R";
  }
}
