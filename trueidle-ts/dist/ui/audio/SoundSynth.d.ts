import { SoundEffectTag } from "./SoundEffect";
export declare const SynthVoices: {
    sweepClick(opts: {
        durationSec: number;
        startFreq: number;
        endFreq: number;
        harmonicMix: number;
        noiseMix: number;
        noiseDecay: number;
        seed: number;
    }): number[];
    multiPulse(opts: {
        durationSec: number;
        notes: number[];
        overtone: number;
    }): number[];
    arpeggio(opts: {
        durationSec: number;
        notes: number[];
        sparkleMix: number;
        tailFactor: number;
    }): number[];
    mechanicalLatch(opts: {
        durationSec: number;
        bodyFreq: number;
        latchFreq: number;
        seed: number;
    }): number[];
    doubleDetent(opts: {
        durationSec: number;
        freqA: number;
        freqB: number;
    }): number[];
};
export declare const SynthCraft: {
    harvestPluck(seed: number): number[];
    mineStrike(seed: number): number[];
    forgeAnvil(durationSec: number, strikeCount: number, seed: number): number[];
    alchemyBubble(durationSec: number, seed: number): number[];
    alchemyBatch(seed: number): number[];
    beastFuse(): number[];
    boneShatter(seed: number): number[];
    necroSummon(seed: number): number[];
    trainingPulse(pulseCount: number, seed: number): number[];
    slayerReroll(seed: number): number[];
    slayerComplete(): number[];
    talentActivate(seed: number): number[];
    render(effect: SoundEffectTag): number[] | null;
};
export declare const SynthSkills: {
    skillBerserk(seed: number): number[];
    skillNaniteHeal(seed: number): number[];
    skillOverclock(seed: number): number[];
    skillManaRampage(seed: number): number[];
    skillAegisBastion(seed: number): number[];
    skillArcaneEnchant(seed: number): number[];
    skillPhoenixProtocol(seed: number): number[];
    skillVoidPulse(seed: number): number[];
    render(effect: SoundEffectTag): number[] | null;
};
export declare const SynthArsenal: {
    mergeGear(seed: number): number[];
    dismantleGear(seed: number): number[];
    coinCascade(): number[];
    equipArmorClamp(seed: number): number[];
    unequipRelease(seed: number): number[];
    weaponSwap(seed: number): number[];
    devTerminal(): number[];
    render(effect: SoundEffectTag): number[] | null;
};
export declare const SynthShell: {
    render(effect: SoundEffectTag): number[] | null;
};
export declare const SynthCombat: {
    weaponSlash(freq: number, dur: number, seed: number, isDagger: boolean): number[];
    rifleShot(seed: number): number[];
    weaponReload(seed: number): number[];
    critImpact(seed: number): number[];
    shieldImpact(seed: number): number[];
    monsterStrike(seed: number): number[];
    enemyKill(seed: number): number[];
    render(effect: SoundEffectTag): number[] | null;
};
/** Returns a PCM16 ShortArray-style buffer (values in [-32768, 32767]) for the effect, or null. */
export declare function soundSynthRenderPcm(effect: SoundEffectTag): number[] | null;
/** Returns a Float32 mono buffer (normalized -1..1) for the effect, or null. */
export declare function soundSynthRenderBuffer(effect: SoundEffectTag): Float32Array | null;
export declare const SOUND_SYNTH_CLASS = "sound-synth";
export type SynthDomain = "shell" | "combat" | "craft" | "skills" | "arsenal";
export declare function soundSynthDomainForEffect(effect: SoundEffectTag): SynthDomain;
export declare function soundSynthHasRecipe(effect: SoundEffectTag): boolean;
