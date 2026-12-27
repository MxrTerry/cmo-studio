<!-- 12 files of the open project `motion` in one, word for word, each after its FILE line. Do not read it whole: take the line number below and read from there. -->
<!-- INDEX
line 16: motion/LICENSE
line 39: motion/animated-infographic.md
line 211: motion/animation-principles.md
line 327: motion/bar-chart-race.md
line 518: motion/chart-animation.md
line 713: motion/direction-playbook.md
line 894: motion/easing-curves.md
line 1032: motion/lower-thirds.md
line 1091: motion/repo-launch-video.md
line 1167: motion/sequenced-infographic.md
line 1450: motion/techniques.md
line 1615: motion/twelve-principles.md
-->
<!-- FILE: motion/LICENSE -->
MIT License

Copyright (c) 2026 iart.ai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<!-- FILE: motion/animated-infographic.md -->
---
name: animated-infographic
description: This skill should be used when the user asks to "make an animated infographic", "create an infographic video", "build an infographic animation", "animate an explainer infographic", "do a sequenced reveal of icons and stats", "animate icons with key numbers and connectors", or "lay out a designed infographic that animates in sequence". Covers infographic layout & visual hierarchy, staggered element reveals, animating icons/pictograms, key-number counters, connectors/flow, and section pacing. For heavy charting (bar chart race, charts from a CSV) use the chart-animation skill instead.
version: 0.1.0
---

# Animated Infographic

Build a *designed* infographic — icons, a few key numbers, short text, and simple shapes arranged with real visual hierarchy — then animate it in sequence so each element earns its moment. The craft is composition first, choreography second: a static layout that reads on its own, revealed in a staggered cascade that guides the eye exactly where you want it.

## When to use

- Mixed-layout explainers: "X in 3 steps", "how it works", "by the numbers", a stat-card grid.
- Sequenced reveal of icon + stat + label + connector as a single designed scene.
- Pictogram/icon animation, count-up key numbers, flow connectors between steps.

This skill owns the **composed infographic**. For a chart that *is* the content (bar chart race, animated line/area, a graph driven by a CSV), use **chart-animation** — and compose its chart as one block inside an infographic here rather than rebuilding it.

## The one rule: design the static frame first

A great animated infographic is a great *static* infographic that happens to move. Lay out and balance the full composition — every icon, number, and label in its final position — before adding a single keyframe. Animation then only controls *when* each already-placed element appears; it never decides layout. This prevents the most common failure: elements that fly to positions that were never designed, so the final held frame looks accidental.

Scope tightly: one central insight, **3–5 supporting data points**, in 30–90s. More than five competing elements and the cascade reads as chaos.

## Visual hierarchy → reveal order

Reveal order *is* the hierarchy. The eye follows appearance, so animate elements in importance order, not layout order. Map each element to a tier, then reveal tier by tier.

| Tier | Element | Reveal | Motion |
|---|---|---|---|
| 1 | Section title / central insight | first, alone | fade + slight rise |
| 2 | Icon (anchors each item) | per item, leads its group | pop / scale-overshoot |
| 3 | Key number (counter) | right after its icon | count-up, ease-out |
| 4 | Label / caption | settles under the number | fade, no motion drama |
| 5 | Connector / flow line | links items as they complete | draw-on (path length) |

Use size, weight, and color for static hierarchy; use **timing and motion** for the animated layer. One loud thing at a time — never count two numbers at once.

## Stagger: the cascade

Reveal sibling items with a fixed delay between them (a *stagger*) so the group reads as a sequence, not a flash. Drive every element from the current frame as a pure function — never wall-clock time or a library's animation loop — so renders are deterministic.

```jsx
import { useCurrentFrame, spring, useVideoConfig } from "remotion";

const STAGGER = 8; // frames between siblings (~0.27s @30fps)

function Item({ index, children }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - index * STAGGER;            // this item's own clock
  const enter = spring({ frame: local, fps, config: { damping: 14, mass: 0.6 } });
  return (
    <div style={{ opacity: enter, transform: `translateY(${(1 - enter) * 24}px)` }}>
      {children}
    </div>
  );
}
```

A stagger of 6–10 frames feels crisp; above ~15 it drags. Keep one enter curve across all siblings so the cascade reads as confidence, not noise.

## Animating icons: the pop

Icons anchor each item, so give them the strongest entrance — a scale-overshoot ("pop") that settles. Use a spring with low damping for the bounce; never linear scale (reads mechanical).

```jsx
const pop = spring({ frame: local, fps, config: { damping: 10, stiffness: 180, mass: 0.5 } });
// pop overshoots past 1 then settles → lively
<g transform={`scale(${pop})`} style={{ transformOrigin: "center" }}>{icon}</g>
```

For pictogram fills (e.g. "7 of 10 people"), reveal units on the same stagger and clip the partial unit with a mask rather than scaling it.

## Key numbers: counters that settle

Interpolate the underlying number, ease it, then format on render. Two musts: **round before formatting**, and use `tabular-nums` so the layout doesn't jitter as digits change. (Shared craft with chart-animation — see its counter section for currency/percent variants.)

```jsx
import { interpolate, Easing } from "remotion";

const raw = interpolate(frame - delay, [0, 30], [0, 1287], {
  extrapolateLeft: "clamp", extrapolateRight: "clamp",
  easing: Easing.out(Easing.cubic),   // "settling on a number"
});
const label = new Intl.NumberFormat("en-US").format(Math.round(raw)); // "1,287"
// CSS: font-variant-numeric: tabular-nums; line-height: 1;
```

Ease-out on a headline number reads as arriving; linear reads as a robotic odometer. Hold each number ~0.5s before the next item begins.

## Connectors & flow

Connectors turn a grid of cards into a *process*. Animate a line/arrow by drawing its path on, synced to land just as the item it points to finishes — motion that says "now look here next."

```jsx
const pathRef = useRef();
const len = pathRef.current?.getTotalLength?.() ?? 0;
const draw = interpolate(frame - delay, [0, 18], [0, 1], { extrapolateRight: "clamp" });
<path ref={pathRef} d="M40,0 C40,30 40,30 40,60" fill="none" stroke="#444" strokeWidth={3}
  strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
```

Draw the connector *between* the two items it joins, in the gap after the source appears and before the target — the line leads the eye into the next reveal.

## Section pacing

Budget time per element, not per second of polish. A viewer can only track one moving thing at a time.

| Beat | Budget |
|---|---|
| Title hold (let it land) | 0.8–1.2s |
| Per item (icon pop → counter → label) | 1.2–2.0s |
| Connector draw | 0.4–0.6s, overlaps into next item |
| Final composed hold (screenshot-able) | 2–3s |

End on the **complete static infographic held still** for 2–3s — the takeaway is the assembled frame, so let it settle with no motion competing.

## Output checklist

- Static layout designed and balanced *before* any keyframes; held final frame looks intentional.
- One central insight, 3–5 data points, 30–90s.
- Reveal order follows hierarchy (title → icon → number → label → connector), not layout order.
- Siblings cascade on a consistent 6–10 frame stagger with one enter curve.
- Icons pop with a spring overshoot; numbers count up eased + `tabular-nums`; only one number animates at a time.
- Connectors draw on to lead the eye into the next reveal.
- Every value is a pure function of `useCurrentFrame()`; no library timers.
- Final composed frame holds ≥2s.

## Deliver & verify (rendered stills → MP4)

> **Packaged helper** (`scripts/`): tile your stills with `scripts/contact-sheet.sh sheet.png f-hook.png f-mid.png f-end.png`, then assert the encode with `scripts/probe-mp4.sh out.mp4 [WxH] [fps]`. See `scripts/README.md`.

Remotion is frame-deterministic — every icon pop, counter value, and connector draw is a pure function of `useCurrentFrame()`, so you can render any exact frame headlessly with no seek harness. The infographic carries **key numbers**, so still-inspection catches a wrong stat or a stagger that lands off-canvas before you waste an encode.

**Output contract:**
- A Remotion project with the scene registered (`<Composition>` + zod `schema` + `defaultProps`), all motion frame-driven (no timers / `Date.now()` / `Math.random()`).
- Deliverable = the rendered `out/*.mp4` (plus the project, so the user can re-render with new stats/icons).
- Duration data-dependent (N items × per-item budget)? compute it in `calculateMetadata`, not by hand.

**Verify loop — render stills → inspect → encode.** Render single frames first (cheap, no video encode), then encode only once the layout and numbers are right.

```bash
# 1. Frame-exact stills — with the SHIPPED props. Pick frames that catch each tier:
npx remotion still Infographic out/f-title.png --frame=20  --props='{"items":[...]}'  # title + first pop
npx remotion still Infographic out/f-mid.png   --frame=90  --props='{"items":[...]}'  # mid cascade
npx remotion still Infographic out/f-end.png   --frame=149 --props='{"items":[...]}'  # final composed hold (= durationInFrames - 1)

# 2. Inspect each PNG — FIDELITY (every key number exact, labels/captions correct, icons the right glyph)
#    AND artifacts (text overflow, icon off-canvas, clipped safe-area, missing font, connector pointing
#    at the wrong item, half-revealed element where a tier should be settled).

# 3. Only after the stills check out, encode:
npx remotion render Infographic out/infographic.mp4 --props='{"items":[...]}'
```

- Use `npx remotion compositions` to read `durationInFrames`/`fps`; the **final composed hold** is the money frame — verify it looks intentional, not mid-cascade.
- **Data-driven / batch**: verify ONE representative props set (stats + labels) via stills *before* batch-rendering all variants — catch a counter or layout bug once, not N times.
- **README demo GIF for free**: `npx remotion render Infographic out/demo.gif --codec=gif`.

**Before you finish:**
1. `npx remotion still` renders cleanly at title, mid-cascade, and final hold — no errors, no missing fonts/icons.
2. Every key number is **exact** (rounded, `tabular-nums`) and every element is inside the safe area at each frame.
3. Frame-driven only — no `Date.now()` / `Math.random()` / library timers (determinism holds in CI).
4. The **shipped** props render correctly (not just `defaultProps`) — right stats, right icons, right labels.
5. Full MP4 encoded and plays; (optional) GIF rendered for the README.

## Reference files

- `references/sequenced-infographic.md` — a complete runnable Remotion scene: a 3-step "how it works" infographic with staggered icon pops, eased count-up stats, draw-on connectors, a master timing map, and the make-it-data-driven (template × data) prop pattern. Includes a dependency-free inline-SVG variant for non-Remotion use.

<!-- FILE: motion/animation-principles.md -->
---
name: animation-principles
description: This skill should be used when the user asks to "make this animation feel natural", "fix motion that feels stiff/floaty/cheap", "my animation looks robotic", "choose an easing curve", "how do I use the Graph Editor", "add overshoot or bounce", "Easy Ease isn't enough", "make snappy motion", "pick a duration for this transition", "stagger a list animation", "sync animation to a beat", or "review motion for good timing". It is the tech-agnostic foundation for deciding how something should move.
version: 0.1.0
---

# Motion Principles

Decide how something should move so it feels right — independent of the tool used to build it. This skill answers timing, easing, spacing, weight, and rhythm. It does not pick a tech stack; it produces concrete numbers (durations, cubic-bezier curves, stagger offsets, spring configs) ready to hand to any implementation.

## When to use

- Motion feels stiff, floaty, mechanical, robotic, or cheap and needs diagnosis.
- Choosing a clip or transition's duration, easing curve, and stagger offset.
- Reviewing whether motion respects physics intuition (weight, follow-through, arcs).
- Synchronizing keyframes to a musical beat or edit accent.

