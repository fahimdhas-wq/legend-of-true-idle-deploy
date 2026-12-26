import { GameState } from "../../model/GameState";
import { HeroEquipmentVisualState } from "./StageModels";
export interface BattleStageTalentBar {
    name: string;
    active: boolean;
    cooldownRemaining: number;
    cooldownSeconds: number;
    durationRemaining: number;
    durationSeconds: number;
}
export interface BattleStageSnapshot {
    enemyName: string;
    enemyIsBoss: boolean;
    enemyLevel: number;
    enemyHpFraction: number;
    heroHpFraction: number;
    heroShieldFraction: number;
    heroManaFraction: number;
    activeWeaponSlot: string;
    floor: number;
    sector: number;
    zone: number;
    stageIndex: number;
    floorCount: number;
    recovering: boolean;
    totalDps: number;
    reducedMotion: boolean;
    particlesEnabled: boolean;
    hapticsEnabled: boolean;
    scanlinesEnabled: boolean;
    activeTalents: BattleStageTalentBar[];
    heroVisual: HeroEquipmentVisualState;
}
/** Build the battle stage snapshot from the engine state. */
export declare function stageSnapshotFromState(s: GameState): BattleStageSnapshot;
/** True when the enemy identity changed between two snapshots. */
export declare function enemyChanged(previousName: string, next: BattleStageSnapshot): boolean;
