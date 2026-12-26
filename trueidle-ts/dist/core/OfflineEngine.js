// core/OfflineEngine.ts — TS port of Kotlin engine/OfflineEngine.kt.
import { derivedStats } from "./DerivedStats";
import { OFFLINE_CAP_MS, OFFLINE_EFFICIENCY, BEAST_CAP, generateMonsterForStage, playerXpReq, } from "./Balance";
import { totalDps, mitigation, incomingPerSec, aegisReduction, playerPower } from "./CombatMath";
import { ENCOUNTERS_PER_FLOOR, ENCOUNTERS_PER_SECTOR, ENCOUNTERS_PER_ZONE, TOTAL_ENCOUNTERS, floorOf, tierOf, } from "./StageHierarchy";
import * as lootTables from "./LootTables";
import * as tierConfig from "./TierConfig";
import { canonicalNameFor } from "./ContentCatalog";
import { ORES } from "./ForgingCatalog";
import { HERBS } from "../engine/Defaults";
export const SAFETY = 1.25;
export const AEGIS_DRAIN_PER_SEC = 0.5;
export const MAX_OFFLINE_STAGES = 20_000;
const GROUPS = ["Rifle", "Sidearm", "Blade", "Visor", "Vest", "Grips", "Node I", "Node II"];
/** Kotlin OfflineEngine.binomial: exact loop for n <= 30, normal approximation above. */
export function binomial(rng, n, p) {
    if (n <= 0 || p <= 0)
        return 0;
    if (p >= 1)
        return n;
    if (n <= 30) {
        let count = 0;
        for (let i = 0; i < n; i++)
            if (rng() < p)
                count++;
        return count;
    }
    const u = Math.max(rng(), 1e-12);
    const v = rng();
    const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    const mean = n * p;
    const sd = Math.sqrt(n * p * (1 - p));
    return Math.max(0, Math.min(n, Math.round(mean + sd * z)));
}
function formatDuration(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0)
        return `${h}h ${m}m`;
    if (m > 0)
        return `${m}m ${s}s`;
    return `${s}s`;
}
function stats(stage, dps, d, state, aegisFraction) {
    const m = generateMonsterForStage(stage, playerPower(d, dps));
    const effDps = dps * mitigation(m.armor);
    const ttk = (m.maxHp + m.maxShield) / Math.max(effDps, 1e-6);
    const reduction = aegisReduction(state.essence);
    const incoming = incomingPerSec(m, d, reduction) * aegisFraction
        + incomingPerSec(m, d, 0) * (1 - aegisFraction);
    const ehp = d.maxHp + d.maxShield;
    const regen = d.healthRegen + d.shieldRegen;
    const fightS = (ttk + 5) * m.killsRequired; // RESPAWN_GAP_SECONDS = 5
    const sustained = (ehp + regen * fightS) / incoming;
    return { perKillS: ttk + 5, survivable: sustained > fightS * SAFETY, monster: m };
}
function mkItem(name, count, category, tier, slot) {
    const item = { name, count };
    if (category)
        item.category = category;
    if (tier !== undefined)
        item.tier = tier;
    if (slot !== undefined)
        item.slot = slot;
    return item;
}
/** Kotlin OfflineEngine.compute. */
export function computeOffline(s, d = derivedStats(s), awayMs, rng = Math.random) {
    const safeAwayMs = Math.max(0, awayMs);
    const effectiveAwayMs = Math.min(safeAwayMs, OFFLINE_CAP_MS);
    const capApplied = safeAwayMs >= OFFLINE_CAP_MS;
    const awaySeconds = effectiveAwayMs / 1000;
    const efficiency = OFFLINE_EFFICIENCY;
    let remaining = awaySeconds * efficiency;
    const dps = totalDps(s, d);
    const startStage = s.player.stageIndex;
    const startFloor = floorOf(startStage);
    let stage = startStage;
    const preserveRank = s.essence.upgrades.find(u => u.id === "faith_preserve")?.rank ?? 0;
    const drainMult = Math.max(0.2, 1 - 0.15 * preserveRank);
    const drainPerSec = AEGIS_DRAIN_PER_SEC * drainMult;
    const aegisSeconds = s.essence.aegisActive && drainPerSec > 0
        ? Math.min(awaySeconds, s.essence.faith / drainPerSec) : 0;
    const aegisFraction = awaySeconds > 0 ? Math.max(0, Math.min(1, aegisSeconds / awaySeconds)) : 0;
    const retreatSteps = [ENCOUNTERS_PER_FLOOR, ENCOUNTERS_PER_SECTOR, ENCOUNTERS_PER_ZONE, 1];
    for (const step of retreatSteps) {
        while (stage > step && !stats(stage, dps, d, s, aegisFraction).survivable)
            stage -= step;
    }
    while (stage > 1 && !stats(stage, dps, d, s, aegisFraction).survivable)
        stage--;
    const stageAfterRetreat = stage;
    let kills = 0, gold = 0, xp = 0, faith = 0, bossKills = 0, slayerKills = 0, stagesGained = 0;
    const perFloorKills = new Map();
    const slayerTask = s.slayer.currentTask;
    const slayerTarget = slayerTask && !slayerTask.isCompleted ? slayerTask.targetName : null;
    const award = (f, k) => {
        if (k <= 0)
            return;
        const m = generateMonsterForStage(f, playerPower(d, dps));
        kills += k;
        gold += k * m.goldReward;
        const singleXp = Math.max(1, Math.trunc(m.xpReward * d.xpGain));
        xp += k * singleXp;
        faith += k * (m.isBoss ? 5 : 1);
        if (m.isBoss)
            bossKills += k;
        if (slayerTarget !== null && (slayerTarget === "Any Hostile" || m.name.includes(slayerTarget)))
            slayerKills += k;
        const floorKey = floorOf(f);
        perFloorKills.set(floorKey, (perFloorKills.get(floorKey) ?? 0) + k);
    };
    if (remaining > 0) {
        let guard = 0;
        while (remaining > 0 && guard < MAX_OFFLINE_STAGES) {
            guard++;
            const st = stats(stage, dps, d, s, aegisFraction);
            if (!st.survivable)
                break;
            const cost = Math.max(st.perKillS, 0.05);
            if (remaining < cost)
                break;
            const next = stage + 1;
            const blocked = next > TOTAL_ENCOUNTERS || tierOf(next) !== "ENCOUNTER";
            const killsHere = blocked ? Math.trunc(remaining / cost) : 1;
            if (killsHere > 0) {
                award(stage, killsHere);
                remaining -= killsHere * cost;
            }
            if (blocked)
                break;
            stage = next;
            stagesGained++;
        }
    }
    const floor = floorOf(stage);
    const floorAfterRetreat = floorOf(stageAfterRetreat);
    const floorsLost = startFloor - floorAfterRetreat;
    const killCount = Math.min(kills, 0x7fffffff);
    const oreCounts = new Map();
    const herbCounts = new Map();
    const equipCounts = new Map();
    const addEquip = (slot, tier, qty) => {
        const key = `${slot}|${tier}`;
        const cur = equipCounts.get(key);
        if (cur)
            cur.count += qty;
        else
            equipCounts.set(key, { slot, tier, count: qty });
    };
    const addBuckets = (total, maxSamples, pick) => {
        if (total <= 0)
            return;
        if (total <= maxSamples) {
            for (let i = 0; i < total; i++)
                pick(1);
            return;
        }
        const base = Math.trunc(total / maxSamples);
        let extra = total % maxSamples;
        for (let i = 0; i < maxSamples; i++) {
            const qty = base + (extra-- > 0 ? 1 : 0);
            if (qty > 0)
                pick(qty);
        }
    };
    const floorDist = perFloorKills.size > 0
        ? Array.from(perFloorKills.entries())
        : (killCount > 0 ? [[floor, killCount]] : []);
    for (const [floorNum, floorKills] of floorDist) {
        const floorLootRolls = binomial(rng, floorKills, d.lootChance);
        if (floorLootRolls <= 0)
            continue;
        const equipRolls = binomial(rng, floorLootRolls, lootTables.EQUIPMENT_DROP_SHARE);
        const matRolls = floorLootRolls - equipRolls;
        addBuckets(equipRolls, 24, qty => {
            const group = GROUPS[Math.floor(rng() * GROUPS.length)];
            const rolledTier = lootTables.rollEquipmentTier(floorNum, "ENCOUNTER", rng);
            addEquip(group, rolledTier, qty);
        });
        if (matRolls > 0) {
            const oreTotal = binomial(rng, matRolls, 0.5);
            const herbTotal = matRolls - oreTotal;
            addBuckets(oreTotal, 12, qty => {
                const oreName = lootTables.oreForFloor(floorNum, rng);
                oreCounts.set(oreName, (oreCounts.get(oreName) ?? 0) + qty);
            });
            addBuckets(herbTotal, 12, qty => {
                const herbName = lootTables.herbForFloor(floorNum, rng);
                herbCounts.set(herbName, (herbCounts.get(herbName) ?? 0) + qty);
            });
        }
    }
    if (bossKills > 0) {
        addBuckets(bossKills, 12, qty => {
            const group = GROUPS[Math.floor(rng() * GROUPS.length)];
            const rolledTier = lootTables.rollEquipmentTier(floor, "ZONE_BOSS", rng);
            addEquip(group, rolledTier, qty);
        });
        const bossOre = lootTables.oreForFloor(floor, rng);
        const bossHerb = lootTables.herbForFloor(floor, rng);
        oreCounts.set(bossOre, (oreCounts.get(bossOre) ?? 0) + bossKills);
        herbCounts.set(bossHerb, (herbCounts.get(bossHerb) ?? 0) + bossKills);
    }
    const equipItems = Array.from(equipCounts.values())
        .sort((a, b) => b.tier - a.tier || GROUPS.indexOf(a.slot) - GROUPS.indexOf(b.slot))
        .map(e => mkItem(canonicalNameFor(e.slot, e.tier), e.count, "Equipment", e.tier, e.slot));
    const oreItems = Array.from(oreCounts.entries())
        .sort((a, b) => ORES.indexOf(b[0]) - ORES.indexOf(a[0]))
        .map(([name, count]) => mkItem(name, count));
    const herbItems = Array.from(herbCounts.entries())
        .sort((a, b) => HERBS.indexOf(b[0]) - HERBS.indexOf(a[0]))
        .map(([name, count]) => mkItem(name, count));
    const trophyItems = bossKills > 0 ? [mkItem("Boss Trophy", bossKills, "Trophy")] : [];
    const allItems = [...equipItems, ...trophyItems, ...oreItems, ...herbItems];
    const totalEquipCount = equipItems.reduce((a, i) => a + i.count, 0);
    const topEquipTier = equipItems[0]?.tier ?? 0;
    const totalOres = oreItems.reduce((a, i) => a + i.count, 0);
    const totalHerbs = herbItems.reduce((a, i) => a + i.count, 0);
    const topOreName = oreItems[0]?.name ?? null;
    const topHerbName = herbItems[0]?.name ?? null;
    const tamed = Math.min(binomial(rng, killCount, d.tameChance), Math.max(0, BEAST_CAP - s.beasts.beasts.length));
    const boneMult = 1 + 0.25 * (s.necro.upgrades.find(u => u.id === "necro_harvest")?.rank ?? 0);
    const bones = Math.trunc(kills * 2 * boneMult);
    const effectiveHours = Math.max(0.01, effectiveAwayMs / 3600000);
    const kPerHour = Math.trunc(kills / effectiveHours);
    const gPerHour = Math.trunc(gold / effectiveHours);
    const xPerHour = Math.trunc(xp / effectiveHours);
    let levelsGained = 0;
    let levelCursor = Math.max(1, Math.min(100, s.player.lvl));
    let bankedXp = levelCursor >= 100 ? 0 : s.player.xp + xp;
    while (levelCursor < 100 && bankedXp >= playerXpReq(levelCursor)) {
        bankedXp -= playerXpReq(levelCursor);
        levelCursor++;
        levelsGained++;
    }
    const bossTalentPoints = bossKills * 2;
    const timeline = [];
    timeline.push(`AWAY ${formatDuration(effectiveAwayMs / 1000)} AT ${Math.trunc(efficiency * 100)}% EFFICIENCY`);
    if (floorsLost > 0)
        timeline.push(`THREAT EXCEEDED DEFENSES AT FLOOR ${startFloor}: FELL BACK TO FLOOR ${floorAfterRetreat}`);
    const dist = Array.from(perFloorKills.entries());
    for (const [f, k] of dist.slice(-5))
        timeline.push(`FLOOR ${f} · ${k} hostiles neutralized`);
    if (perFloorKills.size > 5)
        timeline.push(`... and ${perFloorKills.size - 5} earlier floor engagement(s)`);
    if (stagesGained > 0)
        timeline.push(`CLEARED ${stagesGained} ENCOUNTERS UNTIL THE NEXT GUARDIAN`);
    if (floor > startFloor)
        timeline.push(`ADVANCED ${floor - startFloor} FLOOR(S): ${startFloor} -> ${floor}`);
    else if (floor < startFloor)
        timeline.push(`FINAL POSITION: FLOOR ${floor} (STARTED AT ${startFloor})`);
    else
        timeline.push(`HELD FLOOR ${floor} with no fatal breaches`);
    if (bossKills > 0)
        timeline.push(`BOSS KILLS: ${bossKills} (+${bossTalentPoints} TP, +${bossKills} TROPHY)`);
    if (slayerKills > 0 && slayerTarget)
        timeline.push(`SLAYER DIRECTIVE: +${slayerKills} kills on ${slayerTarget.toUpperCase()}`);
    if (totalEquipCount > 0)
        timeline.push(`RECOVERED ${totalEquipCount} EQUIPMENT PIECE(S) (TOP [${tierConfig.forOrdinal(topEquipTier).id}])`);
    timeline.push(`SECURED +${gold} CREDITS, +${xp} XP, +${bones} BONE ESSENCE, +${faith} FAITH`);
    if (capApplied)
        timeline.push(`${OFFLINE_CAP_MS / 3600000}-HOUR CAP ENGAGED`);
    const farmingSummary = totalHerbs <= 0
        ? "No herbs gathered"
        : herbItems.length === 1 && topHerbName
            ? `${totalHerbs} ${topHerbName} gathered`
            : topHerbName
                ? `${totalHerbs} herbs gathered (top: ${topHerbName})`
                : `${totalHerbs} herbs gathered`;
    const miningSummary = totalOres <= 0
        ? "No ore mined"
        : oreItems.length === 1 && topOreName
            ? `${totalOres} ${topOreName} mined`
            : topOreName
                ? `${totalOres} ore mined (top: ${topOreName})`
                : `${totalOres} ore mined`;
    return {
        timeAwaySeconds: Math.trunc(effectiveAwayMs / 1000),
        rawAwaySeconds: Math.trunc(safeAwayMs / 1000),
        effectiveSeconds: Math.trunc(awaySeconds * efficiency),
        kills, goldEarned: gold, xpEarned: xp, bonesEarned: bones, faithEarned: faith,
        bossKills, slayerKills,
        playerLevelsGained: levelsGained,
        talentPointsGained: bossTalentPoints,
        floorsGained: Math.max(0, floor - startFloor),
        floorsLost,
        startFloor, finalFloor: floor, startStage, finalStage: stage,
        stagesGained, stagesLost: Math.max(0, startStage - stageAfterRetreat),
        killsInStage: 0, efficiency, capApplied,
        aegisCoveragePct: Math.round(aegisFraction * 100),
        dps, xpMultiplier: d.xpGain,
        killsPerHour: kPerHour, goldPerHour: gPerHour, xpPerHour: xPerHour,
        items: allItems,
        beastsTamed: Math.max(0, tamed),
        farmingGainsSummary: farmingSummary,
        miningGainsSummary: miningSummary,
        dropsSummary: allItems.slice(0, 6).map(item => item.category === "Equipment"
            ? `${item.count}x [${tierConfig.forOrdinal(item.tier).id}] ${item.name}`
            : `${item.count} ${item.name}`),
        timelineLog: timeline,
        faithDrained: 0,
    };
}
