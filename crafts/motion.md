# Motion

How things move in a film, and why. The API is in `references/engine.md`; ready shots are in `library/shots.js` (`window.SHOTS`: read the entries of the family you need, never all). Here: the decisions.

**Contents:** 1 Before you move anything · 2 Easing · 3 Timing · 4 Staging and overlap · 5 Camera · 6 Cuts and transitions · 7 Kinetic type · 8 Interface demos · 9 Charts and data · 10 Lower thirds · 11 Beat sync · 12 Code the engine does not have · 13 Final check

## 1. Before you move anything

Answer three questions per shot, in writing. Motion without an answer looks correct and says nothing.

1. **What must the viewer feel?** Calm, urgency, relief, trust. This sets easing, length, overshoot.
2. **What changes between the first and the last frame?** If nothing changes, the shot is a slide. A slow zoom on a still picture is not a change.
3. **Who is the one mover?** One thing leads; the rest hold, answer or drift. When everything moves, the eye picks at random.

Then design the frame where the shot rests. Every element has its final place before you write a key; animation only decides when and how it gets there. This prevents the commonest accident: a held frame nobody composed.

**The slide test.** It is a deck, not a film, if you find: three levels of text in one shot (small label, title, body); shots that only fade in and out; step numbers, chapter tags or progress bars; one picture plus one sentence, repeated. Fix it by letting an object, the camera or a colour field carry the viewer from one shot to the next.

**The template test.** Text zooming up, three feature cards in a row, a box being typed into, a camera push between every scene, a logo stacked on a button: each is fine once, for a reason. Two or more without a reason is a template. Choose the structure from what is most convincing to *see* about this product.

## 2. Easing

Objects start and stop; nothing real moves at constant speed. Percent of the way at 10 / 25 / 50 / 75% of the time, computed from the engine:

| Ease | 10/25/50/75 | Use it for | Why |
|---|---|---|---|
| `out` | 27/58/88/98 | default entrance | arrives with energy, lands softly |
| `outQuart` | 34/68/94/100 | headlines, cards | more decided |
| `outExpo` | 50/82/97/99 | snaps, zoom landings, counters | half the way in a tenth of the time: reads as a cut with a tail |
| `apple` | 8/34/76/95 | interface panels, calm products | starts gently, long settle |
| `swift` | 3/30/82/97 | camera moves, cursor, resizing | leaves softly, brakes long |
| `inOut` | 0/6/50/94 | something already on screen changes place | both ends are visible |
| `sine` | 2/15/50/85 | long drifts, breathing | no visible start |
| `ramp` | 1/4/50/96 | whip, speed ramp | almost all the travel in the middle |
| `in` | 0/2/13/42 | exits | leaves faster and faster, so the next thing is awaited |
| `inExpo` | 0/1/3/18 | a dive that ends in a cut | hides everything until the last frames |
| `back` | 41/82/109/106 | badge, sticker, tick | overshoots about 9% |
| `S.spring(b)` | by `b` | anything with a weight | a real spring. Past the mark by .5% at .2, 1.7% at .3, 3.8% at .4, 6.8% at .5, 15% at .7: a rebound that people see needs .4 to .6, and on a travel longer than a third of the frame 1.7% is already a lot (`crafts/alive.md`) |
| `S.windup(a)` | goes back first | heavy or fast things | anticipation in one curve: `S.windup(.06)` |
| `spring` | 66/114/101/99 | playful, physical objects | overshoots 14% early: never on text people must read |
| `linear` | 10/25/50/75 | loops, clocks, typing, a move that crosses a cut | any other ease seems to brake at each cut |

- Enter with an `out`, leave with an `in`, relocate with `inOut` or `swift`. The eye forgives a slow start less than an abrupt stop.
- The third item of a key is the ease *into* that key: `[[0, 0], [.4, 1, 'outQuart']]`. It may be a function: `t => 1 - (1 - t) ** 6`.
- Overshoot is a spice: one kind of object per film. If everything bounces, nothing has weight. Heavy things overshoot less and start slower.
- Interpolate zoom on a log scale when the ratio is above about 3: `zoom: t => Math.exp(S.lerp(Math.log(1), Math.log(12), S.ease.swift(S.clamp(t / .8))))`. Linear zoom seems to stall, then explode.

## 3. Timing

