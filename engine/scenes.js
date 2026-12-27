// Scene library: visual techniques as ready-to-cut shots. Every scene takes {at, dur, ...} and returns an
// array of shots, so a film is [...lib.statement({...}), ...lib.converge({...})]. Copy a scene into film.js
// and change it when the idea needs something this file does not do: these are starting points, not a style.
import { clamp, ease, lerp, k, rng, noise } from './core.js';
import addPlan from './plan.js';

export default (S, kit) => {
  const W = S.W, H = S.H, tall = S.format === 'tall', Y = S.safe.y, SW = S.safe.w;
  const B = { paper: '#f4f1ea', ink: '#121214', accent: '#ff4a1c', soft: '#8b8880', head: 'Geist', weight: 500, tracking: -.035, alt: null, mono: 'Geist Mono', grade: 'clean-daylight' };
  const T = (s, o = {}) => S.text(s, { font: B.head, weight: B.weight, tracking: B.tracking, color: B.ink, size: S.pick(120, 104, 96), maxW: SW, em: { color: B.accent, ...(B.alt ? { font: B.alt, style: 'italic', weight: 400 } : {}) }, ...o });
  const label = (s, o = {}) => S.text(s, { font: B.mono, weight: 400, tracking: 0, size: S.pick(34, 44, 36), color: B.soft, enter: 'fade', dur: .3, stagger: 0, split: 'none', maxW: SW, ...o });
  /** Largest size at which a string fits a box */
  const fit = (s, w = SW, h = H * .5, o = {}) => { const t = T(s, { size: 100, maxW: 1e5, ...o }); return Math.min(100 * w / t.w, 100 * h / t.h); };
  const boxOf = (t, re) => { const b = t.box(re); return b && { ...b, x: b.x + (typeof t.x === 'number' ? t.x : 0), y: b.y + (typeof t.y === 'number' ? t.y : 0) }; };
  /** Text on a solid plate: stays readable over anything */
  const plate = (s, o = {}) => { const t = T(s, { size: S.pick(58, 58, 52), color: B.paper, dur: .4, ...o }), P = { x: o.x || 0, y: o.y || 0, w: t.w + 76, h: t.h + 44, radius: 26, color: o.plate || B.ink, at: Math.max(0, (o.at || 0) - .06), pop: { from: .9 }, order: 898 }; if (o.until != null) P.until = o.until; t.order = 899; return [S.rect(P), t]; };
  let n = 0; const shot = (name, o, s) => ({ id: o.id || name + ++n, start: o.at, end: o.at + o.dur, grade: o.grade || B.grade, _auto: !o.grade && !(s.grade && s.grade !== B.grade), ...(o.in ? { in: typeof o.in === 'string' ? { type: o.in, dur: .4 } : o.in } : {}), ...(o.lens ? { lens: o.lens } : {}), ...s, sfx: [...(s.sfx || []), ...(o.sfx || [])], layers: [...s.layers.flat(3).filter(Boolean), ...(o.layers || [])] });
  const push = (dur, a = 1, b = 1.05) => [[0, a], [dur, b, 'linear']];
  const list = (shots, t = {}) => Object.assign(shots, { end: Math.max(...shots.map(s => s.end)), t });

  const L = {
    B, T, label, plate, fit, boxOf, list,
    /** Set the film's look once: {paper, ink, accent, soft, head, weight, alt, mono, grade} */
    brand(b) { return Object.assign(B, b); },

    /** One sentence, one idea. handles:true frames the *emphasis* like a selected object in a design tool */
    statement(o) {
      const h = T(o.text, { y: Y, color: o.color || B.ink, exit: o.exit === false ? undefined : { type: 'rise', dur: .25 }, ...o.type }), b = o.handles && boxOf(h);
      return list([shot('statement', o, { bg: o.bg || B.paper, camera: o.camera || { zoom: push(o.dur, 1, o.push || 1.05) }, layers: [o.grid && kit.grid({ step: 120, color: 'rgba(128,128,128,.13)' }), h, b && kit.handles(b, { color: B.accent, start: h.inDur * .6, until: o.exit === false ? undefined : o.dur - .2 }), o.label && label(o.label, { y: Y + h.h / 2 + 80, at: .25 })] })]);
    },

    /** Cut-driven type: the words stand still, the cut moves. words: 'word' | ['word', seconds]. Colours invert on every cut */
    burst(o) {
      const step = o.step || 60 / (o.bpm || 120) / 2, C = o.colors || [[B.ink, B.paper], [B.paper, B.ink], [B.accent, B.ink]]; let t = o.at; const out = [];
      o.words.forEach((q, i) => { const [w, d] = Array.isArray(q) ? q : [q, step], c = C[(o.hold ? Math.floor(i / o.hold) : i) % C.length], big = Math.min(fit(w, SW * (o.fill || .9), H * .42), o.max || S.pick(460, 330, 320)); out.push(shot('burst', { ...o, id: undefined, at: t, dur: d, in: i ? undefined : o.in, sfx: undefined }, { bg: c[0], motionBlur: false, layers: [T(w, { size: o.same || big, y: Y, color: c[1], enter: 'none', em: { color: c[0] === B.accent ? B.paper : B.accent }, maxW: 1e5, role: o.role || 'burst' })], sfx: [[0, 'tick', { gain: .5, pitch: 1 + i % 3 * .12 }]] })); t += d; });
      return list(out);
    },

    /** Words behind, subject in the middle, small caption in front: a real depth sandwich with rack focus */
    depth(o) {
      const s = Math.min(fit(o.back, W * .92, H * .6), S.pick(620, 420, 420));
      return list([shot('depth', o, { bg: o.bg || B.ink, camera: { x: [[0, -90], [o.dur, 90, 'sine']], zoom: push(o.dur, 1, 1.07), yaw: [[0, -5], [o.dur, 5, 'sine']], blur: o.blur ?? .35, focus: [[0, -420], [o.dur * .35, -420], [o.dur * .5, 0, 'swift']] }, layers: [T(o.back, { size: s * 1.12, maxW: 1e5, z: -420, y: Y * .5, color: o.backColor || B.accent, enter: 'fade', role: 'texture' }), o.mid || [], o.front && T(o.front, { size: S.pick(64, 60, 56), z: 160, y: S.pick(330, 330, 330), color: o.color || B.paper, at: o.dur * .4, shadow: true })] })]);
    },

    /** Converging timelines. strands: [{label, bg, color, scene:({i, w, h, story, size}) => layers}]; story(t) runs 0..1 on that strand's own clock.
     *  Split screen, then an intercut that accelerates, a hard silence, and one event where every strand is the same frame. */
    converge(o) {
      const n = o.strands.length, D = o.dur, a = D * (o.split || .34), quiet = o.silence ?? .5, ev = D * (o.event || .26), c = D - a - quiet - ev, out = [], story = i => { const kk = [1, .55, .3, .8][i % 4], tot = a + c; return t => clamp(1 - (1 - clamp(t / tot)) * (kk + .15)); };
      const pan = i => tall || S.format === 'square' ? [0, i / n, 1, 1 / n] : [i / n, 0, 1 / n, 1], pw = tall || S.format === 'square' ? W : W / n, ph = tall || S.format === 'square' ? H / n : H;
      o.strands.forEach((s, i) => { const st = story(i), side = i / (n - 1) - .5, f = pan(i); const from = tall || S.format === 'square' ? [i % 2 ? 1 : -1, f[1], 1, f[3]] : [f[0], i % 2 ? 1 : -1, f[2], 1];
        out.push(shot('strand', { ...o, id: `strand${i + 1}`, dur: a, in: undefined, sfx: undefined }, { bg: s.bg, grade: s.grade || o.grade || B.grade, view: [[0, from], [.35 + i * .1, f, 'outExpo']], camera: { x: tall ? [[0, side * 50], [a, side * -50, 'linear']] : 0, y: tall ? 0 : [[0, side * 60], [a, side * -60, 'linear']], zoom: push(a, 1, 1.12) }, layers: [s.scene({ i, w: pw, h: ph, story: st, size: Math.min(pw, ph), wide: false }), s.label && label(s.label, { color: s.color || '#fff', y: ph / 2 - S.pick(120, 64, 64), at: .5 + i * .1, size: S.pick(34, 40, 34) })], sfx: [[.1 + i * .1, 'whoosh', { gain: .4, dur: .4 }]] })); });
      const N = o.cuts || Math.max(6, Math.round(c / .32)), r = o.ratio || .84, first = c * (1 - r) / (1 - r ** N); let t = o.at + a;
      for (let j = 0; j < N; j++) { const d = first * r ** j, i = (j < N * .5 ? j : j * 2 + 1) % n, s = o.strands[i], el = t - o.at, st = story(i), z = 1.05 + (j / N) * 1.1 + (j % 2) * .25; out.push(shot('cut', { ...o, id: `cut${j + 1}`, at: t, dur: d, in: undefined, sfx: undefined }, { bg: s.bg, grade: s.grade || o.grade || B.grade, camera: { zoom: [[0, z], [d, z * 1.08, 'linear']], x: (i - (n - 1) / 2) * -30, roll: (j % 2 ? 1 : -1) * j * .35 }, layers: [s.scene({ i, w: W, h: H, story: q => st(q + el), size: Math.min(W, H) * .62, wide: true })], sfx: [[0, 'tick', { gain: .5 + j / N * .5, pitch: 1 + j * .05 }]] })); t += d; }
      const q = o.at + a + c; out.push(shot('silence', { ...o, id: 'silence', at: q, dur: quiet, in: undefined, sfx: undefined }, { bg: o.dark || '#000', layers: [] }));
      const E0 = q + quiet; out.push(shot('event', { ...o, id: 'event', at: E0, dur: ev, in: { type: 'flash', dur: .35 }, sfx: undefined }, { bg: o.eventBg || B.paper, camera: { zoom: [[0, 1.12], [ev, 1, 'outExpo']] }, layers: [o.eventLayers || [], o.eventText && T(o.eventText, { y: Y, at: .05, ...(o.eventType || {}) })], sfx: [[0, 'impact'], [.02, 'sub', { gain: .6 }], ...(o.sfx || [])] }));
      out[0].sfx.push([a + c, 'riser', { dur: Math.min(c, 3), gain: .8 }]); return list(out, { split: o.at, cut: o.at + a, silence: q, event: E0 });
    },

    /** The reflection that disobeys. Both halves say `text`; at breakAt the mirror turns round and says `truth` */
    mirror(o) {
      const br = o.breakAt || o.dur * .45, v = tall || S.format === 'square', A = v ? [0, 0, 1, .5] : [0, 0, .5, 1], C = v ? [0, .5, 1, .5] : [.5, 0, .5, 1], w = (v ? SW : W / 2 * .8), sz = o.size || Math.min(fit(o.text, w, H * .3), fit(o.truth, w, H * .3), S.pick(120, 110, 100)), flip = v ? { rx: 180 } : { ry: 180 }, key = v ? 'rx' : 'ry';
      const half = (id, view, bg, layers, extra) => shot(id, { ...o, id }, { bg, view, camera: { zoom: push(o.dur, 1, 1.08) }, layers, ...extra });
      return list([half('mirrorA', A, o.bg || B.paper, [T(o.text, { size: sz, maxW: w })]),
        half('mirrorB', C, o.bg2 || B.ink, [T(o.text, { size: sz, maxW: w, color: o.color2 || B.paper, ...flip, [key]: [[0, 180], [br, 180], [br + .22, 90, 'in']], until: br + .22 }), T(o.truth, { size: sz, maxW: w, color: o.truthColor || B.accent, at: br + .2, enter: 'none', [key]: [[br + .2, -90], [br + .75, 0, 'back']] })], { in: undefined, fisheye: [[0, 0], [br, 0], [br + .12, .35, 'out'], [br + .8, 0, 'spring']], rgb: [[0, 0], [br, 0], [br + .08, 5], [br + .6, 0, 'out']], sfx: [[br - .02, 'tape', { gain: .5 }], [br + .2, 'impact', { gain: .5 }]] })]);
    },

    /** Infinite mirror: the film falls into its own previous frame */
    infinite(o) { return list([shot('infinite', o, { bg: o.bg || B.ink, layers: [S.feedback({ s: o.scale || .74, rz: o.turn ?? 1.6, radius: 14, y: Y * .3 }), T(o.text, { size: S.pick(110, 100, 90), y: S.pick(-H * .38, -H * .3, -H * .38), color: o.color || B.paper, enter: 'mask' })], sfx: [[0, 'swell', { gain: .5 }]] })]); },

    /** Attention test with an honest replay. A tile changes while everyone watches something else; then we rewind and show it.
     *  copy: {task, miss, reveal}. The change stays on screen for over a second in the first pass, so the replay is fair. */
    attention(o) {
      const cp = { task: 'Count the orange dots.', miss: 'You missed something.', reveal: 'It was here the whole time.', ...o.copy }, d1 = o.dur * .42, d2 = o.dur * .18, d3 = o.dur - d1 - d2, cols = S.pick(9, 5, 7), rows = S.pick(4, 7, 5), s = S.pick(150, 150, 124), g = 24, odd = o.odd ?? Math.round(cols * rows * .72), gw = cols * (s + g), gh = rows * (s + g), oy = S.pick(70, 40, 60), pos = i => [(i % cols - (cols - 1) / 2) * (s + g), (Math.floor(i / cols) - (rows - 1) / 2) * (s + g) + oy], order = rng(9), when = [...Array(cols * rows)].map(() => order());
      const paint = tm => S.draw(gw, gh, (c, { t }) => { const u = tm(t); for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * (s + g) + g / 2, y = Math.floor(i / cols) * (s + g) + g / 2, on = i !== odd && when[i] < .3, p = clamp((u * 1.25 - when[i] * 2.4) * 6); c.fillStyle = 'rgba(20,20,22,.07)'; kit.rr(c, x, y, s, s, 28); c.fill(); if (on && p > 0) { c.fillStyle = B.accent; c.beginPath(); c.arc(x + s / 2, y + s / 2, s * .24 * ease.back(p), 0, 7); c.fill(); } if (i === odd && u > .38) { c.fillStyle = B.ink; c.font = `600 ${s * .5}px "${B.head}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.secret || '?', x + s / 2, y + s / 2 + 4); } } }, { y: oy });
      const top = S.pick(-H * .4, -H * .33, -H * .42), [ox, oyy] = pos(odd);
      return list([shot('look', { ...o, id: 'look', dur: d1 }, { bg: B.paper, camera: { zoom: push(d1, 1, 1.03) }, layers: [T(cp.task, { size: S.pick(84, 80, 72), y: top, dur: .4 }), paint(t => t / d1)], sfx: when.map((q, i) => q < .3 && i !== odd ? [Math.min(d1 - .1, q * 2.4 / 1.25 * d1), 'pop', { gain: .5, pitch: .8 + q * 2 }] : null).filter(Boolean) }),
        shot('miss', { ...o, id: 'miss', at: o.at + d1, dur: d2, in: undefined, sfx: undefined }, { bg: B.ink, layers: [T(cp.miss, { color: B.paper, y: Y, enter: 'none' })], sfx: [[0, 'sub', { gain: .6 }]] }),
        shot('replay', { ...o, id: 'replay', at: o.at + d1 + d2, dur: d3, in: undefined, sfx: undefined }, { bg: B.paper, camera: { zoom: [[0, 1], [.7, 1], [1.5, 1.55, 'swift']], x: [[0, 0], [.7, 0], [1.5, ox * .55, 'swift']], y: [[0, 0], [.7, 0], [1.5, oyy * .45, 'swift']] }, layers: [paint(t => t < .7 ? lerp(1, .36, ease.inOut(t / .7)) : lerp(.36, 1, (t - .7) / d1)), S.rect({ x: ox, y: oyy, w: s + 40, h: s + 40, radius: 46, color: B.accent, stroke: 7, at: 1, pop: { from: 1.7, ease: 'outExpo' } }), plate(cp.reveal, { size: S.pick(46, 46, 42), x: ox * .55, y: oyy + S.pick(-170, 190, -150), at: 1.35, maxW: S.pick(900, 520, 600) })], sfx: [[.05, 'tape', { gain: .7 }], [1, 'notify', { gain: .7 }]] })]);
    },

    /** Someone types, the camera leans in, the send button fires */
    prompt(o) {
      const w = S.pick(1240, 900, 940), p = kit.prompt({ w, h: 132, size: o.size || S.pick(46, 42, 42), font: B.head, accent: B.accent, text: o.text, start: .25, cps: o.cps || Math.max(18, o.text.length / (o.dur - 1)), y: Y }), keys = [...o.text].map((c, i) => i % 2 ? null : [.25 + i / (o.text.length / (p.typed - .25)), 'key', { gain: .55 }]).filter(Boolean), z = o.zoom || S.pick(1.7, 1.25, 1.35), e = p.typed, half = W / 2 / z, x0 = Math.min(0, half - w / 2 - 50), x1 = clamp(-w / 2 + 45 + o.text.length * (o.size || S.pick(46, 42, 42)) * .5 - half * .45, x0, -x0);
      return list([shot('prompt', o, { bg: o.bg || B.paper, camera: { zoom: [[0, z], [e, z], [e + .45, 1, 'swift']], x: [[0, x0], [e, x1, 'linear'], [e + .45, 0, 'swift']], y: Y * (1 - 1 / z) }, layers: [p, o.label && label(o.label, { y: Y - 130, at: e + .2 })], sfx: [...keys, [e + .3, 'click']] })], { sent: o.at + e + .3 });
    },

    /** Product tour: one continuous camera, the cursor is the actor. stops: [{t, x, y, zoom, say}] in window coordinates from the centre */
    tour(o) {
      const st = o.stops, w = o.w || S.pick(1500, 960, 980), h = o.h || S.pick(900, 1180, 900), win = kit.window({ w, h, title: o.title || '', image: o.image, fn: o.fn, dark: o.dark, font: B.head }), kz = [[0, st[0].zoom || 1]], kx = [[0, st[0].x * .8]], ky = [[0, st[0].y * .8]], path = [[0, st[0].x + 160, st[0].y + 140]], clicks = [];
      for (const s of st) { const g = Math.min(.75, s.t); kz.push([Math.max(kz[kz.length - 1][0], s.t - g), kz[kz.length - 1][1]], [s.t, s.zoom || 1, 'swift']); kx.push([kz[kz.length - 2][0], kx[kx.length - 1][1]], [s.t, s.x * (1 - .25 / (s.zoom || 1)), 'swift']); ky.push([kz[kz.length - 2][0], ky[ky.length - 1][1]], [s.t, s.y * (1 - .25 / (s.zoom || 1)), 'swift']); path.push([s.t, s.x, s.y]); if (s.click !== false) clicks.push(s.t + .08); path.push([s.t + .3, s.x, s.y]); }
      const out = [shot('tour', o, { bg: o.bg || B.paper, camera: { zoom: kz, x: kx, y: ky }, layers: [win, kit.cursor({ path, clicks, size: 46 })], sfx: clicks.map(c => [c, 'click']) })];
      if (st.some(s => s.say)) out.push({ id: 'tourSay' + n, overlay: true, start: o.at, end: o.at + o.dur, layers: st.map((s, i) => { return s.say ? plate(s.say, { at: s.t + .1, y: S.pick(H * .36, H * .22, H * .34), until: st[i + 1] ? st[i + 1].t - .1 : o.dur }) : null; }).flat().filter(Boolean) }); return list(out);
    },

    /** A tilted wall of cards: from one card to the whole wall. card(i, {w,h}) returns a layer factory's options or a layer */
    wall(o) {
      const N = o.n || S.pick(35, 35, 35), cw = o.w || S.pick(420, 340, 340), ch = o.h || S.pick(270, 420, 300), P = kit.wall({ n: N, cols: S.pick(7, 5, 6), w: cw, h: ch, gap: 34, stagger: 60 }), hero = o.hero ?? Math.floor(N / 2);
      return list([shot('wall', o, { bg: o.bg || B.ink, camera: { yaw: [[0, 0], [o.dur, -26, 'inOut']], pitch: [[0, 0], [o.dur, 16, 'inOut']], roll: [[0, 0], [o.dur, -7, 'inOut']], zoom: [[0, o.from || 2.4], [o.dur * .75, o.to || S.pick(.72, .62, .66), 'swift'], [o.dur, (o.to || S.pick(.72, .62, .66)) * .95, 'linear']], x: [[0, P[hero].x], [o.dur * .75, 0, 'swift']], y: [[0, P[hero].y], [o.dur * .75, 0, 'swift']], blur: .15 }, layers: P.map((p, i) => { const l = o.card(i, { w: cw, h: ch, hero: i === hero }); return { ...l, x: p.x, y: p.y, w: cw, h: ch, z: i === hero ? 30 : 0 }; }), sfx: [[o.dur * .4, 'whoosh', { dur: 1, gain: .7 }]] })]);
    },

    /** Numbered steps on one drawn line; the camera travels it. items: [[title, detail, layer?], ...] */
    steps(o) {
      const v = tall, gap = v ? 1250 : 1500, m = o.items.length, seg = o.dur / m, pos = i => v ? [0, i * gap] : [i * gap, i % 2 ? 120 : -40], kx = [[0, 0]], ky = [[0, pos(0)[1]]], sfx = [];
      for (let i = 1; i < m; i++) { const t = i * seg; kx.push([t - .32, pos(i - 1)[0]], [t + .22, pos(i)[0], 'ramp']); ky.push([t - .32, pos(i - 1)[1]], [t + .22, pos(i)[1], 'ramp']); sfx.push([t, 'whoosh', { dur: .5, gain: .6 }]); }
      const line = v ? S.rect({ x: -SW / 2 + 30, y: (m - 1) * gap / 2, w: 5, h: (m - 1) * gap + 900, color: B.accent, z: -1 }) : S.rect({ x: (m - 1) * gap / 2, y: 330, w: (m - 1) * gap + 2400, h: 5, color: B.accent, z: -1, wipe: [[0, .1], [o.dur, 1, 'linear']] });
      return list([shot('steps', o, { bg: o.bg || B.paper, camera: { x: kx, y: ky }, layers: [line, ...o.items.map(([t, d, extra], i) => { const [x, y] = pos(i), a = i * seg + (i ? .05 : 0), h = T(t, { x, y: y - 20 + Y * .3, at: a, size: S.pick(130, 104, 100), maxW: v ? SW - 90 : SW }); return [T(String(i + 1), { x: x - (v ? SW / 2 - 90 : 700) + (v ? 60 : 0), y: y - (v ? 330 : 270) + Y * .3, at: a, size: 130, color: B.accent, font: B.alt || B.head, enter: 'scale', stagger: 0 }), h, d && label(d, { x, y: y + h.h / 2 + 60 + Y * .3, at: a + .3, color: B.soft }), extra && { ...extra, x: x + (extra.x || 0), y: y + (extra.y || 0), at: a + (extra.at || .2) }]; })], sfx })]);
    },

    /** Two worlds, one frame. before/after: {text, bg, color, grade, layers}. The better world takes the frame at takeAt */
    compare(o) {
      const v = tall || S.format === 'square', tk = o.takeAt || o.dur * .6, half = (q, id, r0, r1) => shot(id, { ...o, id, in: undefined, sfx: undefined }, { bg: q.bg, grade: q.grade || B.grade, view: [[0, r0], [tk, r0], [tk + .45, r1, 'ramp']], camera: { zoom: push(o.dur, 1, 1.06) }, layers: [q.layers || [], q.text && T(q.text, { size: Math.min(fit(q.text, v ? SW : W * .4, H * .3), S.pick(110, 104, 96)), maxW: v ? SW : W * .42, color: q.color, at: q.at || 0 })] });
      const a = half({ grade: 'bleach-truth', bg: '#b9b7b2', color: '#2a2a2c', ...o.before }, 'before', v ? [0, 0, 1, .5] : [0, 0, .5, 1], v ? [0, 0, 1, .001] : [0, 0, .001, 1]), b = half({ bg: B.accent, color: B.ink, at: .5, ...o.after }, 'after', v ? [0, .5, 1, .5] : [.5, 0, .5, 1], [0, 0, 1, 1]);
      b.sfx = [[tk + .2, 'whoosh', { dur: .5 }], [tk + .42, 'impact', { gain: .6 }]]; return list([a, b]);
    },

    /** The moment of realisation: the subject keeps its size while the space behind it stretches away */
    dolly(o) {
      const F = [...Array(16)].map((_, i) => S.rect({ w: W * 1.25, h: H * 1.25, z: -i * 260 - 60, radius: 10, color: i % 4 === 3 ? B.accent : o.line || B.soft, stroke: 5, o: 1 - i / 18 }));
      return list([shot('dolly', o, { bg: o.bg || B.ink, camera: { lens: [[0, 120], [o.dur * .15, 120], [o.dur * .85, 17, 'inOut']], zoom: push(o.dur, 1, 1.04) }, layers: [F, T(o.text, { color: o.color || B.paper, y: Y, z: 1, order: 5 })], sfx: [[o.dur * .8, 'riser', { dur: o.dur * .7, gain: .55 }]] })]);
    },

    /** Hawk-eye: straight down on one object, then up until it is one of many */
    hawk(o) {
      const c = S.pick(17, 11, 13), r = S.pick(11, 17, 13), s = 170, g = 36, me = Math.floor(c * r / 2), rnd = rng(o.seed || 3);
      return list([shot('hawk', o, { bg: o.bg || '#e9e6de', camera: { zoom: [[0, o.from || 4.2], [o.dur * .8, .62, 'inOut'], [o.dur, .58, 'linear']], roll: [[0, -18], [o.dur, 6, 'inOut']], pitch: [[0, 0], [o.dur, 10, 'inOut']] }, layers: [...Array(c * r)].map((_, i) => { const x = (i % c - (c - 1) / 2) * (s + g), y = (Math.floor(i / c) - (r - 1) / 2) * (s + g), m = i === me, z = m ? 60 : rnd() * 46; return S.rect({ x, y, z, w: s, h: s, radius: 26, color: m ? B.accent : o.tile || '#fbfaf6', shadow: { size: 34 + z * .3, o: .2 } }); }).concat(o.text ? T(o.text, { size: S.pick(230, 170, 170), z: 170, at: o.dur * .5, color: B.ink, y: S.pick(-400, -480, -400), order: 999 }) : []), sfx: [[o.dur * .5, 'whoosh', { dur: 1.4, gain: .6 }]] })]);
    },

    /** One number that matters, with its source on screen. Never call it without a real source */
    number(o) {
      if (!o.source) throw Error('lib.number() needs `source`: a number without a source does not go on screen'); const sz = o.size || S.pick(420, 300, 290);
      return list([shot('number', o, { bg: o.bg || B.accent, camera: { zoom: push(o.dur, 1, 1.05) }, layers: [kit.counter({ to: o.to, from: o.from || 0, fmt: o.fmt, dur: o.roll || .9, size: sz, w: W, color: o.color || B.ink, font: B.head, weight: B.weight, y: Y - 40 }), o.label && T(o.label, { size: S.pick(64, 60, 54), y: Y + sz * .55, color: o.color || B.ink, at: .3 }), label(o.source, { y: S.pick(H * .4, H * .24, H * .38), color: o.color || B.ink, at: .5, o: .75 })], sfx: [[.05, 'shutter', { gain: .5 }], [.75, 'impact', { gain: .45 }]] })]);
    },

    /** Museum label: hairlines from details to short notes. notes: [{x,y,tx,ty,text}] (points on the picture -> label position) */
    annotate(o) {
      const s0 = .5, gap = Math.min(.55, (o.dur - 1.2) / o.notes.length), note = (q, at) => { const l = label(q.text, { y: q.ty, at, color: o.line || B.ink }); l.x = q.tx + (q.side === 'left' ? -1 : 1) * (l.w / 2 + 18); const m = (S.safe.r - S.safe.l) / 2 - l.w / 2; l.x = clamp(l.x, -Math.max(0, m), Math.max(0, m)); return l; }; return list([shot('annotate', o, { bg: o.bg || B.paper, camera: { zoom: push(o.dur, 1, 1.06) }, layers: [o.subject, kit.links({ links: o.notes.map((q, i) => [q.x, q.y, q.tx, q.ty, s0 + i * gap]), color: o.line || B.ink, width: 2.2, dur: .35, bend: 0 }), o.notes.map((q, i) => [S.rect({ x: q.x, y: q.y, w: 16, h: 16, radius: 'round', color: B.accent, at: s0 + i * gap, pop: {} }), note(q, s0 + i * gap + .2)])], sfx: o.notes.map((_, i) => [s0 + i * gap, 'tick']) })]);
    },

    /** The film shows its own edit: the real shot list as a timeline, a live playhead and the picture inside the picture */
    exposed(o) {
      const w = S.pick(1640, 980, 1000), h = S.pick(260, 330, 260), pv = S.pick(.47, .36, .47), pal = o.colors || [B.accent, B.paper, B.soft];
      const tl = S.draw(w, h, (c, { t }) => { const F = S.film.shots.filter(s => !s.overlay), D = S.duration, now = o.at + t, X = q => q / D * w; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, w, h); const rows = 3, rh = (h - 50) / rows; F.forEach((s, i) => { const x = X(s.start), ww = Math.max(2, X(s.end) - x - 2.5), y = 44 + (i % rows) * rh; c.globalAlpha = s.start <= now ? 1 : .32; c.fillStyle = pal[i % pal.length]; kit.rr(c, x, y, ww, rh - 8, Math.min(6, ww / 2)); c.fill(); }); c.globalAlpha = 1; c.fillStyle = B.soft; c.font = `400 22px "${B.mono}"`; for (let q = 0; q <= D; q += D > 30 ? 5 : 2) { c.fillRect(X(q), 24, 1.5, 10); c.fillText(q + 's', X(q) + 6, 32); } c.fillStyle = '#fff'; c.fillRect(X(now) - 2, 0, 4, h); c.beginPath(); c.moveTo(X(now) - 13, 0); c.lineTo(X(now) + 13, 0); c.lineTo(X(now), 18); c.fill(); }, { y: S.pick(330, 205, 330), radius: 14 });
      return list([shot('exposed', o, { bg: o.bg || '#0d0d0f', motionBlur: true, camera: { zoom: [[0, S.pick(1.9, 2.1, 1.9)], [.9, 1, 'swift'], [o.dur, 1.04, 'linear']], y: [[0, S.pick(-150, -190, -150)], [.9, 0, 'swift']] }, layers: [S.feedback({ s: pv, y: S.pick(-120, -330, -130), radius: 18 }), S.rect({ w: W * pv + 8, h: H * pv + 8, y: S.pick(-120, -330, -130), radius: 14, color: B.accent, stroke: 4 }), tl, o.text && T(o.text, { size: o.size || S.pick(54, 54, 48), color: B.paper, y: S.pick(-456, 455, -446), at: .8, maxW: W * .9 })], sfx: [[.3, 'whoosh', { gain: .5, dur: .9 }]] })]);
    },

    /** Close: name, one line, one address. Everything else has already been said */
    end(o) {
      if (!o.name && o.text) o = { ...o, name: o.text, line: o.line || o.sub }; if (!o.name) throw Error('end needs a name: in frames.json write "opts": {"name": "...", "line": "...", "url": "..."}');
      const nm = T(o.name, { size: o.size || Math.min(fit(o.name, SW * .8, H * .24), S.pick(200, 150, 140)), y: Y - 50, color: o.color || B.ink, enter: 'mask', stagger: .06 });
      return list([shot('end', o, { bg: o.bg || B.paper, camera: { zoom: push(o.dur, 1, 1.03) }, layers: [o.mark, nm, o.line && T(o.line, { size: o.lineSize || S.pick(56, 56, 50), y: Y - 50 + nm.h / 2 + 70 + ((o.lineSize || 56) - 56) * .5, color: o.color || B.ink, at: .35, em: { color: o.color ? o.color : B.accent } }), o.url && label(o.url, { y: Y - 50 + nm.h / 2 + S.pick(170, 230, 180), at: .7, color: o.color || B.ink })], sfx: [[.02, 'impact', { gain: .6 }], [.35, 'shimmer', { gain: .6 }]] })]);
    },
  };
  return addPlan(S, kit, L, { shot, push });
};
