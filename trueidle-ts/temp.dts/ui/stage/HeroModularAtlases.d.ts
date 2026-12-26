import { HeroWeaponStance } from "./SpriteClip";
export interface HeroShowcaseMotion {
    dx: number;
    dy: number;
    rotDeg: number;
    scaleX: number;
    scaleY: number;
}
/** Kotlin computeHeroShowcaseMotion: idle breathing + stance-specific attack preview. */
export declare function computeHeroShowcaseMotion(stance: HeroWeaponStance, previewTimeLeft: number, previewDurationSec: number, ambientSeconds: number, reducedMotion: boolean, oneDpPx: number): HeroShowcaseMotion;
/** Atlas layer descriptor for the single-pose Black Nano Suit hero rendering. */
export interface HeroModularAtlasDescriptor {
    nanoSuitBase: string;
    armoredSlotRows: {
        visor: number;
        vest: number;
        grips: number;
        pants: number;
        boots: number;
        duster: number;
        rig: number;
        nodeI: number;
        nodeII: number;
        nodeIII: number;
    };
    gripFrames: {
        melee: [number, number];
        rifle: [number, number];
    };
}
export declare const HERO_MODULAR_ATLAS: HeroModularAtlasDescriptor;
/** Deterministic stance from the active weapon slot. */
export declare function heroWeaponStanceForSlot(slot: string | null | undefined): HeroWeaponStance;