Starting points at 25 fps (one frame = .04 s). Longer distance or bigger area needs more time: scale by the square root of the ratio (four times the distance, twice the time).

| Event | Seconds | Frames |
|---|---|---|
| Press, tick, toggle | .08-.20 | 2-5 |
| Menu, chip, tooltip | .16-.24 | 4-6 |
| Word or card entering | .32-.50 | 8-12 |
| Panel, full-frame object | .40-.80 | 10-20 |
| Exit | 60-75% of the entrance | |
| Camera reframing | .50-.90 | 12-22 |
| Camera travel as the subject | .80-2.00 | 20-50 |
| Whip | .32 | 8 |
| Impact flash, one-frame fill | .04-.08 | 1-2 |
| Counter | .60-1.20 | 15-30 |
| Gap between siblings | .04-.10; .02-.04 in dense grids | 1-2.5 |
| Whole cascade | under .60-.80 | |
| Rest after the action | at least 1.0-1.2 | 25-30 |
| Final frame of the film | 1.5-3.0 | |

**Reading time.** One number: .5 to 1.2 s. Two to five words: .2 s per word plus .3 s. Six to eight words: 1.7 to 2 s. Count from the moment the last word has landed. If a line cannot have its time, cut words, not seconds.

**Breath.** The most expensive-looking thing in a film is a pause before the payoff: .3 to .75 s with no new event. Keep one small living thing (light, camera drift, caret). A dead frame looks like an error, a quiet one looks like confidence.

One study inside our sources sampled about fifty short launch clips frame by frame. Its median move lasted .33 s, siblings started 1 to 3 frames apart, and about one move in eleven overshot. Take it as a hint about that genre, not as a law.

## 4. Staging and overlap

**Three layers of motion.** The lead (what the story is about), the answer (shadow, label, neighbour that reacts), the ground (light, texture, slow drift). A frame with only a lead looks cheap; a frame with three leads is noise.

**Reveal in order of importance**, not in reading order of the layout: idea, then object, then number, then label, then connector. Never run two counters at once.

**Overlap, do not queue.** The next element starts before the previous one stops (at 50 to 70% of its move). Attached parts settle 2 to 4 frames after the body: shadow, then label, then icon. If everything stops on the same frame it looks mechanical, *except* on a hit, where stopping together is the point.

**Use two or more channels on an entrance**: position with opacity, scale with blur, wipe with a shift. Opacity alone reads as a slide. Let opacity finish early (first 40%) so the object is solid while it still moves.

**Anticipation** is a small opposite move of 2 to 4 frames (3 to 6% of scale, 8 to 20 px). It must be visible or it is wasted. Use it before big moves only.

**Cause and effect on the same frame.** The press lands and the panel moves on that frame. The word is spoken and the light turns on. A gap over 3 frames breaks the link.

**Direction is meaning.** Choose one current for the film (for example, everything flows left). Up suits a conclusion, toward the viewer means going deeper, away means arriving or summing up. A move against the current should be a decision.

**The one-third rule.** No element crosses more than a third of the frame without another change (scale, turn, light), and no more than a third of the elements move at once.

**Weight and light.** Lifted objects cast larger, softer, more distant shadows. The `shadow` option is fixed, so for a lift put a soft `S.rect` under the object and key its `y`, `sx`, `sy` and `o`. Two light effects per film at most (sheen, flare, sweep), and they need a dark enough ground to be seen.

**Signature moves happen once.** A crash zoom, a freeze orbit, a portal, a shatter. The second time it is a preset.

## 5. Camera

Move the camera to follow, to reveal, or to change shot size. If you cannot name which, lock it and let the object act.

| Move | Recipe | Meaning |
|---|---|---|
| Push while holding | zoom 1 to 1.03-1.06, `linear` or `sine`, whole shot | attention grows |
| Reframe | `zoom`, `x`, `y` together, .5-.9 s, `swift`; text appears after arrival | look here now |
| Pull-back reveal | start at 1.8-2.2, end at 1, .8-1.6 s, `swift` | it was part of something bigger |
| Crash zoom | hold 1 s, dip 3% for 6 frames, 1 to 2.4 in 6 frames `in`, recoil 4% | shock; at most twice |
| Orbit | `yaw` -20 to 12, `sine`, layers at different `z` | it is a real object |
| Dolly zoom | keyframe `lens` alone, or `lib.dolly` | the world changes, not the person |
| Rack focus | keyframe `focus` with `blur: .4` or more | the subject changes without a cut |
| Handheld | `shake: .3` to `.6` | someone was there; not under small text |
| Crane, top view | `pitch`, or `lib.hawk` | scale, isolation |

