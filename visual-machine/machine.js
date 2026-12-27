// The path from a brief to a storyboard, in seven steps:
// 1 destination  2 differentiation  3 visual idea  4 style  5 psychology  6 structure  7 film
// Pure functions, no DOM. The numbers rank options; a human or the director agent makes the choice.
(function (root) {
  const TX = root.VM_TAXONOMY, ST = root.VM_STYLES;
  const goals = {
    spread: { name: 'Be shared', w: { stop: 2, share: 3, keep: 1 }, metric: 'reposts and sends' },
    followers: { name: 'Grow followers', w: { stop: 2, share: 2, keep: 2, trust: 1 }, metric: 'follows per 1,000 views' },
    launch: { name: 'Launch a product', w: { stop: 2, want: 3, keep: 2, get: 1 }, metric: 'qualified visits, sign-ups' },
    leads: { name: 'Get B2B leads', w: { get: 3, trust: 3, want: 1, stop: 1 }, metric: 'qualified leads per 1,000 views' },
    trust: { name: 'Earn trust', w: { trust: 3, get: 2, keep: 1 }, metric: 'profile visits, replies from the ICP' },
  };
  // what has to change in the viewer's head decides the operation. Weights by beat.
  const beats = {
    hook: { job: 'Earn the next 3 seconds', op: { differentiate: 3, infer: 3, sequence: 1, group: 0 }, share: 1 },
    tension: { job: 'Make the cost of today visible', op: { differentiate: 2, infer: 3, sequence: 1, group: 1 }, share: 1.25 },
    reveal: { job: 'Turn: the new way appears', op: { infer: 3, group: 2, differentiate: 2, sequence: 1 }, share: 1.2 },
    mechanism: { job: 'Show how it works, in one picture', op: { group: 3, sequence: 3, infer: 0, differentiate: 0 }, share: 1.35 },
    proof: { job: 'One number, one name, one fact', op: { sequence: 3, group: 1, differentiate: 2, infer: 0 }, share: 1 },
    resolution: { job: 'Show life after', op: { group: 2, infer: 2, differentiate: 1, sequence: 2 }, share: 1.1 },
    cta: { job: 'One action', op: { sequence: 3, differentiate: 3, group: 1, infer: 0 }, share: .9 },
  };
  const structures = {
    12: ['hook', 'tension', 'reveal', 'cta'],
    20: ['hook', 'tension', 'reveal', 'mechanism', 'proof', 'cta'],
    30: ['hook', 'tension', 'tension', 'reveal', 'mechanism', 'mechanism', 'proof', 'resolution', 'cta'],
    45: ['hook', 'tension', 'tension', 'proof', 'reveal', 'mechanism', 'mechanism', 'mechanism', 'proof', 'resolution', 'cta'],
  };
  const pickStructure = s => structures[s <= 14 ? 12 : s <= 24 ? 20 : s <= 38 ? 30 : 45];
  const words = s => String(s || '').replace(/\*/g, '').trim().split(/\s+/).filter(Boolean).length;
  const readTime = s => .55 + words(s) / 3.2; // seconds on screen, including the time text takes to arrive

  // facts a technique needs besides its line. brief.pair = [old, new], brief.strands = 3 names, brief.number + numberLabel
  function fill(id, b, line) {
    const [x, y] = b.pair || [], [s1, s2, s3] = b.strands || [], c = { line: line || '', subject: b.subject, subjectB: b.subjectB, items: b.items, brand: b.brand, cta: b.cta };
    if (['semcontrast', 'warmcool', 'simultaneous', 'compound', 'temporal'].includes(id)) { c.a = x; c.b = y; }
    if (id === 'matchcut' || id === 'figureground') { c.a = x; c.b = line; }
    if (['converge', 'proximity'].includes(id)) { c.a = s1; c.b = s2; c.c = s3; }
    if (id === 'sizehier') { c.a = b.number; c.b = b.numberLabel; }
    return c;
  }
  // a technique with its key ingredient missing makes an empty shot
  const lacks = (id, b) => (id === 'sizehier' && !b.number) || (['semcontrast', 'warmcool', 'matchcut', 'figureground', 'compound', 'temporal'].includes(id) && !b.pair) || (['converge'].includes(id) && !b.strands) || (['readingpath', 'continuation', 'commonregion', 'patternbreak'].includes(id) && !(b.items && b.items.length > 2));

  function scoreTech(t, beat, b, target, st) {
    const g = goals[b.goal] || goals.launch, W = Object.values(g.w).reduce((x, y) => x + y, 0);
    let s = Object.entries(g.w).reduce((a, [k, w]) => a + w * t.fit[k], 0) / (3 * W) * 40;   // goal fit, 0-40
    s += (beats[beat].op[t.op] || 0) / 3 * 20;                                                 // right operation, 0-20
    s += t.beats.includes(beat) ? 20 : -30;                                                    // earns its place in this beat
    s += { strong: 8, moderate: 5, craft: 2 }[t.ev];
    s -= Math.abs(t.risk - target) * 9;                                                        // safe / bold / wild route
    if (beat === 'hook') s += (t.fit.stop - 2) * 10;
    if ((b.used || []).includes(t.id)) s -= 25;                                                // do not repeat last month's film
    if ((b.category?.techniques || []).includes(t.id)) s -= 22;                                // competitors own this move
    if (b.tone === 'serious' && ['faceschema', 'forcedpersp', 'caricature'].includes(t.id)) s -= 30;
    if (b.tone === 'playful' && ['faceschema', 'anthropo', 'caricature', 'formsub'].includes(t.id)) s += 6;
    if (lacks(t.id, b)) s -= 60;
    if (beat === 'proof' && b.number && t.id === 'sizehier') s += 25;                            // a real number is the best proof you have
    if (st.ids.includes(t.id)) s -= 60;
    const last = st.ops.slice(-2); if (last.length === 2 && last.every(o => o === t.op)) s -= 25; // rhythm of thought, not only of cuts
    if (last[last.length - 1] === t.op) s -= 6;
    if (!st.ops.includes(t.op)) s += 13;
    const prev = st.ids[st.ids.length - 1]; if (prev && TX.byId[prev]?.also.includes(t.id)) s += 4; // related techniques cut well together
    return s;
  }
  function rankStyles(b, n = 3) {
    return ST.styles.map(s => { let v = s.fits.filter(f => (b.fits || []).includes(f)).length * 14 - Math.abs(s.energy - (b.energy || 2)) * 8; if (b.tone === 'serious') v -= s.warmth > 2 ? 8 : 0; if (b.tone === 'playful') v += s.warmth * 3; if ((b.category?.styles || []).includes(s.id)) v -= 40; return { id: s.id, name: s.name, score: v }; }).sort((x, y) => y.score - x.score).slice(0, n);
  }
  // technique order for every beat, best first
  function rank(beat, b, target = 2, st = { ids: [], ops: [] }) { return TX.techniques.map(t => ({ id: t.id, name: t.name, op: t.op, score: Math.round(scoreTech(t, beat, b, target, st)) })).sort((x, y) => y.score - x.score); }

  function plan(b) {
    const list = pickStructure(b.seconds || 20), styles = rankStyles(b);
    const mk = (label, target, style, offset) => {
      const st = { ids: [], ops: [] }, count = {}; const shots = list.map((beat, i) => {
        const r = rank(beat, b, target, st), c = r[beat === 'hook' ? offset : 0]; st.ids.push(c.id); st.ops.push(c.op); count[beat] = (count[beat] || 0) + 1;
        const L = b.lines?.[beat], line = Array.isArray(L) ? L[count[beat] - 1] : count[beat] === 1 ? L : ''; void i;
        return { beat, tech: c.id, why: `${TX.operations[c.op].head} ${TX.byId[c.id].mech}`, alt: r.slice(1, 4).map(x => x.id), content: fill(c.id, b, line) };
      });
      return { label, style, shots: time(shots, b) };
    };
    const routes = [mk('Safe', 1, styles[0].id, 0), mk('Bold', 2, (styles[1] || styles[0]).id, 0), mk('Wild', 3, (styles[2] || styles[0]).id, 1)];
    return { goal: goals[b.goal]?.name, metric: goals[b.goal]?.metric, from: b.from, to: b.to, styles, routes };
  }
  // durations: reading time is the floor, the rest is shared by beat weight, then snapped to the beat grid
  function time(shots, b) {
    const total = b.seconds || 20, bpm = b.bpm || 112, grid = 60 / bpm / 2;
    const cap = s => s.beat === 'hook' ? 2.8 : 5; const floor = shots.map(s => Math.max(1.4, readTime(s.content.line) + 0.5)), sum = floor.reduce((x, y) => x + y, 0), extra = Math.max(0, total - sum), w = shots.map(s => beats[s.beat].share), W = w.reduce((x, y) => x + y, 0);
    return shots.map((s, i) => ({ ...s, dur: +(Math.max(2, Math.floor(Math.min(Math.max(floor[i], cap(s)), floor[i] + extra * w[i] / W) / grid + .5)) * grid).toFixed(4) }));
  }
  // checks a storyboard before a single frame is rendered
  function lint(sb) {
    const out = [], S = sb.shots, add = (level, msg, shot) => out.push({ level, msg, shot }); const ops = S.filter(s => TX.byId[s.tech]).map(s => TX.byId[s.tech].op), T = S.reduce((a, s) => a + s.dur, 0);
    S.forEach((s, i) => {
      const t = TX.byId[s.tech]; if (!t && s.tech !== 'endcard') return add('error', `unknown technique "${s.tech}"`, i);
      const c = s.content || {}, swap = ['figureground', 'matchcut'].includes(s.tech); const txt = [swap && c.b ? '' : s.tech === 'semcontrast' && c.a && c.b ? '' : c.line, ...(swap || ['semcontrast', 'simultaneous'].includes(s.tech) ? [c.a, c.b] : [])].filter(Boolean).join(' '); const need = readTime(txt); if (txt && s.dur + .01 < need) add('error', `"${txt}" needs ${need.toFixed(1)} s, has ${s.dur.toFixed(1)} s`, i);
      if (words(s.content?.line) > 9) add('warn', 'more than 9 words on screen: cut it or split it', i);
      if (i && s.tech === S[i - 1].tech) add('warn', 'same technique twice in a row', i);
      if (i > 1 && ops[i] && ops[i] === ops[i - 1] && ops[i] === ops[i - 2]) add('warn', `three ${ops[i]} shots in a row: the viewer does the same mental work`, i);
    });
    const h = TX.byId[S[0]?.tech]; if (h && h.fit.stop < 2) add('error', `hook technique "${h.name}" does not stop a thumb`, 0);
    if (new Set(ops).size < 3) add('warn', 'uses fewer than 3 of the 4 operations');
    if (!S.some(s => ['infer'].includes(TX.byId[s.tech]?.op))) add('warn', 'nothing is left for the viewer to work out: less memorable, less shared');
    if (T > 0 && S[0].dur > 3.2) add('warn', `first cut at ${S[0].dur.toFixed(1)} s: aim for under 3 s`);
    if (new Set(S.map(s => s.style || sb.style)).size > 2) add('warn', 'more than 2 styles: the brand dissolves');
    if (S.filter(s => s.tech === 'rhythmbreak').length > 1) add('warn', 'two rhythm breaks cancel each other');
    return { total: +T.toFixed(2), avgShot: +(T / S.length).toFixed(2), operations: [...new Set(ops)], issues: out, ok: !out.some(x => x.level === 'error') };
  }
  // audience simulation: lead 5, repost 3, comment 2, like 1 (one viewer can do several). Input: panel answers.
  // Gate: beats the control by 1.5x AND the core ICP by its own bar AND nobody misreads the message. See references/idea-machine.md.
  const WEIGHT = { lead: 5, repost: 3, comment: 2, like: 1 };
  function audience(panel) {
    const val = r => (r.actions || []).reduce((a, x) => a + (WEIGHT[x] || 0), 0), avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; const res = {};
    for (const v of [...new Set(panel.map(p => p.variant))]) { const R = panel.filter(p => p.variant === v), core = R.filter(p => p.segment === 'core'); res[v] = { n: R.length, points: +avg(R.map(val)).toFixed(2), corePoints: +avg(core.map(val)).toFixed(2), coreLead: +(core.filter(p => (p.actions || []).includes('lead')).length / Math.max(1, core.length)).toFixed(2), watched3s: +(R.filter(p => p.stopped).length / R.length).toFixed(2), understood: +(R.filter(p => p.stopped && p.understood).length / Math.max(1, R.filter(p => p.stopped).length)).toFixed(2), silent: +(R.filter(p => !(p.actions || []).length).length / R.length).toFixed(2) }; }
    const c = res.control?.points ?? 0; const names = Object.keys(res).filter(x => x !== 'control');
    names.forEach(n => { const r = res[n]; r.lift = +(r.points / Math.max(.25, c)).toFixed(2); r.gates = { beatsControl: r.lift >= 1.5, core: r.corePoints >= 3, stops: r.watched3s >= .5, clear: r.understood >= .8, believable: r.silent >= .25 }; r.pass = Object.values(r.gates).every(Boolean); });
    const win = names.sort((a, b) => (res[b].pass - res[a].pass) || res[b].corePoints + res[b].points - res[a].corePoints - res[a].points)[0];
    return { results: res, winner: win, verdict: !win ? 'no candidates' : !res[win].gates.believable ? 'PANEL TOO KIND: re-run with stricter base rates' : res[win].pass ? 'GO' : 'REWRITE' };
  }
  root.VM_MACHINE = { goals, beats, fill, plan, rank, rankStyles, lint, audience, readTime, time, pickStructure };
})(typeof window !== 'undefined' ? window : globalThis);
