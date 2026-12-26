import { soundSynthRenderBuffer } from "./SoundSynth";
export function audioEngineDefaultState() {
    return {
        enabled: false,
        masterPct: 100,
        sfxPct: 100,
        celebrations: true,
    };
}
function clampPct(pct) {
    return Math.max(0, Math.min(100, pct)) / 100;
}
export function audioEngineEffectiveAmplitude(state) {
    // Kotlin AudioEngine: celebrationsEnabled only mutes SoundEffect.CELEBRATION.
    // Regular effects still play when celebration sounds are off.
    const master = clampPct(state.masterPct);
    const sfx = clampPct(state.sfxPct);
    if (!state.enabled)
        return 0;
    return master * sfx;
}
export function audioEngineCanPlayEffect(state, effectEnabled, isCelebration) {
    if (!state.enabled)
        return false;
    if (!effectEnabled)
        return false;
    if (isCelebration && !state.celebrations)
        return false;
    return audioEngineEffectiveAmplitude(state) > 0.001;
}
export function audioEngineSetMix(state, enabled, masterPct, sfxPct, celebrations) {
    return {
        ...state,
        enabled,
        masterPct: Math.max(0, Math.min(100, masterPct)),
        sfxPct: Math.max(0, Math.min(100, sfxPct)),
        celebrations,
    };
}
const SAMPLE_RATE = 32000;
let audioCtx = null;
const renderedPcm = new Map();
const audioBufferCache = new WeakMap();
const lastPlayedAt = new Map();
const MIN_REPLAY_MS = 25;
function ensureContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => { });
    }
    return audioCtx;
}
/** Play a one-shot sound effect through the Web Audio API. No-op when audio is disabled or muted. */
export function playSound(state, effect, effectEnabled = true, isCelebration = false) {
    if (!audioEngineCanPlayEffect(state, effectEnabled, isCelebration))
        return;
    const amplitude = audioEngineEffectiveAmplitude(state);
    if (amplitude <= 0)
        return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const prev = lastPlayedAt.get(effect) ?? 0;
    if (now - prev < MIN_REPLAY_MS)
        return;
    lastPlayedAt.set(effect, now);
    let pcm = renderedPcm.get(effect);
    if (!pcm) {
        const rendered = soundSynthRenderBuffer(effect);
        if (!rendered)
            return;
        pcm = rendered;
        renderedPcm.set(effect, pcm);
    }
    try {
        const ctx = ensureContext();
        let buffers = audioBufferCache.get(ctx);
        if (!buffers) {
            buffers = new Map();
            audioBufferCache.set(ctx, buffers);
        }
        let audioBuffer = buffers.get(effect);
        if (!audioBuffer) {
            audioBuffer = ctx.createBuffer(1, pcm.length, SAMPLE_RATE);
            audioBuffer.getChannelData(0).set(pcm);
            buffers.set(effect, audioBuffer);
        }
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        const gain = ctx.createGain();
        gain.gain.value = amplitude;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start(ctx.currentTime);
    }
    catch {
        // Silently ignore audio errors (e.g., browser blocked autoplay).
    }
}
export const AUDIO_ENGINE_CLASS = "audio-engine";
export const AUDIO_MIX_CLASS = "audio-mix";