## Three pillars — settle these before any number

Every piece of motion should answer three questions *before* you pick a duration or curve. Skip them and you get technically-correct motion that feels like nothing. These are the shared vocabulary the rest of the collection refers back to.

| Pillar | The question | What it drives |
|---|---|---|
| **Emotional intent** | What should the viewer *feel*? (joy, calm, urgency, trust, elegance) | Easing, duration, amplitude/overshoot |
| **Visual narrative** | What's the micro-story? Setup → action → resolution | Sequencing, staging, what enters when |
| **Motion craft** | How do we make it believable? | Physics, secondary motion, arcs, follow-through |

## Three motion layers — depth, not flatness

Flat motion = only the main thing moves. Believable motion runs three layers at once:

- **Primary** — the main action the eye follows (the hero move).
- **Secondary** — supporting richness reacting to the primary (a shadow shifting, an icon nudging, a label settling late).
- **Ambient** — background life that never demands attention (slow gradient drift, a low-contrast pulse).

> The judgment layer (`motion-art-direction`) calls these **Hero / Support / Texture** — same three layers, ranked for *what earns motion*. Primary≈Hero, Secondary≈Support, Ambient≈Texture.

## Core principles

### Easing is the single biggest lever

Linear motion reads as robotic. Reserve `linear` for continuous loops (spinners, marquees, infinite scroll) only. Everything an eye perceives as a discrete event needs acceleration.

Match the curve to the action:
- **Enter / appear** -> ease-out (fast start, gentle settle). Object arrives with energy and decelerates into place. `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Exit / disappear** -> ease-in (gentle start, fast end). Object accelerates away. `cubic-bezier(0.7, 0, 0.84, 0)`.
- **Move / reposition (stays on screen)** -> ease-in-out (symmetric). `cubic-bezier(0.65, 0, 0.35, 1)`.
- **Playful / branded** -> slight overshoot. `cubic-bezier(0.34, 1.56, 0.64, 1)` (the `1.56` pushes past 1.0, creating an overshoot-and-settle that reads as "weight").

Rule of thumb: the eye forgives a slow start far less than a slow end. When in doubt, decelerate into rest.

**Hand-shaping easing (After Effects).** When keyframing by hand rather than supplying a curve, the same principles map to the Graph Editor: shape the Speed Graph so the ends flatten toward zero, and push deceleration influence to 80–90% for a snappy launch and smooth settle. `F9` (Easy Ease) is only a 33% symmetric starting point — make it asymmetric. See `references/easing-graph-editor.md` for Graph Editor reading, handle/influence techniques, and step-by-step overshoot, anticipation, and bounce recipes (including a decaying-bounce expression).

### Timing communicates weight and importance

| Element | Duration |
|---|---|
| Micro-interaction (hover, toggle, tap feedback) | 100-200ms |
| UI transition (panel, modal, page region) | 200-400ms |
| Hero / large element / full-screen | 400-800ms |
| Cinematic camera move | 800-2000ms |

Distance and size scale duration. A small icon moving 20px and a full-bleed panel moving 800px should NOT share a duration — the panel needs more time or it looks weightless. A practical scaling: keep perceived velocity roughly constant by adding ~30-50% duration when distance or area roughly doubles. Heavy objects start slowly and overshoot less; light objects snap and may bounce.

### Spacing and stagger create rhythm

Never reveal a list, grid, or group all at once — it reads as a single flat event. Stagger each child's start.

- Lists / sequential items: **40-80ms** between items.
- Dense grids: **20-40ms** (more items, less per-item delay, or the tail drags).
- Cap total reveal at roughly **600-800ms** for a group; if `count * offset` exceeds that, shrink the offset or switch to a distance-based stagger (items further from an origin point start later).
- Stagger direction should follow the eye: top-to-bottom, or radiating from a focal point.

**The 1/3 Rule (two forms, both universal):**
- *Distance* — no element travels more than ~1/3 of the screen without an intermediate keyframe or a scale/opacity change. Long unbroken slides read as "the template moved," not "something happened."
- *Simultaneity* — with 3+ elements, keep no more than ~1/3 in active motion at once. The rest hold or move as ambient. Everything moving together = noise with no focal point.

### Anticipation and follow-through sell physical motion

- **Anticipation**: a tiny counter-move before the main action (a button dips `scale 0.95` before popping, a character crouches before jumping). 60-120ms is enough.
- **Follow-through / overlapping action**: trailing parts keep moving after the main body stops (a hero card lands, then its shadow and label settle 40-80ms later). Stagger the settle of attached elements rather than stopping everything on the same frame.
- **Arcs**: natural movement curves; pure straight-line translation of an organic object looks mechanical. Add a slight arc to x/y or animate a path.

### Beat-sync and rhythm

When motion accompanies audio, land impact keyframes (a hit, a cut, a reveal) on the beat, not between beats. At 120 BPM a beat is 500ms; an eighth-note grid is 250ms. Quantize key moments to that grid. For edits without music, establish a visual pulse (e.g. one major event per ~500-800ms) so the piece breathes consistently.

### Spring vs. duration-based motion

Springs (mass / stiffness / damping) self-determine duration and feel more physical for interactive, interruptible motion (drag-release, gestures). Duration+easing is better for choreographed, timeline-locked sequences (video, scroll-tied reveals) where exact sync matters. A snappy default spring: `stiffness 300, damping 30, mass 1`. See `references/easing-curves.md` for a full spring table.

## Diagnosing common failures

- **Feels stiff/robotic** -> using `linear` or symmetric easing on an enter; switch to ease-out.
- **Feels floaty/sluggish** -> duration too long or ease-out too gentle; cut duration 30%, sharpen the curve.
- **Feels cheap/janky** -> everything appears at once (no stagger), or all elements share one duration regardless of size.
- **Feels mechanical despite easing** -> no anticipation, no follow-through, straight-line paths; add arcs and overlap.

## Quick reference

| Need | Use |
|---|---|
| Enter | `cubic-bezier(0.16, 1, 0.3, 1)`, 300-500ms |
| Exit | `cubic-bezier(0.7, 0, 0.84, 0)`, 200-300ms |
| Move | `cubic-bezier(0.65, 0, 0.35, 1)`, 300-400ms |
| Branded pop | `cubic-bezier(0.34, 1.56, 0.64, 1)`, 400-600ms |
| List stagger | 40-80ms per item, cap ~700ms total |
| Loop only | `linear` |

## Reference files

- `references/easing-curves.md` — named cubic-bezier library with exact values, spring configs (Framer/react-spring/iOS), and per-element-type duration guidance.
- `references/easing-graph-editor.md` — After Effects Graph Editor craft: speed graph vs value graph, easing handles and influence/velocity numbers, and step-by-step snappy, overshoot, anticipation, and bounce recipes.
- `references/twelve-principles.md` — all 12 Disney principles, each with a concrete, numeric motion-graphics example.

<!-- FILE: motion/bar-chart-race.md -->
# Bar Chart Race — complete implementations

A bar chart race ranks a set of items over time and animates both their values and
their positions. The two hard parts:

1. **Sparse data.** Real datasets have one row per year/month. Playing one row per second
   looks like a slideshow. The fix is to interpolate continuously *between* rows.
2. **Reordering.** When item B overtakes item A, the bars must glide past each other,
   not teleport. The trick: derive each bar's y-position from an **interpolated rank**,
   so position is just another value you tween.

## Data shape

Assume time-series keyed by item, one object per timestamp:

```js
// rows[i] = the state at keyframe i; keys are item names, values are numbers
const rows = [
  { date: "2019", Apple: 961, Samsung: 805, Xiaomi: 122, Oppo: 116 },
  { date: "2020", Apple: 1043, Samsung: 933, Xiaomi: 146, Oppo: 144 },
  { date: "2021", Apple: 1188, Samsung: 901, Xiaomi: 191, Oppo: 143 },
  { date: "2022", Apple: 1287, Samsung: 870, Xiaomi: 188, Oppo: 130 },
];
const items = ["Apple", "Samsung", "Xiaomi", "Oppo"];
```

## Remotion component (the recommended path)

Deterministic, server-rendered, exports clean MP4. Every value derives from
`useCurrentFrame()` — there are zero library timers, so it never flickers.

```jsx
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { scaleLinear } from "d3-scale";

// Colours from the subject: brand colours when the items are brands, else one accent and neutrals.
const theme = { bg: "#f1ede4", ink: "#1c1b19" };
const COLORS = { Apple: "#1c1b19", Samsung: "#1428a0", Xiaomi: "#ff6900", Oppo: "#1d6f42" };
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const fmt = new Intl.NumberFormat("en-US");

// Seconds spent per keyframe pair. 1.5s reads as a brisk-but-trackable race.
const SECONDS_PER_ROW = 1.5;

export const BarChartRace = ({ rows, items }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const barH = 56;
  const gap = 18;
  const chartW = width - 360; // leave room for labels left + values right
  const left = 220;

  // 1. frame → continuous position across the sparse rows
  const tRow = frame / (fps * SECONDS_PER_ROW);
  const i = Math.min(Math.floor(tRow), rows.length - 2);
  const f = easeInOut(Math.min(Math.max(tRow - i, 0), 1));

  // 2. interpolate every item's value at this exact moment
  const data = items.map((name) => ({
    name,
    value: rows[i][name] + (rows[i + 1][name] - rows[i][name]) * f,
  }));

  // 3. rank by interpolated value, then derive y from rank (so overtakes glide)
  data.sort((a, b) => b.value - a.value);
  data.forEach((d, rank) => { d.y = rank * (barH + gap); });

  // 4. x-scale relative to the current leader, so the longest bar fills the frame
  const maxValue = Math.max(...data.map((d) => d.value));
  const x = scaleLinear().domain([0, maxValue]).range([0, chartW]);

  // interpolated date label ("2021" → "2022" as f crosses)
  const dateLabel = f < 0.5 ? rows[i].date : rows[i + 1].date;

  return (
    <div style={{ width, height, background: theme.bg, fontFamily: "Inter, sans-serif", position: "relative" }}>
      {data.map((d) => (
        // STABLE KEY per item is essential — it lets React keep each bar's DOM node
        // across reorders so the browser/renderer doesn't recycle nodes mid-glide.
        <div
          key={d.name}
          style={{
            position: "absolute",
            top: 120 + d.y,
            left,
            height: barH,
            width: x(d.value),
            background: COLORS[d.name],
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            color: "#fff",
            fontWeight: 700,
            fontVariantNumeric: "tabular-nums", // digits don't wiggle
            paddingRight: 16,
          }}
        >
          <span style={{ position: "absolute", right: "calc(100% + 16px)", whiteSpace: "nowrap" }}>
            {d.name}
          </span>
          {fmt.format(Math.round(d.value))}
        </div>
      ))}
      <div style={{ position: "absolute", bottom: 60, right: 80, fontSize: 96, fontWeight: 800, color: theme.ink, opacity: 0.15, fontVariantNumeric: "tabular-nums" }}>
        {dateLabel}
      </div>
    </div>
  );
};
```

Compose it with an intro hold and a final hold so the data lands:

```jsx
import { Composition } from "remotion";
import { BarChartRace } from "./BarChartRace";
import data from "./data/phones.json"; // { rows, items }

const SECONDS_PER_ROW = 1.5, fps = 30, hold = 2; // seconds of final hold
const durationInFrames = Math.round((data.rows.length - 1) * SECONDS_PER_ROW * fps + hold * fps);

