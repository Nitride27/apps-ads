// The app's own sound maker (dogwhistle/src/lib/tone.ts) with its types taken out.
(()=>{const t=(s)=>s;
"use strict";
const RATE = 48_000; // Nyquist 24 kHz, so tones up to 22 kHz stay clean
const MIN_HZ = 1_000;
const MAX_HZ = 22_000;
const MODES = [
    { id: 'steady', label: t('Steady') },
    { id: 'pulse', label: t('Pulse') },
    { id: 'fast', label: t('Fast pulse') },
    { id: 'warble', label: t('Warble') },
];
const VOLUMES = [
    { v: 0.3, label: t('Soft') },
    { v: 0.6, label: t('Medium') },
    { v: 1, label: t('Full') },
];
// [on, off] in ms. steady = 1 s of tone: integer Hz × 1 s = whole cycles, so the loop seam is silent.
const PATTERN = { steady: [1000, 0], pulse: [400, 400], fast: [120, 120] };
const FADE = 0.004; // 4 ms ramps so pulses don't click
const WARBLE = 600; // ± Hz, flipping every 250 ms
const clampHz = (hz) => Math.round(Math.min(MAX_HZ, Math.max(MIN_HZ, hz)));
/** Float samples (−1…1) as a 16-bit mono WAV. */
function encodeWav(x) {
    const n = x.length;
    const buf = new ArrayBuffer(44 + n * 2);
    const v = new DataView(buf);
    const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    str(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); // PCM
    v.setUint16(22, 1, true); // mono
    v.setUint32(24, RATE, true);
    v.setUint32(28, RATE * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    str(36, 'data');
    v.setUint32(40, n * 2, true);
    // typed array, not DataView.setInt16: several times faster on Hermes. WAV is little-endian, as is every phone CPU.
    const pcm = new Int16Array(buf, 44, n);
    for (let i = 0; i < n; i++)
        pcm[i] = Math.round(Math.max(-1, Math.min(1, x[i])) * 32_000);
    return new Uint8Array(buf);
}
/** One loop of the pattern as a WAV, ready to write to a file and play on repeat. */
function makeWav(hz, mode) {
    const f = clampHz(hz);
    if (mode === 'warble') {
        // 4 × 250 ms at f−600, f+600: the phase sums to whole cycles over 1 s, so the loop seam is smooth
        const out = new Float32Array(RATE);
        let ph = 0;
        for (let i = 0; i < RATE; i++) {
            out[i] = Math.sin(ph);
            ph += (2 * Math.PI * (Math.floor(i / (RATE / 4)) % 2 ? f + WARBLE : f - WARBLE)) / RATE;
        }
        return encodeWav(out);
    }
    const [on, off] = PATTERN[mode];
    const onN = (on * RATE) / 1000;
    const out = new Float32Array(onN + (off * RATE) / 1000); // the off part stays zero = silence
    const fadeN = mode === 'steady' ? 0 : FADE * RATE;
    for (let i = 0; i < onN; i++) {
        const env = fadeN ? Math.min(1, i / fadeN, (onN - i) / fadeN) : 1;
        out[i] = Math.sin((2 * Math.PI * f * i) / RATE) * env;
    }
    return encodeWav(out);
}
const BOARD = [
    { id: 'squeak', label: t('Squeaky toy'), wash: '#FFCFDB' },
    { id: 'bell', label: t('Doorbell'), wash: '#D7ECFF' },
    { id: 'knock', label: t('Knock knock'), wash: '#FFE08A' },
    { id: 'bag', label: t('Treat bag'), wash: '#60C4BF' },
];
const rand = (seed) => () => (seed = (Math.imul(seed, 1_664_525) + 1_013_904_223) >>> 0) / 2 ** 31 - 1;
// pitch glide with a 10 ms attack and an exponential fade to silence
function glide(out, at, f0, f1, dur, amp, tri = false) {
    const n = Math.round(dur * RATE);
    const s = Math.round(at * RATE);
    let ph = 0;
    for (let i = 0; i < n && s + i < out.length; i++) {
        const t = i / RATE;
        ph += (2 * Math.PI * f0 * (f1 / f0) ** (t / dur)) / RATE;
        const w = tri ? (2 / Math.PI) * Math.asin(Math.sin(ph)) : Math.sin(ph);
        out[s + i] += w * amp * Math.min(1, t / 0.01) * 1e-4 ** (t / dur);
    }
}
// noise burst through a one-pole filter
function burst(out, at, dur, amp, pow, type, fc, rnd) {
    const n = Math.round(dur * RATE);
    const s = Math.round(at * RATE);
    const a = 1 - Math.exp((-2 * Math.PI * fc) / RATE);
    let lp = 0;
    let lp2 = 0;
    for (let i = 0; i < n && s + i < out.length; i++) {
        const x = rnd() * (1 - i / n) ** pow;
        lp += a * (x - lp);
        lp2 += a * (x - lp - lp2);
        out[s + i] += amp * (type === 'lp' ? lp : type === 'hp' ? x - lp : lp2 * 4);
    }
}
const SFX = {
    click: [0.12, (o, r) => {
            burst(o, 0, 0.02, 1, 6, 'bp', 3400, r);
            burst(o, 0.07, 0.02, 1, 6, 'bp', 2600, r);
        }],
    squeak: [0.8, (o) => {
            glide(o, 0, 900, 2400, 0.12, 1, true);
            glide(o, 0.13, 2400, 1100, 0.16, 1, true);
            glide(o, 0.42, 1000, 2600, 0.12, 1, true);
            glide(o, 0.55, 2600, 1300, 0.18, 1, true);
        }],
    bell: [2.2, (o) => {
            glide(o, 0, 660, 655, 1.3, 1);
            glide(o, 0, 1320, 1310, 0.8, 0.3);
            glide(o, 0.5, 523, 520, 1.6, 1);
            glide(o, 0.5, 1046, 1040, 0.9, 0.3);
        }],
    knock: [0.5, (o, r) => {
            for (const k of [0, 0.16, 0.32]) {
                burst(o, k, 0.08, 3, 3, 'lp', 500, r);
                glide(o, k, 180, 90, 0.08, 0.6);
            }
        }],
    bag: [0.7, (o, r) => {
            for (let k = 0; k < 8; k++)
                burst(o, k * 0.07 + (r() + 1) * 0.015, 0.05, 1, 2, 'hp', 4000, r);
        }],
};
/** A short sound effect as a WAV, peak-normalised. Seeded noise, so the output is deterministic. */
function makeSfx(name) {
    const [secs, fill] = SFX[name];
    const out = new Float32Array(Math.round(secs * RATE));
    fill(out, rand(7));
    let peak = 0;
    for (const x of out)
        peak = Math.max(peak, Math.abs(x));
    if (peak)
        for (let i = 0; i < out.length; i++)
            out[i] *= 0.9 / peak;
    return encodeWav(out);
}
/* ---------- hearing check ---------- */
const SWEEP = { from: 8_000, secs: 20 };
/** Pitch of the hearing-check sweep at t seconds: exponential rise from 8 kHz to MAX_HZ. */
const sweepHzAt = (t) => SWEEP.from * (MAX_HZ / SWEEP.from) ** (Math.min(Math.max(t, 0), SWEEP.secs) / SWEEP.secs);
function makeSweep() {
    const n = SWEEP.secs * RATE;
    const out = new Float32Array(n);
    const fade = 0.05 * RATE;
    let ph = 0;
    for (let i = 0; i < n; i++) {
        out[i] = 0.6 * Math.sin(ph) * Math.min(1, i / fade, (n - i) / fade);
        ph += (2 * Math.PI * sweepHzAt(i / RATE)) / RATE;
    }
    return encodeWav(out);
}

window.T={RATE,MIN_HZ,MAX_HZ,MODES,VOLUMES,clampHz,encodeWav,makeWav,BOARD,makeSfx,SWEEP,sweepHzAt,makeSweep};})();
