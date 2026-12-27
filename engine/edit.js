// Editing real footage from its words and its sound, and borrowing the camera of a reference video.
// Everything here is plain arithmetic: no model to download, no program to install.

const num = s => { const m = String(s).trim().replace(',', '.').split(':').map(Number); return m.reduce((a, b) => a * 60 + b, 0); };
const spread = (text, s, e) => { const w = text.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean), L = w.map(x => x.length + 1.5), T = L.reduce((a, b) => a + b, 0) || 1; let t = s; return w.map((x, i) => { const d = (e - s) * L[i] / T, r = { w: x, s: +t.toFixed(3), e: +(t + d * .94).toFixed(3) }; t += d; return r; }); };

/** Any transcript -> [{w, s, e}] in seconds. Takes SRT, VTT, Whisper JSON, voice.json entries, or the list itself.
 *  SRT and VTT only time whole lines: the words inside are spread by length, so check cuts that fall inside a line. */
export function toWords(d) {
  if (typeof d === 'string') { const t = d.replace(/^\uFEFF/, '').replace(/\r/g, ''); if (/^\s*[\[{]/.test(t)) return toWords(JSON.parse(t)); const out = []; for (const b of t.split(/\n{2,}/)) { const l = b.split('\n'), i = l.findIndex(x => x.includes('-->')); if (i < 0) continue; const [a, z] = l[i].split('-->').map(x => num(x.trim().split(/\s/)[0])); out.push(...spread(l.slice(i + 1).join(' '), a, z)); } if (!out.length) throw Error('Transcript not understood: use SRT, VTT or JSON with word times'); return out; }
  if (d.words) return toWords(d.words); if (d.segments) return d.segments.flatMap(s => s.words && s.words.length ? toWords(s.words) : spread(s.text, s.start ?? s.s, s.end ?? s.e));
  if (Array.isArray(d)) return d.map(x => ({ w: String(x.w ?? x.word ?? x.text ?? '').trim(), s: +(x.s ?? x.start), e: +(x.e ?? x.end) })).filter(x => x.w && x.e >= x.s); throw Error('Transcript not understood');
}

const plain = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}' ]/gu, '');
export const FILLERS = { en: ['um', 'uh', 'uhm', 'erm', 'hmm', 'mmm', 'ah'], it: ['ehm', 'eh', 'mmm', 'uhm', 'mh', 'emm'] };
/** Words -> parts of the source to keep. gap: a pause longer than this is cut; pad: air left around speech; drop: words to remove;
 *  remove: [[from,to],...] in source seconds; keep: only these ranges. Repeated takes are a judgement: list them in `remove`. */
export function cutList(words, { gap = .55, pad = .09, drop = [...FILLERS.en, ...FILLERS.it], remove = [], keep = null, min = .25 } = {}) {
  const bad = new Set(drop.map(plain)), W = words.filter(x => !bad.has(plain(x.w)) && !remove.some(([a, b]) => (x.s + x.e) / 2 >= a && (x.s + x.e) / 2 < b) && (!keep || keep.some(([a, b]) => x.s >= a - .02 && x.e <= b + .02))); if (!W.length) throw Error('Nothing left after the cuts'); const out = [];
  const gone = words.filter(x => !W.includes(x)); let c = null; for (const x of W) { const hole = c && gone.some(g => g.s >= c.last - .01 && g.e <= x.s + .01); if (c && !hole && x.s - c.last <= gap) { c.last = x.e; c.n++; } else { if (c) out.push(c); c = { first: x.s, last: x.e, n: 1 }; } } out.push(c);
  const S = out.map(o => ({ from: o.first - pad, to: o.last + pad })); for (const s of S) { for (const g of gone) { if (g.e <= s.from + pad + .01 && g.e > s.from) s.from = Math.min(g.e + .01, s.from + pad); if (g.s >= s.to - pad - .01 && g.s < s.to) s.to = Math.max(g.s - .01, s.to - pad); } s.from = Math.max(0, s.from); }
  for (let i = 1; i < S.length; i++) if (S[i].from < S[i - 1].to) { const m = (S[i].from + S[i - 1].to) / 2; S[i].from = S[i - 1].to = m; } return S.filter(s => s.to - s.from >= min).map(s => ({ from: +s.from.toFixed(3), to: +s.to.toFixed(3) }));
}
/** Parts -> film clock. words come back on the film's time */
export function timeline(cuts, words = [], at = 0) {
  let t = at; const seg = cuts.map(c => { const s = { ...c, at: t }; t += c.to - c.from; return s; }), film = q => { const s = seg.find(x => q >= x.from - 1e-3 && q <= x.to + 1e-3); return s ? s.at + q - s.from : null; };
  return { seg, end: t, dur: t - at, film, source: q => { let s = seg[0]; for (const x of seg) if (q >= x.at - 1e-6) s = x; return Math.min(s.to, s.from + Math.max(0, q - s.at)); }, words: words.map(w => { const a = film((w.s + w.e) / 2); return a == null ? null : { ...w, s: a - (w.e - w.s) / 2, e: a + (w.e - w.s) / 2 }; }).filter(Boolean) };
}

/** The sound author's score on the film's clock. Lines keep their written pauses: the recording is separated between two words.
 *  A line with no recording yet is timed by estimate (2.5 words a second), so the pictures can be cut before a voice is paid for. */
export function placeScore(score, vo = {}, have = () => true) {
  const voice = [], words = [], line = {}, todo = [], late = []; let clock = 0;
  for (const l of score.lines || []) { if (!String(l.text || '').trim()) continue;
    const v = vo[l.id], raw = String(l.text).split(/\s+/).filter(Boolean), at = l.at ?? clock, B = (v && v.from) || 0, W = v && v.words && v.words.length ? v.words.map(x => ({ w: x.w, s: x.s - B, e: x.e - B })) : spread(l.text, 0, (v && v.dur) || raw.length / 2.5), gaps = (l.gaps || []).map(([n, s]) => [n, s]).filter(([n, s]) => n > 0 && n < W.length && s > 0).sort((a, b) => a[0] - b[0]);
    const cut = []; let from = 0, k = 0, shift = 0; const mine = []; for (const [n, sec] of [...gaps, [W.length, 0]]) { const last = n >= W.length, to = last ? null : (W[n - 1].e + W[n].s) / 2; cut.push({ from, to, at: at + from + shift }); for (; k < n; k++) mine.push({ w: W[k].w, s: at + W[k].s + shift, e: at + W[k].e + shift }); if (!last) { from = to; shift += Math.max(0, sec - (W[n].s - W[n - 1].e)); } }
    const end = mine[mine.length - 1].e; line[l.id] = { at, end, words: mine, emotion: l.emotion, intent: l.intent, estimated: !v }; words.push(...mine); if (at < clock - .02 && voice.length + todo.length) late.push(l.id); clock = end + (l.after ?? .35);
    if (v) for (const c of cut) voice.push({ src: 'voice/' + v.file, at: c.at, from: c.from + B, ...(c.to == null ? { to: Math.min(W[W.length - 1].e + (l.tail ?? .35) + B, v.to ?? 1e9), trim: true } : { to: c.to + B }), gain: l.gain, cut: true }); else todo.push(l.id);
  }
  const sfx = [], beds = []; for (const x of score.sfx || []) { const src = `assets/sound/${x.id}.mp3`; if (!have(src)) { todo.push(x.id); continue; } if (x.loop) beds.push({ src, at: x.at || 0, to: x.to, gain: x.gain }); else for (const at of [].concat(x.at)) sfx.push({ at, src, gain: x.gain, peak: x.peak }); }
  const M = score.music, ms = M && `assets/sound/${M.id || 'music'}.mp3`; return { voice, words, line, sfx, beds, music: M && have(ms) ? { src: ms, gain: M.gain, silence: M.silence, loop: false } : M && M.style ? (({ id, prompt, seconds, plan, instrumental, ...m }) => m)(M) : null, end: clock, todo, late };
}

/** One performance of the whole script, cut into its lines: the words of a transcript are matched to the words of voice/score.json. Returns the entries of voice/voice.json */
export function sliceTake(score, heard, file) {
  const key = t => String(t).toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, ''), H = heard.filter(x => key(x.w)), want = []; for (const l of score.lines) for (const w of String(l.text).split(/\s+/).filter(x => key(x))) want.push({ id: l.id, w });
  const n = want.length, m = H.length, D = Array.from({ length: n + 1 }, (_, i) => { const r = new Float32Array(m + 1); r[0] = i; return r; }); for (let j = 1; j <= m; j++) D[0][j] = j; const c = (i, j) => { const a = key(want[i - 1].w), b = key(H[j - 1].w); return a === b ? 0 : a[0] === b[0] ? .6 : 1; }; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + c(i, j), D[i - 1][j] + 1, D[i][j - 1] + 1);
  for (let i = n, j = m; i > 0;) { if (j > 0 && Math.abs(D[i][j] - D[i - 1][j - 1] - c(i, j)) < 1e-3) { want[i - 1].h = H[j - 1]; want[i - 1].ok = c(i, j) === 0; i--; j--; } else if (j > 0 && Math.abs(D[i][j] - D[i][j - 1] - 1) < 1e-3) j--; else i--; }
  const wrong = want.filter(x => !x.ok).map(x => `${x.id}: "${x.w}" was heard as "${x.h ? x.h.w : 'nothing'}"`); want.forEach((x, i) => { if (!x.h) { const p = want[i - 1] && want[i - 1].h, q = want.slice(i + 1).find(y => y.h); const s = p ? p.e : 0, e = q ? q.h.s : s + .3; x.h = { s, e: Math.max(e, s + .05) }; } });
  const lines = score.lines.map(l => { const W = want.filter(x => x.id === l.id); return { id: l.id, file, text: l.text, words: W.map(x => ({ w: x.w, s: x.h.s, e: x.h.e })) }; }); lines.forEach((l, i) => { const a = i ? lines[i - 1].words.at(-1).e : 0, b = l.words[0].s, z = l.words.at(-1).e, q = lines[i + 1] ? lines[i + 1].words[0].s : z + .6; l.from = +Math.max(a, b - Math.min(.12, (b - a) / 2)).toFixed(3); l.to = +(z + Math.min(.4, (q - z) * .7)).toFixed(3); l.dur = +(z - l.from).toFixed(3); });
  return { lines, wrong };
}

