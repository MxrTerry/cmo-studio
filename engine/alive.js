// Two laws that eyes had let through (crafts/alive.md), measured on the film:
// 11 nothing moves like a machine: what we move accelerates and brakes, or its stop is answered (rebound, recoil, squash);
// 12 a drawn object is an object: its parts are planes projected by the engine, they meet where they are hinged, and a fresh eye has named it.
import { ease, k, Stage } from './core.js';

const flat = Ls => (Ls || []).flatMap(L => !L ? [] : L.kind === 'group' ? flat(L.layers) : [L]), v = (x, t, u, d = 0) => typeof x === 'function' ? x(t, u) : Array.isArray(x) ? (Array.isArray(x[0]) ? k(x, t) : d) : x ?? d, words = s => String(s || '').trim().split(/\s+/).filter(Boolean).length, n1 = x => +x.toFixed(1), moves = x => typeof x === 'function' || (Array.isArray(x) && Array.isArray(x[0]) && x.length > 1);
const curve = e => typeof e === 'function' ? e : ease[e] || ease.inOut, name = L => L.id || (L.str ? `"${String(L.str).slice(0, 20).replace(/\n/g, ' ')}"` : L.kind);

/** speeds of one thing in pixels a frame, channel by channel. big: how far its edge is from its centre */
function speeds(get, N, fps, dur) { const out = {}; for (const [c, f] of Object.entries(get)) { const P = []; for (let i = 0; i <= N; i++) P.push(f(i / fps, i / fps / dur)); out[c] = P.slice(1).map((p, i) => p - P[i]); } return out; }
/** the faults of a movement: dead stops with no answer, and long stretches at one speed */
export function robotic(V, seen, N) {
  const F = [], C = Object.keys(V), A = c => V[c].map(Math.abs), all = i => C.reduce((a, c) => a + Math.abs(V[c][i] || 0), 0);
  for (const c of C) { const a = A(c), peak = Math.max(...a), sum = a.reduce((p, q) => p + q, 0); if (sum < 24 || peak < 2) continue;
    for (let i = 1; i < N - 3; i++) { if (a[i] < Math.max(8, .3 * peak) || a[i + 1] > .1 * a[i] || a[i + 2] > .1 * a[i] || a[i - 1] < .08 * a[i] || !seen(i + 1)) continue; let r = 0; for (let j = i + 1; j < Math.min(N, i + 11); j++) r += all(j); if (r < 2.5) F.push(`stops dead at frame ${i + 1} from ${Math.round(a[i])} px a frame, and nothing answers`); }
    let run = 0, worst = 0, at = 0; for (let i = 1; i < N; i++) { const same = a[i] > 1.5 && Math.abs(a[i] - a[i - 1]) < .015 * a[i] && Math.sign(V[c][i]) === Math.sign(V[c][i - 1]) && seen(i); run = same ? run + 1 : 0; if (run > worst) { worst = run; at = i - run; } } if (worst >= 12) F.push(`moves at one speed for ${worst} frames from ${at}`); }
  return [...new Set(F)];
}

