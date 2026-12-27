// Foley in code: things that touch, slide, break, pour, burn; and the rooms they are in. No recordings, nothing to license.
// A body is a few damped modes plus a burst of noise. It is a sketch of the real thing: a recorded file with the same id always wins (engine/sound.js).
import { ACTS } from '../l/sounds.js';

// f: lowest mode, m: ratios of the others, d: how long it rings, n: noise of the contact and its colour, b: body under it
const MAT = {
  wood: { f: 310, m: [1, 2.57, 4.1, 6.3], d: .075, n: .55, nf: 1500, b: 120 }, metal: { f: 1250, m: [1, 1.58, 2.24, 2.92, 4.17, 5.43], d: .42, n: .3, nf: 5200, b: 0 },
  glass: { f: 2100, m: [1, 2.32, 4.25, 6.63], d: .5, n: .22, nf: 6800, b: 0 }, ceramic: { f: 1350, m: [1, 2.1, 3.7, 5.2], d: .14, n: .35, nf: 4200, b: 180 },
  plastic: { f: 820, m: [1, 2.3, 3.9], d: .028, n: .6, nf: 3200, b: 0 }, stone: { f: 420, m: [1, 2.9, 5.1], d: .03, n: .7, nf: 2300, b: 90 },
  paper: { f: 0, m: [], d: .03, n: .8, nf: 4300, b: 0 }, cardboard: { f: 190, m: [1, 2.2], d: .045, n: .6, nf: 1100, b: 95 }, cloth: { f: 0, m: [], d: .06, n: .8, nf: 950, b: 80 },
  leather: { f: 160, m: [1, 2.4], d: .04, n: .7, nf: 1000, b: 85 }, skin: { f: 230, m: [1, 2.8], d: .03, n: .8, nf: 1500, b: 100 }, rubber: { f: 140, m: [1, 2.1], d: .05, n: .5, nf: 700, b: 70 },
  water: { f: 620, m: [1], d: .07, n: .3, nf: 1800, b: 0 }, gravel: { f: 0, m: [], d: .05, n: .9, nf: 2900, b: 70 }, snow: { f: 0, m: [], d: .08, n: .8, nf: 1700, b: 60 }, grass: { f: 0, m: [], d: .07, n: .7, nf: 3300, b: 60 }, carpet: { f: 0, m: [], d: .05, n: .6, nf: 600, b: 70 },
};

