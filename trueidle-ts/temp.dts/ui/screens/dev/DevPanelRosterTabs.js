// DevPanelRosterTabs.ts — BEASTS, LEVELS and SLAYER boards.
// Port of Kotlin `DevPanelRosterTabs.kt`.
import * as BeastRankConfig from "../../../core/BeastRankConfig";
import * as TierConfig from "../../../core/TierConfig";
import { targetForSlot, unlockedRank, status as slayerPolicyStatus, } from "../../../core/SlayerAutomationPolicy";
import { devAccents, devActionGridHTML, devReadoutHTML, devSectionTitleHTML, devToggleGridHTML, } from "./DevPanelChrome";
// Kotlin uses BeastRankConfig's ARGB colour. The web config exposes the same
// ramp as `#RRGGBB` strings, so the buttons keep the rarity accent.
function beastRankColor(rank) {
    return BeastRankConfig.colorFor(rank);
}
export function devBeastsTabHTML(state, devQty) {
    void state;
    const fiveStarCount = Math.max(1, Math.min(20, devQty));
    const ranks = [
        { label: "SPAWN COMMON 1★", rank: 1, stars: 1 },
        { label: "SPAWN UNCOMMON 3★", rank: 2, stars: 3 },
        { label: "SPAWN RARE 5★", rank: 3, stars: 5 },
        { label: "SPAWN EPIC 1★", rank: 4, stars: 1 },
        { label: "SPAWN LEGENDARY 5★", rank: 5, stars: 5 },
        { label: "SPAWN MYTHICAL 5★", rank: 6, stars: 5 },
        { label: "SPAWN DIVINE 1★", rank: 7, stars: 1 },
        { label: "SPAWN DIVINE 5★ (MAX)", rank: 7, stars: 5 },
    ];
    const beastName = (rank) => {
        switch (rank) {
            case 1: return "Verdant Wolf";
            case 2: return "Glacier Drake";
            case 3: return "Thunder Basilisk";
            case 4: return "Infernal Chimera";
            case 5: return "Crimson Phoenix";
            case 6: return "Void Behemoth";
            default: return "Divine Celestial Titan";
        }
    };
    const spawnButtons = ranks.map(entry => ({
        label: entry.label,
        action: "spawn-custom-beast",
        accent: beastRankColor(entry.rank),
        params: {
            "dev-name": beastName(entry.rank),
            "dev-rank": entry.rank,
            "dev-stars": entry.stars,
            "dev-lvl": 10 * entry.rank,
            "dev-trait": "Apex Predator",
            "dev-element": "Arcane",
            "dev-count": devQty,
        },
    }));
    return `
    ${devSectionTitleHTML("BEAST SPAWNER & MANAGER")}
    ${devActionGridHTML([
        { label: "MAX OUT ALL BEASTS (LV100 · DIVINE 5★)", action: "max-all-beasts" },
        { label: "GRANT 5★ PRE-BUILT BEASTS", action: "grant-five-star-beasts", params: { "dev-count": fiveStarCount } },
        { label: "FUSE ALL DUPLICATES", action: "fuse-all-beasts" },
        { label: "PURGE ALL BEASTS", action: "clear-beasts" },
    ], { accent: devAccents.purple })}

    ${devSectionTitleHTML("SPAWN CUSTOM BEAST BY RANK")}
    ${devActionGridHTML(spawnButtons, { accent: devAccents.purple })}

    ${devSectionTitleHTML("UNDEAD ARMY CONTROLS")}
    ${devActionGridHTML([
        { label: `+${devQty} OF EACH MINION TYPE`, action: "grant-minions", params: { "dev-per-type": devQty } },
        { label: "MAX OUT MINION LEVELS (LV100)", action: "level-minions-to-max" },
        {
            label: `SPAWN ${devQty} GHOULS (LV50)`, action: "spawn-custom-minion",
            params: { "dev-type": "Ghoul", "dev-count": devQty, "dev-lvl": 50 },
        },
        {
            label: `SPAWN ${devQty} DREAD LICHES (LV100)`, action: "spawn-custom-minion",
            params: { "dev-type": "Dread Lich", "dev-count": devQty, "dev-lvl": 100 },
        },
        { label: "PURGE UNDEAD ARMY", action: "clear-army" },
    ], { accent: devAccents.blue })}
  `;
}
export function devProgressionTabHTML(state) {
    return `
    ${devSectionTitleHTML("HERO LEVEL CONTROLS")}
    ${devActionGridHTML([
        { label: "+1 LVL", action: "level-hero", params: { "dev-levels": 1 }, accent: devAccents.green, tag: "dev_hero_lvl_1" },
        { label: "+10 LVLS", action: "level-hero", params: { "dev-levels": 10 }, accent: devAccents.green, tag: "dev_hero_lvl_10" },
        { label: "MAX LVL (100)", action: "level-hero", params: { "dev-levels": 100 }, accent: devAccents.green, tag: "dev_hero_lvl_100" },
    ], { accent: devAccents.green, columns: 3 })}

    ${devSectionTitleHTML("CLASS MASTERY & NODES")}
    ${devActionGridHTML([
        { label: "MAX ALL CLASS LEVELS", action: "max-all-class-levels" },
        { label: "MAX SMITE (+1M FAITH)", action: "max-smite" },
        { label: "MAX TRAINING NODES", action: "max-training-nodes" },
        { label: "RESET TRAINING NODES", action: "reset-training-nodes" },
        { label: "RESET TALENTS (REFUND)", action: "reset-talents" },
        { label: "UNLOCK EVERYTHING", action: "unlock-all" },
    ], { accent: devAccents.green })}

    ${devSectionTitleHTML("ACHIEVEMENTS SYSTEM")}
    ${devActionGridHTML([
        { label: "UNLOCK ALL ACHIEVEMENTS", action: "complete-all-achievements" },
        { label: "CLAIM ALL ACHIEVEMENTS", action: "claim-all-achievements" },
    ], { accent: devAccents.gold })}

    ${devSectionTitleHTML("SECTOR JUMPING")}
    ${devActionGridHTML([
        {
            label: "+10 FLOORS", action: "jump-floor", tag: "dev_jump_10",
            params: { "dev-floor": state.player.currentFloor + 10 }, accent: devAccents.blue,
        },
        {
            label: "+50 FLOORS", action: "jump-floor", tag: "dev_jump_50",
            params: { "dev-floor": state.player.currentFloor + 50 }, accent: devAccents.blue,
        },
        { label: "MAX (FL 100)", action: "jump-floor", tag: "dev_jump_100", params: { "dev-floor": 100 }, accent: devAccents.blue },
    ], { accent: devAccents.blue, columns: 3 })}

    ${devSectionTitleHTML("SLAYER & HARVEST AUTOMATION")}
    ${devActionGridHTML([
        { label: "REROLL SLAYER TASK", action: "reroll-slayer-task" },
        { label: "SLAYER: 1 KILL TO FINISH", action: "complete-slayer-task" },
        { label: "FILL ALL PLOTS (FARM)", action: "fill-all-plots" },
        { label: "FILL ALL VEINS (MINE)", action: "fill-all-veins" },
        { label: "AUTO-QUEUE ALL (PLOTS/VEINS)", action: "auto-queue-all" },
    ], { accent: devAccents.red })}
  `;
}
export function devSlayerTabHTML(state) {
    const maxTierRank = Math.max(0, Math.min(state.slayer.lvl - 1, TierConfig.size() - 1));
    const automation = state.slayer.automation;
    const unlocked = unlockedRank(state);
    const automationStatus = slayerPolicyStatus(state);
    const boardRows = state.slayer.tasks.slice(0, 6).map((task, index) => {
        const targetRank = targetForSlot(automation, index, unlocked);
        const targetLabel = targetRank < 0 ? "NONE" : (TierConfig.idAt(targetRank) ?? "?");
        return devReadoutHTML(`SLOT ${index + 1}`, `${task.tier} · ${task.currentKills}/${task.requiredKills} KILLS · TARGET ${targetLabel}`);
    }).join("");
    return `
    ${devSectionTitleHTML("GUILD LEVEL")}
    ${devActionGridHTML([
        {
            label: "LV +10", action: "set-slayer-level", tag: "dev_slayer_lv10",
            params: { "dev-level": state.slayer.lvl + 10 }, accent: devAccents.green,
        },
        {
            label: "LV +25", action: "set-slayer-level", tag: "dev_slayer_lv25",
            params: { "dev-level": state.slayer.lvl + 25 }, accent: devAccents.green,
        },
        { label: "MAX LV", action: "set-slayer-level", tag: "dev_slayer_lvmax", params: { "dev-level": 100 }, accent: devAccents.green },
    ], { accent: devAccents.green, columns: 3 })}

    ${devSectionTitleHTML("CONTRACT BOARD")}
    ${devActionGridHTML([
        { label: "COMPLETE ALL CONTRACTS", action: "complete-all-slayer-tasks" },
        { label: "REROLL LOWEST CONTRACT", action: "reroll-slayer-task" },
        { label: "SET EVERY SLOT TO MAX TIER", action: "set-all-slayer-targets", params: { "dev-rank": maxTierRank } },
        { label: "LEAVE ONE KILL PER CONTRACT", action: "complete-slayer-task" },
    ], { accent: devAccents.red })}

    ${devSectionTitleHTML("AUTOMATION CONTROLLER")}
    ${devReadoutHTML("STATUS", `${automationStatus} · ${automation.intervalMs} MS`)}
    ${devToggleGridHTML([
        { label: "MASTER AUTOMATION", active: automation.enabled, action: "toggle-slayer-automation" },
        { label: "SPEND GOLD", active: automation.allowGoldSpending, action: "toggle-slayer-gold" },
        { label: "DIAMOND COMPLETION", active: automation.autoCompleteWithDiamonds, action: "toggle-slayer-diamonds" },
    ])}

    ${devSectionTitleHTML("BOARD SNAPSHOT")}
    ${boardRows || devReadoutHTML("BOARD", "NO CONTRACTS")}
  `;
}
