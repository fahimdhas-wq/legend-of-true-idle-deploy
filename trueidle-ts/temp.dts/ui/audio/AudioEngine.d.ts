import { SoundEffectTag } from "./SoundEffect";
export interface AudioEngineState {
    enabled: boolean;
    masterPct: number;
    sfxPct: number;
    celebrations: boolean;
}
export declare function audioEngineDefaultState(): AudioEngineState;
export declare function audioEngineEffectiveAmplitude(state: AudioEngineState): number;
export declare function audioEngineCanPlayEffect(state: AudioEngineState, effectEnabled: boolean, isCelebration: boolean): boolean;
export declare function audioEngineSetMix(state: AudioEngineState, enabled: boolean, masterPct: number, sfxPct: number, celebrations: boolean): AudioEngineState;
/** Play a one-shot sound effect through the Web Audio API. No-op when audio is disabled or muted. */
export declare function playSound(state: AudioEngineState, effect: SoundEffectTag, effectEnabled?: boolean, isCelebration?: boolean): void;
export declare const AUDIO_ENGINE_CLASS = "audio-engine";
export declare const AUDIO_MIX_CLASS = "audio-mix";
