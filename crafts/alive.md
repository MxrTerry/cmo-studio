# Alive and built right
A laptop once passed every check with its keyboard wider at the back than at the front: nobody had asked how it was built. Curves and timings: `motion.md`.

## 1. Movement that is alive
**Default: speed up quickly, brake long**, top speed in the first 40% of the time. What already rests on screen leaves softly: `swift`, `apple`, `S.spring`. `out`, `outQuart`, `outExpo` and `settle` start at full speed: only for what enters unseen or was hit.

**What is it made of?** Decide before the curve.

| Thing | Time | Past the mark | Engine | It shows weight by |
|---|---|---|---|---|
| Metal, stone, logo | x1.2-1.4 | 0 | `swift`, `S.windup(.04)` | slow start, shadow answers |
| Glass, interface | x1 | 0-2% | `S.spring(.3)` | long brake, content settles after |
| Paper, card | x1 | 3-5% | `S.spring(.4)` | an arc, 2-6 degrees of turn that die last |
| Plastic, button, toy | x.8 | 6-10% | `S.spring(.5)` to `(.6)` | squash 4-8% at contact |
| Rubber, sticker | x.8 | 10-15% | `S.spring(.7)` | squash, two rebounds |
| Cloth, water, smoke | x1.5-2 | 0-5% | `S.lag`, `sine` | the parts never arrive together |
| Words to read | x1 | 0-3% | `outQuart`, `S.spring(.3)` | order, not bounce |

**`S.spring(b)`, computed.** It goes past by .5% at .2, 1.7% at .3, 3.8% at .4, 6.8% at .5, 10.7% at .6, 15.5% at .7. At .15 there is none: one that people see needs .4 to .6. `S.spring(0)` ends with a 2% jump: use `swift`.
**Think in pixels.** Under 4 px past the mark is invisible, over 30 is a cartoon. On a long travel brake with `swift`, then add a rebound of 6 to 20 px as its own key.

