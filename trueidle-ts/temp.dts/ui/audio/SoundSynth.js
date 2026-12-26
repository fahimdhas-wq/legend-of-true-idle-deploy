const SAMPLE_RATE = 32000;
const TWO_PI = 2.0 * Math.PI;
const PEAK_CEILING = 0.80;
const SHORT_MAX = 32767;
function createDeterministicNoise(seed) {
    let state = seed === 0 ? 0x6D2B79F5 >>> 0 : seed >>> 0;
    return {
        nextDouble() {
            let x = state >>> 0;
            x ^= (x << 13) >>> 0;
            x ^= (x >>> 17) >>> 0;
            x ^= (x << 5) >>> 0;
            state = x >>> 0;
            return ((x & 0x7FFFFFFF) / 0x7FFFFFFF) * 2.0 - 1.0;
        },
    };
}
function normalizeToPcm16(samples) {
    let maxMag = 0;
    for (const s of samples) {
        const m = Math.abs(s);
        if (m > maxMag)
            maxMag = m;
    }
    const gain = maxMag > PEAK_CEILING ? PEAK_CEILING / maxMag : 1.0;
    const out = new Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
        let scaled = Math.round(samples[i] * gain * SHORT_MAX);
        if (scaled < -SHORT_MAX)
            scaled = -SHORT_MAX;
        if (scaled > SHORT_MAX)
            scaled = SHORT_MAX;
        out[i] = scaled;
    }
    return out;
}
function clampIndex(i, lastIndex) {
    return Math.max(0, Math.min(lastIndex, i));
}
export const SynthVoices = {
    sweepClick(opts) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * opts.durationSec));
        const out = new Array(n);
        const rng = createDeterministicNoise(opts.seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const freq = opts.startFreq + (opts.endFreq - opts.startFreq) * p;
            const env = (1 - p) * (1 - p);
            phase += TWO_PI * freq / SAMPLE_RATE;
            const tone = Math.sin(phase) + opts.harmonicMix * Math.sin(phase * 2);
            const noise = rng.nextDouble() * Math.exp(-opts.noiseDecay * t) * opts.noiseMix;
            out[i] = (tone * env * 0.55) + noise;
        }
        return out;
    },
    multiPulse(opts) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * opts.durationSec));
        const out = new Array(n);
        const step = Math.max(1, Math.floor(n / opts.notes.length));
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const idx = clampIndex(Math.floor(i / step), opts.notes.length - 1);
            const localP = (i % step) / step;
            const freq = opts.notes[idx];
            const env = (1 - localP) * (1 - localP * 0.35);
            phase += TWO_PI * freq / SAMPLE_RATE;
            out[i] = (Math.sin(phase) + opts.overtone * Math.sin(phase * 2)) * env * 0.52;
        }
        return out;
    },
    arpeggio(opts) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * opts.durationSec));
        const out = new Array(n);
        const step = Math.max(1, Math.floor(n / opts.notes.length));
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const idx = clampIndex(Math.floor(i / step), opts.notes.length - 1);
            const noteP = (i % step) / step;
            const globalP = i / n;
            const freq = opts.notes[idx];
            const env = (1 - noteP * opts.tailFactor) * (1 - globalP * 0.35);
            phase += TWO_PI * freq / SAMPLE_RATE;
            const wave = Math.sin(phase) * (1 - opts.sparkleMix) + Math.sin(phase * 2) * opts.sparkleMix;
            out[i] = wave * env * 0.62;
        }
        return out;
    },
    mechanicalLatch(opts) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * opts.durationSec));
        const out = new Array(n);
        const rng = createDeterministicNoise(opts.seed);
        const split = Math.max(1, Math.floor(n * 0.42));
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            if (i < split) {
                const p = i / split;
                const env = Math.exp(-8 * p) * (1 - p);
                const body = Math.sin(TWO_PI * opts.bodyFreq * t) + 0.45 * Math.sin(TWO_PI * opts.bodyFreq * 2.3 * t);
                const click = rng.nextDouble() * 0.25 * Math.exp(-60 * t);
                out[i] = body * env * 0.55 + click;
            }
            else {
                const lt = (i - split) / SAMPLE_RATE;
                const lp = (i - split) / Math.max(1, n - split);
                const env = Math.exp(-5 * lp) * (1 - lp);
                const ping = Math.sin(TWO_PI * opts.latchFreq * lt) + 0.3 * Math.sin(TWO_PI * opts.latchFreq * 1.5 * lt);
                out[i] = ping * env * 0.5;
            }
        }
        return out;
    },
    doubleDetent(opts) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * opts.durationSec));
        const out = new Array(n);
        const half = Math.floor(n / 2);
        for (let i = 0; i < n; i++) {
            const isSecond = i >= half;
            const localP = isSecond ? (i - half) / Math.max(1, n - half) : i / Math.max(1, half);
            const freq = isSecond ? opts.freqB : opts.freqA;
            const env = Math.exp(-5.5 * localP) * (1 - localP);
            const t = i / SAMPLE_RATE;
            out[i] = (Math.sin(TWO_PI * freq * t) * 0.8 + Math.sin(TWO_PI * freq * 2 * t) * 0.2) * env * 0.52;
        }
        return out;
    },
};
export const SynthCraft = {
    harvestPluck(seed) {
        const n = Math.round(SAMPLE_RATE * 0.068);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const freq = 510 + 270 * (1 - Math.exp(-10 * p));
            phase += TWO_PI * freq / SAMPLE_RATE;
            const env = Math.exp(-5 * p) * (1 - p * 0.3);
            const woodySnap = rng.nextDouble() * Math.exp(-90 * t) * 0.18;
            const wave = Math.sin(phase) * 0.72 + Math.sin(phase * 2) * 0.22 + Math.sin(phase * 3) * 0.06;
            out[i] = wave * env * 0.62 + woodySnap;
        }
        return out;
    },
    mineStrike(seed) {
        const n = Math.round(SAMPLE_RATE * 0.088);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const mod = Math.sin(TWO_PI * 1120 * t) * Math.exp(-12 * p) * 2.2;
            const ring1 = Math.sin(TWO_PI * 1760 * t + mod) * Math.exp(-6.5 * p);
            const ring2 = Math.sin(TWO_PI * 2840 * t) * Math.exp(-9.5 * p) * 0.45;
            const chipNoise = rng.nextDouble() * Math.exp(-75 * t) * 0.35;
            out[i] = ((ring1 + ring2) * 0.42 + chipNoise) * (1 - p * 0.2);
        }
        return out;
    },
    forgeAnvil(durationSec, strikeCount, seed) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * durationSec));
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const strikeSpan = Math.max(1, Math.floor(n / strikeCount));
        for (let i = 0; i < n; i++) {
            const sIdx = Math.min(Math.floor(i / strikeSpan), strikeCount - 1);
            const localI = i - sIdx * strikeSpan;
            const lt = localI / SAMPLE_RATE;
            const lp = localI / strikeSpan;
            const pitchMult = 1 + sIdx * 0.12;
            const bell = Math.sin(TWO_PI * 840 * pitchMult * lt) * Math.exp(-4.5 * lp) +
                0.55 * Math.sin(TWO_PI * 1340 * pitchMult * lt) * Math.exp(-6.5 * lp) +
                0.35 * Math.sin(TWO_PI * 2190 * pitchMult * lt) * Math.exp(-9 * lp);
            const impact = Math.sin(TWO_PI * (180 - 90 * lp) * lt) * Math.exp(-20 * lp) * 0.65;
            const steam = rng.nextDouble() * Math.exp(-8 * (i / n)) * 0.14;
            out[i] = (bell * 0.32 + impact * 0.42 + steam) * (1 - (i / n) * 0.25);
        }
        return out;
    },
    alchemyBubble(durationSec, seed) {
        const n = Math.max(1, Math.round(SAMPLE_RATE * durationSec));
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const lfo = Math.sin(TWO_PI * 34 * t) * 140;
            const freq = 480 + 520 * p + lfo;
            phase += TWO_PI * freq / SAMPLE_RATE;
            const glassPing = Math.sin(TWO_PI * 2480 * t) * Math.exp(-14 * p) * 0.28;
            const env = Math.sin(Math.PI * (p * 0.9 + 0.05)) * (1 - p * 0.35);
            const shimmer = rng.nextDouble() * Math.exp(-12 * p) * 0.08;
            out[i] = Math.sin(phase) * env * 0.48 + glassPing + shimmer;
        }
        return out;
    },
    alchemyBatch(seed) {
        const n = Math.round(SAMPLE_RATE * 0.15);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        const notes = [523.25, 659.25, 987.77];
        const step = Math.floor(n / notes.length);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const idx = clampIndex(Math.floor(i / step), notes.length - 1);
            const lfo = Math.sin(TWO_PI * 38 * t) * 110;
            phase += TWO_PI * (notes[idx] + lfo) / SAMPLE_RATE;
            const bubble = Math.sin(phase) * 0.5 + Math.sin(phase * 2) * 0.2;
            const env = (1 - p * 0.45) * Math.sin(Math.PI * (p * 0.9 + 0.05));
            const fizz = rng.nextDouble() * Math.exp(-5 * p) * 0.1;
            out[i] = bubble * env + fizz;
        }
        return out;
    },
    beastFuse() {
        const n = Math.round(SAMPLE_RATE * 0.135);
        const out = new Array(n);
        let phaseA = 0;
        let phaseB = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const freqA = 330 + 330 * p;
            const freqB = 660 + 330 * p;
            phaseA += TWO_PI * freqA / SAMPLE_RATE;
            phaseB += TWO_PI * freqB / SAMPLE_RATE;
            const env = Math.sin(Math.PI * (p * 0.88 + 0.06)) * (1 - p * 0.3);
            out[i] = (Math.sin(phaseA) * 0.45 + Math.sin(phaseB) * 0.4) * env;
        }
        return out;
    },
    boneShatter(seed) {
        const n = Math.round(SAMPLE_RATE * 0.105);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const clack1 = Math.sin(TWO_PI * 680 * t) * Math.exp(-14 * p);
            const delayed = Math.max(0, t - 0.015);
            const clack2 = Math.sin(TWO_PI * 1140 * delayed) * (t > 0.015 ? Math.exp(-16 * p) : 0) * 0.7;
            const dust = rng.nextDouble() * Math.exp(-10 * p) * 0.2;
            out[i] = (clack1 * 0.45 + clack2 * 0.4 + dust) * (1 - p * 0.2);
        }
        return out;
    },
    necroSummon(seed) {
        const n = Math.round(SAMPLE_RATE * 0.13);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const freq = 135 + 190 * p;
            phase += TWO_PI * freq / SAMPLE_RATE;
            const sub = Math.sin(phase) * 0.55 + Math.sin(phase * 1.5) * 0.28;
            const rattleEnv = (0.5 + 0.5 * Math.sin(TWO_PI * 32 * t)) * Math.exp(-7 * p);
            const bone = Math.sin(TWO_PI * 920 * t) * rattleEnv * 0.28 + rng.nextDouble() * rattleEnv * 0.16;
            const env = Math.sin(Math.PI * (p * 0.92 + 0.04)) * (1 - p * 0.25);
            out[i] = sub * env + bone;
        }
        return out;
    },
    trainingPulse(pulseCount, seed) {
        const dur = pulseCount > 1 ? 0.115 : 0.064;
        const n = Math.round(SAMPLE_RATE * dur);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const step = Math.max(1, Math.floor(n / pulseCount));
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const idx = clampIndex(Math.floor(i / step), pulseCount - 1);
            const lp = (i % step) / step;
            const freq = (240 + 360 * (1 - lp)) * (1 + idx * 0.18);
            phase += TWO_PI * freq / SAMPLE_RATE;
            const env = Math.exp(-4.5 * lp) * (1 - lp * 0.4);
            const snap = rng.nextDouble() * Math.exp(-30 * lp) * 0.14;
            out[i] = (Math.sin(phase) * 0.55 + Math.sin(phase * 2) * 0.22) * env + snap;
        }
        return out;
    },
    slayerReroll(seed) {
        const n = Math.round(SAMPLE_RATE * 0.088);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const ticks = 3;
        const step = Math.floor(n / ticks);
        for (let i = 0; i < n; i++) {
            const idx = clampIndex(Math.floor(i / step), ticks - 1);
            const lp = (i % step) / step;
            const f = 540 + idx * 240;
            const t = (i % step) / SAMPLE_RATE;
            const env = Math.exp(-8 * lp) * (1 - lp);
            out[i] = (Math.sin(TWO_PI * f * t) * 0.5 + rng.nextDouble() * 0.18) * env;
        }
        return out;
    },
    slayerComplete() {
        const n = Math.round(SAMPLE_RATE * 0.125);
        const out = new Array(n);
        const split = Math.floor(n * 0.35);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const punch = i < split ? Math.sin(TWO_PI * (220 - 110 * (i / split)) * t) * 0.6 : 0;
            const chime = Math.sin(TWO_PI * 1046.5 * t) * 0.35 + Math.sin(TWO_PI * 2093 * t) * 0.25;
            const chimeEnv = Math.exp(-3.8 * p) * (1 - p * 0.3);
            out[i] = punch + chime * chimeEnv;
        }
        return out;
    },
    talentActivate(seed) {
        const n = Math.round(SAMPLE_RATE * 0.13);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const freq = 380 + 1320 * p * p;
            phase += TWO_PI * freq / SAMPLE_RATE;
            const env = Math.sin(Math.PI * (p * 0.9 + 0.05)) * (1 - p * 0.25);
            const plasma = rng.nextDouble() * Math.exp(-4 * p) * 0.14;
            out[i] = (Math.sin(phase) * 0.55 + Math.sin(phase * 1.5) * 0.25) * env + plasma;
        }
        return out;
    },
    render(effect) {
        switch (effect) {
            case "HARVEST_PLUCK": return SynthCraft.harvestPluck(301);
            case "HARVEST_AUTO_TOGGLE": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 440, endFreq: 720, harmonicMix: 0.16, noiseMix: 0.08, noiseDecay: 20, seed: 302 });
            case "MINE_STRIKE": return SynthCraft.mineStrike(303);
            case "MINE_AUTO_TOGGLE": return SynthVoices.mechanicalLatch({ durationSec: 0.062, bodyFreq: 195, latchFreq: 1040, seed: 304 });
            case "FORGE_HAMMER": return SynthCraft.forgeAnvil(0.13, 1, 401);
            case "FORGE_BATCH": return SynthCraft.forgeAnvil(0.18, 3, 402);
            case "ALCHEMY_BREW": return SynthCraft.alchemyBubble(0.12, 501);
            case "ALCHEMY_BATCH": return SynthCraft.alchemyBatch(502);
            case "BEAST_SELECT": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 460, endFreq: 690, harmonicMix: 0.28, noiseMix: 0.04, noiseDecay: 22, seed: 601 });
            case "BEAST_FUSE": return SynthCraft.beastFuse();
            case "BEAST_SALVAGE": return SynthCraft.boneShatter(603);
            case "NECRO_SUMMON": return SynthCraft.necroSummon(604);
            case "TRAINING_PULSE": return SynthCraft.trainingPulse(1, 701);
            case "TRAINING_BULK": return SynthCraft.trainingPulse(3, 702);
            case "UPGRADE_BUY": return SynthVoices.arpeggio({ durationSec: 0.078, notes: [783.99, 1174.66], sparkleMix: 0.24, tailFactor: 0.55 });
            case "SLAYER_REROLL": return SynthCraft.slayerReroll(704);
            case "SLAYER_AUTO_RUN": return SynthVoices.multiPulse({ durationSec: 0.08, notes: [1046.5, 1567.98], overtone: 0.2 });
            case "SLAYER_COMPLETE": return SynthCraft.slayerComplete();
            case "TALENT_ACTIVATE": return SynthCraft.talentActivate(707);
            case "TALENT_UPGRADE": return SynthVoices.arpeggio({ durationSec: 0.095, notes: [987.77, 1479.98], sparkleMix: 0.3, tailFactor: 0.5 });
            default: return null;
        }
    },
};
export const SynthSkills = {
    skillBerserk(seed) {
        const n = Math.round(SAMPLE_RATE * 0.175);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const freq = 140 + 340 * Math.sin(Math.PI * p * 0.65);
            phase += TWO_PI * freq / SAMPLE_RATE;
            const rawSaw = Math.sin(phase) + 0.55 * Math.sin(phase * 2) + 0.35 * Math.sin(phase * 3) + 0.22 * Math.sin(phase * 4);
            const driven = Math.tanh(rawSaw * 1.65);
            const subPunch = Math.sin(TWO_PI * (95 - 45 * p) * t) * Math.exp(-10 * p) * 0.55;
            const grit = rng.nextDouble() * Math.exp(-6 * p) * 0.24;
            const env = Math.sin(Math.PI * (p * 0.9 + 0.05)) * (1 - p * 0.2);
            out[i] = driven * env * 0.52 + subPunch + grit;
        }
        return out;
    },
    skillNaniteHeal(seed) {
        const n = Math.round(SAMPLE_RATE * 0.19);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const chord = [587.33, 880, 1174.66, 1760];
        let sweepPhase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            sweepPhase += TWO_PI * (520 + 980 * p) / SAMPLE_RATE;
            let chime = 0;
            for (let idx = 0; idx < chord.length; idx++) {
                const gate = Math.max(0, Math.min(1, (p - idx * 0.15) * 4));
                const decay = Math.exp(-3.6 * Math.max(0, p - idx * 0.15));
                chime += Math.sin(TWO_PI * chord[idx] * t) * gate * decay * 0.28;
            }
            const shimmer = rng.nextDouble() * Math.sin(Math.PI * p) * 0.08;
            out[i] = chime + Math.sin(sweepPhase) * Math.sin(Math.PI * p) * 0.22 + shimmer;
        }
        return out;
    },
    skillOverclock(seed) {
        const n = Math.round(SAMPLE_RATE * 0.165);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const step = Math.floor(n / 3);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const idx = clampIndex(Math.floor(i / step), 2);
            const lp = (i % step) / step;
            const p = i / n;
            const baseFreq = 680 + idx * 360 + 480 * lp;
            phase += TWO_PI * baseFreq / SAMPLE_RATE;
            const env = Math.exp(-4.8 * lp) * (1 - lp * 0.25);
            const turbine = Math.sin(phase) * 0.52 + 0.26 * Math.sin(phase * 2.5);
            const tick = rng.nextDouble() * Math.exp(-25 * lp) * 0.16;
            out[i] = (turbine * env + tick) * (1 - p * 0.15);
        }
        return out;
    },
    skillManaRampage(seed) {
        const n = Math.round(SAMPLE_RATE * 0.2);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const freq = 2200 * Math.exp(-2.4 * p) + 180;
            phase += TWO_PI * freq / SAMPLE_RATE;
            const fm = Math.sin(TWO_PI * 195 * t) * 2.4 * (1 - p * 0.5);
            const arc = Math.sin(phase + fm) * (1 - p * 0.35) * 0.5;
            const crackleGate = (Math.floor(i / 180) % 3) === 0 ? 1 : 0.35;
            const crackle = rng.nextDouble() * Math.exp(-4.5 * p) * crackleGate * 0.34;
            out[i] = arc + crackle;
        }
        return out;
    },
    skillAegisBastion(seed) {
        const n = Math.round(SAMPLE_RATE * 0.195);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const attack = Math.max(0, Math.min(1, p * 14));
            const gong = Math.sin(TWO_PI * 220 * t) * Math.exp(-5 * p) * 0.55 + Math.sin(TWO_PI * 330 * t) * Math.exp(-3.5 * p) * 0.35;
            const barrierHum = (Math.sin(TWO_PI * 440 * t) + 0.3 * Math.sin(TWO_PI * 880 * t)) * attack * (1 - p * 0.45) * 0.35;
            const snap = rng.nextDouble() * Math.exp(-36 * p) * 0.25;
            out[i] = gong + barrierHum + snap;
        }
        return out;
    },
    skillArcaneEnchant(seed) {
        const n = Math.round(SAMPLE_RATE * 0.18);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const mod = Math.sin(TWO_PI * 740 * t) * Math.exp(-4 * p) * 1.8;
            const bellA = Math.sin(TWO_PI * 987.77 * t + mod) * Math.exp(-3.2 * p);
            const bellB = Math.sin(TWO_PI * 1479.98 * t - mod * 0.5) * Math.exp(-4.2 * p) * 0.7;
            const hp = Math.max(0, p - 0.18);
            const highPing = Math.sin(TWO_PI * 2960 * t) * Math.exp(-10 * hp) * (p > 0.18 ? 0.35 : 0);
            const dust = rng.nextDouble() * Math.exp(-12 * p) * 0.08;
            out[i] = (bellA + bellB) * 0.36 + highPing + dust;
        }
        return out;
    },
    skillPhoenixProtocol(seed) {
        const n = Math.round(SAMPLE_RATE * 0.24);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let filtered = 0;
        let sweepPhase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const alpha = 0.18 + 0.55 * p;
            filtered += alpha * (rng.nextDouble() - filtered);
            const flareEnv = Math.sin(Math.PI * (p * 0.85 + 0.05));
            sweepPhase += TWO_PI * (330 + 660 * p * p) / SAMPLE_RATE;
            const chord = Math.sin(TWO_PI * 523.25 * t) * 0.35 + Math.sin(TWO_PI * 783.99 * t) * 0.32 + Math.sin(TWO_PI * 1046.5 * t) * 0.28 * Math.max(0.2, p);
            out[i] = (filtered * 0.36 + Math.sin(sweepPhase) * 0.25 + chord * (1 - p * 0.28)) * flareEnv;
        }
        return out;
    },
    skillVoidPulse(seed) {
        const n = Math.round(SAMPLE_RATE * 0.23);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const snapIdx = Math.floor(n * 0.38);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            if (i < snapIdx) {
                const lp = i / snapIdx;
                const freq = 980 * (1 - lp * 0.82);
                phase += TWO_PI * freq / SAMPLE_RATE;
                const pull = (Math.sin(phase) * 0.45 + Math.sin(phase * 0.5) * 0.35) * lp;
                out[i] = pull;
            }
            else {
                const bp = (i - snapIdx) / Math.max(1, n - snapIdx);
                const boomFreq = 165 * Math.exp(-1.9 * bp) + 48;
                phase += TWO_PI * boomFreq / SAMPLE_RATE;
                const boom = Math.tanh(Math.sin(phase) * 1.4) * Math.exp(-3.4 * bp) * 0.72;
                const voidStatic = rng.nextDouble() * Math.exp(-7.5 * bp) * 0.36;
                out[i] = boom + voidStatic;
            }
        }
        return out;
    },
    render(effect) {
        switch (effect) {
            case "SKILL_BERSERK": return SynthSkills.skillBerserk(711);
            case "SKILL_NANITE_HEAL": return SynthSkills.skillNaniteHeal(712);
            case "SKILL_SUPPORT_OVERCLOCK": return SynthSkills.skillOverclock(713);
            case "SKILL_MANA_RAMPAGE": return SynthSkills.skillManaRampage(714);
            case "SKILL_AEGIS_BASTION": return SynthSkills.skillAegisBastion(715);
            case "SKILL_ARCANE_ENCHANT": return SynthSkills.skillArcaneEnchant(716);
            case "SKILL_PHOENIX_PROTOCOL": return SynthSkills.skillPhoenixProtocol(717);
            case "SKILL_VOID_PULSE": return SynthSkills.skillVoidPulse(718);
            default: return null;
        }
    },
};
export const SynthArsenal = {
    mergeGear(seed) {
        const n = Math.round(SAMPLE_RATE * 0.125);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const notes = [659.25, 987.77, 1318.51];
        const step = Math.floor(n / notes.length);
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const idx = clampIndex(Math.floor(i / step), notes.length - 1);
            phase += TWO_PI * notes[idx] / SAMPLE_RATE;
            const weld = rng.nextDouble() * Math.exp(-10 * p) * 0.16;
            const env = (1 - p * 0.4) * Math.sin(Math.PI * (p * 0.92 + 0.04));
            out[i] = (Math.sin(phase) * 0.52 + Math.sin(phase * 2) * 0.22) * env + weld;
        }
        return out;
    },
    dismantleGear(seed) {
        const n = Math.round(SAMPLE_RATE * 0.082);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const crunch = rng.nextDouble() * Math.exp(-12 * p) * 0.45;
            const clink = Math.sin(TWO_PI * 1180 * t) * Math.exp(-7.5 * p) * 0.35 + Math.sin(TWO_PI * 1790 * t) * Math.exp(-11 * p) * 0.2;
            out[i] = (crunch + clink) * (1 - p * 0.25);
        }
        return out;
    },
    coinCascade() {
        const n = Math.round(SAMPLE_RATE * 0.115);
        const out = new Array(n);
        const freqs = [2450, 2980, 3560];
        const step = Math.floor(n / freqs.length);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            let s = 0;
            for (let c = 0; c < freqs.length; c++) {
                const startSample = c * step;
                if (i >= startSample) {
                    const lt = (i - startSample) / SAMPLE_RATE;
                    const env = Math.exp(-35 * lt);
                    s += (Math.sin(TWO_PI * freqs[c] * lt) * 0.7 + Math.sin(TWO_PI * freqs[c] * 1.52 * lt) * 0.3) * env;
                }
            }
            out[i] = s * 0.4 * (1 - (i / n) * 0.2);
        }
        return out;
    },
    equipArmorClamp(seed) {
        const n = Math.round(SAMPLE_RATE * 0.112);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const split = Math.max(1, Math.floor(n * 0.36));
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            if (i < split) {
                const p = i / split;
                const env = Math.exp(-6.5 * p) * (1 - p * 0.4);
                const clamp = (Math.sin(TWO_PI * (260 - 90 * p) * t) * 0.65 + Math.sin(TWO_PI * 520 * t) * 0.3) * env;
                const click = rng.nextDouble() * Math.exp(-45 * t) * 0.28;
                out[i] = clamp * 0.58 + click;
            }
            else {
                const lt = (i - split) / SAMPLE_RATE;
                const lp = (i - split) / Math.max(1, n - split);
                const env = Math.exp(-4.2 * lp) * (1 - lp * 0.25);
                const lockTone = (Math.sin(TWO_PI * 880 * lt) * 0.55 + Math.sin(TWO_PI * 1318.5 * lt) * 0.45) * env;
                out[i] = lockTone * 0.52;
            }
        }
        return out;
    },
    unequipRelease(seed) {
        const n = Math.round(SAMPLE_RATE * 0.096);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        let filtered = 0;
        let phase = 0;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const freq = 1340 - 920 * p;
            phase += TWO_PI * freq / SAMPLE_RATE;
            filtered += 0.22 * (rng.nextDouble() - filtered);
            const latchHiss = filtered * Math.sin(Math.PI * (p * 0.8 + 0.05)) * Math.exp(-4 * p) * 0.36;
            const detachDrop = (Math.sin(phase) * 0.65 + Math.sin(phase * 1.5) * 0.22) * Math.exp(-3.5 * p) * 0.42;
            out[i] = latchHiss + detachDrop;
        }
        return out;
    },
    weaponSwap(seed) {
        const n = Math.round(SAMPLE_RATE * 0.08);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const lockPoint = Math.max(1, Math.floor(n * 0.52));
        let zipPhase = 0;
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            if (i < lockPoint) {
                const lp = i / lockPoint;
                zipPhase += TWO_PI * (520 + 740 * lp) / SAMPLE_RATE;
                const zip = Math.sin(zipPhase) * Math.sin(Math.PI * lp) * 0.38;
                const slideNoise = rng.nextDouble() * Math.sin(Math.PI * lp) * 0.16;
                out[i] = zip + slideNoise;
            }
            else {
                const lt = (i - lockPoint) / SAMPLE_RATE;
                const lp = (i - lockPoint) / Math.max(1, n - lockPoint);
                const env = Math.exp(-7.5 * lp) * (1 - lp * 0.3);
                const chamberLock = (Math.sin(TWO_PI * 1980 * lt) * 0.45 + Math.sin(TWO_PI * 410 * lt) * 0.45) * env;
                const clack = rng.nextDouble() * Math.exp(-40 * lt) * 0.25;
                out[i] = chamberLock + clack;
            }
        }
        return out;
    },
    devTerminal() {
        const n = Math.round(SAMPLE_RATE * 0.042);
        const out = new Array(n);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const f = p < 0.5 ? 1180 : 1580;
            const sq = Math.sin(TWO_PI * f * t) + 0.33 * Math.sin(TWO_PI * f * 3 * t);
            out[i] = sq * (1 - p) * 0.4;
        }
        return out;
    },
    render(effect) {
        switch (effect) {
            case "EQUIP_GEAR": return SynthArsenal.equipArmorClamp(801);
            case "UNEQUIP_GEAR": return SynthArsenal.unequipRelease(802);
            case "WEAPON_SWAP": return SynthArsenal.weaponSwap(809);
            case "MERGE_GEAR": return SynthArsenal.mergeGear(803);
            case "DISMANTLE_GEAR": return SynthArsenal.dismantleGear(804);
            case "SELL_COINS": return SynthArsenal.coinCascade();
            case "REWARD_CLAIM": return SynthVoices.arpeggio({ durationSec: 0.145, notes: [523.25, 659.25, 783.99, 1046.5], sparkleMix: 0.22, tailFactor: 0.45 });
            case "SETTING_TOGGLE": return SynthVoices.doubleDetent({ durationSec: 0.036, freqA: 780, freqB: 1080 });
            case "DEV_ACTION": return SynthArsenal.devTerminal();
            case "UI_TAP": return SynthVoices.sweepClick({ durationSec: 0.035, startFreq: 1900, endFreq: 900, harmonicMix: 0.1, noiseMix: 0.02, noiseDecay: 35, seed: 999 });
            default: return null;
        }
    },
};
export const SynthShell = {
    render(effect) {
        switch (effect) {
            case "NAV_COMBAT": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 520, endFreq: 780, harmonicMix: 0.2, noiseMix: 0.06, noiseDecay: 22, seed: 101 });
            case "NAV_TRAINING": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 470, endFreq: 710, harmonicMix: 0.22, noiseMix: 0.05, noiseDecay: 20, seed: 102 });
            case "NAV_CLASS": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 540, endFreq: 820, harmonicMix: 0.18, noiseMix: 0.07, noiseDecay: 24, seed: 103 });
            case "NAV_STATS": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 490, endFreq: 740, harmonicMix: 0.24, noiseMix: 0.05, noiseDecay: 21, seed: 104 });
            case "NAV_ARSENAL": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 510, endFreq: 770, harmonicMix: 0.2, noiseMix: 0.06, noiseDecay: 22, seed: 105 });
            case "NAV_SETTINGS": return SynthVoices.sweepClick({ durationSec: 0.052, startFreq: 460, endFreq: 700, harmonicMix: 0.26, noiseMix: 0.04, noiseDecay: 19, seed: 106 });
            case "CLASS_DRAWER_TOGGLE": return SynthVoices.sweepClick({ durationSec: 0.045, startFreq: 620, endFreq: 920, harmonicMix: 0.14, noiseMix: 0.05, noiseDecay: 28, seed: 111 });
            case "SUB_TAB_SWITCH": return SynthVoices.sweepClick({ durationSec: 0.048, startFreq: 560, endFreq: 760, harmonicMix: 0.18, noiseMix: 0.06, noiseDecay: 23, seed: 112 });
            case "FILTER_CHIP": return SynthVoices.sweepClick({ durationSec: 0.04, startFreq: 1100, endFreq: 680, harmonicMix: 0.1, noiseMix: 0.04, noiseDecay: 38, seed: 113 });
            case "BOOT_LOGIN": return SynthVoices.arpeggio({ durationSec: 0.22, notes: [392, 493.88, 587.33, 783.99], sparkleMix: 0.28, tailFactor: 0.5 });
            case "LOADING_SURGE": return SynthVoices.sweepClick({ durationSec: 0.18, startFreq: 180, endFreq: 540, harmonicMix: 0.3, noiseMix: 0.12, noiseDecay: 8, seed: 121 });
            case "LOADING_TICK": return SynthVoices.doubleDetent({ durationSec: 0.03, freqA: 880, freqB: 880 });
            case "LOADING_COMPLETE": return SynthVoices.arpeggio({ durationSec: 0.18, notes: [523.25, 659.25, 783.99, 1046.5], sparkleMix: 0.3, tailFactor: 0.45 });
            case "MODAL_CONFIRM": return SynthVoices.sweepClick({ durationSec: 0.06, startFreq: 440, endFreq: 660, harmonicMix: 0.18, noiseMix: 0.06, noiseDecay: 20, seed: 131 });
            case "MODAL_DISMISS": return SynthVoices.sweepClick({ durationSec: 0.05, startFreq: 660, endFreq: 440, harmonicMix: 0.16, noiseMix: 0.05, noiseDecay: 22, seed: 132 });
            case "CELEBRATION": return SynthVoices.arpeggio({ durationSec: 0.25, notes: [523.25, 659.25, 783.99, 1046.5, 1318.51], sparkleMix: 0.32, tailFactor: 0.42 });
            default: return null;
        }
    },
};
export const SynthCombat = {
    weaponSlash(freq, dur, seed, isDagger) {
        const n = Math.round(SAMPLE_RATE * dur);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const swingFreq = isDagger ? 1180 : 520;
        for (let i = 0; i < n; i++) {
            const p = i / n;
            const t = i / SAMPLE_RATE;
            const env = Math.sin(Math.PI * (p * 0.9 + 0.05)) * (1 - p * 0.2);
            const slash = Math.sin(TWO_PI * swingFreq * t) * 0.5 + Math.sin(TWO_PI * freq * t) * 0.3;
            const snap = rng.nextDouble() * Math.exp(-30 * t) * (isDagger ? 0.22 : 0.32);
            out[i] = slash * env * 0.55 + snap;
        }
        return out;
    },
    rifleShot(seed) {
        const n = Math.round(SAMPLE_RATE * 0.045);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const bolt = Math.sin(TWO_PI * 2200 * t) * Math.exp(-25 * p) * 0.45;
            const muzzle = rng.nextDouble() * Math.exp(-80 * t) * 0.2;
            out[i] = bolt + muzzle;
        }
        return out;
    },
    weaponReload(seed) {
        const n = Math.round(SAMPLE_RATE * 0.1);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        const split = Math.floor(n * 0.5);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            if (i < split) {
                const lp = i / split;
                const click = Math.sin(TWO_PI * 1680 * t) * Math.exp(-28 * lp) * 0.4;
                const slide = rng.nextDouble() * Math.exp(-50 * t) * 0.15;
                out[i] = (click + slide) * (1 - p * 0.2);
            }
            else {
                const lp = (i - split) / (n - split);
                const ping = Math.sin(TWO_PI * 980 * t) * Math.exp(-4.5 * lp) * 0.45;
                out[i] = ping * (1 - p * 0.2);
            }
        }
        return out;
    },
    critImpact(seed) {
        const n = Math.round(SAMPLE_RATE * 0.1);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const boom = Math.tanh(Math.sin(TWO_PI * 180 * t) * 1.4) * Math.exp(-4 * p) * 0.7;
            const spike = Math.sin(TWO_PI * 2400 * t) * Math.exp(-30 * p) * 0.3;
            const staticNoise = rng.nextDouble() * Math.exp(-10 * p) * 0.18;
            out[i] = boom + spike + staticNoise;
        }
        return out;
    },
    shieldImpact(seed) {
        const n = Math.round(SAMPLE_RATE * 0.08);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const gong = Math.sin(TWO_PI * 420 * t) * Math.exp(-6 * p) * 0.5;
            const ring = Math.sin(TWO_PI * 860 * t) * Math.exp(-4 * p) * 0.3;
            const spark = rng.nextDouble() * Math.exp(-40 * t) * 0.2;
            out[i] = (gong + ring) * 0.55 + spark;
        }
        return out;
    },
    monsterStrike(seed) {
        const n = Math.round(SAMPLE_RATE * 0.09);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const hit = Math.sin(TWO_PI * 180 * t) * Math.exp(-8 * p) * 0.55;
            const crunch = rng.nextDouble() * Math.exp(-25 * t) * 0.3;
            out[i] = hit + crunch;
        }
        return out;
    },
    enemyKill(seed) {
        const n = Math.round(SAMPLE_RATE * 0.13);
        const out = new Array(n);
        const rng = createDeterministicNoise(seed);
        for (let i = 0; i < n; i++) {
            const t = i / SAMPLE_RATE;
            const p = i / n;
            const ring = Math.sin(TWO_PI * 360 * t) * Math.exp(-5 * p) * 0.4;
            const spark = rng.nextDouble() * Math.exp(-12 * p) * 0.18;
            const chime = Math.sin(TWO_PI * 780 * t) * Math.exp(-4 * p) * 0.25;
            out[i] = ring + spark + chime;
        }
        return out;
    },
    render(effect) {
        switch (effect) {
            case "FLOOR_STEP_BACK": return SynthVoices.sweepClick({ durationSec: 0.05, startFreq: 320, endFreq: 240, harmonicMix: 0.14, noiseMix: 0.07, noiseDecay: 18, seed: 201 });
            case "FLOOR_STEP_NEXT": return SynthVoices.sweepClick({ durationSec: 0.05, startFreq: 240, endFreq: 320, harmonicMix: 0.14, noiseMix: 0.07, noiseDecay: 18, seed: 202 });
            case "AUTO_ENGAGE": return SynthVoices.mechanicalLatch({ durationSec: 0.07, bodyFreq: 220, latchFreq: 1180, seed: 203 });
            case "POTION_QUAFF": return SynthVoices.sweepClick({ durationSec: 0.08, startFreq: 680, endFreq: 980, harmonicMix: 0.16, noiseMix: 0.06, noiseDecay: 12, seed: 204 });
            case "LOG_FILTER": return SynthVoices.sweepClick({ durationSec: 0.035, startFreq: 1200, endFreq: 800, harmonicMix: 0.08, noiseMix: 0.03, noiseDecay: 40, seed: 205 });
            case "LOG_CLEAR": return SynthVoices.sweepClick({ durationSec: 0.04, startFreq: 800, endFreq: 1200, harmonicMix: 0.1, noiseMix: 0.04, noiseDecay: 35, seed: 206 });
            case "WEAPON_DAGGER_SLASH": return SynthCombat.weaponSlash(880, 0.11, 207, true);
            case "WEAPON_RIFLE_SHOT": return SynthCombat.rifleShot(209);
            case "WEAPON_MINIGUN_SHOT": return SynthCombat.rifleShot(210);
            case "WEAPON_RELOAD": return SynthCombat.weaponReload(211);
            case "WEAPON_UNARMED_STRIKE": return SynthCombat.weaponSlash(360, 0.09, 212, false);
            case "WEAPON_CRIT_HIT": return SynthCombat.critImpact(213);
            case "SHIELD_IMPACT": return SynthCombat.shieldImpact(214);
            case "MONSTER_STRIKE": return SynthCombat.monsterStrike(215);
            case "ENEMY_KILL": return SynthCombat.enemyKill(216);
            default: return null;
        }
    },
};
/** Returns a raw DoubleArray-style buffer for the effect, or null when unowned. */
function soundSynthRenderRaw(effect) {
    return (SynthShell.render(effect) ??
        SynthCombat.render(effect) ??
        SynthCraft.render(effect) ??
        SynthSkills.render(effect) ??
        SynthArsenal.render(effect) ??
        null);
}
/** Returns a PCM16 ShortArray-style buffer (values in [-32768, 32767]) for the effect, or null. */
export function soundSynthRenderPcm(effect) {
    const raw = soundSynthRenderRaw(effect);
    if (!raw)
        return null;
    return normalizeToPcm16(raw);
}
/** Returns a Float32 mono buffer (normalized -1..1) for the effect, or null. */
export function soundSynthRenderBuffer(effect) {
    const pcm = soundSynthRenderPcm(effect);
    if (!pcm)
        return null;
    const buf = new Float32Array(pcm.length);
    for (let i = 0; i < pcm.length; i++)
        buf[i] = pcm[i] / SHORT_MAX;
    return buf;
}
export const SOUND_SYNTH_CLASS = "sound-synth";
const shellTags = [
    "NAV_COMBAT", "NAV_TRAINING", "NAV_CLASS", "NAV_STATS", "NAV_ARSENAL", "NAV_SETTINGS",
    "CLASS_DRAWER_TOGGLE", "SUB_TAB_SWITCH", "FILTER_CHIP", "BOOT_LOGIN",
    "LOADING_SURGE", "LOADING_TICK", "LOADING_COMPLETE", "MODAL_CONFIRM", "MODAL_DISMISS", "CELEBRATION",
];
const combatTags = [
    "FLOOR_STEP_BACK", "FLOOR_STEP_NEXT", "AUTO_ENGAGE", "POTION_QUAFF",
    "LOG_FILTER", "LOG_CLEAR", "WEAPON_DAGGER_SLASH", "WEAPON_RIFLE_SHOT",
    "WEAPON_MINIGUN_SHOT", "WEAPON_RELOAD", "WEAPON_UNARMED_STRIKE", "WEAPON_CRIT_HIT",
    "SHIELD_IMPACT", "MONSTER_STRIKE", "ENEMY_KILL",
];
const craftTags = [
    "HARVEST_PLUCK", "HARVEST_AUTO_TOGGLE", "MINE_STRIKE", "MINE_AUTO_TOGGLE",
    "FORGE_HAMMER", "FORGE_BATCH", "ALCHEMY_BREW", "ALCHEMY_BATCH",
    "BEAST_SELECT", "BEAST_FUSE", "BEAST_SALVAGE", "NECRO_SUMMON",
    "TRAINING_PULSE", "TRAINING_BULK", "UPGRADE_BUY", "SLAYER_REROLL",
    "SLAYER_AUTO_RUN", "SLAYER_COMPLETE", "TALENT_ACTIVATE", "TALENT_UPGRADE",
];
const skillsTags = [
    "SKILL_BERSERK", "SKILL_NANITE_HEAL", "SKILL_SUPPORT_OVERCLOCK", "SKILL_MANA_RAMPAGE",
    "SKILL_AEGIS_BASTION", "SKILL_ARCANE_ENCHANT", "SKILL_PHOENIX_PROTOCOL", "SKILL_VOID_PULSE",
];
const arsenalTags = [
    "EQUIP_GEAR", "UNEQUIP_GEAR", "WEAPON_SWAP", "MERGE_GEAR", "DISMANTLE_GEAR",
    "SELL_COINS", "REWARD_CLAIM", "SETTING_TOGGLE", "DEV_ACTION", "UI_TAP",
];
export function soundSynthDomainForEffect(effect) {
    if (shellTags.includes(effect))
        return "shell";
    if (combatTags.includes(effect))
        return "combat";
    if (craftTags.includes(effect))
        return "craft";
    if (skillsTags.includes(effect))
        return "skills";
    if (arsenalTags.includes(effect))
        return "arsenal";
    return "combat";
}
export function soundSynthHasRecipe(effect) {
    return soundSynthRenderRaw(effect) != null;
}
// SynthVoices / SynthShell / SynthCombat / SynthCraft / SynthSkills / SynthArsenal are declared above with `export const`.
