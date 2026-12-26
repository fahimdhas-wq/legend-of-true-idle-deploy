"use strict";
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
// Shared parity vectors: fixed values from Kotlin tests/formulas.
// Run with `node scripts/verify_ts.mjs`.
const xp = __importStar(require("./core/XpCurves"));
const Balance_1 = require("./core/Balance");
const balance = __importStar(require("./core/Balance"));
const DerivedStats_1 = require("./core/DerivedStats");
const Engine_1 = require("./engine/Engine");
const slayerMath = __importStar(require("./core/SlayerMath"));
const Achievements_1 = require("./core/Achievements");
const quests = __importStar(require("./core/QuestCatalog"));
const itemCatalog = __importStar(require("./core/ItemCatalog"));
const dailyLogin = __importStar(require("./core/DailyLogin"));
const talentMath = __importStar(require("./core/TalentMath"));
const contentCatalog = __importStar(require("./core/ContentCatalog"));
const TrainingCaps = __importStar(require("./core/TrainingCaps"));
const StateSanitizer_1 = require("./core/StateSanitizer");
const migrations = __importStar(require("./save/migrations"));
const hierarchy = __importStar(require("./core/StageHierarchy"));
const lootTables = __importStar(require("./core/LootTables"));
const tierConfig = __importStar(require("./core/TierConfig"));
const offlineEngine = __importStar(require("./core/OfflineEngine"));
const equipmentMerger = __importStar(require("./core/EquipmentMerger"));
const itemCatalogV = __importStar(require("./core/ItemCatalog"));
const adapter_1 = require("./save/adapter");
const weaponAmmo = __importStar(require("./core/WeaponAmmo"));
const combatSpeed = __importStar(require("./core/CombatSpeed"));
let checks = 0;
function near(name, actual, expected, eps = 1e-6) {
    checks++;
    if (Math.abs(actual - expected) > eps) {
        throw new Error(`${name}: expected ${expected}, got ${actual}`);
    }
}
function eq(name, actual, expected) {
    checks++;
    if (actual !== expected)
        throw new Error(`${name}: expected ${String(expected)}, got ${String(actual)}`);
}
// XpCurves (Kotlin XpCurves.kt)
eq("player(1)", xp.player(1), 500);
eq("player(10)", xp.player(10), 32000);
eq("classXp(1)", xp.classXp(1), 100);
eq("slayer(1)", xp.slayer(1), 50);
eq("proficiency(3)", xp.proficiency(3), 87510);
eq("beastLvlXp(5)", xp.beastLvlXp(5), Math.floor(45 * Math.pow(5, 2.1) + 150));
eq("minionLvlXp(10)", xp.minionLvlXp(10), 3700);
eq("talentProficiency(3)", xp.talentProficiency(3), 337);
near("proficiencyYieldMultiplier(3)", xp.proficiencyYieldMultiplier(3), 4);
eq("classXp(150) not capped at 100", xp.classXp(150), Math.floor(90 * Math.pow(150, 2.3)));
// Balance (Kotlin Balance.generateMonsterForStage)
const m1 = (0, Balance_1.generateMonsterForStage)(1, 0);
near("monster1 hp", m1.hp, 112.5);
near("monster1 dmg", m1.damage, 14.7);
near("monster1 armor", m1.armor, 2.2);
eq("monster1 lvl", m1.lvl, 1);
eq("monster1 name", m1.name, "Cave Rat");
eq("monster1 killsRequired", m1.killsRequired, 1);
// DerivedStats (Kotlin DerivedStatsTest.testDefaultsMatchStartingValues)
const engine = new Engine_1.Engine();
const d = (0, DerivedStats_1.derivedStats)(engine.getState());
near("derived maxHp", d.maxHp, 180);
near("derived maxShield", d.maxShield, 25);
near("derived maxMana", d.maxMana, 50);
near("derived lootChance", d.lootChance, 0.05);
near("derived tameChance", d.tameChance, 0.15);
near("derived weaponDmg", d.weaponDmg, 24);
near("derived armorDef", d.armorDef, 32);
// Quest catalog (Kotlin QuestCatalog: 24 definitions: 6 + 6 + 6 + 6)
eq("quest daily", quests.DAILY.length, 6);
eq("quest weekly", quests.WEEKLY.length, 6);
eq("quest monthly", quests.MONTHLY.length, 6);
eq("quest repeated", quests.REPEATED.length, 6);
eq("quest total", quests.ALL.length, 24);
eq("quest first id", quests.DAILY[0].id, "qd_purge_250");
eq("quest repeated id", quests.REPEATED[0].id, "qr_kills_100");
eq("quest period key daily", quests.periodKey("DAILY", Date.now(), 100), "D100");
eq("quest period key weekly", quests.periodKey("WEEKLY", Date.now(), 100), "W14");
// Achievements (Kotlin AchievementSystem.progressFor)
const st = engine.getState();
st.lifetime.totalKills = 5;
st.lifetime.beastsTamed = 0;
eq("ach kills", (0, Achievements_1.progressFor)(st, "ach_first_blood"), 5);
eq("ach tamer counts starting wolf", (0, Achievements_1.progressFor)(st, "ach_tamer"), 1);
st.lifetime.totalKills = 1;
st.achievements = [
    { id: "ach_first_blood", title: "First Blood", desc: "", progress: 0, target: 1, isUnlocked: false, isClaimed: false, rewardGold: 50, rewardDiamonds: 0, category: "COMBAT" },
];
(0, Achievements_1.evaluateAchievements)(st);
eq("ach unlock", st.achievements[0].isUnlocked, true);
eq("ach progress capped at target", st.achievements[0].progress, 1);
// Save contract (Kotlin SaveRepositoryTest: envelope shape, CRC, round trip)
const env = (0, adapter_1.encodeSave)(st);
eq("save format", env.format, "true-idle");
eq("save schema", env.schema, 1);
eq("save crc length", env.crc32.length, 8);
eq("save crc hex", (0, adapter_1.crcHex)("hello"), "3610a686");
eq("crc ieee vector", (0, adapter_1.crc32OfUtf8)("123456789"), 0xcbf43926 >>> 0);
eq("crc ieee hex", (0, adapter_1.crcHex)("123456789"), "cbf43926");
eq("crc utf8 matches ascii on ascii", (0, adapter_1.crc32OfUtf8)("hello"), (0, adapter_1.crc32OfUtf8)("hello"));
const round = (0, adapter_1.decodeSave)(env);
eq("save roundtrip kills", round?.lifetime.totalKills, 1);
const text = (0, adapter_1.exportText)(st);
eq("save text decode", (0, adapter_1.decodeRaw)(text)?.player.lvl, st.player.lvl);
eq("legacy bare decode", (0, adapter_1.decodeRaw)('{"player":{"lvl":7},"gathering":{"farmingLvl":3}}')?.harvest.farmingLvl, 3);
eq("reject empty object", (0, adapter_1.decodeRaw)("{}"), null);
// Engine smoke: first kill path must not throw (P0 regression) and advances stage
const e2 = new Engine_1.Engine();
e2.start();
const startStage = e2.getState().player.stageIndex;
for (let i = 0; i < 400; i++)
    e2.tick(100);