- **Alternate shot sizes.** Wide to understand, medium to follow, close to feel. Two shots of the same size in a row feel flat, even with a transition between them. A breathing camera of a few percent does not count as a change of size.
- **Depth is layout first.** Give layers different `z` before you add a move; background at -400 to -900, foreground at +200 to +400. Two planes make a stage, three make a space.
- **Zoom to a fixed point.** Key `x` and `y` with the same times and ease as `zoom`, or the frame seems to slide first and zoom later.
- A move that must continue through a cut uses `linear` across the cut, or gives both halves the same speed at the seam.
- Do not zoom in and out faster than about once every 1.5 s. It makes people queasy.

## 6. Cuts and transitions

The best transition is a plain cut on the right frame. Use an effect only when a boundary needs help: a change of place, of time, or a jump the eye would notice. Two or three kinds per film.

**What each one hides**

| You must hide | Use | How it hides it |
|---|---|---|
| Two unrelated layouts | cut on motion | A speeds up for its last 3 to 8 frames, B is already moving the same way: the eye tracks speed, not content |
| A change of place | whip (`whipL`, `whipR`) | full-frame streaks for 4 to 6 frames; cut on the peak |
| A change of scale | `zoom`, `pull`, or match on one object | the object stays put, the world changes around it |
| Light to dark ground | flash, or an object that fills the lens | the eye re-adapts, so the jump in brightness is excused |
| A join between two pictures | foreground pass: a solid wider than the frame crosses in 14 frames | the cut sits under full cover |
| Two similar pages | short defocus, peak 8 to 12 px | same surface, new state |
| A new chapter | a colour field that *stays* and becomes the ground | nothing is hidden: the change is declared |
| Time passing | dissolve, `fade` .6 s or more | the only honest use of a slow fade |

**Seams by the numbers**
- Match direction and speed. A leaves with `in` over the last 12% of the frame width (about 230 px of 1920), B enters with `out` over the same distance and time. Together they are the two halves of one `inOut`.
- Match the sign of scale: a push continues as a push (A 1 to 1.2, then B .8 to 1); a pull continues as a pull.
- At the seam, hand over five things from A to B: position, size, colour, blur, speed. The more match, the less effect you need.
- Never leave two readable texts on screen at the seam. The old one is gone in the first 25 to 30% of its exit.
- **Carried object:** one thing survives the cut (card, dot, underline, product). It is the strongest glue there is, and it costs a shared layer: put it in an `overlay: true` shot that spans both.
- Full-screen flashes: never more than three in one second. It is a safety limit for photosensitive viewers.

**Avoid:** a flat coloured bar sweeping across, a cross-fade between two layouts, the same effect at every cut, a spin with no reason, noise blocks as "glitch".

## 7. Kinetic type

- **Whole words for headlines.** Letter by letter belongs to a word that is really being typed, or to one single hero word.
- One thought per screen, two sizes at most. The big one is 3 to 4 times the small one.
- Default entrance: `S.text(s, { enter: 'rise', dur: .45, stagger: .06, ease: 'outQuart' })`, or `mask` for a sharper, more editorial feel. Exit: `exit: { type: 'fade', at, dur: .2 }`.
- **Rhythm carries the emphasis.** Keep the gaps between words at .07 to .12 s in a hook, .12 to .20 in a headline, .25 to .40 when a voice leads. Before the word that matters, wait 1.5 to 2 times longer.
- **Act the meaning on one or two words only**: "faster" leans and overtakes, "gone" leaves a hole, "together" closes the gap. If every word performs, it is a cartoon.
- Emphasis without decoration: order, size, weight, dim to full, a pause, an object standing beside the word. If you use a highlight (underline, marker, box, colour), pick one shape for the whole film.
- Two shots in a row must differ in size, in entrance or in position. Centre, centre, centre is a deck.
- Words appear when the camera has arrived, not during the travel.
- While a line holds, something in the picture lives (light, a hand, steam, a caret). No zoom added "to give life": a movement of the camera is a decision in `camera.json`.
- Contrast is measured in the pocket under the words: ground below 25% or above 80% luminance. The rest of the frame may be rich. No glow on headlines: it lowers contrast and looks cheap.
- Short claims carry no full stop. Smallest text: 60 on wide, 44 on tall (table in `../references/design-and-type.md` section 8).

