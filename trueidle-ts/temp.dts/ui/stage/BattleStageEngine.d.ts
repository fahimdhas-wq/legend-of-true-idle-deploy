import { MonsterVisualSpec, StageSlashFx, rgba } from "./StageModels";
import { StageFxStore } from "./StageFxRenderer";
import { BattleStageSnapshot } from "./BattleStageCombatSteps";
import { EnemyMotionState, HeroMotionState } from "./BattleStageMotionState";
import { HeroWeaponStance } from "./SpriteClip";
import { StageHaptics } from "./StageHaptics";
export declare const HERO_X_NORM = 0.27;
export declare const ENEMY_X_NORM = 0.73;
export declare const STAGE_FIGHT_Y_NORM = 0.58;
export declare class BattleStageEngine {
    timeSec: number;
    hero: HeroMotionState;
    enemy: EnemyMotionState;
    fx: StageFxStore;
    haptics: StageHaptics;
    stance: HeroWeaponStance;
    enemyName: string;
    enemyIsBoss: boolean;
    enemyLevel: number;
    enemyVisual: MonsterVisualSpec;
    enemyHp: number;
    prevEnemyHp: number;
    enemyVisible: boolean;
    enemyDead: boolean;
    enemyStrikeCooldown: number;
    enemyStrikeStage: "IDLE" | "WINDUP" | "STRIKE";
    enemyStrikeTimer: number;
    attackStage: "IDLE" | "WINDUP" | "SLASH" | "RECOVER";
    attackStageTimer: number;
    attackCooldown: number;
    attackCounter: number;
    previewTimer: number;
    activeTalentNames: Set<string>;
    snapshot: BattleStageSnapshot | null;
    /** Trigger the tap-to-attack preview pose (stage click). */
    triggerAttackPreview(): void;
    /** Advance the stage world by dt seconds using the latest snapshot. */
    update(dt: number, snap: BattleStageSnapshot): void;
    private syncEnemy;
    private syncTalents;
    private skillKindForTalent;
    private stepHeroAttack;
    private fireHeroAttack;
    private stepEnemyStrike;
    /** Discard transient fx (used when the stage is recreated after a map jump). */
    resetTransient(): void;
}
export declare const STAGE_FX_LIMITS: {
    readonly MAX_SLASHES: 16;
    readonly MAX_BEAMS: 16;
    readonly MAX_BOLTS: 36;
    readonly MAX_SPARKS: 88;
    readonly MAX_RINGS: 14;
    readonly MAX_SKILL_FX: 12;
    readonly MAX_POPUPS: 24;
    readonly MAX_LOOT_DROPS: 24;
    readonly MAX_DEATH_GHOSTS: 8;
    readonly MAX_GROUND_DECALS: 10;
    readonly POPUP_TEXT_CACHE_CAPACITY: 64;
    readonly MIN_ENEMY_FLASH_BURST_INTERVAL_SEC: 0.25;
};
export { StageSlashFx, rgba };
