// DevPanelGearQuestsTabs.ts — GEAR and QUESTS boards.
// Port of Kotlin `DevPanelQuestTabs.kt` (gear generation + quest boards).
import * as TierConfig from "../../../core/TierConfig";
import { SLOT_BLADE, SLOT_NODE_I, SLOT_NODE_II, SLOT_RIFLE, SLOT_VEST, SLOT_VISOR, } from "../../../core/SlotRules";
import { devAccents, devActionGridHTML, devReadoutHTML, devSectionTitleHTML, } from "./DevPanelChrome";
export function devGearTabHTML(state, devQty) {
    const maxTier = TierConfig.size();
    const maxTierId = TierConfig.forOrdinal(maxTier).id;
    const topBandStart = Math.max(1, maxTier - Math.floor(maxTier / 10));
    const gearSpawns = [
        { label: "SPAWN T1 RIFLE (★0)", slot: SLOT_RIFLE, tier: 1, stars: 0 },
        { label: "SPAWN T5 RIFLE (★3)", slot: SLOT_RIFLE, tier: 5, stars: 3 },
        { label: `SPAWN ${maxTierId} RIFLE (★3)`, slot: SLOT_RIFLE, tier: maxTier, stars: 3 },
        { label: `SPAWN ${maxTierId} BLADE (★3)`, slot: SLOT_BLADE, tier: maxTier, stars: 3 },
        { label: `SPAWN ${maxTierId} VEST (★3)`, slot: SLOT_VEST, tier: maxTier, stars: 3 },
        { label: `SPAWN ${maxTierId} VISOR (★3)`, slot: SLOT_VISOR, tier: maxTier, stars: 3 },
        { label: `SPAWN ${maxTierId} NODE I (★3)`, slot: SLOT_NODE_I, tier: maxTier, stars: 3 },
        { label: `SPAWN ${maxTierId} NODE II (★3)`, slot: SLOT_NODE_II, tier: maxTier, stars: 3 },
    ].map(spawn => ({
        ...spawn,
        label: spawn.label,
        action: "generate-custom-equipment",
        params: {
            "dev-slot": spawn.slot,
            "dev-tier": spawn.tier,
            "dev-stars": spawn.stars,
            "dev-count": devQty,
        },
    }));
    return `
    ${devSectionTitleHTML("EQUIPMENT GENERATION & SUITES")}
    ${devActionGridHTML([
        { label: `EQUIP ALL ${maxTierId} GEAR (★3)`, action: "grant-max-tier-gear" },
        { label: "EQUIP T5 STARTER KIT", action: "grant-starter-gear-set" },
        { label: `RANDOM TOP-TIER GEAR (T${topBandStart}-${maxTier})`, action: "grant-random-epic-gear" },
        { label: "SELL ALL UNEQUIPPED GEAR", action: "sell-all-junk" },
        { label: "DISMANTLE ALL UNEQUIPPED", action: "dismantle-all-unequipped" },
        { label: "CLEAR UNEQUIPPED INVENTORY", action: "clear-unequipped-inventory" },
    ], { accent: devAccents.gold })}

    ${devSectionTitleHTML(`INSTANT WEAPON / ARMOR FORGE ×${devQty}`)}
    ${devActionGridHTML(gearSpawns, { accent: devAccents.blue })}

    ${devSectionTitleHTML("AUTO-CRAFTING OVERRIDE")}
    ${devActionGridHTML([
        { label: "CRAFT T5 SET", action: "craft-tier-set", params: { "dev-tier": 5 } },
        { label: "CRAFT T50 SET", action: "craft-tier-set", params: { "dev-tier": 50 } },
        { label: `CRAFT ${maxTierId} SET`, action: "craft-tier-set", params: { "dev-tier": maxTier } },
        { label: "CRAFT BEST AVAILABLE", action: "craft-highest-possible" },
    ], { accent: devAccents.gold })}
  `;
}
export function devQuestsTabHTML(state) {
    const dailyKey = state.quests.daily.periodKey || "—";
    const weeklyKey = state.quests.weekly.periodKey || "—";
    const monthlyKey = state.quests.monthly.periodKey || "—";
    const progress = state.quests.daily.quests.slice(0, 4).map(entry => {
        const title = (entry.title || entry.id).toUpperCase();
        const value = `${entry.progress}/${entry.target}` + (entry.isClaimed ? " · CLAIMED" : "");
        return devReadoutHTML(title, value);
    }).join("");
    return `
    ${devSectionTitleHTML("QUEST BOARDS")}
    ${devReadoutHTML("BOARD KEYS", `D:${dailyKey} · W:${weeklyKey} · M:${monthlyKey}`)}
    ${devActionGridHTML([
        { label: "FILL EVERY QUEST", action: "complete-all-quests" },
        { label: "CLAIM ALL DAILY", action: "claim-all-quests", params: { "dev-period": "DAILY" } },
        { label: "CLAIM ALL WEEKLY", action: "claim-all-quests", params: { "dev-period": "WEEKLY" } },
        { label: "CLAIM ALL MONTHLY", action: "claim-all-quests", params: { "dev-period": "MONTHLY" } },
        { label: "CLAIM ALL REPEATED", action: "claim-all-quests", params: { "dev-period": "REPEATED" } },
        {
            label: "RESET ALL BOARDS",
            action: "reset-quest-boards",
            params: { "dev-periods": "DAILY,WEEKLY,MONTHLY,REPEATED" },
        },
    ], { accent: devAccents.gold })}
    ${devSectionTitleHTML("LIVE PROGRESS")}
    ${progress || devReadoutHTML("DAILY QUESTS", "NO ENTRIES")}
  `;
}
