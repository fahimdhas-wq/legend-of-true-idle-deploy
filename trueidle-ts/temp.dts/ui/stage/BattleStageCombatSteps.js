// BattleStageCombatSteps.ts — TS port of Kotlin ui/stage/BattleStageCombatSteps.kt (snapshot builder).
// Converts the live GameState into the compact snapshot the canvas stage engine consumes.
import { derivedStats } from "../../core/DerivedStats";
import * as combatMath from "../../core/CombatMath";
import { floorOf, sectorOf, zoneOf } from "../../core/StageHierarchy";
import { HeroEquipmentVisualState } from "./StageModels";
/** Build the battle stage snapshot from the engine state. */
export function stageSnapshotFromState(s) {
    const d = derivedStats(s);
    const m = s.monster;
    const talents = (s.talent.activeTalents ?? [])
        .filter((t) => t.type !== "PASSIVE_STRUGGLE")
        .map((t) => ({
        name: t.name,
        active: t.isActive,
        cooldownRemaining: t.cooldownRemaining,
        cooldownSeconds: t.cooldownSeconds,
        durationRemaining: t.durationRemaining,
        durationSeconds: t.durationSeconds,
    }));
    return {
        enemyName: m.name ?? "Unknown",
        enemyIsBoss: m.isBoss === true,
        enemyLevel: m.lvl ?? 1,
        enemyHpFraction: m.maxHp > 0 ? Math.max(0, Math.min(1, m.hp / m.maxHp)) : 0,
        heroHpFraction: d.maxHp > 0 ? Math.max(0, Math.min(1, s.player.hp / d.maxHp)) : 0,
        heroShieldFraction: d.maxShield > 0 ? Math.max(0, Math.min(1, s.player.shield / d.maxShield)) : 0,
        heroManaFraction: d.maxMana > 0 ? Math.max(0, Math.min(1, s.player.mana / d.maxMana)) : 0,
        activeWeaponSlot: s.player.activeWeaponSlot ?? "",
        floor: floorOf(s.player.stageIndex),
        sector: sectorOf(s.player.stageIndex),
        zone: zoneOf(s.player.stageIndex),
        stageIndex: s.player.stageIndex,
        floorCount: 1,
        recovering: s.player.recoverLeft > 0,
        totalDps: combatMath.totalDps(s, d),
        reducedMotion: s.automation.reducedMotion === true,
        particlesEnabled: s.automation.particleEffectsEnabled !== false,
        hapticsEnabled: s.automation.hapticsEnabled !== false,
        scanlinesEnabled: s.automation.scanlineEffectsEnabled === true,
        activeTalents: talents,
        heroVisual: HeroEquipmentVisualState.from(s),
    };
}
/** True when the enemy identity changed between two snapshots. */
export function enemyChanged(previousName, next) {
    return previousName !== "" && previousName !== next.enemyName;
}
