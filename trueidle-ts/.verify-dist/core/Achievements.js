"use strict";
// core/Achievements.ts — TS port of Kotlin engine/AchievementSystem.kt progress mapping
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
exports.progressFor = progressFor;
exports.evaluateAchievements = evaluateAchievements;
const StageHierarchy_1 = require("./StageHierarchy");
const caps = __importStar(require("./TrainingCaps"));
const clampInt = (v) => Math.max(0, Math.min(2147483647, Math.trunc(v)));
/** Returns the live counter that feeds achievement `id` (Kotlin AchievementSystem.progressFor). */
function progressFor(s, id) {
    switch (id) {
        case "ach_first_blood":
        case "ach_kills_100":
        case "ach_kills_500":
        case "ach_kills_1000":
        case "ach_kills_10000":
        case "ach_kills_50000":
        case "ach_kills_100000":
            return clampInt(s.lifetime.totalKills);
        case "ach_floor_5":
        case "ach_floor_10":
        case "ach_floor_25":
        case "ach_floor_50":
        case "ach_floor_75":
        case "ach_floor_100":
            return (0, StageHierarchy_1.floorOf)(s.player.maxStageIndex);
        case "ach_tamer":
        case "ach_tamer_10":
        case "ach_tamer_25":
        case "ach_tamer_50":
            return clampInt(Math.max(0, s.lifetime.beastsTamed) + 1);
        case "ach_necro":
        case "ach_necro_100":
        case "ach_necro_250":
        case "ach_necro_500":
            return s.necro.army.reduce((a, m) => a + m.count, 0);
        case "ach_miner":
        case "ach_miner_500":
        case "ach_miner_5000":
        case "ach_miner_25000":
            return clampInt(s.lifetime.oresMined);
        case "ach_herbs_50":
        case "ach_herbs_500":
        case "ach_herbs_5000":
            return clampInt(s.lifetime.herbsHarvested);
        case "ach_forge_5":
        case "ach_forge_50":
        case "ach_forge_200":
        case "ach_forge_1000":
            return clampInt(s.lifetime.forged);
        case "ach_brew_25":
        case "ach_brew_250":
            return clampInt(s.lifetime.brewed);
        case "ach_slayer_lvl_10":
        case "ach_slayer_lvl_50":
        case "ach_slayer_lvl_100":
            return s.slayer.lvl;
        case "ach_missions_10":
        case "ach_missions_100":
        case "ach_missions_1000":
            return clampInt(s.lifetime.slayerMissions);
        case "ach_rerolls_25":
        case "ach_rerolls_250":
            return clampInt(s.lifetime.rerolls);
        case "ach_diamonds_spent_100":
        case "ach_diamonds_spent_5000":
            return clampInt(s.lifetime.diamondsSpent);
        case "ach_promo_2":
        case "ach_promo_5":
        case "ach_promo_10":
        case "ach_promo_15":
        case "ach_promo_20":
            return s.promotion.tier;
        case "ach_gold_10m":
        case "ach_gold_100m":
        case "ach_gold_1b":
            return clampInt(s.player.gold / 1_000_000);
        case "ach_gold_1t":
            return clampInt(s.player.gold / 1_000_000_000);
        case "ach_diamonds_100k":
        case "ach_diamonds_1m":
            return clampInt(s.player.diamonds / 1_000);
        case "ach_training_1000":
        case "ach_training_100000":
            return s.training.nodes.reduce((a, n) => a + caps.totalLevel(n.id, n.rank, n.level), 0);
        case "ach_play_1h":
        case "ach_play_10h":
        case "ach_play_100h":
            return clampInt(s.lifetime.playTimeSeconds);
        default:
            return 0;
    }
}
/** Kotlin AchievementSystem.evaluate: recomputes progress for locked entries. */
function evaluateAchievements(s) {
    for (const a of s.achievements) {
        if (a.isUnlocked)
            continue;
        const progress = Math.min(progressFor(s, a.id), a.target);
        a.progress = progress;
        if (progress >= a.target)
            a.isUnlocked = true;
    }
}