export function checkAlive({ S, film, bad, soft }) {
  const fps = 30; for (const s of film.shots) { const N = Math.round((s.end - s.start) * fps), dur = s.end - s.start, F = [];
    for (const L of flat(s.layers)) { if (L.role === 'texture' || words(L.steady) >= 4) continue; if (L.steady) F.push(`${name(L)}: steady needs the reason in words, why this may move at one speed`);
      if (L.kind === 'text') { const st = L.st || {}, on = !['none', 'fade', 'type', 'decode', undefined].includes(st.enter); if (on && !st.live) { const e = curve(st.ease), land = (e(1) - e(.94)) / .06; let over = 0; for (let q = .3; q < 1; q += .02) over = Math.max(over, e(q)); if (land > .55 && over < 1.004) F.push(`${name(L)} arrives at full speed and stops dead (${typeof st.ease === 'string' ? st.ease : 'own curve'}): brake it, or S.spring(.2 to .35)`); } if (st.exit && st.exit.ease === 'linear') F.push(`${name(L)} leaves at one speed: it needs a start`); }
      const chan = ['x', 'y', 'z', 's', 'rx', 'ry', 'rz'].filter(c => moves(L[c])); if (!chan.length) continue; const t0 = L.at || 0, at = c => (t, u) => v(L[c], t - t0, u, c === 's' ? 1 : 0), big = Math.max(L.w || 0, L.h || 0) / 2 * Math.abs(v(L.s, dur / 2, .5, 1) || 1), k1 = { s: Math.max(L.w || 0, L.h || 0) / 2, rx: big * Math.PI / 180, ry: big * Math.PI / 180, rz: big * Math.PI / 180 };
      const V = speeds(Object.fromEntries(chan.map(c => [c, (t, u) => at(c)(t, u) * (k1[c] ?? 1)])), N, fps, dur), seen = i => { const t = i / fps; return t >= (L.starts ?? t0) - .01 && (L.until == null || t < t0 + L.until) && v(L.o, t - t0, t / dur, 1) > .06 && i < N - 2 && Math.abs(v(L.x, t - t0, t / dur)) < S.W && Math.abs(v(L.y, t - t0, t / dur)) < S.H; };
      for (const f of robotic(V, seen, N)) F.push(`${name(L)} ${f}`); }
    const cam = s.camera; if (cam && typeof cam === 'object' && !cam.steady) { const C = ['x', 'y', 'z', 'zoom', 'rx', 'ry', 'rz'].filter(c => moves(cam[c])), K = { zoom: S.H / 2, rx: S.H / 115, ry: S.H / 115, rz: S.H / 115 }; if (C.length) for (const f of robotic(speeds(Object.fromEntries(C.map(c => [c, (t, u) => v(cam[c], t, u, c === 'zoom' ? 1 : 0) * (K[c] ?? 1)])), N, fps, dur), () => true, N)) if (/dead/.test(f)) F.push(`the camera ${f}`); }
    if (F.length) bad('law-alive', `${s.id}: ${F.slice(0, 5).join('; ')}. Accelerate and brake, or let the stop be answered: a rebound, a recoil, a squash (crafts/alive.md)`); }
}

/** the four corners of a layer in space */
const corners = (L, t, u) => { const A = Stage.axes(v(L.rx, t, u), v(L.ry, t, u), v(L.rz, t, u), v(L.s, t, u, 1)), P = ['x', 'y', 'z'].map(c => v(L[c], t, u)); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => P.map((p, i) => p + A.ax[i] * a * L.w / 2 + A.ay[i] * b * L.h / 2)); }, far = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const stamp = Ls => { let h = 7; for (const ch of Ls.map(L => [L.w, L.h, L.id, String(L.fn || ''), ...['rx', 'ry', 'rz', 'z'].map(c => String(L[c]))].join('|')).join('#')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h.toString(36); };

/** What a drawing looks like, not how it is written: a helper changed far from the layer changes the picture and not its code. Three stills 200 points wide (at 56 a loop on a coat could vanish unseen), few tones, and where the layer stands: a hair's breadth does not count */
export function print(L, dur, H = 1080) {
  if (L.kind !== 'draw' || typeof L.fn !== 'function') return ''; const w = Math.max(1, L.w || 1), h = Math.max(1, L.h || 1), z = Math.min(1, 200 / Math.max(w, h)); let a = 5381;
  for (const u of [.2, .55, .9]) { const add = n => { a = (Math.imul(a, 33) + n) >>> 0; }; for (const c of ['x', 'y', 's', 'rx', 'ry', 'rz']) { const n = +v(L[c], dur * u, u, 0); add(Number.isFinite(n) ? Math.round(c === 'x' || c === 'y' ? n / H * 60 : n * 4) : 0); } try { const c = new OffscreenCanvas(Math.ceil(w * z), Math.ceil(h * z)), x = c.getContext('2d', { willReadFrequently: true }); x.scale(z, z); L.fn(x, { t: dur * u, u, w, h, dur }); const d = x.getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) add(d[i + 3] < 64 ? 0 : 1 + (d[i] >> 6) + (d[i + 1] >> 6) * 4 + (d[i + 2] >> 6) * 16); } catch { add(9); } if (L.static) break; }
  return a.toString(36);
}