export const Root = () => (
  <Composition
    id="Race" component={BarChartRace}
    durationInFrames={durationInFrames} fps={fps} width={1920} height={1080}
    defaultProps={{ rows: data.rows, items: data.items }}
  />
);
```

### Why each choice matters

- **Rank-derived y, not data-index y.** If y came from the original array order, bars would
  jump when the sort changed. Deriving y from the freshly-sorted rank each frame makes
  position a continuous, tween-able quantity.
- **`easeInOut` on the inter-row progress** gives each transition a gentle start/stop, so
  the race breathes between years instead of moving at constant speed.
- **`extrapolateRight: "clamp"`** (used elsewhere) and clamping `f` prevent values shooting
  past the final row on the last frame.
- **Leader-relative x-scale** keeps the frame full: the top bar always spans the chart,
  and others scale against it, which exaggerates the gaps that make a race exciting.

## Vanilla canvas variant (no React)

When embedding in a plain page or rendering frames with `node-canvas`, the same math applies —
just draw instead of returning JSX. Drive it from an explicit frame counter, not `Date.now()`,
so it stays reproducible.

```js
function drawFrame(ctx, frame, { rows, items, fps = 30, secondsPerRow = 1.5, W, H }) {
  const easeInOut = (t) => (t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2, 2)/2);
  const tRow = frame / (fps * secondsPerRow);
  const i = Math.min(Math.floor(tRow), rows.length - 2);
  const f = easeInOut(Math.min(Math.max(tRow - i, 0), 1));

  const data = items
    .map((name) => ({ name, value: rows[i][name] + (rows[i+1][name] - rows[i][name]) * f }))
    .sort((a, b) => b.value - a.value);

  const max = Math.max(...data.map((d) => d.value));
  const barH = 48, gap = 16, left = 220, chartW = W - 360;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, W, H); // theme as in the component above

  data.forEach((d, rank) => {
    const y = 120 + rank * (barH + gap);
    const w = (d.value / max) * chartW;
    ctx.fillStyle = COLORS[d.name]; ctx.fillRect(left, y, w, barH);
    ctx.fillStyle = "#fff"; ctx.font = "700 24px Inter"; ctx.textBaseline = "middle";
    ctx.textAlign = "right"; ctx.fillText(d.name, left - 16, y + barH/2);
    ctx.textAlign = "left";
    ctx.fillText(Math.round(d.value).toLocaleString(), left + w + 12, y + barH/2);
  });
}
// browser: requestAnimationFrame loop incrementing `frame`
// offline render: loop frame=0..N, drawFrame, then pipe canvas.toBuffer() to ffmpeg
```

## Common pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| Bars flicker / teleport | Position from array index, or a CSS/D3 transition fighting the frame | Derive y from interpolated rank; remove all library timers |
| Numbers jitter in width | Proportional figures | `font-variant-numeric: tabular-nums` |
| Race feels like a slideshow | Playing one raw row per second | Interpolate continuously between rows (`f`) |
| Last frame overshoots | No clamp on the final segment | Clamp `f` to `[0,1]` and `i` to `rows.length-2` |
| Can't track the leader | Too fast | Raise `SECONDS_PER_ROW`; add a slow-down on key crossovers |

<!-- FILE: motion/chart-animation.md -->
---
name: chart-animation
description: This skill should be used when the user asks to "make a bar chart race", "turn a CSV into a video", "make a motion graphic from these numbers/percentages/statistics" (any short video whose subject is a set of figures), "build an animated data visualization", "create an animated statistics video", "animate a chart/graph", "make a number counter/ticker", "animate a ranking over time", or "batch-render one chart template across many datasets". Covers data-driven keyframing, value interpolation, rank transitions, counters, pacing, annotation, and template×data batch output.
version: 0.1.0
---

# Data Video

Turn a dataset into a chart that moves with intent: a bar chart race, a growing line, a count-up stat. The craft is mapping numbers to pixels every frame, easing the *value* (not just the opacity), and pacing the data so a viewer can actually read it.

## When to use

- Bar chart race / ranking-over-time (the headline use case).
- Animated line/area reveal, animated counters and number tickers.
- One chart design rendered across many datasets (template × CSV → N videos).

## The look: the chart is the film

Coding agents tend to make the same film: a dark navy or black ground, a blue, purple or neon accent with a glow, a small diagram in the middle of the frame, a sentence under it, and a step number in a corner. Each of those reads as "generated". Decide the look before you build:

- **Ground and colour come from the subject.** Pick light or dark for *this* subject, then one accent from the subject or its brand. Not the default dark navy/black with a blue, purple or neon accent, and no glow.
- **The subject fills the frame.** The thing the beat is about takes most of the frame; labels sit beside it, small. Size it by arithmetic, not by default sizes: give the subject a box of about 80% of the frame width (and 60–70% of its height) and scale it to that box. For code or a terminal, monospace characters are about 0.6 em wide, so `fontSize = 0.8 × frameWidth / (0.6 × longestLineChars)`, capped at about 72 px at 1080p: a 40-character line at 1920 wide is 64 px, not 28. If a still shows more empty ground than subject, scale it up or move the camera in.
- **No chrome.** No step numbers (`01 / 05`, `Step 2`), corner tags, chapter labels or progress bars; the player already shows progress.
- **Few words.** About six words on screen per beat, set large, next to the action. No sentence captioning every beat.
- **Motion keeps going, and carries across cuts.** What has arrived keeps working while the next thing enters, and an element from one beat becomes the start of the next (it shrinks to a corner, the camera pushes into it, it turns into the next shape) instead of a fade to a new layout.

For data, the usual generated result is a dashboard: a big glowing number at the top, a column of small identical bars under it, half the frame empty, and nothing changes shape after the bars fill. Instead:

- **"World population hit 1, 2 … 8 billion"**: warm paper ground, black type, one red. The chart is a staircase that fills the frame: each step is one more billion, its width the years it took (123, 33, 14, 13, 12, 12, 11). The line climbs step by step, the big year and `8 BILLION` count with it at the top, and the steps visibly get narrower, which *is* the speed-up. Slow down on the first long step, speed up as they shorten.
- **A ranking over time**: the bars are the whole frame; the camera stays on the leader's edge; when the lead changes, slow down and name it as it happens ("2009: Samsung passes Nokia"), then let it go.
- **One headline number**: the number is the hero type, and the thing it counts is drawn next to it (people, cars, dollars stacking), not a ring gauge.

The shape of the data decides the chart: a speed-up is a staircase or a curve bending up, a share is a whole being split, a race is bars changing places. Pick the one that makes the point visible without reading a label.

## The one rule that prevents 90% of bugs

**Drive every value from the current frame — never from wall-clock time or a library's internal animation loop.** A video frame is rendered deterministically; if a bar's height comes from a CSS transition or a D3/GSAP/Chart.js animation, it flickers or desyncs because the renderer and the animation clock disagree. Compute the displayed value as a pure function of frame.

```js
import { useCurrentFrame, interpolate } from "remotion";
const frame = useCurrentFrame();
const value = interpolate(frame, [0, 60], [0, 1287], { extrapolateRight: "clamp" });
```

In Remotion, disable all third-party chart animations (`animation: false` in Chart.js, no D3 `.transition()`) and let `useCurrentFrame()` be the only clock. D3 is still great for *scales and shapes* (`scaleLinear`, `scaleBand`, `line()`) — just not its timers.

## Map data → pixels

A chart is two functions: a value scale and a frame interpolator. Keep them separate.

| Layer | Tool | Job |
|---|---|---|
| Value scale | `scaleLinear` / `scaleBand` | data units → px (height, x-position) |
| Frame interpolation | `interpolate` / `spring` | frame → eased progress 0→1 |
| Display value | `round` + `Intl.NumberFormat` | progress → the number a human reads |

```js
import { scaleLinear } from "d3-scale";
const yScale = scaleLinear().domain([0, maxValue]).range([0, chartHeight]);
const barHeight = yScale(interpolate(frame, [0, 45], [0, datum.value], { extrapolateRight: "clamp" }));
```

## Easing value changes

Ease the value the same way you'd ease motion. For a count-up or a bar growing in, `easeOutCubic` reads as "settling on a number." For rank changes, prefer `spring` so a bar that overtakes another has a little weight.

```js
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const t = easeOutCubic(interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
const shown = from + (to - from) * t;
```

Never linearly interpolate a value the viewer is reading unless it's a steady time axis (a clock, a year counter) — linear motion on a headline number feels robotic.

## Counters / number tickers

Interpolate the underlying number, then format on render. Two musts: **round before formatting** (no `1287.4013`), and **fix the digit box** so the layout doesn't jump as digits change.

```js
const n = Math.round(interpolate(frame, [0, 50], [0, 1287], { extrapolateRight: "clamp" }));
const label = new Intl.NumberFormat("en-US").format(n); // "1,287"
// CSS: font-variant-numeric: tabular-nums; line-height: 1;  → no width jitter, no clipping
```

For currency/percent use `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`. Tabular figures keep each digit the same width so the number doesn't wiggle.

## Bar chart race — rank transitions

The signature move. Real datasets are sparse (yearly/monthly rows); a smooth race needs **interpolated keyframes between data rows** plus bars that slide to new ranks. The y-position comes from a rank that is itself interpolated, so an overtake animates as a glide, not a jump.

```js
// frame → continuous time between sparse rows, then rank each item by its interpolated value
const t = frame / fps;                  // seconds
const i = Math.min(Math.floor(t), rows.length - 2);
const f = easeInOut(t - i);             // 0→1 within the current row pair
const vals = items.map((it) => ({
  it,
  v: rows[i][it] + (rows[i + 1][it] - rows[i][it]) * f, // interpolated value
}));
vals.sort((a, b) => b.v - a.v);         // rank this frame
vals.forEach((d, rank) => { d.y = rank * (barH + gap); }); // y from interpolated rank
```

Render with stable keys per item (so React tracks each bar across reorders), animate `y` and `width` off the per-frame value, and show a moving year/date label. See `references/bar-chart-race.md` for a complete, runnable Remotion component.

## Pacing data over time

Animation that's too fast is unreadable. Budget time per data event, not per second of polish.

| Beat | Budget | Why |
|---|---|---|
| Intro / first frame | hold 1–1.5s | let the viewer read axes + units before motion |
| Per data row (race) | 0.3–0.6s | fast enough to feel alive, slow enough to track the leader |
| A highlighted moment | +0.5–1s slow-down | dwell on the crossover / record / inflection |
| Final state | hold 2–3s | the takeaway needs to land and be screenshot-able |

Reveal progressively — one series, then the next — instead of all data at once; viewers can only track one moving thing at a time.

## Labeling & annotation

Numbers without context are noise. Always render: an always-visible **value label** on each bar/point (it animates with the value), a **time indicator** (year/date), and **axis units once**. Add a callout only at the moment it matters (a crossover, a peak) — annotate the inflection, then let it fade.

## Template × data — batch output

The payoff of code-driven charts: one design, many datasets. Make the dataset an input prop, never a hardcoded constant, then render once per file.

```jsx
// Remotion: data is a prop; same composition, different CSV → different video
export const Race = ({ data }) => { /* …reads `data`, hardcodes nothing… */ };
```
```bash
# render the same template for every dataset in /data
for f in data/*.json; do
  name=$(basename "$f" .json)
  npx remotion render Race "out/$name.mp4" --props="$f"
done
```

Keep colors/fonts/layout in a single theme object so 50 videos stay brand-consistent and only the numbers change. See `references/data-pipeline.md` for CSV→props parsing, validation, and the full batch script.

## Output checklist

- Every animated value is a pure function of `useCurrentFrame()`; no library timers.
- Numbers are rounded and formatted (`Intl.NumberFormat`), digits use `tabular-nums`.
- Race bars carry stable keys; rank changes glide via interpolated rank.
- Axes/units labeled once; value labels animate with their value.
- Intro hold, readable per-row pace, final hold ≥2s.
- Dataset is an input prop — one template renders every CSV in the folder.

## Deliver & verify (rendered stills → MP4)

**Look at the film, not only at three frames.** Render a still inside every beat (at least 8 across the film), tile them with `scripts/contact-sheet.sh`, and look at the sheet as a whole. Rebuild any beat where a frame would work as a static slide, most of the still is empty ground, the ground is navy/black with a neon accent that nothing in the subject asked for, or consecutive stills differ only in which text is shown.

> **Packaged helper** (`scripts/`): tile your stills with `scripts/contact-sheet.sh sheet.png f-hook.png f-mid.png f-end.png`, then assert the encode with `scripts/probe-mp4.sh out.mp4 [WxH] [fps]`. See `scripts/README.md`.

Remotion is frame-deterministic — every bar height, counter value, and rank is a pure function of `useCurrentFrame()`, so you can render any exact frame headlessly with no seek harness. The deliverable is an MP4 carrying **exact numbers**, so still-inspection is non-negotiable here: a one-pixel layout bug is forgivable, a wrong digit is not.

**Output contract:**
- A Remotion project with the chart registered (`<Composition>` + zod `schema` + `defaultProps`), all motion frame-driven (no timers / `Date.now()` / `Math.random()`, no Chart.js/D3 `.transition()` clocks).
- Deliverable = the rendered `out/*.mp4` (plus the project, so the user can re-render with new datasets).
- Data-dependent duration (N rows × frames/row)? compute it in `calculateMetadata`, not by hand.

**Verify loop — render stills → inspect → encode.** Render single frames first (cheap, no video encode), then encode only once the numbers and layout are right.

```bash
# 1. Frame-exact stills at start / mid / end (PNG, headless, fast) — with the SHIPPED props
npx remotion still Race out/f-start.png --frame=0   --props='{"data":[...]}'
npx remotion still Race out/f-mid.png   --frame=90  --props='{"data":[...]}'
npx remotion still Race out/f-end.png   --frame=149 --props='{"data":[...]}'  # last = durationInFrames - 1

# 2. Inspect each PNG — FIDELITY (axis labels, value labels, year/date, ranks, units all EXACT —
#    round + tabular-nums working, no 1287.4013) AND artifacts (bar overflow, off-canvas label,
#    clipped safe-area, missing font, wrong data binding / wrong column mapped).

# 3. Only after the stills check out, encode:
npx remotion render Race out/race.mp4 --props='{"data":[...]}'
```

- Use `npx remotion compositions` to read each chart's `durationInFrames`/`fps` and pick the end frame.
- **Data-driven / batch (the headline case)**: verify ONE representative dataset via stills *before* batch-rendering all N files — a height-scale or column-mapping bug caught once beats finding it in 50 MP4s.
- **README demo GIF for free**: `npx remotion render Race out/demo.gif --codec=gif`.

**Before you finish:**
1. `npx remotion still` renders cleanly at frame 0, mid, and last — no errors, no missing fonts/assets.
2. Every number is **exact** (rounded, `Intl.NumberFormat`, `tabular-nums`) and inside the safe area at each frame.
3. Frame-driven only — no `Date.now()` / `Math.random()` / library timers (determinism holds in CI).
4. The **shipped** dataset props render correctly (not just `defaultProps`) — right column mapped, right scale.
5. Full MP4 encoded and plays; (optional) GIF rendered for the README.

## Reference files

- `references/bar-chart-race.md` — a complete runnable Remotion bar-chart-race component: sparse-row keyframe interpolation, per-frame ranking, gliding y-positions, animated value labels, and a D3-scale axis. Plus a vanilla canvas variant.
- `references/data-pipeline.md` — CSV/JSON → typed props parsing and validation, the theme object pattern, animated counters/line-reveal recipes, and the template×data batch render script for N videos.

<!-- FILE: motion/direction-playbook.md -->
# Motion Direction Playbook

Depth behind the SKILL.md frameworks: a brief template, filled motion-language specs for five tone cells, brand→motion translation, a direction-notes template with worked entries, an easing cheat sheet, and a pre-render checklist.

## Creative brief template

Fill before any other decision. One line per row — if a row can't be answered, the piece isn't ready to direct.

```
PIECE:        <name / working title>
AUDIENCE:     <who, and what they already know>
ONE MESSAGE:  <the single thing they remember after watching>
PLATFORM:     <YouTube / Reels / in-app / landing hero — sets aspect, sound, duration>
DURATION:     <seconds; shorter = fewer ideas, not faster ideas>
MOOD:         <exactly 3 adjectives, e.g. "confident, precise, warm">
BRAND CUES:   <colors, type, logo motion rules, any existing motion system>
CONSTRAINTS:  <must-include / must-avoid; legal supers; localization>
REFERENCE:    <1–3 links + one line on WHAT to borrow from each>
```

The 3 adjectives are load-bearing: they resolve every later judgment call. "Confident, precise, warm" rules out bouncy overshoot (not precise) and cold linear snaps (not warm) on its own.

## Filled motion-language specs (five tone cells)

Each is internally consistent — copy the closest one and adjust. Easings are CSS `cubic-bezier`; the same curves map to GSAP eases and Lottie keyframe handles.

### Calm + Soft — luxury / wellness / editorial
| Property | Choice |
|---|---|
| Easing | `cubic-bezier(0.4, 0, 0.2, 1)` in/out, long tails |
| Base unit | 0.6s (micro 0.3s, hero 1.2s) |
| Transition | Slow crossfade + gentle scale; no hard cuts |
| Stagger | 120ms, generous |
| Intensity | Travel ≤ 16px, scale 0.98→1.0, zero overshoot |
| Hold | ≥ 0.6s stillness; let frames breathe |

### Calm + Sharp — premium tech / fintech
| Property | Choice |
|---|---|
| Easing | `cubic-bezier(0.22, 1, 0.36, 1)` decel; exits `cubic-bezier(0.4, 0, 1, 1)` |
| Base unit | 0.4s |
| Transition | Match-cut + crossfade only |
| Stagger | 60ms cascade |
| Intensity | Travel ≤ 24px, scale 0.96→1.0, overshoot ≤ 2% |
| Hold | ≥ 0.3s |

### Kinetic + Sharp — sports / hype / gaming / launch
| Property | Choice |
|---|---|
| Easing | `cubic-bezier(0.16, 1, 0.3, 1)` hard-out; snaps near-instant |
| Base unit | 0.25s (micro 0.12s) |
| Transition | Hard cuts on beats; speed-ramp into drops |
| Stagger | 40ms, tight machine-gun |
| Intensity | Big travel, scale 1.18→1.0 overshoot on impact |
| Hold | ≥ 0.2s, brief — energy over rest |

### Kinetic + Soft — playful / lifestyle / kids
| Property | Choice |
|---|---|
| Easing | Spring / `cubic-bezier(0.34, 1.56, 0.64, 1)` overshoot |
| Base unit | 0.4s, loose |
| Transition | Bouncy pushes, squash-and-stretch wipes |
| Stagger | 80ms, irregular feels human |
| Intensity | Generous bounce, secondary follow-through |
| Hold | ≥ 0.3s |

### Neutral data-story — explainer / dashboard / report
| Property | Choice |
|---|---|
| Easing | `cubic-bezier(0.25, 0.1, 0.25, 1)` calm in/out |
| Base unit | 0.5s; count-ups 0.8–1.2s |
| Transition | Cross-dissolve between data states; never wipe a chart |
| Stagger | 80ms per series/bar |
| Intensity | Number eases to value; axes static; no overshoot on quantities |
| Hold | ≥ 0.5s on each datapoint so it can be read |

## Brand → motion translation

Brands describe themselves in adjectives; direction converts those to motion parameters.

| Brand word | Easing | Timing | Intensity | What to avoid |
|---|---|---|---|---|
| Premium / luxury | Long, soft decel | Slow, generous holds | Minimal travel, no overshoot | Bounce, fast cuts, spins |
| Trustworthy / precise | Clean decel, symmetric | On-grid, multiples of base | Small, controlled | Wobble, irregular stagger |
| Energetic / bold | Hard-out, snappy | Fast, syncopated | Big scale, overshoot on beats | Slow fades, dead air |
| Friendly / human | Slight overshoot/spring | Loose, slightly irregular | Soft bounce, follow-through | Robotic linear, perfect symmetry |
| Innovative / techy | Decel with subtle anticipation | Tight, layered staggers | Crisp, geometric | Skeuomorphic squash, grunge |

Map only the 2–3 strongest brand words. Trying to honor every adjective produces mush.

## Direction-notes template (per shot)

Direct *intent*, not keyframes — let the technique skill choose exact values within the spec.

```
SHOT <n>  [t = 0.0–0.0s]
PURPOSE:   <why this shot exists — what the viewer should feel/learn>
HERO:      <the one element; how it enters and lands>
SUPPORT:   <secondary elements; how they yield to the hero>
TEXTURE:   <ambient/background behaviour, if any>
TRANSITION IN/OUT: <from the locked transition family only>
BEAT:      <audio mark the key move lands on, if scored>
NOTE:      <any deliberate break from the spec + the reason>
```

### Worked example (Calm + Sharp, premium tech)

```
SHOT 3  [t = 6.0–9.5s]
PURPOSE:   Reveal the dashboard as effortless and accurate.
HERO:      Dashboard card scales 0.96→1.0 over 0.8s on the decel ease, soft landing.
SUPPORT:   Three metric chips cascade in, 60ms stagger, 0.4s each, eased out so the
           eye finishes on the card, not the chips.
TEXTURE:   Grid lines drift 2px over 8s, 8% opacity — subliminal only.
TRANSITION IN/OUT: Match-cut from the prior logo mark / crossfade to shot 4.
BEAT:      Card lands on the downbeat at 6.4s.
NOTE:      No overshoot anywhere — this is financial data; overshoot reads as imprecise.
```

### Worked example (Neutral data-story, count-up)

```
SHOT 5  [t = 12.0–15.0s]
PURPOSE:   Land the headline number ($1.4M) so it's read and believed.
HERO:      Number eases from 0 to 1,400,000 over 1.1s; decelerates so the final
           digits settle slowly and feel exact.
SUPPORT:   Caption fades in after the count completes (not during) — don't make
           the viewer read while a number is still moving.
TEXTURE:   None. The frame holds still for 0.7s after — stillness sells accuracy.
TRANSITION IN/OUT: Cross-dissolve from the bar chart; cross-dissolve out.
NOTE:      Hold the final value on screen ≥ 0.5s before any exit.
```

## Easing vocabulary cheat sheet

| Curve | `cubic-bezier` | Feel | Use for |
|---|---|---|---|
| Decelerate (ease-out) | `0, 0, 0.2, 1` | Arrives, settles softly | Entrances, landings — the workhorse |
| Accelerate (ease-in) | `0.4, 0, 1, 1` | Leaves with intent | Exits, things flying off |
| Standard (in-out) | `0.4, 0, 0.2, 1` | Smooth both ends | On-screen repositioning |
| Emphasized decel | `0.22, 1, 0.36, 1` | Confident, premium landing | Hero reveals (calm-sharp) |
| Hard out | `0.16, 1, 0.3, 1` | Snappy, energetic | Kinetic pieces, hype |
| Overshoot | `0.34, 1.56, 0.64, 1` | Springy, playful, alive | Friendly/kinetic-soft only |

Rules of thumb: entrances ease *out* (decelerate in), exits ease *in* (accelerate away). Avoid `linear` except for continuous loops (rotation, marquees, ambient drift). Never ship default `ease` — it's the un-decided curve and reads as unconsidered.

## Pacing map

Sketch energy across the timeline before timing any single move. A typical 30s arc:

```
energy
  ^            ____ peak (the one "wow")
  |          /     \
  |    build/       \ settle
  |   /              \____ end card hold
  |__/                       
  +----------------------------------> time
   open   build      peak    resolve
```

Vary deliberately: a hold after a fast sequence makes the next move hit harder. Density of cuts is a dial — turn it up for tension, down for gravity. Match key landings to audio beats where scored.

## Pre-render direction checklist

- [ ] Brief complete; one message and exactly 3 mood adjectives written down.
- [ ] Tone placed in a single cell of the energy matrix — not straddling two.
- [ ] Motion-language spec filled, every row a single choice.
- [ ] ≤ 2 primary easing curves used across the whole piece.
- [ ] All durations are multiples of the base unit.
- [ ] Only the chosen transition family appears between shots.
- [ ] Stagger rhythm identical across all grouped reveals.
- [ ] Every frame has exactly one hero; support never competes.
- [ ] Restraint pass done — listed what stays static and why.
- [ ] Hold discipline respected; no two moves stacked without rest.
- [ ] Exactly one "wow" moment.
- [ ] Numbers/quantities ease to value, hold ≥ 0.5s, and don't overshoot.
- [ ] Pacing map drawn; key moments land on beats (if scored).
- [ ] Brand cues honored; nothing animated that the brand wouldn't.

<!-- FILE: motion/easing-curves.md -->
# Easing curves, springs, and durations

A reference library of exact values. Copy directly.

## Named cubic-bezier library

These are battle-tested curves. The four numbers are `(x1, y1, x2, y2)` control points.

### Ease-out family (use for ENTER / appear / settle)

| Name | cubic-bezier | Feel |
|---|---|---|
| easeOutQuad | `0.5, 1, 0.89, 1` | gentle, subtle |
| easeOutCubic | `0.33, 1, 0.68, 1` | balanced, safe default |
| easeOutQuart | `0.25, 1, 0.5, 1` | snappy |
| easeOutQuint | `0.22, 1, 0.36, 1` | very snappy, decisive |
| easeOutExpo | `0.16, 1, 0.3, 1` | dramatic, "premium" arrival |
| easeOutCirc | `0, 0.55, 0.45, 1` | strong late deceleration |

### Ease-in family (use for EXIT / disappear / accelerate away)

| Name | cubic-bezier | Feel |
|---|---|---|
| easeInQuad | `0.11, 0, 0.5, 0` | gentle pull-away |
| easeInCubic | `0.32, 0, 0.67, 0` | balanced exit |
| easeInQuart | `0.5, 0, 0.75, 0` | sharp exit |
| easeInExpo | `0.7, 0, 0.84, 0` | dramatic, fast vanish |

### Ease-in-out family (use for MOVE / reposition while on screen)

| Name | cubic-bezier | Feel |
|---|---|---|
| easeInOutQuad | `0.45, 0, 0.55, 1` | smooth, neutral |
| easeInOutCubic | `0.65, 0, 0.35, 1` | balanced default |
| easeInOutQuart | `0.76, 0, 0.24, 1` | punchy in and out |
| easeInOutExpo | `0.87, 0, 0.13, 1` | very dramatic, long hold mid |

### Overshoot / back family (use for PLAYFUL / branded / "weighty")

| Name | cubic-bezier | Notes |
|---|---|---|
| easeOutBack | `0.34, 1.56, 0.64, 1` | overshoots past target then settles |
| easeInBack | `0.36, 0, 0.66, -0.56` | dips below before launching (anticipation) |
| easeInOutBack | `0.68, -0.6, 0.32, 1.6` | anticipate + overshoot |

The `y` value above 1 (e.g. `1.56`) or below 0 (e.g. `-0.56`) is what creates overshoot/anticipation. Bigger excursion = more bounce.

## Material Design standard curves (good for product UI)

| Token | cubic-bezier | Use |
|---|---|---|
| Standard | `0.2, 0, 0, 1` | most transitions |
| Decelerate (enter) | `0, 0, 0, 1` | elements entering screen |
| Accelerate (exit) | `0.3, 0, 1, 1` | elements leaving screen |
| Emphasized | `0.2, 0, 0, 1` (300-500ms) | hero moments |

## iOS / Apple feel

Apple favors springs, but the closest bezier is `0.25, 0.1, 0.25, 1` (the legacy `ease`) sharpened toward `0.33, 1, 0.68, 1`. For modal presentation Apple uses a spring close to `stiffness 280, damping 28`.

## Spring configurations

Springs are defined by stiffness (tension), damping (friction), and mass. Higher stiffness = faster; higher damping = less bounce; higher mass = more sluggish/heavy.

### Framer Motion (`type: "spring"`)

```js
// Snappy default — interactive UI
{ type: "spring", stiffness: 300, damping: 30, mass: 1 }

// Bouncy — playful, branded
{ type: "spring", stiffness: 400, damping: 17, mass: 1 }

// Gentle — large/heavy elements, modals
{ type: "spring", stiffness: 120, damping: 20, mass: 1 }

// Stiff/no bounce — precise, critically damped
{ type: "spring", stiffness: 500, damping: 50, mass: 1 }

// Alternative API: duration-based spring (Framer Motion v10+)
{ type: "spring", duration: 0.5, bounce: 0.25 } // bounce 0 = no overshoot, 0.5 = lively
```

### react-spring presets

```js
import { config } from '@react-spring/web'
config.default   // { tension: 170, friction: 26 }
config.gentle    // { tension: 120, friction: 14 }
config.wobbly    // { tension: 180, friction: 12 }  — visible bounce
config.stiff     // { tension: 210, friction: 20 }
config.slow      // { tension: 280, friction: 60 }  — heavy, no bounce
config.molasses  // { tension: 280, friction: 120 }
```

### SwiftUI / iOS

```swift
.spring(response: 0.4, dampingFraction: 0.8)   // response = approx duration, dampingFraction 1.0 = no bounce
.interactiveSpring()                            // for gesture-driven
```

## Duration guidance per element type

| Element / event | Duration | Easing |
|---|---|---|
| Hover state, tap highlight | 100-150ms | easeOutQuad |
| Toggle, checkbox, switch | 150-200ms | easeOutCubic |
| Tooltip, dropdown open | 150-250ms | easeOutCubic |
| Button press feedback | 80-120ms down / 200ms up | easeOut + back on release |
| Modal / dialog enter | 300-400ms | easeOutExpo or spring(gentle) |
| Modal / dialog exit | 200-250ms | easeInQuart |
| Page / route region transition | 300-500ms | easeInOutCubic |
| Card / list item reveal | 400-500ms each | easeOutExpo |
| Hero headline / full-screen | 500-800ms | easeOutExpo |
| Cinematic camera push/pan | 800-2000ms | easeInOutQuad |
| Loading spinner | continuous | linear |
| Number count-up | 600-1200ms | easeOutExpo |

## Distance-to-duration scaling

To keep perceived velocity natural, scale duration with travel distance:

```
duration_ms ≈ base_ms * (distance_px / base_distance_px) ^ 0.5
```

The `^0.5` (square root) prevents long moves from feeling tediously slow while still granting them more time than short moves. Example: base 300ms at 200px -> a 800px move ≈ 300 * sqrt(4) = 600ms.

## Stagger math

```
total = (count - 1) * offset + per_item_duration
```

Keep `total` under ~800ms for group reveals. If it exceeds that, reduce `offset` or use distance-based staggering (each item's delay proportional to its distance from a focal origin), which keeps a constant feel regardless of count.

<!-- FILE: motion/lower-thirds.md -->
---
name: lower-thirds
description: Make animated lower thirds and other broadcast overlays (name straps, corner bugs, subscribe reminders, scripture or song titles) as transparent video files, drawn frame by frame in JavaScript on a canvas and rendered to WebM with alpha for OBS and browsers, or ProRes 4444 for Premiere Pro, DaVinci Resolve and Final Cut. Use when someone wants a lower third, a name title, a chyron, a stream overlay, a corner bug, or any graphic with a transparent background to lay over their own footage or livestream.
---

# Lower thirds

A lower third is the name-and-role graphic in the bottom part of the frame that says who is speaking, laid over footage the graphic never sees. The deliverable is a file with an alpha channel: everything you do not draw stays see-through.

You copy `templates/lower-third.html` into the working folder, write the design into it, check it with `scripts/render.mjs`, and render the files. Run the script from the working folder (`node <this skill>/scripts/render.mjs …`); outputs land there. Make it in one go: don't ask questions the brief already answers or a sensible default covers, and list the defaults you chose when you deliver.

## 1. Read the brief

- **The words, exactly as they should read**: names, roles, show name, handle, scripture reference, song title. Keep the user's spelling and punctuation (setting a line in capitals is styling; the words stay theirs); never invent a title or a surname. If they give no second line, use their own words for one (what the stream is about) or leave it out.
- **How many cards**: each person or item is one entry in `CARDS`, rendered to its own file with the same design. Add fields when a card needs more than `title` and `sub`.
- **Where it goes**: OBS or a stream → WebM only; a web page → WebM plus the Safari HEVC copy (`references/delivery.md`); Premiere Pro, DaVinci Resolve, Final Cut → ProRes 4444 `.mov`; both named → both; a phone editor or tool without alpha → an MP4 on a green ground for chroma key. Not said: WebM and `.mov`.
- **The look**: the show, the brand colours, the mood (news, podcast, gaming, documentary, church, corporate). The design comes from this, not from the template.
- **Defaults when not given**: 1920×1080 at 30 fps; about 8 seconds (under a second in, a still hold of 5–6 seconds, half a second out); lower left; silent.

## 2. Design it for this show

The template's `drawGraphic` is a working example of the structure, not the look: rewrite it for the brief. What holds for every design:

- **Legible over any footage.** The graphic cannot know what is behind it, so text sits on its own backing (a panel, a bar, a band, a heavy shadow). Thin light text straight on the picture disappears on a bright shot.
- **Inside title-safe.** Keep every pixel at least 5% in from each edge (`SAFE` in the template is 6%). The lower third lives in the bottom third; a corner bug in a corner; the middle of the frame stays empty for the speaker.
- **Small.** A name strap covers a few percent of the frame; the name is roughly 50–80 px tall at 1080p, the role about half that.
- **Still while it's being read.** The motion is in the build-in and build-out; the hold does not move, or moves so little it doesn't pull the eye (one slow sheen at most).
- **Starts and ends empty.** The first and last frames have nothing in them, so the clip never pops on or cuts off in the edit. Keep `LEAD` and `TAIL`.
- **The words are never cut.** Use `fit()` so a long name shrinks to its box instead of overflowing it, and size every wipe or clip to the widest thing it reveals. Check the longest entry in `CARDS`.
- **Fonts**: one Google Fonts `<link>` per family with the weights and italics you use, and every face you draw with listed in `FONTS` (`'700 Inter'`, `'italic 400 Libre Baskerville'`), so nothing renders in a fallback font. Many serifs (Cormorant, EB Garamond, Playfair Display) draw old-style numerals that drop below the line, and canvas can't switch them to lining ones: if the card has digits ("Psalm 1:3", "Episode 12"), pick a face with lining numerals (Lora, for one) and check the stills.

Several things on screen (a host strap, a guest strap, a corner bug for the whole segment) can be one page with their own timings, or one page per graphic when the editor needs to place them separately; say which you did.

## 3. Check it

```bash
node render.mjs page.html --check                                    # fonts, transparency, empty first/last frame, title-safe, timing
node render.mjs page.html shot --stills 3s                           # the hold, full frame, over a checkerboard, dark and light footage
node render.mjs page.html in.jpg --sheet 0.1 --in                    # the build-in, frame by frame, cropped to the graphic
node render.mjs page.html out.jpg --sheet 0.1 --out                  # the build-out (both read window.PHASES)
```

`--check` must pass, but it can't see text cut off by a wipe or text that's hard to read: your eyes do that. In the stills, every word reads over both the dark and the light ground and the spacing is even. In the sheets, nothing jumps, no text shows before or outside the part of its panel that is revealed, none gets cut mid-hold, and the build-out is as clean as the build-in. Check every entry in `CARDS` (`--card N` counts from 0: `--card 1` is the second). Fix and look again until it holds up.

## 4. Render and deliver

```bash
node render.mjs page.html maya-chen.webm                    # VP9 with alpha
node render.mjs page.html maya-chen.mov                     # ProRes 4444 with alpha (large)
node render.mjs page.html daniel-ortiz.webm --card 1        # the next card
node render.mjs page.html maya-chen-4k.webm --scale 2       # 3840x2160
node render.mjs page.html maya-chen-green.mp4 --ground '#00ff00'
```

The script refuses an MP4 without `--ground` (H.264 has no alpha) and confirms that WebM and `.mov` files really carry an alpha channel, by decoding a frame from the hold. Hand over the files, the page (they can change a name and re-render), and how to use them in their tool from `references/delivery.md`, in two or three lines (a web page also needs the Safari file described there). Say what you chose that they didn't ask for.

Needs: Node 18+, `npm i playwright-core` in the working folder or any folder above it, ffmpeg, and Chrome (or `npx playwright install chromium`).

<!-- FILE: motion/repo-launch-video.md -->
---
name: repo-launch-video
description: Make a short launch or release video for a software project from its own repository. Reads the README, package manifest, changelog and examples, collects only facts the repo states, then shows the real thing (its actual code, commands, output and API names) moving on one continuous stage instead of a deck of title slides, and renders a 15–30s MP4 plus a README GIF. Use when someone asks for a launch video, demo video, release video, promo or "what this project does" video for a repo, library, CLI, API or developer tool, or for a video of a new version or changelog.
version: 0.1.0
---

# Repo Launch Video

A 15–30 second film that makes a developer understand what a project does and want to try it, made from the repository itself. The two ways these go wrong are **invented facts** (a star count, a benchmark, a feature the repo never claims) and **a slide deck** (a centred title, then a bullet list, then another title). This skill prevents both.

## 1. Collect the facts (before any design)

Read, in this order, and stop when you have enough:

1. `README*`: the tagline, the first code example, the feature list, the install line.
2. The manifest (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, …): exact name, install command, binary name.
3. `CHANGELOG*` or the latest release notes, if the video is about a release.
4. `examples/`, `docs/`, screenshots or logos already in the repo (`assets/`, `media/`, `.github/`).

Write `video/facts.md`: every string that may appear on screen, each with the file and line it came from. Nothing goes on screen that is not in this file.

- **Never invent numbers.** Stars, downloads, speed-ups, user counts and percentages appear only if the repo states them, quoted as stated. If the user gives you a number, record it as `source: user`.
- **Code is copied, not written.** On-screen code is the README's own example, trimmed but not reworded. API names, flags and output are exactly the repo's.
- **Running the tool is allowed only if it is cheap and safe** (`--help`, a quickstart that needs no keys or network). Real output beats a mock; a mock must be labelled as such in `facts.md`.

## 2. Pick the spine

One sentence a viewer could repeat: usually the README tagline. The first two seconds must say it (name + what it does), because most viewers leave by second three.

Then pick **one** of these structures:

| Structure | Use when | Beats |
|---|---|---|
| Before → after | The project replaces something tedious (a library over a raw API, a CLI over a manual task) | the painful version, then it collapses into the project's version, then 2–3 features, then install |
| Watch it work | The output is visual or the command is the product (CLI, generator, dev server) | type the command, show the real output arriving, one variation, then install |
| What's new | A release or changelog | version number, then 2–4 changes each shown working, then upgrade command |

Three features at most. A fourth one is a list, and lists read as slides.

## 3. Direct it as one stage, not slides

The rules that make it look designed rather than like a deck:

- **One continuous stage.** Elements persist between beats and change: the code block from the hook becomes the "after" code; the install command grows out of the logo. Use shared-element moves (position, size, crop) instead of cuts to a new centred title.
- **Show the thing doing its job.** Type code with a caret, stream terminal output line by line, highlight the token being discussed, draw the arrow from a call to its result. A checklist of features is the failure case; each feature is a small action on the stage.
- **Text budget.** Besides code and output, at most about 6 words on screen per beat, set large. No paragraph, no subtitle under every title.
- **The action fills the frame.** A code or terminal frame takes about 80% of the frame width. Size the type by arithmetic, not by a default: monospace characters are about 0.6 em wide, so `fontSize = 0.8 × frameWidth / (0.6 × longestLineChars)`, capped at about 72 px at 1080p. A 40-character line at 1920 wide is 64 px; a 70-character line is 36 px, so shorten long lines without rewording them: split a line, or drop a trailing option the beat is not about. Recompute per beat: the frame resizes with its code. A beat's label sits next to the action and arrives with it; never open a beat with a centred heading over an empty ground.
- **One block per spot.** When one code block or panel replaces another in the same place, either morph it (same frame, the text changes) or let the old one finish leaving before the new one arrives. Two blocks are never drawn on top of each other mid-transition.
- **Something is always moving**, except two holds: the hook line (≥1.2 s) and the end card (≥1.5 s). No other still frame longer than about 0.6 s.
- **One look.** Take colours and type from the project (logo, docs site, README badges) if it has them. Otherwise choose light or dark for the project (a light ground is often better: code and output read as on a page), one accent, one sans, one mono; not the default dark navy with a neon or orange glow. Code in a real editor or terminal frame, sized as above.
- **No chrome.** No step numbers, ✓ feature headings, corner logos or progress bars; the action says which feature it is.
- **The end card** has the name, the install command exactly as the manifest gives it, and the repo URL. Nothing else.

Timing for 20 s at 30 fps: hook 0–2.5 s · before/after or first run 2.5–8 s · features 8–16 s (about 2.5 s each) · end card 16–20 s. Scale proportionally for 15 s or 30 s.

## 4. Build and render

Build it with whatever motion engine is set up. If none is, use Remotion (frame-driven, deterministic): one composition, 1920×1080 at 30 fps unless asked otherwise, all motion from `useCurrentFrame()`, no timers or randomness. If the `remotion-video` or `javascript-animation` skill is installed, follow it for the engine details.

Deliver:

- `out/launch.mp4`: the film.
- `out/launch.gif`: for the README, about 960 px wide, 12–15 fps, under 5 MB (`ffmpeg -i out/launch.mp4 -vf "fps=12,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse" out/launch.gif`).
- `video/facts.md` and the source project, so the user can change a line and re-render.

## 5. Check before you hand it over

> **Packaged helper** (`scripts/`): tile stills with `scripts/contact-sheet.sh sheet.png f-*.png`, then assert the encode with `scripts/probe-mp4.sh out/launch.mp4 1920x1080 30`. See `scripts/README.md`.

1. Render a still inside every beat and tile them into one contact sheet. Look at it.
2. **Fact pass:** every string on the contact sheet is in `facts.md` with a source. Remove anything that is not.
3. **Slide pass:** if any still is a centred heading over an empty ground, a bullet list, or a small code box with most of the frame empty, redesign that beat as an action that fills the stage. If most stills are just code being typed in the same box, two of the features need a different action (a request failing and retrying, output arriving, a value changing).
4. **Readability pass:** code and the install command are legible at 50% size; nothing is clipped at the frame edge.
5. Encode, probe the MP4, and make the GIF. Report the file paths, the duration, and any fact you left out because the repo did not state it.

<!-- FILE: motion/sequenced-infographic.md -->
# Sequenced Infographic — runnable reference

A complete, runnable Remotion scene: a 3-step "How it works" infographic where each step reveals as an **icon pop → eased count-up stat → label**, joined by **draw-on connectors**, ending on a held static frame. Below the Remotion version is a master timing map, a template×data pattern, and a dependency-free inline-SVG variant.

## Mental model

Three clocks, one source:

1. **Frame** — `useCurrentFrame()` is the only clock. Every value is a pure function of it.
2. **Item-local frame** — `frame - itemStartFrame` gives each item its own 0-based timeline, so the same `Step` component animates correctly wherever it sits in the sequence.
3. **Element offset** — within an item, the icon leads (offset 0), the counter follows (offset ~6f), the label trails (offset ~12f). Hierarchy becomes timing.

Design the static layout first (positions below are final), then these clocks only decide *when* each placed element fades in.

## Remotion: `SequencedInfographic.tsx`

```tsx
import {
  AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate, Easing, Sequence,
} from "remotion";
import { useRef } from "react";

// ---- Data is a PROP, never hardcoded (enables template × data, see below) ----
export type Step = { icon: "search" | "wrench" | "rocket"; value: number; suffix?: string; label: string };
export type Props = { title: string; steps: Step[]; theme?: Partial<Theme> };

type Theme = { bg: string; ink: string; sub: string; accent: string; line: string; font: string };
const DEFAULT_THEME: Theme = {
  bg: "#0E1116", ink: "#F5F7FA", sub: "#9AA4B2", accent: "#5B8DEF", line: "#3A4250",
  font: "Inter, system-ui, sans-serif",
};

// Timing constants (frames @ 30fps) — the choreography lives here
const TITLE_HOLD = 30;     // 1.0s before steps begin
const STEP_STRIDE = 48;    // 1.6s per step (pop → count → label, then connector overlaps)
const ICON_OFFSET = 0;
const COUNT_OFFSET = 6;
const LABEL_OFFSET = 14;
const CONNECTOR_OFFSET = 30; // draws after the source step, leading into the next

// ---------- Count-up number that settles (ease-out cubic) ----------
function Counter({ from = 0, to, suffix = "", startFrame }: { from?: number; to: number; suffix?: string; startFrame: number }) {
  const frame = useCurrentFrame();
  const raw = interpolate(frame - startFrame, [0, 30], [from, to], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic),
  });
  const n = Math.round(raw);
  const text = `${new Intl.NumberFormat("en-US").format(n)}${suffix}`;
  return <span style={{ fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{text}</span>;
}

// ---------- Minimal inline icon set (replace with your own SVG paths) ----------
function Icon({ name, color }: { name: Step["icon"]; color: string }) {
  const paths: Record<Step["icon"], string> = {
    search: "M11 19a8 8 0 1 1 5.3-2L21 21",
    wrench: "M14 7a4 4 0 0 1-5 5L4 17l3 3 5-5a4 4 0 0 1 5-5l-3-3z",
    rocket: "M5 15l4 4M9 11a8 8 0 0 1 9-6 8 8 0 0 1-6 9l-3 3-3-3 3-3z",
  };
  return (
    <svg width={56} height={56} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

// ---------- One step: icon pops, number counts, label fades — all on item-local frame ----------
function StepCard({ step, startFrame, theme }: { step: Step; startFrame: number; theme: Theme }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;

  // Icon: spring with overshoot ("pop")
  const pop = spring({ frame: local - ICON_OFFSET, fps, config: { damping: 10, stiffness: 180, mass: 0.5 } });

  // Label: plain fade + rise (no drama — it's tier 4)
  const labelIn = spring({ frame: local - LABEL_OFFSET, fps, config: { damping: 16, mass: 0.6 } });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 240 }}>
      <div style={{
        width: 96, height: 96, borderRadius: 24, display: "grid", placeItems: "center",
        background: "rgba(91,141,239,0.12)", transform: `scale(${pop})`, transformOrigin: "center",
      }}>
        <Icon name={step.icon} color={theme.accent} />
      </div>
      <div style={{ color: theme.ink, fontSize: 52, fontWeight: 800 }}>
        <Counter to={step.value} suffix={step.suffix} startFrame={startFrame + COUNT_OFFSET} />
      </div>
      <div style={{
        color: theme.sub, fontSize: 20, textAlign: "center",
        opacity: labelIn, transform: `translateY(${(1 - labelIn) * 12}px)`,
      }}>
        {step.label}
      </div>
    </div>
  );
}

// ---------- Connector: a horizontal line that draws on between two steps ----------
function Connector({ startFrame }: { startFrame: number }) {
  const frame = useCurrentFrame();
  const ref = useRef<SVGPathElement>(null);
  const len = ref.current?.getTotalLength?.() ?? 120;
  const draw = interpolate(frame - startFrame, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg width={120} height={48} viewBox="0 0 120 48" style={{ overflow: "visible" }}>
      <path ref={ref} d="M8 24 H112" fill="none" stroke="#3A4250" strokeWidth={3} strokeLinecap="round"
        strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
      <path d="M104 18 L114 24 L104 30" fill="none" stroke="#3A4250" strokeWidth={3}
        strokeLinecap="round" strokeLinejoin="round"
        style={{ opacity: interpolate(frame - startFrame, [14, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </svg>
  );
}

export const SequencedInfographic: React.FC<Props> = ({ title, steps, theme: t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = { ...DEFAULT_THEME, ...t };

  const titleIn = spring({ frame, fps, config: { damping: 18, mass: 0.7 } });

  return (
    <AbsoluteFill style={{ background: theme.bg, fontFamily: theme.font, padding: 80,
      display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 64 }}>
      <h1 style={{ color: theme.ink, fontSize: 56, fontWeight: 800, margin: 0, textAlign: "center",
        opacity: titleIn, transform: `translateY(${(1 - titleIn) * 20}px)` }}>
        {title}
      </h1>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        {steps.map((step, i) => {
          const start = TITLE_HOLD + i * STEP_STRIDE;
          return (
            <div key={`${step.label}-${i}`} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <StepCard step={step} startFrame={start} theme={theme} />
              {i < steps.length - 1 && (
                // connector draws ~1s after this step starts, leading into the next
                <div style={{ marginTop: 36 }}>
                  <Connector startFrame={start + CONNECTOR_OFFSET} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
```

### Register it (`Root.tsx`)

```tsx
import { Composition } from "remotion";
import { SequencedInfographic } from "./SequencedInfographic";

const DEMO = {
  title: "How it works",
  steps: [
    { icon: "search", value: 3,    suffix: "k+", label: "Sources scanned" },
    { icon: "wrench", value: 92,   suffix: "%",  label: "Auto-matched" },
    { icon: "rocket", value: 1287, suffix: "",   label: "Reports shipped" },
  ],
} as const;

export const Root = () => (
  <Composition
    id="SequencedInfographic"
    component={SequencedInfographic}
    durationInFrames={TITLE_HOLD_PLUS_STEPS()} // e.g. 30 + 3*48 + 90 hold ≈ 264
    fps={30}
    width={1920}
    height={1080}
    defaultProps={DEMO}
  />
);
function TITLE_HOLD_PLUS_STEPS() { return 30 + 3 * 48 + 90; }
```

```bash
npm i remotion @remotion/cli react react-dom
npx remotion studio        # preview, scrub the timeline
npx remotion render SequencedInfographic out/infographic.mp4
```

## Master timing map (3 steps, 30fps)

| Frame | s | Event |
|---|---|---|
| 0–30 | 0.0–1.0 | Title springs in, holds |
| 30 | 1.0 | Step 1 icon pops |
| 36 | 1.2 | Step 1 counter starts (settles by ~66 / 2.2s) |
| 44 | 1.5 | Step 1 label fades up |
| 60 | 2.0 | Connector 1 draws → arrow into step 2 |
| 78 | 2.6 | Step 2 icon pops (stride 48f) |
| 126 | 4.2 | Step 3 icon pops |
| ~174 | 5.8 | All elements settled |
| 174–264 | 5.8–8.8 | **Held static infographic** (screenshot-able) |

Only one counter runs at a time (steps are 1.6s apart, a counter settles in ~1s) — the eye is never asked to read two moving numbers.

## Template × data — one design, many infographics

`steps` is already a prop, so the same composition renders any dataset. Keep theme/layout fixed; change only the data.

```bash
# render the same infographic template for every dataset in /data
for f in data/*.json; do
  name=$(basename "$f" .json)
  npx remotion render SequencedInfographic "out/$name.mp4" --props="$f"
done
```

```json
// data/q2-results.json — shape matches Props
{
  "title": "Q2 by the numbers",
  "steps": [
    { "icon": "search", "value": 48,   "suffix": "k",  "label": "New signups" },
    { "icon": "wrench", "value": 99,    "suffix": "%",  "label": "Uptime" },
    { "icon": "rocket", "value": 2400000,"suffix": "",  "label": "API calls/day" }
  ]
}
```

Validate before rendering: confirm `steps.length` is 3–5, every `value` is a finite number, and `icon` is one of the known keys — bad data should fail loudly, not render a broken frame.

## Dependency-free variant (inline SVG + Web Animations API)

For a landing page or a quick capture without Remotion. The same choreography — staggered icon pop, counter, connector draw — driven by `requestAnimationFrame` (fine for live playback; for frame-exact MP4 export prefer the Remotion version above).

```html
<div id="infographic" style="display:flex;gap:8px;font-family:Inter,sans-serif;background:#0E1116;padding:60px">
  <template id="step">
    <div class="card" style="opacity:0;width:220px;text-align:center">
      <div class="icon" style="display:inline-grid;place-items:center;width:96px;height:96px;border-radius:24px;
        background:rgba(91,141,239,.12);transform:scale(0)"></div>
      <div class="num" style="color:#F5F7FA;font-size:52px;font-weight:800;font-variant-numeric:tabular-nums">0</div>
      <div class="lbl" style="color:#9AA4B2;font-size:20px"></div>
    </div>
  </template>
</div>
<script>
const STEPS = [
  { icon:"🔍", value:3,    suffix:"k+", label:"Sources scanned" },
  { icon:"🔧", value:92,   suffix:"%",  label:"Auto-matched" },
  { icon:"🚀", value:1287, suffix:"",   label:"Reports shipped" },
];
const root = document.getElementById("infographic");
const tpl  = document.getElementById("step");
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

STEPS.forEach((s, i) => {
  const node = tpl.content.cloneNode(true);
  const card = node.querySelector(".card");
  card.querySelector(".icon").textContent = s.icon;
  card.querySelector(".lbl").textContent  = s.label;
  const numEl = card.querySelector(".num");
  root.appendChild(node);

  const delay = i * 480;                         // 480ms stagger between steps
  card.animate([{opacity:0},{opacity:1}], {duration:300, delay, fill:"forwards"});
  // icon pop with overshoot
  card.querySelector(".icon").animate(
    [{transform:"scale(0)"},{transform:"scale(1.15)"},{transform:"scale(1)"}],
    {duration:500, delay:delay+60, fill:"forwards", easing:"cubic-bezier(.34,1.56,.64,1)"});
  // counter (ease-out), starts after the icon
  const t0 = delay + 200, dur = 900;
  const tick = now => {
    const p = Math.min(1, (now - start - t0) / dur);
    if (p >= 0) numEl.textContent = Math.round(easeOutCubic(p) * s.value).toLocaleString() + s.suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  let start; requestAnimationFrame(n => { start = n; requestAnimationFrame(tick); });
});
</script>
```

Swap the emoji for inline `<svg>` icons in production, and add SVG `<path>` connectors with an animated `stroke-dashoffset` (same draw-on technique as the Remotion `Connector`) to join the cards.

<!-- FILE: motion/techniques.md -->
# Drawing techniques

Techniques, not presets. Each one is a way of making marks; the palette, scale and combination come from the subject (see "Derive the look" below). All snippets assume the helpers in `templates/starter.html` (`ctx`, `W`, `H`, `rng`, `hash2`, `clamp`, `lerp`, `ink`, `fill`, `tracePath`, `J`, `circle`, `rect`, `arc`, `resample`).

**How tested each one is** (be honest with the user about this):

| Technique | Status |
|---|---|
| 1. Ink line (hand-drawn) | Used across two full films |
| 2. Illustration shapes (picture-book) | Used across a full film |
| 3. Spot-color print (riso) | Renders correctly as a still; not yet used in a full film |
| 4. Single-line engraving | Renders correctly as a still; not yet used in a full film |
| 5. Words as the shape | Renders correctly as a still; not yet used in a full film |
| 6. Marker / gouache fill | Renders correctly as a still; not yet used in a full film |
| 7. Cinematic flat + blueprint | Used across a full film (the "fix one line" example) |


## Derive the look

Before drawing, write down what the subject is made of and let that pick the marks:
- a newborn's-vision explainer: black-and-white cards, so ink on paper, one warm accent;
- a baby's day for the family: soft, picture-book shapes, the actual colors of the nursery;
- a typhoon explainer: wind and water, so words-as-shape spirals, blues;
- a print-shop or zine topic: spot-color layers.

Two different subjects should not come out looking alike. Don't carry a palette over from the example or an earlier piece.

## 1. Ink line (in the starter)

`ink(pts, { w, col, seed, amp, passes })` strokes a path through two-frequency noise; with `LOOK.wobble` set, edges wobble like a pen and the path is stroked twice (a full line and a thinner, fainter second pass). With `wobble: 0` it is one steady line. `fill`, `hatch` (parallel strokes clipped to a shape), `withShadow` (the same shape offset a few px in a translucent ink) and the paper texture complete the look. Set `LOOK.boil: 4` so the wobble changes ~7.5x per second.

Tuning: `amp` 1-2.5 px (higher is sketchier); two passes for pen, one for marker; hatch `gap` 6-12 px, alpha 0.2-0.4.

## 2. Illustration shapes (in the starter)

`shape(pts, col, { shadow, shade, tex, lw, line })`: base fill, a darker rim toward the bottom-right (fill dark, then the shape again nudged up-left), a few translucent lighter brush strokes, and an outline in a darker tint of the fill (`tint(col, .6)`), never flat black. Add `blush(x, y, rx, ry)` for soft radial cheeks or glows. Keep the ink wobble low (`amp` ~1) so it reads as illustration, not sketch.

## 3. Spot-color print (risograph)

Draw each ink color on its own layer, knock it slightly out of register, grain it, then multiply. Overlaps produce new colors for free.

```js
function spotLayers(layers, { offset = 4, grain = .18, seed = 1 } = {}) {
  // layers: [{ color, draw: () => { /* fill shapes with any color; only the alpha is used */ } }, ...]
  const r = rng(seed);
  for (const L of layers) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const main = ctx; ctx = c.getContext('2d'); L.draw(); ctx = main;          // shape mask
    const x = c.getContext('2d');
    x.globalCompositeOperation = 'source-in'; x.fillStyle = L.color; x.fillRect(0, 0, W, H); // tint
    x.globalCompositeOperation = 'destination-out';                               // ink grain
    for (let i = 0; i < W * H / 60; i++) { x.globalAlpha = r() * grain; x.fillRect(r() * W, r() * H, 2, 2); }
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(c, (r() - .5) * offset * 2, (r() - .5) * offset * 2);           // misregistration
    ctx.restore();
  }
}
```

Usage: `spotLayers([{ color: '#ff4f8b', draw: () => fill(circle(200, 230, 140), '#000') }, { color: '#1f9e9a', draw: () => ... }], { seed: 4 })`. Two or three inks; any fill color inside `draw` works (only its alpha is used). It allocates a full-size canvas per layer per frame: fine for rendering, heavy for live preview at 60 fps.

## 4. Single-line engraving

One continuous spiral whose thickness follows a brightness field you write in code (0 = dark, 1 = light). The line width is capped by the gap between turns, or everything fills in solid.

```js
function spiralShade(cx, cy, R, brightness, { turns = 40, col = INK } = {}) {
  const maxW = R / turns * .95; // never thicker than the gap between turns, or it all fills in
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
  let prev = null;
  for (let a = 0; a < turns * Math.PI * 2; a += .04) {
    const r = R * a / (turns * Math.PI * 2), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (prev) { ctx.lineWidth = .3 + maxW * (1 - clamp(brightness(x, y))); ctx.beginPath(); ctx.moveTo(...prev); ctx.lineTo(x, y); ctx.stroke(); }
    prev = [x, y];
  }
  ctx.restore();
}
```

Example field, a sphere lit from the upper left:
`(x, y) => { const dx = (x - cx) / R, dy = (y - cy) / R, r2 = dx * dx + dy * dy; if (r2 > 1) return .96; return clamp(.1 + .9 * Math.max(0, -.45 * dx - .55 * dy + .7 * Math.sqrt(1 - r2))); }`

## 5. Words as the shape

Fill a region with a repeated phrase so the words are the picture, or set a phrase along a path.

```js
function textFill(pts, phrase, { size = 18, col = INK, lead = 1.25, drift = 0 } = {}) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  ctx.save(); tracePath(pts, true); ctx.clip();
  ctx.font = `700 ${size}px ui-monospace, monospace`; ctx.fillStyle = col; ctx.textBaseline = 'top';
  const unit = phrase + '  ', uw = ctx.measureText(unit).width;
  for (let y = Math.min(...ys), row = 0; y < Math.max(...ys); y += size * lead, row++) {
    const x0 = Math.min(...xs) - uw + ((row * uw * .37 + drift * (row % 2 ? 1 : -1)) % uw + uw) % uw;
    for (let x = x0; x < Math.max(...xs); x += uw) ctx.fillText(unit, x, y);
  }
  ctx.restore();
}
// Or set a phrase along any path (a spiral, a wave, an orbit).
function textOnPath(pts, text, { size = 22, col = INK, start = 0 } = {}) {
  ctx.save(); ctx.font = `700 ${size}px ui-monospace, monospace`; ctx.fillStyle = col; ctx.textBaseline = 'middle';
  let d = start, i = 0, acc = 0;
  for (const ch of text) {
    const w = ctx.measureText(ch).width;
    while (i < pts.length - 1 && acc + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) < d) { acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); i++; }
    if (i >= pts.length - 1) break;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], seg = Math.hypot(x1 - x0, y1 - y0), k = (d - acc) / seg;
    ctx.save(); ctx.translate(lerp(x0, x1, k), lerp(y0, y1, k)); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.fillText(ch, 0, 0); ctx.restore();
    d += w;
  }
  ctx.restore();
}
```

Good for explainers: the label and the thing become one ("warm water" rows make the sea; "air spins inward" makes the spiral).

## 6. Marker / gouache fill

Overlapping broad strokes in one direction, each a slightly different tint, semi-opaque, rounded ends.

```js
function markerFill(pts, color, { angle = -.5, width = 26, seed = 3, alpha = .82, vary = 14 } = {}) {
  const r = rng(seed), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 2;
  const base = [1, 3, 5].map(i => parseInt(color.substr(i, 2), 16));
  ctx.save(); tracePath(J(pts, seed, 2), true); ctx.clip();
  ctx.translate(cx, cy); ctx.rotate(angle); ctx.lineCap = 'round';
  for (let y = -R; y < R; y += width * .62) {
    const v = (r() - .5) * vary;
    ctx.strokeStyle = `rgb(${base.map(c => clamp(c + v, 0, 255) | 0).join(',')})`;
    ctx.globalAlpha = alpha; ctx.lineWidth = width * (.85 + r() * .3);
    ctx.beginPath(); ctx.moveTo(-R - 10, y + (r() - .5) * 6); ctx.lineTo(R + 10, y + (r() - .5) * 6); ctx.stroke();
  }
  ctx.restore();
}
```

## No house style

Pick the look from the subject and the audience; the techniques below are ingredients, not presets.

## 7. Cinematic flat + blueprint (in the starter)

`flatMass(pts, col)` fills a shape with a shadow side and no outline. `guide(pts, t0, t)` draws a dashed construction outline that fades as the real thing appears at `t0` (show structures being "drawn up" before they fill in). `glow(x, y, r, [r,g,b], a)` is a soft radial light. Keep line widths constant on screen under zoom by multiplying by `PX`. Grain comes from the paper texture multiplied over the frame.

## Depth without 3D (a road, a river, a corridor)

Put a horizon at `HZ` and a vanishing x. Give each moving thing a depth `d` in 0..1 that loops with time (`d = (k / N + t * speed) % 1`); its screen row is `y = HZ + (H - HZ) * d * d` and its scale `lerp(.08, 1.6, d * d)`. Stripes across the path at those rows rush toward the viewer; objects placed at the path edge (± half-width at that row) grow as they pass. The squared depth is what makes it read as perspective. Used for a stroller-eye view down a park path.

## Canvas gotchas

- **Build gradients after the transform they live in.** `createRadialGradient(x, y, …)` then `translate(x, y)` moves the gradient off by (x, y) again, and the fill silently shows nothing. Translate/scale first, then create the gradient at (0, 0).
- **`ctx.filter` blur and saturate** work in headless Chrome and in the render; they are the cheapest way to show "how someone else sees it" (see `drawLayer`).
- **Monospace fonts lack many glyphs** (`≈`, arrows, CJK) and swap them silently. Check the stills; use a font stack that has the characters.
- **`-x ** y` is a syntax error** in JS; write `-(x ** y)`.

## Motion building blocks (in the starter)

- `drawOn(pts, p)`: reveal a stroke from 0 to 1 (a line being drawn).
- `label(text, x, y, { p })`: a paper-tape tag that types on; its box grows with the typed text.
- `drawLayer(fn, filter, clip)`: draw into an offscreen layer and composite with a CSS filter (`blur()`, `saturate()`, `contrast()`) and optional clip, e.g. a before/after slider.
- Easing: `ease`, `easeOut`, `back` (overshoot pop), `prog(t, a, b)` for a 0-1 ramp between two times.

<!-- FILE: motion/twelve-principles.md -->
# The 12 principles of animation, applied to motion graphics

The Disney principles, translated to UI/motion-graphics with concrete numeric examples. Ordered by how often they matter in screen motion (most-used first).

## 1. Slow in and slow out (easing)

The most important. Objects accelerate and decelerate; they don't snap to constant velocity.

Example: a card sliding in from the right travels 600px over 450ms with `cubic-bezier(0.16, 1, 0.3, 1)` (easeOutExpo) — fast at first, settling gently into place.

## 2. Timing

Number of frames / duration defines weight and mood. Fast = light/urgent, slow = heavy/calm.

Example: a 24px notification badge pops in over 150ms; a full-screen onboarding panel slides over 500ms. Same easing, different timing communicates different mass.

## 3. Follow-through and overlapping action

Parts don't all stop at once; trailing elements continue and settle after the lead.

Example: a hero card lands at 400ms; its drop-shadow finishes settling at 450ms, its title text at 460ms, its subtitle at 500ms — a 40-60ms cascade rather than a synchronized stop.

## 4. Anticipation

A small opposite move telegraphs the main action.

Example: a "send" button scales to `0.95` over 80ms (the dip), then springs to `1.0` and the message launches. Or a modal dips `y: +8px` for 60ms before sliding up — the recoil makes the launch feel powered.

## 5. Staging (focal direction)

Direct attention to one thing at a time; the motion makes the important element unambiguous.

Example: dim background to 40% opacity over 200ms while the target element scales `0.9 -> 1.0` and brightens — the eye has exactly one place to land.

## 6. Arcs

Natural movement follows curved paths, not straight lines.

Example: a floating action button moving from bottom-right to center-screen animates along a quadratic bezier path instead of a diagonal line; the slight arc reads as organic rather than mechanical.

## 7. Squash and stretch

Volume-preserving deformation conveys impact and elasticity.

Example: a bouncing dot stretches `scaleY 1.2 / scaleX 0.85` at the top of its arc and squashes `scaleY 0.8 / scaleX 1.15` on landing impact. Keep the product of scales ≈ 1 to preserve perceived volume. Use sparingly in product UI; common in playful loaders and mascots.

## 8. Exaggeration

Push the key pose beyond literal realism for clarity and appeal.

Example: a success checkmark overshoots to `scale 1.15` before settling to `1.0` (using easeOutBack `0.34, 1.56, 0.64, 1`); the overshoot makes success feel emphatic.

## 9. Secondary action

A subordinate motion supporting the primary one.

Example: while a panel slides up (primary), its icon rotates 90deg and a subtle particle shimmer fades in (secondary) — supporting, never competing for attention.

## 10. Straight-ahead vs. pose-to-pose

Pose-to-pose (define keyframes, interpolate between) is the norm for choreographed motion graphics; straight-ahead (frame-by-frame, momentum-driven) suits chaotic/organic effects like particles, smoke, and procedural noise.

Example: a logo build is pose-to-pose (start pose, end pose, eased between); a confetti burst is straight-ahead/physics-driven.

## 11. Solid drawing (depth and weight)

Maintain consistent perspective, volume, and lighting so motion respects 3D space.

Example: when a 2.5D card tilts on hover (`rotateY 8deg`), its shadow shifts and lengthens consistently and a subtle specular highlight sweeps — selling that it's a solid object catching light, not a flat sticker.

## 12. Appeal

The composite charm — clean silhouettes, confident timing, no jank. Achieved by applying the other 11 with restraint: correct easing, deliberate timing, follow-through, a touch of overshoot, and removing anything that competes.

Example: a polished toggle = 180ms easeOutCubic slide, a 40ms follow-through on the label color, a hairline overshoot on the knob — small, coherent, satisfying.

## Practical priority for screen motion

For most product/web work, nailing **slow-in/slow-out, timing, follow-through, anticipation, staging, and arcs** delivers 90% of the quality. Squash/stretch, exaggeration, and secondary action add personality where the brand calls for it.

---
Apply the twelve principles with restraint and UI motion reads as intentional.

