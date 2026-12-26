// core/CombatMath.ts — damage maths (single source of truth)
export const ARMOR_K = 100.0;
export function mitigation(armor) {
    return ARMOR_K / (ARMOR_K + Math.max(0, armor));
}
export function heroDps(d) {
    const base = (d.str * 1.2 + d.weaponDmg + d.ringBonus + d.smiteBonus + (d.struggleAtkBonus || 0)) * d.atkSpeed * d.dmgMultiplier;
    return base * critMultiplier(d.critChance, d.critDamage);
}
export function critMultiplier(critChance, critDamage) {
    return 1.0 + Math.max(0, Math.min(1, critChance)) * Math.max(0, critDamage - 1.0);
}
export function heroHitDamage(d) {
    return heroDps(d) / Math.max(1e-6, d.atkSpeed);
}
export function beastDps(b) {
    return b.dps * b.rank * (1.0 + (b.stars - 1) * 0.25);
}
export function ferocityMultiplier(b) {
    const rank = b.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
    return 1.0 + 0.15 * rank;
}
export function beastDpsTaming(b) {
    return b.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocityMultiplier(b);
}
export function minionDps(m) {
    return m.dps * m.count * (1.0 + (m.lvl - 1) * 0.2);
}
export function graveMomentum(n) {
    const rank = n.upgrades.find(u => u.id === "necro_dps")?.rank ?? 0;
    return 1.0 + 0.10 * rank;
}
export function armyDps(n) {
    return n.army.reduce((acc, m) => acc + minionDps(m), 0) * graveMomentum(n);
}
export function supportMultiplier(s) {
    return s.talent.activeTalents.some(t => t.id === "support_overclock" && t.isActive) ? 3.0 : 1.0;
}
export function totalDps(s, d) {
    const minionMultiplier = supportMultiplier(s);
    return heroDps(d) + beastDpsTaming(s.beasts) * minionMultiplier + armyDps(s.necro) * minionMultiplier;
}
export function totalDpsLite(beasts, necro, supportOverclock, heroDpsValue) {
    const minionMultiplier = supportOverclock ? 3.0 : 1.0;
    const ferocityRank = beasts.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
    const ferocity = 1.0 + 0.15 * ferocityRank;
    return heroDpsValue + (beasts.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocity + armyDps(necro)) * minionMultiplier;
}
export function playerPower(d, totalDps) {
    return Math.max(0, totalDps) * Math.max(1.0, d.maxHp + d.maxShield);
}
export function playerPowerState(s, d) {
    return playerPower(d, totalDps(s, d));
}
export function aegisReduction(essence) {
    if (!essence.aegisActive)
        return 0.0;
    const rank = essence.upgrades.find(u => u.id === "essence_shield")?.rank ?? 0;
    return Math.max(0, Math.min(0.80, 0.2 * (1.0 + 0.20 * rank)));
}
export function minionSoakReduction(soak, rank) {
    if (soak <= 0)
        return 0.0;
    return Math.min(0.5, (soak / (soak + 100.0)) * (1.0 + 0.2 * rank));
}
export function incomingPerSec(m, d, aegisReduction = 0.0) {
    const raw = m.damage * (1.0 - Math.max(0, Math.min(0.9, aegisReduction))) * (1.0 - Math.max(0, Math.min(0.9, d.damageReduction)));
    return Math.max(1.0, raw - d.armorDef * 0.3);
}