export function makeFoley({ ctx, out, verb, r, noise, sfx }) {
  const T = x => Math.max(0, x), G = () => ctx.createGain(), chain = (...n) => { for (let i = 0; i + 1 < n.length; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };
  const filt = (type, f, q = .8) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = Math.min(20000, f); b.Q.value = q; return b; };
  const env = (t, a, d, peak) => { const g = G(); g.gain.setValueAtTime(.0001, T(t)); g.gain.linearRampToValueAtTime(Math.max(.0002, peak), T(t) + a); g.gain.exponentialRampToValueAtTime(.0001, T(t) + a + d); return g; };
  const osc = (type, f, t, d) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(T(t)); o.stop(T(t) + d); return o; }, any = (a, b) => a + (b - a) * r();
  /** Each sound gets its own little bus: place in the picture (pan) and in the room (space) */
  const bus = (o, wet = .12) => { const g = G(), p = ctx.createStereoPanner(); g.gain.value = o.gain ?? 1; p.pan.value = Math.max(-1, Math.min(1, o.pan || 0)); g.connect(p).connect(out); const w = o.space ?? wet; if (w > 0) { const v = G(); v.gain.value = w; p.connect(v).connect(verb); } return g; };
  const burst = (t, f, q, a, d, peak, B, type = 'bandpass') => chain(noise(T(t), a + d + .02), filt(type, f, q), env(t, a, d, peak), B);
  const hit = (t, of, B, { g = 1, p = 1, size = 1 } = {}) => { const m = MAT[of] || MAT.wood, k = p / Math.sqrt(size); m.m.forEach((x, i) => { const f = m.f * k * x * (1 + (r() - .5) * .012); if (f < 17000) chain(osc('sine', f, t, m.d * size * 3 + .05), env(t, .0008, m.d * size * (2.2 / (1 + i * .55)), .34 * g / (1 + i * .8)), B); }); burst(t, m.nf * k, .9, .0006, .012 + m.d * .28, m.n * .75 * g, B); if (m.b) { const w = osc('sine', m.b * k * 1.5, t, .3); w.frequency.setValueAtTime(m.b * k * 1.6, T(t)); w.frequency.exponentialRampToValueAtTime(m.b * k * .8, T(t) + .07); chain(w, env(t, .001, .08 * size, .42 * g), B); } };
  /** Many small contacts: cloth, paper, gravel, sparks. dense: grains a second; shape: how the movement swells */
  const grains = (t, d, of, B, { g = 1, p = 1, dense = 70, len = .018, shape = u => Math.sin(Math.PI * u), hi } = {}) => { const m = MAT[of] || MAT.cloth, n = Math.round(d * dense); for (let i = 0; i < n; i++) { const u = (i + r()) / n, q = shape(u) * any(.25, 1); if (q > .02) burst(t + u * d, (hi || m.nf) * p * any(.6, 1.6), any(.6, 2.2), .001, len * any(.5, 1.6), .42 * g * q, B); } };
  /** A steady rub under the grains */
  const rub = (t, d, f, B, { g = 1, q = .7, to = 1, wob = 9 } = {}) => { const b = filt('bandpass', f, q), a = G(), w = G(); b.frequency.setValueAtTime(f, T(t)); b.frequency.linearRampToValueAtTime(f * to, T(t) + d); a.gain.setValueAtTime(.0001, T(t)); a.gain.linearRampToValueAtTime(.4 * g, T(t) + d * .3); a.gain.linearRampToValueAtTime(.3 * g, T(t) + d * .75); a.gain.linearRampToValueAtTime(.0001, T(t) + d); w.gain.value = .75; const l = osc('sine', wob, t, d); const lg = G(); lg.gain.value = .25; l.connect(lg).connect(w.gain); chain(noise(T(t), d + .02), b, a, w, B); };
  const tone = (t, f, d, peak, B, type = 'sine', to) => { const o = osc(type, f, t, d + .05); if (to) { o.frequency.setValueAtTime(f, T(t)); o.frequency.exponentialRampToValueAtTime(to, T(t) + d); } chain(o, env(t, .004, d, peak), B); };
  const blob = (t, f, B, g) => { const o = osc('sine', f, t, .12); o.frequency.setValueAtTime(f * .7, T(t)); o.frequency.exponentialRampToValueAtTime(f * 1.9, T(t) + .06); chain(o, env(t, .003, .07, .3 * g), B); };
  const ticks = (t, d, n, B, fn, curve = u => u) => { for (let i = 0; i < n; i++) fn(t + d * curve(n > 1 ? i / (n - 1) : 0), i, n); };

  // (time, options with of, size, pitch, dur; bus). The contact people see is always at t; what prepares it comes before
  const P = {
    tap: (t, o, B) => hit(t, o.of, B, { g: .8, p: o.pitch * 1.15, size: o.size * .8 }),
    place: (t, o, B) => { hit(t, o.of, B, { g: .7, p: o.pitch, size: o.size }); hit(t + .035, o.of, B, { g: .28, p: o.pitch * 1.1, size: o.size * .7 }); },
    knock: (t, o, B) => [0, .17, .34].forEach((d, i) => hit(t + d, o.of, B, { g: [.9, .8, .95][i], p: o.pitch * [1, 1.03, .98][i], size: 1.3 * o.size })),
    slam: (t, o, B) => { hit(t, o.of, B, { g: 1.25, p: o.pitch * .7, size: 1.9 * o.size }); tone(t, 95, .32, .8, B, 'sine', 42); burst(t, 700, .5, .001, .16, .6, B, 'lowpass'); },
    thud: (t, o, B) => { tone(t, 105 * o.pitch, .2, .8, B, 'sine', 48); burst(t, (MAT[o.of] || MAT.cloth).nf * .7, .6, .002, .1, .55, B); grains(t + .03, .22, 'cloth', B, { g: .3, dense: 60 }); },
    drop: (t, o, B) => { let q = t, gap = .19 * Math.sqrt(o.size), g = 1; for (let i = 0; i < 7 && gap > .018; i++) { hit(q, o.on, B, { g: .4 * g, p: 1.2, size: .8 }); hit(q, o.of, B, { g: .85 * g, p: o.pitch * any(1.02, 1.16), size: o.size * .7 }); q += gap; gap *= .58; g *= .6; } if (o.of !== 'cloth' && o.size < 1.2) ticks(q, .22, 7, B, (z, i) => hit(z, o.on, B, { g: .09 * (1 - i / 7), p: 1.9, size: .5 }), u => u ** .8); },
    roll: (t, o, B) => ticks(t, o.dur, Math.round(o.dur * 26), B, (z, i, n) => hit(z, o.on, B, { g: .16 * (1 - i / n), p: 1.6, size: .6 }), u => u ** 1.25),
    slide: (t, o, B) => { const m = MAT[o.of]; rub(t - o.dur * .1, o.dur, m.nf * .7 * o.pitch, B, { g: .8, to: 1.25 }); grains(t, o.dur * .8, o.of, B, { g: .22, dense: 45, p: .8 }); hit(t + o.dur * .92, o.of, B, { g: .35, p: o.pitch, size: o.size }); },
    scrape: (t, o, B) => { const m = MAT[o.of]; rub(t, o.dur, m.nf * .8 * o.pitch, B, { g: .7, q: 2.4, to: 1.5, wob: 27 }); grains(t, o.dur, o.of, B, { g: .5, dense: 110, len: .01 }); },
    rustle: (t, o, B) => { grains(t - .05, o.dur, o.of, B, { g: 1, dense: o.of === 'cloth' ? 60 : 85, p: o.pitch }); rub(t - .05, o.dur, MAT[o.of].nf * .8, B, { g: .35 }); },
    tear: (t, o, B) => { rub(t, o.dur, 1900 * o.pitch, B, { g: .8, q: .8, to: 2.6, wob: 41 }); grains(t, o.dur, 'paper', B, { g: .9, dense: 190, len: .008, shape: u => .4 + .6 * u }); },
    crumple: (t, o, B) => grains(t, o.dur, o.of, B, { g: 1.25, dense: 95, len: .02, p: o.pitch * .8, shape: u => .5 + .5 * Math.abs(Math.sin(u * 9)) }),
    fold: (t, o, B) => { rub(t - .2, .24, 3100, B, { g: .45, to: 1.4 }); hit(t, 'paper', B, { g: .9 }); rub(t + .03, .16, 2300, B, { g: .45, to: 1.6 }); },
    page: (t, o, B) => { rub(t - .16, .22, 1500, B, { g: .95, to: 2.6 }); grains(t - .12, .2, 'paper', B, { g: .5, dense: 90 }); hit(t + .07, 'paper', B, { g: .75 }); hit(t + .075, 'cardboard', B, { g: .2, p: 1.6 }); },
    write: (t, o, B) => { let q = t; while (q < t + o.dur - .05) { const d = any(.05, .15); rub(q, d, 2700 * o.pitch * any(.8, 1.3), B, { g: .75, q: 1.4, to: any(.8, 1.4), wob: 33 }); hit(q, 'paper', B, { g: .2, p: 1.2 }); q += d + any(.015, .06); } },
    snap: (t, o, B) => { hit(t, o.of, B, { g: 1, p: o.pitch * 1.7, size: .6 }); burst(t, 6200, .8, .0004, .012, .7, B); },
    switch: (t, o, B) => { hit(t, o.of, B, { g: .9, p: 1.2 * o.pitch, size: .7 }); hit(t + .028, o.of, B, { g: .55, p: 1.6 * o.pitch, size: .6 }); },
    button: (t, o, B) => { hit(t, o.of, B, { g: .7, p: .9 * o.pitch, size: .8 }); hit(t + .055, o.of, B, { g: .32, p: 1.35 * o.pitch, size: .6 }); },
    latch: (t, o, B) => { hit(t - .06, 'metal', B, { g: .3, p: 1.5, size: .25 }); hit(t, 'metal', B, { g: .85, p: .8 * o.pitch, size: .35 }); tone(t, 170, .07, .45, B, 'sine', 90); hit(t + .05, 'metal', B, { g: .3, p: 1.25, size: .2 }); },
    zip: (t, o, B) => { const n = Math.round(o.dur * 95); ticks(t, o.dur, n, B, (z, i) => burst(z, (2300 + 2600 * i / n) * o.pitch, 3, .0005, .007, .4, B), u => u ** .85); rub(t, o.dur, 2600, B, { g: .25, to: 1.9 }); },
    dial: (t, o, B) => ticks(t, o.dur, Math.max(3, Math.round(o.dur * 22)), B, (z, i, n) => hit(z, 'plastic', B, { g: .42 + .2 * (i === n - 1), p: 1.9 * o.pitch + i * .01, size: .5 }), u => 1 - (1 - u) ** 1.6),
    ratchet: (t, o, B) => ticks(t, o.dur, Math.max(3, Math.round(o.dur * 12)), B, z => { hit(z, 'metal', B, { g: .45, p: .85 * o.pitch, size: .18 }); hit(z, 'wood', B, { g: .25 }); }),
    hinge: (t, o, B) => { const w = osc('sawtooth', 210 * o.pitch, t, o.dur + .05); for (let i = 0; i < 12; i++) w.frequency.linearRampToValueAtTime(any(170, 420) * o.pitch, T(t) + o.dur * (i + 1) / 12); const f = filt('bandpass', 1300, 5), a = G(); a.gain.setValueAtTime(.0001, T(t)); a.gain.linearRampToValueAtTime(.16, T(t) + o.dur * .4); a.gain.linearRampToValueAtTime(.0001, T(t) + o.dur); chain(w, f, a, B); rub(t, o.dur, 1900, B, { g: .12, q: 4, wob: 31 }); },
    door: (t, o, B) => { rub(t - .22, .26, 420, B, { g: .3, to: .7 }); hit(t, o.of, B, { g: 1.1, p: .62 * o.pitch, size: 2 }); tone(t, 88, .22, .7, B, 'sine', 45); hit(t + .045, 'metal', B, { g: .4, p: .7, size: .2 }); },
    drawer: (t, o, B) => { rub(t - .42, .44, 620, B, { g: .6, to: 1.35, wob: 15 }); hit(t, o.of, B, { g: .9, p: .8, size: 1.5 }); tone(t, 110, .1, .4, B, 'sine', 60); },
    step: (t, o, B) => { const n = o.walk ? Math.max(1, Math.round(o.dur / .52)) : 1; for (let i = 0; i < n; i++) { const z = t + i * .52 + (i ? any(-.02, .02) : 0), p = any(.92, 1.08); hit(z, o.on, B, { g: .75, p: .75 * p, size: 1.1 }); if (['gravel', 'snow', 'grass', 'carpet'].includes(o.on)) grains(z, .16, o.on, B, { g: .9, dense: 170, len: .012 }); burst(z + .09, MAT[o.on].nf * .9, .8, .004, .035, .28, B); } },
    grab: (t, o, B) => { grains(t - .07, .16, o.of, B, { g: .8, dense: 90 }); hit(t, 'skin', B, { g: .55, p: .8 }); },
    clap: (t, o, B) => { for (const d of [0, .009, .017]) burst(t + d, 1500, .9, .0006, d ? .07 : .012, .75, B); hit(t, 'skin', B, { g: .7 }); },
    coin: (t, o, B) => [0, .07, .16, .29].forEach((d, i) => hit(t + d + any(0, .012), 'metal', B, { g: .8 * [1, .6, .5, .3][i], p: any(2.6, 3.7) * o.pitch, size: .45 })),
    keys: (t, o, B) => { for (let i = 0; i < 11; i++) hit(t + (i / 11) ** .8 * o.dur + any(0, .02), 'metal', B, { g: any(.2, .7) * (1 - i / 15), p: any(2, 4.4) * o.pitch, size: .22 }); },
    chain: (t, o, B) => ticks(t, o.dur, Math.round(o.dur * 24), B, z => hit(z, 'metal', B, { g: any(.25, .6), p: any(1.1, 1.8) * o.pitch, size: .16 })),
    clink: (t, o, B) => { hit(t, o.of, B, { g: .9, p: o.pitch, size: 1.4 }); hit(t + .004, o.of, B, { g: .6, p: o.pitch * 1.13, size: 1.2 }); },
    shatter: (t, o, B) => { burst(t, 3800, .5, .0006, .14, 1.1, B, 'highpass'); tone(t, 140, .08, .5, B, 'sine', 70); for (let i = 0; i < 34; i++) { const d = any(0, 1) ** 2 * o.dur; hit(t + d, 'glass', B, { g: any(.12, .5) * (1 - d / o.dur * .8), p: any(1, 2.9), size: any(.1, .5) }); } },
    pour: (t, o, B) => { rub(t, o.dur, 900 * o.pitch, B, { g: .55, to: 1.7, wob: 13 }); const n = Math.round(o.dur * 34); for (let i = 0; i < n; i++) blob(t + (i + r()) / n * o.dur, any(420, 900) * (1 + .7 * i / n) * o.pitch, B, any(.2, .7)); },
    drip: (t, o, B) => { blob(t, 760 * o.pitch, B, 1.5); blob(t + .07, 1050 * o.pitch, B, .4); },
    splash: (t, o, B) => { burst(t, 1500, .4, .006, .4, 1, B); burst(t + .05, 4200, .6, .02, .3, .45, B); tone(t, 150, .14, .5, B, 'sine', 60); for (let i = 0; i < 16; i++) blob(t + .1 + any(0, .5), any(400, 1400), B, any(.15, .5)); },
    bubble: (t, o, B) => { for (let i = 0, n = Math.round(o.dur * 19); i < n; i++) blob(t + (i + r()) / n * o.dur, any(190, 560) * o.pitch, B, any(.4, 1)); },
    fizz: (t, o, B) => { burst(t, 3000, .5, .002, .1, .9, B, 'highpass'); grains(t + .04, o.dur, 'water', B, { g: .6, dense: 260, len: .005, hi: 7500, shape: u => (1 - u) ** 1.4 }); },
    flick: (t, o, B) => { ticks(t - .09, .09, 9, B, z => burst(z, 5200, 2, .0005, .008, .55, B)); hit(t, 'metal', B, { g: .3, p: 2.2, size: .1 }); burst(t, 7000, .6, .0005, .05, .6, B, 'highpass'); burst(t + .03, 420, .5, .05, .34, .75, B, 'lowpass'); },
    match: (t, o, B) => { rub(t - .16, .18, 3400, B, { g: .9, q: 1.2, to: 1.7, wob: 47 }); burst(t, 2600, .4, .03, .38, .95, B); burst(t + .02, 500, .5, .05, .42, .55, B, 'lowpass'); grains(t + .1, .5, 'wood', B, { g: .35, dense: 40, len: .004, hi: 5200 }); },
    spark: (t, o, B) => { grains(t, o.dur, 'metal', B, { g: 1.1, dense: 150, len: .006, hi: 6500, shape: u => (1 - u) ** .7 }); const w = osc('sawtooth', 100, t, o.dur); chain(w, filt('bandpass', 2400, 1.4), env(t, .004, o.dur * .8, .2), B); },
    shutter: (t, o, B) => { hit(t, 'plastic', B, { g: .9, p: 1.2, size: .8 }); burst(t, 3600, .7, .0008, .03, .7, B); hit(t + .062, 'plastic', B, { g: .75, p: .9, size: .8 }); burst(t + .062, 2600, .7, .0008, .035, .6, B); },
    focus: (t, o, B) => { rub(t, o.dur, 1300, B, { g: .4, q: 1.6, to: 1.25, wob: 19 }); ticks(t, o.dur, Math.round(o.dur * 16), B, z => hit(z, 'plastic', B, { g: .17, p: 1.5, size: .6 })); },
    flashbulb: (t, o, B) => { burst(t, 2400, .4, .0006, .07, .95, B); tone(t, 130, .06, .4, B, 'sine', 60); tone(t + .08, 2600, .6, .05, B, 'sine', 7800); },
    rec: (t, o, B) => tone(t, 1050 * o.pitch, .13, .3, B, 'sine'),
    print: (t, o, B) => { const n = Math.max(3, Math.round(o.dur * 13)); ticks(t, o.dur, n, B, (z, i) => { rub(z, .05, 1900 + (i % 3) * 320, B, { g: .6, q: 3, wob: 60 }); hit(z, 'plastic', B, { g: .3, p: 1.2 }); }); rub(t, o.dur, 3300, B, { g: .2 }); },
    stamp: (t, o, B) => { hit(t, 'rubber', B, { g: 1, size: 1.4 }); hit(t, 'wood', B, { g: .8, p: .8, size: 1.3 }); tone(t, 120, .09, .5, B, 'sine', 60); rub(t + .12, .07, 1200, B, { g: .3 }); },
    scan: (t, o, B) => { const w = osc('square', 1980 * o.pitch, t, .13); chain(w, filt('lowpass', 3600), env(t, .003, .11, .16), B); },
    staple: (t, o, B) => { hit(t, 'metal', B, { g: .7, p: .8, size: .14 }); hit(t, 'plastic', B, { g: .8, p: .7 }); hit(t + .06, 'metal', B, { g: .35, p: 1.2, size: .12 }); },
    scissors: (t, o, B) => [0, .24].forEach(d => { rub(t + d - .09, .11, 4300, B, { g: .6, q: 2.2, to: 1.35 }); hit(t + d, 'metal', B, { g: .45, p: 1.7, size: .16 }); }),
    sew: (t, o, B) => ticks(t, o.dur, Math.round(o.dur * 17), B, (z, i) => { hit(z, 'metal', B, { g: .3, p: i % 2 ? .8 : .95, size: .1 }); hit(z, 'wood', B, { g: .35, p: 1.1 }); }),
    needle: (t, o, B) => { hit(t, 'cloth', B, { g: .6, p: 1.6 }); rub(t + .02, o.dur, 2100, B, { g: .45, q: 1.6, to: 1.9, wob: 23 }); },
    'tape-rip': (t, o, B) => { rub(t, o.dur, 2100, B, { g: 1, q: 1, to: 1.6, wob: 57 }); grains(t, o.dur, 'plastic', B, { g: .7, dense: 210, len: .006 }); },
    typewriter: (t, o, B) => ticks(t, o.walk ? o.dur : 0, o.walk ? Math.round(o.dur * 9) : 1, B, z => { const q = z + (o.walk ? any(-.02, .02) : 0); hit(q, 'metal', B, { g: .5, p: any(.75, .9), size: .1 }); hit(q, 'wood', B, { g: .7, p: any(.95, 1.1) }); hit(q + .05, 'plastic', B, { g: .25 }); }),
    vibrate: (t, o, B) => [0, .5].filter(u => u * o.dur < o.dur - .1).forEach(u => { const w = osc('square', 155, t + u * o.dur, o.dur * .42), a = G(); a.gain.setValueAtTime(.0001, T(t + u * o.dur)); a.gain.linearRampToValueAtTime(.2, T(t + u * o.dur) + .02); a.gain.setValueAtTime(.2, T(t + u * o.dur) + o.dur * .36); a.gain.linearRampToValueAtTime(.0001, T(t + u * o.dur) + o.dur * .41); chain(w, filt('bandpass', 420, .7), a, B); }),
    breath: (t, o, B) => { const a = G(), f = filt('bandpass', 1500, .8), s = t - (o.end ? o.dur : 0); f.frequency.setValueAtTime(900, T(s)); f.frequency.linearRampToValueAtTime(2300, T(s) + o.dur * .85); a.gain.setValueAtTime(.0001, T(s)); a.gain.linearRampToValueAtTime(.32, T(s) + o.dur * .7); a.gain.linearRampToValueAtTime(.0001, T(s) + o.dur); chain(noise(T(s), o.dur + .02), f, a, B); },
    pass: (t, o, B) => { const s = t - o.dur * .5, p = ctx.createStereoPanner(), a = G(); p.pan.setValueAtTime(-.9, T(s)); p.pan.linearRampToValueAtTime(.9, T(s) + o.dur); a.gain.setValueAtTime(.0001, T(s)); a.gain.exponentialRampToValueAtTime(1, T(t)); a.gain.exponentialRampToValueAtTime(.0001, T(s) + o.dur); chain(a, p, B); const f = filt('bandpass', 700, .5); f.frequency.setValueAtTime(900, T(t - .1)); f.frequency.linearRampToValueAtTime(420, T(t) + .2); chain(noise(T(s), o.dur), f, a); const w = osc('sawtooth', 118, s, o.dur); w.frequency.setValueAtTime(118, T(t - .12)); w.frequency.linearRampToValueAtTime(84, T(t) + .15); const g = G(); g.gain.value = .3; chain(w, filt('lowpass', 620), g, a); },
    wings: (t, o, B) => ticks(t, o.dur, Math.round(o.dur * 14), B, (z, i, n) => burst(z, any(700, 1100), .8, .012, .035, .8 * (1 - i / n * .7), B)),
  };

  /** Sounds a cut is made of, that the old list did not have */
  const X = {
    suck: (t, o, B) => { const d = o.dur || .6, s = t - d, a = G(), f = filt('bandpass', 900, .7); f.frequency.setValueAtTime(350, T(s)); f.frequency.exponentialRampToValueAtTime(5200, T(t)); a.gain.setValueAtTime(.0001, T(s)); a.gain.exponentialRampToValueAtTime(.6, T(t) - .004); a.gain.linearRampToValueAtTime(0, T(t) + .006); chain(noise(T(s), t - T(s) + .02), f, a, B); const w = osc('sine', 60, s, d); w.frequency.setValueAtTime(48, T(s)); w.frequency.exponentialRampToValueAtTime(190, T(t)); const b = G(); b.gain.setValueAtTime(.0001, T(s)); b.gain.exponentialRampToValueAtTime(.4, T(t) - .004); b.gain.linearRampToValueAtTime(0, T(t) + .006); chain(w, b, B); },
    invert: (t, o, B) => { burst(t, 5200, .7, .0006, .05, .6, B); for (const [f, g] of [[1480, .16], [2217, .1]]) tone(t, f, .16, g, B, 'triangle', f * .5); tone(t, 180, .14, .5, B, 'sine', 62); },
    static: (t, o, B) => { const d = o.dur || .2, n = Math.max(2, Math.round(d / .022)); for (let i = 0; i < n; i++) if (r() > .22) burst(t + i * d / n, any(1800, 6500), .5, .0008, .02, any(.25, .6), B); const w = osc('sawtooth', 50, t, d); chain(w, filt('bandpass', 900, .8), env(t, .002, d, .16), B); },
    rewind: (t, o, B) => { const d = o.dur || .6, w = osc('sawtooth', 300, t, d); for (let i = 0; i < 14; i++) w.frequency.linearRampToValueAtTime(any(500, 2600), T(t) + d * (i + 1) / 14); const a = G(); a.gain.setValueAtTime(.0001, T(t)); a.gain.linearRampToValueAtTime(.16, T(t) + .05); a.gain.setValueAtTime(.16, T(t) + d - .05); a.gain.linearRampToValueAtTime(.0001, T(t) + d); chain(w, filt('bandpass', 1900, 1), a, B); rub(t, d, 3600, B, { g: .4, wob: 23 }); hit(t + d, 'plastic', B, { g: .7 }); },
    braam: (t, o, B) => { for (const dt of [-11, 0, 12]) { const w = osc('sawtooth', 55, t, 2.2), f = filt('lowpass', 200, 2); w.detune.value = dt; f.frequency.setValueAtTime(170, T(t)); f.frequency.linearRampToValueAtTime(1500, T(t) + .12); f.frequency.exponentialRampToValueAtTime(150, T(t) + 1.9); chain(w, f, env(t, .04, 1.9, .3), B); } },
    ring: (t, o, B) => { const d = o.dur || 1.6; for (const f of [3150, 3158]) { const a = G(); a.gain.setValueAtTime(.0001, T(t)); a.gain.linearRampToValueAtTime(.09, T(t) + .06); a.gain.exponentialRampToValueAtTime(.0001, T(t) + d); chain(osc('sine', f, t, d + .05), a, B); } },
  };
  // measured with the "foley" command: what brings every act to the same loudness as a click of the engine at gain 1
  const play = (name, t, o = {}) => {
    const [act, mat] = String(name).split(':'), D = ACTS[act], q = { ...o, gain: (o.gain ?? 1) * (LEVEL[act] || 1), pitch: o.pitch || 1, size: o.size || 1, dur: o.dur || (D && D.dur) || .4, walk: !!o.dur }; q.of = MAT[mat || o.of] ? mat || o.of : D ? D.of : 'wood'; q.on = MAT[o.on] ? o.on : act === 'step' ? (mat || o.of || 'stone') : 'wood';
    const f = P[act] || X[act]; if (!f) return false; f(t, q, bus(q, X[act] ? .25 : .12)); return true;
  };

  /** Rooms: long quiet sounds with small irregular life in them */
  const ROOM = {
    room: (a, b, B) => layer(a, b, B, [['lowpass', 210, .7, .5], ['bandpass', 900, .4, .05]]), hum: (a, b, B) => { for (const [f, g] of [[50, .16], [100, .11], [150, .05], [200, .025]]) hold(a, b, osc('sine', f, a, b - a), g, B); layer(a, b, B, [['bandpass', 1600, .5, .035]]); },
    wind: (a, b, B) => layer(a, b, B, [['bandpass', 420, 1.1, .8, .09, 210], ['bandpass', 950, 2.5, .3, .16, 480]]), rain: (a, b, B) => { layer(a, b, B, [['highpass', 2600, .4, .16], ['bandpass', 900, .5, .12]]); for (let t = a; t < b; t += any(.02, .09)) burst(t, any(2200, 6000), 2, .0006, .012, any(.04, .2), B); },
    sea: (a, b, B) => layer(a, b, B, [['lowpass', 520, .5, .8, .11, 330], ['bandpass', 2400, .4, .22, .11, 1500]]), city: (a, b, B) => { layer(a, b, B, [['lowpass', 260, .6, .7, .05, 70], ['bandpass', 750, .5, .09, .07, 180]]); for (let t = a + any(1, 3); t < b - 2; t += any(3.5, 7)) P.pass(t, { dur: 3 }, scaled(B, .12)); },
    night: (a, b, B) => { layer(a, b, B, [['lowpass', 240, .5, .22]]); for (let t = a; t < b; t += any(.55, 1.1)) for (let i = 0; i < 4; i++) tone(t + i * .045, 4300, .028, .035, B); },
    fire: (a, b, B) => { layer(a, b, B, [['lowpass', 380, .5, .5, .35, 90]]); for (let t = a; t < b; t += any(.03, .28)) burst(t, any(1600, 5200), 1.6, .0006, any(.004, .02), any(.15, .75), B); },
    vinyl: (a, b, B) => { layer(a, b, B, [['bandpass', 3200, .3, .035]]); for (let t = a; t < b; t += any(.04, .35)) burst(t, any(1800, 5200), 2, .0005, .006, any(.08, .4), B); }, tape: (a, b, B) => layer(a, b, B, [['highpass', 4200, .4, .1], ['bandpass', 1500, .4, .03, .6, 200]]),
    underwater: (a, b, B) => { layer(a, b, B, [['lowpass', 170, 1.2, 1, .13, 60]]); for (let t = a + .5; t < b; t += any(.7, 2.2)) for (let i = 0; i < 4; i++) blob(t + i * .09, any(170, 420), B, .35); }, void: (a, b, B) => { for (const [f, g] of [[55, .13], [82.5, .07], [110.4, .05]]) hold(a, b, osc('sine', f, a, b - a), g, B); layer(a, b, B, [['bandpass', 260, 3, .25, .05, 110]]); },
  };
  const scaled = (B, g) => { const x = G(); x.gain.value = g; x.connect(B); return x; }, hold = (a, b, s, g, B) => chain(s, scaled(B, g));
  const layer = (a, b, B, L) => L.forEach(([type, f, q, g, hz, dep]) => { const F = filt(type, f, q); if (hz) { const l = osc('sine', hz, a, b - a), w = G(), l2 = osc('sine', hz * 2.7, a, b - a), w2 = G(); w.gain.value = dep; w2.gain.value = dep * .35; l.connect(w).connect(F.frequency); l2.connect(w2).connect(F.frequency); } chain(noise(T(a), b - a), F, scaled(B, g)); });
  const room = (name, a, b, o = {}) => { const f = ROOM[name]; if (!f) return false; const g = G(), fade = Math.min(o.fade ?? .5, (b - a) / 2), v = (o.gain ?? .25) * (ROOM_LEVEL[name] || 1) * .5; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + fade); g.gain.setValueAtTime(v, b - fade); g.gain.linearRampToValueAtTime(0, b); g.connect(o.to || out); f(a, b, g); return true; };
  return { play, room, names: [...Object.keys(P), ...Object.keys(X)], rooms: Object.keys(ROOM) };
}
export const LEVEL = { 'tap': 1, 'place': 1, 'knock': 1, 'slam': 0, 'drop': 1, 'roll': 3, 'slide': 1, 'scrape': 2, 'rustle': 4, 'tear': 3, 'crumple': 4, 'fold': 2, 'page': 2, 'write': 2, 'snap': 2, 'switch': 2, 'button': 2, 'latch': 1, 'zip': 3, 'dial': 2, 'ratchet': 2, 'hinge': 5, 'door': 1, 'drawer': 1, 'step': 1, 'grab': 1, 'clap': 2, 'coin': 1, 'keys': 1, 'chain': 2, 'clink': 1, 'shatter': 1, 'pour': 2, 'drip': 1, 'splash': 1, 'bubble': 1, 'fizz': 1, 'flick': 1, 'match': 1, 'spark': 3, 'shutter': 1, 'focus': 4, 'flashbulb': 1, 'rec': 1, 'print': 4, 'stamp': 1, 'scan': 2, 'staple': 1, 'scissors': 2, 'sew': 2, 'needle': 1, 'tape-rip': 2, 'typewriter': 1, 'vibrate': 2, 'breath': 1, 'pass': 1, 'wings': 2, 'thud': 1, 'suck': 1, 'invert': 1, 'static': 2, 'rewind': 2, 'braam': 1, 'ring': 2 };
const ROOM_LEVEL = { 'room': 1.76, 'hum': 0.62, 'wind': 0.84, 'rain': 0.89, 'sea': 0.58, 'city': 1.08, 'night': 3.5, 'fire': 1.36, 'vinyl': 3.5, 'tape': 1.48, 'underwater': 0.84, 'void': 0.67 };
export const FOLEY_ONLY = ['suck', 'invert', 'static', 'rewind', 'braam', 'ring'];