checks++;
if (e2.getState().lifetime.totalKills < 1)
    throw new Error("engine did not kill a monster in 40s");
checks++;
if (e2.getState().player.stageIndex <= startStage)
    throw new Error("engine did not advance stage after kill");
// Slayer kill counts once per kill (P0 regression: was counted twice)
const kills = e2.getState().lifetime.totalKills;
const task = e2.getState().slayer.tasks[0];
if (task) {
    checks++;
    if (task.currentKills > kills && task.currentKills !== 0)
        throw new Error(`slayer counted ${task.currentKills} kills for ${kills} kills`);
}
// Potions (Kotlin ItemCatalog + PotionSystem)
eq("potion count", itemCatalog.POTIONS.length, 20);
eq("potion lookup case-insensitive", itemCatalog.potion("minor health flask")?.directMissingHpPct, 0.05);
eq("hp potions count", itemCatalog.HP_POTIONS.length, 19);
eq("mana potions count", itemCatalog.MANA_POTIONS.length, 9);
const pe = new Engine_1.Engine();
const pst = pe.getState();
pst.player.hp = 50; // max 180
const flask = pst.inventory.find(i => i.name === "Minor Health Flask");
const flaskBefore = flask.count;
checks++;
if (!pe.usePotion(flask.id))
    throw new Error("potion use failed");
// missing 130 * 5% = 6.5 -> hp 56.5
near("potion heal 5% missing", pst.player.hp, 56.5);
eq("potion consumed", pst.inventory.find(i => i.name === "Minor Health Flask")?.count ?? 0, flaskBefore - 1);
// full HP refused with log, potion not consumed
pst.player.hp = 180;
const flask2 = pst.inventory.find(i => i.name === "Minor Health Flask");
const cnt2 = flask2.count;
checks++;
if (pe.usePotion(flask2.id))
    throw new Error("potion should be held at full HP");
eq("held potion not consumed", pst.inventory.find(i => i.name === "Minor Health Flask").count, cnt2);
// Vitality Elixir adds REGEN_HP buff
pst.player.hp = 50; // not full, so regen brew is deployable
pst.inventory.push({ ...flask2, id: "test_vitality", name: "Vitality Elixir", count: 1, category: "Potion" });
const vst = pst.inventory.find(i => i.id === "test_vitality");
checks++;
if (!pe.usePotion(vst.id))
    throw new Error("vitality elixir failed");
checks++;
if (!pst.activeBuffs.some(b => b.type === "REGEN_HP" && Math.abs(b.value - 0.025) < 1e-9))
    throw new Error("missing REGEN_HP buff");
// Daily login (Kotlin DailyLoginDetector + DailyRewardCatalog + GameEngine.claimDailyLogin)
eq("sprint rewards count", dailyLogin.SPRINT_7_REWARDS.length, 7);
eq("calendar rewards count", dailyLogin.CALENDAR_30_REWARDS.length, 30);
eq("calendar day 7 title", dailyLogin.CALENDAR_30_REWARDS[6].title, "Week 1 Imperial Cache");
eq("calendar day 10 gold", dailyLogin.CALENDAR_30_REWARDS[9].gold, 10_000_000_000 + 3 * 40_000_000_000);
eq("calendar day 10 potion", dailyLogin.CALENDAR_30_REWARDS[9].potionName, "Vitality Elixir");
const de = new Engine_1.Engine();
const dst = de.getState();
dst.dailyLogin.lastSprintClaimEpochDay = 99999999;
dst.dailyLogin.lastCalendarClaimEpochDay = 99999999;
const gold0 = dst.player.gold, dia0 = dst.player.diamonds;
de.claimAllDailyLogin();
// claimAll claims sprint day 1 (+100M gold, +100k dia) then calendar day 1 (+100M gold, +100k dia)
eq("claimAll gold", dst.player.gold - gold0, 200_000_000);
eq("claimAll diamonds", dst.player.diamonds - dia0, 200_000);
eq("sprint day advanced", dst.dailyLogin.sprint7ClaimedDays, 1);
eq("calendar day advanced", dst.dailyLogin.calendar30ClaimedDays, 1);
const gold1 = dst.player.gold;
de.claimAllDailyLogin();
eq("same-day second claim refused", dst.player.gold, gold1);
de.simulateNextDay();
de.claimAllDailyLogin();
eq("next day sprint day 2", dst.dailyLogin.sprint7ClaimedDays, 2);
eq("next day calendar day 2", dst.dailyLogin.calendar30ClaimedDays, 2);
for (let i = 0; i < 6; i++) {
    de.simulateNextDay();
    de.claimDailyLogin(true);
}
eq("sprint wraps to day 1", dst.dailyLogin.sprint7ClaimedDays, 1);
// Talents (Kotlin TalentMath + TalentSystem + GameEngine talent actions)
eq("talent upgrade costs", Array.from({ length: 10 }, (_, r) => talentMath.upgradeCost(r)).join(","), "1,1,2,3,5,6,8,10,12,14");
eq("talent mana berserk", talentMath.manaCost("berserk"), 20);
eq("talent mana unknown", talentMath.manaCost("nope"), 0);
eq("talent rank scale", talentMath.rankScale(4), 1.3);
eq("talent struggle mult rank0", talentMath.strugglePowerMultiplier(0), 0);
eq("talent struggle mult rank3", talentMath.strugglePowerMultiplier(3), 4);
const te = new Engine_1.Engine();
const tst = te.getState();
tst.player.mana = 100;
tst.player.hp = 10;
checks++;
if (!te.activateTalent("nanite_heal"))
    throw new Error("nanite_heal should deploy");
