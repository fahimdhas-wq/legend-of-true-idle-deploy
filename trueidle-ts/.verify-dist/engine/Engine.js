"use strict";
// ─── TrueIdle Engine (TypeScript) — game loop + tick ───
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
exports.Engine = exports.POWER_PROFILES = void 0;
const CombatMath_1 = require("../core/CombatMath");
const CombatSpeed_1 = require("../core/CombatSpeed");
const DerivedStats_1 = require("../core/DerivedStats");
const xpCurves = __importStar(require("../core/XpCurves"));
const SaturatingMath_1 = require("../core/SaturatingMath");
const Balance_1 = require("../core/Balance");
const StageHierarchy_1 = require("../core/StageHierarchy");
const forging = __importStar(require("../core/ForgingCatalog"));
const harvestXp = __importStar(require("../core/HarvestXp"));
const questCatalog = __importStar(require("../core/QuestCatalog"));
const Achievements_1 = require("../core/Achievements");
const itemCatalog = __importStar(require("../core/ItemCatalog"));
const dailyLogin = __importStar(require("../core/DailyLogin"));
const talentMath = __importStar(require("../core/TalentMath"));
const StateSanitizer_1 = require("../core/StateSanitizer");
const slayerMath = __importStar(require("../core/SlayerMath"));
const content = __importStar(require("../core/ContentCatalog"));
const tierConfig = __importStar(require("../core/TierConfig"));
const equipmentMerger = __importStar(require("../core/EquipmentMerger"));
const trainingCaps = __importStar(require("../core/TrainingCaps"));
const saveAdapter = __importStar(require("../save/adapter"));
const devTools = __importStar(require("./DevTools"));
const BigNumberFormatter_1 = require("../core/BigNumberFormatter");
const lootTables = __importStar(require("../core/LootTables"));
const offlineEngine = __importStar(require("../core/OfflineEngine"));
const Balance_2 = require("../core/Balance");
const balance = __importStar(require("../core/Balance"));
const TierConfig_1 = require("../core/TierConfig");
const Defaults_1 = require("./Defaults");
exports.POWER_PROFILES = ["ECO", "BALANCED", "PERFORMANCE"];
class Engine {
    state;
    running = false;
    playTimeSubSec = 0;
    questCooldown = 0;
    forgeAutoCooldown = 0;
    forgeCraftCooldown = 0;
    respawnLeft = 0;
    hpPotionCooldown = 0;
    mpPotionCooldown = 0;
    slayerAutomationCooldown = 0;
    slayerAutomationCursor = 0;
    eightHourIdleAlertPending = false;
    constructor() {
        this.state = this.createDefaultState();
        this.state.slayer.tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
    }
    createDefaultState() {
        return {
            meta: { savedWallMs: 0, savedElapsedMs: 0, bootCount: 0, nextId: 100, playerName: "Hero", hasCompletedBootSequence: false },
            lifetime: { totalKills: 0, oresMined: 0, herbsHarvested: 0, beastsTamed: 0, forged: 0, brewed: 0, defeats: 0, playTimeSeconds: 0, slayerMissions: 0, rerolls: 0, diamondsSpent: 0 },
            player: { lvl: 1, xp: 0, gold: 100, diamonds: 0, hp: 100, shield: 25, mana: 50, stageIndex: 1, maxStageIndex: 1, currentFloor: 1, killsInStage: 0, autoAdvance: true, recoverLeft: 0, failuresInRow: 0, activeWeaponSlot: "Blade", combatSpeed: 1 },
            monster: { name: "Cave Rat", lvl: 1, hp: 82.5, maxHp: 82.5, shield: 0, maxShield: 0, damage: 10.5, armor: 1.5, tag: "Normal", isBoss: false, goldReward: 5, xpReward: 15, killsRequired: 10 },
            beasts: { lvl: 1, xp: 0, beasts: [{ id: "beast_1", name: "Dusk Wolf", rank: 1, stars: 1, lvl: 1, xp: 0, dps: 6, hp: 50, maxHp: 50, trait: "Pack Hunter", element: "Physical" }], upgrades: (0, Defaults_1.defaultBeastUpgrades)() },
            necro: { lvl: 1, xp: 0, boneEssence: 20, army: [{ id: "minion_1", type: "Skeleton", count: 2, lvl: 1, xp: 0, dps: 5, soak: 10 }], upgrades: (0, Defaults_1.defaultNecroUpgrades)() },
            harvest: { farmingLvl: 1, farmingXp: 0, miningLvl: 1, miningXp: 0, plots: (0, Defaults_1.defaultHarvestPlots)(), veins: (0, Defaults_1.defaultHarvestVeins)(), autoCollectUnlocked: false, autoCollectEnabled: false, upgrades: (0, Defaults_1.defaultHarvestUpgrades)() },
            armory: { smithingLvl: 1, smithingXp: 0, herbloreLvl: 1, herbloreXp: 0, upgrades: (0, Defaults_1.defaultArmoryUpgrades)(), discoveredRecipes: [] },
            forge: { selectedOre: "Copper Ore", batches: [], smeltingUpgrades: forging.defaultSmeltingUpgrades(), mergeUpgrades: forging.defaultMergeUpgrades(), autoSmelt: false, autoMerge: false, autoCraft: false, autoCraftTier: 1, barsSmelted: 0, mergesDone: 0 },
            training: { lvl: 1, xp: 0, nodes: (0, Defaults_1.defaultTrainingNodes)() },
            essence: { lvl: 1, xp: 0, faith: 50, faithRemainder: 0, aegisActive: true, smiteLevel: 1, upgrades: (0, Defaults_1.defaultEssenceUpgrades)() },
            slayer: { lvl: 1, xp: 0, slayerPoints: 10, currentTask: { id: "slayer_1", targetName: "Any Hostile", tier: "F-", targetFloor: 1, currentKills: 0, requiredKills: 15, rewardGold: 200, rewardPoints: 5, rewardDiamonds: 0, rewardFaith: 0, rewardBones: 0, isCompleted: false }, tasks: [], automation: { enabled: false, strategy: "MAINTAIN_BOARD", quickHuntTargetRank: -1, globalTargetRank: -1, slotTargetRanks: Array(20).fill(-1), autoReroll: true, allowGoldSpending: false, goldReserve: 0, goldBudgetPerAction: 0, autoCompleteWithDiamonds: false, diamondReserve: 0, diamondBudgetPerContract: 0, diamondSessionBudget: 0, intervalMs: 500, actionsThisSession: 0, diamondsSpentThisSession: 0 }, rerollCharges: 3, rerollStreak: 0, bonusPity: 0 },
            quests: { daily: { periodKey: "", baseline: { kills: 0, ores: 0, herbs: 0, beasts: 0, forged: 0, brewed: 0, slayerMissions: 0, rerolls: 0, diamondsSpent: 0, playSeconds: 0, maxFloor: 1, promotions: 1, minions: 0, heroLevel: 1, gearScore: 0 }, quests: [] }, weekly: { periodKey: "", baseline: { kills: 0, ores: 0, herbs: 0, beasts: 0, forged: 0, brewed: 0, slayerMissions: 0, rerolls: 0, diamondsSpent: 0, playSeconds: 0, maxFloor: 1, promotions: 1, minions: 0, heroLevel: 1, gearScore: 0 }, quests: [] }, monthly: { periodKey: "", baseline: { kills: 0, ores: 0, herbs: 0, beasts: 0, forged: 0, brewed: 0, slayerMissions: 0, rerolls: 0, diamondsSpent: 0, playSeconds: 0, maxFloor: 1, promotions: 1, minions: 0, heroLevel: 1, gearScore: 0 }, quests: [] }, repeated: [] },
            talent: { talentPoints: 5, struggleDamageTaken: 0, struggleDamageFraction: 0, struggleHpThreshold: 100, struggleArmorThreshold: 500, struggleManaThreshold: 150, struggleAtkThreshold: 250, struggleShieldThreshold: 200, activeTalents: (0, Defaults_1.defaultActiveTalents)(), struggleTalents: (0, Defaults_1.defaultStruggleTalents)() },
            automation: { autoEquipBestGear: true, manualEquipSlots: [], autoMergeBeasts: false, craftMaterialUsagePct: 100, autoBarUsagePct: 100, runInBackground: false, soundEnabled: true, reducedMotion: false, hapticsEnabled: true, adaptiveQualityEnabled: true, masterVolumePct: 100, sfxVolumePct: 100, celebrationSoundsEnabled: true, screenShakeEnabled: true, particleEffectsEnabled: true, scanlineEffectsEnabled: true, animationSpeedPct: 100, batterySaverEnabled: false, batterySaverAuto: false, batterySaverThresholdPct: 20, batterySaverProfile: "BALANCED", autosaveIntervalSec: 30 },
            display: { notation: "ALPHABETIC" },
            promotion: { tier: 1, maxTier: 20, tierName: "Novice Vanguard", requiredFloor: 5, requiredGearScore: 0, bonusPercent: 0 },
            potionSettings: { hpAutoThresholdPct: 0, mpAutoThresholdPct: 0, selectedHpPotion: "Minor Health Flask", selectedMpPotion: "Mana Infusion Tonic" },
            activeBuffs: [],
            dailyLogin: { lastClaimWallMs: 0, lastSprintClaimEpochDay: -1, lastCalendarClaimEpochDay: -1, sprint7ClaimedDays: 0, calendar30ClaimedDays: 0, totalLogins: 1, lastLoginEpochDay: -1 },
            dev: { gameSpeed: 1, unlockedAll: false, invulnerable: false, oneShot: false, infiniteMana: false, lastCommand: "", lastCommandResult: "" },
            inventory: (0, Defaults_1.defaultInventory)(),
            logs: (0, Defaults_1.defaultLogs)(),
            pendingOfflineLoot: null,
            pendingCraftCelebration: null,
            achievements: (0, Defaults_1.defaultAchievements)(),
        };
    }
    start() {
        this.running = true;
    }
    tick(dtMs) {
        if (!this.running)
            return;
        const dt = dtMs / 1000;
        const speed = Math.max(1, Math.min(10, this.state.dev.gameSpeed));
        const combatSpeed = (0, CombatSpeed_1.combatSpeedSanitize)(this.state.player.combatSpeed, this.state.player.lvl);
        const scaledDt = dt * speed;
        const combatDt = scaledDt * combatSpeed;
        // Kotlin GameEngine.tick order: day rollover first, then non-combat subsystems.
        this.checkDayRollover();
        this.tickPlayTime(scaledDt);
        this.tickBuffs(combatDt);
        this.tickTalentTimers(combatDt);
        this.autoTriggerTalents();
        this.tickRegeneration(combatDt);
        this.tickAegisDrain(combatDt);
        this.tickHarvest(scaledDt);
        this.tickDevOverrides();
        if (this.state.player.recoverLeft > 0) {
            this.tickRecovery(combatDt);
            this.tickForgeAndQuests(scaledDt);
            return;
        }
        if (this.respawnLeft > 0) {
            this.respawnLeft = Math.max(0, this.respawnLeft - combatDt);
            this.tickForgeAndQuests(scaledDt);
            return;
        }
        this.tickCombat(combatDt);
        this.tickForgeAndQuests(scaledDt);
    }
    tickTalentTimers(dt) {
        this.state.talent.activeTalents = talentMath.tickTimers(this.state.talent.activeTalents, dt);
    }
    tickDevOverrides() {
        const dev = this.state.dev;
        if (!dev.infiniteMana && !dev.invulnerable)
            return;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        if (dev.infiniteMana)
            this.state.player.mana = d.maxMana;
        if (dev.invulnerable) {
            this.state.player.hp = d.maxHp;
            this.state.player.shield = d.maxShield;
        }
    }
    tickRecovery(dt) {
        const remaining = Math.max(0, this.state.player.recoverLeft - dt);
        if (remaining === 0) {
            const d = (0, DerivedStats_1.derivedStats)(this.state);
            this.state.player.recoverLeft = 0;
            this.state.player.hp = d.maxHp;
            this.state.player.shield = d.maxShield;
            this.addLog("system", "SYSTEMS REBOOTED: Defensive shields and vital reserves restored.");
        }
        else {
            this.state.player.recoverLeft = remaining;
        }
    }
    tickForgeAndQuests(dt) {
        // Kotlin tickForge finishes smelting batches before one automation pass.
        this.smeltingTick(dt);
        this.forgeAutoCooldown -= dt;
        this.forgeCraftCooldown -= dt;
        if (this.forgeAutoCooldown <= 0) {
            this.forgeAutoCooldown = 0.5;
            if (this.state.forge.autoSmelt && forging.automationUnlocked(this.state.forge.smeltingUpgrades)) {
                this.startSmelting(forging.automatedBatches(this.state.forge.smeltingUpgrades), forging.reserveForUsage(this.state.automation.autoBarUsagePct));
            }
            if (this.state.forge.autoMerge && forging.mergeAutomationUnlocked(this.state.forge.mergeUpgrades)) {
                this.autoMergePass(forging.reserveForUsage(this.state.automation.autoBarUsagePct));
            }
        }
        if (this.forgeCraftCooldown <= 0 && this.state.forge.autoCraft) {
            this.forgeCraftCooldown = 5.0;
            this.craftTierSet(this.state.forge.autoCraftTier);
        }
        this.tickSlayerAutomation(dt);
        this.questCooldown -= dt;
        if (this.questCooldown <= 0) {
            this.questCooldown = 1.0;
            this.evaluateQuestPeriods();
        }
        this.evaluateAchievements();
    }
    tickPlayTime(dt) {
        this.playTimeSubSec += dt;
        if (this.playTimeSubSec >= 1) {
            const whole = Math.floor(this.playTimeSubSec);
            this.playTimeSubSec -= whole;
            this.state.lifetime.playTimeSeconds += whole;
        }
    }
    tickBuffs(dt) {
        if (this.state.activeBuffs.length === 0)
            return;
        const remaining = [];
        let changed = false;
        for (const b of this.state.activeBuffs) {
            const dur = b.durationRemaining - dt;
            if (dur > 0)
                remaining.push({ ...b, durationRemaining: dur });
            else
                changed = true;
        }
        this.state.activeBuffs = remaining;
        if (changed) { /* invalidate derived */ }
    }
    tickRegeneration(dt) {
        if (this.state.player.recoverLeft > 0)
            return;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        this.state.player.hp = Math.min(d.maxHp, this.state.player.hp + d.healthRegen * dt);
        this.state.player.shield = Math.min(d.maxShield, this.state.player.shield + d.shieldRegen * dt);
        this.state.player.mana = Math.min(d.maxMana, this.state.player.mana + d.manaRegen * dt);
    }
    tickAegisDrain(dt) {
        if (!this.state.essence.aegisActive)
            return;
        const rank = this.state.essence.upgrades.find(u => u.id === "faith_preserve")?.rank ?? 0;
        const mult = Math.max(0.2, 1 - 0.15 * rank);
        const accumulated = this.state.essence.faithRemainder + 0.5 * mult * dt;
        const whole = Math.floor(accumulated);
        if (this.state.essence.faith <= 0) {
            this.state.essence.aegisActive = false;
            this.state.essence.faithRemainder = 0;
        }
        else {
            const faith = Math.max(0, this.state.essence.faith - whole);
            this.state.essence.faith = faith;
            this.state.essence.faithRemainder = faith === 0 ? 0 : accumulated - whole;
            this.state.essence.aegisActive = faith > 0;
        }
    }
    /** Kotlin HarvestSystem.tick: growth advance, auto-collect, yield, HarvestXp, level-ups. */
    tickHarvest(dt) {
        const h = this.state.harvest;
        const speedRank = h.upgrades.find(u => u.id === "harvest_speed")?.rank ?? 0;
        const miningRank = h.upgrades.find(u => u.id === "mining_speed")?.rank ?? 0;
        const extraYield = (h.upgrades.find(u => u.id === "harvest_yield")?.rank ?? 0)
            + (this.state.armory.upgrades.find(u => u.id === "herb_yield")?.rank ?? 0);
        const extraOreYield = h.upgrades.find(u => u.id === "mining_yield")?.rank ?? 0;
        const farmMult = Math.max(0.20, Math.pow(0.97, h.farmingLvl - 1) * Math.pow(0.92, speedRank));
        const mineMult = Math.max(0.20, Math.pow(0.97, h.miningLvl - 1) * Math.pow(0.92, miningRank));
        const autoCollect = h.autoCollectUnlocked && h.autoCollectEnabled;
        const herbGains = new Map();
        const oreGains = new Map();
        let farmingXpGained = 0;
        let miningXpGained = 0;
        for (const plot of h.plots) {
            if (h.farmingLvl < plot.reqLvl) {
                plot.growthProgress = 0;
                plot.isReady = false;
                plot.autoQueue = false;
                continue;
            }
            const duration = Math.max(0.1, plot.durationSeconds * farmMult);
            const shouldAuto = plot.autoQueue || autoCollect;
            const baseYield = (2.0 + extraYield) * xpCurves.proficiencyYieldMultiplier(plot.proficiencyLevel);
            const proficiencyGain = Math.max(1, Math.trunc(baseYield));
            if (!shouldAuto) {
                if (!plot.isReady) {
                    const progress = plot.growthProgress + dt / duration;
                    plot.growthProgress = Math.min(1, progress);
                    if (progress >= 1)
                        plot.isReady = true;
                }
            }
            else {
                const cycle = this.harvestCycles(plot.growthProgress, plot.isReady, duration, dt);
                plot.growthProgress = cycle.progress;
                plot.isReady = false;
                if (cycle.batches > 0) {
                    herbGains.set(plot.herbName, (herbGains.get(plot.herbName) ?? 0) + baseYield * cycle.batches);
                    farmingXpGained = (0, SaturatingMath_1.saturatingAdd)(farmingXpGained, harvestXp.forYield(plot.herbName, baseYield) * cycle.batches);
                    for (let i = 0; i < cycle.batches; i++) {
                        const [nl, nx] = this.advanceProficiency(plot.proficiencyLevel, plot.proficiencyXp, proficiencyGain);
                        plot.proficiencyLevel = nl;
                        plot.proficiencyXp = nx;
                    }
                }
            }
        }
        for (const vein of h.veins) {
            if (h.miningLvl < vein.reqLvl) {
                vein.miningProgress = 0;
                vein.isReady = false;
                vein.autoQueue = false;
                continue;
            }
            const duration = Math.max(0.1, vein.durationSeconds * mineMult);
            const shouldAuto = vein.autoQueue || autoCollect;
            const baseYield = (3.0 + extraYield + extraOreYield) * xpCurves.proficiencyYieldMultiplier(vein.proficiencyLevel);
            const proficiencyGain = Math.max(1, Math.trunc(baseYield));
            if (!shouldAuto) {
                if (!vein.isReady) {
                    const progress = vein.miningProgress + dt / duration;
                    vein.miningProgress = Math.min(1, progress);
                    if (progress >= 1)
                        vein.isReady = true;
                }
            }
            else {
                const cycle = this.harvestCycles(vein.miningProgress, vein.isReady, duration, dt);
                vein.miningProgress = cycle.progress;
                vein.isReady = false;
                if (cycle.batches > 0) {
                    oreGains.set(vein.oreName, (oreGains.get(vein.oreName) ?? 0) + baseYield * cycle.batches);
                    miningXpGained = (0, SaturatingMath_1.saturatingAdd)(miningXpGained, harvestXp.forYield(vein.oreName, baseYield) * cycle.batches);
                    for (let i = 0; i < cycle.batches; i++) {
                        const [nl, nx] = this.advanceProficiency(vein.proficiencyLevel, vein.proficiencyXp, proficiencyGain);
                        vein.proficiencyLevel = nl;
                        vein.proficiencyXp = nx;
                    }
                }
            }
        }
        let farmingLvl = Math.max(1, Math.min(100, h.farmingLvl));
        let miningLvl = Math.max(1, Math.min(100, h.miningLvl));
        let farmingXp = Number.isFinite(h.farmingXp) ? Math.max(0, h.farmingXp) : 0;
        let miningXp = Number.isFinite(h.miningXp) ? Math.max(0, h.miningXp) : 0;
        if (herbGains.size > 0) {
            for (const [name, qty] of herbGains)
                this.addToInventory(name, qty);
            this.state.lifetime.herbsHarvested = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.herbsHarvested, herbGains.size);
            farmingXp = (0, SaturatingMath_1.saturatingAdd)(farmingXp, farmingXpGained);
        }
        if (oreGains.size > 0) {
            for (const [name, qty] of oreGains)
                this.addToInventory(name, qty);
            this.state.lifetime.oresMined = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.oresMined, oreGains.size);
            miningXp = (0, SaturatingMath_1.saturatingAdd)(miningXp, miningXpGained);
        }
        while (farmingLvl < 100 && farmingXp >= xpCurves.farmingClassXp(farmingLvl)) {
            farmingXp -= xpCurves.farmingClassXp(farmingLvl);
            farmingLvl++;
            this.addLog("class", `CLASS LEVEL UP: Farming reached Level ${farmingLvl}!`);
        }
        while (miningLvl < 100 && miningXp >= xpCurves.miningClassXp(miningLvl)) {
            miningXp -= xpCurves.miningClassXp(miningLvl);
            miningLvl++;
            this.addLog("class", `CLASS LEVEL UP: Mining reached Level ${miningLvl}!`);
        }
        if (farmingLvl >= 100)
            farmingXp = 0;
        if (miningLvl >= 100)
            miningXp = 0;
        h.farmingLvl = farmingLvl;
        h.farmingXp = farmingXp;
        h.miningLvl = miningLvl;
        h.miningXp = miningXp;
        h.autoCollectUnlocked = farmingLvl >= 10 || miningLvl >= 10;
    }
    /** Kotlin HarvestSystem.harvestCycles: batches completed in dt plus leftover progress. */
    harvestCycles(progressAtStart, isReady, durationSeconds, elapsedSeconds) {
        const duration = Math.max(0.1, durationSeconds);
        let batches = 0;
        let progress = 0;
        let remaining = Math.max(0, elapsedSeconds);
        if (isReady || progressAtStart >= 1)
            batches = 1;
        else
            progress = Math.max(0, Math.min(1, progressAtStart));
        while (remaining > 0 && batches < 500) {
            const needed = (1 - progress) * duration;
            if (remaining >= needed) {
                remaining -= needed;
                progress = 0;
                batches++;
            }
            else {
                progress += remaining / duration;
                remaining = 0;
            }
        }
        return { batches, progress: Math.max(0, Math.min(1, progress)) };
    }
    tickCombat(dt) {
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const monster = this.state.monster;
        const totalDpsValue = (0, CombatMath_1.totalDpsLite)(this.state.beasts, this.state.necro, this.state.talent.activeTalents.some(t => t.id === "support_overclock" && t.isActive), (0, CombatMath_1.heroDps)(d));
        const dealt = totalDpsValue * (0, CombatMath_1.mitigation)(monster.armor) * dt;
        if (monster.shield > 0) {
            const absorbed = Math.min(dealt, monster.shield);
            this.state.monster.shield = monster.shield - absorbed;
            this.state.monster.hp = Math.max(0, monster.hp - (dealt - absorbed));
        }
        else {
            this.state.monster.hp = Math.max(0, monster.hp - dealt);
        }
        const soakRank = this.state.necro.upgrades.find(u => u.id === "necro_soak")?.rank ?? 0;
        const soak = this.state.necro.army.reduce((acc, m) => acc + m.soak * m.count, 0);
        const soakReduction = (0, CombatMath_1.minionSoakReduction)(soak, soakRank);
        const aegisRed = (0, CombatMath_1.aegisReduction)(this.state.essence);
        const incomingRate = (0, CombatMath_1.incomingPerSec)(monster, d, aegisRed) * (1 - soakReduction);
        const monsterDmg = incomingRate * dt;
        if (this.state.player.shield > 0) {
            const absorbed = Math.min(monsterDmg, this.state.player.shield);
            this.state.player.shield = this.state.player.shield - absorbed;
            this.state.player.hp = Math.max(0, this.state.player.hp - (monsterDmg - absorbed));
        }
        else {
            this.state.player.hp = Math.max(0, this.state.player.hp - monsterDmg);
        }
        if (d.lifesteal > 0 && dealt > 0) {
            const stolen = dealt * d.lifesteal;
            this.state.player.hp = Math.min(d.maxHp, this.state.player.hp + stolen);
        }
        // Auto-potion deploy (Kotlin CombatResolution.tick): one deployment per pool per cooldown.
        this.hpPotionCooldown = Math.max(0, this.hpPotionCooldown - dt);
        this.mpPotionCooldown = Math.max(0, this.mpPotionCooldown - dt);
        const ps = this.state.potionSettings;
        if (this.hpPotionCooldown <= 0 && ps.hpAutoThresholdPct > 0 && d.maxHp > 0) {
            const hpPct = (this.state.player.hp / d.maxHp) * 100;
            if (hpPct <= ps.hpAutoThresholdPct && this.usePotionByName(ps.selectedHpPotion)) {
                this.hpPotionCooldown = 1.0;
            }
        }
        if (this.mpPotionCooldown <= 0 && ps.mpAutoThresholdPct > 0 && d.maxMana > 0) {
            const mpPct = (this.state.player.mana / d.maxMana) * 100;
            if (mpPct <= ps.mpAutoThresholdPct && this.usePotionByName(ps.selectedMpPotion)) {
                this.mpPotionCooldown = 1.0;
            }
        }
        if (monsterDmg > 0) {
            const accumulated = this.state.talent.struggleDamageFraction + monsterDmg;
            const whole = Math.floor(accumulated);
            this.state.talent.struggleDamageFraction = accumulated - whole;
            this.state.talent.struggleDamageTaken += whole;
        }
        if (this.state.monster.hp <= 0) {
            this.resolveKill();
        }
        if (this.state.player.hp <= 0 && this.state.monster.hp > 0) {
            this.resolveDeath();
        }
    }
    resolveKill() {
        const monster = this.state.monster;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const count = monster.isBoss ? 1 : 1;
        const xpGained = (0, SaturatingMath_1.saturatingMultiply)(Math.max(1, monster.xpReward), count);
        const goldGained = (0, SaturatingMath_1.saturatingMultiply)(monster.goldReward, count);
        this.state.lifetime.totalKills = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.lifetime.totalKills, count);
        // Slayer: increment kill count toward current open contract.
        this.tickSlayerKill();
        let lvl = Math.max(1, Math.min(100, this.state.player.lvl));
        let xp = lvl >= 100 ? 0 : (0, SaturatingMath_1.saturatingAddNonNegative)(this.state.player.xp, xpGained);
        let levels = 0;
        while (lvl < 100 && xp >= (0, Balance_1.playerXpReq)(lvl)) {
            xp -= (0, Balance_1.playerXpReq)(lvl);
            lvl++;
            levels++;
        }
        if (lvl >= 100)
            xp = 0;
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, goldGained);
        this.state.player.xp = xp;
        this.state.player.lvl = lvl;
        this.state.player.killsInStage += count;
        if (levels > 0) {
            const derived = (0, DerivedStats_1.derivedStats)(this.state);
            this.state.player.hp = derived.maxHp;
            this.state.player.shield = derived.maxShield;
            this.state.player.mana = derived.maxMana;
            this.state.talent.talentPoints = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.talent.talentPoints, levels);
        }
        if (monster.isBoss) {
            this.state.talent.talentPoints = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.talent.talentPoints, 2 * count);
        }
        const boneMult = 1 + 0.25 * (this.state.necro.upgrades.find(u => u.id === "necro_harvest")?.rank ?? 0);
        const bones = 1 * boneMult;
        this.state.necro.boneEssence = (0, SaturatingMath_1.saturatingAdd)(this.state.necro.boneEssence, bones * count);
        this.state.essence.faith = (0, SaturatingMath_1.saturatingAdd)(this.state.essence.faith, (monster.isBoss ? 5 : 1) * count);
        // Kotlin CombatResolution.resolveKill: taming, loot drops, boss trophy, auto-equip, beast merge.
        const stageTier = (0, StageHierarchy_1.tierOf)(this.state.player.stageIndex);
        this.rollTame(monster, d);
        const eqDropped = this.rollLoot(d, count, stageTier);
        if (monster.isBoss)
            this.grantTrophy(stageTier);
        if (this.state.automation.autoEquipBestGear && (eqDropped || monster.isBoss)) {
            this.autoEquipBestGear(true);
        }
        const startStage = this.state.player.stageIndex;
        const nextStage = Math.min(100000, startStage + count);
        const destination = this.state.player.autoAdvance ? nextStage : startStage;
        this.state.player.stageIndex = destination;
        this.state.player.maxStageIndex = Math.max(this.state.player.maxStageIndex, nextStage);
        this.state.player.killsInStage = 0;
        this.state.player.failuresInRow = 0;
        const newMonster = (0, Balance_1.generateMonsterForStage)(destination, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(this.state, d)));
        this.state.monster = newMonster;
        // Kotlin advanceStage sets the respawn gap after every kill.
        this.respawnLeft = balance.RESPAWN_GAP_SECONDS;
        this.addLog("gain", `HOSTILE NEUTRALIZED: ${monster.name.toUpperCase()} (+${goldGained} CR, +${xpGained} XP)`);
        if (this.state.automation.autoMergeBeasts)
            this.autoMergeBeasts();
        if (this.state.talent.activeTalents.length === 0)
            this.state.talent.activeTalents = (0, Defaults_1.defaultActiveTalents)();
    }
    /** Kotlin LootSystem: drop rolls against derived lootChance, with equipment share 35%. */
    rollLoot(d, rolls, stageTier) {
        const floor = (0, StageHierarchy_1.floorOf)(this.state.player.stageIndex);
        let equipDropped = false;
        const safeRolls = Math.max(1, Math.trunc(rolls));
        for (let i = 0; i < safeRolls; i++) {
            if (Math.random() >= d.lootChance)
                continue;
            if (Math.random() < lootTables.EQUIPMENT_DROP_SHARE) {
                this.awardEquipmentDrop(floor, stageTier, 1);
                equipDropped = true;
            }
            else if (Math.random() < 0.5) {
                this.awardOre(floor, 1);
            }
            else {
                this.awardHerb(floor, 1);
            }
        }
        return equipDropped;
    }
    addEquipmentDrop(item) {
        const idx = this.state.inventory.findIndex(inv => !inv.isEquipped && inv.category === "Equipment"
            && inv.slot.toLowerCase() === item.slot.toLowerCase()
            && inv.tier === item.tier && (inv.stars || 0) === (item.stars || 0)
            && inv.name.toLowerCase() === item.name.toLowerCase());
        if (idx >= 0)
            this.state.inventory[idx].count += item.count;
        else
            this.state.inventory.push(item);
    }
    awardEquipmentDrop(floor, stageTier, count) {
        const groups = ["Rifle", "Sidearm", "Blade", "Visor", "Vest", "Grips", "Node I", "Node II"];
        const group = groups[Math.floor(Math.random() * groups.length)];
        const tier = lootTables.rollEquipmentTier(floor, stageTier);
        const tierInfo = tierConfig.forOrdinal(tier);
        const item = lootTables.createEquipmentItem(`loot_${this.state.meta.nextId++}`, group, tier, count);
        this.addEquipmentDrop(item);
        const qtyPrefix = count > 1 ? `${count}x ` : "";
        this.addLog("loot", `TACTICAL DROP: Secured ${qtyPrefix}[${tierInfo.id}] ${item.name} (${item.statDesc})`);
    }
    awardOre(floor, count) {
        const ore = lootTables.oreForFloor(floor, Math.random);
        this.addToInventory(ore, count);
        this.state.lifetime.oresMined = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.oresMined, count);
        this.addLog("loot", `SALVAGE ACQUIRED: ${count > 1 ? `${count}x ` : ""}${ore}`);
    }
    awardHerb(floor, count) {
        const herb = lootTables.herbForFloor(floor, Math.random);
        this.addToInventory(herb, count);
        this.state.lifetime.herbsHarvested = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.herbsHarvested, count);
        this.addLog("loot", `SALVAGE ACQUIRED: ${count > 1 ? `${count}x ` : ""}${herb}`);
    }
    /** Kotlin LootSystem.grantTrophy: boss trophy, guaranteed gear drop and bonus materials. */
    grantTrophy(stageTier) {
        this.addToInventory("Boss Trophy", 1);
        this.addLog("loot", "TROPHY CLAIMED: Boss Trophy");
        const floor = (0, StageHierarchy_1.floorOf)(this.state.player.stageIndex);
        const bossTier = stageTier !== "ENCOUNTER" ? stageTier : "ZONE_BOSS";
        this.awardEquipmentDrop(floor, bossTier, 1);
        const bonus = lootTables.bossBonusMaterialCount(bossTier);
        if (bonus > 0) {
            this.awardOre(floor, bonus);
            this.awardHerb(floor, bonus);
        }
    }
    /** Kotlin LootSystem.rollTame: tame chance roll up to the beast cap. */
    rollTame(monster, d) {
        if (this.state.beasts.beasts.length >= Balance_2.BEAST_CAP)
            return;
        if (Math.random() >= d.tameChance)
            return;
        const beast = {
            id: `beast_${this.state.meta.nextId++}`, name: monster.name, rank: 1, stars: 1,
            lvl: 1, xp: 0, dps: Math.max(4, monster.damage * 0.6),
            hp: monster.maxHp * 0.5, maxHp: monster.maxHp * 0.5,
            trait: "Tamed Hunter", element: "",
        };
        this.state.beasts.beasts.push(beast);
        this.state.lifetime.beastsTamed = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.beastsTamed, 1);
        this.addLog("loot", `BEAST TAMED: Secured ${beast.name} into the squad!`);
    }
    /** Kotlin LootSystem.autoMergeBeasts: merge matching pairs, stars 5 -> rank up. */
    autoMergeBeasts() {
        const beasts = this.state.beasts.beasts;
        let merged = true;
        while (merged) {
            merged = false;
            const pairIdx = beasts.findIndex(a => !(a.rank >= 7 && a.stars >= 5) && beasts.some(b => b.id !== a.id && b.name === a.name && b.rank === a.rank && b.stars === a.stars));
            if (pairIdx < 0)
                break;
            const pair = beasts[pairIdx];
            const partnerIdx = beasts.findIndex(b => b.id !== pair.id && b.name === pair.name && b.rank === pair.rank && b.stars === pair.stars);
            if (partnerIdx < 0)
                break;
            const partner = beasts[partnerIdx];
            const evolves = pair.stars >= 5;
            const newRank = evolves ? Math.min(7, pair.rank + 1) : pair.rank;
            const newStars = evolves ? 1 : pair.stars + 1;
            const baseDps = Math.max(pair.dps, partner.dps);
            const baseHp = Math.max(pair.maxHp, partner.maxHp);
            const upgraded = {
                ...pair,
                rank: newRank, stars: newStars,
                lvl: Math.max(pair.lvl || 1, partner.lvl || 1),
                xp: Math.max(pair.xp || 0, partner.xp || 0),
                dps: baseDps * (evolves ? 1.8 : 1.5),
                hp: baseHp * (evolves ? 1.6 : 1.4),
                maxHp: baseHp * (evolves ? 1.6 : 1.4),
            };
            const remove = new Set([pair.id, partner.id]);
            for (let i = beasts.length - 1; i >= 0; i--)
                if (remove.has(beasts[i].id))
                    beasts.splice(i, 1);
            beasts.push(upgraded);
            if (evolves)
                this.addLog("milestone", `AUTO-EVOLVE: ${pair.name} ascended to Rank ${newRank} ★1!`);
            else
                this.addLog("milestone", `AUTO-MERGE: ${pair.name} upgraded to ★${newStars} (Rank ${newRank}).`);
            merged = true;
        }
    }
    resolveDeath() {
        const failures = this.state.player.failuresInRow + 1;
        this.state.lifetime.defeats = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.lifetime.defeats, 1);
        this.addLog("combat", "SYSTEMS REBOOTING: Hull compromised. Initializing emergency stasis.");
        let stage = this.state.player.stageIndex;
        let newFailures = failures;
        if (failures >= 3 && this.state.player.stageIndex > 1) {
            stage = this.state.player.stageIndex - 1;
            newFailures = 0;
        }
        this.state.player.hp = 0;
        this.state.player.recoverLeft = 3.0;
        this.state.player.failuresInRow = newFailures;
        this.state.player.stageIndex = stage;
        this.state.player.killsInStage = 0;
        this.respawnLeft = 0;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const newMonster = (0, Balance_1.generateMonsterForStage)(stage, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(this.state, d)));
        this.state.monster = newMonster;
    }
    smeltingTick(dt) {
        const completed = [];
        for (const batch of this.state.forge.batches) {
            batch.remainingSeconds -= dt;
            if (batch.remainingSeconds <= 0) {
                completed.push({ ore: batch.ore, bars: batch.bars });
            }
        }
        if (completed.length > 0) {
            this.state.forge.batches = this.state.forge.batches.filter(b => b.remainingSeconds > 0);
            for (const c of completed) {
                this.addToInventory(forging.barName(c.ore), c.bars);
                this.state.forge.barsSmelted += c.bars;
            }
            if (completed.length === 1) {
                const c = completed[0];
                this.addLog("gain", `SMELTING COMPLETE: ${c.bars}x ${forging.barName(c.ore)} from ${c.ore}`);
            }
            else {
                this.addLog("gain", `SMELTING COMPLETE: ${completed.length} batches delivered`);
            }
        }
    }
    /** Kotlin BarMergeSystem.autoMerge: one bounded pass, first affordable tier, one merge at a time. */
    autoMergePass(reservePct) {
        const mergeUpgrades = this.state.forge.mergeUpgrades;
        if (!forging.mergeAutomationUnlocked(mergeUpgrades))
            return;
        const ceiling = forging.mergeCeiling(mergeUpgrades);
        const passes = forging.mergesPerAutomationPass(mergeUpgrades);
        for (let pass = 0; pass < passes; pass++) {
            let merged = false;
            for (let tier = 1; tier < ceiling; tier++) {
                const fromBar = forging.barAtTier(tier);
                const toBar = forging.barAtTier(tier + 1);
                if (!fromBar || !toBar)
                    continue;
                const count = this.getBarCount(fromBar);
                const affordable = forging.affordableMerges(count, tier, mergeUpgrades, ceiling, 1, reservePct);
                if (affordable > 0) {
                    const ratio = forging.mergeRatio(tier, mergeUpgrades);
                    this.consumeBars(fromBar, ratio * affordable);
                    this.addToInventory(toBar, affordable);
                    this.state.forge.mergesDone += affordable;
                    this.addLog("gain", `BAR MERGE: ${ratio * affordable} ${fromBar} -> ${affordable} ${toBar}`);
                    merged = true;
                    break;
                }
            }
            if (!merged)
                break;
        }
    }
    /** Kotlin CraftingSystem.craftTierSet: one recipe per equipment group at the chosen tier. */
    craftTierSetInternal(tier) {
        const clampedTier = Math.max(1, Math.min(tierConfig.size(), tier));
        const usagePct = this.state.automation.craftMaterialUsagePct;
        const recycleRank = this.state.armory.upgrades.find(u => u.id === "resource_saving")?.rank ?? 0;
        const chosen = [];
        for (const slot of content.GROUPS) {
            const recipe = content.recipeFor(slot, clampedTier);
            if (!recipe)
                continue;
            const barIdx = this.state.inventory.findIndex(i => i.name === recipe.reqBar && i.category === "Resource");
            const owned = barIdx >= 0 ? this.state.inventory[barIdx].count : 0;
            if (barIdx < 0 || owned < recipe.reqQty)
                continue;
            const remainingAfter = owned - recipe.reqQty;
            const reserve = owned * (100 - usagePct) / 100;
            if (usagePct > 0 && remainingAfter < reserve)
                continue;
            const conserved = recycleRank > 0 && Math.random() < Math.min(0.60, 0.12 * recycleRank);
            if (!conserved) {
                if (this.state.inventory[barIdx].count > recipe.reqQty) {
                    this.state.inventory[barIdx].count -= recipe.reqQty;
                }
                else {
                    this.state.inventory.splice(barIdx, 1);
                }
            }
            chosen.push(recipe);
        }
        const tierId = tierConfig.forOrdinal(clampedTier).id;
        if (chosen.length === 0) {
            this.addLog("system", `AUTO-FORGE FAILED: Insufficient bars to craft ${tierId} set.`);
            return { completed: false };
        }
        let celebration = null;
        chosen.forEach((recipe, index) => {
            const isWep = content.isWeapon(recipe.slot);
            const atk = isWep ? clampedTier * 12 : 0;
            const def = isWep ? 0 : clampedTier * 8;
            const vit = isWep ? 0 : clampedTier * 4;
            const statDesc = isWep ? `+${atk} ATK` : `+${def} DEF, +${vit} VIT`;
            this.state.inventory.push({
                id: `craft_${this.state.meta.nextId++}_${index}`,
                name: recipe.name,
                category: "Equipment",
                count: 1,
                tier: clampedTier,
                slot: recipe.slot,
                statDesc,
                sellValue: clampedTier * 35,
                isEquipped: false,
                atk, def, vit, stars: 0,
            });
            const key = `${recipe.slot}_${clampedTier}`;
            if (!this.state.armory.discoveredRecipes.includes(key)) {
                this.state.armory.discoveredRecipes.push(key);
                if (!celebration)
                    celebration = { itemName: recipe.name, tier: clampedTier, slot: recipe.slot, statDesc };
            }
        });
        this.grantSmithingXp(50 * chosen.length);
        this.state.lifetime.forged += chosen.length;
        if (celebration)
            this.state.pendingCraftCelebration = celebration;
        this.addLog("gain", `AUTO-FORGE COMPLETE: Fabricated ${chosen.length}/${content.GROUPS.length} ${tierId} set items.`);
        if (this.state.automation.autoEquipBestGear)
            this.autoEquipBestGear(false);
        return { completed: true };
    }
    /**
     * Kotlin EconomySystem.autoEquipBestGear: keeps the best candidate per slot equipped.
     * respectManualSlots keeps slots the player equipped or unequipped by hand.
     */
    autoEquipBestGear(respectManualSlots = false) {
        const overrides = respectManualSlots
            ? new Set(this.state.automation.manualEquipSlots.map(s => s.toLowerCase()))
            : new Set();
        let changed = false;
        for (const slot of content.SLOTS) {
            if (overrides.has(slot.toLowerCase()))
                continue;
            const candidates = this.state.inventory.filter(it => content.isEquipmentItem(it)
                && content.canonicalSlot(it.slot, it.name).toLowerCase() === slot.toLowerCase());
            if (candidates.length === 0)
                continue;
            const best = content.pickBestCandidate(slot, candidates);
            if (!best || best.isEquipped)
                continue;
            for (const inv of this.state.inventory) {
                if (inv.id !== best.id && inv.isEquipped
                    && content.canonicalSlot(inv.slot, inv.name).toLowerCase() === slot.toLowerCase()) {
                    inv.isEquipped = false;
                }
            }
            const idx = this.state.inventory.findIndex(i => i.id === best.id);
            if (idx >= 0) {
                const chosen = this.state.inventory[idx];
                if (chosen.count > 1) {
                    this.state.inventory[idx] = { ...chosen, count: chosen.count - 1, isEquipped: false };
                    this.state.inventory.push({ ...chosen, id: `eq_${this.state.meta.nextId++}`, count: 1, isEquipped: true });
                }
                else {
                    this.state.inventory[idx] = { ...chosen, isEquipped: true };
                }
            }
            changed = true;
        }
        if (changed) {
            const resolved = content.resolveActiveWeaponSlot(this.state) ?? this.state.player.activeWeaponSlot;
            this.state.player.activeWeaponSlot = resolved;
            this.addLog("system", "AUTO-EQUIP: best available gear equipped.");
        }
        if (!respectManualSlots && this.state.automation.manualEquipSlots.length > 0) {
            this.state.automation.manualEquipSlots = [];
        }
    }
    /** Kotlin CraftingSystem.craftHighestPossible: best affordable recipe per group, top-down. */
    craftHighestPossible() {
        const usagePct = this.state.automation.craftMaterialUsagePct;
        const recycleRank = this.state.armory.upgrades.find(u => u.id === "resource_saving")?.rank ?? 0;
        const created = [];
        for (const slot of content.GROUPS) {
            const recipes = content.RECIPES_BY_GROUP[slot] ?? [];
            let chosen = null;
            for (let t = tierConfig.size(); t >= 1; t--) {
                const r = recipes[t - 1];
                if (!r)
                    continue;
                const barIdx = this.state.inventory.findIndex(i => i.name === r.reqBar && i.category === "Resource");
                const owned = barIdx >= 0 ? this.state.inventory[barIdx].count : 0;
                if (barIdx >= 0 && owned >= r.reqQty) {
                    const remainingAfter = owned - r.reqQty;
                    const reserve = owned * (100 - usagePct) / 100;
                    if (usagePct <= 0 || remainingAfter >= reserve) {
                        chosen = r;
                        break;
                    }
                }
            }
            if (!chosen)
                continue;
            const conserved = recycleRank > 0 && Math.random() < Math.min(0.60, 0.12 * recycleRank);
            if (!conserved) {
                const barIdx = this.state.inventory.findIndex(i => i.name === chosen.reqBar && i.category === "Resource");
                if (barIdx >= 0) {
                    const bar = this.state.inventory[barIdx];
                    if (bar.count > chosen.reqQty)
                        bar.count -= chosen.reqQty;
                    else
                        this.state.inventory.splice(barIdx, 1);
                }
            }
            created.push(chosen);
        }
        if (created.length === 0) {
            this.addLog("system", "HIGHEST GEAR FORGE: No affordable recipes found with current bar stockpile.");
            return false;
        }
        let highestTier = 0;
        let index = 0;
        for (const recipe of created) {
            const t = recipe.tier;
            if (t > highestTier)
                highestTier = t;
            const isWep = content.isWeapon(recipe.slot);
            const atk = isWep ? t * 12 : 0;
            const def = isWep ? 0 : t * 8;
            const vit = isWep ? 0 : t * 4;
            const statDesc = isWep ? `+${atk} ATK` : `+${def} DEF, +${vit} VIT`;
            this.state.inventory.push({
                id: `craft_${this.state.meta.nextId++}_${index++}`,
                name: recipe.name,
                category: "Equipment",
                count: 1,
                tier: t,
                slot: recipe.slot,
                statDesc,
                sellValue: t * 35,
                isEquipped: false,
                atk, def, vit, stars: 0,
            });
        }
        this.grantSmithingXp(50 * created.length);
        this.state.lifetime.forged += created.length;
        const peak = tierConfig.forOrdinal(highestTier).id;
        this.addLog("gain", `APEX FORGE: Fabricated ${created.length} best-possible gear items (Peak: ${peak}).`);
        if (this.state.automation.autoEquipBestGear)
            this.autoEquipBestGear(false);
        return true;
    }
    /** Kotlin grantClassXp for Armory Smithing (50 XP per crafted item). */
    grantSmithingXp(amount) {
        let lvl = Math.max(1, Math.min(100, this.state.armory.smithingLvl));
        let xp = lvl >= 100 ? 0 : this.state.armory.smithingXp + amount;
        while (lvl < 100 && xp >= xpCurves.smithingSkillXp(lvl)) {
            xp -= xpCurves.smithingSkillXp(lvl);
            lvl++;
            this.addLog("skill", `CLASS LEVEL UP: Armory Smithing reached Level ${lvl}!`);
        }
        if (lvl >= 100)
            xp = 0;
        this.state.armory.smithingLvl = lvl;
        this.state.armory.smithingXp = xp;
    }
    checkDayRollover() {
        const nowMs = Date.now();
        const currentDay = dailyLogin.currentEpochDay(nowMs);
        const daily = this.state.dailyLogin;
        if (daily.lastLoginEpochDay !== currentDay) {
            const isFirstInit = daily.lastLoginEpochDay === -1;
            daily.lastLoginEpochDay = currentDay;
            daily.totalLogins += isFirstInit ? 0 : 1;
            if (!isFirstInit) {
                this.addLog("milestone", "A NEW DAY HAS ARRIVED: Daily login rewards are available to claim!");
            }
        }
    }
    /** Kotlin GameEngine.claimDailyLogin: local epoch day gate, wrapping tracks, saturating payout. */
    claimDailyLogin(isSprint) {
        const nowMs = Date.now();
        const daily = this.state.dailyLogin;
        if (isSprint) {
            if (!dailyLogin.canClaimSprint(daily, nowMs))
                return;
        }
        else if (!dailyLogin.canClaimCalendar(daily, nowMs))
            return;
        const nextDay = isSprint ? dailyLogin.nextSprintDay(daily) : dailyLogin.nextCalendarDay(daily);
        const reward = isSprint ? dailyLogin.SPRINT_7_REWARDS[nextDay - 1] : dailyLogin.CALENDAR_30_REWARDS[nextDay - 1];
        if (!reward)
            return;
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, reward.gold);
        this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, reward.diamonds);
        if (reward.faith > 0)
            this.state.essence.faith = (0, SaturatingMath_1.saturatingAdd)(this.state.essence.faith, reward.faith);
        if (reward.bones > 0)
            this.state.necro.boneEssence = (0, SaturatingMath_1.saturatingAdd)(this.state.necro.boneEssence, reward.bones);
        if (reward.potionName && reward.potionCount > 0)
            this.addToInventory(reward.potionName, reward.potionCount);
        const currentDay = dailyLogin.currentEpochDay(nowMs);
        if (isSprint) {
            daily.sprint7ClaimedDays = nextDay;
            daily.lastClaimWallMs = nowMs;
            daily.lastSprintClaimEpochDay = currentDay;
            daily.lastLoginEpochDay = currentDay;
        }
        else {
            daily.calendar30ClaimedDays = nextDay;
            daily.lastClaimWallMs = nowMs;
            daily.lastCalendarClaimEpochDay = currentDay;
            daily.lastLoginEpochDay = currentDay;
        }
        this.addLog("milestone", `DAILY REWARD CLAIMED [${isSprint ? "7-DAY SPRINT" : "30-DAY CALENDAR"}]: Day ${nextDay} (${reward.title}) -> +${reward.gold} CR, +${reward.diamonds} DIA`);
    }
    /** Kotlin GameEngine.claimAllDailyLogin: sprint first, then calendar. */
    claimAllDailyLogin() {
        this.claimDailyLogin(true);
        this.claimDailyLogin(false);
    }
    /** Kotlin GameEngine.simulateNextDay: resets both claim gates and bumps login count. */
    simulateNextDay() {
        const daily = this.state.dailyLogin;
        const currentDay = dailyLogin.currentEpochDay();
        const nextDay = daily.lastLoginEpochDay > 0 ? daily.lastLoginEpochDay + 1 : currentDay + 1;
        daily.lastSprintClaimEpochDay = -1;
        daily.lastCalendarClaimEpochDay = -1;
        daily.lastLoginEpochDay = nextDay;
        daily.totalLogins += 1;
        this.addLog("system", "CALENDAR ADVANCE: Day rollover simulated! New daily rewards ready to claim.");
    }
    questCounters() {
        const equipped = this.state.inventory.filter(i => i.isEquipped);
        return {
            kills: this.state.lifetime.totalKills,
            ores: this.state.lifetime.oresMined,
            herbs: this.state.lifetime.herbsHarvested,
            beasts: this.state.lifetime.beastsTamed,
            forged: this.state.lifetime.forged,
            brewed: this.state.lifetime.brewed,
            slayerMissions: this.state.lifetime.slayerMissions,
            rerolls: this.state.lifetime.rerolls,
            diamondsSpent: this.state.lifetime.diamondsSpent,
            playSeconds: this.state.lifetime.playTimeSeconds,
            maxFloor: (0, StageHierarchy_1.floorOf)(this.state.player.maxStageIndex),
            promotions: this.state.promotion.tier,
            minions: this.state.necro.army.reduce((a, m) => a + m.count, 0),
            heroLevel: this.state.player.lvl,
            gearScore: Math.trunc(equipped.reduce((a, i) => a + i.atk + i.def + i.vit, 0)),
        };
    }
    questEntry(def, baselineValue) {
        return {
            id: def.id, title: def.title, progress: 0, baselineValue,
            isClaimed: false, isMet: false,
            goldReward: def.rewardGold, diamondReward: def.rewardDiamonds,
            faithReward: 0, talentPointReward: 0,
            metric: def.metric, target: def.target,
        };
    }
    /** Kotlin QuestSystem.evaluate: period keys, baseline deltas, catalog reconcile, repeated board. */
    evaluateQuestPeriods() {
        const now = Date.now();
        const epochDay = questCatalog.currentEpochDay(now);
        const counters = this.questCounters();
        const reconcile = (name, period) => {
            const ps = this.state.quests[name];
            const key = questCatalog.periodKey(period, now, epochDay);
            const defs = questCatalog.forPeriod(period);
            if (ps.periodKey !== key) {
                this.state.quests[name] = {
                    periodKey: key,
                    baseline: { ...counters },
                    quests: defs.map(def => this.questEntry(def, this.baselineValueFor(counters, def.metric))),
                };
                return;
            }
            const known = new Map(ps.quests.map(e => [e.id, e]));
            ps.quests = defs.map(def => known.get(def.id) ?? this.questEntry(def, this.baselineValueFor(ps.baseline, def.metric)));
            for (const entry of ps.quests) {
                const def = defs.find(d => d.id === entry.id);
                if (!def)
                    continue;
                const value = this.baselineValueFor(counters, def.metric);
                const base = this.baselineValueFor(ps.baseline, def.metric);
                entry.target = def.target;
                entry.goldReward = def.rewardGold;
                entry.diamondReward = def.rewardDiamonds;
                entry.metric = def.metric;
                if (!entry.isClaimed) {
                    entry.progress = Math.max(0, Math.min(def.target, value - base));
                    entry.isMet = entry.progress >= def.target;
                }
            }
        };
        reconcile("daily", "DAILY");
        reconcile("weekly", "WEEKLY");
        reconcile("monthly", "MONTHLY");
        const repeatedDefs = questCatalog.REPEATED;
        const knownRepeated = new Map(this.state.quests.repeated.map(e => [e.id, e]));
        this.state.quests.repeated = repeatedDefs.map(def => {
            const entry = knownRepeated.get(def.id)
                ?? this.questEntry(def, this.baselineValueFor(counters, def.metric));
            entry.target = def.target;
            entry.goldReward = def.rewardGold;
            entry.diamondReward = def.rewardDiamonds;
            entry.metric = def.metric;
            const value = this.baselineValueFor(counters, def.metric);
            entry.progress = Math.max(0, Math.min(def.target, value - entry.baselineValue));
            entry.isMet = entry.progress >= def.target;
            return entry;
        });
    }
    baselineValueFor(counters, metric) {
        return counters[metric] ?? 0;
    }
    /** Kotlin QuestSystem.claim: pays gold and diamonds; repeated quests slide their own baseline. */
    claimQuest(questId) {
        const def = questCatalog.byId(questId);
        const fail = { ok: false, gold: 0, diamonds: 0, faith: 0, talentPoints: 0 };
        if (!def)
            return fail;
        this.evaluateQuestPeriods();
        const counters = this.questCounters();
        if (def.period === "REPEATED") {
            const entry = this.state.quests.repeated.find(e => e.id === questId);
            if (!entry || entry.progress < def.target)
                return fail;
            const value = this.baselineValueFor(counters, def.metric);
            entry.baselineValue += def.target;
            entry.progress = Math.max(0, Math.min(def.target, value - entry.baselineValue));
            entry.isMet = entry.progress >= def.target;
            entry.isClaimed = false;
        }
        else {
            const key = def.period === "WEEKLY" ? "weekly" : def.period === "MONTHLY" ? "monthly" : "daily";
            const period = this.state.quests[key];
            const entry = period.quests.find(q => q.id === questId);
            if (!entry || entry.isClaimed || entry.progress < def.target)
                return fail;
            entry.isClaimed = true;
            entry.progress = def.target;
            entry.isMet = false;
        }
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, def.rewardGold);
        this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, def.rewardDiamonds);
        this.addLog("milestone", `QUEST COMPLETE [${def.period}]: ${def.title} (+${def.rewardGold} CR${def.rewardDiamonds > 0 ? `, +${def.rewardDiamonds} DIAMONDS` : ""})`);
        return { ok: true, gold: def.rewardGold, diamonds: def.rewardDiamonds, faith: 0, talentPoints: 0 };
    }
    claimAllQuests(periodName) {
        const period = periodName === "weekly" ? "WEEKLY" : periodName === "monthly" ? "MONTHLY" : periodName === "repeated" ? "REPEATED" : "DAILY";
        let claimed = 0;
        for (const def of questCatalog.forPeriod(period)) {
            if (this.claimQuest(def.id).ok)
                claimed++;
        }
        return claimed;
    }
    static BREW_BATCH_LIMIT = 1000;
    POTION_RECIPES = [
        { name: "Minor Health Flask", herb: "Healing Herb", herbCost: 4, effectDesc: "Restores 5% of current missing HP.", tier: 1, baseValue: 20 },
        { name: "Lesser Health Draught", herb: "Lesser Healing Herb", herbCost: 4, effectDesc: "Restores 10% of current missing HP.", tier: 1, baseValue: 30 },
        { name: "Mana Infusion Tonic", herb: "Mana Herb", herbCost: 4, effectDesc: "Restores 25% of current missing mana.", tier: 1, baseValue: 40 },
        { name: "Cleansing Antidote", herb: "Antidote Herb", herbCost: 5, effectDesc: "Cleanses negative status and restores 5% Max HP.", tier: 1, baseValue: 50 },
        { name: "Vitality Elixir", herb: "Vitality Herb", herbCost: 5, effectDesc: "Restores 15% missing HP, +2.5% max HP/s regen for 15s.", tier: 2, baseValue: 70 },
        { name: "Spirit Grass Philter", herb: "Spirit Grass", herbCost: 5, effectDesc: "Restores 20% missing HP, +4% max mana/s regen for 12s.", tier: 2, baseValue: 80 },
        { name: "Moonshade Concoction", herb: "Moonshade Herb", herbCost: 6, effectDesc: "Restores 25% missing HP, +12% max HP shield for 15s.", tier: 2, baseValue: 100 },
        { name: "Sunroot Extract", herb: "Sunroot Herb", herbCost: 6, effectDesc: "Restores 30% missing HP, +1.5% max mana/s regen for 12s.", tier: 2, baseValue: 120 },
        { name: "Silverleaf Cordial", herb: "Silverleaf Herb", herbCost: 6, effectDesc: "Restores 35% missing HP, reduces incoming damage by 6% for 14s.", tier: 2, baseValue: 140 },
        { name: "Windwhisper Brew", herb: "Windwhisper Grass", herbCost: 7, effectDesc: "Restores 40% missing HP, +5% max mana/s regen for 12s.", tier: 3, baseValue: 160 },
        { name: "Bloodroot Restorative", herb: "Bloodroot", herbCost: 7, effectDesc: "Restores 45% missing HP, 8% damage dealt back as HP for 10s.", tier: 3, baseValue: 190 },
        { name: "Frostbloom Draught", herb: "Frostbloom", herbCost: 7, effectDesc: "Restores 50% missing HP, reduces incoming damage by 8% for 14s.", tier: 3, baseValue: 220 },
        { name: "Emberleaf Tincture", herb: "Emberleaf", herbCost: 8, effectDesc: "Restores 55% missing HP, increases healing received by 10% for 12s.", tier: 3, baseValue: 260 },
        { name: "Dreamer's Balm", herb: "Dreamer's Sage", herbCost: 8, effectDesc: "Restores 20% missing HP and 20% missing mana, +3% max mana/s for 10s.", tier: 3, baseValue: 300 },
        { name: "Golden Ginseng Panacea", herb: "Golden Ginseng", herbCost: 8, effectDesc: "Restores 70% missing HP, +6% max HP/s regen for 18s.", tier: 4, baseValue: 360 },
        { name: "Moonlight Blossom Philter", herb: "Moonshade Herb", herbCost: 9, effectDesc: "Restores 75% missing HP, +7% max mana/s regen for 16s.", tier: 4, baseValue: 420 },
        { name: "Sacred Lotus Ambrosia", herb: "Sacred Lotus", herbCost: 9, effectDesc: "Restores 85% missing HP, +18% max HP shield for 20s.", tier: 4, baseValue: 500 },
        { name: "Mandrake Elixir", herb: "Mandrake Root", herbCost: 9, effectDesc: "Restores 90% missing HP, +8% max mana/s for 18s, reduces damage by 10% for 14s.", tier: 4, baseValue: 600 },
        { name: "Spiritbloom Nectar", herb: "Spiritbloom", herbCost: 10, effectDesc: "Restores 95% missing HP and 25% missing mana, +9% max HP/s for 20s.", tier: 5, baseValue: 720 },
        { name: "Worldtree Dew", herb: "Worldtree Leaf", herbCost: 10, effectDesc: "Restores 100% missing HP and 40% missing mana, +10% max mana/s for 20s. Grants +1% Max HP permanently while carried.", tier: 5, baseValue: 900 },
    ];
    ACHIEVEMENT_DEFS = [
        { id: "first_kill", title: "First Blood", desc: "Neutralize your first hostile.", target: 1, rewardGold: 50, rewardDiamonds: 0, category: "combat" },
        { id: "level_5", title: "Ascending", desc: "Reach player level 5.", target: 5, rewardGold: 100, rewardDiamonds: 0, category: "progression" },
        { id: "floor_5", title: "Fifth Floor", desc: "Reach floor 5.", target: 5, rewardGold: 100, rewardDiamonds: 0, category: "progression" },
        { id: "gold_1000", title: "Stash Starter", desc: "Accumulate 1000 gold in a single session.", target: 1000, rewardGold: 200, rewardDiamonds: 0, category: "economy" },
        { id: "forge_10", title: "Forge Initiate", desc: "Forge 10 equipment.", target: 10, rewardGold: 100, rewardDiamonds: 0, category: "crafting" },
        { id: "slayer_1", title: "First Contract", desc: "Complete your first slayer contract.", target: 1, rewardGold: 100, rewardDiamonds: 0, category: "slayer" },
    ];
    /** Kotlin AchievementSystem.evaluate: recomputes progress from live counters (not logs). */
    evaluateAchievements(force = false) {
        (0, Achievements_1.evaluateAchievements)(this.state);
    }
    achievementSeenCount = 0;
    ensureAchievement(id, title) {
        let a = this.state.achievements.find(a => a.id === id);
        if (!a) {
            const def = this.ACHIEVEMENT_DEFS.find(d => d.id === id);
            a = {
                id,
                title: def?.title ?? title,
                desc: def?.desc ?? title,
                progress: 0,
                target: def?.target ?? 1,
                isUnlocked: false,
                isClaimed: false,
                rewardGold: def?.rewardGold ?? 0,
                rewardDiamonds: def?.rewardDiamonds ?? 0,
                category: def?.category ?? "general",
            };
            this.state.achievements.push(a);
        }
        return a;
    }
    /**
     * Claim an achievement if it is unlocked and not yet claimed.
     * Kotlin truth: achievements apply gold and diamonds on claim.
     */
    claimAchievement(achievementId) {
        const a = this.state.achievements.find(a => a.id === achievementId);
        if (!a || !a.isUnlocked || a.isClaimed) {
            return { ok: false, gold: 0, diamonds: 0 };
        }
        a.isClaimed = true;
        this.state.player.gold += a.rewardGold;
        this.state.player.diamonds += a.rewardDiamonds;
        this.addLog("milestone", `ACHIEVEMENT CLAIMED: ${a.title} completed.`);
        return { ok: true, gold: a.rewardGold, diamonds: a.rewardDiamonds };
    }
    /**
     * Mark achievements as unlocked when their progress reaches the target.
     * Called on log triggers and also available for explicit UI evaluation.
     */
    evaluateAchievementsUnlocks() {
        (0, Achievements_1.evaluateAchievements)(this.state);
    }
    // ─── Public API ───
    getState() { return this.state; }
    nowWallMs() { return Date.now(); }
    snapshotForSave() {
        this.state.meta.savedWallMs = Date.now();
        this.state.meta.savedElapsedMs = Date.now();
        this.state.meta.nextId = this.state.meta.nextId;
        return this.state;
    }
    restore(saved) { this.loadState(saved); }
    exportSaveJson() {
        return saveAdapter.exportText(this.state);
    }
    importSaveJson(jsonString) {
        const imported = saveAdapter.importSave(jsonString.trim());
        if (!imported)
            return false;
        this.loadState(imported);
        this.state.pendingOfflineLoot = null;
        this.addLog("system", "SAVE RESTORED: game state imported from archive.");
        return true;
    }
    resetGame() {
        this.loadState(this.createDefaultState());
        this.respawnLeft = 0;
        this.slayerAutomationCooldown = 0;
        this.slayerAutomationCursor = 0;
        this.eightHourIdleAlertPending = false;
        this.addLog("system", "SYSTEM RESET: factory protocol restored.");
    }
    consumeEightHourIdleAlert() {
        const pending = this.eightHourIdleAlertPending;
        this.eightHourIdleAlertPending = false;
        return pending;
    }
    /** Resume a saved session. Used by the hosted web runtime boot flow. */
    loadState(saved) {
        this.slayerAutomationCooldown = 0;
        this.slayerAutomationCursor = 0;
        this.state = (0, StateSanitizer_1.sanitizeState)(saved);
        (0, Defaults_1.reconcileDefaults)(this.state);
        this.state.slayer.tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
        this.evaluateAchievementsUnlocks();
    }
    harvestPlot(plotId) {
        const plot = this.state.harvest.plots.find(p => p.id === plotId);
        if (!plot || this.state.harvest.farmingLvl < plot.reqLvl || !plot.isReady)
            return;
        this.collectPlot(plotId);
    }
    mineVein(veinId) {
        const vein = this.state.harvest.veins.find(v => v.id === veinId);
        if (!vein || this.state.harvest.miningLvl < vein.reqLvl || !vein.isReady)
            return;
        this.collectVein(veinId);
    }
    togglePlotAutoQueue(plotId) {
        const plot = this.state.harvest.plots.find(p => p.id === plotId);
        if (plot)
            plot.autoQueue = !plot.autoQueue;
    }
    toggleVeinAutoQueue(veinId) {
        const vein = this.state.harvest.veins.find(v => v.id === veinId);
        if (vein)
            vein.autoQueue = !vein.autoQueue;
    }
    toggleAutoAdvance() {
        this.state.player.autoAdvance = !this.state.player.autoAdvance;
    }
    /** Kotlin EconomySystem.equipItem: potion redirect, canonical slot, stack split, manual slot, log. */
    equipItem(itemId) {
        const item = this.state.inventory.find(i => i.id === itemId);
        if (!item)
            return;
        if (item.category === "Potion") {
            this.usePotion(itemId);
            return;
        }
        if (!content.isEquipmentItem(item) || item.slot.trim() === "")
            return;
        const canonical = content.canonicalSlot(item.slot, item.name);
        for (const inv of this.state.inventory) {
            if (inv.isEquipped && content.canonicalSlot(inv.slot, inv.name).toLowerCase() === canonical.toLowerCase()) {
                inv.isEquipped = false;
            }
        }
        const idx = this.state.inventory.findIndex(i => i.id === itemId);
        if (idx >= 0) {
            const current = this.state.inventory[idx];
            if (current.count > 1) {
                this.state.inventory[idx] = { ...current, count: current.count - 1, isEquipped: false };
                this.state.inventory.push({ ...current, id: `eq_${this.state.meta.nextId++}`, count: 1, isEquipped: true });
            }
            else {
                this.state.inventory[idx] = { ...current, isEquipped: true };
            }
        }
        if (content.isWeapon(canonical)) {
            this.state.player.activeWeaponSlot = canonical;
        }
        this.state.automation.manualEquipSlots.push(canonical);
        this.addLog("system", `GEAR EQUIPPED: ${item.name.toUpperCase()} -> ${item.slot}.`);
    }
    /** Kotlin EconomySystem.unequipItem: resolve active weapon, manual slot, log. */
    unequipItem(itemId) {
        const item = this.state.inventory.find(i => i.id === itemId);
        if (!item || !item.isEquipped)
            return;
        item.isEquipped = false;
        const nextActive = content.resolveActiveWeaponSlot(this.state) ?? this.state.player.activeWeaponSlot;
        this.state.player.activeWeaponSlot = nextActive;
        this.state.automation.manualEquipSlots.push(content.canonicalSlot(item.slot, item.name));
        this.addLog("system", `GEAR UNEQUIPPED: ${item.name.toUpperCase()}.`);
    }
    /** Kotlin EconomySystem.sellItem: refuses worn gear, clamps count, logs the sale. */
    sellItem(itemId, count = 1) {
        const idx = this.state.inventory.findIndex(i => i.id === itemId);
        if (idx < 0)
            return;
        const item = this.state.inventory[idx];
        if (item.isEquipped) {
            this.addLog("system", `SALE REFUSED: ${item.name} is equipped.`);
            return;
        }
        const actual = Math.max(1, Math.min(item.count, count));
        const gold = Math.trunc(actual * item.sellValue);
        if (item.count > actual)
            this.state.inventory[idx] = { ...item, count: item.count - actual };
        else
            this.state.inventory.splice(idx, 1);
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, gold);
        this.addLog("gain", `ITEM SOLD: ${actual} x ${item.name} for +${gold} CREDITS.`);
    }
    /** Kotlin EconomySystem.usePotion: routes by item name to usePotionByName. */
    usePotion(itemId) {
        const item = this.state.inventory.find(i => i.id === itemId);
        if (!item || item.category !== "Potion")
            return false;
        return this.usePotionByName(item.name);
    }
    addPotionBuff(prefix, name, type, value, duration) {
        this.state.activeBuffs = this.state.activeBuffs.filter(b => !(b.type === type && b.name === name));
        this.state.activeBuffs.push({
            id: `buff_${prefix}_${this.state.meta.nextId++}`, name, type, value,
            durationRemaining: duration, totalDuration: duration,
        });
    }
    /** Kotlin EconomySystem.usePotionByName + PotionSystem.apply: heals, cleanse, timed buffs. */
    usePotionByName(name) {
        if (this.state.player.recoverLeft > 0)
            return false;
        const def = itemCatalog.potion(name);
        if (!def)
            return false;
        const item = this.state.inventory.find(i => i.name.toLowerCase() === name.toLowerCase() && i.category === "Potion");
        if (!item || item.count <= 0)
            return false;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const hpFull = this.state.player.hp >= d.maxHp;
        const manaFull = this.state.player.mana >= d.maxMana;
        const healsHp = def.directMissingHpPct > 0 || def.directMaxHpPct > 0 || def.regenHpPctPerSec > 0;
        const healsMana = def.directMissingManaPct > 0 || def.regenManaPctPerSec > 0;
        const grantsBuff = def.shieldPctMaxHp > 0 || def.damageReductionPct > 0 || def.lifestealPct > 0 || def.healBoostPct > 0 || def.cleanseNegatives;
        const wasted = !grantsBuff && (!healsHp || hpFull) && (!healsMana || manaFull);
        if (wasted) {
            const pool = healsHp && healsMana ? "health and mana" : healsHp ? "health" : "mana";
            this.addLog("system", `POTION HELD: ${pool} already full.`);
            return false;
        }
        const missingHp = Math.max(0, d.maxHp - this.state.player.hp);
        let healedHp = missingHp * def.directMissingHpPct * (1 + d.healBoost);
        if (def.directMaxHpPct > 0)
            healedHp += d.maxHp * def.directMaxHpPct * (1 + d.healBoost);
        const missingMana = Math.max(0, d.maxMana - this.state.player.mana);
        const healedMana = missingMana * def.directMissingManaPct;
        this.state.player.hp = Math.min(d.maxHp, this.state.player.hp + healedHp);
        this.state.player.mana = Math.min(d.maxMana, this.state.player.mana + healedMana);
        if (def.cleanseNegatives)
            this.state.player.failuresInRow = 0;
        if (def.regenHpPctPerSec > 0)
            this.addPotionBuff("hp", `${item.name} Regen`, "REGEN_HP", def.regenHpPctPerSec, def.regenDurationSec);
        if (def.regenManaPctPerSec > 0)
            this.addPotionBuff("mp", `${item.name} Mana Regen`, "REGEN_MANA", def.regenManaPctPerSec, def.regenDurationSec);
        if (def.shieldPctMaxHp > 0)
            this.addPotionBuff("shd", `${item.name} Shield`, "SHIELD", def.shieldPctMaxHp, def.shieldDurationSec);
        if (def.damageReductionPct > 0)
            this.addPotionBuff("red", `${item.name} Protection`, "DAMAGE_REDUCTION", def.damageReductionPct, def.damageReductionDurationSec);
        if (def.lifestealPct > 0)
            this.addPotionBuff("ls", `${item.name} Lifesteal`, "LIFESTEAL", def.lifestealPct, def.lifestealDurationSec);
        if (def.healBoostPct > 0)
            this.addPotionBuff("hb", `${item.name} Heal Boost`, "HEAL_BOOST", def.healBoostPct, def.healBoostDurationSec);
        item.count -= 1;
        if (item.count <= 0) {
            const idx = this.state.inventory.indexOf(item);
            if (idx >= 0)
                this.state.inventory.splice(idx, 1);
        }
        this.addLog("loot", `POTION DEPLOYED: ${item.name}.`);
        return true;
    }
    /** Kotlin EconomySystem.setActiveWeaponSlot: only switches between already equipped weapons. */
    selectActiveWeapon(slot) {
        const canonical = content.canonicalSlot(slot, "");
        if (!content.isWeapon(canonical))
            return;
        const equippedWeapon = this.state.inventory.find(i => i.isEquipped && content.isEquipmentItem(i)
            && content.canonicalSlot(i.slot, i.name).toLowerCase() === canonical.toLowerCase());
        if (!equippedWeapon)
            return;
        if (this.state.player.activeWeaponSlot.toLowerCase() === canonical.toLowerCase())
            return;
        this.state.player.activeWeaponSlot = canonical;
        this.addLog("system", `WEAPON DRAWN: ${equippedWeapon.name.toUpperCase()}.`);
    }
    /** Kotlin EconomySystem.setActiveWeaponSlot alias. */
    setActiveWeaponSlot(slot) {
        this.selectActiveWeapon(slot);
    }
    /** Kotlin EconomySystem.selectHpPotion. */
    selectHpPotion(name) {
        if (!itemCatalog.potion(name))
            return;
        this.state.potionSettings.selectedHpPotion = name;
    }
    /** Kotlin EconomySystem.selectMpPotion. */
    selectMpPotion(name) {
        if (!itemCatalog.potion(name))
            return;
        this.state.potionSettings.selectedMpPotion = name;
    }
    /** Kotlin EconomySystem.dismantleEquipment: salvage matching unequipped gear for credits. */
    dismantleEquipment(itemId, count = 1) {
        const inv = this.state.inventory;
        const target = inv.find(i => i.id === itemId && !i.isEquipped && content.isEquipmentItem(i));
        if (!target)
            return;
        const cleanTargetName = equipmentMerger.cleanName(target.name, target.slot);
        const targetSlot = (target.slot ?? "").toLowerCase();
        let remaining = Math.max(0, count);
        let totalCoins = 0;
        let totalRemoved = 0;
        for (const item of inv) {
            if (remaining <= 0)
                break;
            if (item.isEquipped || !content.isEquipmentItem(item))
                continue;
            if (item.tier !== target.tier || (item.slot ?? "").toLowerCase() !== targetSlot)
                continue;
            if ((item.stars ?? 0) !== (target.stars ?? 0))
                continue;
            if (equipmentMerger.cleanName(item.name, item.slot).toLowerCase() !== cleanTargetName.toLowerCase())
                continue;
            const available = Math.max(1, Math.trunc(item.count));
            const take = Math.min(remaining, available);
            totalCoins = (0, SaturatingMath_1.saturatingAdd)(totalCoins, (0, SaturatingMath_1.saturatingMultiply)(equipmentMerger.dismantleUnitValue(item), take));
            totalRemoved += take;
            remaining -= take;
            item.count = item.count - take;
        }
        this.state.inventory = inv.filter(i => i.count > 0);
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, totalCoins);
        const starText = (target.stars ?? 0) > 0 ? ` ${target.stars}★` : "";
        this.addLog("gain", `DISMANTLED: ${totalRemoved}x ${cleanTargetName} [T${target.tier}${starText}] for +${(0, BigNumberFormatter_1.short)(totalCoins)} CREDITS.`);
    }
    /** Kotlin EconomySystem.dismantleAllUnequipped. */
    dismantleAllUnequipped() {
        const inv = this.state.inventory;
        const unequipped = inv.filter(i => !i.isEquipped && content.isEquipmentItem(i));
        if (unequipped.length === 0) {
            this.addLog("system", "DISMANTLE: No unequipped gear in inventory.");
            return;
        }
        let totalCoins = 0;
        let totalItems = 0;
        for (const item of unequipped) {
            const c = Math.max(1, Math.trunc(item.count));
            totalCoins = (0, SaturatingMath_1.saturatingAdd)(totalCoins, (0, SaturatingMath_1.saturatingMultiply)(equipmentMerger.dismantleUnitValue(item), c));
            totalItems += c;
        }
        this.state.inventory = inv.filter(i => i.isEquipped || !content.isEquipmentItem(i));
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, totalCoins);
        this.addLog("gain", `TACTICAL SALVAGE: Dismantled ${totalItems} unequipped items for +${(0, BigNumberFormatter_1.short)(totalCoins)} CREDITS.`);
    }
    /** Kotlin EconomySystem.mergeEquipment: consumes 3 identical items into 1 at the next tier. */
    mergeEquipment(itemId) {
        const inv = this.state.inventory;
        const target = inv.find(i => i.id === itemId && !i.isEquipped && content.isEquipmentItem(i));
        if (!target)
            return;
        const cleanTargetName = equipmentMerger.cleanName(target.name, target.slot);
        const targetCanonical = content.canonicalSlot(target.slot, target.name);
        const matching = inv.filter(i => !i.isEquipped && content.isEquipmentItem(i)
            && i.tier === target.tier && (i.stars ?? 0) === (target.stars ?? 0)
            && content.canonicalSlot(i.slot, i.name).toLowerCase() === targetCanonical.toLowerCase()
            && equipmentMerger.cleanName(i.name, i.slot).toLowerCase() === cleanTargetName.toLowerCase());
        const totalAvailable = matching.reduce((a, i) => a + Math.max(1, Math.trunc(i.count)), 0);
        if (totalAvailable < 3) {
            this.addLog("system", `MERGE FAILED: Requires 3x duplicate items (have ${totalAvailable}).`);
            return;
        }
        if (target.tier >= tierConfig.size()) {
            this.addLog("system", `MERGE CAP: ${cleanTargetName} is already at the apex tier (${tierConfig.forOrdinal(target.tier).id}).`);
            return;
        }
        let needed = 3;
        for (const item of matching) {
            if (needed <= 0)
                break;
            const available = Math.max(1, Math.trunc(item.count));
            const take = Math.min(needed, available);
            needed -= take;
            item.count = item.count - take;
        }
        const newTier = target.tier + 1;
        const isWeapon = content.isWeapon(target.slot);
        const baseAtk = isWeapon ? newTier * 12.0 : 0.0;
        const baseDef = !isWeapon ? newTier * 8.0 : 0.0;
        const baseVit = !isWeapon ? newTier * 4.0 : 0.0;
        const statDesc = isWeapon ? `+${baseAtk} ATK` : `+${baseDef} DEF, +${baseVit} VIT`;
        const oldTierInfo = tierConfig.forOrdinal(target.tier);
        const newTierInfo = tierConfig.forOrdinal(newTier);
        const merged = {
            id: `merge_${this.state.meta.nextId++}`, name: cleanTargetName, category: "Equipment", count: 1,
            tier: newTier, slot: target.slot, statDesc, sellValue: newTier * 35, isEquipped: false,
            atk: baseAtk, def: baseDef, vit: baseVit, stars: target.stars ?? 0,
        };
        this.state.inventory = inv.filter(i => i.count > 0);
        this.addEquipmentDrop(merged);
        this.addLog("gain", `EQUIPMENT MERGE: Fused 3x ${oldTierInfo.id} ${cleanTargetName} into 1x ${newTierInfo.id} ${cleanTargetName}!`);
    }
    /** Kotlin EconomySystem.mergeAllEquipment: batch 3-to-1 merges until none are possible. */
    mergeAllEquipment() {
        let totalMerges = 0;
        let loopGuard = 0;
        let passLogs = [];
        while (loopGuard++ < 100) {
            const groups = new Map();
            for (const item of this.state.inventory) {
                if (item.isEquipped || !content.isEquipmentItem(item) || item.tier >= tierConfig.size())
                    continue;
                const cName = equipmentMerger.cleanName(item.name, item.slot);
                const canonical = content.canonicalSlot(item.slot, item.name);
                const key = `${cName}_${item.tier}_${canonical}_s${item.stars ?? 0}`;
                const arr = groups.get(key);
                if (arr)
                    arr.push(item);
                else
                    groups.set(key, [item]);
            }
            let passMerges = 0;
            for (const items of groups.values()) {
                const total = items.reduce((a, i) => a + Math.max(1, Math.trunc(i.count)), 0);
                const merges = Math.trunc(total / 3);
                if (merges <= 0)
                    continue;
                const sample = items[0];
                const oldTier = sample.tier;
                const newTier = oldTier + 1;
                const cleanTargetName = equipmentMerger.cleanName(sample.name, sample.slot);
                const isWeapon = content.isWeapon(sample.slot);
                const baseAtk = isWeapon ? newTier * 12.0 : 0.0;
                const baseDef = !isWeapon ? newTier * 8.0 : 0.0;
                const baseVit = !isWeapon ? newTier * 4.0 : 0.0;
                const statDesc = isWeapon ? `+${baseAtk} ATK` : `+${baseDef} DEF, +${baseVit} VIT`;
                let needed = merges * 3;
                for (const item of items) {
                    if (needed <= 0)
                        break;
                    const available = Math.max(1, Math.trunc(item.count));
                    const take = Math.min(needed, available);
                    needed -= take;
                    item.count = item.count - take;
                }
                const merged = {
                    id: `merge_${this.state.meta.nextId++}`, name: cleanTargetName, category: "Equipment", count: merges,
                    tier: newTier, slot: sample.slot, statDesc, sellValue: newTier * 35, isEquipped: false,
                    atk: baseAtk, def: baseDef, vit: baseVit, stars: sample.stars ?? 0,
                };
                this.state.inventory = this.state.inventory.filter(i => i.count > 0);
                this.addEquipmentDrop(merged);
                passMerges += merges;
                const oldId = tierConfig.forOrdinal(oldTier).id;
                const newId = tierConfig.forOrdinal(newTier).id;
                passLogs.push(`EQUIPMENT MERGE: Fused ${merges * 3}x ${oldId} ${cleanTargetName} into ${merges}x ${newId} ${cleanTargetName}!`);
            }
            if (passMerges === 0)
                break;
            totalMerges += passMerges;
            for (const line of passLogs)
                this.addLog("gain", line);
            passLogs = [];
        }
        if (totalMerges > 0) {
            this.addLog("gain", `BATCH MERGE COMPLETE: Executed ${totalMerges} tactical equipment fusion(s)!`);
        }
    }
    setHpAutoThreshold(pct) {
        this.state.potionSettings.hpAutoThresholdPct = Math.max(0, Math.min(100, pct));
    }
    setMpAutoThreshold(pct) {
        this.state.potionSettings.mpAutoThresholdPct = Math.max(0, Math.min(100, pct));
    }
    setCombatSpeed(speed) {
        this.state.player.combatSpeed = (0, CombatSpeed_1.combatSpeedSanitize)(speed, this.state.player.lvl);
    }
    /** Kotlin TalentSystem.apply: direct effects of a talent at a rank. */
    applyTalentEffect(talentId, rank) {
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const scale = talentMath.rankScale(rank);
        const p = this.state.player;
        const m = this.state.monster;
        const strike = (multiplier) => {
            const burst = (0, CombatMath_1.heroHitDamage)(d) * multiplier * (0, CombatMath_1.mitigation)(m.armor);
            const absorbed = Math.min(m.shield, burst);
            m.shield -= absorbed;
            const rest = burst - absorbed;
            if (rest > 0)
                m.hp = Math.max(0, m.hp - rest);
        };
        switch (talentId) {
            case "nanite_heal":
                p.hp = Math.min(d.maxHp, p.hp + d.maxHp * 0.40 * scale);
                p.shield = Math.min(d.maxShield, p.shield + d.maxShield * 0.25 * scale);
                break;
            case "mana_rampage":
                strike(2.5 * scale);
                break;
            case "aegis_bastion":
                p.shield = Math.min(d.maxShield * 1.5, p.shield + d.maxShield * 0.60 * scale);
                break;
            case "phoenix_protocol":
                p.hp = d.maxHp;
                p.shield = Math.min(d.maxShield, p.shield + d.maxShield * 0.40 * scale);
                break;
            case "void_pulse":
                strike(3.0 * scale);
                break;
            default: break; // Timed buffs are applied by DerivedStats while active.
        }
    }
    /** Kotlin GameEngine.activateTalent: guards, mana cost, rank scaling, log. */
    activateTalent(talentId) {
        const talent = this.state.talent.activeTalents.find(t => t.id === talentId);
        if (!talent || talent.cooldownRemaining > 0)
            return false;
        if (this.state.player.recoverLeft > 0 || this.respawnLeft > 0)
            return false;
        const manaCost = talentMath.manaCost(talentId);
        if (this.state.player.mana < manaCost)
            return false;
        this.state.player.mana -= manaCost;
        const rank = Math.max(1, talent.rank);
        this.applyTalentEffect(talentId, rank);
        talent.isActive = talent.durationSeconds > 0;
        talent.durationRemaining = talentMath.durationSeconds(talent, rank);
        talent.cooldownRemaining = talentMath.cooldownSeconds(talent, rank);
        this.addLog("milestone", `TALENT DEPLOYED: ${talent.name} (Rank ${rank}).`);
        return true;
    }
    /** Kotlin GameEngine.upgradeTalent: rank-climbing TP cost, active then struggle trees. */
    upgradeTalent(talentId) {
        const tp = this.state.talent.talentPoints;
        const active = this.state.talent.activeTalents.find(t => t.id === talentId);
        if (active) {
            if (active.rank >= active.maxRank)
                return false;
            const cost = talentMath.upgradeCost(active.rank);
            if (tp < cost)
                return false;
            this.state.talent.talentPoints = Math.max(0, tp - cost);
            active.rank++;
            return true;
        }
        const struggle = this.state.talent.struggleTalents.find(t => t.id === talentId);
        if (!struggle || struggle.rank >= struggle.maxRank)
            return false;
        const cost = talentMath.upgradeCost(struggle.rank);
        if (tp < cost)
            return false;
        this.state.talent.talentPoints = Math.max(0, tp - cost);
        struggle.rank++;
        return true;
    }
    /** Kotlin GameEngine.autoTriggerTalents: cast ready talents when mana allows. */
    autoTriggerTalents() {
        if (this.state.player.recoverLeft > 0 || this.respawnLeft > 0)
            return;
        for (const talent of this.state.talent.activeTalents) {
            if (talent.rank <= 0 || talent.cooldownRemaining > 0)
                continue;
            const cost = talentMath.manaCost(talent.id);
            if (this.state.player.mana < cost)
                continue;
            this.state.player.mana -= cost;
            const rank = Math.max(1, talent.rank);
            this.applyTalentEffect(talent.id, rank);
            talent.isActive = talent.durationSeconds > 0;
            talent.durationRemaining = talentMath.durationSeconds(talent, rank);
            talent.cooldownRemaining = talentMath.cooldownSeconds(talent, rank);
        }
    }
    brewPotion(name, reqHerb, qty = 1) {
        const batch = Math.max(1, Math.min(Engine.BREW_BATCH_LIMIT, qty));
        const recipe = this.POTION_RECIPES.find(r => r.name === name);
        if (!recipe) {
            this.addLog("system", `ALCHEMY FAILED: unknown potion ${name}.`);
            return false;
        }
        const herbIdx = this.state.inventory.findIndex(i => i.name === reqHerb && i.category === "Resource");
        const owned = herbIdx >= 0 ? this.state.inventory[herbIdx].count : 0;
        const totalHerbCost = recipe.herbCost * batch;
        if (owned < totalHerbCost) {
            this.addLog("system", `ALCHEMY FAILED: requires ${totalHerbCost}x ${reqHerb} (have ${Math.floor(owned)}).`);
            return false;
        }
        const conserveRank = (this.state.armory.upgrades.find(u => u.id === "herb_conservation")?.rank ?? 0);
        const conserved = conserveRank > 0 && Math.random() < 0.10 * conserveRank;
        const actualDeduction = conserved ? totalHerbCost - recipe.herbCost : totalHerbCost;
        if (herbIdx >= 0) {
            this.state.inventory[herbIdx].count -= actualDeduction;
        }
        const outIdx = this.state.inventory.findIndex(i => i.name === name && i.category === "Potion");
        if (outIdx >= 0) {
            this.state.inventory[outIdx].count += batch;
        }
        else {
            this.state.inventory.push({
                id: `potion_${this.state.meta.nextId++}`,
                name,
                category: "Potion",
                count: batch,
                tier: recipe.tier,
                slot: "Potion",
                statDesc: recipe.effectDesc,
                sellValue: recipe.baseValue,
                isEquipped: false,
                atk: 0,
                def: 0,
                vit: 0,
                stars: 0,
            });
        }
        this.state.lifetime.brewed += batch;
        const lvl = Math.max(1, this.state.armory.herbloreLvl);
        const skillXp = xpCurves.herbloreSkillXp(lvl) * batch / 100;
        this.state.armory.herbloreXp = Math.max(0, this.state.armory.herbloreXp + skillXp);
        const transRank = (this.state.armory.upgrades.find(u => u.id === "botanical_transmutation")?.rank ?? 0);
        if (transRank > 0) {
            const faithGain = transRank * 2 * batch;
            this.state.essence.faith += faithGain;
            this.addLog("gain", `ALCHEMY SYNTHESIZED: ${name} x${batch} (botanical transmutation).`);
        }
        else {
            this.addLog("gain", `ALCHEMY SYNTHESIZED: ${name} x${batch}.`);
        }
        return true;
    }
    /** Kotlin SlayerSystem.newTask: a fresh directive over the reachable stage range. */
    newSlayerTask(slotId, floorOverride = null, minTierRank = 0, forceBonus = false) {
        const reachable = Math.max(1, Math.min(100, (0, StageHierarchy_1.floorOf)(this.state.player.maxStageIndex)));
        const currentFloor = Math.max(1, Math.min(reachable, (0, StageHierarchy_1.floorOf)(this.state.player.stageIndex)));
        const minFloor = Math.max(1, currentFloor - 5);
        const maxFloor = Math.max(minFloor, Math.min(currentFloor, reachable));
        const floor = floorOverride !== null
            ? Math.max(1, Math.min(reachable, floorOverride))
            : (maxFloor > minFloor ? minFloor + Math.floor(Math.random() * (maxFloor - minFloor + 1)) : minFloor);
        const maxRank = slayerMath.maxTierRankForLevel(this.state.slayer.lvl);
        const minRank = Math.max(0, maxRank - 4);
        const rolledRank = maxRank > minRank
            ? minRank + Math.floor(Math.random() * (maxRank - minRank + 1))
            : minRank;
        const tierRank = Math.max(rolledRank, Math.max(0, Math.min(maxRank, minTierRank)));
        const tierId = slayerMath.tierIdForRank(tierRank);
        const pool = slayerMath.killCountPool(tierRank);
        const requiredKills = pool[Math.floor(Math.random() * pool.length)];
        const tierMultiplier = 1.0 + tierRank * 0.35;
        const killMultiplier = 1.0 + requiredKills / 100.0;
        const rawBaseGold = Math.trunc((floor * 35 + 100) * tierMultiplier * killMultiplier);
        const rewardGold = slayerMath.scaledGold(rawBaseGold, this.state.slayer.lvl);
        const basePointsRaw = Math.trunc((3 + Math.floor(floor / 5) + Math.floor(tierRank / 3)) * (1.0 + requiredKills / 250.0));
        const basePoints = Math.max(3, Math.min(500, basePointsRaw));
        const rewardPoints = slayerMath.scaledPoints(basePoints, this.state.slayer.lvl);
        const bonus = slayerMath.rollBonusRewards(tierRank, rewardGold, Math.random, forceBonus);
        return {
            id: slotId,
            targetName: slayerMath.ANY_HOSTILE,
            tier: tierId,
            targetFloor: floor,
            currentKills: 0,
            requiredKills,
            rewardGold: rewardGold + bonus.extraGold,
            rewardPoints,
            rewardDiamonds: bonus.diamonds,
            rewardFaith: bonus.faith,
            rewardBones: bonus.bones,
            isCompleted: false,
        };
    }
    /** Kotlin SlayerSystem.ensure: one contract per unlocked slot, refilled in place. */
    ensureSlayerTasks(tasks) {
        const slots = slayerMath.maxTasksForLevel(this.state.slayer.lvl);
        const list = tasks.slice(0, slots);
        while (list.length < slots) {
            const id = `slayer_${list.length + 1}_${1000 + Math.floor(Math.random() * 8999)}`;
            list.push(this.newSlayerTask(id));
        }
        return list;
    }
    /** Kotlin grantSlayerProgress completion: credits, points, XP, reroll charge and log. */
    applySlayerCompletionRewards(task) {
        const tierRank = Math.max(0, (0, TierConfig_1.rankOf)(task.tier));
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, task.rewardGold);
        this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, task.rewardDiamonds);
        this.state.slayer.slayerPoints = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.slayer.slayerPoints, task.rewardPoints);
        this.state.slayer.rerollCharges = Math.min(5, this.state.slayer.rerollCharges + slayerMath.REROLL_CHARGES_PER_COMPLETION);
        this.state.slayer.rerollStreak = 0;
        if (task.rewardFaith > 0)
            this.state.essence.faith = (0, SaturatingMath_1.saturatingAdd)(this.state.essence.faith, task.rewardFaith);
        if (task.rewardBones > 0)
            this.state.necro.boneEssence = (0, SaturatingMath_1.saturatingAdd)(this.state.necro.boneEssence, task.rewardBones);
        const xpEarned = slayerMath.contractXp(tierRank);
        let slvl = Math.max(1, Math.min(100, this.state.slayer.lvl));
        let sxp = slvl >= 100 ? 0 : (0, SaturatingMath_1.saturatingAddNonNegative)(this.state.slayer.xp, xpEarned);
        while (slvl < 100 && sxp >= xpCurves.slayerXpReq(slvl)) {
            sxp -= xpCurves.slayerXpReq(slvl);
            slvl++;
            this.addLog("skill", `CLASS LEVEL UP: Slayer reached Level ${slvl}!`);
        }
        if (slvl >= 100)
            sxp = 0;
        this.state.slayer.lvl = slvl;
        this.state.slayer.xp = sxp;
        let bonusDesc = "";
        if (task.rewardDiamonds > 0)
            bonusDesc += `, +${task.rewardDiamonds} DIA`;
        if (task.rewardFaith > 0)
            bonusDesc += `, +${task.rewardFaith} FAITH`;
        if (task.rewardBones > 0)
            bonusDesc += `, +${task.rewardBones} BONE`;
        this.addLog("milestone", `SLAYER CONTRACT COMPLETE [${task.tier}]: ${task.targetName} (+${task.rewardGold} CR, +${task.rewardPoints} PTS${bonusDesc})`);
        this.state.lifetime.slayerMissions = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.slayerMissions, 1);
    }
    completeSlayerTask(taskId) {
        const tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        const idx = tasks.findIndex(t => t.id === taskId && !t.isCompleted);
        if (idx < 0) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        const task = tasks[idx];
        if (task.currentKills < task.requiredKills) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        this.applySlayerCompletionRewards(task);
        tasks[idx] = this.newSlayerTask(task.id);
        this.state.slayer.tasks = this.ensureSlayerTasks(tasks);
        this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
        return true;
    }
    claimSlayerTask(taskId) {
        const task = this.state.slayer.tasks.find(t => t.id === taskId && !t.isCompleted);
        if (!task)
            return { ok: false, gold: 0, points: 0, diamonds: 0, faith: 0, bones: 0 };
        if (task.currentKills < task.requiredKills)
            return { ok: false, gold: 0, points: 0, diamonds: 0, faith: 0, bones: 0 };
        return this.completeSlayerTask(taskId) ? {
            ok: true,
            gold: task.rewardGold,
            points: task.rewardPoints,
            diamonds: task.rewardDiamonds,
            faith: task.rewardFaith,
            bones: task.rewardBones,
        } : { ok: false, gold: 0, points: 0, diamonds: 0, faith: 0, bones: 0 };
    }
    /** Kotlin SlayerSystem.reroll: free charge first, never downgrades, builds pity. */
    rerollSlayerTask(taskId = "") {
        const slayer = this.state.slayer;
        const tasks = this.ensureSlayerTasks(slayer.tasks);
        const idx = taskId !== "" ? tasks.findIndex(t => t.id === taskId) : 0;
        if (idx < 0) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        const hasCharge = slayer.rerollCharges > 0;
        const goldCost = hasCharge ? 0 : slayerMath.rerollGoldCost(slayer.lvl, slayer.rerollStreak);
        if (!hasCharge && this.state.player.gold < goldCost) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        const oldTask = tasks[idx];
        const oldRank = Math.max(0, (0, TierConfig_1.rankOf)(oldTask.tier));
        const pityReady = slayer.bonusPity + 1 >= 3;
        const newTask = this.newSlayerTask(oldTask.id, null, oldRank, pityReady);
        tasks[idx] = newTask;
        if (goldCost > 0)
            this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, -goldCost);
        const paidPremium = newTask.rewardDiamonds > 0 || newTask.rewardFaith > 0 || newTask.rewardBones > 0;
        this.state.slayer.tasks = tasks;
        this.state.slayer.currentTask = tasks[0] ?? newTask;
        this.state.slayer.rerollCharges = hasCharge ? slayer.rerollCharges - 1 : slayer.rerollCharges;
        this.state.slayer.rerollStreak = hasCharge ? 0 : Math.min(64, slayer.rerollStreak + 1);
        this.state.slayer.bonusPity = paidPremium ? 0 : Math.min(64, slayer.bonusPity + 1);
        this.state.lifetime.rerolls = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.rerolls, 1);
        const priceLabel = hasCharge ? "1 FREE CHARGE" : `${goldCost} CR`;
        const pityLabel = pityReady ? " · PITY SPOILS" : "";
        this.addLog("system", `SLAYER CONTRACT REROLLED [${priceLabel}]: ${oldTask.tier} → ${newTask.tier}, ${newTask.requiredKills} kills${pityLabel}`);
        return true;
    }
    /** Kotlin SlayerSystem.completeWithDiamonds: buy one contract out and refill its slot. */
    buyOutSlayerTask(taskId) {
        const tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        const idx = tasks.findIndex(t => t.id === taskId);
        if (idx < 0) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        const task = tasks[idx];
        if (task.isCompleted)
            return false;
        const tierRank = Math.max(0, (0, TierConfig_1.rankOf)(task.tier));
        const cost = slayerMath.diamondCompletionCost(tierRank, task.requiredKills);
        if (this.state.player.diamonds < cost) {
            this.state.slayer.tasks = tasks;
            return false;
        }
        this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, -cost);
        this.state.lifetime.diamondsSpent = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.diamondsSpent, cost);
        this.applySlayerCompletionRewards(task);
        tasks[idx] = this.newSlayerTask(task.id);
        this.state.slayer.tasks = this.ensureSlayerTasks(tasks);
        this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
        this.addLog("milestone", `SLAYER CONTRACT BOUGHT OUT [${task.tier}]: ${task.targetName} for ${cost} DIAMONDS (+${task.rewardGold} CR, +${task.rewardPoints} PTS)`);
        return true;
    }
    /** Kotlin GameEngine.drainFaith: whole faith drained for the away window, remainder cleared. */
    drainFaith(essence, awayMs) {
        if (!essence.aegisActive)
            return essence;
        const rank = essence.upgrades.find(u => u.id === "faith_preserve")?.rank ?? 0;
        const mult = Math.max(0.2, 1 - 0.15 * rank);
        const drain = Math.floor(awayMs / 1000 * 0.5 * mult);
        const faith = Math.max(0, essence.faith - drain);
        return { ...essence, faith, faithRemainder: 0, aegisActive: faith > 0 };
    }
    /**
     * Kotlin GameEngine.resume: keep an unclaimed report pending, re-anchor the save clock, and
     * otherwise compute the away report (with drained faith) without wiping harvest progress.
     */
    resume() {
        const nowMs = Date.now();
        if (this.state.pendingOfflineLoot) {
            this.state.meta.savedWallMs = nowMs;
            this.state.meta.savedElapsedMs = nowMs;
            return;
        }
        const awayMs = this.state.meta.savedWallMs > 0 ? nowMs - this.state.meta.savedWallMs : 0;
        if (awayMs < 5000) {
            this.state.meta.savedWallMs = nowMs;
            this.state.meta.savedElapsedMs = nowMs;
            return;
        }
        this.eightHourIdleAlertPending = awayMs >= 8 * 3600 * 1000;
        const computed = this.computeOfflineLoot(awayMs);
        const drainedEssence = this.drainFaith(this.state.essence, awayMs);
        const loot = {
            ...computed,
            rawAwaySeconds: Math.floor(awayMs / 1000),
            faithDrained: Math.max(0, this.state.essence.faith - drainedEssence.faith),
        };
        this.state.essence = drainedEssence;
        this.state.pendingOfflineLoot = loot;
        this.state.meta.savedWallMs = nowMs;
        this.state.meta.savedElapsedMs = nowMs;
        this.checkDayRollover();
    }
    /** Applies a pending offline report atomically across progression, gear, forge, and achievements. */
    claimOfflineLoot() {
        const loot = this.state.pendingOfflineLoot;
        if (!loot)
            return;
        this.applyOfflineLoot(loot);
        const hasEquipment = loot.items.some(item => item.category === "Equipment" && item.slot !== "" && item.tier > 0);
        if (this.state.automation.autoEquipBestGear && hasEquipment) {
            this.autoEquipBestGear(true);
        }
        this.tickForgeOffline(loot);
        this.evaluateAchievementsUnlocks();
        this.state.pendingOfflineLoot = null;
    }
    dismissOfflineLoot() {
        this.state.pendingOfflineLoot = null;
    }
    applyOfflineLoot(loot) {
        const finalStage = Math.max(1, Math.min(100000, loot.finalStage));
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        this.state.monster = (0, Balance_1.generateMonsterForStage)(finalStage, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(this.state, d)));
        let herbs = 0;
        let ores = 0;
        for (const item of loot.items) {
            if (item.count <= 0)
                continue;
            const isEquipment = item.isEquipment === true || (item.category === "Equipment" && item.slot !== "" && item.tier > 0);
            if (isEquipment) {
                // Kotlin OfflineClaimSystem: createEquipmentItem with stack count, merged into inventory.
                const gear = lootTables.createEquipmentItem(`loot_${this.state.meta.nextId++}`, item.slot, item.tier, item.count);
                this.addEquipmentDrop(gear);
            }
            else {
                this.addToInventory(item.name, item.count);
                if (Defaults_1.HERBS.includes(item.name))
                    herbs += item.count;
                if (forging.ORES.includes(item.name))
                    ores += item.count;
            }
        }
        // Kotlin OfflineClaimSystem: tamed beasts join the squad (capped), lifetime count follows.
        if (loot.beastsTamed > 0) {
            const tamedMonster = (0, Balance_1.generateMonsterForStage)(finalStage, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(this.state, d)));
            let tamedAdded = 0;
            for (let i = 0; i < loot.beastsTamed && this.state.beasts.beasts.length < Balance_2.BEAST_CAP; i++) {
                this.state.beasts.beasts.push({
                    id: `beast_${this.state.meta.nextId++}`, name: tamedMonster.name, rank: 1, stars: 1,
                    lvl: 1, xp: 0, dps: Math.max(4, tamedMonster.damage * 0.6),
                    hp: tamedMonster.maxHp * 0.5, maxHp: tamedMonster.maxHp * 0.5,
                    trait: "Autonomous Scout", element: "",
                });
                tamedAdded++;
            }
            if (tamedAdded > 0)
                this.state.lifetime.beastsTamed = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.beastsTamed, tamedAdded);
        }
        // Slayer kills earned offline credit every active contract at once.
        let slayerGold = 0;
        let slayerDiamonds = 0;
        let slayerFaith = 0;
        let slayerBones = 0;
        let slayerCompleted = 0;
        const offlineKills = loot.slayerKills;
        if (offlineKills > 0) {
            const tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
            for (let i = 0; i < tasks.length; i++) {
                const task = tasks[i];
                if (task.isCompleted)
                    continue;
                const kills = task.currentKills + offlineKills;
                if (kills < task.requiredKills) {
                    tasks[i] = { ...task, currentKills: kills };
                    continue;
                }
                slayerGold = (0, SaturatingMath_1.saturatingAdd)(slayerGold, task.rewardGold);
                slayerDiamonds = (0, SaturatingMath_1.saturatingAdd)(slayerDiamonds, task.rewardDiamonds);
                slayerFaith = (0, SaturatingMath_1.saturatingAdd)(slayerFaith, task.rewardFaith);
                slayerBones = (0, SaturatingMath_1.saturatingAdd)(slayerBones, task.rewardBones);
                const tierRank = Math.max(0, (0, TierConfig_1.rankOf)(task.tier));
                const xpEarned = slayerMath.contractXp(tierRank);
                let slvl = Math.max(1, Math.min(100, this.state.slayer.lvl));
                let sxp = slvl >= 100 ? 0 : (0, SaturatingMath_1.saturatingAddNonNegative)(this.state.slayer.xp, xpEarned);
                while (slvl < 100 && sxp >= xpCurves.slayerXpReq(slvl)) {
                    sxp -= xpCurves.slayerXpReq(slvl);
                    slvl++;
                }
                if (slvl >= 100)
                    sxp = 0;
                this.state.slayer.lvl = slvl;
                this.state.slayer.xp = sxp;
                this.state.slayer.slayerPoints = (0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.slayer.slayerPoints, task.rewardPoints);
                this.state.slayer.rerollCharges = Math.min(5, this.state.slayer.rerollCharges + slayerMath.REROLL_CHARGES_PER_COMPLETION);
                this.state.slayer.rerollStreak = 0;
                slayerCompleted++;
                tasks[i] = this.newSlayerTask(task.id);
            }
            this.state.slayer.tasks = this.ensureSlayerTasks(tasks);
            this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
        }
        let lvl = Math.max(1, Math.min(100, this.state.player.lvl));
        let xp = lvl >= 100 ? 0 : (0, SaturatingMath_1.saturatingAddNonNegative)(this.state.player.xp, loot.xpEarned);
        let levels = 0;
        while (lvl < 100 && xp >= (0, Balance_1.playerXpReq)(lvl)) {
            xp -= (0, Balance_1.playerXpReq)(lvl);
            lvl++;
            levels++;
        }
        if (lvl >= 100)
            xp = 0;
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)((0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, loot.goldEarned), slayerGold);
        this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, slayerDiamonds);
        this.state.player.xp = xp;
        this.state.player.lvl = lvl;
        this.state.player.stageIndex = finalStage;
        this.state.player.maxStageIndex = Math.max(this.state.player.maxStageIndex, finalStage);
        this.state.player.killsInStage = 0;
        this.state.player.failuresInRow = 0;
        if (levels > 0) {
            const dr = (0, DerivedStats_1.derivedStats)(this.state);
            this.state.player.hp = dr.maxHp;
            this.state.player.shield = dr.maxShield;
            this.state.player.mana = dr.maxMana;
        }
        this.state.necro.boneEssence = (0, SaturatingMath_1.saturatingAdd)((0, SaturatingMath_1.saturatingAdd)(this.state.necro.boneEssence, loot.bonesEarned), slayerBones);
        this.state.essence.faith = (0, SaturatingMath_1.saturatingAdd)((0, SaturatingMath_1.saturatingAdd)(this.state.essence.faith, loot.faithEarned), slayerFaith);
        this.state.talent.talentPoints = (0, SaturatingMath_1.saturatingAddNonNegativeInt)((0, SaturatingMath_1.saturatingAddNonNegativeInt)(this.state.talent.talentPoints, levels), loot.talentPointsGained);
        this.state.lifetime.totalKills = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.totalKills, loot.kills);
        this.state.lifetime.herbsHarvested = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.herbsHarvested, herbs);
        this.state.lifetime.oresMined = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.oresMined, ores);
        this.state.lifetime.slayerMissions = (0, SaturatingMath_1.saturatingAdd)(this.state.lifetime.slayerMissions, slayerCompleted);
        this.addLog("milestone", `OFFLINE REPORT PROCESSED: +${loot.goldEarned} CREDITS, +${loot.xpEarned} XP, +${loot.bonesEarned} BONE ESSENCE, +${loot.faithEarned} FAITH (${loot.kills} kills).`);
    }
    /** Deterministic forge catch-up for the away window (smelting + bounded merge passes). */
    tickForgeOffline(loot) {
        const seconds = Math.min(Math.max(loot.rawAwaySeconds, loot.effectiveSeconds), 28800);
        if (seconds <= 0)
            return;
        this.smeltingTick(Math.min(seconds, 3600));
        const smelting = this.state.forge.smeltingUpgrades;
        if (this.state.forge.autoSmelt && forging.automationUnlocked(smelting)) {
            let guard = 0;
            while (guard < 10000) {
                guard++;
                const before = this.state.forge.batches.length;
                this.startSmelting(forging.automatedBatches(smelting), forging.reserveForUsage(this.state.automation.autoBarUsagePct));
                if (this.state.forge.batches.length === before)
                    break;
                this.smeltingTick(Math.min(seconds, 3600));
            }
        }
        if (this.state.forge.autoMerge && forging.mergeAutomationUnlocked(this.state.forge.mergeUpgrades)) {
            const passes = Math.min(200, Math.floor(seconds * 2));
            const keep = forging.reserveForUsage(this.state.automation.autoBarUsagePct);
            for (let i = 0; i < passes; i++) {
                const before = this.state.forge.mergesDone;
                this.autoMergePass(keep);
                if (this.state.forge.mergesDone === before)
                    break;
            }
        }
    }
    /** Kotlin OfflineEngine.compute (full simulation: survival retreat, kills, loot, taming, bones). */
    computeOfflineLoot(awayMs) {
        return offlineEngine.computeOffline(this.state, (0, DerivedStats_1.derivedStats)(this.state), awayMs);
    }
    simulateOffline(hours = 8) {
        this.state.pendingOfflineLoot = this.computeOfflineLoot(hours * 3600000);
    }
    simulateOfflineRecon(hours = 8) {
        this.state.pendingOfflineLoot = this.computeOfflineLoot(Math.trunc(hours) * 3600000);
    }
    /** Kotlin GameEngine.reanchor: pin the save clock and id cursor to "now". */
    reanchor(nowMs = Date.now()) {
        this.state.meta.savedWallMs = nowMs;
        this.state.meta.savedElapsedMs = nowMs;
        this.state.meta.nextId = this.state.meta.nextId;
    }
    reachableStage() {
        return Math.max(1, Math.min(100000, this.state.player.maxStageIndex));
    }
    navStage(delta) {
        if (this.state.player.recoverLeft > 0)
            return;
        const target = Math.max(1, Math.min(this.reachableStage(), this.state.player.stageIndex + Math.trunc(delta)));
        if (target === this.state.player.stageIndex)
            return;
        this.moveToStage(target, true);
    }
    setStage(stageIndex) {
        if (this.state.player.recoverLeft > 0)
            return;
        this.moveToStage(Math.max(1, Math.min(this.reachableStage(), Math.trunc(stageIndex))), false);
    }
    spawnMonster(stageIndex, source = this.state) {
        const d = (0, DerivedStats_1.derivedStats)(source);
        return (0, Balance_1.generateMonsterForStage)(stageIndex, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(source, d)));
    }
    moveToStage(target, announce) {
        this.respawnLeft = balance.RESPAWN_GAP_SECONDS;
        const position = (0, StageHierarchy_1.positionOf)(target);
        this.state.player.stageIndex = target;
        this.state.player.killsInStage = 0;
        this.state.player.failuresInRow = 0;
        this.state.monster = this.spawnMonster(target);
        if (announce) {
            this.addLog("system", `STAGE TRANSFER: traversing to Floor ${position.floor} / Sector ${position.sector} / Zone ${position.zone} / Encounter ${position.encounterCode}.`);
        }
    }
    /** Kotlin grantSlayerProgress: one kill advances every open contract, completed slots refresh. */
    tickSlayerKill() {
        const tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        let updated = false;
        const next = tasks.map(task => {
            if (task.isCompleted)
                return task;
            updated = true;
            const kills = task.currentKills + 1;
            if (kills < task.requiredKills)
                return { ...task, currentKills: kills };
            this.applySlayerCompletionRewards(task);
            return this.newSlayerTask(task.id);
        });
        if (updated) {
            this.state.slayer.tasks = this.ensureSlayerTasks(next);
            this.state.slayer.currentTask = this.state.slayer.tasks[0] ?? this.state.slayer.currentTask;
        }
    }
    // ─── Private helpers ───
    collectPlot(plotId) {
        const plot = this.state.harvest.plots.find(p => p.id === plotId);
        if (!plot)
            return;
        const extraYield = (this.state.harvest.upgrades.find(u => u.id === "harvest_yield")?.rank ?? 0)
            + (this.state.armory.upgrades.find(u => u.id === "herb_yield")?.rank ?? 0);
        const yieldAmt = (2 + extraYield) * Math.pow(2, plot.proficiencyLevel - 1);
        this.addToInventory(plot.herbName, yieldAmt);
        const profGain = Math.max(1, Math.floor(yieldAmt));
        const [newLvl, newXp] = this.advanceProficiency(plot.proficiencyLevel, plot.proficiencyXp, profGain);
        plot.proficiencyLevel = newLvl;
        plot.proficiencyXp = newXp;
        plot.growthProgress = 0;
        plot.isReady = false;
        if (this.state.harvest.farmingLvl < 100) {
            this.state.harvest.farmingXp = (0, SaturatingMath_1.saturatingAdd)(this.state.harvest.farmingXp, harvestXp.forYield(plot.herbName, yieldAmt));
        }
        this.state.lifetime.herbsHarvested++;
        this.addLog("loot", `FARMING: Collected ${yieldAmt}x ${plot.herbName}`);
    }
    collectVein(veinId) {
        const vein = this.state.harvest.veins.find(v => v.id === veinId);
        if (!vein)
            return;
        const extraYield = (this.state.harvest.upgrades.find(u => u.id === "harvest_yield")?.rank ?? 0)
            + (this.state.armory.upgrades.find(u => u.id === "herb_yield")?.rank ?? 0)
            + (this.state.harvest.upgrades.find(u => u.id === "mining_yield")?.rank ?? 0);
        const yieldAmt = (3 + extraYield) * Math.pow(2, vein.proficiencyLevel - 1);
        this.addToInventory(vein.oreName, yieldAmt);
        const profGain = Math.max(1, Math.floor(yieldAmt));
        const [newLvl, newXp] = this.advanceProficiency(vein.proficiencyLevel, vein.proficiencyXp, profGain);
        vein.proficiencyLevel = newLvl;
        vein.proficiencyXp = newXp;
        vein.growthSeconds = 0;
        vein.isReady = false;
        if (this.state.harvest.miningLvl < 100) {
            this.state.harvest.miningXp = (0, SaturatingMath_1.saturatingAdd)(this.state.harvest.miningXp, harvestXp.forYield(vein.oreName, yieldAmt));
        }
        this.state.lifetime.oresMined++;
        this.addLog("loot", `ORE EXTRACTED: Excavated ${yieldAmt}x ${vein.oreName}`);
    }
    advanceProficiency(currentLvl, currentXp, gain) {
        let lvl = currentLvl;
        let xp = currentXp + gain;
        while (lvl < 100 && xp >= xpCurves.proficiency(lvl + 1)) {
            xp -= xpCurves.proficiency(lvl + 1);
            lvl++;
        }
        return [lvl, xp];
    }
    addToInventory(name, qty) {
        const existing = this.state.inventory.find(i => i.name === name && i.category !== "Equipment" && i.category !== "Potion");
        if (existing) {
            existing.count += qty;
        }
        else {
            this.state.inventory.push({
                id: `item_${this.state.meta.nextId++}`,
                name,
                category: "Resource",
                count: qty,
                tier: 1,
                slot: "",
                statDesc: "",
                sellValue: 10,
                isEquipped: false,
                atk: 0,
                def: 0,
                vit: 0,
                stars: 0,
            });
        }
    }
    getBarCount(barName) {
        const item = this.state.inventory.find(i => i.name === barName && i.category === "Resource");
        return item ? Math.floor(item.count) : 0;
    }
    consumeBars(barName, qty) {
        const item = this.state.inventory.find(i => i.name === barName && i.category === "Resource");
        if (item) {
            item.count -= qty;
            if (item.count <= 0) {
                const idx = this.state.inventory.indexOf(item);
                this.state.inventory.splice(idx, 1);
            }
        }
    }
    startSmelting(batches, reservePct = 0) {
        const upgrades = this.state.forge.smeltingUpgrades;
        const ore = this.state.forge.selectedOre;
        for (let i = 0; i < batches; i++) {
            if (this.possibleSmeltBatches(ore, reservePct) <= 0)
                break;
            this.consumeResource(ore, forging.orePerBatch(upgrades));
            this.consumeResource("Coal", forging.coalPerBatch(upgrades));
            this.state.forge.batches.push({
                ore,
                bars: forging.barsPerBatch(upgrades),
                remainingSeconds: forging.smeltSeconds(upgrades),
            });
        }
    }
    /** Kotlin SmeltingSystem.possibleBatches: free bays, ore and coal all bound the count. */
    possibleSmeltBatches(ore, reservePct) {
        const upgrades = this.state.forge.smeltingUpgrades;
        const free = forging.furnaceBays(upgrades) - this.state.forge.batches.length;
        if (free <= 0)
            return 0;
        const oreEach = forging.orePerBatch(upgrades);
        const coalEach = forging.coalPerBatch(upgrades);
        const keep = Math.max(0, Math.min(100, reservePct)) / 100;
        const usableOre = Math.floor(this.resourceCount(ore) * (1 - keep));
        const usableCoal = Math.floor(this.resourceCount("Coal") * (1 - keep));
        const byOre = oreEach > 0 ? Math.floor(usableOre / oreEach) : 0;
        const byCoal = coalEach > 0 ? Math.floor(usableCoal / coalEach) : Number.MAX_SAFE_INTEGER;
        return Math.max(0, Math.min(free, byOre, byCoal));
    }
    resourceCount(name) {
        const item = this.state.inventory.find(i => i.name === name && i.category === "Resource");
        return item ? Math.floor(item.count) : 0;
    }
    consumeResource(name, qty) {
        if (qty <= 0)
            return;
        const item = this.state.inventory.find(i => i.name === name && i.category === "Resource");
        if (!item)
            return;
        item.count -= qty;
        if (item.count <= 0) {
            const idx = this.state.inventory.indexOf(item);
            if (idx >= 0)
                this.state.inventory.splice(idx, 1);
        }
    }
    /** Kotlin CraftingSystem.craftEquipment body (reserve cap, conserve roll, XP, discovery). */
    craftEquipment(recipe) {
        const { name, tier, slot, reqBar, reqQty } = recipe;
        if (reqQty <= 0)
            return false;
        const barIdx = this.state.inventory.findIndex(i => i.name === reqBar && i.category === "Resource");
        const owned = barIdx >= 0 ? this.state.inventory[barIdx].count : 0;
        if (barIdx < 0 || owned < reqQty) {
            this.addLog("system", `FORGE FAILED: requires ${reqQty}x ${reqBar} (have ${Math.floor(owned)}).`);
            return false;
        }
        const usagePct = this.state.automation.craftMaterialUsagePct;
        const remainingAfter = owned - reqQty;
        const reserve = owned * (100 - usagePct) / 100;
        if (usagePct > 0 && remainingAfter < reserve) {
            this.addLog("system", `FORGE REFUSED: ${usagePct}% material-usage cap would be exceeded for ${reqBar}.`);
            return false;
        }
        const recycleRank = this.state.armory.upgrades.find(u => u.id === "resource_saving")?.rank ?? 0;
        const conserved = recycleRank > 0 && Math.random() < Math.min(0.60, 0.12 * recycleRank);
        if (!conserved) {
            const bar = this.state.inventory[barIdx];
            if (bar.count > reqQty)
                bar.count -= reqQty;
            else
                this.state.inventory.splice(barIdx, 1);
        }
        const isWep = content.isWeapon(slot);
        const atk = isWep ? tier * 12 : 0;
        const def = isWep ? 0 : tier * 8;
        const vit = isWep ? 0 : tier * 4;
        const statDesc = isWep ? `+${atk} ATK` : `+${def} DEF, +${vit} VIT`;
        this.state.inventory.push({
            id: `craft_${this.state.meta.nextId++}`,
            name,
            category: "Equipment",
            count: 1,
            tier,
            slot,
            statDesc,
            sellValue: tier * 35,
            isEquipped: false,
            atk, def, vit, stars: 0,
        });
        this.grantSmithingXp(50);
        const recipeKey = `${slot}_${tier}`;
        if (!this.state.armory.discoveredRecipes.includes(recipeKey)) {
            this.state.armory.discoveredRecipes.push(recipeKey);
            this.state.pendingCraftCelebration = { itemName: name, tier, slot, statDesc };
        }
        this.state.lifetime.forged += 1;
        this.addLog("gain", `FORGE SUCCESS: Forged ${name} (Tier ${tier}).`);
        if (this.state.automation.autoEquipBestGear)
            this.autoEquipBestGear(false);
        return true;
    }
    // ---- Forge controls (Kotlin GameEngine / BarMergeSystem / SmeltingSystem) ----
    selectSmeltingOre(ore) {
        if (!forging.ORES.includes(ore))
            return false;
        this.state.forge.selectedOre = ore;
        return true;
    }
    setAutoSmelt(enabled) { this.state.forge.autoSmelt = enabled; }
    setAutoMerge(enabled) { this.state.forge.autoMerge = enabled; }
    setAutoCraft(enabled) { this.state.forge.autoCraft = enabled; }
    setAutoCraftTier(tier) { this.state.forge.autoCraftTier = Math.max(1, Math.min(tierConfig.size(), tier)); }
    craftTierSet(tier) {
        const outcome = this.craftTierSetInternal(tier);
        if (outcome.completed)
            this.evaluateAchievements(true);
        return outcome.completed;
    }
    setAutoBarUsage(pct) { this.state.automation.autoBarUsagePct = Math.max(0, Math.min(100, pct)); }
    dismissCraftCelebration() { this.state.pendingCraftCelebration = null; }
    maxMerges(tier, reservePct = 0) {
        const ceiling = forging.mergeCeiling(this.state.forge.mergeUpgrades);
        const bar = forging.barAtTier(tier);
        if (!bar)
            return 0;
        return forging.affordableMerges(this.getBarCount(bar), tier, this.state.forge.mergeUpgrades, ceiling, forging.MAX_MERGE_BATCH, reservePct);
    }
    mergeBars(tier, requested, reservePct = 0) {
        const ceiling = forging.mergeCeiling(this.state.forge.mergeUpgrades);
        const fromBar = forging.barAtTier(tier);
        const toBar = forging.barAtTier(tier + 1);
        if (!fromBar || !toBar)
            return 0;
        const count = forging.affordableMerges(this.getBarCount(fromBar), tier, this.state.forge.mergeUpgrades, ceiling, Math.min(requested, forging.MAX_MERGE_BATCH), reservePct);
        if (count <= 0)
            return 0;
        const ratio = forging.mergeRatio(tier, this.state.forge.mergeUpgrades);
        this.consumeBars(fromBar, ratio * count);
        this.addToInventory(toBar, count);
        this.state.forge.mergesDone += count;
        this.addLog("gain", `BAR MERGE: ${ratio * count}x ${fromBar} -> ${count}x ${toBar}`);
        return count;
    }
    // ---- Essence actions ----
    toggleEssenceAegis() {
        const e = this.state.essence;
        if (!e.aegisActive && e.faith <= 0)
            return;
        e.aegisActive = !e.aegisActive;
    }
    upgradeEssenceSmite() {
        const e = this.state.essence;
        if (e.smiteLevel >= 100)
            return;
        const cost = balance.smiteUpgradeCost(e.smiteLevel);
        if (e.faith < cost)
            return;
        e.faith -= cost;
        e.smiteLevel += 1;
    }
    // ---- Necromancy action (Kotlin ProgressionSystem.summonMinion) ----
    summonMinion(type) {
        const n = this.state.necro;
        const kind = balance.minionTypeFor(type);
        const cost = balance.minionCost(kind);
        const armySize = n.army.reduce((a, m) => a + m.count, 0);
        if (armySize >= balance.MINION_CAP) {
            this.addLog("system", `REANIMATION REFUSED: legion at ${balance.MINION_CAP}/${balance.MINION_CAP}.`);
            return false;
        }
        if (n.boneEssence < cost)
            return false;
        const existing = n.army.find(m => m.type === kind);
        if (existing)
            existing.count += 1;
        else
            n.army.push({ id: `minion_${this.state.meta.nextId++}`, type: kind, count: 1, lvl: 1, xp: 0, dps: balance.minionDps(kind), soak: balance.MINION_SOAK });
        let lvl = Math.max(1, Math.min(100, n.lvl));
        let xp = lvl >= 100 ? 0 : n.xp + 20;
        while (lvl < 100 && xp >= balance.skillXpReq(lvl)) {
            xp -= balance.skillXpReq(lvl);
            lvl++;
        }
        if (lvl >= 100)
            xp = 0;
        n.boneEssence -= cost;
        n.lvl = lvl;
        n.xp = xp;
        this.addLog("system", `NECRO ANIMATION: reanimated ${kind} for ${cost} BONE ESSENCE.`);
        return true;
    }
    // ---- Settings toggles (Kotlin GameEngineSettings) ----
    toggleAutoCollect() { this.state.harvest.autoCollectEnabled = !this.state.harvest.autoCollectEnabled; }
    toggleAutoEquipBestGear() { this.state.automation.autoEquipBestGear = !this.state.automation.autoEquipBestGear; }
    toggleAutoMergeBeasts() { this.state.automation.autoMergeBeasts = !this.state.automation.autoMergeBeasts; }
    toggleRunInBackground() { this.state.automation.runInBackground = !this.state.automation.runInBackground; }
    toggleSound() { this.state.automation.soundEnabled = !this.state.automation.soundEnabled; }
    toggleReducedMotion() { this.state.automation.reducedMotion = !this.state.automation.reducedMotion; }
    toggleHaptics() { this.state.automation.hapticsEnabled = !this.state.automation.hapticsEnabled; }
    toggleAdaptiveQuality() { this.state.automation.adaptiveQualityEnabled = !this.state.automation.adaptiveQualityEnabled; }
    setCraftMaterialUsage(pct) { this.state.automation.craftMaterialUsagePct = Math.max(0, Math.min(100, pct)); }
    setNotation(notation) { this.state.display.notation = notation; }
    applyNotation() { }
    updateAutomation(transform) {
        const edited = transform(this.state.automation);
        const profile = edited.batterySaverProfile.toUpperCase();
        this.state.automation = {
            ...edited,
            craftMaterialUsagePct: Math.max(0, Math.min(100, edited.craftMaterialUsagePct)),
            masterVolumePct: Math.max(0, Math.min(100, edited.masterVolumePct)),
            sfxVolumePct: Math.max(0, Math.min(100, edited.sfxVolumePct)),
            animationSpeedPct: Math.max(50, Math.min(200, edited.animationSpeedPct)),
            batterySaverThresholdPct: Math.max(5, Math.min(50, edited.batterySaverThresholdPct)),
            batterySaverProfile: exports.POWER_PROFILES.includes(profile) ? profile : "BALANCED",
            autosaveIntervalSec: Math.max(10, Math.min(300, edited.autosaveIntervalSec)),
        };
    }
    applyPowerProfile(profile) {
        const normalized = profile.toUpperCase();
        const name = ["ECO", "PERFORMANCE", "BALANCED"].includes(normalized) ? normalized : "BALANCED";
        const a = this.state.automation;
        a.batterySaverProfile = name;
        if (name === "ECO") {
            a.batterySaverEnabled = true;
            a.reducedMotion = true;
            a.screenShakeEnabled = false;
            a.particleEffectsEnabled = false;
            a.scanlineEffectsEnabled = false;
            a.animationSpeedPct = 75;
            a.autosaveIntervalSec = 60;
        }
        else if (name === "PERFORMANCE") {
            a.batterySaverEnabled = false;
            a.reducedMotion = false;
            a.screenShakeEnabled = true;
            a.particleEffectsEnabled = true;
            a.scanlineEffectsEnabled = true;
            a.animationSpeedPct = 100;
            a.autosaveIntervalSec = 30;
        }
        else {
            a.batterySaverEnabled = false;
            a.reducedMotion = false;
            a.screenShakeEnabled = true;
            a.particleEffectsEnabled = true;
            a.scanlineEffectsEnabled = true;
            a.animationSpeedPct = 100;
            a.autosaveIntervalSec = 30;
        }
    }
    clearLogs() { this.state.logs = []; }
    // ---- Training (Kotlin ProgressionSystem.trainNode / trainedNode) ----
    nextTrainingCost(nodeId, currentLevel) {
        return trainingCaps.nextPrice(nodeId, currentLevel);
    }
    trainedNode(node) {
        const perRank = trainingCaps.levelsPerRank(node.id);
        const nextLevel = node.level + 1;
        const promotes = perRank > 0 && nextLevel >= node.maxLevel && node.rank < trainingCaps.MAX_RANK;
        const rank = promotes ? node.rank + 1 : node.rank;
        const level = promotes ? 0 : Math.min(nextLevel, node.maxLevel);
        const total = trainingCaps.totalLevel(node.id, rank, level);
        return { ...node, rank, level, totalLevel: total, maxed: false, costGold: trainingCaps.nextPrice(node.id, total) };
    }
    trainingLogMessage(before, after) {
        if (after.rank > before.rank) {
            const statName = trainingCaps.BASIC_STAT_NAMES[before.id];
            const label = statName ? trainingCaps.displayName(statName, after.rank) : before.name;
            return `DOJO RANK UP: ${label} unlocked at Level ${after.totalLevel ?? 0}.`;
        }
        return `DOJO ENHANCEMENT: ${before.name} upgraded to Level ${after.level}.`;
    }
    grantClassXpTrack(track, gain, logText) {
        const holder = track === "training" ? this.state.training : track === "beasts" ? this.state.beasts : this.state.necro;
        let lvl = Math.max(1, Math.min(100, holder.lvl));
        let xp = lvl >= 100 ? 0 : holder.xp + gain;
        while (lvl < 100 && xp >= balance.classXpReq(lvl)) {
            xp -= balance.classXpReq(lvl);
            lvl++;
        }
        if (lvl >= 100)
            xp = 0;
        holder.lvl = lvl;
        holder.xp = xp;
        this.addLog("gain", logText);
    }
    trainNode(nodeId) {
        const idx = this.state.training.nodes.findIndex(n => n.id === nodeId);
        if (idx < 0)
            return false;
        const node = this.state.training.nodes[idx];
        if (node.maxed || this.state.player.gold < node.costGold)
            return false;
        const cost = node.costGold;
        const trained = this.trainedNode(node);
        this.state.player.gold = Math.max(0, this.state.player.gold - cost);
        this.state.training.nodes[idx] = trained;
        this.grantClassXpTrack("training", 40, this.trainingLogMessage(node, trained));
        return true;
    }
    trainNodeBulk(nodeId, count) {
        const idx = this.state.training.nodes.findIndex(n => n.id === nodeId);
        if (idx < 0 || count <= 0)
            return 0;
        let bought = 0;
        while (bought < count) {
            const node = this.state.training.nodes[idx];
            if (node.maxed || this.state.player.gold < node.costGold)
                break;
            const cost = node.costGold;
            const trained = this.trainedNode(node);
            this.state.player.gold -= cost;
            this.state.training.nodes[idx] = trained;
            this.grantClassXpTrack("training", 40, this.trainingLogMessage(node, trained));
            bought++;
        }
        return bought;
    }
    // ---- Beast actions (Kotlin ProgressionSystem merge/fuse/salvage) ----
    grantBeastXp(gain, text) {
        this.grantClassXpTrack("beasts", gain, text);
    }
    mergeBeasts(beastId1, beastId2) {
        if (beastId1 === beastId2)
            return false;
        const list = this.state.beasts.beasts;
        const first = list.find(b => b.id === beastId1);
        const second = list.find(b => b.id === beastId2);
        if (!first || !second)
            return false;
        if (first.name !== second.name || first.rank !== second.rank || first.stars !== second.stars)
            return false;
        if (first.rank >= 7 && first.stars >= 5)
            return false;
        const evolves = first.stars >= 5;
        const newRank = evolves ? Math.min(7, first.rank + 1) : first.rank;
        const newStars = evolves ? 1 : first.stars + 1;
        const upgraded = {
            ...first,
            rank: newRank, stars: newStars,
            lvl: Math.max(first.lvl, second.lvl), xp: Math.max(first.xp, second.xp),
            dps: first.dps * (evolves ? 1.8 : 1.5),
            maxHp: first.maxHp * (evolves ? 1.6 : 1.4),
            hp: first.maxHp * (evolves ? 1.6 : 1.4),
        };
        this.state.beasts.beasts = list.filter(b => b.id !== beastId1 && b.id !== beastId2);
        this.state.beasts.beasts.push(upgraded);
        const msg = evolves
            ? `BEAST EVOLUTION: ${upgraded.name} ascended to Rank ${newRank} (${upgraded.rankName ?? ""}) ★1!`
            : `BEAST SYNTHESIS: ${upgraded.name} upgraded to ★${newStars} (Rank ${newRank} - ${upgraded.rankName ?? ""}).`;
        this.grantBeastXp(evolves ? 150 : 60, msg);
        return true;
    }
    fuseAllDuplicateBeasts() {
        const list = this.state.beasts.beasts;
        let fusions = 0;
        let changed = true;
        while (changed) {
            changed = false;
            const seen = new Map();
            for (const b of list) {
                const key = `${b.name}_${b.rank}_${b.stars}`;
                const group = seen.get(key) ?? [];
                group.push(b);
                seen.set(key, group);
            }
            for (const group of seen.values()) {
                if (group.length < 2)
                    continue;
                const b1 = group[0], b2 = group[1];
                if (b1.rank >= 7 && b1.stars >= 5)
                    continue;
                const evolves = b1.stars >= 5;
                const newRank = evolves ? Math.min(7, b1.rank + 1) : b1.rank;
                const newStars = evolves ? 1 : b1.stars + 1;
                const upgraded = {
                    ...b1, rank: newRank, stars: newStars,
                    lvl: Math.max(b1.lvl, b2.lvl), xp: Math.max(b1.xp, b2.xp),
                    dps: b1.dps * (evolves ? 1.8 : 1.5),
                    maxHp: b1.maxHp * (evolves ? 1.6 : 1.4),
                    hp: b1.maxHp * (evolves ? 1.6 : 1.4),
                };
                const remove = new Set([b1.id, b2.id]);
                this.state.beasts.beasts = list.filter(b => !remove.has(b.id));
                this.state.beasts.beasts.push(upgraded);
                list.length = 0;
                list.push(...this.state.beasts.beasts);
                fusions++;
                changed = true;
                break;
            }
        }
        if (fusions === 0) {
            this.addLog("system", "No compatible duplicate beasts found.");
            return 0;
        }
        this.grantBeastXp(60 * fusions, `MASS BIO-FUSION: Synthesized ${fusions} companion pairs into higher star and rank evolutions!`);
        return fusions;
    }
    salvageBeasts(ids) {
        const selected = new Set(ids);
        if (selected.size === 0)
            return { bones: 0, gold: 0 };
        const doomed = this.state.beasts.beasts.filter(b => selected.has(b.id));
        if (doomed.length === 0)
            return { bones: 0, gold: 0 };
        let bones = 0, gold = 0;
        for (const b of doomed) {
            const shift = Math.max(0, Math.min(30, b.stars - 1));
            bones = (0, SaturatingMath_1.saturatingAdd)(bones, (5 + 3 * Math.max(1, b.rank)) * Math.pow(2, shift));
            gold = (0, SaturatingMath_1.saturatingAdd)(gold, 50 * Math.max(1, b.stars) * Math.max(1, b.rank));
        }
        this.state.beasts.beasts = this.state.beasts.beasts.filter(b => !selected.has(b.id));
        this.state.player.gold = (0, SaturatingMath_1.saturatingAdd)(this.state.player.gold, gold);
        this.state.necro.boneEssence = (0, SaturatingMath_1.saturatingAdd)(this.state.necro.boneEssence, bones);
        this.addLog("loot", `BEAST SALVAGE: ${doomed.length} beast(s) dismantled (+${bones} BONE ESSENCE, +${gold} CREDITS).`);
        return { bones, gold };
    }
    summonMinionBatch(type, batchCount) {
        const n = this.state.necro;
        const kind = balance.minionTypeFor(type);
        const cost = balance.minionCost(kind);
        if (cost <= 0)
            return 0;
        const armySize = n.army.reduce((a, m) => a + m.count, 0);
        const capacity = Math.max(0, balance.MINION_CAP - armySize);
        if (capacity <= 0) {
            this.addLog("system", `REANIMATION REFUSED: legion at ${balance.MINION_CAP}/${balance.MINION_CAP}.`);
            return 0;
        }
        const affordable = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(n.boneEssence / cost));
        const toSummon = Math.min(batchCount, capacity, affordable);
        if (toSummon <= 0) {
            this.addLog("system", `REANIMATION FAILED: Insufficient Bone Essence (costs ${cost} each).`);
            return 0;
        }
        const totalCost = (0, SaturatingMath_1.saturatingMultiply)(cost, toSummon);
        const existing = n.army.find(m => m.type === kind);
        if (existing)
            existing.count += toSummon;
        else
            n.army.push({ id: `minion_${this.state.meta.nextId++}`, type: kind, count: toSummon, lvl: 1, xp: 0, dps: balance.minionDps(kind), soak: balance.MINION_SOAK });
        n.boneEssence -= totalCost;
        this.grantClassXpTrack("necro", 20 * toSummon, `REANIMATION SWARM: Reanimated ${toSummon}x ${kind} for ${(0, BigNumberFormatter_1.short)(totalCost)} BONE ESSENCE.`);
        return toSummon;
    }
    // ---- Discipline upgrades, promotion and slayer actions ----
    upgradeDiscipline(category, upgradeId) {
        const cat = category.toUpperCase();
        let list = null;
        if (cat === "HARVEST")
            list = this.state.harvest.upgrades;
        else if (cat === "ARMORY")
            list = this.state.armory.upgrades;
        else if (cat === "GENESIS_BEAST")
            list = this.state.beasts.upgrades;
        else if (cat === "GENESIS_NECRO")
            list = this.state.necro.upgrades;
        else if (cat === "ESSENCE")
            list = this.state.essence.upgrades;
        if (!list)
            return false;
        const upgrade = list.find(u => u.id === upgradeId);
        if (!upgrade || upgrade.rank >= upgrade.maxRank)
            return false;
        const cost = balance.upgradeCost(upgrade.baseCost, upgrade.rank, upgrade.costMultiplier);
        const currency = upgrade.costCurrency.toUpperCase();
        const available = currency === "FAITH" ? this.state.essence.faith
            : currency === "BONE" ? this.state.necro.boneEssence
                : currency === "SLAYER" ? this.state.slayer.slayerPoints
                    : this.state.player.gold;
        if (available < cost)
            return false;
        if (currency === "FAITH")
            this.state.essence.faith -= cost;
        else if (currency === "BONE")
            this.state.necro.boneEssence -= cost;
        else if (currency === "SLAYER")
            this.state.slayer.slayerPoints -= cost;
        else
            this.state.player.gold -= cost;
        upgrade.rank += 1;
        this.addLog("milestone", `UPGRADE COMPLETE: ${upgrade.name} -> Rank ${upgrade.rank}.`);
        return true;
    }
    fightPromotionBoss() {
        const p = this.state.promotion;
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        const gearScore = d.gearScore ?? 0;
        if ((0, StageHierarchy_1.floorOf)(this.state.player.maxStageIndex) < p.requiredFloor || gearScore < p.requiredGearScore)
            return false;
        const nextTier = Math.min(p.maxTier, p.tier + 1);
        if (nextTier === p.tier)
            return false;
        p.tier = nextTier;
        p.tierName = balance.tierName(nextTier);
        p.requiredFloor = balance.requiredFloorFor(nextTier + 1);
        p.requiredGearScore = balance.requiredGearScoreFor(nextTier + 1);
        p.bonusPercent = p.bonusPercent + 8;
        this.addLog("milestone", `PROMOTION ACHIEVED: ascended to ${balance.tierName(nextTier)} (+${p.bonusPercent}% all stats).`);
        return true;
    }
    updateSlayerAutomation(transform) {
        const unlocked = slayerMath.maxTierRankForLevel(this.state.slayer.lvl);
        const old = this.state.slayer.automation;
        const e = transform(old);
        const clampRank = (r) => Math.max(-1, Math.min(unlocked, r));
        const slots = Array.from({ length: slayerMath.MAX_TASKS }, (_, i) => clampRank(e.slotTargetRanks[i] ?? -1));
        this.state.slayer.automation = {
            ...e,
            quickHuntTargetRank: clampRank(e.quickHuntTargetRank),
            globalTargetRank: clampRank(e.globalTargetRank),
            slotTargetRanks: slots,
            goldReserve: Math.max(0, e.goldReserve),
            goldBudgetPerAction: Math.max(0, e.goldBudgetPerAction),
            diamondReserve: Math.max(0, e.diamondReserve),
            diamondBudgetPerContract: Math.max(0, e.diamondBudgetPerContract),
            diamondSessionBudget: Math.max(0, e.diamondSessionBudget),
            intervalMs: Math.max(200, Math.min(5000, e.intervalMs)),
            actionsThisSession: Math.max(0, e.actionsThisSession),
            diamondsSpentThisSession: Math.max(0, e.diamondsSpentThisSession),
        };
    }
    setSlayerAutomationEnabled(enabled) {
        const fresh = enabled && !this.state.slayer.automation.enabled;
        if (fresh) {
            this.slayerAutomationCooldown = 0;
            this.slayerAutomationCursor = 0;
        }
        this.updateSlayerAutomation(s => ({
            ...s, enabled,
            actionsThisSession: fresh ? 0 : s.actionsThisSession,
            diamondsSpentThisSession: fresh ? 0 : s.diamondsSpentThisSession,
        }));
        this.addLog("system", enabled ? "SLAYER AUTOMATION ENGAGED." : "SLAYER AUTOMATION STOPPED.");
    }
    stopSlayerAutomation() { this.setSlayerAutomationEnabled(false); }
    setSlayerAutomationStrategy(strategy) {
        this.slayerAutomationCooldown = 0;
        this.slayerAutomationCursor = 0;
        this.updateSlayerAutomation(s => ({ ...s, strategy }));
    }
    setSlayerQuickHuntTarget(rank) {
        this.updateSlayerAutomation(s => ({ ...s, quickHuntTargetRank: rank }));
    }
    setSlayerGlobalTarget(rank) {
        this.updateSlayerAutomation(s => ({ ...s, globalTargetRank: rank }));
    }
    setSlayerSlotTarget(index, rank) {
        this.updateSlayerAutomation(s => {
            const slots = s.slotTargetRanks.slice();
            if (index >= 0 && index < slots.length)
                slots[index] = rank;
            return { ...s, slotTargetRanks: slots };
        });
    }
    setAllSlayerSlotTargets(rank) {
        this.updateSlayerAutomation(s => ({ ...s, slotTargetRanks: Array.from({ length: slayerMath.MAX_TASKS }, () => rank) }));
    }
    clearSlayerSlotTargets() {
        this.updateSlayerAutomation(s => ({ ...s, slotTargetRanks: Array.from({ length: slayerMath.MAX_TASKS }, () => -1) }));
    }
    completeSlayerTaskByDiamonds(taskId) {
        return this.buyOutSlayerTask(taskId);
    }
    buyForgeUpgrade(upgradeId) {
        const f = this.state.forge;
        const smelt = f.smeltingUpgrades.find(u => u.id === upgradeId);
        const merge = f.mergeUpgrades.find(u => u.id === upgradeId);
        const upgrade = smelt ?? merge;
        if (!upgrade || upgrade.rank >= upgrade.maxRank)
            return false;
        const cost = balance.upgradeCost(upgrade.baseCost, upgrade.rank, upgrade.costMultiplier);
        if (this.state.player.gold < cost)
            return false;
        this.state.player.gold -= cost;
        upgrade.rank += 1;
        return true;
    }
    setAgentBootComplete(name) {
        this.state.meta.playerName = name.trim() ? name.trim() : "Agent";
        this.state.meta.hasCompletedBootSequence = true;
    }
    // ---- Slayer automation policy (Kotlin SlayerAutomationPolicy + controller) ----
    slayerUnlockedRank() { return slayerMath.maxTierRankForLevel(this.state.slayer.lvl); }
    slayerTargetForSlot(settings, slotIndex, unlocked) {
        let raw;
        if (settings.strategy === "QUICK_HUNT")
            raw = settings.quickHuntTargetRank;
        else if (settings.strategy === "MAINTAIN_BOARD")
            raw = settings.globalTargetRank;
        else if (settings.strategy === "MAXIMUM_RANK")
            raw = unlocked;
        else {
            const override = settings.slotTargetRanks[slotIndex] ?? -1;
            raw = override >= 0 ? override : settings.globalTargetRank;
        }
        if (raw < 0)
            return -1;
        return Math.max(0, Math.min(unlocked, raw));
    }
    slayerHasTarget(settings, unlocked) {
        if (settings.strategy === "MAXIMUM_RANK")
            return true;
        if (settings.strategy === "QUICK_HUNT")
            return settings.quickHuntTargetRank >= 0;
        return settings.globalTargetRank >= 0 || (settings.strategy === "CUSTOM" && settings.slotTargetRanks.some(r => r >= 0));
    }
    slotPlans() {
        const settings = this.state.slayer.automation;
        const unlocked = this.slayerUnlockedRank();
        return this.state.slayer.tasks.map((task, index) => {
            const tierRank = Math.max(0, (0, TierConfig_1.rankOf)(task.tier));
            const targetRank = this.slayerTargetForSlot(settings, index, unlocked);
            return {
                index, taskId: task.id, tierRank, targetRank, isCompleted: task.isCompleted,
                needsReroll: !task.isCompleted && targetRank >= 0 && tierRank < targetRank,
                targetMet: targetRank >= 0 && tierRank >= targetRank,
            };
        });
    }
    rerollCostNow() {
        return slayerMath.nextRerollCost(this.state.slayer.lvl, this.state.slayer.rerollCharges, this.state.slayer.rerollStreak);
    }
    canAffordReroll(settings) {
        const cost = this.rerollCostNow();
        if (cost <= 0)
            return this.state.slayer.rerollCharges > 0;
        if (!settings.allowGoldSpending)
            return false;
        if (settings.goldBudgetPerAction > 0 && cost > settings.goldBudgetPerAction)
            return false;
        return this.state.player.gold >= cost && this.state.player.gold - cost >= settings.goldReserve;
    }
    completionCost(task) {
        return slayerMath.diamondCompletionCost(Math.max(0, (0, TierConfig_1.rankOf)(task.tier)), task.requiredKills);
    }
    canCompleteWithDiamonds(settings, task) {
        if (!settings.autoCompleteWithDiamonds || task.isCompleted)
            return false;
        const cost = this.completionCost(task);
        if (settings.diamondBudgetPerContract > 0 && cost > settings.diamondBudgetPerContract)
            return false;
        if (settings.diamondSessionBudget > 0 && settings.diamondsSpentThisSession + cost > settings.diamondSessionBudget)
            return false;
        if (this.state.player.diamonds < cost)
            return false;
        return this.state.player.diamonds - cost >= settings.diamondReserve;
    }
    nextSlayerAutomationAction(cursor = 0) {
        const settings = this.state.slayer.automation;
        if (!settings.enabled)
            return null;
        const unlocked = this.slayerUnlockedRank();
        if (!this.slayerHasTarget(settings, unlocked))
            return null;
        const tasks = this.state.slayer.tasks;
        const count = tasks.length;
        if (count === 0)
            return null;
        if (settings.strategy === "QUICK_HUNT") {
            const target = this.slayerTargetForSlot(settings, 0, unlocked);
            if (target >= 0 && tasks.some(t => Math.max(0, (0, TierConfig_1.rankOf)(t.tier)) >= target))
                return { kind: "quick", slotIndex: 0 };
        }
        const start = ((cursor % count) + count) % count;
        if (settings.autoCompleteWithDiamonds) {
            for (let offset = 0; offset < count; offset++) {
                const index = (start + offset) % count;
                const task = tasks[index];
                if (this.canCompleteWithDiamonds(settings, task)) {
                    return { kind: "complete", slotIndex: index, taskId: task.id, cost: this.completionCost(task) };
                }
            }
        }
        if (settings.autoReroll && this.canAffordReroll(settings)) {
            for (let offset = 0; offset < count; offset++) {
                const index = (start + offset) % count;
                const task = tasks[index];
                if (task.isCompleted)
                    continue;
                const target = this.slayerTargetForSlot(settings, index, unlocked);
                if (target < 0)
                    continue;
                if (Math.max(0, (0, TierConfig_1.rankOf)(task.tier)) < target)
                    return { kind: "reroll", slotIndex: index, taskId: task.id };
            }
        }
        return null;
    }
    slayerAutomationStatus() {
        const settings = this.state.slayer.automation;
        const unlocked = this.slayerUnlockedRank();
        if (!this.slayerHasTarget(settings, unlocked))
            return "NO_TARGET";
        const tasks = this.state.slayer.tasks;
        if (settings.strategy === "QUICK_HUNT") {
            const target = this.slayerTargetForSlot(settings, 0, unlocked);
            const secured = tasks.some(t => !t.isCompleted && Math.max(0, (0, TierConfig_1.rankOf)(t.tier)) >= target);
            if (target >= 0 && secured)
                return "TARGET_SECURED";
        }
        if (!settings.enabled)
            return "OFF";
        if (!settings.autoReroll && !settings.autoCompleteWithDiamonds)
            return "NOTHING_ENABLED";
        if (this.nextSlayerAutomationAction(0) !== null)
            return "RUNNING";
        let rerollWaiting = false, completionWaiting = false;
        for (let index = 0; index < tasks.length; index++) {
            const task = tasks[index];
            if (task.isCompleted)
                continue;
            if (settings.autoCompleteWithDiamonds)
                completionWaiting = true;
            if (settings.autoReroll) {
                const target = this.slayerTargetForSlot(settings, index, unlocked);
                if (target >= 0 && Math.max(0, (0, TierConfig_1.rankOf)(task.tier)) < target)
                    rerollWaiting = true;
            }
        }
        if (rerollWaiting)
            return "BLOCKED_GOLD";
        if (completionWaiting)
            return "BLOCKED_DIAMONDS";
        return "RUNNING";
    }
    finishQuickHunt(settings) {
        if (!settings.enabled)
            return;
        const label = tierConfig.idAt(settings.quickHuntTargetRank) ?? "?";
        this.state.slayer.automation.enabled = false;
        this.addLog("milestone", `QUICK HUNT COMPLETE: a ${label} contract is on the board. Automation stopped.`);
    }
    tickSlayerAutomation(dt) {
        const settings = this.state.slayer.automation;
        if (!settings.enabled) {
            this.slayerAutomationCooldown = 0;
            return;
        }
        if (settings.strategy === "QUICK_HUNT") {
            const unlocked = this.slayerUnlockedRank();
            const target = this.slayerTargetForSlot(settings, 0, unlocked);
            const secured = target >= 0 && this.state.slayer.tasks.some(t => !t.isCompleted && Math.max(0, (0, TierConfig_1.rankOf)(t.tier)) >= target);
            if (secured) {
                this.finishQuickHunt(settings);
                return;
            }
        }
        this.slayerAutomationCooldown -= dt;
        if (this.slayerAutomationCooldown > 0)
            return;
        const action = this.nextSlayerAutomationAction(this.slayerAutomationCursor);
        if (!action)
            return;
        if (action.kind === "quick") {
            this.finishQuickHunt(settings);
            return;
        }
        const interval = Math.max(200, Math.min(5000, settings.intervalMs)) / 1000;
        let ok = false;
        let spent = 0;
        if (action.kind === "reroll")
            ok = this.rerollSlayerTask(action.taskId);
        else {
            ok = this.completeSlayerTaskByDiamonds(action.taskId);
            spent = action.cost;
        }
        if (!ok)
            return;
        this.slayerAutomationCooldown = interval;
        const slots = this.state.slayer.tasks.length;
        this.slayerAutomationCursor = slots > 0 ? (action.slotIndex + 1) % slots : 0;
        const a = this.state.slayer.automation;
        a.actionsThisSession += 1;
        a.diamondsSpentThisSession += spent;
    }
    // ---- Kotlin GameEngineDev / DevTools facade ----
    setGameSpeed(multiplier) { this.state = devTools.setSpeed(this.state, multiplier); }
    devAddCurrency(kind, amount) { this.state = devTools.addCurrency(this.state, kind, amount); }
    devMaxCurrency(kind) { this.devAddCurrency(kind, 10_000_000_000_000); }
    devUnlockAll() { this.state = devTools.unlockAll(this.state); }
    devHardReset() { this.resetGame(); }
    devJumpToFloor(floor) { this.state = devTools.jumpToFloor(this.state, floor); }
    devResetCooldowns() { this.state = devTools.resetCooldowns(this.state); }
    devFullHeal() { this.state = devTools.fullHeal(this.state); }
    devGrantMaxTierGear() { this.state = devTools.grantMaxTierGear(this.state); }
    devGrantMaxArmyAndBeasts() { this.state = devTools.grantMaxArmyAndBeasts(this.state); }
    devClearUnequippedInventory() { this.state = devTools.clearUnequippedInventory(this.state); }
    devFastForward(seconds) {
        const capped = Math.max(1, Math.min(300, Math.trunc(seconds) || 1));
        const steps = Math.min(capped * 4, 1200);
        const wasRunning = this.running;
        this.running = true;
        for (let i = 0; i < steps; i++)
            this.tick(250);
        this.running = wasRunning;
        this.evaluateAchievements();
    }
    devInstantKill() { this.state.monster.hp = 0; }
    devToggleGodMode() { this.state.dev.invulnerable = !this.state.dev.invulnerable; }
    devToggleOneShot() { this.state.dev.oneShot = !this.state.dev.oneShot; }
    devToggleInfiniteMana() { this.state.dev.infiniteMana = !this.state.dev.infiniteMana; }
    devRespawnNow() {
        this.respawnLeft = 0;
        this.state.player.recoverLeft = 0;
    }
    devSpawnFreshMonster() {
        const d = (0, DerivedStats_1.derivedStats)(this.state);
        this.state.monster = (0, Balance_1.generateMonsterForStage)(this.state.player.stageIndex, (0, CombatMath_1.playerPower)(d, (0, CombatMath_1.totalDps)(this.state, d)));
    }
    devMaxAllCurrencies() { this.state = devTools.maxAllCurrencies(this.state); }
    devGrantResourceStockpile() { this.state = devTools.grantResourceStockpile(this.state); }
    devGrantPotionStockpile() { this.state = devTools.grantPotionStockpile(this.state); }
    devGrantStarterGearSet() { this.state = devTools.grantGearSet(this.state, 5); }
    devGrantRandomEpicGear() { this.state = devTools.grantRandomEpicGear(this.state); }
    devSellAllJunk() { this.state = devTools.sellAllJunk(this.state); }
    devLevelHero(levels) { this.state = devTools.levelHero(this.state, levels); }
    devMaxAllClassLevels() { this.state = devTools.maxAllClassLevels(this.state); }
    devMaxSmite() { this.state = devTools.maxSmite(this.state); }
    devMaxTrainingNodes() { this.state = devTools.maxTrainingNodes(this.state); }
    devResetTrainingNodes() { this.state = devTools.resetTrainingNodes(this.state); }
    devResetTalents() { this.state = devTools.resetTalents(this.state); }
    devFillAllPlots() { this.state = devTools.fillAllPlots(this.state); }
    devFillAllVeins() { this.state = devTools.fillAllVeins(this.state); }
    devAutoQueueAll() { this.state = devTools.autoQueueAll(this.state); }
    devGrantMinions(perType) { this.state = devTools.grantMinions(this.state, perType); }
    devLevelMinionsToMax() { this.state = devTools.levelMinionsToMax(this.state); }
    devClearArmy() { this.state = devTools.clearArmy(this.state); }
    devClearBeasts() { this.state = devTools.clearBeasts(this.state); }
    devGrantFiveStarBeasts(count = 1) { this.state = devTools.grantFiveStarBeasts(this.state, count); }
    devCompleteSlayerTask() { this.state = devTools.completeSlayerTask(this.state); }
    devSpawnCustomBeast(name, rank = 1, stars = 1, lvl = 1, trait = "Alpha Hunter", element = "Arcane", count = 1) {
        this.state = devTools.spawnCustomBeast(this.state, name, rank, stars, lvl, trait, element, count);
    }
    devMaxAllBeasts() { this.state = devTools.maxAllBeasts(this.state); }
    devSpawnCustomMinion(type, count = 10, lvl = 1) {
        this.state = devTools.spawnCustomMinion(this.state, type, count, lvl);
    }
    devGenerateCustomEquipment(slot, tier = 1, stars = 1, count = 1) {
        this.state = devTools.generateCustomEquipment(this.state, slot, tier, stars, count);
    }
    devRunScenario(scenario) { this.state = devTools.runScenario(this.state, scenario); }
    devCompleteAllAchievements() { this.state = devTools.completeAllAchievements(this.state); }
    devClaimAllAchievements() { this.state = devTools.claimAllAchievements(this.state); }
    devSetSlayerLevel(level) { this.state = devTools.setSlayerLevel(this.state, level); }
    /** Kotlin SandboxSeed.kt tail: fill the slayer board and point currentTask at slot 1. */
    devEnsureSlayerTasks() {
        const tasks = this.ensureSlayerTasks(this.state.slayer.tasks);
        this.state.slayer.tasks = tasks;
        this.state.slayer.currentTask = tasks[0] ?? this.state.slayer.currentTask;
    }
    devCompleteAllSlayerTasks() {
        for (let i = 0; i < slayerMath.MAX_TASKS; i++) {
            const task = this.state.slayer.tasks.find(t => !t.isCompleted);
            if (!task)
                break;
            const tierRank = Math.max(0, (0, TierConfig_1.rankOf)(task.tier));
            const cost = slayerMath.diamondCompletionCost(tierRank, task.requiredKills);
            this.state.player.diamonds = (0, SaturatingMath_1.saturatingAdd)(this.state.player.diamonds, cost);
            this.completeSlayerTaskByDiamonds(task.id);
        }
    }
    devCompleteAllQuests() { this.state = devTools.completeAllQuests(this.state); }
    devResetQuestBoard(period) {
        const counters = this.questCounters();
        this.state = devTools.resetQuestBoard(this.state, period, counters, (c, metric) => this.baselineValueFor(c, metric));
    }
    devSetCurrency(kind, amount) {
        this.state = devTools.setCurrency(this.state, kind, amount);
    }
    devSetHeroLevel(level) {
        this.state = devTools.setHeroLevel(this.state, level);
    }
    devRunCommand(line) {
        const result = devTools.runCommand(this.state, line);
        this.state = result.state;
        this.state.dev.lastCommand = line;
        this.state.dev.lastCommandResult = result.output;
        this.evaluateAchievements();
        this.evaluateQuestPeriods();
    }
    addLog(type, text) {
        this.state.logs.push({
            id: this.state.meta.nextId++,
            text,
            type,
            timestampMs: Date.now(),
        });
        if (this.state.logs.length > 40) {
            this.state.logs = this.state.logs.slice(-40);
        }
    }
}
exports.Engine = Engine;
