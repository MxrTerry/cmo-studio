// Score, sound design, voice-over and mastering. Everything is synthesised offline with Web Audio,
// so the soundtrack is original. Real tracks and voices can be dropped in as files.
import { rng, clamp } from './core.js';
import { voyage } from './organ.js';
import { makeFoley } from './foley.js';

const SR = 48000;
const mtof = m => 440 * 2 ** ((m - 69) / 12);
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const SCALE = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11] };

// style -> arrangement. levels: at which energy (0..1) each part joins
const STYLES = {
  pulse: { chords: [0, 5, 3, 4], scale: 'minor', kick: 'four', parts: { pad: .1, pluck: .2, hat: .4, kick: .45, bass: .45, clap: .6, lead: .8 }, swing: 0 },      // launch, product
  cinema: { chords: [0, 5, 2, 6], scale: 'minor', kick: 'half', parts: { pad: .05, piano: .15, tick: .35, bass: .4, kick: .6, braam: .8, lead: .85 }, swing: 0 }, // converging timelines
  mind: { chords: [0, 3, 1, 4], scale: 'dorian', kick: 'heart', parts: { pad: .05, bell: .15, tick: .4, kick: .5, bass: .55, lead: .8 }, swing: .04 },             // mirrors, introspection
  street: { chords: [0, 0, 5, 3], scale: 'minor', kick: 'trap', parts: { pad: .1, bass: .25, hat: .35, clap: .35, kick: .3, pluck: .6, lead: .8 }, swing: .08 },     // manifesto, drops
  voyage: { chords: [0, 5, 2, 6], scale: 'minor', organ: true, parts: {}, swing: 0 }, // pipe organ, awe, the big idea. Engine in organ.js
  bright: { chords: [0, 4, 5, 3], scale: 'major', kick: 'four', parts: { pad: .1, piano: .15, pluck: .35, hat: .45, clap: .5, kick: .5, bass: .5, lead: .8 }, swing: .02 }, // warm, optimistic
};
export const MUSIC_STYLES = Object.keys(STYLES);