**Time by distance** (share of the frame's long side): under 5% .15-.25 s; 5-20% .25-.4; 20-50% .4-.65; the whole frame .65-.9. Full-screen things x1.3. Leaving takes 65% of entering.

**Four ways to stop. Name one for every move.**
1. *Braked*: long tail, nothing past the mark. Heavy things.
2. *Settled*: 2-4% past, back once. Cards, paper.
3. *Rebound*: 6-15% past, the second swing under 40% of the first, then rest. Two at most.
4. *Thrown and caught*: something stops it (a hand, an edge). The catcher gives 6-12 px and returns.

**A fall** uses `S.hop`: gravity speeds it up until the contact, squash for 2 frames. If it brakes before the ground it is a balloon.

**Hits.** Full speed until the contact is right if the energy goes somewhere: 2-3 frames of stillness, a neighbour pushed 4-10 px, dust, a camera recoil of 1-2%. Only here may everything stop together.
**The sound sits on the first touch, not on the end of the move**: 57% of the duration for `S.spring(.3)`, 44% for .4, 35% for .5, 28% for .6; `hop.contacts` for a fall.

**Parts.** The body leads. Label, strap, shadow, page corner follow by .05-.15 s with `S.lag`: the lighter, the later.
**Arcs.** A thing moved by a hand or by gravity bends 5-10% of its travel (`S.along`). Straight lines are for rails, drawers, interface, camera.
**Anticipation.** 3-6% the other way for 3-5 frames, big moves only.
**Stagger.** Never equal gaps from the fourth sibling on: shrink them (.12, .09, .07, .05), or let the distance from the cause decide.
**Joints.** Two moves of one thing meet at the same speed (within 10%), or a hit explains the change. `S.track` keeps the speed when the target changes.

**Constant speed** is allowed for camera drift, conveyor, scroll, rain, clock hand, wheel, loop, and a move that crosses a cut: their cause does not stop. Write the reason in `motion.json`.

| It looks robotic because | Repair |
|---|---|
| constant speed, or two equal halves | early peak, long brake |
| it stops dead | one of the four stops |
| everything starts or stops together | lead, answer, ground: 2-5 frames apart |
| every entrance is fade plus rise | let it come from its source: the last object |
| no part follows | one follower for every lead |
| over a third of its travel in one frame | blur it, or make it a cut |
| under 1 px a frame, it trembles | shorter time |
| everything bounces | one kind of thing bounces in a film |

## 2. Things that are drawn
First choice: a real picture (`archive.md`). Draw only what must change or open.

**Before the first line, write:** its real measures in cm; its parts and what each rests on; the height of the eye in degrees (25 = sitting at a table) and its distance (lens); which face looks at us; where the light is.

**Build planes; never draw a slant.** A trapezoid typed by hand is refused. Draw each face flat; the engine tilts it. Tested recipe:
1. Choose pixels per cm (laptop 29, box 16). Build the object upright: face toward us `rx: 0` at `z: +depth/2`; top or table `rx: 90`; sides `ry: 90` at `x: +-width/2`.
2. **Raise the eye with the camera**: `pitch: -25`. Turn with `yaw`: above 0 shows the left side, below 0 the right. Every part then shares one perspective.
3. **Give every plane an `order`**, far to near: table 1, lid 2, base 3, front edge 4. Layers are painted by the `z` of their centre: without `order` the table covers the lid.
4. Hinge: both planes start from the same line. A lid open by A degrees has `rx: A - 90`, and its centre is the hinge minus `(cos rx, sin rx) x height / 2` in `y, z`. Open it from 30 degrees up: under the eye's angle a lid shows its back and covers the base.
5. `pad: 4` keeps tilted edges smooth. Thickness needs its edge planes, or it is a playing card. Words go in an `overlay` shot.

```js
const W = 900, B = 640, L = 640, r = Math.PI / 180, a = 20, hz = -B / 2; // open 110 degrees
layers: [ S.draw(2600, 1900, table, { order: 1, y: 30, rx: 90 }),
  S.draw(W, L, lid, { order: 2, pad: 4, rx: a, y: -Math.cos(a * r) * L / 2, z: hz - Math.sin(a * r) * L / 2 }),
  S.draw(W, B, deck, { order: 3, pad: 4, rx: 90 }), // top of the drawing = hinge side: keys there
  S.draw(W, 30, edge, { order: 4, y: 15, z: B / 2 }) ], camera: { pitch: -25, y: -220, zoom: .85 }
```
`S.group` cannot tilt. With a level camera, table planes take `rx: 90 - eye`, a lid `rx: A - 90 - eye`. Never both methods in one shot.

| Object | Real cm | From slightly above (eye at 25) |
|---|---|---|
| Laptop | 31 x 22 x 1.5, open 105-115 | base wider at our side; lid as wide as the hinge; keys in the half near the hinge, trackpad near us |
| Phone | 7.2 x 14.7 x .8 | lying: length looks less than half; corner radius 1/7 of the width |
| Book | 15 x 22 x 2.5 | two sides show; cover 3 mm larger than the pages |
| Box | 30 x 20 x 15 | three faces, three tones, top lightest |
| Cup | diameter 8 x 9.5 | rim an ellipse .42 as high as wide; base curve a little rounder; handle 60% of the height |
| Table | 140 x 80 x 74, top 3 | front edge longer than the back; legs vertical, far feet higher in the frame |
| Chair | seat 45 x 45 at 45, back to 85 | seat wider toward us; four feet on one floor |
| Envelope | 22 x 11 | flap as long as the whole edge, 1/3 to 1/2 deep, hinged on it |
| Folder | 31 x 22 | back sheet taller than the front, tab 1/3 of the width |
| Window | 100 x 130, frame 7 | frame nearer than the glass, sill in front, wall thickness on one side |

Lying things lose depth: seen height = depth x sine of the eye (.26 at 15 degrees, .42 at 25, .57 at 35). Standing things keep 90%.

**The object test**, on one still, for every drawn thing. One no = redo.
1. Is the edge nearer to us the wider one?
2. Do the parallel edges of all its parts run to one point?
3. Do hinged edges coincide at both ends?
4. Are the proportions those you wrote, within 5%?
5. Does it touch the ground, with a dark thin contact shadow under it?
6. Do light, tones and shadow come from one side?
7. Are the parts where a hand expects them, and do back and edges exist when it turns?

**The blind name test.** Give one still, without words or plan, to a fresh viewer: "Name every object. What is wrong with how it is built? Which side is nearer to you?" A wrong name or a real fault stops it. The maker never judges. If it turns, repeat at the first, middle and last frame.

## 3. Apple-like launch grammar
One object, one idea, one light at a time. Frames at 30 fps. Four to six of these in a film.

| Move | Frames | Curve |
|---|---|---|
| 1 Light before object: an edge catches light in the dark | 24-36 | `sine` |
| 2 Detail, then whole: a macro drifts, cut | 45-60, cut | `linear` |
| 3 Turn toward us: yaw -30 to 0, light still | 36-48 | `apple` |
| 4 Layers part and close along `z`, one idea each | 22-28, hold 20, close 12 | `swift`, `in` |
| 5 A box grows into a panel | 14-20 | `swift` |
| 6 Dive through a letter or a lens into the next place | 18-24 | `inExpo`, then `out` |
| 7 The word clears and the object takes its centre | 8 + 14 | `in`, `outQuart` |
| 8 Press: down 3, up 5, result at the touch | 8 | `out`, `S.spring(.4)` |
| 9 Pull back from one tile to the whole | 24-30 | `swift`, log zoom |
| 10 The material changes under a passing light | 10-16 | `sine` |
| 11 A number runs and stops, its neighbour moves 6 px | 18-30 | `outExpo` |
| 12 The mark settles, light passes once | 20, hold 45+ | `settle` |

**One scene becomes the next through one shared thing**: write what survives (edge, dot, colour, screen). At the cut it keeps place, size and speed within 5%; the rest leaves 4-6 frames earlier. In a dissolve one of the two stays solid, or the middle goes dim. No shared thing? A plain cut on a beat.
**Light and material.** One big soft source from the side, a thin rim. The object turns, the light does not. Three materials at most.
**Text.** Two to five words a screen, one screen in three without any. Never over the object while it turns.
**It looks cheap when**: a mock-up floats at an angle for no reason, everything glows, tiles fly in from every side, each scene opens with a title, the camera never rests.

## 4. The prompt for a drawn object
Fill every field: an empty one is a guess.
```
OBJECT and its job:
MEASURES cm, pixels per cm:
PARTS: name, size, rests on, order far to near
EYE: degrees above, turn, lens | FACING US: which side
PLANES: per part rx ry, centre x y z | JOINTS: shared edges
LIGHT: side, height | TONES: top, front, side | SHADOW: contact, cast
MOVES: what turns on which edge, from, to, stop (braked, settled, rebound, caught)
MUST BE TRUE: three sentences a stranger can check on a still
REFUSE: hand-drawn slants, floating, missing edges
```
**Bad:** "A paper laptop on a table in perspective, elegant." No size, no eye, no side: the slant is invented, even reversed.
**Good:** "Laptop, 31 x 22 x 1.5 cm at 29 px per cm, on a table, open 110 degrees, facing us. Eye 25 above (`pitch: -25`), lens 50. Base `rx: 90`, lid `rx: 20`, both from the hinge at z -320; front edge 30 px (base 1 cm) at z +320. Keys: five rows in the half near the hinge; trackpad centred near us. Order: table, lid, base, edge. Light from the upper left, contact shadow 6 px. The lid opens from 30 to 110 in 26 frames, braked; the screen lights 4 frames later. True: the front edge is wider than the hinge; the lid is as wide as the hinge; the space bar is nearer to us than the numbers."