/** Moves the cuts between the lines of a take into the real silence of the sound: transcripts are off by a tenth of a second. Returns the lines with no silence before them */
export function snapLines(buf, lines) {
  const sr = buf.sampleRate, d = buf.getChannelData(0), hop = Math.round(sr * .01), db = i => { let s = 0; for (let j = i * hop; j < (i + 1) * hop && j < d.length; j++) s += d[j] * d[j]; return 10 * Math.log10(s / hop + 1e-9); }, tight = [];
  for (let k = 1; k < lines.length; k++) {
    const A = lines[k - 1], B = lines[k], p = A.words[A.words.length - 1], q = B.words[0], i0 = Math.round((p.s + (p.e - p.s) * .4) * 100), i1 = Math.round(Math.min(q.e, q.s + .25) * 100), E = []; for (let i = i0; i <= i1; i++) E.push(db(i)); const th = Math.max(-52, Math.min(...E) + 6); let best = [0, 0], c = null; E.forEach((e, i) => { if (e <= th) { c = c || [i, i]; c[1] = i + 1; if (c[1] - c[0] > best[1] - best[0]) best = [...c]; } else c = null; });
    const a = (i0 + best[0]) / 100, b = (i0 + best[1]) / 100, len = b - a; if (len < .08) tight.push(B.id); p.e = Math.max(p.s + .05, Math.min(p.e, a + .02)); q.s = Math.max(q.s, b); if (q.e < q.s + .05) q.e = q.s + .05; A.to = +(a + Math.min(.3, len * .6)).toFixed(3); B.from = +(b - Math.min(.05, len * .3)).toFixed(3); A.dur = +(p.e - A.from).toFixed(3); B.dur = +(B.words[B.words.length - 1].e - B.from).toFixed(3);
  }
  return tight;
}