export async function renderAudio(film, dur, { root, load, log = () => {} }) {
  const a = film.audio || {}; if (a.off) return null;
  const ctx = new OfflineAudioContext(4, Math.ceil(dur * SR), SR), r = rng(a.seed || 11); ctx.destination.channelInterpretation = 'discrete'; const stems = ctx.createChannelMerger(4), pair = ctx.createChannelSplitter(2); stems.connect(ctx.destination); pair.connect(stems, 0, 0); pair.connect(stems, 1, 1);
  const master = ctx.createGain(); master.channelCount = 2; master.channelCountMode = 'explicit'; master.connect(pair);
  const music = ctx.createGain(), fx = ctx.createGain(), vo = ctx.createGain(); music.gain.value = a.musicGain ?? .8; fx.gain.value = a.sfxGain ?? .75; vo.gain.value = a.voiceGain ?? 1.5;
  const duck = ctx.createGain(), veil = ctx.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = 20000; for (const [x, y, hz = 420] of film._muffle || []) { veil.frequency.setValueAtTime(20000, Math.max(0, x - .12)); veil.frequency.exponentialRampToValueAtTime(hz, x + .05); veil.frequency.setValueAtTime(hz, y); veil.frequency.exponentialRampToValueAtTime(20000, y + .18); } music.connect(veil).connect(duck).connect(master); fx.connect(master); vo.connect(master); duck.connect(stems, 0, 2); vo.connect(stems, 0, 3);
  // space
  const verb = ctx.createConvolver(), len = SR * 2.6, ir = ctx.createBuffer(2, len, SR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const x = (r() * 2 - 1) * Math.exp(-i / SR * 2.6); lp += (x - lp) * (.65 - .5 * i / len); d[i] = lp; } } verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .55; verb.connect(vg).connect(duck);
  const nb = ctx.createBuffer(1, SR * 4, SR); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; }
  const noiseSrc = (t, d, off = 0) => { const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true; s.start(Math.max(0, t), off || r() * 3); s.stop(t + d); return s; };
  const env = (t, A, D, peak, to = 0.0001, curve = 'exp') => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, Math.max(0, t)); g.gain.linearRampToValueAtTime(peak, t + A); curve === 'exp' ? g.gain.exponentialRampToValueAtTime(to, t + A + D) : g.gain.linearRampToValueAtTime(to, t + A + D); return g; };
  const osc = (type, f, t, d, det = 0) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.start(Math.max(0, t)); o.stop(t + d); return o; };
  const filt = (type, f, q = .7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const pan = p => { const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
  const chain = (...n) => { for (let i = 0; i + 1 < n.length; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };

  // ---- sound effects library: name -> (t, {gain, dur, pitch}) ----
  const SFX = {
    whoosh(t, o) { const d = o.dur || .5, f = filt('bandpass', 300, 1.1); f.frequency.setValueAtTime(250, Math.max(0, t - d * .6)); f.frequency.exponentialRampToValueAtTime(3800, t); f.frequency.exponentialRampToValueAtTime(500, t + d * .4); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, Math.max(0, t - d * .6)); g.gain.exponentialRampToValueAtTime(.55 * o.gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + d * .4); const p = pan(-.6); p.pan.setValueAtTime(-.6, Math.max(0, t - d * .6)); p.pan.linearRampToValueAtTime(.6, t + d * .4); chain(noiseSrc(Math.max(0, t - d * .6), d), f, g, p, fx); },
    impact(t, o) { const w = osc('sine', 90, t, 1.6); w.frequency.setValueAtTime(130 * (o.pitch || 1), t); w.frequency.exponentialRampToValueAtTime(34, t + .35); const g = env(t, .004, 1.4, .95 * o.gain); chain(w, g, fx); const f = filt('lowpass', 1800); const n = env(t, .002, .28, .4 * o.gain); chain(noiseSrc(t, .4), f, n, fx); n.connect(verb); g.connect(verb); },
    sub(t, o) { const w = osc('sine', 60, t, 2.4); w.frequency.setValueAtTime(72, t); w.frequency.exponentialRampToValueAtTime(28, t + 1.8); chain(w, env(t, .02, 2.1, .8 * o.gain), fx); },
    riser(t, o) { const d = o.dur || 2, s = Math.max(0, t - d), f = filt('bandpass', 400, 2); f.frequency.setValueAtTime(300, s); f.frequency.exponentialRampToValueAtTime(7000, t); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.32 * o.gain, t); g.gain.setValueAtTime(0, t + .01); chain(noiseSrc(s, t - s + .02), f, g, fx); for (const dt of [-9, 9]) { const w = osc('sawtooth', 110, s, t - s + .02, dt); w.frequency.setValueAtTime(110, s); w.frequency.exponentialRampToValueAtTime(440, t); const lp = filt('lowpass', 500); lp.frequency.setValueAtTime(300, s); lp.frequency.exponentialRampToValueAtTime(5000, t); const h = ctx.createGain(); h.gain.setValueAtTime(.0001, s); h.gain.exponentialRampToValueAtTime(.09 * o.gain, t); h.gain.setValueAtTime(0, t + .01); chain(w, lp, h, fx); } },
    swell(t, o) { const d = o.dur || 1.2, s = Math.max(0, t - d), g = ctx.createGain(); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.4 * o.gain, t); g.gain.linearRampToValueAtTime(0, t + .03); chain(noiseSrc(s, t - s + .04), filt('highpass', 2500), g, fx); },
    click(t, o) { chain(osc('square', 1900 * (o.pitch || 1), t, .02), env(t, .0008, .014, .16 * o.gain), filt('highpass', 900), fx); chain(noiseSrc(t, .03), filt('bandpass', 4200, 2), env(t, .0005, .02, .4 * o.gain), fx); chain(osc('sine', 210, t + .05, .04), env(t + .05, .001, .025, .2 * o.gain), fx); },
    key(t, o) { const p = 1 + (r() - .5) * .35; chain(noiseSrc(t, .05), filt('bandpass', 2300 * p, 1.6), env(t, .0006, .032, .36 * o.gain), fx); chain(osc('sine', 150 * p, t, .05), env(t, .001, .03, .16 * o.gain), fx); },
    pop(t, o) { const w = osc('sine', 420, t, .16), P = o.pitch || 1; w.frequency.setValueAtTime(330 * P, t); w.frequency.exponentialRampToValueAtTime(980 * P, t + .06); const g = env(t, .003, .1, .34 * o.gain); chain(w, g, fx); g.connect(verb); },
    tick(t, o) { chain(osc('triangle', 2600 * (o.pitch || 1), t, .03), env(t, .0005, .02, .22 * o.gain), fx); },
    shimmer(t, o) { [0, 4, 7, 11, 14].forEach((n, i) => { const g = env(t + i * .05, .01, 1.3, .07 * o.gain); chain(osc('sine', mtof(84 + n), t + i * .05, 1.5), g, pan(i / 2 - 1), fx); g.connect(verb); }); },
    shutter(t, o) { for (const d of [0, .07]) chain(noiseSrc(t + d, .05), filt('highpass', 1800), env(t + d, .001, .03, .42 * o.gain), fx); },
    glitch(t, o) { for (let i = 0; i < 9; i++) { const q = t + i * .032 + r() * .012; chain(osc('square', 120 + r() * 2400, q, .026), env(q, .001, .02, .13 * o.gain), pan(r() * 2 - 1), fx); } },
    heart(t, o) { for (const [d, v] of [[0, 1], [.26, .7]]) { const w = osc('sine', 62, t + d, .3); w.frequency.setValueAtTime(74, t + d); w.frequency.exponentialRampToValueAtTime(40, t + d + .2); chain(w, env(t + d, .008, .22, .85 * v * o.gain), fx); } },
    notify(t, o) { [76, 83].forEach((n, i) => { const g = env(t + i * .09, .004, .5, .2 * o.gain); chain(osc('sine', mtof(n), t + i * .09, .6), g, fx); g.connect(verb); }); },
    success(t, o) { [72, 76, 79, 84].forEach((n, i) => { const g = env(t + i * .07, .004, .7, .16 * o.gain); chain(osc('triangle', mtof(n), t + i * .07, .9), g, fx); g.connect(verb); }); },
    tape(t, o) { const w = osc('sawtooth', 300, t, .6); w.frequency.setValueAtTime(320, t); w.frequency.exponentialRampToValueAtTime(22, t + .5); chain(w, filt('lowpass', 1400), env(t, .005, .5, .22 * o.gain), fx); },
  };
  const foley = makeFoley({ ctx, out: fx, verb, r, noise: noiseSrc });
  const files = {}, open = async src => files[src] = files[src] || await ctx.decodeAudioData(await load(src));
  // recorded or generated effects: the loudest instant lands on `at` unless peak is a number (seconds into the file) or false
  const loudest = b => { const d = b.getChannelData(0), h = Math.round(b.sampleRate * .004); let m = 0, at = 0; for (let i = 0; i + h <= d.length; i += h) { let q = 0; for (let j = i; j < i + h; j++) q += d[j] * d[j]; if (q > m * 1.05) { m = q; at = i; } } return at / b.sampleRate; };
  const play = (b, at, off, len, G, fi, fo, to, loop) => { const n = ctx.createBufferSource(), g = ctx.createGain(); n.buffer = b; n.loop = !!loop; if (at < 0) { off -= at; len += at; at = 0; } len = Math.min(len, dur - at); if (len <= .01) return; g.gain.setValueAtTime(fi ? 0 : G, at); if (fi) g.gain.linearRampToValueAtTime(G, at + Math.min(fi, len / 2)); g.gain.setValueAtTime(G, Math.max(at + Math.min(fi, len / 2), at + len - fo)); g.gain.linearRampToValueAtTime(0, at + len); chain(n, g, to); n.start(at, off, len); };
  // a file has its own level (a wind can arrive 20 dB under a key): a quiet one is raised until its loudest tenth of a second is at -26, so that a gain means the same for all. level: false leaves it alone
  const lift = b => { const d = b.getChannelData(0), h = Math.round(b.sampleRate * .1); let m = 0; for (let i = 0; i + h <= d.length; i += h) { let q = 0; for (let j = i; j < i + h; j++) q += d[j] * d[j]; if (q > m) m = q; } return m ? Math.min(16, Math.max(1, .05 / Math.sqrt(m / h))) : 1; }, raised = new Set(), late = new Set(), mute = new Set();
  for (const s of (film._sfx || []).filter(s => s.src)) { const b = await open(s.src), up = s.level === false ? 1 : lift(b), long = b.duration > 3, pk = s.peak === false || (long && s.peak == null) ? 0 : typeof s.peak === 'number' ? s.peak : loudest(b), a = s.at - pk; let len = (s.to ?? b.duration) - (s.from || 0), out = .02; if (long && s.end != null && s.to == null && a + len > s.end) { len = Math.max(.2, s.end - a); out = Math.min(.35, len / 2); } if (pk > .6 && s.peak == null) late.add(s.src.split('/').pop() + ' ' + pk.toFixed(1)); if (long && !s.from && s.peak == null) { const d = b.getChannelData(0), z = d.reduce((p, q) => Math.max(p, Math.abs(q)), 0) * .25, i = d.findIndex(q => Math.abs(q) > z) / b.sampleRate; if (i > .4) mute.add(s.src.split('/').pop() + ' ' + i.toFixed(1)); } if (up > 1.6) raised.add(s.src.split('/').pop() + ' +' + Math.round(20 * Math.log10(up))); play(b, a, s.from || 0, len, (s.gain ?? .8) * up, .003, out, fx); }
  if (late.size) log('the loudest hit sits on the moment, so these begin earlier, in seconds: ' + [...late].join(', ') + '. For a run of hits (typing, steps, dough) write peak: false'); if (mute.size) log('these begin with quiet, in seconds: ' + [...mute].join(', ') + '. Write from');
  if (raised.size) log('quiet recordings raised, in dB: ' + [...raised].join(', '));
  // beds: the room the film is in. They stay under everything and only bow to the voice when duck is true
  for (const b of [...(a.beds || []), ...(film._beds || [])]) { if (!b.src) { if (!foley.room(b.name, b.at || 0, Math.min(dur, b.to ?? dur), { ...b, to: b.duck ? duck : master })) throw Error(`Unknown room "${b.name}". Use: ${foley.rooms.join(', ')}`); continue; } const f = await open(b.src), at = b.at || 0; play(f, at, 0, (b.to ?? dur) - at, b.gain ?? .25, b.fade ?? .4, b.fade ?? .4, b.duck ? duck : master, true); }
  for (const s of (film._sfx || []).filter(s => !s.src)) { if (!(s.at > -.5 && s.at < dur)) continue; if (SFX[s.name]) SFX[s.name](Math.max(0, s.at), { ...s, gain: s.gain ?? 1 }); else if (!foley.play(s.name, Math.max(0, s.at), s)) throw Error(`Unknown sound "${s.name}". Use: ${[...Object.keys(SFX), ...foley.names].join(', ')}`); }

  // ---- music ----
  const m = a.music && a.music.style !== 'none' ? a.music : null;
  if (m && m.src && m.parts) { // recorded music, cut to the film: [{at, from, to, gain, in, out, src}] in seconds; src = another track, for a film that changes world
    for (const p of m.parts) { const b = await open(p.src || m.src); play(b, p.at, p.from || 0, (p.to ?? b.duration) - (p.from || 0), (m.gain ?? 1) * (p.gain ?? 1), p.in ?? .02, p.out ?? .05, music); }
  } else if (m && m.src) {
    const buf = await ctx.decodeAudioData(await load(m.src)); const s = ctx.createBufferSource(); s.buffer = buf; s.loop = m.loop ?? buf.duration < dur; const g = ctx.createGain(); g.gain.setValueAtTime(m.gain ?? 1, 0); g.gain.setValueAtTime(m.gain ?? 1, Math.max(0, dur - (m.fadeOut ?? 1.2))); g.gain.linearRampToValueAtTime(0, dur); for (const [x, y] of m.silence || []) { g.gain.setValueAtTime(m.gain ?? 1, x); g.gain.linearRampToValueAtTime(0, x + .03); g.gain.setValueAtTime(0, y); g.gain.linearRampToValueAtTime(m.gain ?? 1, y + .02); } chain(s, g, music); s.start(0, m.offset || 0);
  } else if (m) {
    const st = STYLES[m.style || 'pulse']; if (!st) throw Error(`Unknown music style "${m.style}". Use: ${MUSIC_STYLES.join(', ')}`);
    const bpm = m.bpm || film.bpm || 120, B = 60 / bpm, first = m.at || 0, end = dur - (m.tail ?? 0), sc = SCALE[m.scale || st.scale], key = 36 + (NOTE[m.key || 'A'] ?? 9) % 12;
    const deg = (d, o = 0) => key + 12 * o + 12 * Math.floor(d / 7) + sc[((d % 7) + 7) % 7]; const chords = m.chords || st.chords;
    const energy = t => { const e = m.energy || [[0, .3], [dur, .9]]; let v = e[0][1]; for (let i = 1; i < e.length; i++) { if (t >= e[i][0]) v = e[i][1]; else if (t >= e[i - 1][0]) { v = e[i][2] === 'step' ? e[i - 1][1] : e[i - 1][1] + (e[i][1] - e[i - 1][1]) * (t - e[i - 1][0]) / (e[i][0] - e[i - 1][0]); break; } } return v; };
    const muted = t => (m.silence || []).some(([x, y]) => t >= x - .01 && t < y - .01), on = (p, t) => st.parts[p] != null && !muted(t) && energy(t) >= st.parts[p];
    const bus = ctx.createGain(); bus.connect(music); const side = ctx.createGain(); side.connect(bus); const gate = ctx.createGain(); gate.connect(side);
    for (const [x, y] of m.silence || []) { gate.gain.setValueAtTime(1, Math.max(0, x - .02)); gate.gain.linearRampToValueAtTime(0, x + .02); gate.gain.setValueAtTime(0, Math.max(x + .021, y - .02)); gate.gain.linearRampToValueAtTime(1, y); vg.gain.setValueAtTime(.55, x); vg.gain.linearRampToValueAtTime(.18, x + .12); vg.gain.setValueAtTime(.18, y); vg.gain.linearRampToValueAtTime(.55, y + .1); }
    if ((m.tail ?? 0) === 0) { bus.gain.setValueAtTime(1, Math.max(0, dur - 1.4)); bus.gain.linearRampToValueAtTime(0, dur); }
    const kick = t => { const w = osc('sine', 50, t, .45); w.frequency.setValueAtTime(165, t); w.frequency.exponentialRampToValueAtTime(46, t + .09); chain(w, env(t, .002, .36, .85), bus); chain(noiseSrc(t, .02), filt('highpass', 2500), env(t, .0005, .012, .2), bus); side.gain.setValueAtTime(1, t); side.gain.linearRampToValueAtTime(.45, t + .012); side.gain.linearRampToValueAtTime(1, t + Math.min(.26, B * .45)); };
    const hat = (t, v, open) => chain(noiseSrc(t, .3), filt('highpass', 7800), env(t, .001, open ? .16 : .035, .15 * v), pan(.18), bus);
    const clap = t => { for (const d of [0, .011, .021]) { const g = env(t + d, .001, d ? .13 : .02, .32); chain(noiseSrc(t + d, .2), filt('bandpass', 1700, 1), g, bus); if (d) g.connect(verb); } };
    // hits restart the bar: the downbeat falls on the second where the story turns, whatever the tempo
    const marks = [{ at: first }, ...(m.hits || []).map(h => typeof h === 'number' ? { at: h } : h)].filter(h => h.at < end).sort((x, y) => x.at - y.at), plan = []; let lastBar = -1; marks.forEach((h, k) => { const z = Math.min(end, marks[k + 1] ? marks[k + 1].at : end), ch = h.chords || chords; for (let b = 0, T = h.at; T < z - .05; b++, T = h.at + b * B * 4) plan.push({ T, L: Math.min(z, T + B * 4) - T, c: ch[Math.floor(b / (m.barsPerChord || 1)) % ch.length], i: b }); });
    if (st.organ) { voyage({ ctx, out: bus, r, energy, muted, deg, mtof, bars: plan, B, end, silence: m.silence || [], noise: noiseSrc }); lastBar = plan.length - 1; }
    else for (const { T, L, c, i: b } of plan) {
      const tri = [c, c + 2, c + 4, c + 6];
      if (on('pad', T) || on('pad', T + B * 2)) { const e = energy(T); for (const [i, d] of tri.entries()) for (const dt of [-7, 6]) { const o = osc('sawtooth', mtof(deg(d, 2)), T, L + .5, dt), f = filt('lowpass', 380 + e * 1500, .5), g = ctx.createGain(); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(.042, T + Math.min(.5, L * .4)); g.gain.setValueAtTime(.042, T + L * .9); g.gain.linearRampToValueAtTime(.0001, T + L + .45); chain(o, f, g, pan((i - 1.5) * .4), gate); g.connect(verb); } }
      if (on('braam', T) && b % 2 === 0) for (const dt of [-12, 0, 11]) { const o = osc('sawtooth', mtof(deg(c, 0)), T, 2.2, dt), f = filt('lowpass', 200, 2); f.frequency.setValueAtTime(180, T); f.frequency.linearRampToValueAtTime(1500, T + .16); f.frequency.exponentialRampToValueAtTime(160, T + 1.9); const g = env(T, .05, 1.9, .17); chain(o, f, g, gate); g.connect(verb); }
      for (let s = 0; s < 16; s++) {
        const t = T + s * B / 4 + (s % 2 ? st.swing * B : 0); if (t >= T + L - .02) break; const e = energy(t);
        if (on('kick', t)) { const K = st.kick; if (K === 'four' ? s % 4 === 0 : K === 'half' ? s === 0 || (e > .75 && s === 10) : K === 'heart' ? s % 8 === 0 || s % 8 === 1 : [0, 7, 10].includes(s)) kick(t); }
        if (on('hat', t)) { if (st.kick === 'trap') { hat(t, s % 4 ? .55 : .9); if (s === 14 && b % 2) for (let q = 1; q < 4; q++) hat(t + q * B / 16, .5); } else { if (s % 4 === 2) hat(t, 1, e > .7); else if (e > .65) hat(t, .4); } }
        if (on('clap', t) && (st.kick === 'trap' ? s === 8 : s === 4 || s === 12)) clap(t);
        if (on('tick', t) && s % 2 === 0) chain(osc('triangle', s % 8 ? 1900 : 2500, t, .03), env(t, .0006, .022, .1), pan(s % 4 ? .35 : -.35), gate);
        if (on('bass', t)) { const pat = st.kick === 'four' ? s % 4 === 2 || (e > .7 && s % 4 === 3) : st.kick === 'trap' ? [0, 7, 10].includes(s) : s === 0 || s === 8; if (pat) { const len = st.kick === 'four' ? B * .42 : B * 1.5, o = osc(st.kick === 'trap' ? 'sine' : 'sawtooth', mtof(deg(c, st.kick === 'trap' ? 0 : 0) + (s === 10 && st.kick === 'trap' ? 7 : 0)), t, len + .1), o2 = osc('sine', mtof(deg(c, 0)), t, len + .1), f = filt('lowpass', 260 + e * 520, 1.5); const g = env(t, .006, len, .3); chain(o, f, g, gate); chain(o2, g); } }
        const arp = [0, 2, 4, 7, 4, 2, 6, 4][s % 8];
        if (on('pluck', t) && (e > .55 || s % 2 === 0)) { const f = filt('lowpass', 900 + e * 3600, 3); f.frequency.setValueAtTime(900 + e * 3600, t); f.frequency.exponentialRampToValueAtTime(320, t + .2); const g = env(t, .003, .22, .1); chain(osc('sawtooth', mtof(deg(c + arp, 2)), t, .3, r() * 8 - 4), f, g, pan(s % 2 ? .3 : -.3), gate); g.connect(verb); }
        if (on('piano', t) && [0, 3, 6, 8, 11, 14].includes(s)) { const n = deg(c + arp, 2 + (s === 6 ? 1 : 0)); const g = env(t, .004, 1.3, .17 * (.7 + r() * .3)); chain(osc('triangle', mtof(n), t, 1.5), g, gate); const g2 = env(t, .002, .4, .045); chain(osc('sine', mtof(n) * 2, t, .6), g2, gate); g.connect(verb); }
        if (on('bell', t) && [0, 5, 10].includes(s)) { const n = deg(c + arp, 3), car = osc('sine', mtof(n), t, 2.4), mod = osc('sine', mtof(n) * 3.01, t, 2.4), mg = env(t, .001, .9, mtof(n) * 1.1); mod.connect(mg).connect(car.frequency); const g = env(t, .003, 2, .085); chain(car, g, pan(r() * 1.4 - .7), gate); g.connect(verb); }
        if (on('lead', t) && [0, 6, 12].includes(s)) { const n = deg(c + [4, 6, 7, 9][(b + s / 6 | 0) % 4], 3), g = env(t, .012, .5, .06); for (const dt of [-8, 8]) chain(osc('sawtooth', mtof(n), t, .7, dt), filt('lowpass', 3200), g); chain(g, gate); g.connect(verb); }
      } lastBar++;
    }
    log(`music: ${m.style || 'pulse'} ${bpm} bpm, ${lastBar + 1} bars`);
  }

  // ---- voice ----
  const lines = a.voice || [];
  const loud = async (src, x0, x1) => { const b = await open(src), d = b.getChannelData(0), n = Math.round(b.sampleRate * .1), E = []; for (let i = Math.round((x0 || 0) * b.sampleRate), z = Math.min(d.length, Math.round((x1 ?? b.duration) * b.sampleRate)); i + n <= z; i += n) { let q = 0; for (let j = i; j < i + n; j++) q += d[j] * d[j]; E.push(q / n); } E.sort((p, q) => q - p); const k = Math.max(1, E.length >> 1); return 10 * Math.log10(E.slice(0, k).reduce((p, q) => p + q, 0) / k + 1e-12); };
  // one performance, one distance from the ear: every line is brought within 2 dB of the middle one (a whisper stays a whisper, but it is heard). A line with its own gain, or level: false, is left alone
  const level = new Map(); // kept apart from the film: the stamp of the gate must not change because the sound was mixed once
  if (lines.length > 2 && a.level !== false) { const R = []; for (const v of lines) R.push(await loud(v.src, v.from, v.to)); const M = [...R].sort((p, q) => p - q)[R.length >> 1]; lines.forEach((v, i) => { const d = R[i] - M; level.set(v, 10 ** (Math.max(-9, Math.min(9, Math.max(-2, Math.min(2, d)) - d)) / 20)); }); }
  const spans = []; for (const v of lines) {
    const buf = await open(v.src), s = ctx.createBufferSource(); s.buffer = buf; const at = v.at || 0, a0 = v.from || 0, len = (v.trim ? Math.min(v.to, buf.duration) : v.to ?? buf.duration) - a0, e = at + len; if (a0 + len > buf.duration + .1) throw Error(`Voice "${v.src}" is ${buf.duration.toFixed(2)}s long, asked up to ${(a0 + len).toFixed(2)}s`); if (e > dur + .05) throw Error(`Voice line at ${at}s ends at ${e.toFixed(2)}s, after the film (${dur}s)`);
    const g = ctx.createGain(), G = v.gain ?? level.get(v) ?? 1; if (v.cut || v.from || v.to) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(G, at + .012); g.gain.setValueAtTime(G, Math.max(at + .013, e - .012)); g.gain.linearRampToValueAtTime(0, e); } else g.gain.value = G; const pres = filt('peaking', 3600, .9); pres.gain.value = 2.5; chain(s, filt('highpass', 85), pres, g, vo); s.start(at, a0, len); const p = spans[spans.length - 1]; if (p && at >= p[0] && at - p[1] < .8) p[1] = Math.max(p[1], e); else spans.push([at, e]); }
  for (const [x, y] of spans.sort((p, q) => p[0] - q[0])) { const d = a.duck ?? .34; duck.gain.setValueAtTime(1, Math.max(0, x - .14)); duck.gain.linearRampToValueAtTime(d, x); duck.gain.setValueAtTime(d, y); duck.gain.linearRampToValueAtTime(1, y + .35); }

  // what sits under the voice, in dB. A file has its own level, so a gain alone says nothing
  if (lines.length) {
    const dB = x => 20 * Math.log10(Math.max(1e-6, x)), D = a.duck ?? .34;
    const V = []; for (const v of lines) V.push(await loud(v.src, v.from, v.to) + dB((v.gain ?? level.get(v) ?? 1) * vo.gain.value)); const ref = V.reduce((p, q) => p + q, 0) / V.length, under = [`the voice itself, line by line: ${V.map(q => Math.round(q)).join(' ')}`], say = (n, x, lo, hi) => under.push(`${n} ${Math.round(x)}${x < lo ? ' (covers the words)' : x > hi ? ' (almost nobody will hear it)' : ''}`);
        for (const b of [...(a.beds || []), ...(film._beds || [])].filter(b => b.src)) say(b.src.split('/').pop(), ref - await loud(b.src) - dB((b.gain ?? .25) * (b.duck ? D : 1)), 14, 32);
    a._under = say; a._list = under; if (under.length && !m) log(`under the voice, in dB: ${under.join(', ')}. Aim for 18 to 22`);
  }

  const raw = await ctx.startRendering(), out = new AudioBuffer({ length: raw.length, numberOfChannels: 2, sampleRate: SR }); out.copyToChannel(raw.getChannelData(0), 0); out.copyToChannel(raw.getChannelData(1), 1);
  // the music as it really is under each line, measured on the mix, for a file and for the engine alike
  const mixed = film._mix = []; if (m && lines.length) { const M = raw.getChannelData(2), V = raw.getChannelData(3), lev = (d, x, y) => { const E = []; for (let i = Math.round(x * SR), n = SR / 10; i + n <= Math.min(d.length, y * SR); i += n) { let q = 0; for (let j = i; j < i + n; j++) q += d[j] * d[j]; E.push(q / n); } E.sort((p, q) => q - p); const k = Math.max(1, E.length >> 1); return 10 * Math.log10(E.slice(0, k).reduce((p, q) => p + q, 0) / k + 1e-12); }, row = lines.map((v, i) => { const x = v.at || 0, y = x + (v.to != null ? v.to - (v.from || 0) : 2), g = Math.round(lev(V, x, y) - lev(M, x, y)); mixed.push({ id: v.id || i + 1, db: g }); return `${v.id || i + 1} ${g > 45 ? 'no music' : g}${g < 11 ? ' (covers the words)' : ''}`; }); log(`under the voice, in dB: ${[...(a._list || []), 'music by line: ' + row.join(', ')].join('; ')}. Aim for 14 to 22`); }
  return finish(out, a.lufs ?? (m || lines.length ? -14 : -20), log); // contacts alone, pushed to -14, would raise the room until it covers them
}

