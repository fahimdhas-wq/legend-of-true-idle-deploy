"use strict";
// core/StateSanitizer.ts — TS port of Kotlin engine/StateSanitizer sanitize().
// Clamps save-loaded values back into legal ranges so hand-edited or legacy saves behave.
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RESERVED_ID_FLOOR = exports.AUTO_COLLECT_LEVEL = exports.MAX_LEVEL = exports.AUTO_POTION_THRESHOLDS = exports.DEV_MAX_SKILL_LEVEL = exports.DEV_MAX_CLASS_LEVEL = exports.DEV_MAX_CURRENCY = exports.DEV_MAX_SPEED = exports.DEV_MIN_SPEED = exports.MAX_STAGE = void 0;
exports.nextIdFrom = nextIdFrom;
exports.sanitizeState = sanitizeState;
const Balance_1 = require("./Balance");
const CombatSpeed_1 = require("./CombatSpeed");
const content = __importStar(require("./ContentCatalog"));
const itemCatalog = __importStar(require("./ItemCatalog"));
const ContentCatalog_1 = require("./ContentCatalog");
const tierConfig = __importStar(require("./TierConfig"));
const SlayerMath_1 = require("./SlayerMath");
/** Kotlin Balance.MAX_STAGE = total encounters in the 100k hierarchy. */
exports.MAX_STAGE = 100_000;
exports.DEV_MIN_SPEED = 1;
exports.DEV_MAX_SPEED = 100;
exports.DEV_MAX_CURRENCY = 10_000_000_000_000;
exports.DEV_MAX_CLASS_LEVEL = 100;
exports.DEV_MAX_SKILL_LEVEL = exports.DEV_MAX_CLASS_LEVEL;
exports.AUTO_POTION_THRESHOLDS = [0, 30, 50, 75];
exports.MAX_LEVEL = 100;
exports.AUTO_COLLECT_LEVEL = 10;
exports.RESERVED_ID_FLOOR = 100;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const clampInt = (v, lo, hi) => clamp(Math.trunc(Number.isFinite(v) ? v : lo), lo, hi);
const nonNeg = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
const ID_SUFFIX = /[_-](\d+)$/;
function nextIdFrom(source) {
    let max = exports.RESERVED_ID_FLOOR - 1;
    for (const log of source.logs)
        max = Math.max(max, log.id);
    const scan = (ids) => {
        for (const id of ids) {
            const m = ID_SUFFIX.exec(id);
            if (m) {
                const n = Number(m[1]);
                if (Number.isFinite(n))
                    max = Math.max(max, n);
            }
        }
    };
    scan(source.inventory.map(i => i.id));
    scan(source.beasts.beasts.map(b => b.id));
    scan(source.necro.army.map(m => m.id));
    return Math.max(max + 1, Number(source.meta.nextId) || 0, exports.RESERVED_ID_FLOOR);
}
function clampTalents(list) {
    return list.map(t => ({
        ...t,
        rank: clampInt(t.rank, 0, t.maxRank),
        cooldownRemaining: nonNeg(t.cooldownRemaining),
        durationRemaining: nonNeg(t.durationRemaining),
        proficiencyXp: Math.max(0, Math.trunc(t.proficiencyXp || 0)),
    }));
}
function clampUpgrades(list) {
    return list.map(u => ({ ...u, rank: clampInt(u.rank, 0, u.maxRank) }));
}
/** Kotlin StateSanitizer.sanitize. */
function sanitizeState(input) {
    const s = JSON.parse(JSON.stringify(input));
    // Meta
    s.meta.savedWallMs = nonNeg(s.meta.savedWallMs);
    s.meta.savedElapsedMs = nonNeg(s.meta.savedElapsedMs);
    s.meta.bootCount = Math.max(0, Math.trunc(s.meta.bootCount || 0));
    const name = typeof s.meta.playerName === "string" ? s.meta.playerName.trim().slice(0, 24) : "";
    s.meta.playerName = name || "Commander";
    s.meta.nextId = Math.max(nextIdFrom(input), exports.RESERVED_ID_FLOOR);
    // Player
    const p = s.player;
    p.lvl = clampInt(p.lvl, 1, exports.MAX_LEVEL);
    p.xp = Math.max(0, Math.trunc(p.xp || 0));
    p.gold = Math.max(0, Math.trunc(p.gold || 0));
    p.diamonds = Math.max(0, Math.trunc(p.diamonds || 0));
    p.hp = nonNeg(p.hp);
    p.shield = nonNeg(p.shield);
    p.mana = nonNeg(p.mana);
    p.maxStageIndex = clampInt(p.maxStageIndex, 1, exports.MAX_STAGE);
    p.stageIndex = clampInt(p.stageIndex, 1, p.maxStageIndex);
    const required = (0, Balance_1.killsRequiredFor)(p.stageIndex);
    p.killsInStage = clampInt(p.killsInStage, 0, required);
    p.recoverLeft = clamp(Number.isFinite(p.recoverLeft) ? p.recoverLeft : 0, 0, Balance_1.RECOVERY_SECONDS);
    p.failuresInRow = Math.max(0, Math.trunc(p.failuresInRow || 0));
    p.combatSpeed = (0, CombatSpeed_1.combatSpeedSanitize)(p.combatSpeed, p.lvl);
    // Inventory: migrate legacy / canonicalize equipment, dedupe equipped per canonical slot.
    const seenEquipped = new Set();
    s.inventory = s.inventory.map(item => {
        const isEquip = item.category === "Equipment" || content.isEquipmentItem(item) || !!content.LEGACY_NAMES?.[item.name];
        if (!isEquip)
            return item;
        const migrated = content.canonicalSlot(item.slot, item.name);
        const legacyGroup = content.LEGACY_NAMES?.[item.name];
        const isWep = content.isWeapon(migrated);
        const atk = isWep ? (item.atk > 0 ? item.atk : item.tier * 12) : 0;
        const def = !isWep ? (item.def > 0 ? item.def : item.tier * 8) : 0;
        const vit = !isWep ? (item.vit > 0 ? item.vit : item.tier * 4) : 0;
        const statDesc = isWep ? `+${Math.trunc(atk)} ATK` : `+${Math.trunc(def)} DEF, +${Math.trunc(vit)} VIT`;
        const equipped = item.isEquipped && !seenEquipped.has(migrated.toLowerCase());
        if (equipped)
            seenEquipped.add(migrated.toLowerCase());
        return {
            ...item, name: legacyGroup ? migrated : item.name, slot: migrated,
            atk, def, vit, statDesc, isEquipped: equipped,
        };
    });
    const resolvedWeapon = content.resolveActiveWeaponSlot?.(s);
    const fallbackWeapon = content.canonicalSlot(p.activeWeaponSlot, "");
    s.player.activeWeaponSlot = resolvedWeapon ?? (content.isWeapon(fallbackWeapon) ? fallbackWeapon : "Blade");
    // Monster: regenerate on stale floor or impossible hp.
    const expected = (0, Balance_1.generateMonsterForStage)(p.stageIndex, 0);
    const m = s.monster;
    if (!m || m.hp <= 0 || m.maxHp <= 0 || m.lvl !== expected.lvl || m.isBoss !== expected.isBoss) {
        s.monster = expected;
    }
    else {
        m.hp = clamp(m.hp, 0, m.maxHp);
        m.shield = clamp(m.shield || 0, 0, Math.max(0, m.maxShield || 0));
    }
    // Potions / buffs / dev
    const ps = s.potionSettings;
    ps.hpAutoThresholdPct = exports.AUTO_POTION_THRESHOLDS.includes(ps.hpAutoThresholdPct) ? ps.hpAutoThresholdPct : 0;
    ps.mpAutoThresholdPct = exports.AUTO_POTION_THRESHOLDS.includes(ps.mpAutoThresholdPct) ? ps.mpAutoThresholdPct : 0;
    ps.selectedHpPotion = itemCatalog.potion(ps.selectedHpPotion) ? ps.selectedHpPotion : "Minor Health Flask";
    ps.selectedMpPotion = itemCatalog.potion(ps.selectedMpPotion) ? ps.selectedMpPotion : "Mana Infusion Tonic";
    s.activeBuffs = s.activeBuffs.filter(b => b.durationRemaining > 0);
    s.dev.gameSpeed = clampInt(s.dev.gameSpeed, exports.DEV_MIN_SPEED, exports.DEV_MAX_SPEED);
    // Necro
    const n = s.necro;
    n.lvl = clampInt(n.lvl, 1, exports.MAX_LEVEL);
    n.xp = Math.max(0, Math.trunc(n.xp || 0));
    n.boneEssence = Math.max(0, Math.trunc(n.boneEssence || 0));
    let remaining = Balance_1.MINION_CAP;
    n.army = n.army.reduce((acc, minion) => {
        if (remaining <= 0)
            return acc;
        const count = clampInt(minion.count, 1, remaining);
        remaining -= count;
        acc.push({ ...minion, count, lvl: clampInt(minion.lvl, 1, exports.MAX_LEVEL) });
        return acc;
    }, []);
    n.upgrades = clampUpgrades(n.upgrades);
    // Harvest
    const h = s.harvest;
    h.farmingLvl = clampInt(h.farmingLvl, 1, exports.MAX_LEVEL);
    h.miningLvl = clampInt(h.miningLvl, 1, exports.MAX_LEVEL);
    h.farmingXp = nonNeg(h.farmingXp);
    h.miningXp = nonNeg(h.miningXp);
    h.autoCollectUnlocked = !!h.autoCollectUnlocked || h.farmingLvl >= exports.AUTO_COLLECT_LEVEL || h.miningLvl >= exports.AUTO_COLLECT_LEVEL;
    let farmQueues = 0;
    const farmCap = 1 + Math.floor(h.farmingLvl / 10);
    h.plots = h.plots.map((plot, idx) => {
        const reqLvl = idx === 0 ? 1 : idx * 5;
        const queueAllowed = plot.autoQueue && h.farmingLvl >= reqLvl && farmQueues < farmCap;
        if (queueAllowed)
            farmQueues++;
        return {
            ...plot, id: idx, reqLvl,
            growthProgress: clamp(Number.isFinite(plot.growthProgress) ? plot.growthProgress : 0, 0, 1),
            isReady: plot.isReady && h.farmingLvl >= reqLvl,
            autoQueue: queueAllowed,
            proficiencyLevel: clampInt(plot.proficiencyLevel || 1, 1, 100),
            proficiencyXp: Math.max(0, Math.trunc(plot.proficiencyXp || 0)),
        };
    });
    let mineQueues = 0;
    const mineCap = 1 + Math.floor(h.miningLvl / 10);
    h.veins = h.veins.map((vein, idx) => {
        const reqLvl = idx === 0 ? 1 : idx * 5;
        const queueAllowed = vein.autoQueue && h.miningLvl >= reqLvl && mineQueues < mineCap;
        if (queueAllowed)
            mineQueues++;
        return {
            ...vein, id: idx, reqLvl,
            miningProgress: clamp(Number.isFinite(vein.miningProgress) ? vein.miningProgress : 0, 0, 1),
            isReady: vein.isReady && h.miningLvl >= reqLvl,
            autoQueue: queueAllowed,
            proficiencyLevel: clampInt(vein.proficiencyLevel || 1, 1, 100),
            proficiencyXp: Math.max(0, Math.trunc(vein.proficiencyXp || 0)),
        };
    });
    h.upgrades = clampUpgrades(h.upgrades);
    // Armory
    const a = s.armory;
    a.smithingLvl = clampInt(a.smithingLvl, 1, exports.MAX_LEVEL);
    a.herbloreLvl = clampInt(a.herbloreLvl, 1, exports.MAX_LEVEL);
    a.smithingXp = Math.max(0, Math.trunc(a.smithingXp || 0));
    a.herbloreXp = Math.max(0, Math.trunc(a.herbloreXp || 0));
    a.upgrades = clampUpgrades(a.upgrades);
    // Forge
    const f = s.forge;
    f.smeltingUpgrades = clampUpgrades(f.smeltingUpgrades);
    f.mergeUpgrades = clampUpgrades(f.mergeUpgrades);
    f.batches = (f.batches || []).map(b => ({
        ...b,
        remainingSeconds: Number.isFinite(b.remainingSeconds) ? clamp(b.remainingSeconds, 0, 5 * 4) : 5,
        bars: clampInt(b.bars, 1, 11),
    }));
    f.autoCraftTier = clampInt(f.autoCraftTier || 1, 1, tierConfig.size());
    f.barsSmelted = Math.max(0, Math.trunc(f.barsSmelted || 0));
    f.mergesDone = Math.max(0, Math.trunc(f.mergesDone || 0));
    // Training / Essence / Beasts
    s.training.lvl = clampInt(s.training.lvl, 1, exports.MAX_LEVEL);
    s.training.xp = Math.max(0, Math.trunc(s.training.xp || 0));
    s.training.nodes = s.training.nodes.map((node) => (0, ContentCatalog_1.normalizeNode)(node));
    const e = s.essence;
    e.lvl = clampInt(e.lvl, 1, exports.MAX_LEVEL);
    e.xp = Math.max(0, Math.trunc(e.xp || 0));
    e.faith = Math.max(0, Math.trunc(e.faith || 0));
    e.faithRemainder = clamp(Number.isFinite(e.faithRemainder) ? e.faithRemainder : 0, 0, 1);
    e.smiteLevel = clampInt(e.smiteLevel, 1, exports.MAX_LEVEL);
    e.upgrades = clampUpgrades(e.upgrades);
    const b = s.beasts;
    b.lvl = clampInt(b.lvl, 1, exports.MAX_LEVEL);
    b.xp = Math.max(0, Math.trunc(b.xp || 0));
    b.beasts = b.beasts.slice(0, Balance_1.BEAST_CAP).map(beast => ({
        ...beast,
        rank: clampInt(beast.rank, 1, 7),
        stars: clampInt(beast.stars || 1, 1, 5),
        lvl: clampInt(beast.lvl, 1, 100),
        xp: Math.max(0, Math.trunc(beast.xp || 0)),
    }));
    b.upgrades = clampUpgrades(b.upgrades);
    // Talent
    const t = s.talent;
    t.talentPoints = Math.max(0, Math.trunc(t.talentPoints || 0));
    t.struggleDamageTaken = Math.max(0, Math.trunc(t.struggleDamageTaken || 0));
    t.struggleDamageFraction = clamp(Number.isFinite(t.struggleDamageFraction) ? t.struggleDamageFraction : 0, 0, 1);
    t.activeTalents = clampTalents(t.activeTalents);
    t.struggleTalents = clampTalents(t.struggleTalents);
    // Slayer
    const sl = s.slayer;
    sl.lvl = clampInt(sl.lvl, 1, exports.MAX_LEVEL);
    sl.xp = Math.max(0, Math.trunc(sl.xp || 0));
    sl.slayerPoints = Math.max(0, Math.trunc(sl.slayerPoints || 0));
    sl.rerollCharges = clampInt(sl.rerollCharges || 0, 0, 3);
    sl.rerollStreak = clampInt(sl.rerollStreak || 0, 0, 64);
    sl.bonusPity = clampInt(sl.bonusPity || 0, 0, 64);
    if (sl.currentTask) {
        sl.currentTask.currentKills = Math.max(0, Math.trunc(sl.currentTask.currentKills || 0));
        sl.currentTask.requiredKills = Math.max(1, Math.trunc(sl.currentTask.requiredKills || 1));
    }
    sl.tasks = (sl.tasks || []).map(task => ({
        ...task,
        currentKills: Math.max(0, Math.trunc(task.currentKills || 0)),
        requiredKills: Math.max(1, Math.trunc(task.requiredKills || 1)),
    }));
    if (sl.automation) {
        const au = sl.automation;
        au.quickHuntTargetRank = clampInt(au.quickHuntTargetRank, -1, tierConfig.size() - 1);
        au.globalTargetRank = clampInt(au.globalTargetRank, -1, tierConfig.size() - 1);
        au.slotTargetRanks = Array.from({ length: SlayerMath_1.MAX_TASKS }, (_, i) => clampInt(au.slotTargetRanks?.[i] ?? -1, -1, tierConfig.size() - 1));
        au.goldReserve = Math.max(0, Math.trunc(au.goldReserve || 0));
        au.goldBudgetPerAction = Math.max(0, Math.trunc(au.goldBudgetPerAction || 0));
        au.diamondReserve = Math.max(0, Math.trunc(au.diamondReserve || 0));
        au.diamondBudgetPerContract = Math.max(0, Math.trunc(au.diamondBudgetPerContract || 0));
        au.diamondSessionBudget = Math.max(0, Math.trunc(au.diamondSessionBudget || 0));
        au.intervalMs = clampInt(au.intervalMs || 0, 1000, 600000);
        au.actionsThisSession = Math.max(0, Math.trunc(au.actionsThisSession || 0));
        au.diamondsSpentThisSession = Math.max(0, Math.trunc(au.diamondsSpentThisSession || 0));
    }
    // Promotion
    s.promotion.maxTier = Math.max(1, Math.trunc(s.promotion.maxTier || 1));
    s.promotion.tier = clampInt(s.promotion.tier || 1, 1, s.promotion.maxTier);
    s.promotion.bonusPercent = nonNeg(s.promotion.bonusPercent);
    s.promotion.requiredGearScore = Math.max(0, Math.trunc(s.promotion.requiredGearScore || 0));
    // Automation
    const au = s.automation;
    const allowedSlots = ["Rifle", "Sidearm", "Blade", "Visor", "Vest", "Grips", "Node I", "Node II"];
    au.manualEquipSlots = Array.from(new Set((au.manualEquipSlots || [])
        .map(raw => allowedSlots.find(g => g.toLowerCase() === String(raw).toLowerCase()))
        .filter((x) => !!x)));
    au.craftMaterialUsagePct = clampInt(au.craftMaterialUsagePct, 0, 100);
    au.autoBarUsagePct = clampInt(au.autoBarUsagePct, 0, 100);
    au.masterVolumePct = clampInt(au.masterVolumePct, 0, 100);
    au.sfxVolumePct = clampInt(au.sfxVolumePct, 0, 100);
    au.animationSpeedPct = clampInt(au.animationSpeedPct, 50, 200);
    au.batterySaverThresholdPct = clampInt(au.batterySaverThresholdPct, 5, 50);
    const profile = String(au.batterySaverProfile || "").toUpperCase();
    au.batterySaverProfile = ["ECO", "BALANCED", "PERFORMANCE"].includes(profile) ? profile : "BALANCED";
    au.autosaveIntervalSec = clampInt(au.autosaveIntervalSec, 10, 300);
    // Daily login
    s.dailyLogin.sprint7ClaimedDays = clampInt(s.dailyLogin.sprint7ClaimedDays, 0, 7);
    s.dailyLogin.calendar30ClaimedDays = clampInt(s.dailyLogin.calendar30ClaimedDays, 0, 30);
    s.dailyLogin.totalLogins = Math.max(1, Math.trunc(s.dailyLogin.totalLogins || 1));
    return s;
}
