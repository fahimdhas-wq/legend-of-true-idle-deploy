"use strict";
// core/CombatMath.ts — damage maths (single source of truth)
Object.defineProperty(exports, "__esModule", { value: true });
exports.ARMOR_K = void 0;
exports.mitigation = mitigation;
exports.heroDps = heroDps;
exports.critMultiplier = critMultiplier;
exports.heroHitDamage = heroHitDamage;
exports.beastDps = beastDps;
exports.ferocityMultiplier = ferocityMultiplier;
exports.beastDpsTaming = beastDpsTaming;
exports.minionDps = minionDps;
exports.graveMomentum = graveMomentum;
exports.armyDps = armyDps;
exports.supportMultiplier = supportMultiplier;
exports.totalDps = totalDps;
exports.totalDpsLite = totalDpsLite;
exports.playerPower = playerPower;
exports.playerPowerState = playerPowerState;
exports.aegisReduction = aegisReduction;
exports.minionSoakReduction = minionSoakReduction;
exports.incomingPerSec = incomingPerSec;
exports.ARMOR_K = 100.0;
function mitigation(armor) {
    return exports.ARMOR_K / (exports.ARMOR_K + Math.max(0, armor));
}
function heroDps(d) {
    const base = (d.str * 1.2 + d.weaponDmg + d.ringBonus + d.smiteBonus + (d.struggleAtkBonus || 0)) * d.atkSpeed * d.dmgMultiplier;
    return base * critMultiplier(d.critChance, d.critDamage);
}
function critMultiplier(critChance, critDamage) {
    return 1.0 + Math.max(0, Math.min(1, critChance)) * Math.max(0, critDamage - 1.0);
}
function heroHitDamage(d) {
    return heroDps(d) / Math.max(1e-6, d.atkSpeed);
}
function beastDps(b) {
    return b.dps * b.rank * (1.0 + (b.stars - 1) * 0.25);
}
function ferocityMultiplier(b) {
    const rank = b.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
    return 1.0 + 0.15 * rank;
}
function beastDpsTaming(b) {
    return b.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocityMultiplier(b);
}
function minionDps(m) {
    return m.dps * m.count * (1.0 + (m.lvl - 1) * 0.2);
}
function graveMomentum(n) {
    const rank = n.upgrades.find(u => u.id === "necro_dps")?.rank ?? 0;
    return 1.0 + 0.10 * rank;
}
function armyDps(n) {
    return n.army.reduce((acc, m) => acc + minionDps(m), 0) * graveMomentum(n);
}
function supportMultiplier(s) {
    return s.talent.activeTalents.some(t => t.id === "support_overclock" && t.isActive) ? 3.0 : 1.0;
}
function totalDps(s, d) {
    const minionMultiplier = supportMultiplier(s);
    return heroDps(d) + beastDpsTaming(s.beasts) * minionMultiplier + armyDps(s.necro) * minionMultiplier;
}
function totalDpsLite(beasts, necro, supportOverclock, heroDpsValue) {
    const minionMultiplier = supportOverclock ? 3.0 : 1.0;
    const ferocityRank = beasts.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
    const ferocity = 1.0 + 0.15 * ferocityRank;
    return heroDpsValue + (beasts.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocity + armyDps(necro)) * minionMultiplier;
}
function playerPower(d, totalDps) {
    return Math.max(0, totalDps) * Math.max(1.0, d.maxHp + d.maxShield);
}
function playerPowerState(s, d) {
    return playerPower(d, totalDps(s, d));
}
function aegisReduction(essence) {
    if (!essence.aegisActive)
        return 0.0;
    const rank = essence.upgrades.find(u => u.id === "essence_shield")?.rank ?? 0;
    return Math.max(0, Math.min(0.80, 0.2 * (1.0 + 0.20 * rank)));
}
function minionSoakReduction(soak, rank) {
    if (soak <= 0)
        return 0.0;
    return Math.min(0.5, (soak / (soak + 100.0)) * (1.0 + 0.2 * rank));
}
function incomingPerSec(m, d, aegisReduction = 0.0) {
    const raw = m.damage * (1.0 - Math.max(0, Math.min(0.9, aegisReduction))) * (1.0 - Math.max(0, Math.min(0.9, d.damageReduction)));
    return Math.max(1.0, raw - d.armorDef * 0.3);
}
