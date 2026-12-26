// core/BeastSalvage.ts — TS port of Kotlin core/BeastSalvage.kt
// Salvage yield for a tamed beast: Bone Essence + Credit refund.
const MAX_STAR_SHIFT = 30;
export function bones(beast) {
    const shift = Math.max(0, Math.min(MAX_STAR_SHIFT, beast.stars - 1));
    return (5 + 3 * Math.max(1, beast.rank)) * Math.pow(2, shift);
}
export function gold(beast) {
    const stars = Math.max(1, beast.stars);
    return 50 * stars * Math.max(1, beast.rank);
}
export function totalBones(beasts) {
    let acc = 0;
    for (const b of beasts) {
        acc = saturatingAdd(acc, bones(b));
    }
    return acc;
}
export function totalGold(beasts) {
    let acc = 0;
    for (const b of beasts) {
        acc = saturatingAdd(acc, gold(b));
    }
    return acc;
}
function saturatingAdd(a, b) {
    if (a >= Number.MAX_SAFE_INTEGER - b)
        return Number.MAX_SAFE_INTEGER;
    return a + b;
}
