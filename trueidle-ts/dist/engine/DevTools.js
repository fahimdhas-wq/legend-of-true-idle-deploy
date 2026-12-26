// engine/DevTools.ts — TS port of Kotlin DevTools / DevToolsGear / DevToolsProgression / GameEngineDev.
import { saturatingAdd, saturatingAddNonNegativeInt } from "../core/SaturatingMath";
import { derivedStats } from "../core/DerivedStats";
import { playerPower, totalDps } from "../core/CombatMath";
import { BEAST_CAP, MINION_SOAK, MINION_TYPES, MAX_FLOOR, generateMonsterForStage, minionDps as baseMinionDps, minionTypeFor, } from "../core/Balance";
import * as tierConfig from "../core/TierConfig";
import * as content from "../core/ContentCatalog";
import * as forging from "../core/ForgingCatalog";
import * as itemCatalog from "../core/ItemCatalog";
import * as trainingCaps from "../core/TrainingCaps";
import * as stageHierarchy from "../core/StageHierarchy";
import * as questCatalog from "../core/QuestCatalog";
import * as slayerMath from "../core/SlayerMath";
import { HERBS } from "./Defaults";
import { DEV_MAX_CURRENCY, DEV_MAX_CLASS_LEVEL, DEV_MAX_SPEED, DEV_MIN_SPEED, MAX_LEVEL, MAX_STAGE } from "../core/StateSanitizer";
let devIdSeq = 0;
const devIdBase = "_" + Math.floor(Math.random() * 0x7fffffff).toString(36);
export function devId(prefix) {
    devIdSeq += 1;
    return `${prefix}_${devIdSeq}${devIdBase}`;
}
// ---------- speed / currency ----------
export function setSpeed(current, multiplier) {
    const speed = Math.max(DEV_MIN_SPEED, Math.min(DEV_MAX_SPEED, Math.trunc(multiplier) || 0));
    return { ...current, dev: { ...current.dev, gameSpeed: speed } };
}
export function addCurrency(current, kind, amount) {
    const delta = Math.max(0, Math.trunc(amount) || 0);
    if (delta === 0)
        return current;
    switch (kind.toUpperCase()) {
        case "GOLD":
            return { ...current, player: { ...current.player, gold: saturatingAdd(current.player.gold, delta) } };
        case "DIAMONDS":
            return { ...current, player: { ...current.player, diamonds: saturatingAdd(current.player.diamonds, delta) } };
        case "FAITH":
            return {
                ...current,
                essence: { ...current.essence, faith: saturatingAdd(current.essence.faith, delta), aegisActive: true },
            };
        case "BONES":
            return { ...current, necro: { ...current.necro, boneEssence: saturatingAdd(current.necro.boneEssence, delta) } };
        case "SLAYER":
            return {
                ...current,
                slayer: { ...current.slayer, slayerPoints: saturatingAddNonNegativeInt(current.slayer.slayerPoints, delta) },
            };
        case "TALENT":
            return {
                ...current,
                talent: { ...current.talent, talentPoints: saturatingAddNonNegativeInt(current.talent.talentPoints, delta) },
            };
        default:
            return current;
    }
}
export function setCurrency(current, kind, amount) {
    const value = Math.max(0, Math.trunc(amount) || 0);
    switch (kind.toUpperCase()) {
        case "GOLD":
            return { ...current, player: { ...current.player, gold: value } };
        case "DIAMONDS":
            return { ...current, player: { ...current.player, diamonds: value } };
        case "FAITH":
            return { ...current, essence: { ...current.essence, faith: value } };
        case "BONES":
            return { ...current, necro: { ...current.necro, boneEssence: value } };
        case "SLAYER":
            return { ...current, slayer: { ...current.slayer, slayerPoints: Math.min(value, Number.MAX_SAFE_INTEGER) } };
        case "TALENT":
            return { ...current, talent: { ...current.talent, talentPoints: Math.min(value, Number.MAX_SAFE_INTEGER) } };
        default:
            return current;
    }
}
// ---------- progression ----------
function maxed(list) {
    return list.map(u => ({ ...u, rank: u.maxRank }));
}
function maxedTrainingNode(node) {
    const rank = trainingCaps.levelsPerRank(node.id) > 0 ? trainingCaps.MAX_RANK : 0;
    const level = node.maxLevel;
    return {
        ...node,
        rank,
        level,
        costGold: trainingCaps.nextPrice(node.id, trainingCaps.totalLevel(node.id, rank, level)),
    };
}
export function unlockAll(current) {
    const classLevel = DEV_MAX_CLASS_LEVEL;
    return {
        ...current,
        player: { ...current.player, maxStageIndex: MAX_STAGE },
        harvest: {
            ...current.harvest,
            farmingLvl: Math.max(current.harvest.farmingLvl, classLevel),
            miningLvl: Math.max(current.harvest.miningLvl, classLevel),
            plots: current.harvest.plots.map(p => ({ ...p, reqLvl: 1, isReady: true })),
            veins: current.harvest.veins.map(v => ({ ...v, reqLvl: 1, isReady: true })),
            upgrades: maxed(current.harvest.upgrades),
        },
        armory: {
            ...current.armory,
            smithingLvl: Math.max(current.armory.smithingLvl, classLevel),
            herbloreLvl: Math.max(current.armory.herbloreLvl, classLevel),
            upgrades: maxed(current.armory.upgrades),
        },
        training: { ...current.training, nodes: current.training.nodes.map(maxedTrainingNode) },
        essence: {
            ...current.essence,
            smiteLevel: Math.max(current.essence.smiteLevel, classLevel),
            upgrades: maxed(current.essence.upgrades),
        },
        beasts: {
            ...current.beasts,
            lvl: Math.max(current.beasts.lvl, classLevel),
            upgrades: maxed(current.beasts.upgrades),
        },
        necro: {
            ...current.necro,
            lvl: Math.max(current.necro.lvl, classLevel),
            upgrades: maxed(current.necro.upgrades),
        },
        slayer: { ...current.slayer, lvl: Math.max(current.slayer.lvl, classLevel) },
        talent: {
            ...current.talent,
            activeTalents: current.talent.activeTalents.map(t => ({ ...t, rank: t.maxRank, cooldownRemaining: 0 })),
            struggleTalents: current.talent.struggleTalents.map(t => ({ ...t, rank: t.maxRank })),
        },
        achievements: current.achievements.map(a => ({ ...a, isUnlocked: true, isClaimed: false })),
        dev: { ...current.dev, unlockedAll: true },
    };
}
export function levelHero(current, levels) {
    const lvl = Math.max(1, Math.min(MAX_LEVEL, current.player.lvl + Math.trunc(levels)));
    return { ...current, player: { ...current.player, lvl } };
}
export function maxAllClassLevels(current) {
    const cap = MAX_LEVEL;
    return {
        ...current,
        harvest: {
            ...current.harvest,
            farmingLvl: cap,
            miningLvl: cap,
            plots: current.harvest.plots.map(p => ({ ...p, reqLvl: 1 })),
            veins: current.harvest.veins.map(v => ({ ...v, reqLvl: 1 })),
            upgrades: maxed(current.harvest.upgrades),
        },
        armory: { ...current.armory, smithingLvl: cap, herbloreLvl: cap },
        essence: { ...current.essence, smiteLevel: cap },
        beasts: { ...current.beasts, lvl: cap },
        necro: { ...current.necro, lvl: cap },
        slayer: { ...current.slayer, lvl: cap },
        training: {
            ...current.training,
            lvl: cap,
            nodes: current.training.nodes.map(n => ({ ...n, level: trainingCaps.maxLevel(n.id) })),
        },
    };
}
export function maxSmite(current) {
    return {
        ...current,
        essence: { ...current.essence, smiteLevel: MAX_LEVEL, faith: Math.max(current.essence.faith, 100_000) },
    };
}
export function maxTrainingNodes(current) {
    return { ...current, training: { ...current.training, nodes: current.training.nodes.map(maxedTrainingNode) } };
}
export function resetTrainingNodes(current) {
    return {
        ...current,
        training: {
            ...current.training,
            nodes: current.training.nodes.map(n => ({
                ...n, rank: 0, level: 0, costGold: trainingCaps.nextPrice(n.id, 0),
            })),
        },
    };
}
export function resetTalents(current) {
    const refund = [...current.talent.activeTalents, ...current.talent.struggleTalents]
        .reduce((sum, t) => sum + t.rank * t.costPoints, 0);
    return {
        ...current,
        talent: {
            ...current.talent,
            talentPoints: current.talent.talentPoints + refund,
            activeTalents: current.talent.activeTalents.map(t => ({
                ...t, rank: 0, isActive: false, cooldownRemaining: 0, durationRemaining: 0,
            })),
            struggleTalents: current.talent.struggleTalents.map(t => ({ ...t, rank: 0 })),
        },
    };
}
// ---------- harvest ----------
export function fillAllPlots(current) {
    return {
        ...current,
        harvest: { ...current.harvest, plots: current.harvest.plots.map(p => ({ ...p, isReady: true, growthProgress: 1 })) },
    };
}
export function fillAllVeins(current) {
    return {
        ...current,
        harvest: { ...current.harvest, veins: current.harvest.veins.map(v => ({ ...v, isReady: true, miningProgress: 1 })) },
    };
}
export function autoQueueAll(current) {
    return {
        ...current,
        harvest: {
            ...current.harvest,
            plots: current.harvest.plots.map(p => ({ ...p, autoQueue: true })),
            veins: current.harvest.veins.map(v => ({ ...v, autoQueue: true })),
        },
    };
}
// ---------- army ----------
export function grantMinions(current, perType) {
    if (perType <= 0)
        return current;
    const army = current.necro.army.map(m => ({ ...m }));
    for (const type of MINION_TYPES) {
        const index = army.findIndex(m => m.type.toLowerCase() === type.toLowerCase());
        if (index >= 0) {
            army[index] = { ...army[index], count: army[index].count + perType };
        }
        else {
            army.push({
                id: devId(`dev_minion_${type.toLowerCase().replace(/ /g, "_")}`),
                type,
                count: perType,
                lvl: 1,
                xp: 0,
                dps: baseMinionDps(type),
                soak: 5.0,
            });
        }
    }
    return { ...current, necro: { ...current.necro, army } };
}
export function levelMinionsToMax(current) {
    return {
        ...current,
        necro: { ...current.necro, army: current.necro.army.map(m => ({ ...m, lvl: MAX_LEVEL })) },
    };
}
export function clearArmy(current) {
    return { ...current, necro: { ...current.necro, army: [] } };
}
export function clearBeasts(current) {
    return { ...current, beasts: { ...current.beasts, beasts: [] } };
}
export function grantFiveStarBeasts(current, count = 1) {
    const copies = Math.max(1, Math.min(20, Math.trunc(count)));
    const starters = ["Apex Raptor", "Void Stalker", "Ironhide Behemoth", "Solar Revenant", "Abyss Maw"];
    const elements = ["Physical", "Fire", "Arcane", "Nature", "Shadow"];
    const extra = [];
    for (let copyIndex = 0; copyIndex < copies; copyIndex++) {
        starters.forEach((name, i) => {
            extra.push({
                id: devId(`dev_beast_star_${copyIndex}_${i}`),
                name: copies > 1 ? `${name} ★5 #${copyIndex + 1}` : `${name} ★5`,
                rank: 7,
                stars: 5,
                lvl: 100,
                xp: 0,
                dps: 150,
                hp: 1000,
                maxHp: 1000,
                trait: "Apex Predator",
                element: elements[i],
            });
        });
    }
    const combined = [...current.beasts.beasts, ...extra];
    return {
        ...current,
        beasts: { ...current.beasts, beasts: combined.slice(Math.max(0, combined.length - BEAST_CAP)) },
    };
}
// ---------- slayer ----------
export function completeSlayerTask(current) {
    const task = current.slayer.currentTask;
    if (task.isCompleted || task.requiredKills <= 1)
        return current;
    const almost = { ...task, currentKills: task.requiredKills - 1 };
    return {
        ...current,
        slayer: {
            ...current.slayer,
            currentTask: almost,
            tasks: current.slayer.tasks.map(t => (t.id === task.id ? almost : t)),
        },
    };
}
// ---------- custom spawns ----------
export function spawnCustomBeast(current, name, rank = 1, stars = 1, lvl = 1, trait = "Alpha Hunter", element = "Arcane", count = 1) {
    const r = Math.max(1, Math.min(7, Math.trunc(rank) || 1));
    const s = Math.max(1, Math.min(5, Math.trunc(stars) || 1));
    const l = Math.max(1, Math.min(100, Math.trunc(lvl) || 1));
    const copies = Math.max(1, Math.min(100, Math.trunc(count) || 1));
    const baseDps = 15.0 * (1.0 + 0.10 * (l - 1)) * Math.pow(1.5, r - 1) * (1.0 + 0.25 * (s - 1));
    const baseHp = 100.0 * (1.0 + 0.12 * (l - 1)) * Math.pow(1.4, r - 1) * (1.0 + 0.25 * (s - 1));
    const spawned = [];
    for (let index = 0; index < copies; index++) {
        spawned.push({
            id: devId(`dev_custom_beast_${index}`),
            name: copies > 1 ? `${name} #${index + 1}` : name,
            rank: r, stars: s, lvl: l, xp: 0,
            dps: baseDps, hp: baseHp, maxHp: baseHp, trait, element,
        });
    }
    const combined = [...current.beasts.beasts, ...spawned];
    return {
        ...current,
        beasts: { ...current.beasts, beasts: combined.slice(Math.max(0, combined.length - BEAST_CAP)) },
    };
}
export function maxAllBeasts(current) {
    return {
        ...current,
        beasts: {
            ...current.beasts,
            lvl: 100,
            beasts: current.beasts.beasts.map(b => {
                const dps = b.dps * 2.5;
                const hp = b.maxHp * 2.5;
                return { ...b, rank: 7, stars: 5, lvl: 100, xp: 0, dps, maxHp: hp, hp };
            }),
        },
    };
}
export function spawnCustomMinion(current, type, count = 10, lvl = 1) {
    const kind = minionTypeFor(type);
    const army = current.necro.army.map(m => ({ ...m }));
    const existing = army.findIndex(m => m.type === kind);
    const l = Math.max(1, Math.min(100, Math.trunc(lvl) || 1));
    const dps = baseMinionDps(kind) * (1.0 + 0.08 * (l - 1));
    const soak = MINION_SOAK * (1.0 + 0.10 * (l - 1));
    if (existing >= 0) {
        army[existing] = {
            ...army[existing],
            count: army[existing].count + count,
            lvl: Math.max(army[existing].lvl, l),
        };
    }
    else {
        army.push({
            id: devId(`dev_custom_minion_${count}_${l}`),
            type: kind, count, lvl: l, xp: 0, dps, soak,
        });
    }
    return { ...current, necro: { ...current.necro, army } };
}
export function generateCustomEquipment(current, slot, tier = 1, stars = 1, count = 1) {
    const clampedTier = Math.max(1, Math.min(tierConfig.size(), Math.trunc(tier) || 1));
    const clampedStars = Math.max(0, Math.min(3, Math.trunc(stars) || 0));
    const copies = Math.max(1, Math.min(100, Math.trunc(count) || 1));
    const isWep = content.isWeapon(slot);
    const starMult = 1.0 + 0.25 * clampedStars;
    const atk = isWep ? clampedTier * 12.0 * starMult : 0;
    const def = !isWep ? clampedTier * 8.0 * starMult : 0;
    const vit = !isWep ? clampedTier * 4.0 * starMult : 0;
    const starSuffix = clampedStars > 0 ? ` (★${clampedStars})` : "";
    const statDesc = isWep
        ? `+${Math.trunc(atk)} ATK${starSuffix}`
        : `+${Math.trunc(def)} DEF, +${Math.trunc(vit)} VIT${starSuffix}`;
    const forged = [];
    for (let index = 0; index < copies; index++) {
        forged.push({
            id: devId(`dev_gear_custom_${index}`),
            name: slot,
            category: "Equipment",
            count: 1,
            tier: clampedTier,
            slot,
            statDesc,
            sellValue: clampedTier * 35 * (clampedStars + 1),
            isEquipped: false,
            atk, def, vit,
            stars: clampedStars,
        });
    }
    return { ...current, inventory: [...current.inventory, ...forged] };
}
// ---------- gear ----------
export function grantGearSet(current, tier) {
    const inventory = current.inventory.map(i => ({ ...i }));
    for (const group of content.GROUPS) {
        const isWep = content.isWeapon(group);
        const atk = isWep ? tier * 12.0 : 0;
        const def = !isWep ? tier * 8.0 : 0;
        const vit = !isWep ? tier * 4.0 : 0;
        const statDesc = isWep
            ? `+${Math.trunc(atk * 1.75)} ATK (★3)`
            : `+${Math.trunc(def * 1.75)} DEF, +${Math.trunc(vit * 1.75)} VIT (★3)`;
        const item = {
            id: devId(`dev_t${tier}_${group.replace(/ /g, "_")}`),
            name: content.canonicalNameFor(group, tier),
            category: "Equipment",
            count: 1,
            tier,
            slot: group,
            statDesc,
            sellValue: tier * 1000,
            isEquipped: true,
            atk, def, vit, stars: 3,
        };
        for (let i = 0; i < inventory.length; i++) {
            if (inventory[i].slot.toLowerCase() === group.toLowerCase() && inventory[i].isEquipped) {
                inventory[i] = { ...inventory[i], isEquipped: false };
            }
        }
        inventory.push(item);
    }
    return { ...current, inventory };
}
export function grantMaxTierGear(current) {
    return grantGearSet(current, tierConfig.size());
}
export function grantMaxArmyAndBeasts(current) {
    const maxBeasts = [];
    for (let i = 1; i <= 100; i++) {
        maxBeasts.push({
            id: devId(`dev_beast_${i}`),
            name: `Apex Dread Beast #${i}`,
            rank: 7, stars: 5, lvl: 100, xp: 0,
            dps: 150, hp: 1000, maxHp: 1000,
            trait: "Apex Predator", element: "Physical",
        });
    }
    const maxArmy = [
        { id: devId("dev_m1"), type: "Skeleton", count: 100, lvl: 100, xp: 0, dps: 20, soak: 50 },
        { id: devId("dev_m2"), type: "Zombie", count: 100, lvl: 100, xp: 0, dps: 25, soak: 80 },
        { id: devId("dev_m3"), type: "Wraith", count: 100, lvl: 100, xp: 0, dps: 35, soak: 40 },
        { id: devId("dev_m4"), type: "Bone Golem", count: 100, lvl: 100, xp: 0, dps: 45, soak: 120 },
        { id: devId("dev_m5"), type: "Lich", count: 100, lvl: 100, xp: 0, dps: 60, soak: 70 },
    ];
    return {
        ...current,
        beasts: { ...current.beasts, beasts: maxBeasts, lvl: 100 },
        necro: {
            ...current.necro,
            army: maxArmy,
            lvl: 100,
            boneEssence: saturatingAdd(current.necro.boneEssence, 1_000_000),
        },
    };
}
export function clearUnequippedInventory(current) {
    return { ...current, inventory: current.inventory.filter(i => i.isEquipped) };
}
function stackResource(inventory, name, qty) {
    const index = inventory.findIndex(i => i.name.toLowerCase() === name.toLowerCase() && i.category === "Resource");
    if (index >= 0) {
        const copy = inventory.map(i => ({ ...i }));
        copy[index] = { ...copy[index], count: copy[index].count + qty };
        return copy;
    }
    return [...inventory, {
            id: `dev_res_${name.toLowerCase().replace(/ /g, "_")}`,
            name,
            category: "Resource",
            count: qty,
            tier: 1,
            slot: "",
            statDesc: "",
            sellValue: 10,
            isEquipped: false,
            atk: 0, def: 0, vit: 0, stars: 0,
        }];
}
export function grantResourceStockpile(current) {
    let inventory = current.inventory;
    for (const name of [...forging.ORES, ...HERBS]) {
        inventory = stackResource(inventory, name, 10_000);
    }
    return { ...current, inventory };
}
function stackPotion(inventory, name, qty) {
    const index = inventory.findIndex(i => i.name.toLowerCase() === name.toLowerCase() && i.category === "Potion");
    if (index >= 0) {
        const copy = inventory.map(i => ({ ...i }));
        copy[index] = { ...copy[index], count: copy[index].count + qty };
        return copy;
    }
    return [...inventory, {
            id: `dev_pot_${name.toLowerCase().replace(/ /g, "_")}`,
            name,
            category: "Potion",
            count: qty,
            tier: 1,
            slot: "",
            statDesc: itemCatalog.potion(name)?.effectDesc ?? "",
            sellValue: 0,
            isEquipped: false,
            atk: 0, def: 0, vit: 0, stars: 0,
        }];
}
export function grantPotionStockpile(current) {
    let inventory = current.inventory;
    for (const potion of itemCatalog.POTIONS) {
        inventory = stackPotion(inventory, potion.name, 99);
    }
    return { ...current, inventory };
}
export function grantRandomEpicGear(current) {
    const group = content.GROUPS[Math.floor(Math.random() * content.GROUPS.length)];
    const maxTier = tierConfig.size();
    const lowestTopTier = Math.max(1, maxTier - Math.floor(maxTier / 10));
    const tier = lowestTopTier + Math.floor(Math.random() * (maxTier - lowestTopTier + 1));
    const isWep = content.isWeapon(group);
    const atk = isWep ? tier * 12.0 : 0;
    const def = !isWep ? tier * 8.0 : 0;
    const vit = !isWep ? tier * 4.0 : 0;
    const stars = 2 + Math.floor(Math.random() * 2);
    const mult = 1.0 + 0.25 * stars;
    const statDesc = isWep
        ? `+${Math.trunc(atk * mult)} ATK (★${stars})`
        : `+${Math.trunc(def * mult)} DEF, +${Math.trunc(vit * mult)} VIT (★${stars})`;
    const item = {
        id: devId(`dev_epic_${tier}_${group.replace(/ /g, "_")}`),
        name: group,
        category: "Equipment",
        count: 1,
        tier,
        slot: group,
        statDesc,
        sellValue: tier * 1000,
        isEquipped: false,
        atk, def, vit, stars,
    };
    return { ...current, inventory: [...current.inventory, item] };
}
export function sellAllJunk(current) {
    const junk = current.inventory.filter(i => !i.isEquipped && i.category === "Equipment");
    if (junk.length === 0)
        return current;
    const goldGain = junk.reduce((sum, i) => sum + Math.trunc(i.sellValue * i.count), 0);
    const junkSet = new Set(junk);
    return {
        ...current,
        player: { ...current.player, gold: saturatingAdd(current.player.gold, goldGain) },
        inventory: current.inventory.filter(i => !junkSet.has(i)),
    };
}
// ---------- core panel helpers ----------
export function jumpToFloor(current, targetFloor) {
    return jumpToStage(current, stageHierarchy.floorStart(targetFloor));
}
export function jumpToStage(current, targetStage) {
    const stage = Math.max(1, Math.min(MAX_STAGE, Math.trunc(targetStage)));
    const maxStage = Math.max(current.player.maxStageIndex, stage);
    const d = derivedStats(current);
    const monster = generateMonsterForStage(stage, playerPower(d, totalDps(current, d)));
    return {
        ...current,
        player: { ...current.player, stageIndex: stage, maxStageIndex: maxStage, killsInStage: 0 },
        monster,
    };
}
export function resetCooldowns(current) {
    return {
        ...current,
        talent: {
            ...current.talent,
            activeTalents: current.talent.activeTalents.map(t => ({ ...t, cooldownRemaining: 0 })),
        },
    };
}
export function fullHeal(current) {
    const d = derivedStats(current);
    return {
        ...current,
        player: { ...current.player, hp: d.maxHp, shield: d.maxShield, mana: d.maxMana, recoverLeft: 0 },
    };
}
export function maxAllCurrencies(current) {
    let s = current;
    for (const kind of ["GOLD", "DIAMONDS", "FAITH", "BONES", "SLAYER", "TALENT"]) {
        s = addCurrency(s, kind, DEV_MAX_CURRENCY);
    }
    return s;
}
export function completeAllAchievements(current) {
    return {
        ...current,
        achievements: current.achievements.map(a => ({ ...a, isUnlocked: true, isClaimed: false })),
    };
}
export function claimAllAchievements(current) {
    const unclaimed = current.achievements.filter(a => a.isUnlocked && !a.isClaimed);
    const gold = unclaimed.reduce((s, a) => s + a.rewardGold, 0);
    const dia = unclaimed.reduce((s, a) => s + a.rewardDiamonds, 0);
    return {
        ...current,
        player: {
            ...current.player,
            gold: saturatingAdd(current.player.gold, gold),
            diamonds: saturatingAdd(current.player.diamonds, dia),
        },
        achievements: current.achievements.map(a => ({ ...a, isUnlocked: true, isClaimed: true })),
    };
}
// ---------- scenarios ----------
export function runScenario(current, scenario) {
    switch (scenario) {
        case "NEAR_DEATH":
            return { ...current, player: { ...current.player, hp: 1, shield: 0, mana: 0, recoverLeft: 0 } };
        case "ZERO_CURRENCIES":
            return {
                ...current,
                player: { ...current.player, gold: 0, diamonds: 0 },
                essence: { ...current.essence, faith: 0 },
                necro: { ...current.necro, boneEssence: 0 },
                slayer: { ...current.slayer, slayerPoints: 0 },
                talent: { ...current.talent, talentPoints: 0 },
            };
        case "FLOOD_INVENTORY": {
            let state = current;
            for (let index = 0; index < 52; index++) {
                state = generateCustomEquipment(state, content.GROUPS[index % content.GROUPS.length], tierConfig.size(), index % 4);
            }
            state = grantResourceStockpile(state);
            return grantPotionStockpile(state);
        }
        case "EMPTY_ROSTERS":
            return clearBeasts(clearArmy(current));
        case "ENDGAME_PEAK": {
            let state = clearUnequippedInventory(current);
            state = grantMaxTierGear(state);
            state = grantMaxArmyAndBeasts(state);
            state = maxAllBeasts(state);
            state = maxAllClassLevels(state);
            state = maxTrainingNodes(state);
            state = maxAllCurrencies(state);
            state = levelHero(state, MAX_LEVEL);
            return { ...state, dev: { ...state.dev, unlockedAll: true } };
        }
        case "MAX_FLOOR":
            return jumpToFloor(current, MAX_FLOOR);
        default:
            return current;
    }
}
// ---------- quests ----------
export function completeAllQuests(current) {
    const fill = (list) => list.map(entry => {
        const def = questCatalog.byId(entry.id);
        return { ...entry, progress: def?.target ?? entry.progress, isClaimed: false, isMet: true };
    });
    return {
        ...current,
        quests: {
            ...current.quests,
            daily: { ...current.quests.daily, quests: fill(current.quests.daily.quests) },
            weekly: { ...current.quests.weekly, quests: fill(current.quests.weekly.quests) },
            monthly: { ...current.quests.monthly, quests: fill(current.quests.monthly.quests) },
            repeated: fill(current.quests.repeated),
        },
    };
}
export function resetQuestBoard(current, period, counters, baselineValue) {
    const parsed = period.toUpperCase();
    if (!["DAILY", "WEEKLY", "MONTHLY", "REPEATED"].includes(parsed))
        return current;
    const empty = {
        periodKey: `DEV-${Date.now()}`,
        baseline: { ...counters },
        quests: questCatalog.forPeriod(parsed).map(def => ({
            id: def.id,
            title: def.title,
            progress: 0,
            baselineValue: 0,
            isClaimed: false,
            isMet: false,
            goldReward: def.rewardGold,
            diamondReward: def.rewardDiamonds,
            faithReward: 0,
            talentPointReward: 0,
            metric: def.metric,
            target: def.target,
        })),
    };
    if (parsed === "REPEATED") {
        return {
            ...current,
            quests: {
                ...current.quests,
                repeated: questCatalog.REPEATED.map(def => ({
                    id: def.id,
                    title: def.title,
                    progress: 0,
                    baselineValue: baselineValue(counters, def.metric),
                    isClaimed: false,
                    isMet: false,
                    goldReward: def.rewardGold,
                    diamondReward: def.rewardDiamonds,
                    faithReward: 0,
                    talentPointReward: 0,
                    metric: def.metric,
                    target: def.target,
                })),
            },
        };
    }
    if (parsed === "DAILY")
        return { ...current, quests: { ...current.quests, daily: empty } };
    if (parsed === "WEEKLY")
        return { ...current, quests: { ...current.quests, weekly: empty } };
    return { ...current, quests: { ...current.quests, monthly: empty } };
}
// ---------- console command language ----------
export function parseAmount(raw) {
    const cleaned = raw.trim().toLowerCase().replace(/,/g, "").replace(/_/g, "");
    let multiplier = 1;
    if (cleaned.endsWith("t"))
        multiplier = 1_000_000_000_000;
    else if (cleaned.endsWith("b"))
        multiplier = 1_000_000_000;
    else if (cleaned.endsWith("m"))
        multiplier = 1_000_000;
    else if (cleaned.endsWith("k"))
        multiplier = 1_000;
    const numeric = cleaned.replace(/[a-z]+$/g, "");
    const value = Number(numeric);
    if (!isFinite(value))
        return 0;
    return Math.max(0, Math.trunc(value * multiplier));
}
function onOff(raw, fallback) {
    if (raw === undefined)
        return fallback;
    switch (raw.toLowerCase()) {
        case "on":
        case "true":
        case "1":
        case "yes": return true;
        case "off":
        case "false":
        case "0":
        case "no": return false;
        default: return fallback;
    }
}
export const HELP_TEXT = [
    "gold <amt> · diamonds <amt> · faith <amt> · bones <amt> · slayer <amt> · talent <amt>",
    "add <gold|diamonds|faith|bones|slayer|talent> <amt>",
    "speed <1-100> · floor <n> · hero <n> · slayer.level <n> · slayer.max",
    "slayer.target <rank|off> · slayer.complete · slayer.reroll",
    "quests.fill · achievements.unlock · achievements.claim",
    "heal · kill · respawn · gear.max · beasts.max · army.max",
    "sound <on|off> · motion <on|off> · battery <on|off> · profile <eco|balanced|performance>",
    "scenario <near_death|flood_inventory|endgame_peak|empty_rosters>",
    "reset · unlockall · notation",
].join("\n");
export function runCommand(current, rawLine) {
    const line = rawLine.trim();
    if (line.length === 0)
        return { state: current, output: "No command." };
    const parts = line.split(/\s+/);
    const command = parts[0].toLowerCase().replace(/-/g, "_");
    const args = parts.slice(1);
    const num = (index, fallback = 0) => {
        const raw = args[index];
        return raw === undefined ? fallback : parseAmount(raw);
    };
    let state = current;
    let output = "";
    switch (command) {
        case "help":
        case "?":
            output = HELP_TEXT;
            break;
        case "gold":
            state = setCurrency(state, "GOLD", num(0));
            output = `GOLD = ${state.player.gold}`;
            break;
        case "diamonds":
            state = setCurrency(state, "DIAMONDS", num(0));
            output = `DIAMONDS = ${state.player.diamonds}`;
            break;
        case "faith":
            state = setCurrency(state, "FAITH", num(0));
            output = `FAITH = ${state.essence.faith}`;
            break;
        case "bones":
            state = setCurrency(state, "BONES", num(0));
            output = `BONES = ${state.necro.boneEssence}`;
            break;
        case "slayer":
            state = setCurrency(state, "SLAYER", num(0));
            output = `SLAYER PTS = ${state.slayer.slayerPoints}`;
            break;
        case "talent":
            state = setCurrency(state, "TALENT", num(0));
            output = `TALENT PTS = ${state.talent.talentPoints}`;
            break;
        case "add": {
            const kind = args[0]?.toUpperCase();
            if (kind === undefined)
                return { state: current, output: "Usage: add <kind> <amount>" };
            state = addCurrency(state, kind, num(1));
            output = `ADDED ${num(1)} ${kind}`;
            break;
        }
        case "speed":
            state = setSpeed(state, Math.trunc(num(0)));
            output = `SPEED = ${state.dev.gameSpeed}X`;
            break;
        case "floor":
            state = jumpToFloor(state, Math.trunc(num(0)));
            output = `FLOOR = ${stageHierarchy.floorOf(state.player.stageIndex)}`;
            break;
        case "stage":
            state = jumpToStage(state, Math.trunc(num(0)));
            output = `STAGE = ${state.player.stageIndex}`;
            break;
        case "sector": {
            const sector = Math.max(1, Math.min(stageHierarchy.SECTORS_PER_FLOOR, Math.trunc(num(0))));
            const floor = stageHierarchy.floorOf(state.player.stageIndex);
            state = jumpToStage(state, stageHierarchy.indexOf(floor, sector, 1, 1));
            output = `SECTOR = ${sector} / ${stageHierarchy.sectorName(floor, sector)}`;
            break;
        }
        case "zone": {
            const zone = Math.max(1, Math.min(stageHierarchy.ZONES_PER_SECTOR, Math.trunc(num(0))));
            const floor = stageHierarchy.floorOf(state.player.stageIndex);
            const sector = stageHierarchy.sectorOf(state.player.stageIndex);
            state = jumpToStage(state, stageHierarchy.indexOf(floor, sector, zone, 1));
            output = `ZONE = ${zone}`;
            break;
        }
        case "hero": {
            const level = Math.max(1, Math.min(MAX_LEVEL, Math.trunc(num(0))));
            state = { ...state, player: { ...state.player, lvl: level, xp: 0 } };
            output = `HERO LEVEL = ${state.player.lvl}`;
            break;
        }
        case "slayer.level": {
            const level = Math.max(1, Math.min(MAX_LEVEL, Math.trunc(num(0))));
            state = { ...state, slayer: { ...state.slayer, lvl: level, xp: 0 } };
            output = `SLAYER LEVEL = ${state.slayer.lvl}`;
            break;
        }
        case "slayer.max":
            state = { ...state, slayer: { ...state.slayer, lvl: MAX_LEVEL, xp: 0 } };
            output = "SLAYER MAXED";
            break;
        case "slayer.target": {
            const raw = (args[0] ?? "off").toLowerCase();
            let rank;
            if (raw === "off" || raw === "-1")
                rank = -1;
            else {
                const byId = tierConfig.rankOf(raw);
                const asNum = Number(raw);
                rank = byId >= 0 ? byId : (Number.isFinite(asNum) ? Math.trunc(asNum) : -1);
            }
            const automation = {
                ...state.slayer.automation,
                enabled: rank >= 0,
                strategy: "MAINTAIN_BOARD",
                quickHuntTargetRank: rank,
                globalTargetRank: rank,
                slotTargetRanks: Array.from({ length: slayerMath.MAX_TASKS }, () => -1),
            };
            state = { ...state, slayer: { ...state.slayer, automation } };
            output = `AUTOMATION TARGET = ${rank < 0 ? "OFF" : tierConfig.idAt(rank) ?? "?"}`;
            break;
        }
        case "slayer.complete": {
            const task = state.slayer.tasks.find(t => !t.isCompleted);
            if (task === undefined)
                output = "No open contract.";
            else {
                state = completeSlayerTask(state);
                output = "CONTRACT AT 1 KILL";
            }
            break;
        }
        case "slayer.reroll":
            output = "Use the Slayer board reroll; console reroll needs a slot id.";
            break;
        case "quests.fill":
            state = completeAllQuests(state);
            output = "ALL QUESTS READY";
            break;
        case "achievements.unlock":
            state = completeAllAchievements(state);
            output = "ALL ACHIEVEMENTS UNLOCKED";
            break;
        case "achievements.claim":
            state = claimAllAchievements(state);
            output = "ALL ACHIEVEMENTS CLAIMED";
            break;
        case "heal":
            state = fullHeal(state);
            output = "VITALS RESTORED";
            break;
        case "kill":
            state = { ...state, monster: { ...state.monster, hp: 0 } };
            output = "MONSTER ZEROED";
            break;
        case "respawn":
            state = { ...state, player: { ...state.player, recoverLeft: 0 } };
            output = "RECOVERY CLEARED";
            break;
        case "gear.max":
            state = grantMaxTierGear(state);
            output = "MAX SET EQUIPPED";
            break;
        case "beasts.max":
            state = maxAllBeasts(state);
            output = "BEASTS MAXED";
            break;
        case "army.max":
            state = grantMaxArmyAndBeasts(state);
            output = "ARMY MAXED";
            break;
        case "sound": {
            const on = onOff(args[0], true);
            state = { ...state, automation: { ...state.automation, soundEnabled: on } };
            output = `SOUND = ${on ? "ON" : "OFF"}`;
            break;
        }
        case "motion": {
            const on = onOff(args[0], true);
            state = { ...state, automation: { ...state.automation, reducedMotion: !on } };
            output = `MOTION = ${on ? "FULL" : "REDUCED"}`;
            break;
        }
        case "battery": {
            const on = onOff(args[0], true);
            state = { ...state, automation: { ...state.automation, batterySaverEnabled: on } };
            output = `BATTERY SAVER = ${on ? "ON" : "OFF"}`;
            break;
        }
        case "profile": {
            const profile = (args[0] ?? "BALANCED").toUpperCase();
            state = { ...state, automation: { ...state.automation, batterySaverProfile: profile } };
            output = `PROFILE = ${profile}`;
            break;
        }
        case "scenario": {
            state = runScenario(state, (args[0] ?? "ENDGAME_PEAK").toUpperCase());
            output = "SCENARIO APPLIED";
            break;
        }
        case "unlockall":
            state = unlockAll(state);
            output = "EVERYTHING UNLOCKED";
            break;
        case "notation":
            output = "Use the Settings screen notation control; the engine owns the formatter.";
            break;
        case "reset":
            output = "Hard reset is destructive; use the DANGER ZONE button.";
            break;
        default:
            output = `Unknown command '${command}'. Type help.`;
    }
    return { state, output };
}
// ---------- slayer extras ----------
export function setSlayerLevel(current, level) {
    return {
        ...current,
        slayer: { ...current.slayer, lvl: Math.max(1, Math.min(MAX_LEVEL, Math.trunc(level))), xp: 0 },
    };
}
export function setHeroLevel(current, level) {
    return {
        ...current,
        player: { ...current.player, lvl: Math.max(1, Math.min(MAX_LEVEL, Math.trunc(level))), xp: 0 },
    };
}
