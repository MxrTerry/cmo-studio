// The mixing desk. Reads the library (directors, styles, grades, trends, marketers), scores it against a brief and
// proposes three routes that disagree with each other. Each route takes one thing from each source: form, light, type,
// camera, cut, colour turn. Plain script (globalThis.CMO) so the room page and the engine share it.
(() => {
  const C = globalThis.CMO = globalThis.CMO || {}, AX = ['energy', 'order', 'warmth', 'real', 'rich'];
  const rng = s => { s = (s * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const hex = h => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => v / 255); };
  const toHex = c => '#' + c.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
  const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, lum = h => { const [r, g, b] = hex(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const sat = h => { const c = hex(h), m = Math.max(...c); return m ? (m - Math.min(...c)) / m : 0; };
  const lab = h => { const [r, g, b] = hex(h).map(lin), f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + .1379, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const dE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
  const dist = (a, b) => AX.reduce((s, k) => s + Math.abs((a[k] || 3) - (b[k] || 3)), 0), shared = (a = [], b = []) => a.filter(x => b.includes(x));
  const era = y => { const m = String(y).match(/\d{3,4}/); return m ? (/bc/i.test(y) ? -m[0] : +m[0]) : /ancient/i.test(y) ? -500 : 1950; };

  /** The same maths as the engine, on one colour: shows what a grade does to a brand colour */
  function gradeColour(h, g) {
    let c = hex(h); const mix = (a, b, t) => a + (b - a) * t, cl = v => Math.min(1, Math.max(0, v)); c = [c[0] * (1 + g.temp * .5), c[1] * (1 + g.tint * .3), c[2] * (1 - g.temp * .5)].map(v => (v - .44) * g.contrast + .44);
    let l = .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; c = c.map(v => mix(l, v, g.sat * (1 - g.mono))); l = cl(l); const t = cl((l - .15) / .7), w = t * t * (3 - 2 * t);
    c = c.map((v, i) => { const s = mix(g.shadow[i], g.high[i], w), k = cl(v), o = s <= .5 ? 2 * k * s + k * k * (1 - 2 * s) : 2 * k * (1 - s) + Math.sqrt(k) * (2 * s - 1); return mix(v, o, g.split); }); return toHex(c.map(v => v * (1 - g.fade) + g.fade * .55));
  }
  /** Library numbers -> the engine's grade object */
  const engineGrade = g => ({ contrast: g.contrast, sat: g.sat, temp: g.temp, tint: g.tint, fade: g.fade, mono: g.mono, shadow: g.shadow, high: g.high, split: g.split, lens: { grain: g.grain, bloom: g.bloom, thresh: .66, halation: g.halation, vignette: g.vignette } });
  function allGrades() { const o = {}; for (const g of C.grades || []) o[g.id] = engineGrade(g.params); for (const [p, l] of [['dir', C.directors], ['style', C.styles], ['trend', C.trends]]) for (const e of l || []) if (e.grade) o[`${p}:${e.id}`] = engineGrade(e.grade); return o; }

  const DEFAULT = { goal: 'spread', need: 'launch', feel: ['clarity', 'awe'], axes: { energy: 3, order: 3, warmth: 3, real: 3, rich: 3 }, brand: {}, history: [], avoid: ['corporate-flat'], want: [], seed: 1, length: 30 };
  const FEED = { energy: 4, order: 4, warmth: 2, real: 2, rich: 2 }; // the average launch video: fast, clean, cool, abstract, bare
  function score(e, b, r, o = {}) {
    if (b.avoid.includes(e.id)) return -99; const f = shared(e.feel, b.feel).length / Math.max(1, Math.min((e.feel || []).length, b.feel.length)), n = (e.need || []).includes(b.need) ? 1 : 0, g = e.grade || e.params;
    return 3.2 * f + 1.6 * n + 2.2 * (e.axes ? 1 - dist(e.axes, o.axes || b.axes) / 20 : .5) + (e.evidence === 'V' ? .3 : 0) - (b.history.includes(e.id) ? 5 : 0) + (b.want.includes(e.id) ? 8 : 0) + (o.extra ? o.extra(e) : 0) + r() * (o.noise ?? .8) + (g && b.dark != null ? 0 : 0);
  }
  const best = (l, b, r, o) => (l || []).map(e => [score(e, b, r, o), e]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
  const FIELDS = { camera: ['film', 'ad', 'music-video', 'documentary', 'animation'], light: ['cinematographer', 'film', 'production-designer'], cut: ['editor', 'film', 'music-video', 'title-designer', 'documentary'] };

  /** Three routes. straight = nearest to the brief; collision = two far worlds joined by one bridge; against = the opposite of the feed */
  function boards(input) {
    const b = { ...DEFAULT, ...input, axes: { ...DEFAULT.axes, ...(input.axes || {}) } }, r = rng(b.seed * 7919 + 13), used = new Set(), out = [], plain = s => s.axes.order >= 4 && s.axes.rich <= 2; let plains = 0; const ROLE = { place: 'form', letters: 'type', camera: 'lead', light: 'light', cut: 'cut', colour: 'grade' }, asked = {}; b.want = [].concat(b.want).filter(w => { const m = /^(\w+):(.+)$/.exec(w); if (m && ROLE[m[1]]) { asked[ROLE[m[1]]] = m[2]; return false; } return true; }); const known = new Set([...(C.directors || []), ...(C.styles || []), ...(C.grades || []), ...(C.trends || [])].map(e => e.id)); for (const w of [...b.want, ...Object.values(asked)]) if (!known.has(w)) throw Error(`brief.json asks for "${w}": no such id in the library. Search library/*.js for id: or name:`);
    const fresh = e => used.has(e.id) ? (b.want.includes(e.id) ? -20 : -6) : 0; // a wish without a role leads one route, not all three
    const flip = Object.fromEntries(AX.map(k => [k, FEED[k] >= 4 ? 1 : FEED[k] <= 2 ? 5 : 3]));
    const make = (id, name, idea, q) => {
      const D = C.directors || [], S = C.styles || [], G = C.grades || []; const pick = (l, o) => { const fix = o && o.role && asked[o.role], e = fix ? l.find(x => x.id === fix) || (() => { throw Error(`brief.json: "${fix}" cannot do the job "${o.role}"`); })() : best(l, b, r, { ...o, extra: x => fresh(x) + (o && o.extra ? o.extra(x) : 0) })[0]; if (e) used.add(e.id); return e; };
      const form = pick(S, { role: 'form', axes: q.axes, extra: e => (e.world && e.world.build ? .5 : 0) + (q.form ? q.form(e) : 0) });
      const type = pick(S, { role: 'type', axes: q.axes, extra: e => (form.clash || []).includes(e.id) || (e.clash || []).includes(form.id) ? -20 : ((form.pairs || []).includes(e.id) ? 1.2 : 0) + (q.type ? q.type(e, form) : 0) - (plains && plain(e) ? 3 : 0) }); if (plain(type)) plains++;
      const lead = pick(D.filter(d => d.field.some(f => FIELDS.camera.includes(f))), { role: 'lead', axes: q.axes, extra: q.lead });
      const light = pick(D.filter(d => d.id !== lead.id && d.field.some(f => FIELDS.light.includes(f))), { role: 'light', axes: q.axes, extra: e => (lead.pairs || []).includes(e.id) ? 1 : 0 });
      const cut = pick(D.filter(d => ![lead.id, light.id].includes(d.id) && d.field.some(f => FIELDS.cut.includes(f))), { role: 'cut', extra: e => { const d = Math.abs((e.axes || {}).energy - (lead.axes || {}).energy); return d >= 1 && d <= 3 ? .8 : -.4; } });
      const keep = e => { if (!b.brand.accent) return 0; const d = dE(b.brand.accent, gradeColour(b.brand.accent, e.params)); return d > 22 ? -2.2 : d > 12 ? -.8 : .3; };
      const grade = pick(G, { role: 'grade', extra: e => keep(e) + (e.feel && shared(e.feel, lead.feel).length ? .5 : 0) - Math.abs(e.params.temp - lead.grade.temp) * 3 });
      const turn = best(G.filter(g => g.id !== grade.id), b, r, { extra: e => Math.min(2.5, Math.abs(e.params.temp - grade.params.temp) * 9 + Math.abs(e.params.sat - grade.params.sat) * 1.8 + Math.abs(e.params.contrast - grade.params.contrast) * 2) + keep(e) })[0];
      const trend = q.trend === false ? null : pick((C.trends || []).filter(t => !/^high/i.test(t.fatigue || '')), { axes: q.axes });
      const M = (C.marketers || []).filter(m => m.use === 'both' || !b.audience || m.use === b.audience), seats = []; for (let i = 0; i < 3 && M.length; i++) { const c = M.filter(m => !seats.includes(m) && !used.has(m.id) && !seats.some(s => s.field === m.field)); const m = c[Math.floor(r() * c.length)] || M[0]; seats.push(m); used.add(m.id); }
      const L = look({ form, type, lead, light, cut, grade, turn, trend }, b), far = dist(form.axes, type.axes), br = shared(form.feel, shared(type.feel, lead.feel)), b2 = br.length ? br : shared(form.feel, type.feel), ax = AX.filter(k => Math.abs(form.axes[k] - type.axes[k]) <= 1);
      const gap = Math.abs(era(form.years) - era(type.years)); out.push({ id, name, idea, sources: { form: form.id, type: type.id, camera: lead.id, light: light.id, cut: cut.id, grade: grade.id, turn: turn && turn.id, trend: trend && trend.id }, seats: seats.map(s => s.id), distance: far, years: gap, bridge: b2.length ? `both feel ${b2.join(' and ')}` : ax.length ? `same level of ${ax.join(', ')}` : 'no natural bridge: repeat one shape and one colour in every shot', look: L, entries: { form, type, lead, light, cut, grade, turn, trend, seats } });
    };
    make('straight', 'Straight', 'Everything points where the brief points. The safest route: judge it on clarity.', { axes: b.axes });
    make('collision', 'Collision', 'A place from one age, a voice from another. The gap between them is what people remember.', { axes: b.axes, form: e => era(e.years) < 1900 ? 1.6 : 0, type: (e, f) => Math.min(2.4, Math.abs(era(e.years) - era(f.years)) / 120) + (dist(e.axes, f.axes) >= 5 ? .8 : 0) });
    make('against', 'Against the feed', 'The opposite of the launch video everybody posts this month: other speed, other light, other surface.', { axes: Object.fromEntries(AX.map(k => [k, (flip[k] * 1.4 + b.axes[k]) / 2.4])), trend: false, lead: e => dist(e.axes, FEED) / 8, form: e => dist(e.axes, FEED) / 8 });
    return { brief: b, boards: out };
  }

  const LIGHTS = { marble: 'plaster', plaster: 'brass', concrete: 'light', chrome: 'neon', glass: 'light', obsidian: 'gold' };
  /** Shot lengths that add up to the film: the pattern comes from the energy of the cut, the number of shots from its average */
  const RHYTHM = [[1.4, 2.6, 1, 3.2, .8], [1, .5, .5, 1.7, .35, 2.3, .8, .8, 1.2], [1.6, .4, .4, .4, .4, 2.4, .7, .7, .3, .3, 1.8], [1.2, 1.1, .9, .7, .55, .4, .3, .22, .16, 2.6, .9], [.3, .3, .3, 1.4, .25, .25, .25, .25, 1.9, .3, .3, 1.2]];
  function rhythm(e, base, len) { const p = RHYTHM[Math.max(0, Math.min(4, e - 1))], n = Math.max(4, Math.min(26, Math.round(len / base))), l = [...Array(n)].map((_, i) => p[i % p.length]), T = l.reduce((a, x) => a + x, 0); const c = l.map(x => Math.min(len * .28, x / T * len)), left = (len - c.reduce((a, x) => a + x, 0)) / n; return c.map(x => +Math.max(.2, x + left).toFixed(2)); }
  /** Sources -> values the engine takes as they are */
  function look(s, b = DEFAULT) {
    const p = [...(s.type.palette || []), ...(s.form.palette || [])], by = [...p].sort((x, y) => lum(x) - lum(y)); let ink = by[0], paper = by[by.length - 1]; const calm = [...p].filter(h => sat(h) < .3).sort((x, y) => lum(y) - lum(x)); if (calm[0] && lum(calm[0]) > .55) paper = calm[0]; if (contrast(ink, paper) < 7) { ink = lum(ink) < .02 ? ink : '#121214'; if (contrast(ink, paper) < 7) paper = '#f4f1ea'; }
    const accent = b.brand.accent || [...p].sort((x, y) => sat(y) * (contrast(y, ink) > 3 ? 1 : .5) - sat(x) * (contrast(x, ink) > 3 ? 1 : .5))[0], f = s.type.fonts || {}, w = s.form.world || {}, w2 = s.type.world || {}, lw = s.light.world || s.lead.world || {}, mat = (w.material || ['marble'])[0], alt = (w2.material || []).find(m => m !== mat) || LIGHTS[mat] || 'brass', feels = b.feel.join(' ');
    const asl = s.cut.cut ? s.cut.cut.asl : [1, 3], cap = v => Math.min(b.length / 5, Math.max(.35, v)), base = cap((cap(asl[0]) + cap(asl[1])) / 2);
    const clean = v => v && /^[A-Za-z0-9 ]+$/.test(v) ? v : null; return {
      brand: { paper, ink, accent, soft: toHex(hex(ink).map((v, i) => v * .55 + hex(paper)[i] * .45)), head: b.brand.font || clean(f.head) || 'Hanken Grotesk', weight: f.headWeight || 600, tracking: f.tracking ?? -.02, text: clean(f.text) || clean(f.head) || 'Hanken Grotesk', alt: clean(f.alt), case: f.case || 'sentence', grade: s.grade.id },
      turn: s.turn && s.turn.id, brandShift: b.brand.accent ? { grade: +dE(b.brand.accent, gradeColour(b.brand.accent, s.grade.params)).toFixed(0), shown: gradeColour(b.brand.accent, s.grade.params) } : null,
      camera: { lens: s.lead.camera.lens, moves: s.lead.camera.moves, speed: s.lead.camera.speed, height: s.lead.camera.height, handheld: s.lead.camera.handheld || 0 },
      world: { build: (w.build || ['monolith']).slice(0, 1), also: (w.build || []).slice(1), material: mat, accent: alt, sky: lw.sky || w.sky || 'dusk', ground: /calm|awe|longing|wonder/.test(feels) ? 'water' : /power|dread|luxury|tension/.test(feels) ? 'obsidian' : 'plaster' },
      cut: { asl: asl.map(cap), lengths: rhythm((s.cut.axes ? s.cut.axes.energy : 2), base, b.length), style: s.cut.cut && s.cut.cut.style },
    };
  }
  const gf = (n, w) => n && `${n}:wght@${w || 500}`; const fontsOf = L => [...new Set([gf(L.brand.head, L.brand.weight), L.brand.text !== L.brand.head && gf(L.brand.text, 400), L.brand.alt && gf(L.brand.alt, 400), gf(L.brand.mono || 'Geist Mono', 400)].filter(Boolean))];

  /** Checks a frame plan (frames.json) made by the board. Returns {errors, warnings} */
  function checkFrames(p) {
    const E = [], W = [], F = p.frames || []; if (!F.length) return { errors: ['frames.json has no frames'], warnings: [] }; const T = F.reduce((s, f) => s + (+f.dur || 0), 0), need = { job: 'what the shot is for: look, changed or size', see: 'what is in the picture', why: 'why this and not the obvious choice', by: 'which seat decided', objection: 'the strongest objection raised', answer: 'how the objection was answered', sound: 'what is heard, or "silence"' };
    F.forEach((f, i) => { const n = f.id || i + 1; if (!(f.dur > 0)) E.push(`${n}: dur is missing`); for (const k in need) if (!f[k] || /^todo/i.test(f[k])) E.push(`${n}: "${k}" is missing (${need[k]})`); if (/^todo/i.test(f.text || '')) E.push(`${n}: text still says TODO`); if (f.job && !['look', 'changed', 'size'].includes(f.job)) E.push(`${n}: job must be look, changed or size`);
      const words = [f.text, f.sub].filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length, rd = words ? .3 + .35 * words : 0; if (f.dur < rd * .7) W.push(`${n}: ${words} words need about ${rd.toFixed(1)}s, the shot lasts ${f.dur}s`); if (/\d/.test([f.text, f.sub].join(' ')) && !f.source) E.push(`${n}: there is a number on screen and no "source"`); if (f.answer && f.answer === f.objection) W.push(`${n}: the answer repeats the objection`); });
    const same = (k, m) => { let c = 1; for (let i = 1; i < F.length; i++) { const a = JSON.stringify(F[i][k] ?? null), q = JSON.stringify(F[i - 1][k] ?? null); c = a !== 'null' && a === q ? c + 1 : 1; if (c === m) W.push(`${F[i].id || i + 1}: ${m} shots in a row with the same ${k}`); } }; same('dur', 3); same('move', 3);
    const d = F.map(f => +f.dur || 0).sort((a, b) => a - b), med = d[d.length >> 1]; if (F.length > 4 && d[d.length - 1] < med * 1.8) W.push('no long hold: the longest shot should last about twice the middle one'); if (!F.some(f => /silence/i.test(f.sound || ''))) W.push('no silence anywhere'); const G = [...new Set(F.map(f => f.grade).filter(Boolean))]; if (F.length > 3 && G.length < 2) W.push('one grade for the whole film: the colour never tells the story'); if (G.length > 4) W.push(`${G.length} grades: more than four and none of them means anything`);
    const sg = F.filter(f => f.signature).length; if (sg !== 1) E.push(`mark exactly one shot as "signature": true (now ${sg})`); const who = new Set(F.map(f => f.by)); if (F.length > 5 && who.size < 3) W.push('fewer than three seats decided anything: was there a debate?'); const names = [...(C.directors || [])].map(x => x.name).filter(n => F.some(f => [f.text, f.sub, f.voice].join(' ').includes(n))); if (names.length) E.push(`a director is named on screen: ${names.join(', ')}`);
    return { errors: E, warnings: W, seconds: +T.toFixed(2), grades: G };
  }
  const rank = (l, b) => best(l, { ...DEFAULT, ...b, axes: { ...DEFAULT.axes, ...(b.axes || {}) } }, () => .5, {});
  Object.assign(C, { boards, look, rank, gradeColour, engineGrade, allGrades, checkFrames, fontsOf, lum, contrast, dE, era, dist, VOCAB: { feel: 'awe trust joy tension longing calm power wonder humour rebellion intimacy clarity urgency nostalgia luxury dread pride tenderness'.split(' '), need: 'launch demo story manifesto documentary teaser proof culture brand'.split(' '), axes: AX } });
})();
