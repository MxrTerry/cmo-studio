// The colourist's plan, colour.json: a grade for every part of the film, and for every shot that leaves it. Applied by itself, checked by the gate, seen before it is chosen.
import { LOOKS, LOOK } from '../l/colour.js';
import { GRADES } from './core.js';

for (const l of LOOKS) if (!GRADES[l.id]) GRADES[l.id] = l.params;
const main = film => film.shots.filter(s => !s.overlay), mid = s => (s.start + s.end) / 2, nameOf = g => typeof g === 'string' ? g : g && g.base || (g ? 'custom' : '');
/** What the plan says for a shot: its own row, or the section it stands in */
export function decision(P, s) { const r = ((P && P.shots) || []).find(q => q.shot === s.id) || null, c = ((P && P.sections) || []).find(q => mid(s) >= q.from && mid(s) < q.to) || null; return r || c ? { look: (r && r.look) || (c && c.look) || '', amount: (r && r.amount) ?? (c && c.amount) ?? 1, fix: (r && r.fix) || null, why: r && r.look ? r.why : c && c.why, own: !!(r && r.look), section: c } : null; }
export const gradeFor = d => d && d.look ? { base: d.look, amount: d.amount, ...(d.fix || {}) } : null;

/** A shot without a grade in film.js takes the one of the plan */
export function applyColour(film, P) { for (const s of main(film)) if (s.grade == null || s._auto) { const g = gradeFor(decision(P, s)); if (g && GRADES[g.base]) { s.grade = g; s._planned = true; } } }

export function checkColour({ film, list, plan, bad, soft, ledger }) {
  if (film.colour === false) return soft('colour.json is switched off (colour: false)'); if (!plan) return bad('colour', 'colour.json is missing: nobody has chosen how each part of the film is coloured (agents/look-room.md, "The colour of every shot")');
  if (!plan.idea) bad('colour', 'colour.json has no idea: one sentence on what the colours tell'); const R = plan.rejected || []; if (R.length < 2 || R.some(r => !r.look || !r.why)) bad('colour', 'colour.json: write at least two looks you considered and rejected, with the reason');
  for (const c of plan.sections || []) if (!c.why || c.why.length < 12) bad('colour', `the section from ${c.from} to ${c.to} has no reason for "${c.look}"`); const none = [], n = list.length, used = {}, sig = [];
  for (const s of list) { const d = decision(plan, s), raw = film.shots.find(q => q.id === s.id && !q.overlay); if (!d || !d.look) { none.push(s.id); continue; } if (!GRADES[d.look]) { bad('colour:' + s.id, `${s.id}: "${d.look}" is not a grade of library/colour.js or library/grades.js`); continue; } if (!d.why || d.why.length < 12) bad('colour:' + s.id, `${s.id}: "${d.look}" has no reason`); const g = nameOf(raw && raw.grade); if (raw && !raw._planned && raw.grade != null && g !== d.look) bad('colour:' + s.id, `${s.id}: the plan says "${d.look}", film.js uses "${g}"`); used[d.look] = (used[d.look] || 0) + 1; if (LOOK[d.look] && LOOK[d.look].group === 'signal' && !(d.section && d.section.whole)) sig.push(s); }
  if (none.length) bad('colour', `no colour decision for: ${none.join(', ')}`); if (n > 7 && sig.length > Math.max(2, n / 4)) bad('colour-signal', `${sig.length} of ${n} shots wear a signal colour (${[...new Set(sig.map(s => decision(plan, s).look))].join(', ')}): it is a signal only when it is rare`);
  for (const s of sig) if (s.dur > 3) soft(`${s.id} stays ${s.dur} s in "${decision(plan, s).look}"`); const kinds = Object.keys(used), secs = (plan.sections || []).length; if (n > 7 && kinds.length > secs + 3) soft(`${kinds.length} grades for ${secs} sections: does the eye still know where it is?`);
  const top = Object.entries(used).sort((a, b) => b[1] - a[1])[0], last = (ledger || []).slice(-1)[0]; if (top && last && last.look && last.look === top[0]) soft(`the main colour is the one of "${last.slug}" (${top[0]})`); return { look: top ? top[0] : '' };
}

/** out/colours.jpg: one real frame of the film in every look, so that the choice is made with the eyes */
export async function colours({ S, film, io, log, png, at, only, cols }) {
  const T = at ? at.split(',').map(Number) : [S.duration * .3], ids = (only ? only.split(',').map(q => q.trim()) : LOOKS.map(l => l.id)).filter(i => GRADES[i]), bad = (only || '').split(',').map(q => q.trim()).filter(q => q && !GRADES[q]), n = cols || (S.format === 'wide' ? 6 : 10), cw = Math.floor(2400 / n), ch = Math.round((cw - 8) * S.H / S.W), rows = Math.ceil((ids.length + 1) / n), o = new OffscreenCanvas(cw * n, T.length * rows * (ch + 30)), x = o.getContext('2d'); x.fillStyle = '#17171a'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high';
  for (const [k, t] of T.entries()) for (const [i, id] of ['none', ...ids].entries()) { const on = S.active(t).filter(s => !s.overlay), old = on.map(s => s.g); for (const s of on) s.g = S.gradeOf(id); await S.frame(t, film.fps, 1); on.forEach((s, j) => { s.g = old[j]; }); const X = i % n * cw, Y = (k * rows + Math.floor(i / n)) * (ch + 30); x.drawImage(S.cv, X + 4, Y + 26, cw - 8, ch); x.fillStyle = LOOK[id] && LOOK[id].group === 'signal' ? '#ff8f6b' : '#ffe14d'; x.font = '600 18px sans-serif'; x.fillText(i ? id : 'as filmed', X + 6, Y + 20); }
  await io.save('colours.jpg', await png(o)); await log(`saved out/colours.jpg: ${ids.length} looks on ${T.length} frame${T.length > 1 ? 's' : ''} (orange names are signals: a few shots only)${bad.length ? '. Unknown: ' + bad.join(', ') : ''}`);
}