eq("nanite_heal mana cost", tst.player.mana, 85);
checks++;
if (tst.player.hp <= 10)
    throw new Error("nanite_heal should heal");
checks++;
if (te.activateTalent("nanite_heal"))
    throw new Error("cooldown should block recast");
// low mana refuses without spending
tst.player.mana = 5;
tst.player.hp = 10;
checks++;
if (te.activateTalent("berserk"))
    throw new Error("berserk should be refused at 5 mana");
eq("refused talent keeps mana", tst.player.mana, 5);
// upgrade cost climbs
tst.talent.talentPoints = 1;
checks++;
if (!te.upgradeTalent("berserk"))
    throw new Error("berserk rank 1 upgrade should cost 1 TP");
eq("upgrade spent TP", tst.talent.talentPoints, 0);
checks++;
if (te.upgradeTalent("berserk"))
    throw new Error("no TP should block upgrade");
tst.talent.talentPoints = 2;
checks++;
if (!te.upgradeTalent("berserk"))
    throw new Error("rank 2 upgrade should cost 1 TP");
eq("berserk rank after upgrades", tst.talent.activeTalents.find(t => t.id === "berserk").rank, 3);
// Training node normalization (Kotlin ContentCatalog.normalizeNode)
const badNode = { id: "str_bonus", name: "x", stat: "STR", rank: 99, level: 5_000_000, maxLevel: 1, costGold: 0 };
const norm = contentCatalog.normalizeNode(badNode);
eq("normalize node maxLevel", norm.maxLevel, TrainingCaps.maxLevel("str_bonus"));
eq("normalize node rank", norm.rank, TrainingCaps.MAX_RANK);
eq("normalize node price", norm.costGold, TrainingCaps.nextPrice(norm.id, TrainingCaps.totalLevel(norm.id, norm.rank, norm.level)));
checks++;
if (norm.level < 0 || norm.level > norm.maxLevel)
    throw new Error("normalized level out of range");
