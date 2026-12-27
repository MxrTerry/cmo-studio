// Words on words. Every frame of the film is walked without drawing a pixel: where is each piece of writing, and does another one sit on it?
// Counts titles, captions and what `draw` layers write with fillText. A client found "FINE DEL MONDO" landing on itself and captions among labels:
// every check looked at one text at a time, none looked at two.
import { Stage, clamp } from './core.js';

const area = r => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);
const cross = (a, b) => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
const alpha = c => { const m = /^rgba?\(([^)]+)\)$/.exec(String(c)); if (!m) return 1; const p = m[1].split(/[,/ ]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };

/** Everything written on the screen at T: [{ L, i, str, r:[x0,y0,x1,y1], o }] in film units */
export function inkAt(S, T) {
  const ink = [], W = S.W, H = S.H, tool = (S._ruler = S._ruler || new OffscreenCanvas(8, 8).getContext('2d'));
  const put = (M, V, l, t, r, b) => { const m = M.m, q = [[l, t], [r, t], [l, b], [r, b]].map(([x, y]) => { const w = m[3] * x + m[7] * y + M.d; return w < 1 ? null : [W / 2 + (m[0] * x + m[4] * y + m[12]) / w * W / 2, H / 2 - (m[1] * x + m[5] * y + m[13]) / w * H / 2]; }); if (q.some(p => !p)) return null; const X = q.map(p => p[0]), Y = q.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
  const tight = u => { if (u._ink) return u._ink; const q = u.q; if (!q || u.inl) return u._ink = [-u.w / 2, -u.h / 2, u.w / 2, u.h / 2]; tool.font = `${q.style} ${q.weight} ${q.size}px "${q.font}", sans-serif`; tool.letterSpacing = q.tracking * q.size + 'px'; const f = tool.measureText('x'), m = tool.measureText(u.s), by = (f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2; return u._ink = [-u.w / 2 - m.actualBoundingBoxLeft, by - m.actualBoundingBoxAscent, -u.w / 2 + m.actualBoundingBoxRight, by + m.actualBoundingBoxDescent]; };
  const pen = Object.create(S); // the same stage with a hand that measures instead of painting
  pen.upload = () => ({}); pen.live = { add() { } }; pen.dens = () => 1; pen.now = null;
  pen.matrix = (V, m) => (pen._M = S.matrix(V, m)); pen.quad = (V, L, w, h, M, q) => { const n = pen.now; if (n && n.copy === L && n.u && (q.op ?? 1) > .3) { const [l, t, r, b] = tight(n.u); let y0 = t, y1 = b; if (q.clip) { y0 = Math.max(t, -h / 2 + h * q.clip[1]); y1 = Math.min(b, -h / 2 + h * q.clip[3]); if (y1 <= y0) return; } const box = put(M, V, l, y0, r, y1); if (box) ink.push({ L: n.L, i: n.i, str: n.u.s || '', r: box, o: q.op ?? 1 }); } };
  pen.layer = function (V, s, L, t, first, G) {
    if (L.role === 'texture' || L.role === 'stamp') return; /* a stamp is put on other words on purpose */ if (L.kind === 'group') return Stage.prototype.layer.call(pen, V, s, L, t, first, G);
    if (L.kind === 'text') { const all = L.units; for (let i = 0; i < all.length; i++) { const u = all[i], tx = u.tx; const copy = { ...L, units: [u], _d: 1 }; pen.now = { L, u, i, copy }; u.tx = { i: 1, 'a-1': 1, a0: 1, a1: 1, a2: 1, a3: 1 }; try { Stage.prototype.layer.call(pen, V, s, copy, t, first, G); } finally { u.tx = tx; } } pen.now = null; return; }
    if (L.kind !== 'draw' || typeof L.fn !== 'function') return; const at = L.at || 0, lt = t - at; if (lt < 0 || (L.until != null && t > L.until)) return;
    const pad = L.pad || 0, w = L.w + pad * 2, h = L.h + pad * 2, c = new OffscreenCanvas(Math.max(2, Math.ceil(w / 8)), Math.max(2, Math.ceil(h / 8))), x = c.getContext('2d'), said = []; x.scale(c.width / w, c.height / h); x.translate(pad, pad); const B = x.getTransform().inverse(), write = (str, X, Y) => { const a = x.globalAlpha * alpha(x.fillStyle); if (a < .3 || !String(str).trim() || said.some(q => q[0] === String(str) && q[6] === X && q[7] === Y)) return; const m = x.measureText(str), M = B.multiply(x.getTransform()), P = [[X - m.actualBoundingBoxLeft, Y - m.actualBoundingBoxAscent], [X + m.actualBoundingBoxRight, Y + m.actualBoundingBoxDescent]].map(([p, q]) => new DOMPoint(p, q).matrixTransform(M)); said.push([String(str), Math.min(P[0].x, P[1].x) - L.w / 2, Math.min(P[0].y, P[1].y) - L.h / 2, Math.max(P[0].x, P[1].x) - L.w / 2, Math.max(P[0].y, P[1].y) - L.h / 2, a, X, Y]); };
    x.fillText = write; x.strokeText = write; try { L.fn(x, { t: lt, u: clamp(t / s.dur), w: L.w, h: L.h, dur: s.dur }); } catch { return; } if (!said.length) return;
    let M = null, op = 1; const keep = pen.quad; pen.quad = (V2, L2, a, b, m, q) => { M = m; op = q.op ?? 1; }; try { Stage.prototype.layer.call(pen, V, s, { ...L, kind: 'rect', color: '#fff', colorFn: null, shadow: null }, t, first, G); } finally { pen.quad = keep; } if (!M || op < .3) return;
    said.forEach(([str, l, y, r, b, a], i) => { const box = put(M, V, l, y, r, b); if (box) ink.push({ L, i, str, r: box, o: a * op, drawn: true }); });
  };
  for (const s of S.active(T)) { if (s.view) continue; const t = T - s.start, V = S.view(S.cam(s, t)); for (const L of s.layers || []) if (L) pen.layer(V, s, L, t, true, null); }
  return ink.filter(k => k.r[2] > 0 && k.r[0] < W && k.r[3] > 0 && k.r[1] < H);
}

/** Pairs that touch, with the seconds in which they do. `seen(T, rect)` may say that a piece is too dark to count */
export async function collisions({ S, film, from = 0, to = S.duration, seen }) {
  const fps = film.fps || 30, open = new Map(), out = [], ids = new Map(), id = L => ids.get(L) || (ids.set(L, ids.size + 1), ids.get(L)), name = k => k.L.kind === 'text' ? k.L.str.replace(/[*{}\n]/g, ' ').slice(0, 28) : k.str.slice(0, 28);
  const rest = new Map(), calm = (a, b) => { const key = id(a.L) + ':' + a.i + ':' + b.i; if (!rest.has(key)) { const p = a.L.units[a.i], q = b.L.units[b.i], R = u => [u.x + u._ink[0], u.y + u._ink[1], u.x + u._ink[2], u.y + u._ink[3]]; rest.set(key, cross(R(p), R(q)) / Math.max(1, Math.min(area(R(p)), area(R(q))))); } return rest.get(key); };
  for (let f = Math.round(from * fps); f < Math.round(to * fps); f++) { const T = f / fps, K = inkAt(S, T), now = new Set();
    for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const a = K[i], b = K[j], own = a.L === b.L; if (own && a.str === b.str && a.drawn) continue; const least = Math.min(area(a.r), area(b.r)); if (least < 60) continue;
      let hit = cross(a.r, b.r) / least; if (own && a.L.kind === 'text') hit -= calm(a, b); let kind = hit > (!own ? .03 : a.L.kind === 'text' && a.L.st.split === 'char' ? .12 : .05) ? 'on' : null;
      const cap = own ? null : a.L.role === 'caption' ? [a, b] : b.L.role === 'caption' ? [b, a] : null; if (!kind && cap && cap[1].L.role !== 'caption') { const [c, o] = cap, line = K.filter(k => k.L === c.L).reduce((r, k) => [Math.min(r[0], k.r[0]), Math.min(r[1], k.r[1]), Math.max(r[2], k.r[2]), Math.max(r[3], k.r[3])], [1e9, 1e9, -1e9, -1e9]), gap = (c.L.fontSize || (c.L.st || {}).size || 50) * .9; if (cross([line[0] - gap, line[1] - gap, line[2] + gap, line[3] + gap], o.r) > 0) kind = 'near'; }
      if (!kind) continue; const key = [id(a.L), id(b.L), kind, own && a.L.kind === 'text' ? '' : a.drawn ? a.str : '', own && a.L.kind === 'text' ? '' : b.drawn ? b.str : ''].join('|'); now.add(key);
      const r = open.get(key); if (r) { r.end = T + 1 / fps; r.worst = Math.max(r.worst, hit); } else { const e = { kind, own, a: name(a), b: name(b), cap: cap ? K.filter(k => k.L === cap[0].L).map(k => k.str).join(' ').slice(0, 40) : '', other: cap ? name(cap[1]) : '', pa: a.str, pb: b.str, char: own && a.L.kind === 'text' && a.L.st.split === 'char', start: T, end: T + 1 / fps, worst: hit, drawn: [a, b].filter(k => k.drawn && k.L.role !== 'caption').map(k => k.str), shot: (S.active(T).find(s => !s.overlay) || {}).id || '' }; open.set(key, e); out.push(e); } }
    for (const key of [...open.keys()]) if (!now.has(key)) open.delete(key); }
  const long = out.filter(e => e.end - e.start > (e.kind === 'near' ? .3 : e.char ? .2 : e.own ? .05 : .1)); // one or two frames cannot be read as a mistake
  if (!seen) return long; const keep = []; for (const e of long) { if (!e.drawn.length) { keep.push(e); continue; } let ok = false; for (const p of [.15, .5, .85]) { const T = Math.round((e.start + (e.end - e.start) * p) * fps) / fps, K = inkAt(S, T).filter(k => k.drawn && e.drawn.includes(k.str)); if (K.length && (await Promise.all(K.map(k => seen(T, k.r)))).every(Boolean)) { ok = true; break; } } if (ok) keep.push(e); } return keep; // writing that somebody has put out in the dark does not disturb
}

/** One line for each place, not one for each letter */
export function report(list) {
  const g = new Map(); for (const e of list) { const key = e.shot + '|' + e.kind + '|' + (e.own ? e.a : e.cap || [e.a, e.b].sort()[0]); const q = g.get(key); if (q) { q.start = Math.min(q.start, e.start); q.end = Math.max(q.end, e.end); q.with.add(e.own ? e.pb : e.cap ? e.other : e.b); } else g.set(key, { ...e, a: e.cap || e.a, with: new Set([e.own ? e.pb : e.cap ? e.other : e.b]) }); }
  return [...g.values()].sort((a, b) => a.start - b.start).map(e => e.kind === 'near' ? `words too close: ${e.shot} ${e.start.toFixed(2)}-${e.end.toFixed(2)}s, the caption has no lane of its own ("${e.a}" beside "${[...e.with].slice(0, 3).join('", "')}"). Move the other writing away, or keep the band of the captions empty` : e.own ? `words on words: ${e.shot} ${e.start.toFixed(2)}-${e.end.toFixed(2)}s, "${e.a}" lands on itself (at "${[...e.with].slice(0, 3).join('", "')}"). Let one piece settle before the next (longer stagger, shorter dur) or use an entrance that does not grow` : `words on words: ${e.shot} ${e.start.toFixed(2)}-${e.end.toFixed(2)}s, "${e.a}" and "${[...e.with].slice(0, 3).join('", "')}" sit on each other. Move one, or let it leave first; if it is hidden behind something, end it with until`);
}
