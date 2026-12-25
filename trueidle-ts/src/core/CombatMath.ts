// core/CombatMath.ts — damage maths (single source of truth)

import { Beast, BeastTamingState, NecromancyState, Minion, Monster, GameState } from "../model/GameState";

export interface Derived {
  str: number; intVal: number; vit: number; luck: number;
  atkSpeed: number; maxHp: number; maxShield: number; maxMana: number;
  weaponDmg: number; armorDef: number;
  lootChance: number; tameChance: number; smiteBonus: number;
  ringBonus: number; dmgMultiplier: number; critChance: number; critDamage: number;
  xpGain: number; physicalDamage: number; gearScore: number;
  healthRegen: number; shieldRegen: number; manaRegen: number;
  damageReduction: number; lifesteal: number; healBoost: number;
  struggleAtkBonus: number;
}

export const ARMOR_K = 100.0;

export function mitigation(armor: number): number {
  return ARMOR_K / (ARMOR_K + Math.max(0, armor));
}

export function heroDps(d: Derived): number {
  const base = (d.str * 1.2 + d.weaponDmg + d.ringBonus + d.smiteBonus + (d.struggleAtkBonus || 0)) * d.atkSpeed * d.dmgMultiplier;
  return base * critMultiplier(d.critChance, d.critDamage);
}

export function critMultiplier(critChance: number, critDamage: number): number {
  return 1.0 + Math.max(0, Math.min(1, critChance)) * Math.max(0, critDamage - 1.0);
}

export function heroHitDamage(d: Derived): number {
  return heroDps(d) / Math.max(1e-6, d.atkSpeed);
}

export function beastDps(b: Beast): number {
  return b.dps * b.rank * (1.0 + (b.stars - 1) * 0.25);
}

export function ferocityMultiplier(b: BeastTamingState): number {
  const rank = b.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
  return 1.0 + 0.15 * rank;
}

export function beastDpsTaming(b: BeastTamingState): number {
  return b.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocityMultiplier(b);
}

export function minionDps(m: Minion): number {
  return m.dps * m.count * (1.0 + (m.lvl - 1) * 0.2);
}

export function graveMomentum(n: NecromancyState): number {
  const rank = n.upgrades.find(u => u.id === "necro_dps")?.rank ?? 0;
  return 1.0 + 0.10 * rank;
}

export function armyDps(n: NecromancyState): number {
  return n.army.reduce((acc, m) => acc + minionDps(m), 0) * graveMomentum(n);
}

export function supportMultiplier(s: GameState): number {
  return s.talent.activeTalents.some(t => t.id === "support_overclock" && t.isActive) ? 3.0 : 1.0;
}

export function totalDps(s: GameState, d: Derived): number {
  const minionMultiplier = supportMultiplier(s);
  return heroDps(d) + beastDpsTaming(s.beasts) * minionMultiplier + armyDps(s.necro) * minionMultiplier;
}

export function totalDpsLite(
  beasts: BeastTamingState,
  necro: NecromancyState,
  supportOverclock: boolean,
  heroDpsValue: number
): number {
  const minionMultiplier = supportOverclock ? 3.0 : 1.0;
  const ferocityRank = beasts.upgrades.find(u => u.id === "beast_ferocity")?.rank ?? 0;
  const ferocity = 1.0 + 0.15 * ferocityRank;
  return heroDpsValue + (beasts.beasts.reduce((acc, beast) => acc + beastDps(beast), 0) * ferocity + armyDps(necro)) * minionMultiplier;
}

export function playerPower(d: Derived, totalDps: number): number {
  return Math.max(0, totalDps) * Math.max(1.0, d.maxHp + d.maxShield);
}

export function playerPowerState(s: GameState, d: Derived): number {
  return playerPower(d, totalDps(s, d));
}

export function aegisReduction(essence: { aegisActive: boolean; upgrades: { id: string; rank: number }[] }): number {
  if (!essence.aegisActive) return 0.0;
  const rank = essence.upgrades.find(u => u.id === "essence_shield")?.rank ?? 0;
  return Math.max(0, Math.min(0.80, 0.2 * (1.0 + 0.20 * rank)));
}

export function minionSoakReduction(soak: number, rank: number): number {
  if (soak <= 0) return 0.0;
  return Math.min(0.5, (soak / (soak + 100.0)) * (1.0 + 0.2 * rank));
}

export function incomingPerSec(m: Monster, d: Derived, aegisReduction: number = 0.0): number {
  const raw = m.damage * (1.0 - Math.max(0, Math.min(0.9, aegisReduction))) * (1.0 - Math.max(0, Math.min(0.9, d.damageReduction)));
  return Math.max(1.0, raw - d.armorDef * 0.3);
}
