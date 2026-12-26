"use strict";
// core/CombatSpeed.ts
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitize = exports.MONSTER_MAX_CYCLES_PER_SEC = exports.MONSTER_MIN_CYCLES_PER_SEC = exports.MINIGUN_MAX_CYCLES_PER_SEC = exports.MINIGUN_MIN_CYCLES_PER_SEC = exports.RIFLE_MAX_CYCLES_PER_SEC = exports.RIFLE_MIN_CYCLES_PER_SEC = exports.UNARMED_MAX_CYCLES_PER_SEC = exports.UNARMED_MIN_CYCLES_PER_SEC = exports.DAGGER_MAX_CYCLES_PER_SEC = exports.DAGGER_MIN_CYCLES_PER_SEC = exports.OPTIONS = exports.UNLOCK_LEVEL_4X = exports.UNLOCK_LEVEL_2X = exports.SPEED_4X = exports.SPEED_2X = exports.SPEED_1X = void 0;
exports.requiredLevelFor = requiredLevelFor;
exports.isUnlocked = isUnlocked;
exports.combatSpeedSanitize = combatSpeedSanitize;
exports.visualAnimationScale = visualAnimationScale;
exports.visualCyclesPerSecond = visualCyclesPerSecond;
exports.SPEED_1X = 1;
exports.SPEED_2X = 2;
exports.SPEED_4X = 4;
exports.UNLOCK_LEVEL_2X = 15;
exports.UNLOCK_LEVEL_4X = 50;
exports.OPTIONS = [exports.SPEED_1X, exports.SPEED_2X, exports.SPEED_4X];
exports.DAGGER_MIN_CYCLES_PER_SEC = 1.10;
exports.DAGGER_MAX_CYCLES_PER_SEC = 1.75;
exports.UNARMED_MIN_CYCLES_PER_SEC = 1.00;
exports.UNARMED_MAX_CYCLES_PER_SEC = 1.55;
exports.RIFLE_MIN_CYCLES_PER_SEC = 0.90;
exports.RIFLE_MAX_CYCLES_PER_SEC = 1.50;
exports.MINIGUN_MIN_CYCLES_PER_SEC = 0.85;
exports.MINIGUN_MAX_CYCLES_PER_SEC = 1.35;
exports.MONSTER_MIN_CYCLES_PER_SEC = 0.72;
exports.MONSTER_MAX_CYCLES_PER_SEC = 1.05;
function requiredLevelFor(speed) {
    switch (speed) {
        case exports.SPEED_2X: return exports.UNLOCK_LEVEL_2X;
        case exports.SPEED_4X: return exports.UNLOCK_LEVEL_4X;
        default: return 1;
    }
}
function isUnlocked(speed, playerLevel) {
    return exports.OPTIONS.includes(speed) && playerLevel >= requiredLevelFor(speed);
}
function combatSpeedSanitize(requestedSpeed, playerLevel) {
    const candidate = requestedSpeed >= exports.SPEED_4X ? exports.SPEED_4X
        : requestedSpeed >= exports.SPEED_2X ? exports.SPEED_2X
            : exports.SPEED_1X;
    const unlocked2x = playerLevel >= exports.UNLOCK_LEVEL_2X;
    const unlocked4x = playerLevel >= exports.UNLOCK_LEVEL_4X;
    if (candidate === exports.SPEED_4X && unlocked4x)
        return exports.SPEED_4X;
    if (candidate === exports.SPEED_2X && unlocked2x)
        return exports.SPEED_2X;
    if (candidate === exports.SPEED_4X && unlocked2x)
        return exports.SPEED_2X;
    return exports.SPEED_1X;
}
/** Kotlin's name for the speed sanitizer. */
exports.sanitize = combatSpeedSanitize;
/** Stage animation multiplier paired with combatSpeed. */
function visualAnimationScale(combatSpeed) {
    if (combatSpeed === exports.SPEED_2X)
        return 1.45;
    if (combatSpeed === exports.SPEED_4X)
        return 2.05;
    return 1.0;
}
/** Soft-saturate unbounded simulation attack speed into a readable visual rate. */
function visualCyclesPerSecond(rawAtkSpeed, minRate, maxRate) {
    const extra = Math.max(0, rawAtkSpeed - 1.0);
    const blend = 1 - Math.exp(-0.72 * extra);
    const rate = minRate + (maxRate - minRate) * blend;
    return Math.max(minRate, Math.min(maxRate, rate));
}