/** Speech and pauses from loudness alone. Works on any language, needs no transcript */
export function findSpeech(buf, { gap = .45, min = .2 } = {}) {
  const sr = buf.sampleRate, hop = Math.round(sr * .02), chs = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)), N = Math.floor(buf.length / hop), e = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (const a of chs) for (let j = i * hop; j < (i + 1) * hop; j++) s += a[j] * a[j]; e[i] = 10 * Math.log10(s / hop / chs.length + 1e-9); }
  const o = [...e].sort((a, b) => a - b), floor = o[N * .1 | 0], loud = o[N * .95 | 0], th = Math.max(floor + Math.min(10, (loud - floor) * .35), loud - 38), speech = []; let c = null; for (let i = 0; i < N; i++) if (e[i] > th) { const t = i * .02; if (c && t - c[1] <= gap) c[1] = t + .02; else { if (c) speech.push(c); c = [t, t + .02]; } } if (c) speech.push(c);
  return { floor: Math.round(floor), loud: Math.round(loud), threshold: Math.round(th), speech: speech.filter(([a, b]) => b - a >= min).map(p => p.map(x => +x.toFixed(2))), envelope: e };
}
/** Offset in seconds between two recordings of the same moment (second camera, separate microphone): b starts `offset` after a */
export function syncOffset(a, b, max = 30) {
  const rise = e => { const r = new Float32Array(e.length); for (let i = 1; i < e.length; i++) r[i] = Math.max(0, e[i] - e[i - 1]); const m = r.reduce((x, y) => x + y, 0) / r.length; return r.map(x => x - m); }, A = rise(findSpeech(a).envelope), B = rise(findSpeech(b).envelope), L = Math.round(max / .02), R = []; for (let k = -L; k <= L; k++) { let s = 0, n = 0; for (let i = Math.max(0, k); i < Math.min(A.length, B.length + k); i++) { s += A[i] * B[i - k]; n++; } R.push(n > 100 ? s / Math.sqrt(n) : -1e9); }
  let i = 0; for (let j = 0; j < R.length; j++) if (R[j] > R[i]) i = j; const rest = R.filter((x, j) => Math.abs(j - i) > 15 && x > -1e8).sort((x, y) => y - x)[0] || 1; return { offset: +((i - L) * .02).toFixed(2), confidence: +(R[i] / Math.max(1e-6, rest)).toFixed(2) };
}

