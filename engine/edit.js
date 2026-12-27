// Editing real footage from its words and its sound, and borrowing the camera of a reference video.
// Everything here is plain arithmetic: no model to download, no program to install.

const num = s => { const m = String(s).trim().replace(',', '.').split(':').map(Number); return m.reduce((a, b) => a * 60 + b, 0); };
const spread = (text, s, e) => { const w = text.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean), L = w.map(x => x.length + 1.5), T = L.reduce((a, b) => a + b, 0) || 1; let t = s; return w.map((x, i) => { const d = (e - s) * L[i] / T, r = { w: x, s: +t.toFixed(3), e: +(t + d * .94).toFixed(3) }; t += d; return r; }); };

/** Any transcript -> [{w, s, e}] in seconds. Takes SRT, VTT, Whisper JSON, voice.json entries, or the list itself.
 *  SRT and VTT only time whole lines: the words inside are spread by length, so check cuts that fall inside a line. */
export function toWords(d) {
  if (typeof d === 'string') { const t = d.replace(/^\uFEFF/, '').replace(/\r/g, ''); if (/^\s*[\[{]/.test(t)) return toWords(JSON.parse(t)); const out = []; for (const b of t.split(/\n{2,}/)) { const l = b.split('\n'), i = l.findIndex(x => x.includes('-->')); if (i < 0) continue; const [a, z] = l[i].split('-->').map(x => num(x.trim().split(/\s/)[0])); out.push(...spread(l.slice(i + 1).join(' '), a, z)); } if (!out.length) throw Error('Transcript not understood: use SRT, VTT or JSON with word times'); return out; }
  if (d.words) return toWords(d.words); if (d.segments) return d.segments.flatMap(s => s.words && s.words.length ? toWords(s.words) : spread(s.text, s.start ?? s.s, s.end ?? s.e));
  if (Array.isArray(d)) return d.map(x => ({ w: String(x.w ?? x.word ?? x.text ?? '').trim(), s: +(x.s ?? x.start), e: +(x.e ?? x.end), ...(x.probability != null || x.p != null ? { p: +(x.probability ?? x.p) } : x.logprob != null ? { p: Math.exp(x.logprob) } : {}) })).filter(x => x.w && x.e >= x.s); throw Error('Transcript not understood');
}

const plain = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}' ]/gu, '');
export const FILLERS = { en: ['um', 'uh', 'uhm', 'erm', 'hmm', 'mmm', 'ah'], it: ['ehm', 'eh', 'mmm', 'uhm', 'mh', 'emm'] };
const ENDS = /[.!?\u2026]['"\u2019\u201d\u00bb)]*$/, mid = x => (x.s + x.e) / 2, dB = q => 10 * Math.log10(q + 1e-10);
/** The ear: the level of a recording every 10 ms, its room (floor), its voice (loud), and where a cut may fall. weak: the voice is too near the room to judge anything */
export function hearing(buf) {
  const sr = buf.sampleRate, d = buf.getChannelData(0), hop = sr / 100, N = Math.max(1, Math.floor(d.length / hop) - 1), env = new Float32Array(N), P = new Float64Array(N + 1); for (let i = 0; i < N; i++) { let q = 0; const a = Math.round(i * hop), z = Math.min(d.length, Math.round((i + 2) * hop)); for (let j = a; j < z; j++) q += d[j] * d[j]; env[i] = dB(q / (z - a)); P[i + 1] = P[i] + q / (z - a); }
  const o = [...env].sort((a, b) => a - b), floor = o[N * .08 | 0], loud = o[N * .95 | 0], weak = loud - floor < 8, th = Math.max(floor + Math.min(14, (loud - floor) / 2), loud - 36), half = []; for (let i = 0; i + 50 <= N; i += 50) half.push(dB((P[i + 50] - P[i]) / 50)); half.sort((a, b) => a - b); const room = half.length ? half[half.length * .1 | 0] : floor, idx = t => Math.max(0, Math.min(N - 1, Math.round(t * 100)));
  // stretches inside a..b whose level is `ok`; what is shorter than `skip` does not split them: a click is not a word
  const runs = (a, b, ok, least, skip = 6) => { const R = []; let c = null; for (let i = idx(a), z = idx(b - .02); i <= z; i++) if (ok(env[i])) { if (c && i - c[1] <= skip + 1) c[1] = i; else { if (c) R.push(c); c = [i, i]; } } if (c) R.push(c); return R.map(r => [r[0] / 100, r[1] / 100 + .02]).filter(r => r[1] - r[0] >= least); };
  // the silence that belongs to an edge: long, and near the time the transcript gives. None: the lowest instant near it, and no air
  const edge = (t, a, b, side) => { a = Math.max(0, a); b = Math.max(a + .04, b); const r = runs(a, b, e => e < th, .03).map(r => ({ r, v: Math.min(.5, r[1] - r[0]) - Math.abs(r[side] - t) })).sort((x, y) => y.v - x.v)[0]; if (r && r.v > 0) return { t: r.r[side], lim: r.r[1 - side] }; let m = idx(Math.max(a, t - .12)); for (let i = m; i <= idx(Math.min(b, t + .12)); i++) if (env[i] < env[m]) m = i; return { t: m / 100 + .01, lim: m / 100 + .01, tight: true }; };
  const ear = { seconds: d.length / sr, env, floor, room, loud, th, weak, runs,
    on: (x, p) => edge(x.s, Math.max(p ? mid(p) : 0, x.s - .6), Math.min(mid(x), x.s + .35), 1), off: (x, n) => edge(x.e, Math.max(mid(x), x.e - .35), Math.min(n ? mid(n) : 1e9, x.e + .6), 0),
    /** What happens in a pause: dB over the room of a laugh, a gasp, a word nobody wrote. 0 = nothing */
    heard: (a, b) => { const l = Math.max(room + 10, loud - 32), R = b - a > .1 ? runs(a, b, e => e > l, .12, 5) : []; return R.length ? Math.round(Math.max(...R.map(([x, y]) => { let m = -99; for (let i = idx(x); i < idx(y); i++) m = Math.max(m, env[i]); return m; })) - room) : 0; },
    /** Pieces written by hand, moved to the edges of the voice */
    snap: cuts => weak ? cuts : cuts.map((c, i) => { const p = cuts[i - 1], n = cuts[i + 1], a = ear.on({ s: c.from, e: c.from + .7 }, p && c.from - p.to < .6 ? { s: c.from, e: c.from } : null), z = ear.off({ s: c.to - .7, e: c.to }, n && n.from - c.to < .6 ? { s: c.to, e: c.to } : null); return { ...c, from: +Math.max(a.lim, a.t - .12).toFixed(3), to: +Math.min(z.lim, z.t + .18).toFixed(3) }; }),
    /** The quietest steady stretch: the tone of the room, to lay under the joins */
    still: () => { for (const L of [150, 80, 40]) { const C = []; for (let i = 0; i + L <= N; i += 5) C.push([dB((P[i + L] - P[i]) / L), i]); C.sort((a, b) => a[0] - b[0]); for (const [m, i] of C.slice(0, 200)) { if (m > floor + 8) break; const w = [...env.subarray(i, i + L)].sort((a, b) => a - b); if (w[L - 1] > w[L >> 1] + 9.5) continue; let pk = 0; for (let j = Math.round(i * hop), z = Math.round((i + L) * hop); j < z; j++) pk = Math.max(pk, Math.abs(d[j])); if (pk <= .06) return [i / 100, (i + L) / 100]; } } return null; } };
  return ear;
}
/** The sound of a file in the project, for S.talk({ ear }) */
export async function hear(root, src, say) { const r = await fetch(root + src); if (!r.ok) throw Error(`hear(): file not found (${r.status}): ${src}`); let b; try { b = await new OfflineAudioContext(1, 48000, 48000).decodeAudioData(await r.arrayBuffer()); } catch { throw Error(src + ' has no sound the browser can read'); } return Object.assign(hearing(b), { say }); }

/** Words -> parts of the source to keep. gap: a pause longer than this is cut; breath: what is left of it, inside a sentence and after its end (60% after the old word, 40% before the new one);
 *  edge: air before the first word and after the last; ear: await S.hear(file), edges taken from the voice and laughs kept; pad: the same air everywhere, as older films had; drop: words to remove;
 *  remove: [[from,to],...] in source seconds; keep: only these ranges. Repeated takes are a judgement: list them in `remove`. The list carries .kept [[from, to, dB]] and .tight [seconds] */
export function cutList(words, { gap = .5, pad, breath = [.22, .34], edge = [.12, .4], ear = null, drop = [...FILLERS.en, ...FILLERS.it], remove = [], keep = null, min = .25 } = {}) {
  const bad = new Set(drop.map(plain)), W = words.filter(x => !bad.has(plain(x.w)) && !remove.some(([a, b]) => mid(x) >= a && mid(x) < b) && (!keep || keep.some(([a, b]) => x.s >= a - .02 && x.e <= b + .02))); if (!W.length) throw Error('Nothing left after the cuts');
  const E = ear && !ear.weak ? ear : null, at = new Map(words.map((w, i) => [w, i])), left = new Set(W), near = (x, d) => words[at.get(x) + d], kept = [], tight = [], out = []; let c = null;
  // where a word begins and ends, and how far its air may go: never into a word that was taken away
  const on = x => { const p = near(x, -1); return E ? E.on(x, p) : { t: x.s, lim: p && !left.has(p) ? Math.min(x.s, p.e + .01) : 0 }; }, off = x => { const n = near(x, 1); return E ? E.off(x, n) : { t: x.e, lim: n && !left.has(n) ? Math.max(x.e, n.s - .01) : 1e9 }; };
  for (const x of W) {
    const p = c && c.last; if (p && at.get(x) - at.get(p) === 1) { const a = off(p), b = on(x), P = a.tight || b.tight ? x.s - p.e : b.t - a.t; if (P <= gap) { c.last = x; continue; } const d = E && !remove.some(([q, z]) => q < b.t && z > a.t) ? E.heard(a.t + .06, b.t - .06) : 0; if (d) { kept.push([+a.t.toFixed(2), +b.t.toFixed(2), d]); c.last = x; continue; } }
    const air = p ? breath[ENDS.test(p.w) ? 1 : 0] : 0; if (c) { c.tail = pad ?? air * .6; out.push(c); } c = { first: x, last: x, lead: pad ?? (p ? air * .4 : edge[0]) };
  } c.tail = pad ?? edge[1]; out.push(c);
  const S = out.map(o => { const a = on(o.first), b = off(o.last); if (a.tight) tight.push(+a.t.toFixed(2)); if (b.tight) tight.push(+b.t.toFixed(2)); return { from: Math.max(0, a.lim, a.t - o.lead), to: Math.min(b.lim, b.t + o.tail, ear ? ear.seconds : 1e9) }; });
  for (let i = 1; i < S.length; i++) if (S[i].from < S[i - 1].to) { const m = (S[i].from + S[i - 1].to) / 2; S[i].from = S[i - 1].to = m; }
  if (ear && ear.say) { const m = [ear.weak && 'the voice is less than 8 dB over its room: edges and pauses come from the transcript, a person must listen', kept.length && `pauses kept because something is heard in them (a laugh, a breath, a word nobody wrote): ${kept.map(([a, b, d]) => `${a}-${b} s +${d} dB`).join(', ')}. To cut one, put it in remove`, tight.length && `no silence at ${tight.join(', ')} s: listen to these cuts`].filter(Boolean); if (m.length) ear.say('talk: ' + m.join('; ')); }
  return Object.assign(S.filter(s => s.to - s.from >= min).map(s => ({ from: +s.from.toFixed(3), to: +s.to.toFixed(3) })), { kept, tight });
}
/** Which voice pieces are one take: they touch on the film, or they were one stretch of the recording. Map: piece -> { take, prev, next, whole }. next: the piece that starts where it ends; whole: nothing was cut between them */
export function takes(voice) {
  const V = voice.filter(v => v.src).sort((a, b) => (a.at || 0) - (b.at || 0)), M = new Map(V.map((v, i) => [v, { take: i }]));
  for (let i = 1; i < V.length; i++) { const p = V[i - 1], n = V[i]; if (p.src !== n.src || p.to == null) continue; const touch = Math.abs((p.at || 0) + p.to - (p.from || 0) - (n.at || 0)) < .004, whole = Math.abs(p.to - (n.from || 0)) < .002; if (touch || whole) M.get(n).take = M.get(p).take; if (touch) { M.get(p).next = n; M.get(n).prev = p; M.get(p).whole = whole; } } return M;
}

const flatKey = t => plain(String(t)).replace(/[' ]/g, ''), like = (a, b) => { if (a === b) return 1; if (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4)) return .8; const n = a.length, m = b.length; if (Math.min(n, m) < 3) return 0; let r = [...Array(m + 1).keys()]; for (let i = 1; i <= n; i++) { const q = [i]; for (let j = 1; j <= m; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } const v = 1 - r[m] / Math.max(n, m); return v >= .72 ? v : 0; };
/** Where a transcript may be lying: [[second, what to go and hear]]. Suspects, not proofs */
export async function doubts(words, ear) {
  const D = [], L = words.map(w => w.e - w.s).sort((a, b) => a - b), med = Math.min(.7, L[L.length >> 1] || .3), n = w => flatKey(w.w).length || 1, E = ear && !ear.weak ? ear : null;
  for (const w of words) { const l = w.e - w.s; if (l > 1 || (l > med * 2 && l / n(w) > .14)) D.push([w.s, `"${w.w}" lasts ${l.toFixed(1)} s: a restart or a pause may be hidden in it`]); else if (l < .133 && n(w) > 4) D.push([w.s, `"${w.w}" in ${l.toFixed(2)} s: too short to be said`]); if (w.p != null && w.p < .15) D.push([w.s, `"${w.w}": the transcript itself is not sure`]); if (E && l > .06 && !E.runs(w.s - .08, w.e + .08, e => e > E.th, .03).length) D.push([w.s, `"${w.w}": nothing is heard here`]); }
  if (E) for (const [a, b] of E.runs(0, E.seconds, e => e > E.th, .1, 15)) { let t = a; for (const w of [...words.filter(w => w.e > a - .3 && w.s < b + .3), { s: b + .2, e: b + .2 }]) { if (w.s - .2 - t > .5) D.push([t, `${(w.s - .2 - t).toFixed(1)} s of voice with no words: a take, a laugh or a remark the transcript left out`]); t = Math.max(t, w.e + .2); } }
  const G = [[]]; words.forEach((w, i) => { G[G.length - 1].push(w); if (ENDS.test(w.w) || (words[i + 1] && words[i + 1].s - w.e > .6)) G.push([]); }); for (let i = 1; i < G.length; i++) if (G[i].length > 1 && G[i - 1].length > 1 && [0, 1].every(j => flatKey(G[i][j].w) === flatKey(G[i - 1][j].w))) D.push([G[i][0].s, `two sentences in a row begin with "${G[i][0].w} ${G[i][1].w}": one may be a failed take`]);
  for (let t = 0, z = words.length ? words[words.length - 1].e : 0; t < z; t += 30) { const x = new TextEncoder().encode(words.filter(w => w.s >= t && w.s < t + 30).map(w => w.w).join(' ')); if (x.length < 80) continue; const c = (await new Response(new Blob([x]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength; if (x.length / c > 2.4) D.push([t, `the same words again and again until ${Math.round(Math.min(z, t + 30))} s: the transcript may have looped`]); }
  return D.sort((a, b) => a[0] - b[0]).map(([t, m]) => [+t.toFixed(2), m]);
}
/** Every attempt at every sentence. With a script: each line looked for again and again in the transcript. Without: groups of four words that come back within a minute. It lists, a person chooses */
export function retakes(words, script = null) {
  const H = words.map(w => flatKey(w.w)), m = H.length;
  if (!script) { const R = []; for (let i = 0; i + 4 <= m; i++) for (let j = i + 4; j + 4 <= m && words[j].s - words[i].s < 60; j++) { let s = 0; for (let q = 0; q < 4; q++) s += like(H[i + q], H[j + q]) > 0; if (s < 3 || !like(H[i], H[j])) continue; const l = R.find(r => Math.abs(j - i - r.gap) < 3 && i - r.i < 5); if (l) { l.i = i; l.n = i + 4 - l.a; } else R.push({ a: i, i, gap: j - i, n: 4 }); } return R.map(r => ({ text: words.slice(r.a, r.a + r.n).map(w => w.w).join(' '), tries: [r.a, r.a + r.gap].map(q => ({ from: words[q].s, to: words[Math.min(m - 1, q + r.n - 1)].e })) })); }
  const all = [].concat(script).flatMap(l => String(l.text ?? l).split(/(?<=[.!?\u2026])\s+|\n+/)).map(t => t.trim()).filter(Boolean).map(text => ({ text, K: text.split(/\s+/).map(flatKey).filter(Boolean), tries: [] })).filter(l => l.K.length > 1), used = new Uint8Array(m);
  const best = l => { const n = l.K.length, S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), B = S.map(() => new Uint8Array(m + 1)); let top = 0, I = 0, J = 0; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { if (used[j - 1]) continue; const k = like(l.K[i - 1], H[j - 1]), a = S[i - 1][j - 1] + (k ? 2 * k : -1), b = S[i - 1][j] - .8, c = S[i][j - 1] - .6, v = Math.max(0, a, b, c); S[i][j] = v; B[i][j] = v <= 0 ? 0 : v === a ? 1 : v === b ? 2 : 3; if (v > top) { top = v; I = i; J = j; } }
    const hit = new Set(), to = J - 1; let from = to; while (I > 0 && J > 0 && B[I][J]) { const b = B[I][J]; if (b === 1) { if (like(l.K[I - 1], H[J - 1])) hit.add(I - 1); from = J - 1; I--; J--; } else if (b === 2) I--; else J--; } return { top, hit, from, to, n }; };
  // the line that fits best takes its words first, so that two similar lines do not steal from each other
  for (let turn = 0; turn < all.length * 8; turn++) { let w = null; for (const l of all) { if (l.done) continue; if (!l.b) l.b = best(l); if (l.b.top < Math.max(3, .9 * l.b.n) || l.b.hit.size < Math.max(2, .3 * l.b.n)) { l.done = true; continue; } if (!w || l.b.top / l.b.n > w.b.top / w.b.n) w = l; } if (!w) break; const b = w.b; used.fill(1, b.from, b.to + 1); w.tries.push({ from: words[b.from].s, to: words[b.to].e, got: b.hit.size, of: b.n, complete: b.hit.size >= .9 * b.n && b.hit.has(0) && b.hit.has(b.n - 1) }); for (const l of all) if (l.b && l.b.from <= b.to && l.b.to >= b.from) l.b = null; }
  return all.map(({ text, tries }) => ({ text, tries: tries.sort((a, b) => a.from - b.from) }));
}
/** Time keys for S.clip({ time }): the gesture arrives on the drum. hit: second of the shot where the drum falls; pose: second of the source seen on it; before, after: speed until the rush, and just after the hit.
 *  The speed peaks two frames early, falls to `after`, holds, then goes to `back`. It never runs backwards */
export function impact({ hit, pose, from = 0, before = 1, after = .25, peak = Math.max(3, before * 3), back = 1, rise = .35, lead = 1 / 30, fall = .13, hold = .12, rest = .35, dur = hit + 10 } = {}) {
  if (!(hit > 0) || [before, after, peak, back].some(v => !(v >= 0))) throw Error('impact(): hit is a second of the shot after 0, and no speed is below 0');
  const p = Math.max(0, hit - lead), a = Math.max(0, p - rise), b = hit + fall, c = b + hold, d = c + rest, u = (t, x, y) => Math.max(0, Math.min(1, (t - x) / (y - x || 1))), sm = q => q * q * (3 - 2 * q), v = t => t < p ? before + (peak - before) * u(t, a, p) ** 2 : t < c ? peak + (after - peak) * sm(u(t, p, b)) : after + (back - after) * sm(u(t, c, d));
  const K = [[0, 0]], go = t => { const [x, y] = K[K.length - 1]; if (t > x + 1e-6) K.push([t, y + (t - x) * (v(x) + 4 * v((x + t) / 2) + v(t)) / 6]); }; go(a); for (const [x, y] of [[a, p], [p, hit], [hit, b], [b, c], [c, d]]) { const n = Math.max(1, Math.ceil((y - x) * 60)); for (let i = 1; i <= n; i++) go(x + (y - x) * i / n); } go(Math.max(dur, d));
  const at = K.find(q => Math.abs(q[0] - hit) < 1e-5)[1], o = pose == null ? from : pose - at; if (o < -1e-6) throw Error(`impact(): the clip needs ${at.toFixed(2)} s before the pose, it has ${pose} s. Lower before or peak, or bring the hit nearer`); return K.map(([t, s]) => [+t.toFixed(4), +(s + o).toFixed(4), 'linear']);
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
// the straightest path that keeps every point within `slack` of the crop on either side: a string pulled between two walls, then rounded over .3 s on each side. One place that holds them all: it never moves
const string = (P, j, tol, a, b) => {
  const lo = P.map(p => Math.max(a, Math.min(b, p[j] - tol))), hi = P.map(p => Math.max(a, Math.min(b, p[j] + tol))), L = Math.max(...lo), H = Math.min(...hi), early = P.filter(p => p[0] <= P[0][0] + .5), m = early.reduce((s, p) => s + p[j], 0) / early.length; if (L <= H) return P.map(() => Math.max(L, Math.min(H, m)));
  const x = P.map((p, i) => Math.max(lo[i], Math.min(hi[i], m))), n = x.length, fit = (i, v) => Math.max(lo[i], Math.min(hi[i], v)); for (let k = 0; k < 6000; k++) { let d = 0; for (let i = 1; i < n; i++) { const v = fit(i, i === n - 1 ? x[i - 1] : (x[i - 1] + x[i + 1]) / 2); d = Math.max(d, Math.abs(v - x[i])); x[i] = v; } if (d < 1e-6) break; }
  const r = Math.round(.3 / Math.max(.01, P[1][0] - P[0][0])); return x.map((_, i) => { let s = 0, w = 0; for (let q = -r; q <= r; q++) { const g = r + 1 - Math.abs(q); s += g * x[Math.max(0, Math.min(n - 1, i + q))]; w += g; } return s / w; });
};
/** Keeps a moving subject in a narrower frame without nervous pans: holds still inside the dead zone, then eases over. taut: true knows the whole path in advance, so it is never late; crop: the share of the source width that is seen */
export function followFocus(subject, { dead = .09, ease = 'inOut', dur = .7, start = [.5, .5], taut = false, crop = .32, slack = .16 } = {}) {
  if (!subject || !subject.length) return start;
  if (taut && subject.length > 1) { const t0 = subject[0][0], z = subject[subject.length - 1][0], n = Math.max(2, Math.min(240, Math.ceil((z - t0) / .1) + 1)), P = [...Array(n)].map((_, i) => { const t = t0 + (z - t0) * i / (n - 1); let k = 1; while (k < subject.length - 1 && subject[k][0] < t) k++; const [a, b] = [subject[k - 1], subject[k]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))); return [t, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }), X = string(P, 1, slack * crop, crop / 2, 1 - crop / 2), Y = string(P, 2, slack, 0, 1), still = X.every(v => v === X[0]) && Y.every(v => v === Y[0]); return still ? [[0, [+X[0].toFixed(4), +Y[0].toFixed(4)]]] : P.map((p, i) => [+p[0].toFixed(3), [+X[i].toFixed(4), +Y[i].toFixed(4)], 'linear']); } let c = [subject[0][1], subject[0][2]], busy = 0; const K = [[0, [...c]]]; for (const [t, x, y] of subject) if (t >= busy && (Math.abs(x - c[0]) > dead || Math.abs(y - c[1]) > dead * 1.6)) { K.push([t, [...c]]); c = [x, y]; busy = t + dur; K.push([busy, [...c], ease]); } return K;
}
