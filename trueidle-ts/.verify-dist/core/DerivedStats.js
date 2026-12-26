"use strict";
// core/DerivedStats.ts — TS port of Kotlin core/DerivedStats.kt (single source of truth)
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
exports.derivedStats = derivedStats;
const ContentCatalog_1 = require("./ContentCatalog");
const CombatMath_1 = require("./CombatMath");
const caps = __importStar(require("./TrainingCaps"));
const TalentMath_1 = require("./TalentMath");
function derivedStats(s) {
    const lvl = s.player.lvl;
    const bonusMult = 1.0 + s.promotion.bonusPercent / 100.0;
    let rawWeaponDmg = 0.0;
    let hasEquippedWeapon = false;
    let rawArmorDef = 0.0;
    let rawItemVit = 0.0;
    let ringAtk = 0.0;
    let amuletDef = 0.0;
    let hasWorldtreeDew = false;
    for (const item of s.inventory) {
        if (item.isEquipped) {
            const slot = item.slot;
            if ((0, ContentCatalog_1.isWeapon)(slot)) {
                hasEquippedWeapon = true;
                rawWeaponDmg += (0, ContentCatalog_1.baseAttack)(item);
            }
            else if ((0, ContentCatalog_1.isArmorOrNode)(slot)) {
                rawArmorDef += (0, ContentCatalog_1.baseDefense)(item);
                rawItemVit += (0, ContentCatalog_1.baseVit)(item);
            }
            if (slot === "Ring")
                ringAtk = item.atk;
            if (slot === "Amulet")
                amuletDef = item.def;
        }
        if (!hasWorldtreeDew) {
            const n = item.name.toLowerCase();
            if (n === "worldtree leaf" || n === "worldtree dew")
                hasWorldtreeDew = true;
        }
    }
    if (!hasEquippedWeapon)
        rawWeaponDmg = 2.0;
    let strBonusLevel = 0;
    let luckBonusLevel = 0;
    let vitBonusLevel = 0;
    let intBonusLevel = 0;
    let speedBonusLevel = 0;
    let critBonusLevel = 0;
    let shieldBonusLevel = 0;
    let regenBonusLevel = 0;
    let xpBonusLevel = 0;
    let allMaxed = true;
    for (const id of caps.ALL_NODE_IDS) {
        const node = s.training.nodes.find(n => n.id === id);
        if (!node) {
            allMaxed = false;
            continue;
        }
        const nodeMaxed = node.level >= node.maxLevel
            && (caps.levelsPerRank(node.id) === 0 || node.rank >= caps.MAX_RANK);
        if (!nodeMaxed)
            allMaxed = false;
        const level = caps.totalLevel(node.id, node.rank, node.level);
        switch (node.id) {
            case "str_bonus":
                strBonusLevel = level;
                break;
            case "luck_bonus":
                luckBonusLevel = level;
                break;
            case "vit_bonus":
                vitBonusLevel = level;
                break;
            case "int_bonus":
                intBonusLevel = level;
                break;
            case "speed_bonus":
                speedBonusLevel = level;
                break;
            case "crit_bonus":
                critBonusLevel = level;
                break;
            case "shield_bonus":
                shieldBonusLevel = level;
                break;
            case "regen_bonus":
                regenBonusLevel = level;
                break;
            case "xp_bonus":
                xpBonusLevel = level;
                break;
        }
    }
    const strFromBonus = strBonusLevel * strBonusLevel;
    const vitFromBonus = vitBonusLevel * vitBonusLevel;
    const intFromBonus = intBonusLevel * intBonusLevel;
    const luckFromBonus = Math.min(luckBonusLevel * luckBonusLevel, 100.0);
    const rawLuck = 5.0 + luckFromBonus;
    const str = (strBonusLevel === 0 ? 1.0 : 10.0 + strFromBonus) * bonusMult;
    const luck = rawLuck * bonusMult;
    const vit = (vitBonusLevel === 0 ? 1.0 : 10.0 + vitFromBonus + rawItemVit) * bonusMult;
    const intVal = (intBonusLevel === 0 ? 1.0 : 10.0 + intFromBonus) * bonusMult;
    const struggleDamage = s.talent.struggleDamageTaken;
    let struggleHpRank = 0, struggleDefRank = 0, struggleManaRank = 0, struggleAtkRank = 0, struggleShieldRank = 0;
    for (const t of s.talent.struggleTalents) {
        switch (t.id) {
            case "struggle_hp":
                struggleHpRank = t.rank;
                break;
            case "struggle_def":
                struggleDefRank = t.rank;
                break;
            case "struggle_mana":
                struggleManaRank = t.rank;
                break;
            case "struggle_atk":
                struggleAtkRank = t.rank;
                break;
            case "struggle_shield":
                struggleShieldRank = t.rank;
                break;
        }
    }
    const hpStep = Math.max(1, s.talent.struggleHpThreshold);
    const defStep = Math.max(1, s.talent.struggleArmorThreshold);
    const manaStep = Math.max(1, s.talent.struggleManaThreshold);
    const atkStep = Math.max(1, s.talent.struggleAtkThreshold);
    const shieldStep = Math.max(1, s.talent.struggleShieldThreshold);
    const survivalUnlocked = allMaxed;
    const strugglePower = (rank) => (0, TalentMath_1.strugglePowerMultiplier)(rank);
    const struggleHp = survivalUnlocked ? (struggleDamage / hpStep) * 5.0 * strugglePower(struggleHpRank) : 0.0;
    const struggleDef = survivalUnlocked ? (struggleDamage / defStep) * 1.0 * strugglePower(struggleDefRank) : 0.0;
    const struggleMana = survivalUnlocked ? (struggleDamage / manaStep) * 3.0 * strugglePower(struggleManaRank) : 0.0;
    const struggleAtk = survivalUnlocked ? (struggleDamage / atkStep) * 2.0 * strugglePower(struggleAtkRank) : 0.0;
    const struggleShield = survivalUnlocked ? (struggleDamage / shieldStep) * 2.0 * strugglePower(struggleShieldRank) : 0.0;
    let isBerserk = false;
    let berserkRank = 1;
    let isEnchant = false;
    let enchantRank = 1;
    for (const t of s.talent.activeTalents) {
        if (t.id === "berserk") {
            isBerserk = t.isActive;
            berserkRank = Math.max(1, t.rank);
        }
        if (t.id === "arcane_enchant") {
            isEnchant = t.isActive;
            enchantRank = Math.max(1, t.rank);
        }
    }
    const speedMultiplier = isBerserk ? 1.0 + 0.5 * (1.0 + 0.1 * (berserkRank - 1)) : 1.0;
    const dmgMultiplier = isBerserk ? 1.0 + 0.35 * (1.0 + 0.1 * (berserkRank - 1)) : 1.0;
    const extraCrit = isEnchant ? 0.25 * (1.0 + 0.1 * (enchantRank - 1)) : 0.0;
    const extraCritDmg = isEnchant ? 0.50 * (1.0 + 0.1 * (enchantRank - 1)) : 0.0;
    let forgeQualityRank = 0;
    let nanoReinforceRank = 0;
    for (const u of s.armory.upgrades) {
        if (u.id === "forge_quality")
            forgeQualityRank = u.rank;
        else if (u.id === "nano_reinforce")
            nanoReinforceRank = u.rank;
    }
    const gearMult = (1.0 + 0.12 * forgeQualityRank) * (1.0 + 0.10 * nanoReinforceRank);
    const weaponDmg = rawWeaponDmg * gearMult * bonusMult;
    const armorDef = (rawArmorDef + struggleDef) * gearMult * bonusMult;
    const ringBonus = ringAtk * bonusMult;
    const amuletBonus = amuletDef * bonusMult;
    const speedNode = Math.min(0.05 * speedBonusLevel, caps.SPEED_BONUS_CAP);
    const atkSpeed = (1.0 + speedNode) * speedMultiplier;
    const critChance = Math.max(0.0, Math.min(1.0, 0.124 + (rawLuck / 100.0) * 0.1 + extraCrit + 0.005 * critBonusLevel));
    const critDamage = 1.85 + extraCritDmg;
    let smiteRank = 0;
    let smiteFocusRank = 0;
    let aegisReserveRank = 0;
    for (const u of s.essence.upgrades) {
        if (u.id === "smite_overdrive")
            smiteRank = u.rank;
        else if (u.id === "smite_focus")
            smiteFocusRank = u.rank;
        else if (u.id === "aegis_reserve")
            aegisReserveRank = u.rank;
    }
    const smiteBonus = s.essence.smiteLevel * 3.0 * (1.0 + 0.30 * smiteRank) * (1.0 + 0.05 * smiteFocusRank);
    let tameRateRank = 0;
    for (const u of s.beasts.upgrades) {
        if (u.id === "beast_tame_rate") {
            tameRateRank = u.rank;
            break;
        }
    }
    const tameChance = 0.10 + rawLuck / 100.0 + 0.05 * tameRateRank;
    const worldtreeHpMult = hasWorldtreeDew ? 1.01 : 1.0;
    let buffHpRegenPct = 0.0, buffManaRegenPct = 0.0, buffShieldPct = 0.0;
    let buffDmgReduction = 0.0, buffLifesteal = 0.0, buffHealBoost = 0.0;
    for (const b of s.activeBuffs) {
        switch (b.type) {
            case "REGEN_HP":
                buffHpRegenPct += b.value;
                break;
            case "REGEN_MANA":
                buffManaRegenPct += b.value;
                break;
            case "SHIELD":
                buffShieldPct += b.value;
                break;
            case "DAMAGE_REDUCTION":
                buffDmgReduction += b.value;
                break;
            case "LIFESTEAL":
                buffLifesteal += b.value;
                break;
            case "HEAL_BOOST":
                buffHealBoost += b.value;
                break;
        }
    }
    buffDmgReduction = Math.max(0.0, Math.min(0.75, buffDmgReduction));
    const rawVit = 10.0 + vitFromBonus + rawItemVit;
    const rawInt = 10.0 + intFromBonus;
    const maxHp = ((40.0 + 5.0 * rawVit + 10.0 * lvl + 25.0 * vitBonusLevel) * bonusMult + struggleHp) * worldtreeHpMult;
    const baseShield = (20.0 + 5.0 * lvl) * bonusMult
        * (1.0 + 0.05 * shieldBonusLevel) * (1.0 + 0.08 * aegisReserveRank) + struggleShield;
    const maxShield = baseShield + maxHp * buffShieldPct;
    const maxMana = (30.0 + 2.0 * rawInt + 15.0 * intBonusLevel) * bonusMult + struggleMana;
    // Kotlin CombatMath.heroDps(str, weaponDmg, ringBonus, smiteBonus, struggleAtk, atkSpeed, dmgMultiplier, critChance, critDamage)
    const physicalDmg = (str * 1.2 + weaponDmg + ringBonus + smiteBonus + struggleAtk) * atkSpeed * dmgMultiplier
        * (0, CombatMath_1.critMultiplier)(critChance, critDamage);
    const computedGearScore = 1200 + lvl * 15 + Math.trunc(weaponDmg * 20)
        + Math.trunc(armorDef * 20) + Math.trunc((ringBonus + amuletBonus) * 15 + rawItemVit * 10);
    const baseHpRegen = maxHp * 0.015 * (1.0 + 0.04 * regenBonusLevel);
    const totalHpRegen = baseHpRegen + maxHp * buffHpRegenPct;
    const totalManaRegen = 5.0 + maxMana * buffManaRegenPct;
    return {
        str, intVal, vit, luck,
        atkSpeed, maxHp, maxShield, maxMana,
        weaponDmg, armorDef,
        lootChance: caps.dropChance(luckBonusLevel),
        tameChance,
        smiteBonus,
        ringBonus,
        dmgMultiplier,
        critChance,
        critDamage,
        xpGain: 1.0 + 0.02 * lvl + Math.min(caps.XP_BONUS_PER_LEVEL * xpBonusLevel, caps.XP_BONUS_CAP),
        physicalDamage: s.dev.oneShot ? physicalDmg * 1000.0 : physicalDmg,
        gearScore: computedGearScore,
        healthRegen: totalHpRegen,
        shieldRegen: maxShield * 0.05 * (1.0 + 0.04 * regenBonusLevel),
        manaRegen: totalManaRegen,
        damageReduction: buffDmgReduction,
        lifesteal: buffLifesteal,
        healBoost: buffHealBoost,
        struggleHpBonus: struggleHp,
        struggleDefBonus: struggleDef,
        struggleManaBonus: struggleMana,
        struggleAtkBonus: struggleAtk,
        struggleShieldBonus: struggleShield,
    };
}