// ---- loudness (ITU-R BS.1770 integrated) and look-ahead limiter ----
function biquad(x, [b0, b1, b2, a1, a2]) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
export function loudness(buf) {
  const K1 = [1.53512485958697, -2.69169618940638, 1.19839281085285, -1.69065929318241, .73248077421585], K2 = [1, -2, 1, -1.99004745483398, .99007225036621];
  const ch = [0, 1].map(c => biquad(biquad(buf.getChannelData(c), K1), K2)), w = SR * .4, h = SR * .1, P = []; for (let i = 0; i + w <= ch[0].length; i += h) { let s = 0; for (const d of ch) { let q = 0; for (let j = i; j < i + w; j++) q += d[j] * d[j]; s += q / w; } P.push(s); }
  const L = p => -.691 + 10 * Math.log10(p + 1e-12), avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1); let G = P.filter(p => L(p) > -70); if (!G.length) return -70; const th = L(avg(G)) - 10; G = G.filter(p => L(p) > th); return L(avg(G));
}
function finish(buf, target, log) {
  const L = buf.getChannelData(0), Q = buf.getChannelData(1), n = L.length, ceil = 10 ** (-1.2 / 20), LA = 240;
  for (let pass = 0; pass < 3; pass++) {
    const now = loudness(buf); if (now <= -69) { log('audio: silent'); break; } const g = 10 ** (clamp(target - now, -24, 24) / 20); if (pass && Math.abs(target - now) < .3) break;
    const need = new Float32Array(n + LA).fill(1); for (let i = 0; i < n; i++) { L[i] *= g; Q[i] *= g; const p = Math.max(Math.abs(L[i]), Math.abs(Q[i])); need[i] = p > ceil ? ceil / p : 1; }
    // sliding minimum over the look-ahead window, then smooth release
    const dq = new Int32Array(n + LA); let hd = 0, tl = 0, cur = 1; const lim = new Float32Array(n); for (let i = 0; i < n + LA; i++) { while (tl > hd && need[dq[tl - 1]] >= need[i]) tl--; dq[tl++] = i; const j = i - LA; if (j < 0) continue; while (dq[hd] < j) hd++; const w = need[dq[hd]]; cur = w < cur ? cur + (w - cur) * .035 : cur + (w - cur) * .00012; lim[j] = Math.min(cur, need[j]); }
    for (let i = 0; i < n; i++) { L[i] *= lim[i]; Q[i] *= lim[i]; }
  }
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(Q[i])); buf.lufs = +loudness(buf).toFixed(1); buf.peak = +(20 * Math.log10(peak + 1e-9)).toFixed(1); log(`audio: ${buf.lufs} LUFS, peak ${buf.peak} dBFS`); return buf;
}
