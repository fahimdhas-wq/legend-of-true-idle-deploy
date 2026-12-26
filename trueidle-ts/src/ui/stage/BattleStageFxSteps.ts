// BattleStageFxSteps.ts — TS port of the fx-spawn/step part of Kotlin ui/stage/BattleStageFxSteps.kt.
// Spawns and ages stage fx pools: slashes, bolts, rings, sparks, popups, loot drops, ghosts, decals.

import { colors } from "../theme";
import { EnemyDeathGhost, LootDropKind, MonsterVisualSpec, SkillVfxKind, StageBeamFx, StageBoltFx, StageFxBudget, StageGroundDecal, StageLootDropFx, StagePopupFx, StageRingFx, StageSkillFx, StageSlashFx, StageSparkFx, rgba } from "./StageModels";
import { StageFxStore } from "./StageFxRenderer";
import { monsterTintColor } from "./StageFxRenderer";
import { HeroWeaponStance } from "./SpriteClip";

function capPush<T>(arr: T[], item: T, cap: number): void {
  arr.push(item);
  while (arr.length > cap) arr.shift();
}

/** Advance every fx pool and drop expired entries. */
export function stepStageFx(fx: StageFxStore, dt: number): void {
  const age = <T extends { age: number; duration: number }>(arr: T[]): T[] => {
    for (let i = arr.length - 1; i >= 0; i--) {
      const f = arr[i];
      f.age += dt;
      if (f.age >= f.duration) arr.splice(i, 1);
    }
    return arr;
  };
  age(fx.slashes);
  age(fx.beams);
  age(fx.bolts);
  age(fx.rings);
  age(fx.skillFx);
  age(fx.popups);
  age(fx.lootDrops);
  age(fx.ghosts);
  age(fx.decals);
  for (let i = fx.sparks.length - 1; i >= 0; i--) {
    const s = fx.sparks[i];
    s.age += dt;
    if (s.age >= s.duration) {
      fx.sparks.splice(i, 1);
      continue;
    }
    s.vy += 320 * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
  }
}

export function spawnSlashFx(fx: StageFxStore, xNorm: number, yNorm: number, color: string, finisher: boolean, angleDeg = -24): void {
  const s = new StageSlashFx(xNorm, yNorm, angleDeg, color, finisher ? 1.35 : 1);
  s.isFinisher = finisher;
  s.duration = finisher ? 0.3 : 0.22;
  capPush(fx.slashes, s, StageFxBudget.MAX_SLASHES);
}

export function spawnBeamFx(fx: StageFxStore, sx: number, sy: number, ex: number, ey: number, color: string, thicknessPx = 3): void {
  capPush(fx.beams, new StageBeamFx(sx, sy, ex, ey, color, thicknessPx), StageFxBudget.MAX_BEAMS);
}

export function spawnBoltFx(fx: StageFxStore, sx: number, sy: number, tx: number, ty: number, color: string, warmCore = false): void {
  capPush(fx.bolts, new StageBoltFx(sx, sy, tx, ty, color, 1, warmCore), StageFxBudget.MAX_BOLTS);
}

export function spawnRingFx(fx: StageFxStore, xNorm: number, yNorm: number, color: string, maxRadiusPx = 34, duration = 0.34): void {
  const ring = new StageRingFx(xNorm, yNorm, maxRadiusPx, color);
  ring.duration = duration;
  capPush(fx.rings, ring, StageFxBudget.MAX_RINGS);
}

export function spawnSparkBurst(
  fx: StageFxStore, cx: number, cy: number, count: number, color: string,
  options: { speed?: number; sizePx?: number; reducedMotion?: boolean } = {},
): void {
  const n = options.reducedMotion ? Math.min(2, count) : count;
  const speed = options.speed ?? 110;
  for (let i = 0; i < n; i++) {
    const angle = (Math.PI * 2 * i) / Math.max(1, n) + i * 0.37;
    const v = speed * (0.4 + ((i * 7) % 10) / 14);
    const spark = new StageSparkFx(cx, cy, Math.cos(angle) * v, Math.sin(angle) * v - speed * 0.35, options.sizePx ?? 2.5, color);
    spark.duration = 0.3 + ((i * 3) % 5) * 0.05;
    capPush(fx.sparks, spark, StageFxBudget.MAX_SPARKS);
  }
}

export function spawnPopupFx(
  fx: StageFxStore, text: string, xNorm: number, yNorm: number, color: string,
  options: { isCrit?: boolean; isIncoming?: boolean; scale?: number } = {},
): void {
  const p = new StagePopupFx(text, xNorm, yNorm, 0, -0.22, color, options.scale ?? 1, options.isCrit === true, options.isIncoming === true);
  p.duration = options.isCrit ? 1.0 : 0.85;
  capPush(fx.popups, p, StageFxBudget.MAX_POPUPS);
}