## 8. Interface demos

A demo shows **one person doing one thing that matters**, from need to result. Not a tour of buttons.

1. **Rebuild the interface, do not film a screenshot.** Draw the parts you need (`S.draw`, `kit.window`, `kit.phone`) with the product's own words, colours and font. What the story does not use becomes a grey line. If you invent sample content, it must look like sample content.
2. **Crop to one object.** The active part takes at least 55% of the width, and its text at least 4% of the frame height. A full dashboard is only an establishing shot.
3. **Camera before the click, never after.** Move in .3 to .5 s before the pointer arrives, hold still during the press, then go to what changed. One to three important clicks per scene get a zoom; the others happen in the wide.
4. **The pointer is an actor.** Size 60 to 100 so it can be read on a phone. It travels on a curve, slows down, rests .1 to .5 s, presses, and then gets out of the way.
5. **The press.** Pointer dips for 2 frames, target dips to .94 one frame later, both release slower than they went down. The result starts on the frame of the press. `kit.cursor` draws a ring: skip extra ripples.
6. **Consequences cascade.** The master changes first, neighbours follow after about .16 s with uneven gaps, all done in .6 s.
7. **Typing.** People type 6 to 9 characters a second; a film may use 14 to 30. Vary the gaps, pause after commas and spaces, keep the caret solid while typing and blinking only when idle. For a long prompt, type six words, then paste the rest.
8. **Waiting is a story beat.** Show three states (pending, working, done). Start the next row before the previous tick lands. Never fake a speed the product does not have: if you compress time, say so ("sped up").
9. **The result deserves the longest hold.** One element grows out of the interface and becomes the next shot.
10. **Grow, do not swap.** The panel you clicked expands and its content changes. One container that transforms is an interface; two screens that swap are slides.

Do not show other companies' logos, real names, real messages or real customer data without permission.

## 9. Charts and data

**Honesty comes first, because a wrong chart destroys the film and the brand.**
- Every number has a source, and the source is on screen (`lib.number` refuses to run without one). No source, no number. Never estimate coordinates from a sentence.
- **Bars start at zero.** Length is the message, so a cut axis lies. Lines may start elsewhere if the axis is labelled. `kit.chart` scales from minimum to maximum: use it for shape, print first and last values, and do not use it to show size.
- Same scale for both sides of a comparison, same period, same unit. Say if the figure is an estimate, a sample or your own test.
- Round claims are for headlines ("3 times faster"); product data stays precise. Round before you format, with `toLocaleString` and fixed-width digits, or the number trembles.
- Do not animate a value past its true figure. An overshoot on a number shows a false number.

**Choose the form that shows the point without its label**

| The point | Form | Motion |
|---|---|---|
| One size | giant number beside the thing it counts | count .6 to 1.2 s `outExpo`, then still |
| Comparison | 2 to 7 horizontal bars | grow from zero, .1 s apart, value counts with the bar; the one that matters is coloured |
| Change over time | line | draw left to right 1.2 to 1.6 s, dot at the front, note at the turn |
| Speeding up | staircase or bending curve | time slows on the long step, runs on the short ones |
| Share | one whole that splits, or n of 10 figures | fill unit by unit |
| Ranking over time | bar race | below |
| Before and after | one divider or one switch, `lib.compare` | the viewer sees the same thing change |

**Pacing.** First frame 1 to 1.5 s so that axis and unit are read. One series at a time. Slow down .5 to 1 s on the crossing or the record, and annotate it there, once. Hold the final state 2 to 3 s: it is the frame people screenshot.

**Bar race.** Real data has one row per year, so interpolate between rows. The height comes from an interpolated *rank*, so that an overtake glides. Give .3 to .6 s per row, show 12 bars at most, keep the date large, keep each colour with its item. Fill gaps in the data explicitly and say it.

**Look.** The chart is the film: 80% of the width. No 3D bars, no shadows, no full grid, no dashboard of small tiles. Three or four hairline ticks. One accent.

## 10. Lower thirds

A name strap says who is speaking. It is read once, over a picture you cannot control.

