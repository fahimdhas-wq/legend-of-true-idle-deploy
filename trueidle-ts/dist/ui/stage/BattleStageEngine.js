// BattleStageEngine.ts — TS port of Kotlin ui/stage/BattleStageEngine.kt.
// Drives the battle-stage world: enemy swaps/deaths, hero attack cycle, enemy strikes,
// talent activation FX, fx pool updates and haptics. Rendering reads this world's state.
import { colors } from "../theme";
import { fmtShort } from "../../core/format";
import { EnemyAnimMode, HeroAnimMode, MonsterVisualResolver, SkillVfxKind, skillVfxForTalent, StageFxBudget, StageSlashFx, rgba, } from "./StageModels";
import { createStageFxStore } from "./StageFxRenderer";
import { spawnEnemyDeathFx, spawnHeroBasicAttackFx, spawnPopupFx, spawnRingFx, spawnSparkBurst, spawnTalentFx, stepStageFx } from "./BattleStageFxSteps";
import { advanceEnemyMotion, advanceHeroMotion, createEnemyMotionState, createHeroMotionState, setEnemyAnim, setHeroAnim, } from "./BattleStageMotionState";
import { enemyStrikeIntervalFor, heroAttackIntervalFor, stepEnemyStrikeStage, stepHeroAttackStage, } from "./BattleStageMotionSteps";
import { heroWeaponStanceForSlot } from "./HeroModularAtlases";
import { HeroWeaponStance } from "./SpriteClip";
import { StageHaptics } from "./StageHaptics";
export const HERO_X_NORM = 0.27;
export const ENEMY_X_NORM = 0.73;
export const STAGE_FIGHT_Y_NORM = 0.58;
export class BattleStageEngine {
    timeSec = 0;
    hero = createHeroMotionState();
    enemy = createEnemyMotionState();
    fx = createStageFxStore();
    haptics = new StageHaptics(true);
    stance = HeroWeaponStance.UNARMED;
    enemyName = "";
    enemyIsBoss = false;
    enemyLevel = 1;
    enemyVisual = MonsterVisualResolver.resolve("", false);
    enemyHp = 1;
    prevEnemyHp = 1;
    enemyVisible = false;
    enemyDead = false;
    enemyStrikeCooldown = 1.6;
    enemyStrikeStage = "IDLE";
    enemyStrikeTimer = 0;
    attackStage = "IDLE";
    attackStageTimer = 0;
    attackCooldown = 0.6;
    attackCounter = 0;
    previewTimer = 0;
    activeTalentNames = new Set();
    snapshot = null;
    /** Trigger the tap-to-attack preview pose (stage click). */
    triggerAttackPreview() {
        this.previewTimer = 0.9;
        if (this.enemyVisible && !this.enemyDead) {
            spawnHeroBasicAttackFx(this.fx, this.stance, HERO_X_NORM, STAGE_FIGHT_Y_NORM, ENEMY_X_NORM, STAGE_FIGHT_Y_NORM, false, colors.chrome);
            spawnSparkBurst(this.fx, (ENEMY_X_NORM * 480), (STAGE_FIGHT_Y_NORM * 200), 6, colors.chrome, { reducedMotion: this.snapshot?.reducedMotion });
        }
    }
    /** Advance the stage world by dt seconds using the latest snapshot. */
    update(dt, snap) {
        const step = Math.max(0, Math.min(0.1, dt));
        this.snapshot = snap;
        this.timeSec += step;
        this.haptics.enabled = snap.hapticsEnabled && !snap.reducedMotion;
        this.stance = heroWeaponStanceForSlot(snap.activeWeaponSlot);
        this.previewTimer = Math.max(0, this.previewTimer - step);
        this.syncEnemy(step, snap);
        this.syncTalents(snap);
        this.stepHeroAttack(step, snap);
        this.stepEnemyStrike(step, snap);
        advanceHeroMotion(this.hero, step);
        advanceEnemyMotion(this.enemy, step);
        stepStageFx(this.fx, step);
    }
    syncEnemy(dt, snap) {
        if (this.enemyName !== snap.enemyName) {
            if (this.enemyName && this.enemyVisible) {
                spawnEnemyDeathFx(this.fx, this.enemyVisual, this.enemyIsBoss, ENEMY_X_NORM, 0.80);
                if (snap.reducedMotion) {
                    this.fx.ghosts.length = 0;
                    this.fx.decals.length = 0;
                }
            }
            this.enemyName = snap.enemyName;
            this.enemyIsBoss = snap.enemyIsBoss;
            this.enemyLevel = snap.enemyLevel;
            this.enemyVisual = MonsterVisualResolver.resolve(snap.enemyName, snap.enemyIsBoss);
            this.enemyHp = snap.enemyHpFraction;
            this.prevEnemyHp = snap.enemyHpFraction;
            this.enemyDead = snap.enemyHpFraction <= 0.001;
            this.enemyVisible = !this.enemyDead;
            setEnemyAnim(this.enemy, EnemyAnimMode.SPAWN);
            this.enemy.hitFlash = 0;
            this.enemyStrikeStage = "IDLE";
            this.enemyStrikeTimer = 0;
            this.enemyStrikeCooldown = 1.2;
            return;
        }
        // Same enemy: detect damage taken.
        if (this.enemyVisible && snap.enemyHpFraction < this.prevEnemyHp - 0.0005) {
            this.enemy.hitFlash = 1;
            if (!this.enemyDead)
                setEnemyAnim(this.enemy, EnemyAnimMode.HIT);
            if (snap.particlesEnabled && !snap.reducedMotion) {
                spawnSparkBurst(this.fx, ENEMY_X_NORM * 480, STAGE_FIGHT_Y_NORM * 200, 5, colors.enemyHp, { speed: 80, reducedMotion: snap.reducedMotion });
            }
        }
        this.prevEnemyHp = snap.enemyHpFraction;
        this.enemyHp = snap.enemyHpFraction;
        // Enemy death: hp hit zero while still visible.
        if (!this.enemyDead && snap.enemyHpFraction <= 0.001 && this.enemyVisible) {
            this.enemyDead = true;
            this.enemyVisible = false;
            setEnemyAnim(this.enemy, EnemyAnimMode.DEATH);
            spawnEnemyDeathFx(this.fx, this.enemyVisual, this.enemyIsBoss, ENEMY_X_NORM, 0.80);
            if (snap.reducedMotion) {
                this.fx.ghosts.length = 0;
                this.fx.decals.length = 0;
            }
            this.haptics.triggerHeavyImpact();
        }
        // Revived same-name enemy (healed back above zero).
        if (this.enemyDead && snap.enemyHpFraction > 0.001) {
            this.enemyDead = false;
            this.enemyVisible = true;
            setEnemyAnim(this.enemy, EnemyAnimMode.SPAWN);
        }
        // Spawn -> idle transition.
        if (this.enemyVisible && this.enemy.anim === EnemyAnimMode.SPAWN && this.enemy.animTime >= 0.35) {
            setEnemyAnim(this.enemy, EnemyAnimMode.IDLE);
        }
    }
    syncTalents(snap) {
        const seen = new Set();
        for (const t of snap.activeTalents) {
            seen.add(t.name);
            if (t.active && !this.activeTalentNames.has(t.name)) {
                // Map talent name -> id-like skill key for FX kind.
                const kind = this.skillKindForTalent(t);
                if (kind) {
                    spawnTalentFx(this.fx, kind, HERO_X_NORM, STAGE_FIGHT_Y_NORM - 0.06, ENEMY_X_NORM, STAGE_FIGHT_Y_NORM);
                    spawnRingFx(this.fx, HERO_X_NORM, 0.80, colors.chrome, 42, 0.4);
                }
                this.haptics.triggerCritOrParry();
            }
        }
        this.activeTalentNames = seen;
    }
    skillKindForTalent(t) {
        const key = t.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
        const direct = skillVfxForTalent(key);
        if (direct)
            return direct;
        const known = [
            ["berserk", SkillVfxKind.BERSERK],
            ["nanite", SkillVfxKind.NANITE_HEAL],
            ["overclock", SkillVfxKind.SUPPORT_OVERCLOCK],
            ["mana", SkillVfxKind.MANA_RAMPAGE],
            ["aegis", SkillVfxKind.AEGIS_BASTION],
            ["enchant", SkillVfxKind.ARCANE_ENCHANT],
            ["phoenix", SkillVfxKind.PHOENIX_PROTOCOL],
            ["void", SkillVfxKind.VOID_PULSE],
        ];
        for (const [needle, kind] of known) {
            if (key.includes(needle))
                return kind;
        }
        return null;
    }
    stepHeroAttack(dt, snap) {
        if (this.attackStage === "IDLE") {
            setHeroAnim(this.hero, snap.recovering ? HeroAnimMode.RECOVER : HeroAnimMode.IDLE);
            if (!snap.recovering)
                this.attackCooldown -= dt;
            if (this.attackCooldown <= 0 && this.enemyVisible && !this.enemyDead && !snap.recovering) {
                this.attackStage = "WINDUP";
                this.attackStageTimer = 0;
                setHeroAnim(this.hero, HeroAnimMode.WINDUP);
            }
            return;
        }
        const res = stepHeroAttackStage(this.attackStage, this.attackStageTimer, dt, this.hero);
        this.attackStage = res.stage;
        this.attackStageTimer = res.timer;
        if (res.enteredSlash)
            this.fireHeroAttack(snap);
        if (res.finished) {
            this.attackCooldown = Math.max(0.1, heroAttackIntervalFor(this.stance) - 0.54);
        }
    }
    fireHeroAttack(snap) {
        this.attackCounter++;
        const isCrit = this.attackCounter % 5 === 0;
        const interval = heroAttackIntervalFor(this.stance);
        const hitDamage = Math.max(1, snap.totalDps * interval * (isCrit ? 2.2 : 1));
        const accent = snap.heroVisual.richestAccent() ?? colors.chrome;
        spawnHeroBasicAttackFx(this.fx, this.stance, HERO_X_NORM, STAGE_FIGHT_Y_NORM, ENEMY_X_NORM, STAGE_FIGHT_Y_NORM, isCrit, accent);
        spawnPopupFx(this.fx, fmtShort(hitDamage), ENEMY_X_NORM + (((this.attackCounter % 3) - 1) * 0.025), STAGE_FIGHT_Y_NORM - 0.2, isCrit ? colors.credits : colors.textPrimary, { isCrit });
        if (isCrit) {
            this.haptics.triggerCritOrParry();
            spawnSparkBurst(this.fx, ENEMY_X_NORM * 480, STAGE_FIGHT_Y_NORM * 200, 10, colors.credits, { speed: 130, reducedMotion: snap.reducedMotion });
        }
    }
    stepEnemyStrike(dt, snap) {
        if (!this.enemyVisible || this.enemyDead) {
            this.enemyStrikeStage = "IDLE";
            this.enemyStrikeTimer = 0;
            return;
        }
        if (this.enemyStrikeStage === "IDLE") {
            this.enemyStrikeCooldown -= dt;
            if (this.enemyStrikeCooldown <= 0) {
                this.enemyStrikeStage = "WINDUP";
                this.enemyStrikeTimer = 0;
                setEnemyAnim(this.enemy, EnemyAnimMode.WINDUP);
            }
        }
        else {
            const res = stepEnemyStrikeStage(this.enemyStrikeStage, this.enemyStrikeTimer, dt, this.enemy, snap.recovering);
            this.enemyStrikeStage = res.stage;
            this.enemyStrikeTimer = res.timer;
            if (res.enteredStrike) {
                this.hero.hitFlash = 1;
                spawnRingFx(this.fx, HERO_X_NORM, 0.8, colors.hp, 30, 0.28);
                spawnPopupFx(this.fx, "HIT", HERO_X_NORM, STAGE_FIGHT_Y_NORM - 0.16, colors.hp, { isIncoming: true, scale: 0.9 });
                if (this.enemyIsBoss)
                    this.haptics.triggerHeavyImpact();
            }
            if (res.finished) {
                setEnemyAnim(this.enemy, EnemyAnimMode.IDLE);
                this.enemyStrikeCooldown = enemyStrikeIntervalFor(this.enemyVisual);
            }
        }
    }
    /** Discard transient fx (used when the stage is recreated after a map jump). */
    resetTransient() {
        const fx = createStageFxStore();
        this.fx = fx;
        this.enemyName = "";
        this.enemyDead = false;
        this.attackStage = "IDLE";
        this.enemyStrikeStage = "IDLE";
    }
}
// Keep budget constant referenced for callers tuning spawn caps.
export const STAGE_FX_LIMITS = StageFxBudget;
export { StageSlashFx, rgba };