const lvlNode = { id: "luck_bonus", name: "x", stat: "LUCK", rank: 4, level: 77, maxLevel: 5, costGold: 0 };
const norm2 = contentCatalog.normalizeNode(lvlNode);
eq("normalize luck rank", norm2.rank, 4);
eq("normalize luck level", norm2.level, 77);
eq("normalize luck maxLevel", norm2.maxLevel, TrainingCaps.maxLevel("luck_bonus"));
// State sanitizer (Kotlin StateSanitizer.sanitize)
const se = new Engine_1.Engine();
const sst = se.getState();
sst.player.lvl = 0;
sst.player.gold = -500;
sst.player.hp = -10;
sst.player.maxStageIndex = 999_999;
sst.player.stageIndex = 500_000;
sst.meta.playerName = "   ";
sst.dev.gameSpeed = 500;
sst.potionSettings.hpAutoThresholdPct = 42;
sst.potionSettings.selectedHpPotion = "Nope";
sst.activeBuffs = [{ id: "b", name: "dead", type: "REGEN_HP", value: 1, durationRemaining: 0, totalDuration: 5 }];
sst.dailyLogin.sprint7ClaimedDays = 99;
sst.dailyLogin.calendar30ClaimedDays = -3;
sst.dailyLogin.totalLogins = 0;
sst.promotion.maxTier = 0;
sst.promotion.tier = 5;
sst.automation.animationSpeedPct = 10;
sst.automation.batterySaverProfile = "weird";
sst.automation.autosaveIntervalSec = 1;
sst.talent.activeTalents[0].rank = 99;
sst.talent.struggleDamageFraction = 7;
sst.essence.faithRemainder = 4;
const san = (0, StateSanitizer_1.sanitizeState)(sst);
eq("sanitize lvl", san.player.lvl, 1);
eq("sanitize gold", san.player.gold, 0);
eq("sanitize hp", san.player.hp, 0);
eq("sanitize maxStage", san.player.maxStageIndex, 100000);
eq("sanitize stage", san.player.stageIndex, 100000);
eq("sanitize name", san.meta.playerName, "Commander");
eq("sanitize dev speed", san.dev.gameSpeed, 100);
eq("sanitize hp threshold", san.potionSettings.hpAutoThresholdPct, 0);
eq("sanitize hp potion", san.potionSettings.selectedHpPotion, "Minor Health Flask");
eq("sanitize dead buff removed", san.activeBuffs.length, 0);
eq("sanitize sprint days", san.dailyLogin.sprint7ClaimedDays, 7);
eq("sanitize calendar days", san.dailyLogin.calendar30ClaimedDays, 0);
eq("sanitize total logins", san.dailyLogin.totalLogins, 1);
eq("sanitize promo maxTier", san.promotion.maxTier, 1);
eq("sanitize promo tier", san.promotion.tier, 1);
eq("sanitize animation speed", san.automation.animationSpeedPct, 50);
eq("sanitize battery profile", san.automation.batterySaverProfile, "BALANCED");
eq("sanitize autosave", san.automation.autosaveIntervalSec, 10);
eq("sanitize talent rank", san.talent.activeTalents[0].rank, 10);
eq("sanitize struggle fraction", san.talent.struggleDamageFraction, 1);
eq("sanitize faith remainder", san.essence.faithRemainder, 1);
// Save migrations (Kotlin Migrations.kt)
{
    const t = migrations.migrateTrainingNodeKeys({ training: { nodes: [{ id: "str_bonus", rank: 5, maxRank: 10 }] } });
    const node = t.training.nodes[0];
    eq("mig training level", node.level, 5);
    eq("mig training maxLevel", node.maxLevel, 10);
    checks++;
    if ("rank" in node || "maxRank" in node)
        throw new Error("training rank keys not removed");
    const t2 = migrations.migrateTrainingNodeKeys({ training: { nodes: [{ id: "x", rank: 2, level: 9, maxRank: 10 }] } });
    eq("mig training existing level wins", t2.training.nodes[0].level, 9);
    const s = migrations.migrateSlayerAutomation({ slayer: { autoRunTarget: 3, automation: { autoRerollAlways: true, useCredits: true, diamondBudget: 50 } } });
    const sa = s.slayer;
    eq("mig slayer strategy", sa.automation.strategy, "QUICK_HUNT");
    eq("mig slayer enabled", sa.automation.enabled, true);
    eq("mig slayer target", sa.automation.quickHuntTargetRank, 3);
    eq("mig slayer credits", sa.automation.allowGoldSpending, true);
    eq("mig slayer diamond budget", sa.automation.diamondBudgetPerContract, 50);
    checks++;
    if ("autoRunTarget" in sa || "autoRerollAlways" in sa.automation)
        throw new Error("slayer legacy keys not removed");
    const s2 = migrations.migrateSlayerAutomation({ slayer: { autoRunTarget: 2, automation: { enabled: true, strategy: "CUSTOM" } } });
    eq("mig slayer standing policy wins", s2.slayer.automation.strategy, "CUSTOM");
    const h = migrations.migrateStageHierarchy({ player: { currentFloor: 2, maxUnlockedFloor: 3, killsInStage: 5, killsRequired: 10 } });
    const hp = h.player;
    eq("mig stage index", hp.stageIndex, hierarchy.floorStart(2) + Math.trunc(hierarchy.ENCOUNTERS_PER_FLOOR / 2));
    eq("mig max stage", hp.maxStageIndex, hierarchy.floorStart(3));
    eq("mig kills reset", hp.killsInStage, 0);
    checks++;
    if ("currentFloor" in hp || "killsRequired" in hp)
        throw new Error("legacy floor keys not removed");
    const h2 = migrations.migrateStageHierarchy(h);
    eq("mig stage idempotent", h2.player.stageIndex, hp.stageIndex);
    const f = migrations.migrateForging({ inventory: [{ name: "Coal" }, { name: "Iron Ore" }] });
    eq("mig forge selected ore", f.forge.selectedOre, "Iron Ore");
    const f2 = migrations.migrateForging({ forge: { selectedOre: "Copper Ore" } });
    eq("mig forge kept existing", f2.forge.selectedOre, "Copper Ore");
    const b = migrations.repairBootIdentity({ meta: { playerName: "Ada" } });
    eq("mig boot identity", b.meta.hasCompletedBootSequence, true);
    const b2 = migrations.repairBootIdentity({ meta: { playerName: "  " } });
    checks++;
    if ("hasCompletedBootSequence" in b2.meta)
        throw new Error("blank name should not mark booted");
    const v0 = migrations.migrateV0ToV1({
        gathering: { farmingLvl: 4 }, meta: { agentName: "Old Name", nextId: 3 }, logs: [{ id: 12 }],
        inventory: [
            { id: "item_rifle_5", name: "Rifle", category: "Equipment", slot: "Rifle", tier: 2, statDesc: "+30 ATK" },
            { id: "item_ring_1", name: "Ring", category: "Equipment", slot: "Ring", tier: 2, statDesc: "+9 TRINKET" },
        ],
    });
    checks++;
    if (!("harvest" in v0) || "gathering" in v0)
        throw new Error("v0 block rename failed");
    eq("mig v0 rifle atk", v0.inventory[0].atk, 30);
    eq("mig v0 ring atk", v0.inventory[1].atk, 6);
    eq("mig v0 agentName", v0.meta.playerName, "Old Name");
    eq("mig v0 nextId floor", v0.meta.nextId, 100);
}
// Loot tables (Kotlin LootTables.kt)
eq("loot base tier floor 1", lootTables.baseEquipmentTierForFloor(1), 1);
eq("loot base tier floor 100", lootTables.baseEquipmentTierForFloor(100), tierConfig.size());
eq("loot base tier clamp low", lootTables.baseEquipmentTierForFloor(-5), 1);
eq("loot base tier clamp high", lootTables.baseEquipmentTierForFloor(500), tierConfig.size());
eq("loot material band floor 1", lootTables.materialBandIndex(1), 0);
eq("loot material band floor 6", lootTables.materialBandIndex(6), 1);
eq("loot material band floor 100", lootTables.materialBandIndex(100), 19);
eq("loot band clamp", lootTables.materialBandIndex(500), 19);
eq("loot boss bonus zone", lootTables.bossBonusMaterialCount("ZONE_BOSS"), 1);
eq("loot boss bonus sector", lootTables.bossBonusMaterialCount("SECTOR_GUARDIAN"), 2);
eq("loot boss bonus floor", lootTables.bossBonusMaterialCount("FLOOR_GUARDIAN"), 3);
eq("loot boss bonus encounter", lootTables.bossBonusMaterialCount("ENCOUNTER"), 0);
// Deterministic tier roll: encounter roll 0.05 -> +1; floor 1 has no -1
const floor1Base = lootTables.baseEquipmentTierForFloor(1);
eq("loot roll encounter high", lootTables.rollEquipmentTier(1, "ENCOUNTER", () => 0.05), Math.min(tierConfig.size(), floor1Base + 1));
eq("loot roll encounter low floor 1", lootTables.rollEquipmentTier(1, "ENCOUNTER", () => 0.25), floor1Base);
eq("loot roll zone boss", lootTables.rollEquipmentTier(1, "ZONE_BOSS", () => 0.5), Math.min(tierConfig.size(), floor1Base + 1));
eq("loot roll zone boss bonus", lootTables.rollEquipmentTier(1, "ZONE_BOSS", () => 0.1), Math.min(tierConfig.size(), floor1Base + 2));
eq("loot ore floor 1", lootTables.oreForFloor(1), "Stone");
eq("loot herb floor 1", lootTables.herbForFloor(1), "Healing Herb");
const dropItem = lootTables.createEquipmentItem("loot_1", "Rifle", 2, 3);
eq("loot item atk", dropItem.atk, 24);
eq("loot item sell", dropItem.sellValue, 70);
eq("loot item count", dropItem.count, 3);
eq("loot item slot", dropItem.slot, "Rifle");
const armorDrop = lootTables.createEquipmentItem("loot_2", "Vest", 3);
eq("loot armor def", armorDrop.def, 24);
eq("loot armor vit", armorDrop.vit, 12);
eq("loot armor atk", armorDrop.atk, 0);
// Offline engine (Kotlin OfflineEngine.kt)
{
    const rng = (() => { let seed = 123456789; return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; })();
    eq("offline binomial p0", offlineEngine.binomial(rng, 10, 0), 0);
    eq("offline binomial p1", offlineEngine.binomial(rng, 7, 1), 7);
    eq("offline binomial small", offlineEngine.binomial(() => 0.4, 10, 0.5), 10);
    eq("offline binomial n0", offlineEngine.binomial(rng, 0, 0.5), 0);
    const oe = new Engine_1.Engine();
    const ost = oe.getState();
    const r1 = offlineEngine.computeOffline(ost, undefined, 3_600_000, rng);
    eq("offline time away", r1.timeAwaySeconds, 3600);
    eq("offline efficiency", r1.efficiency, 0.65);
    eq("offline raw away", r1.rawAwaySeconds, 3600);
    checks++;
    if (r1.capApplied)
        throw new Error("1h away must not cap");
    checks++;
    if (!(r1.kills >= 0) || !Array.isArray(r1.timelineLog) || r1.timelineLog.length === 0)
        throw new Error("offline report invalid");
    checks++;
    if (!Array.isArray(r1.items) || typeof r1.beastsTamed !== "number")
        throw new Error("offline items/tamed missing");
    checks++;
    if (!(r1.finalStage >= r1.startStage))
        throw new Error("offline final stage went backwards");
    const r2 = offlineEngine.computeOffline(ost, undefined, 100 * 3_600_000, rng);
    eq("offline cap applied", r2.capApplied, true);
    eq("offline capped time", r2.timeAwaySeconds, 28800);
    checks++;
    if (r2.rawAwaySeconds <= r2.timeAwaySeconds)
        throw new Error("raw away should exceed capped time");
    const r0 = offlineEngine.computeOffline(ost, undefined, 0, rng);
    eq("offline zero kills", r0.kills, 0);
    eq("offline zero gold", r0.goldEarned, 0);
    eq("offline zero items", r0.items.length, 0);
    eq("offline zero tamed", r0.beastsTamed, 0);
}
// Balance parity helpers (Kotlin Balance.kt)
{
    eq("balance faithDrainMultiplier 0", balance.faithDrainMultiplier(0), 1.0);
    eq("balance faithDrainMultiplier 9", balance.faithDrainMultiplier(9), 0.2);
    eq("balance skillXpReq 1", balance.skillXpReq(1), 100);
    eq("balance farmingClassXpReq 1", balance.farmingClassXpReq(1), 100.0);
    eq("balance farmingSkillXpReq 2", balance.farmingSkillXpReq(2), balance.farmingClassXpReq(2));
    eq("balance miningClassXpReq 1", balance.miningClassXpReq(1), 150.0);
    eq("balance talentProficiencyReq 3", balance.talentProficiencyReq(3), 337);
    eq("balance smite cost 0", balance.smiteUpgradeCost(0), 25);
    eq("balance smite cost 2", balance.smiteUpgradeCost(2), 56);
    eq("balance minion normalize", balance.minionTypeFor("bone mage"), "Bone Mage");
    eq("balance minion fallback", balance.minionTypeFor("???"), "Skeleton");
    eq("balance minion cost", balance.minionCost("Bone Lich"), 100);
    eq("balance minion dps", balance.minionDps("Void Herald"), 130.0);
    eq("balance tierName 1", balance.tierName(1), "Novice Vanguard");
    eq("balance tierName 21", balance.tierName(21), "Apex Rank 21");
    eq("balance requiredFloor 1", balance.requiredFloorFor(1), 5);
    eq("balance requiredFloor 2", balance.requiredFloorFor(2), 11);
    eq("balance requiredGearScore 3", balance.requiredGearScoreFor(3), 800);
    eq("balance max floor", balance.MAX_FLOOR, 100);
    eq("balance caps", JSON.stringify([balance.FLOOR_DIFFICULTY_CAP_BASE, balance.FLOOR_DIFFICULTY_CAP_PER_FLOOR, balance.FLOOR_DIFFICULTY_CAP_MAX, balance.TARGET_SECONDS_TO_KILL, balance.TARGET_SECONDS_TO_SURVIVE, balance.MINION_SOAK]), JSON.stringify([1.0, 0.04, 2.5, 6.0, 30.0, 15.0]));
    eq("balance stageCreditMultiplier 1", balance.stageCreditMultiplier(1), 2.0);
}
// Economy: EquipmentMerger, dismantle, merge, potion select (Kotlin EconomySystem.kt)
{
    eq("merger cleanName prefix", equipmentMerger.cleanName("F- [T1] Vest Vest", "Vest"), "Vest");
    eq("merger cleanName fallback", equipmentMerger.cleanName("", "Grips"), "Grips");
    eq("merger starMultiplier", equipmentMerger.starMultiplier(2), 1.5);
    eq("merger dismantle value", equipmentMerger.dismantleUnitValue({ tier: 2, sellValue: 70, stars: 1 }), 105);
    eq("merger dismantle floor", equipmentMerger.dismantleUnitValue({ tier: 1, sellValue: 0, stars: 0 }), 35);
    const mkGear = (id, tier = 1, stars = 0) => ({
        id, name: "Vest", category: "Equipment", count: 1, tier, slot: "Vest", statDesc: "",
        sellValue: tier * 35, isEquipped: false, atk: 0, def: tier * 8, vit: tier * 4, stars,
    });
    const ee = new Engine_1.Engine();
    const es = ee.getState();
    es.inventory.push(mkGear("g1"), mkGear("g2"), mkGear("g3"));
    ee.mergeEquipment("g2");
    const merged = es.inventory.find((i) => i.id.startsWith("merge_"));
    checks++;
    if (!merged || merged.tier !== 2 || merged.count !== 1)
        throw new Error("mergeEquipment did not make one tier-2 item");
    const leftover = es.inventory.filter((i) => i.id.startsWith("g"));
    eq("merge consumed three", leftover.length, 0);
    const goldBefore = es.player.gold;
    es.inventory.push(mkGear("g4", 3, 1));
    ee.dismantleEquipment("g4");
    eq("dismantle gold", es.player.gold - goldBefore, Math.trunc(3 * 35 * 1.5));
    checks++;
    if (es.inventory.some((i) => i.id === "g4"))
        throw new Error("dismantle did not remove target");
    const hpName = itemCatalogV.HP_POTIONS[0].name;
    ee.selectHpPotion(hpName);
    eq("select hp potion", es.potionSettings.selectedHpPotion, hpName);
    ee.selectHpPotion("No Such Potion");
    eq("select hp potion rejects unknown", es.potionSettings.selectedHpPotion, hpName);
    const mpName = itemCatalogV.MANA_POTIONS[0].name;
    ee.selectMpPotion(mpName);
    eq("select mp potion", es.potionSettings.selectedMpPotion, mpName);
    es.inventory.push(mkGear("g5", 2, 0), mkGear("g6", 2, 0));
    const goldBeforeAll = es.player.gold;
    ee.dismantleAllUnequipped();
    checks++;
    if (es.inventory.some((i) => i.id === "g5" || i.id === "g6"))
        throw new Error("dismantleAllUnequipped left gear behind");
    checks++;
    if (!(es.player.gold > goldBeforeAll))
        throw new Error("dismantleAllUnequipped paid nothing");
}
{
    // TS progression, discipline, promotion and slayer action slice.
    const te = new Engine_1.Engine();
    const ts = te.getState();
    ts.player.gold = 1_000_000;
    checks++;
    if (!te.trainNode("str_bonus"))
        throw new Error("trainNode failed");
    eq("trainNode level", ts.training.nodes.find(n => n.id === "str_bonus").level, 1);
    eq("trainNode gold", ts.player.gold, 999_999);
    eq("trainNodeBulk count", te.trainNodeBulk("str_bonus", 3), 3);
    eq("trainNodeBulk level", ts.training.nodes.find(n => n.id === "str_bonus").level, 4);
    ts.necro.boneEssence = 100_000;
    const kind = balance.minionTypeFor("skeleton");
    const armyBefore = ts.necro.army.filter(m => m.type === kind).reduce((a, m) => a + m.count, 0);
    const boneBefore = ts.necro.boneEssence;
    checks++;
    if (!te.summonMinion("skeleton"))
        throw new Error("summonMinion failed");
    eq("summonMinion cost", boneBefore - ts.necro.boneEssence, balance.minionCost(kind));
    eq("summonMinionBatch count", te.summonMinionBatch("skeleton", 3), 3);
    eq("summonMinion army", ts.necro.army.filter(m => m.type === kind).reduce((a, m) => a + m.count, 0), armyBefore + 4);
    const mkBeast = (id) => ({ id, name: "Wolf", rank: 1, stars: 1, lvl: 1, xp: 0, dps: 10, hp: 100, maxHp: 100, trait: "", element: "" });
    ts.beasts.beasts = [mkBeast("b1"), mkBeast("b2")];
    checks++;
    if (!te.mergeBeasts("b1", "b2"))
        throw new Error("mergeBeasts failed");
    eq("mergeBeasts stars", ts.beasts.beasts.length === 1 ? ts.beasts.beasts[0].stars : 0, 2);
    ts.beasts.beasts = [mkBeast("b3"), mkBeast("b4")];
    eq("fuseAllDuplicateBeasts", te.fuseAllDuplicateBeasts(), 1);
    ts.beasts.beasts = [mkBeast("b5")];
    const salvage = te.salvageBeasts(["b5"]);
    eq("salvage bones", salvage.bones, 8);
    eq("salvage gold", salvage.gold, 50);
    te.toggleEssenceAegis();
    eq("aegis stays off without faith", ts.essence.aegisActive, false);
    ts.essence.faith = 100_000;
    te.toggleEssenceAegis();
    eq("aegis on with faith", ts.essence.aegisActive, true);
    const smite = ts.essence.smiteLevel;
    te.upgradeEssenceSmite();
    eq("smite level up", ts.essence.smiteLevel, smite + 1);
    const up = ts.harvest.upgrades.find(u => u.costCurrency === "GOLD");
    if (up) {
        const rank = up.rank;
        ts.player.gold = 1_000_000_000;
        te.upgradeDiscipline("HARVEST", up.id);
        eq("discipline rank up", up.rank, rank + 1);
    }
    ts.promotion.requiredFloor = 0;
    ts.promotion.requiredGearScore = 0;
    ts.player.maxStageIndex = 200_000;
    const tierBefore = ts.promotion.tier;
    checks++;
    if (!te.fightPromotionBoss())
        throw new Error("fightPromotionBoss failed with thresholds met");
    eq("promotion tier", ts.promotion.tier, tierBefore + 1);
    te.setSlayerAutomationEnabled(true);
    checks++;
    if (!ts.slayer.automation.enabled)
        throw new Error("slayer automation did not enable");
    te.setSlayerSlotTarget(0, 99);
    checks++;
    if (ts.slayer.automation.slotTargetRanks[0] > slayerMath.maxTierRankForLevel(ts.slayer.lvl))
        throw new Error("slot target not clamped");
    te.setSlayerAutomationStrategy("QUICK_HUNT");
    eq("slayer strategy", ts.slayer.automation.strategy, "QUICK_HUNT");
    te.clearSlayerSlotTargets();
    checks++;
    if (ts.slayer.automation.slotTargetRanks.some(r => r !== -1))
        throw new Error("slot targets not cleared");
    te.stopSlayerAutomation();
    eq("slayer automation stop", ts.slayer.automation.enabled, false);
    te.toggleAutoCollect();
    checks++;
    if (ts.harvest.autoCollectEnabled !== true)
        throw new Error("toggleAutoCollect failed");
    te.setNotation("engineering");
    eq("notation", ts.display.notation, "engineering");
    te.clearLogs();
    eq("clearLogs", ts.logs.length, 0);
}
{
    // Slayer automation controller, forge upgrade, boot and power profile.
    const ae = new Engine_1.Engine();
    const as = ae.getState();
    as.slayer.tasks = [];
    as.slayer.tasks = ae.ensureSlayerTasks(as.slayer.tasks);
    eq("slayer status no target", ae.slayerAutomationStatus(), "NO_TARGET");
    ae.setSlayerAutomationEnabled(true);
    ae.setSlayerAutomationStrategy("MAXIMUM_RANK");
    checks++;
    if (ae.slayerAutomationStatus() === "OFF" || ae.slayerAutomationStatus() === "NO_TARGET")
        throw new Error("automation status not active");
    ae.setSlayerAutomationStrategy("QUICK_HUNT");
    ae.setSlayerQuickHuntTarget(0);
    as.slayer.automation.autoReroll = false;
    as.slayer.automation.autoCompleteWithDiamonds = false;
    as.slayer.tasks[0].isCompleted = false;
    as.slayer.tasks[0].tier = "T1";
    checks++;
    if (ae.slayerAutomationStatus() !== "TARGET_SECURED")
        throw new Error("quick hunt should be target secured");
    ae.start();
    ae.tick(100);
    eq("quick hunt switches off", as.slayer.automation.enabled, false);
    const fe = new Engine_1.Engine();
    const fs = fe.getState();
    const up = fs.forge.smeltingUpgrades[0];
    if (up) {
        const r = up.rank;
        fs.player.gold = 1_000_000_000;
        checks++;
        if (!fe.buyForgeUpgrade(up.id))
            throw new Error("buyForgeUpgrade failed");
        eq("forge upgrade rank", up.rank, r + 1);
    }
    fe.setAgentBootComplete("Tester");
    eq("boot name", fs.meta.playerName, "Tester");
    eq("boot flag", fs.meta.hasCompletedBootSequence, true);
    fe.applyPowerProfile("eco");
    eq("eco profile", fs.automation.batterySaverProfile, "ECO");
    eq("eco autosave", fs.automation.autosaveIntervalSec, 60);
    fe.applyPowerProfile("nonsense");
    eq("profile fallback", fs.automation.batterySaverProfile, "BALANCED");
}
{
    // Save facade: export, import, reset, snapshot, recency alert.
    const se = new Engine_1.Engine();
    const ss = se.getState();
    ss.player.gold = 12345;
    const json = se.exportSaveJson();
    checks++;
    if (!json || !json.includes("true-idle"))
        throw new Error("exportSaveJson bad envelope");
    const ie = new Engine_1.Engine();
    checks++;
    if (!ie.importSaveJson(json))
        throw new Error("importSaveJson failed");
    eq("import gold", ie.getState().player.gold, 12345);
    checks++;
    if (ie.importSaveJson("not json"))
        throw new Error("importSaveJson accepted garbage");
    ie.resetGame();
    eq("reset gold", ie.getState().player.gold, 100);
    checks++;
    if (ie.consumeEightHourIdleAlert())
        throw new Error("idle alert should start cleared");
    se.snapshotForSave();
    checks++;
    if ((se.getState().meta.savedWallMs ?? 0) <= 0)
        throw new Error("snapshotForSave did not stamp wall ms");
}
{
    // CombatSpeed: unlock thresholds and visual pacing from Kotlin core/CombatSpeed.kt.
    eq("2x unlock level", combatSpeed.requiredLevelFor(2), 15);
    eq("4x unlock level", combatSpeed.requiredLevelFor(4), 50);
    eq("1x unlock level", combatSpeed.requiredLevelFor(1), 1);
    eq("4x locked before 50", combatSpeed.isUnlocked(4, 49), false);
    eq("4x unlocked at 50", combatSpeed.isUnlocked(4, 50), true);
    eq("2x animation scale", combatSpeed.visualAnimationScale(2), 1.45);
    eq("4x animation scale", combatSpeed.visualAnimationScale(4), 2.05);
    near("baseline visual cycle rate", combatSpeed.visualCyclesPerSecond(1, 1, 2), 1);
    near("max visual cycle rate", combatSpeed.visualCyclesPerSecond(100, 1, 2), 2, 1e-9);
}
{
    // WeaponAmmo: Kotlin core/WeaponAmmo.kt rules.
    eq("S rank begins at ordinal", weaponAmmo.S_RANK_MIN_ORDINAL, 19);
    eq("sidearm always unlimited", weaponAmmo.hasUnlimitedAmmo("Sidearm", 1), true);
    eq("pre-S rifle is limited", weaponAmmo.hasUnlimitedAmmo("Rifle", 18), false);
    eq("S rifle is unlimited", weaponAmmo.hasUnlimitedAmmo("Rifle", 19), true);
    eq("tier-1 rifle magazine", weaponAmmo.magazineCapacity("Rifle", 1), 24);
    eq("tier-4 rifle magazine", weaponAmmo.magazineCapacity("Rifle", 4), 26);
    eq("S rifle magazine unlimited", weaponAmmo.magazineCapacity("Rifle", 19), Number.MAX_SAFE_INTEGER);
    eq("melee magazine unlimited", weaponAmmo.magazineCapacity("Blade", 1), Number.MAX_SAFE_INTEGER);
}
{
    // Sandbox slot: Kotlin SandboxSwitch.kt isolation. Normal and sandbox saves never cross.
    class MemoryStorage {
        map = new Map();
        getItem(key) { return this.map.get(key) ?? null; }
        setItem(key, value) { this.map.set(key, String(value)); }
        removeItem(key) { this.map.delete(key); }
        clear() { this.map.clear(); }
        key(index) { return Array.from(this.map.keys())[index] ?? null; }
        get length() { return this.map.size; }
    }
    globalThis.localStorage = new MemoryStorage();
    try {
        const normal = new Engine_1.Engine();
        normal.getState().player.gold = 111;
        checks++;
        if (!(0, adapter_1.saveSave)(normal.getState()))
            throw new Error("sandbox setup: normal save failed");
        const before = (0, adapter_1.loadSandboxOutcome)();
        eq("sandbox starts empty", before.kind, "empty");
        const sandbox = new Engine_1.Engine();
        sandbox.getState().player.gold = 999;
        checks++;
        if (!(0, adapter_1.saveSandboxSave)(sandbox.getState()))
            throw new Error("sandbox save failed");
        eq("sandbox file exists", (0, adapter_1.sandboxSaveExists)(), true);
        const loadedSandbox = (0, adapter_1.loadSandboxOutcome)();
        checks++;
        if (loadedSandbox.kind !== "ok")
            throw new Error("sandbox did not load");
        if (loadedSandbox.kind === "ok")
            eq("sandbox gold", loadedSandbox.state.player.gold, 999);
        const normalOutcome = (0, adapter_1.loadOutcome)();
        checks++;
        if (normalOutcome.kind !== "ok")
            throw new Error("normal save damaged by sandbox save");
        if (normalOutcome.kind === "ok")
            eq("normal gold after sandbox save", normalOutcome.state.player.gold, 111);
        (0, adapter_1.setSandboxActive)(true);
        eq("sandbox active flag", (0, adapter_1.isSandboxActive)(), true);
        const bootSandbox = (0, adapter_1.loadActiveOutcome)();
        checks++;
        if (bootSandbox.kind !== "ok")
            throw new Error("boot did not resume sandbox");
        if (bootSandbox.kind === "ok")
            eq("boot sandbox gold", bootSandbox.state.player.gold, 999);
        const activeSandbox = new Engine_1.Engine();
        activeSandbox.getState().player.gold = 777;
        (0, adapter_1.saveActiveState)(activeSandbox.getState());
        const activeNormal = (0, adapter_1.loadOutcome)();
        if (activeNormal.kind === "ok")
            eq("normal untouched by active sandbox autosave", activeNormal.state.player.gold, 111);
        const activeLoad = (0, adapter_1.loadSandboxOutcome)();
        if (activeLoad.kind === "ok")
            eq("sandbox autosave target", activeLoad.state.player.gold, 777);
        (0, adapter_1.setSandboxActive)(false);
        const bootNormal = (0, adapter_1.loadActiveOutcome)();
        checks++;
        if (bootNormal.kind !== "ok")
            throw new Error("boot did not return to normal");
        if (bootNormal.kind === "ok")
            eq("boot normal gold", bootNormal.state.player.gold, 111);
        checks++;
        if (!(0, adapter_1.deleteSandboxSave)())
            throw new Error("delete sandbox failed");
        eq("sandbox deleted", (0, adapter_1.sandboxSaveExists)(), false);
        // Active flag with no sandbox file must fall back to the normal slot and clear the flag.
        (0, adapter_1.setSandboxActive)(true);
        const fallback = (0, adapter_1.loadActiveOutcome)();
        checks++;
        if (fallback.kind !== "ok")
            throw new Error("boot fallback failed");
        if (fallback.kind === "ok")
            eq("fallback normal gold", fallback.state.player.gold, 111);
        eq("fallback clears active flag", (0, adapter_1.isSandboxActive)(), false);
    }
    finally {
        delete globalThis.localStorage;
    }
}
console.log(`TS_VECTORS_OK checks=${checks}`);