- `lib.lower({ at, dur, name, role })`, only for real people who agreed, spelled exactly as they want.
- In within .5 s, still for 3 to 6 s, out within .4 s. **No movement during the hold.** Start .5 s after the person appears, end before the cut.
- Bottom third, at least 5% from every edge, away from the mouth and hands. Name 46 to 80, role about half. On tall video keep it above the platform buttons: use `S.safe`.
- Text needs its own backing (bar, plate or strong shadow), because the shot behind may turn white.
- A long name shrinks to fit; it is never cut. Test the longest one first.
- One design for the whole film. In a series, the same strap in the same place every time.

## 11. Beat sync

- **Order of work:** script, voice, word times, beats, picture, effects, music, mix. With a voice, the voice is the clock.
- **Grid.** Beat length is `60 / bpm` seconds. At 25 fps choose a tempo that lands on whole frames: 100 bpm is 15 frames, 125 is 12, 150 is 10. Work in float seconds and let the engine round. For a licensed track, `measure` gives the tempo: check that it is not half or double the real one.
- **Give roles to sounds.** Kick: impacts and cuts. Snare: changes of state. Hi-hat: small ticks and staggers. Pad: camera drift.
- One shot every 4 or 8 beats, then 2, then 1 as the film rises. Land a sentence on the bar, not a syllable.
- **Two or three big hits per film**, at least 16 beats apart. Clear the way: music down for .2 to .5 s before, then the hit.
- Within 2 frames of the beat is in sync. Early by 1 or 2 frames feels tighter than late. If everything is late by the same amount, shift the track, not the keys.
- A word lands 0 to 2 frames before it is heard. A transition starts .1 to .2 s before the sentence ends.
- Pulse the *subject* on the beat (3 to 5%), never the whole frame.
- Use three to five kinds of effect and repeat them: the same action always makes the same sound.

## 12. Code the engine does not have

Paste into film.js and restyle. All of them are pure functions of time, so `sheet` and `render` agree.