export function spawnTalentFx(fx: StageFxStore, kind: SkillVfxKind, heroXNorm: number, heroYNorm: number, enemyXNorm: number, enemyYNorm: number): void {
  const colorsByKind: Record<SkillVfxKind, [string, string]> = {
    [SkillVfxKind.BERSERK]: [colors.danger, colors.enemyHp],
    [SkillVfxKind.NANITE_HEAL]: [colors.success, "#A7F3D0"],
    [SkillVfxKind.SUPPORT_OVERCLOCK]: [colors.chrome, colors.mana],
    [SkillVfxKind.MANA_RAMPAGE]: [colors.mana, "#A78BFA"],
    [SkillVfxKind.AEGIS_BASTION]: [colors.shield, colors.chrome],
    [SkillVfxKind.ARCANE_ENCHANT]: [colors.credits, "#A78BFA"],
    [SkillVfxKind.PHOENIX_PROTOCOL]: [colors.credits, colors.danger],
    [SkillVfxKind.VOID_PULSE]: ["#A78BFA", colors.diamonds],
  };
  const [primary, secondary] = colorsByKind[kind] ?? [colors.chrome, colors.textPrimary];
  const isAoe = kind === SkillVfxKind.VOID_PULSE || kind === SkillVfxKind.MANA_RAMPAGE || kind === SkillVfxKind.ARCANE_ENCHANT;
  const fxItem = new StageSkillFx(
    kind,
    heroXNorm, heroYNorm,
    isAoe ? enemyXNorm : heroXNorm,
    isAoe ? enemyYNorm : heroYNorm,
    primary, secondary,
  );
  fxItem.duration = 0.78;
  capPush(fx.skillFx, fxItem, StageFxBudget.MAX_SKILL_FX);
}

export function spawnLootDropFx(fx: StageFxStore, kind: LootDropKind, xNorm: number, yNorm: number): void {
  const color = kind === LootDropKind.CREDIT ? colors.credits : kind === LootDropKind.XP ? colors.success : colors.diamonds;
  const vx = (((fx.lootDrops.length * 37) % 11) - 5) * 0.018;
  const drop = new StageLootDropFx(kind, xNorm, yNorm, vx, -0.2, color);
  capPush(fx.lootDrops, drop, StageFxBudget.MAX_LOOT_DROPS);
}

export function spawnEnemyDeathFx(
  fx: StageFxStore, visual: MonsterVisualSpec, isBoss: boolean, enemyXNorm: number, enemyGroundYNorm: number,
): void {
  const tint = monsterTintColor(visual.archetype, isBoss);
  const ghost = new EnemyDeathGhost(visual.archetype, isBoss, enemyXNorm, visual.scaleMultiplier, visual.hovers, tint);
  capPush(fx.ghosts, ghost, StageFxBudget.MAX_DEATH_GHOSTS);
  const decal = new StageGroundDecal(enemyXNorm, tint, isBoss);
  capPush(fx.decals, decal, StageFxBudget.MAX_GROUND_DECALS);
  spawnRingFx(fx, enemyXNorm, enemyGroundYNorm, tint, isBoss ? 56 : 36, 0.42);
  spawnLootDropFx(fx, LootDropKind.CREDIT, enemyXNorm, enemyGroundYNorm - 0.22);
  spawnLootDropFx(fx, LootDropKind.XP, enemyXNorm - 0.03, enemyGroundYNorm - 0.2);
  if (isBoss) spawnLootDropFx(fx, LootDropKind.SHARD, enemyXNorm + 0.03, enemyGroundYNorm - 0.22);
}

/** Spawn the hero's basic-attack visual for the current weapon stance. */
export function spawnHeroBasicAttackFx(
  fx: StageFxStore, stance: HeroWeaponStance, heroXNorm: number, heroYNorm: number,
  enemyXNorm: number, enemyYNorm: number, isCrit: boolean, color = colors.chrome,
): void {
  if (stance === HeroWeaponStance.RIFLE || stance === HeroWeaponStance.MINIGUN) {
    spawnBoltFx(fx, heroXNorm + 0.07, heroYNorm - 0.06, enemyXNorm, enemyYNorm, color, isCrit);
    spawnRingFx(fx, enemyXNorm, enemyYNorm, color, isCrit ? 22 : 14, 0.2);
  } else {
    spawnSlashFx(fx, enemyXNorm - 0.03, enemyYNorm, isCrit ? colors.credits : color, isCrit);
    spawnSlashFx(fx, enemyXNorm - 0.03, enemyYNorm, colors.textPrimary, false, 30);
  }
  if (isCrit) spawnRingFx(fx, enemyXNorm, enemyYNorm, colors.credits, 38, 0.32);
}

export const fxAlpha = rgba;
