import { EnemyDeathGhost, MonsterArchetype, StageBeamFx, StageBoltFx, StageGroundDecal, StageLootDropFx, StagePopupFx, StageRingFx, StageSkillFx, StageSlashFx, StageSparkFx } from "./StageModels";
import { StageViewport } from "./BattleStageViewport";
export interface StageFxStore {
    slashes: StageSlashFx[];
    beams: StageBeamFx[];
    bolts: StageBoltFx[];
    sparks: StageSparkFx[];
    rings: StageRingFx[];
    skillFx: StageSkillFx[];
    popups: StagePopupFx[];
    lootDrops: StageLootDropFx[];
    ghosts: EnemyDeathGhost[];
    decals: StageGroundDecal[];
}
export declare function createStageFxStore(): StageFxStore;
/** Kotlin drawStageCombatFx: draws every fx pool in order. */
export declare function drawStageCombatFx(ctx: CanvasRenderingContext2D, view: StageViewport, fx: StageFxStore): void;
/** Convenience: tint color for a monster archetype (used by death ghosts / decals). */
export declare function monsterTintColor(archetype: MonsterArchetype, isBoss: boolean): string;