```js
const P = (t, at, d, e = 'out') => S.ease[e](S.clamp((t - at) / d));

// A line that draws itself. d = SVG path data, measured from the layer's top left
const trace = (w, h, d, { at = 0, dur = .8, width = 5, color = '#111', head = 0, ...o } = {}) => {
  const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d);
  const L = e.getTotalLength(), path = new Path2D(d);
  return S.draw(w, h, (c, { t }) => { const p = P(t, at, dur, 'inOut'); if (p <= 0) return;
    c.strokeStyle = c.fillStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.setLineDash([L * p, L * 2]); c.stroke(path);
    if (head && p < 1) { const q = e.getPointAtLength(L * p); c.beginPath(); c.arc(q.x, q.y, head, 0, 7); c.fill(); } }, o);
};

// Bars from zero. rows = [[name, value]], hot = index of the one that matters
const bars = ({ rows, w = 1400, row = 104, left = 300, font = 'Geist', color = '#c9c9cf', accent = '#ff4a1c', ink = '#111', hot = 0, at = .3, gap = .1, dur = .9, fmt = n => Math.round(n).toLocaleString('en-US'), ...o }) => {
  const max = Math.max(...rows.map(r => r[1]));
  return S.draw(w, row * rows.length, (c, { t }) => { c.font = `500 ${row * .36}px "${font}"`; c.textBaseline = 'middle'; c.fontVariantNumeric = 'tabular-nums';
    rows.forEach(([n, v], i) => { const p = P(t, at + i * gap, dur), y = row * (i + .5), W = (w - left - 200) * v / max * p;
      c.fillStyle = ink; c.textAlign = 'right'; c.fillText(n, left - 28, y); c.textAlign = 'left';
      c.fillStyle = i === hot ? accent : color; c.fillRect(left, y - row * .32, W, row * .64);
      if (p > 0) { c.fillStyle = ink; c.fillText(fmt(v * p), left + W + 20, y); } }); }, o);
};

// Bar race. data = { name: [value per date] }, dates = [labels], per = seconds per date
const race = ({ data, dates, per = .5, at = 1, w = 1500, row = 92, left = 290, colors = {}, font = 'Geist', ink = '#111', fmt = n => Math.round(n).toLocaleString('en-US'), ...o }) => {
  const N = Object.keys(data), rank = dates.map((_, i) => { const s = [...N].sort((a, b) => data[b][i] - data[a][i]); return Object.fromEntries(N.map(n => [n, s.indexOf(n)])); });
  return S.draw(w, row * (N.length + 1), (c, { t }) => { const f = S.clamp((t - at) / per, 0, dates.length - 1), i = Math.min(dates.length - 2, Math.floor(f)), q = f - i, r = S.ease.inOut(q);
    const v = n => S.lerp(data[n][i], data[n][i + 1], q), top = Math.max(...N.map(v)); c.textBaseline = 'middle'; c.fontVariantNumeric = 'tabular-nums';
    for (const n of N) { const y = row * (S.lerp(rank[i][n], rank[i + 1][n], r) + .5), W = (w - left - 210) * v(n) / top; c.font = `500 ${row * .36}px "${font}"`;
      c.fillStyle = ink; c.textAlign = 'right'; c.fillText(n, left - 26, y); c.fillStyle = colors[n] || '#8a8a92'; c.fillRect(left, y - row * .34, W, row * .68); c.fillStyle = ink; c.textAlign = 'left'; c.fillText(fmt(v(n)), left + W + 18, y); }
    c.font = `600 ${row * .8}px "${font}"`; c.textAlign = 'right'; c.fillText(dates[Math.round(f)], w, row * (N.length + .5)); }, o);
};

// A picture, gradient or moving light seen only inside the letters. paint(ctx, {t, w, h})
const inside = (str, { w = 1700, h = 420, size = 360, font = 'Geist', weight = 700, base, paint, ...o }) => S.draw(w, h, (c, a) => {
  c.font = `${weight} ${size}px "${font}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, w / 2, h / 2);
  c.globalCompositeOperation = 'source-in'; if (base) { c.fillStyle = base; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-atop'; } paint(c, { ...a, w, h }); }, o);

// One slot, many words: "Built for [teams / schools / studios]". The width follows the word
const roller = (words, { size = 110, font = 'Geist', weight = 600, color = '#111', bg = '#ffe14d', at = .4, each = .8, move = .28, w = 900, ...o }) => S.draw(w, size * 1.5, (c, { t }) => {
  const f = `${weight} ${size}px "${font}"`, h = size * 1.5, n = S.clamp((t - at) / each, 0, words.length - 1), i = Math.floor(n), j = Math.min(i + 1, words.length - 1), p = S.ease.swift(S.clamp((n - i) * each / move - each / move + 1));
  c.font = f; c.textBaseline = 'middle'; const W = S.lerp(c.measureText(words[i]).width, c.measureText(words[j]).width, p) + size * .6; c.beginPath(); c.roundRect(0, 0, W, h, size * .3); c.fillStyle = bg; c.fill(); c.clip();
  c.fillStyle = color; c.fillText(words[i], size * .3, h / 2 - p * h); if (j > i) c.fillText(words[j], size * .3, h / 2 + (1 - p) * h); }, o);
```

- **Beats:** `const beat = n => n * 60 / bpm;` then write times as `beat(4)`.
- **On twos** (animation feel, 12 changes a second): `const two = t => Math.floor(t * 12) / 12;` and read `two(t)` in every function of that shot.
- **Box to box** (pill grows into panel): one `S.draw` as large as the panel, lerp `x y w h r` with one progress, clip, draw old content fading out by 40% and new content fading in from 60%.

## 13. Final check

1. Mute it. Is the story still clear? Then listen without looking.
2. `sheet -N 40`. Is there a frame in each shot you would hang on a wall? Do neighbours differ in size and ground?
3. `sheet -At` every .04 s around the three fastest moments. Any empty frame, flash or double text?
4. Name the one mover of every shot. If you hesitate, remove something.
5. Can the slowest reader finish every line? Is every number sourced and exact?
6. Did any signature move happen twice? Remove the weaker one.
7. What could go and nobody would miss it? Take it out and give its time to the payoff. Never under the 30 seconds of `laws.md`.

Built from: Vincentwei1021/video-shotcraft (Apache-2.0), Tejashmakwana/motionmaxxing (Apache-2.0), iart-ai/motion-skills (MIT), bangtutorial/bang-motion (MIT), heygen-com/hyperframes (Apache-2.0), nexu-io/html-video (Apache-2.0). Rewritten for this engine; no code copied.