// ---- the camera of a reference video -------------------------------------------------
const half = (g, w, h) => { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (g[i] + g[i + 1] + g[i + w] + g[i + w + 1]) / 4; } return [o, W, H]; };
const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-9) return null; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; };
/** Zoom, roll and shift that carry picture a onto picture b, ignoring what moves on its own. Units: share of the width */
export function globalMotion(a, b, w, h) {
  const P = [[a, b, w, h]]; while (P[P.length - 1][2] > 50) { const [g, q, W, H] = P[P.length - 1], [x, m, n] = half(g, W, H), [y] = half(q, W, H); P.push([x, y, m, n]); } let p = [0, 0, 0, 0], left = null, cx = .5, cy = .5; // p: zoom-1, roll, tx, ty (shares of width)
  for (let l = P.length - 1; l >= 0; l--) { const [A, B, W, H] = P[l]; for (let it = 0; it < 7; it++) {
    const M = [...Array(4)].map(() => [0, 0, 0, 0]), v = [0, 0, 0, 0], R = []; const rows = []; for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) { const X = x / W - .5, Y = (y - H / 2) / W, qx = x + (p[0] * X - p[1] * Y + p[2]) * W, qy = y + (p[1] * X + p[0] * Y + p[3]) * W; if (qx < 1 || qy < 1 || qx > W - 3 || qy > H - 3) continue; const ix = qx | 0, iy = qy | 0, fx = qx - ix, fy = qy - iy, i = iy * W + ix, S = (d) => (B[i + d] * (1 - fx) + B[i + d + 1] * fx) * (1 - fy) + (B[i + d + W] * (1 - fx) + B[i + d + W + 1] * fx) * fy, r = S(0) - A[y * W + x], gx = (S(1) - S(-1)) / 2 * W, gy = (S(W) - S(-W)) / 2 * W; rows.push([gx * X + gy * Y, -gx * Y + gy * X, gx, gy, r, X, Y]); R.push(Math.abs(r)); }
    if (rows.length < 60) break; const s = R.sort((x, y) => x - y)[R.length >> 1] * 2.5 + .6; for (const g of rows) { const u = g[4] / (s * 2.2), k = Math.abs(u) < 1 ? (1 - u * u) ** 2 : 0; if (!k) continue; for (let i = 0; i < 4; i++) { v[i] -= k * g[i] * g[4]; for (let j = 0; j < 4; j++) M[i][j] += k * g[i] * g[j]; } } for (let i = 0; i < 4; i++) M[i][i] += 1e-3 * M[i][i] + 1e-6; const d = solve(M, v); if (!d) break; p = p.map((x, i) => x + d[i]); if (l === 0 && it === 6) left = rows;
    if (Math.max(...d.map(Math.abs)) < 2e-5) { if (l === 0) left = rows; break; } } if (l === 0 && !left) left = null; }
  if (left) { let s = 0, x = 0, y = 0; for (const g of left) { const m = Math.max(0, Math.abs(g[4]) - 6); s += m; x += m * (g[5] + .5); y += m * (g[6] * w / h + .5); } if (s / left.length > .15) { cx = x / s; cy = y / s; } else cx = null; } return { zoom: 1 + p[0], roll: p[1], x: p[2], y: p[3], subject: cx == null ? null : [cx, cy] };
}
const label = (z, x, y, r, d) => { const a = []; if (Math.abs(Math.log(z)) / d > .012) a.push(z > 1 ? 'push in' : 'pull out'); if (Math.abs(x) / d > .012) a.push(x > 0 ? 'move left' : 'move right'); if (Math.abs(y) / d > .012) a.push(y > 0 ? 'move up' : 'move down'); if (Math.abs(r) / d > .01) a.push('roll'); return a.join(' + ') || 'locked'; };
/** Reads the camera, shot by shot, from a <video>. cuts: seconds where the picture changes */
export async function readCamera(v, { from = 0, to, fps = 12, cuts = [] } = {}) {
  to = Math.min(to || v.duration, v.duration); const w = 160, h = Math.round(160 * v.videoHeight / v.videoWidth / 2) * 2, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), E = [from, ...cuts.filter(q => q > from && q < to), to], shots = [], grey = async t => { await new Promise(r => { let n = 0; const f = () => { if (!n++) r(); }; v.addEventListener('seeked', f, { once: true }); v.currentTime = t; setTimeout(f, 4000); }); x.drawImage(v, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return g; };
  for (let i = 0; i + 1 < E.length; i++) { const a = E[i] + (i ? .06 : 0), b = E[i + 1] - .06; if (b - a < .25) continue; let prev = await grey(a), z = 1, X = 0, Y = 0, R = 0, sub = null; const keys = [[0, 0, 0, 1, 0]], subject = []; for (let t = a + 1 / fps; t < b; t += 1 / fps) { const g = await grey(t), m = globalMotion(prev, g, w, h); prev = g; X = X * m.zoom + m.x; Y = Y * m.zoom + m.y; z *= m.zoom; R += m.roll; keys.push([+(t - a).toFixed(3), +X.toFixed(4), +Y.toFixed(4), +z.toFixed(4), +(R * 180 / Math.PI).toFixed(2)]); if (m.subject) { sub = sub ? sub.map((q, j) => q + (m.subject[j] - q) * .12) : m.subject; } if (sub) subject.push([+(t - a).toFixed(3), +sub[0].toFixed(3), +sub[1].toFixed(3)]); }
    shots.push({ from: +a.toFixed(2), to: +b.toFixed(2), move: label(z, X, Y, R, b - a), keys, subject }); } return { width: v.videoWidth, height: v.videoHeight, shots };
}
/** A measured camera -> camera values for a shot of any length. amount scales the move, smooth removes hand jitter (0 keeps it) */
export function borrowCamera(shot, dur, { W = 1920, amount = 1, smooth = .5 } = {}) {
  let K = shot.keys; const last = K[K.length - 1][0] || 1; if (smooth) { const n = Math.max(1, Math.round(K.length * smooth * .3)); K = K.map((q, i) => [q[0], ...[1, 2, 3, 4].map(j => { const r = Math.min(n, i, K.length - 1 - i); let s = 0; for (let d = -r; d <= r; d++) s += K[i + d][j]; return s / (2 * r + 1); })]); }
  const ch = (j, f) => K.map(q => [q[0] / last * dur, f(q[j], q), 'linear']); return { x: ch(1, (x, q) => -x * W * amount / q[3]), y: ch(2, (y, q) => -y * W * amount / q[3]), zoom: ch(3, z => 1 + (z - 1) * amount), roll: ch(4, r => r * amount) };
}
/** Keeps a moving subject in a narrower frame without nervous pans: holds still inside the dead zone, then eases over */
export function followFocus(subject, { dead = .09, ease = 'inOut', dur = .7, start = [.5, .5] } = {}) {
  if (!subject || !subject.length) return start; let c = [subject[0][1], subject[0][2]], busy = 0; const K = [[0, [...c]]]; for (const [t, x, y] of subject) if (t >= busy && (Math.abs(x - c[0]) > dead || Math.abs(y - c[1]) > dead * 1.6)) { K.push([t, [...c]]); c = [x, y]; busy = t + dur; K.push([busy, [...c], ease]); } return K;
}
