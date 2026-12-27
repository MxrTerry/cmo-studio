// Score and sound design synthesised offline, so a film never ships silent or with unlicensed music.
// Shot cues: hit, sub, whoosh, riser, tick, pop, snap, type, silence, chime. Swap in a licensed track with storyboard.music.
(function (root) {
  const N = (oct, semi) => 440 * Math.pow(2, (semi - 9) / 12 + oct - 4);
  async function build(sb, assets = {}) {
    const total = sb.shots.reduce((a, s) => a + s.dur, 0), sr = 48000, ac = new OfflineAudioContext(2, Math.ceil(total * sr), sr), bpm = sb.bpm || 112, beat = 60 / bpm;
    const master = ac.createGain(), music = ac.createGain(), fx = ac.createGain(), verb = ac.createConvolver(), vg = ac.createGain(); master.connect(ac.destination); music.connect(master); fx.connect(master);
    let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    { const n = sr * 2.4, b = ac.createBuffer(2, n, sr); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / n, 3.2); } verb.buffer = b; vg.gain.value = .28; verb.connect(vg).connect(master); }
    const noise = ac.createBuffer(1, sr * 3, sr); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
    const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
    // notes are created just before they sound and unplugged after: building thousands up front made rendering 20x slower
    const queue = [], live = [], later = fn => (...a) => queue.push([fn === osc0 ? a[2] : a[0], () => fn(...a)]);
    const osc0 = (type, f, t, a, peak, d, dst, opt = {}) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + (opt.td || d)); o.detune.value = opt.det || 0; env(g, t, a, peak, d); let n = o; if (opt.lp) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(opt.lp, t); if (opt.lpTo) l.frequency.exponentialRampToValueAtTime(opt.lpTo, t + d); l.Q.value = opt.q || .7; o.connect(l); n = l; } n.connect(g); g.connect(dst); if (opt.wet) { const w = ac.createGain(); w.gain.value = opt.wet; g.connect(w).connect(verb); } o.start(t); o.stop(t + a + d + .05); live.push([t + a + d + .1, g, o]); };
    const nz0 = (t, a, peak, d, type, f, dst, opt = {}) => { const s = ac.createBufferSource(); s.buffer = noise; const l = ac.createBiquadFilter(); l.type = type; l.frequency.setValueAtTime(f, t); if (opt.to) l.frequency.exponentialRampToValueAtTime(opt.to, t + a + d); l.Q.value = opt.q || .8; const g = ac.createGain(); env(g, t, a, peak, d); s.connect(l).connect(g); const p = ac.createStereoPanner(); p.pan.setValueAtTime(opt.p0 || 0, t); p.pan.linearRampToValueAtTime(opt.p1 || 0, t + a + d); g.connect(p).connect(dst); if (opt.wet) { const w = ac.createGain(); w.gain.value = opt.wet; g.connect(w).connect(verb); } s.start(t, rnd()); s.stop(t + a + d + .05); live.push([t + a + d + .1, p, s]); };
    const osc = later(osc0), nz = later(nz0);
    const FX = {
      hit: t => { osc('sine', 120, t, .003, .9, .5, fx, { to: 42, td: .18, wet: .3 }); nz(t, .002, .35, .12, 'lowpass', 2400, fx, { wet: .5 }); },
      sub: t => osc('sine', 62, t, .01, .9, 1.3, fx, { to: 30, td: 1.1 }),
      whoosh: t => nz(Math.max(0, t - .22), .2, .42, .26, 'bandpass', 500, fx, { to: 3800, q: .9, p0: -.7, p1: .7, wet: .3 }),
      riser: (t, d) => { const s = Math.max(0, t - Math.min(d || 1.4, 1.8)), L = t - s; if (L > .2) { nz(s, L * .96, .26, .04, 'bandpass', 400, fx, { to: 6500, q: 1.4, wet: .3 }); osc('sawtooth', 110, s, L * .96, .05, .04, fx, { to: 440, td: L, lp: 900, lpTo: 5000 }); } },
      tick: t => nz(t, .001, .3, .03, 'highpass', 5200, fx), pop: t => osc('sine', 420, t, .003, .4, .09, fx, { to: 980, td: .06, wet: .15 }),
      snap: t => { nz(t, .001, .6, .05, 'bandpass', 1900, fx, { q: 1.6, wet: .35 }); osc('triangle', 260, t, .002, .3, .07, fx, { to: 120 }); },
      chime: t => [0, 7, 12, 19].forEach((s, i) => osc('sine', N(5, s), t + i * .05, .004, .16, 1.4, fx, { wet: .7 })),
      type: (t, d, s) => { const n = Math.min(26, String(s.content?.line || '').length); for (let i = 0; i < n; i++) nz(t + .1 + i * .034 + rnd() * .01, .001, .13 + rnd() * .1, .02, 'bandpass', 2600 + rnd() * 1800, fx); }, silence: () => {},
    };
    // timeline of energy: how full the arrangement is in each shot. Silence is a cue, not a gap.
    let t = 0; const marks = sb.shots.map((s, i) => { const m = { t, d: s.dur, s, e: s.energy ?? [.35, .55, .5, .8, .85, 1, .9, .7][Math.min(7, Math.floor(i / sb.shots.length * 8))], mute: (s.snd || []).includes('silence') }; t += s.dur; return m; }); const at = x => marks.find(m => x >= m.t - 1e-6 && x < m.t + m.d - 1e-6) || marks[marks.length - 1];
    if (assets.music) { const s = ac.createBufferSource(); s.buffer = assets.music; s.connect(music); s.start(0); }
    else {
      const root0 = sb.key ?? 2, prog = sb.mood === 'dark' ? [0, -4, -7, -2] : [0, 5, -3, 7], minor = sb.mood === 'dark'; const bar = beat * 4;
      for (let b = 0; b * bar < total; b++) { const c = root0 + prog[b % 4], third = minor ? 3 : 4, T0 = b * bar; const m = at(T0 + .01);
        [[3, 0], [3, 7], [4, third - (b % 4 === 2 && !minor ? 1 : 0)], [4, 7]].forEach(([o, s], i) => { if (!m.mute) for (const det of [-7, 7]) osc('sawtooth', N(o, c + s), T0, .5, .035, bar * .9, music, { lp: 500 + 1500 * m.e, det, wet: .5 }); void i; });
        for (let q = 0; q < 16; q++) { const x = T0 + q * beat / 4; if (x >= total - .02) break; const k = at(x); if (k.mute) continue; const e = k.e;
          if (e >= .5 && q % 4 === 0) { osc('sine', 150, x, .002, .75, .26, music, { to: 44, td: .09 }); }
          if (e >= .75 && (q === 4 || q === 12)) { nz(x, .001, .34, .13, 'bandpass', 1700, music, { q: .7, wet: .25 }); }
          if (e >= .55 && q % 2 === 0) nz(x, .001, q % 4 === 2 ? .15 : .07, .04, 'highpass', 8200, music, { p0: .25, p1: .25 });
          if (e >= .85 && q % 2) nz(x, .001, .04, .025, 'highpass', 9000, music, { p0: -.3, p1: -.3 });
          if (e >= .4 && [0, 3, 6, 8, 11, 14].includes(q)) osc('sawtooth', N(2, c + (q === 14 ? 7 : 0)), x, .004, .22, .17, music, { lp: 260 + 700 * e, lpTo: 120, q: 3 });
          if (e >= .3 && [0, 3, 6, 10, 12].includes(q)) osc('triangle', N(5, c + [0, 7, 12, third, 7][[0, 3, 6, 10, 12].indexOf(q)]), x, .003, .09 * (.6 + e * .5), .28, music, { wet: .6, lp: 3800 });
        } }
      for (const m of marks) if (m.mute) { music.gain.setValueAtTime(1, Math.max(0, m.t - .015)); music.gain.linearRampToValueAtTime(.0001, m.t); music.gain.setValueAtTime(.0001, m.t + m.d - .01); music.gain.linearRampToValueAtTime(1, m.t + m.d); }
    }
    marks.forEach((m, i) => (m.s.snd || []).forEach(c => { const [n, o] = String(c).split('@'); (FX[n] || (() => {}))(n === 'riser' ? m.t : m.t + (parseFloat(o) || 0), marks[i - 1]?.d, m.s); }));
    for (const v of assets.voice || []) { const s = ac.createBufferSource(); s.buffer = v.buffer; const g = ac.createGain(); g.gain.value = v.gain ?? 1.5; s.connect(g).connect(master); s.start(v.at); const e = v.at + v.buffer.duration; for (const [x, val] of [[Math.max(0, v.at - .12), 1], [v.at, .32], [e, .32], [e + .3, 1]]) music.gain.linearRampToValueAtTime(val, x); }
    master.gain.setValueAtTime(1, Math.max(0, total - .5)); master.gain.linearRampToValueAtTime(.0001, total);
    queue.sort((a, b) => a[0] - b[0]); let qi = 0; const step = .5, feed = now => { for (let i = live.length - 1; i >= 0; i--) if (live[i][0] < now) { live[i][1].disconnect(); live[i][2].disconnect(); live.splice(i, 1); } while (qi < queue.length && queue[qi][0] < now + step + .05) queue[qi++][1](); };
    feed(0); for (let t = step; t < total - .02; t += step) ac.suspend(t).then(() => { feed(t); ac.resume(); });
    const buf = await ac.startRendering(); return master2(buf, sb.lufs ?? -14);
  }
  // ITU-R BS.1770 integrated loudness with gating, for 48 kHz
  function loudness(buf) {
    const bi = (x, b, a) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
    const ch = [0, 1].map(c => bi(bi(buf.getChannelData(c), [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, .73248077421585]), [1, -2, 1], [-1.99004745483398, .99007225036621]));
    const w = 19200, h = 4800, P = []; for (let i = 0; i + w <= buf.length; i += h) { let s = 0; for (const c of ch) { let q = 0; for (let j = i; j < i + w; j += 2) q += c[j] * c[j]; s += q / (w / 2); } P.push(s); }
    const L = p => -.691 + 10 * Math.log10(p + 1e-12), mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length); const a = P.filter(p => L(p) > -70); const r = L(mean(a)) - 10; return L(mean(a.filter(p => L(p) > r)));
  }
  function master2(buf, target) {
    const lim = .84, sr = buf.sampleRate, look = Math.round(sr * .004), rel = Math.exp(-1 / (sr * .09)); const chs = [0, 1].map(c => buf.getChannelData(c)); let before = loudness(buf), g = Math.pow(10, (target - before) / 20);
    const run = g => { const n = buf.length, gain = new Float32Array(n); for (let i = 0; i < n; i++) { const p = Math.max(Math.abs(chs[0][i]), Math.abs(chs[1][i])) * g; gain[i] = p > lim ? lim / p : 1; } const mn = new Float32Array(n), dq = new Int32Array(n); let h = 0, e = 0; for (let i = 0; i < n + look; i++) { if (i < n) { while (e > h && gain[dq[e - 1]] >= gain[i]) e--; dq[e++] = i; } const k = i - look; if (k >= 0) { while (dq[h] < k) h++; mn[k] = gain[dq[h]]; } } const out = ac2(n, sr); let s = 1; const o0 = out.getChannelData(0), o1 = out.getChannelData(1); for (let i = 0; i < n; i++) { s = mn[i] < s ? s + (mn[i] - s) * .06 : 1 - (1 - s) * rel; s = Math.min(s, 1); o0[i] = Math.max(-lim, Math.min(lim, chs[0][i] * g * s)); o1[i] = Math.max(-lim, Math.min(lim, chs[1][i] * g * s)); } return out; };
    let out = run(g), l = loudness(out); for (let i = 0; i < 3 && Math.abs(l - target) > .4; i++) { g *= Math.pow(10, (target - l) / 20); out = run(g); l = loudness(out); }
    let pk = 0; for (const c of [0, 1]) for (const v of out.getChannelData(c)) if (Math.abs(v) > pk) pk = Math.abs(v); return { buffer: out, lufs: +l.toFixed(1), peakDb: +(20 * Math.log10(pk)).toFixed(1) };
  }
  const ac2 = (n, sr) => new AudioBuffer({ length: n, numberOfChannels: 2, sampleRate: sr });
  root.VM_SOUND = { build, loudness };
})(window);
