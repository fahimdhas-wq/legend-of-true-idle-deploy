// HeroModularAtlases.ts — TS port of Kotlin ui/stage/HeroModularAtlases.kt.
// Hero showcase motion (breathing + weapon attack preview) and atlas descriptors.

import { HeroWeaponStance } from "./SpriteClip";

export interface HeroShowcaseMotion {
  dx: number;
  dy: number;
  rotDeg: number;
  scaleX: number;
  scaleY: number;
}

const IDLE_MOTION: HeroShowcaseMotion = { dx: 0, dy: 0, rotDeg: 0, scaleX: 1, scaleY: 1 };

/** Kotlin computeHeroShowcaseMotion: idle breathing + stance-specific attack preview. */
export function computeHeroShowcaseMotion(
  stance: HeroWeaponStance,
  previewTimeLeft: number,
  previewDurationSec: number,
  ambientSeconds: number,
  reducedMotion: boolean,
  oneDpPx: number,
): HeroShowcaseMotion {
  if (reducedMotion) return { ...IDLE_MOTION };
  if (previewTimeLeft <= 0) {
    const breath = Math.sin(ambientSeconds * 3.8);
    return {
      dx: 0,
      dy: -1.2 * oneDpPx * (0.5 + 0.5 * breath),
      rotDeg: 0,
      scaleX: 1 - 0.012 * breath,
      scaleY: 1 + 0.020 * breath,
    };
  }
  const p = Math.max(0, Math.min(1, 1 - previewTimeLeft / Math.max(0.01, previewDurationSec)));
  if (p < 0.24) {
    const coil = Math.sin((p / 0.24) * (Math.PI * 0.5));
    return {
      dx: -4 * oneDpPx * coil,
      dy: 0,
      rotDeg: -4.5 * coil,
      scaleX: 1 - 0.04 * coil,
      scaleY: 1 + 0.04 * coil,
    };
  }
  if (p < 0.76) {
    const atkP = Math.max(0, Math.min(1, (p - 0.24) / 0.52));
    const snap = Math.sin(atkP * Math.PI);
    switch (stance) {
      case HeroWeaponStance.DAGGER:
      case HeroWeaponStance.UNARMED:
        return {
          dx: 12 * oneDpPx * snap,
          dy: 0,
          rotDeg: 8.0 * snap,
          scaleX: 1 + 0.07 * snap,
          scaleY: 1 - 0.05 * snap,
        };
      case HeroWeaponStance.RIFLE: {
        const kick = Math.max(0, Math.min(1, 1 - atkP));
        return { dx: -3 * oneDpPx * kick, dy: 0, rotDeg: -4.0 * kick, scaleX: 1, scaleY: 1 };
      }
      case HeroWeaponStance.MINIGUN:
        return {
          dx: (-2 + Math.sin(ambientSeconds * 48) * 1.4) * oneDpPx,
          dy: 0,
          rotDeg: 2.8 + Math.sin(ambientSeconds * 48),
          scaleX: 1,
          scaleY: 1,
        };
      default:
        return { ...IDLE_MOTION };
    }
  }
  if (p < 0.90) {
    const ease = 1 - Math.max(0, Math.min(1, (p - 0.76) / 0.14));
    return { dx: 3 * oneDpPx * ease, dy: 0, rotDeg: 2.0 * ease, scaleX: 1, scaleY: 1 };
  }
  return { ...IDLE_MOTION };
}

/** Atlas layer descriptor for the single-pose Black Nano Suit hero rendering. */
export interface HeroModularAtlasDescriptor {
  nanoSuitBase: string;
  armoredSlotRows: { visor: number; vest: number; grips: number; pants: number; boots: number; duster: number; rig: number; nodeI: number; nodeII: number; nodeIII: number };
  gripFrames: { melee: [number, number]; rifle: [number, number] };
}

export const HERO_MODULAR_ATLAS: HeroModularAtlasDescriptor = {
  nanoSuitBase: "img_hero_nano_suit_base.png",
  armoredSlotRows: { visor: 0, vest: 1, grips: 2, pants: 3, boots: 4, duster: 5, rig: 6, nodeI: 7, nodeII: 8, nodeIII: 9 },
  gripFrames: { melee: [0, 3], rifle: [4, 7] },
};

/** Deterministic stance from the active weapon slot. */
export function heroWeaponStanceForSlot(slot: string | null | undefined): HeroWeaponStance {
  switch ((slot ?? "").toLowerCase()) {
    case "rifle": return HeroWeaponStance.RIFLE;
    case "blade": return HeroWeaponStance.DAGGER;
    case "sidearm": return HeroWeaponStance.MINIGUN;
    default: return HeroWeaponStance.UNARMED;
  }
}
