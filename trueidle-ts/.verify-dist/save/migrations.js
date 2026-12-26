"use strict";
// save/migrations.ts — TS port of Kotlin data/Migrations.kt (raw JSON reshape before decode).
Object.defineProperty(exports, "__esModule", { value: true });
exports.RESERVED_ID_FLOOR = exports.CURRENT_SCHEMA = void 0;
exports.migrateV0ToV1 = migrateV0ToV1;
exports.migrateTrainingNodeKeys = migrateTrainingNodeKeys;
exports.migrateSlayerAutomation = migrateSlayerAutomation;
exports.migrateForging = migrateForging;
exports.migrateStageHierarchy = migrateStageHierarchy;
exports.repairBootIdentity = repairBootIdentity;
exports.applyMigrations = applyMigrations;
const ContentCatalog_1 = require("../core/ContentCatalog");
const ForgingCatalog_1 = require("../core/ForgingCatalog");
const StageHierarchy_1 = require("../core/StageHierarchy");
exports.CURRENT_SCHEMA = 1;
exports.RESERVED_ID_FLOOR = 100;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v) => {
    if (typeof v === "number" && Number.isFinite(v))
        return v;
    if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)))
        return Number(v);
    return null;
};
const int = (v) => {
    const n = num(v);
    return n == null ? null : Math.trunc(n);
};
const bool = (v) => (typeof v === "boolean" ? v : null);
const str = (v) => (typeof v === "string" ? v : null);
function suffixNumber(id) {
    const m = /[_-](\d+)$/.exec(id);
    return m ? Number(m[1]) : null;
}
function highestLogId(root) {
    const logs = root.logs;
    if (!Array.isArray(logs))
        return 0;
    let max = 0;
    for (const log of logs) {
        if (isObj(log)) {
            const id = int(log.id);
            if (id != null)
                max = Math.max(max, id);
        }
    }
    return max;
}
function highestNumericSuffix(root) {
    let max = 0;
    const scan = (arr) => {
        if (!Array.isArray(arr))
            return;
        for (const item of arr) {
            if (!isObj(item))
                continue;
            const id = str(item.id);
            if (id) {
                const n = suffixNumber(id);
                if (n != null)
                    max = Math.max(max, n);
            }
        }
    };
    scan(root.inventory);
    const beasts = isObj(root.beasts) ? root.beasts.beasts : undefined;
    scan(beasts);
    const army = isObj(root.necro) ? root.necro.army : undefined;
    scan(army);
    return max;
}
function parseStatValue(desc) {
    const m = /\+(\d+(?:\.\d+)?)/.exec(desc);
    return m ? Number(m[1]) : null;
}
/** schema 0 -> 1: discipline renames + recomputed crafted-equipment stats + ids + identity. */
function migrateV0ToV1(input) {
    const out = { ...input };
    for (const [oldKey, newKey] of [["gathering", "harvest"], ["crafting", "armory"], ["sanctified", "essence"]]) {
        if (oldKey in out) {
            const v = out[oldKey];
            delete out[oldKey];
            if (!(newKey in out))
                out[newKey] = v;
        }
    }
    if (Array.isArray(out.inventory)) {
        out.inventory = out.inventory.map(item => {
            if (!isObj(item) || item.category !== "Equipment")
                return item;
            const slot = str(item.slot) ?? "";
            const canon = (0, ContentCatalog_1.canonicalSlot)(slot, str(item.name) ?? "");
            const tier = int(item.tier) ?? 1;
            const statDesc = str(item.statDesc) ?? "";
            const parsed = parseStatValue(statDesc);
            const exAtk = num(item.atk);
            const exDef = num(item.def);
            const atk = (0, ContentCatalog_1.isWeapon)(canon)
                ? (parsed ?? tier * 12)
                : slot === "Ring" ? (exAtk ?? tier * 3) : (exAtk ?? 0);
            const def = (0, ContentCatalog_1.isArmorOrNode)(canon)
                ? (parsed ?? tier * 8)
                : slot === "Amulet" ? (exDef ?? tier * 3) : (exDef ?? 0);
            return { ...item, atk, def };
        });
    }
    const meta = isObj(out.meta) ? { ...out.meta } : {};
    const nextId = Math.max(int(meta.nextId) ?? 0, highestNumericSuffix(out), highestLogId(out) + 1, exports.RESERVED_ID_FLOOR);
    meta.nextId = nextId;
    if ("agentName" in meta && !("playerName" in meta))
        meta.playerName = meta.agentName;
    out.meta = meta;
    delete out.lastSaveTimestamp;
    delete out.totalKills;
    delete out.rank;
    return out;
}
/** Training node progress was called `rank`; renames rank -> level, maxRank -> maxLevel. */
function migrateTrainingNodeKeys(input) {
    const training = input.training;
    if (!isObj(training) || !Array.isArray(training.nodes))
        return input;
    const nodes = training.nodes.map(node => {
        if (!isObj(node))
            return node;
        if (!("rank" in node) && !("maxRank" in node))
            return node;
        const copy = { ...node };
        if ("rank" in copy) {
            const rank = copy.rank;
            delete copy.rank;
            if (!("level" in copy))
                copy.level = rank;
        }
        if ("maxRank" in copy) {
            const maxRank = copy.maxRank;
            delete copy.maxRank;
            if (!("maxLevel" in copy))
                copy.maxLevel = maxRank;
        }
        return copy;
    });
    return { ...input, training: { ...training, nodes } };
}
/** Folds the old split Slayer automation models into one configuration. */
function migrateSlayerAutomation(input) {
    const slayer = input.slayer;
    if (!isObj(slayer))
        return input;
    const legacyTarget = int(slayer.autoRunTarget) ?? -1;
    const existing = isObj(slayer.automation) ? slayer.automation : null;
    const automation = existing ? { ...existing } : {};
    let changed = false;
    if (existing) {
        if (!("strategy" in automation)) {
            const always = bool(automation.autoRerollAlways) === true;
            const hasOverride = Array.isArray(automation.slotTargetRanks)
                && automation.slotTargetRanks.some(e => (int(e) ?? -1) >= 0);
            automation.strategy = always ? "MAXIMUM_RANK" : hasOverride ? "CUSTOM" : "MAINTAIN_BOARD";
            changed = true;
        }
        if ("autoRerollAlways" in automation) {
            delete automation.autoRerollAlways;
            changed = true;
        }
        const useCredits = bool(automation.useCredits);
        if ("useCredits" in automation) {
            delete automation.useCredits;
            if (useCredits != null && !("allowGoldSpending" in automation))
                automation.allowGoldSpending = useCredits;
        }
        const autoBuy = bool(automation.autoBuyWithDiamonds);
        if ("autoBuyWithDiamonds" in automation) {
            delete automation.autoBuyWithDiamonds;
            if (autoBuy != null && !("autoCompleteWithDiamonds" in automation))
                automation.autoCompleteWithDiamonds = autoBuy;
        }
        const budget = int(automation.diamondBudget);
        if ("diamondBudget" in automation) {
            delete automation.diamondBudget;
            if (budget != null && !("diamondBudgetPerContract" in automation))
                automation.diamondBudgetPerContract = budget;
        }
    }
    if (legacyTarget >= 0) {
        const alreadyEnabled = bool(automation.enabled) === true;
        if (!alreadyEnabled) {
            automation.enabled = true;
            automation.strategy = "QUICK_HUNT";
            automation.quickHuntTargetRank = legacyTarget;
        }
        changed = true;
    }
    if (!changed && !("autoRunTarget" in slayer))
        return input;
    const migratedSlayer = { ...slayer, automation };
    delete migratedSlayer.autoRunTarget;
    return { ...input, slayer: migratedSlayer };
}
/** Seeds the furnace's selected ore on saves written before the forge existed. */
function migrateForging(input) {
    if ("forge" in input)
        return input;
    if (!Array.isArray(input.inventory))
        return input;
    let selected = null;
    for (const item of input.inventory) {
        if (!isObj(item))
            continue;
        const name = str(item.name);
        if (!name)
            continue;
        const isOre = ForgingCatalog_1.ORES.some(o => o.toLowerCase() === name.toLowerCase());
        if (isOre && name.toLowerCase() !== "coal") {
            selected = name;
            break;
        }
    }
    return selected ? { ...input, forge: { selectedOre: selected } } : input;
}
/** Folds pre-hierarchy floor/kill progression into the single encounter coordinate. */
function migrateStageHierarchy(input) {
    const player = input.player;
    if (!isObj(player) || "stageIndex" in player)
        return input;
    const floor = int(player.currentFloor) ?? 1;
    const maxFloor = int(player.maxUnlockedFloor) ?? floor;
    const kills = int(player.killsInStage) ?? int(player.killsOnFloor) ?? 0;
    const required = int(player.killsRequired) ?? 0;
    const safeFloor = Math.max(1, Math.min(StageHierarchy_1.FLOORS, floor));
    const safeMaxFloor = Math.max(1, Math.min(StageHierarchy_1.FLOORS, maxFloor));
    const progress = required > 0
        ? Math.max(0, Math.min(StageHierarchy_1.ENCOUNTERS_PER_FLOOR - 1, Math.trunc(kills / required * StageHierarchy_1.ENCOUNTERS_PER_FLOOR)))
        : 0;
    const stage = Math.max(1, Math.min(StageHierarchy_1.TOTAL_ENCOUNTERS, (0, StageHierarchy_1.floorStart)(safeFloor) + progress));
    const maxStage = Math.max(stage, Math.min(StageHierarchy_1.TOTAL_ENCOUNTERS, (0, StageHierarchy_1.floorStart)(safeMaxFloor)));
    const migrated = { ...player };
    delete migrated.currentFloor;
    delete migrated.maxUnlockedFloor;
    delete migrated.killsOnFloor;
    delete migrated.killsRequired;
    migrated.stageIndex = stage;
    migrated.maxStageIndex = maxStage;
    migrated.killsInStage = 0;
    return { ...input, player: migrated };
}
/** A save that already holds a player identity has been through the boot gate. */
function repairBootIdentity(input) {
    const meta = input.meta;
    if (!isObj(meta) || "hasCompletedBootSequence" in meta)
        return input;
    const name = str(meta.playerName) ?? str(meta.agentName);
    if (!name || name.trim() === "")
        return input;
    return { ...input, meta: { ...meta, hasCompletedBootSequence: true } };
}
/** Kotlin Migrations.apply: stepwise reshape before decode. */
function applyMigrations(root, schema) {
    let obj = JSON.parse(JSON.stringify(root));
    let current = schema;
    if (current < 1) {
        obj = migrateV0ToV1(obj);
        current = 1;
    }
    if (current !== exports.CURRENT_SCHEMA)
        throw new Error(`no migration path from schema ${schema}`);
    obj = migrateTrainingNodeKeys(obj);
    obj = migrateSlayerAutomation(obj);
    obj = migrateForging(obj);
    obj = migrateStageHierarchy(obj);
    obj = repairBootIdentity(obj);
    return obj;
}