/** film.objects: [{ name, shot, at, parts: [ids], hinges: [[id, id]], real: 'its measures in life' }] or 'none: why'. objects.json: what fresh eyes said, [{ name, called, wrong, stamp }] */
export function checkObjects({ film, objects, final, bad, soft }) {
  const drawn = film.shots.flatMap(s => flat(s.layers).filter(L => L.kind === 'draw' && L.id && L.role !== 'texture' && !/shadow|light|glow|grain/i.test(L.id)).map(L => `${s.id}/${L.id}`)), O = film.objects; if (!drawn.length && !O) return;
  if (!O) return bad('law-object', `drawn by us: ${[...new Set(drawn)].slice(0, 9).join(', ')}. Which of them is a thing that somebody has to recognise? film.objects: [{ name, shot, at, parts, hinges, real }], or 'none: ' and why (crafts/alive.md 2)`); if (typeof O === 'string') { if (!/^none: /.test(O) || words(O) < 6) bad('law-object', "objects: 'none: ' and at least five words, why nothing drawn here has to be recognised"); return; }
  for (const o of O) { const s = film.shots.find(q => q.id === o.shot), E = []; if (!s) { bad('law-object', `${o.name}: there is no shot "${o.shot}"`); continue; } const all = flat(s.layers), P = (o.parts || []).map(i => all.find(L => L.id === i)), t = (o.at ?? s.start) - s.start, u = t / (s.end - s.start); if (!P.length || P.some(x => !x)) { bad('law-object', `${o.name}: parts must be the ids of its layers (missing: ${(o.parts || []).filter((_, i) => !P[i]).join(', ') || 'all'})`); continue; }
    if (words(o.real) < 5 || !/\d/.test(o.real)) E.push('real: write its measures in life before drawing it'); if (P.length > 1 && !(o.hinges || []).length && P.some(L => Math.abs(v(L.rx, t, u)) + Math.abs(v(L.ry, t, u)) > 8)) E.push('some of its parts are turned in space: hinges says which two share an edge');
    for (const [a, b] of o.hinges || []) { const A = all.find(L => L.id === a), B = all.find(L => L.id === b); if (!A || !B) { E.push(`hinge ${a} + ${b}: no such part`); continue; } const p = corners(A, t, u), q = corners(B, t, u), tol = Math.max(far(p[0], p[1]), far(p[1], p[2])) * .05; let best = 1e9; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const [p1, p2, q1, q2] = [p[i], p[(i + 1) % 4], q[j], q[(j + 1) % 4]]; best = Math.min(best, Math.max(far(p1, q1), far(p2, q2)), Math.max(far(p1, q2), far(p2, q1))); } if (best > tol) E.push(`${a} and ${b} do not share an edge (${Math.round(best)} px apart in space): one of them is turned the wrong way, or has the wrong size`); }
    const j = (Array.isArray(objects) ? objects : (objects || {}).objects || []).find(q => q.name === o.name), old = stamp(P), st = old + '-' + P.map(L => print(L, s.end - s.start)).join('').slice(0, 24); if (final) { if (!j) E.push(`no fresh eye has named it: still at ${o.at} s, one question, "what is this and what is wrong with it?", answer in objects.json with stamp "${st}"`); else if (j.stamp !== st && j.stamp !== old) E.push(`it changed after it was looked at: ask again, stamp "${st}"`); else if (!String(j.called || '').toLowerCase().split(/\W+/).some(w => w.length > 2 && (o.name.toLowerCase().includes(w) || o.name.toLowerCase().split(/\W+/).some(z => z.length > 3 && w.includes(z))))) E.push(`a stranger called it "${j.called}"`); else if (!/^(nothing|none)\b/i.test(String(j.wrong || ''))) E.push(`a stranger found: ${j.wrong || 'no answer'}`); }
    if (E.length) bad('law-object', `${o.name}: ${E.join('; ')}`); }
}
