# Quality

A film can pass every technical check and still look like a slide deck, or like the same machine made it that made all the others. This file is how you catch that, frame by frame, and fix it with our engine.

**Contents:** 1 How to look · 2 The gate: three stills · 3 The habits · 4 Habits our own library brings · 5 When a habit is right · 6 From complaint to change · 7 The final pass

## 1. How to look

`lint` measures small text, speed, safe areas, contrast, dead air, a still opening, slow cutting and too many fonts. **It does not see boredom, repetition, page furniture, copied ideas or false claims.** Those are yours.

| Tool | Catches | How |
|---|---|---|
| **Still** | composition, legibility, truth, spelling | `still -At 9.4` |
| **Sheet** | repetition: same layout, same place, same size, same ground | `sheet -N 30`, then look at it as one picture |
| **Seam strip** | muddy cuts, jumps, empty frames | `sheet -At 6.1,6.2,6.27,6.3,6.4,6.5` around a cut at 6.3 |
| **Phone test** | what a thumb sees | the sheet with each frame about 360 pixels wide: read only from there |
| **Plan search** | repeated moves and entrances | search `film.js` and `frames.json` for `enter`, `in:`, `dur`, `sfx`, and count |
| **Lint** | the numbers | `lint` in each format |

**Say what you see before you judge.** For each frame write one sentence as a stranger would: "a white card with grey lines on beige". If the sentence is dull, the frame is dull. If you catch yourself writing what you *meant*, look again. "Clean" and "checked" are not observations: a black frame is clean too.

## 2. The gate: three stills

**No full render before three still frames deserve it.** A frame that is weak when it stands still will not be saved by moving, and changing it now costs seconds.

**When:** after `sheet -Film frames.json`, before the rest of `film.js` is built. Again, with the final frames, before 4K.

**Which three**
1. **Frame zero.** What the feed shows before anyone presses play.
2. **The signature frame.** The one someone would send to a friend.
3. **The hardest product frame**, at the instant it must be read. In a film with no product, the end card.

Make them at full quality with `still`, and look at each by itself. Every answer must be yes:

| | Question | If no |
|---|---|---|
| 1 | Could this frame *not* be a slide in a company deck? | rebuild the picture, not the styling |
| 2 | With the words covered, is there still a picture? | build a place, an object or a real screen |
| 3 | Do you know where to look within a fifth of a second? | remove things until you do |
| 4 | Does the main thing fill at least 40% of the frame, or is its smallness the point? | bring the camera closer |
| 5 | Is every word readable at phone size? | fewer words, then bigger |
| 6 | With the logo covered, could it only be this brand? | go back to the brand inventory in `crafts/launch.md` |
| 7 | Is everything on screen true, and does it have a source? | remove it |

One "no" on questions 1 to 3 or on 7 stops the work. Fix it, make the three again. If the signature frame fails twice, the problem is the idea: go back to the board. When the user is present, show them these three: opinions about direction are cheap today and expensive after the edit.

## 3. The habits

Find each in the way named, then change the frame. S = still, H = sheet, C = seam strip, P = plan search, L = lint.

### It looks like a deck

| Habit | Find it | Fix it |
|---|---|---|
| Title, subtitle, three points | S | one statement and one object. Move the rest to the next shot or the voice |
| Page furniture: section numbers, small capitals above the title, corner labels, progress dots, a logo in the corner | S: list every word that is not the claim, the product or the name | delete the list. Mark a new chapter by changing the place |
| Three equal cards, icon and caption | H | show one, big, working. The other two become time, not space |
| Everything in the centre, always | H: the same mass in every frame | choose a side or an edge; crop; let something leave the frame. Use `x`, `S.pick`, `place:'left'` |
| Each shot has its own flat colour | H: it looks like a paint chart | one place per act, made of something: `S.world`, a real screen, paper, a photo. Flat colour only for a stop under a second |
| A small card floating in emptiness | S | `camera.zoom` until the frame cuts the card, or give the card a table, a light and a shadow |
| All shots about the same length | P: write the `dur` values in a row | shorten toward the peak, one hold about twice the usual, one silence |
| Everything is important | P: count shots with `slam`, `scale`, an impact, a big move | a quarter at most. Lower the others: smaller, `enter:'none'`, no sound |

### Letters

| Habit | Find it | Fix it |
|---|---|---|
| Each line rises and fades in the same way | P: count the `enter` types | first line already there (`none`); one mechanism that means something; the rest cut in |
| Words move while they are being read | C | the words settle and stay. Move the world, or put words in an `overlay:true` shot |
| One word in italics or colour in every line | H | use `*emphasis*` in one line out of four, where the argument turns |
| A full stop after two-word titles; capitals everywhere | S | sentence case, no stop. A stop only between two short sentences |
| Text that repeats the voice | read both columns of the script | the screen says the part the ear would miss: a name, a number, the contrast |
| Bigger to be louder | H | one oversized word in the film. After it, smaller is louder |
| A gradient, a glow or an outline on letters | S | one flat colour with contrast. Glow belongs to things that give light |

### Movement

| Habit | Find it | Fix it |
|---|---|---|
| Everything eases in the same way | P | give each role a curve: arrivals `outExpo`, camera `inOut`, travel through a cut `linear`, a physical landing `back` or `spring`, once |
| Everything bounces | P: `back`, `spring`, `pop` | one bounce in the film, on the object that would bounce |
| Perfectly even stagger | P: one `stagger` value | uneven delays: the first quick, one late. `S.rng` keeps it repeatable |
| Things appear from nothing, for no reason | S before and after | give a cause: a click, a door, an object that crosses |
| Exit as slow as the entrance | P | exits about half as long |
| A word that crosses the face, the ear or the hands of the subject while it enters or leaves | C: five frames of every entrance and exit. The engine refuses a face (law 11), the rest is yours | turn it on its own final line, enter from the side where nobody is, or let it stay until the cut |
| Slow zoom on each shot | P: `zoom` in all shots | lock two shots. Then one move that means something |
| Constant speed in a crowd of objects | C | speed up toward the end, then half a second of stillness |
| Nothing alive during a hold | L: dead air | one small living thing: a cursor, a light, steam. Unless the stillness is the event |
| Dust, light spots and orbs "for atmosphere" | S | delete. A particle has a source |

### Cuts and camera

| Habit | Find it | Fix it |
|---|---|---|
| Crossfade between two busy frames | C: two layouts on top of each other | cut on movement, or empty the first before the second enters |
| One transition everywhere | P: count `in` types | hard cut as the base; two or three others, each with a cause |
| A whip or spin on each cut | P | one, at the biggest change. Everywhere it reads as an editor's preset |
| Cutting after everything has settled | C | cut while things still move, or hold on purpose. Between the two is dead time |
| Nothing survives the cut | H: cover every other frame | hand something over: same object, place, direction, or the voice |
| An object jumps at the cut | C: compare its position | within 15% of the width for the eye; within 3% if it is meant to be the same object |
| The same object is smaller after a cut, on the same ground | C: put the last and the first frame side by side | the camera has moved: pull back in 8 to 12 frames from the old size, **with the ground**, and let the new objects slide in from outside |
| The subject walks out of a vertical crop in the last frames | H: the last quarter second of every clip, not only its middle | `focus` with keys that follow the face; end the shot while it is whole |
| Two noses, two hearts: slow motion of a fast gesture | C: two frames in a row | play it at `speed` 1 and choose the second and the crop that follow the face: a true gesture beats a slowed one. Under .75 two frames are melted together: only for what barely moves |
| A fast word leaves copies that can be counted | C: one large still in the middle of the move | HD draws eighteen exposures for fast frames: if copies remain, the move is too long for its frames |
| Shake with no reason | C | `shake:0`. Keep it for Documentary and for impact |

### Product

| Habit | Find it | Fix it |
|---|---|---|
| A screenshot in a browser frame, slowly growing | S | one control, close, used. See `crafts/launch.md` section 7 |
| Invented interface: grey bars, "Good morning", a round number, sample names from nowhere | S | real screen, or redraw with real words and density |
| A cursor that never rests, and clicks nothing | C | arrive, rest, press; the target reacts; the result starts at once |
| Ripples on each click | S | press the button itself: scale .96, then back |
| Counters that roll for decoration | P: `counter`, `number` | roll only when something causes the change. It lands and does not bounce |
| A number without a source | S, against the facts table | source on screen, or remove |
| A tour of features | read `why` in `frames.json` in order | one task from start to end |

### Colour and place

| Habit | Find it | Fix it |
|---|---|---|
| Purple to blue, glass cards, a glowing ball | S | colours the brand owns; a light with a direction |
| Black background "because premium" | H | use the ground the product lives on. Black needs a reason and lamps |
| A band or a hole of glowing light that stands for an idea | S: ask a stranger what it is; `a loading bar` is the usual answer | put the idea itself there: a word on paper, an object, the thing that changes |
| Light from nowhere: a halo behind the title in each shot | H | one key light per place, a side that falls into shade, a contact shadow |
| Accent colour as decoration | H: count the things in accent | one meaning, one object at a time |
| Four rendering styles in one film | H | one light, one lens, one way of drawing |
| Generated image behind a centred title | S | the image has to do something: be crossed, opened, revealed. Or leave |

### Sound
Nobody in this team can hear. Check the list and the levels, and say so.

| Habit | Find it | Fix it |
|---|---|---|
| The same whoosh on each cut | P: `sfx`, and the automatic ones on `whip push zoom pull spin` | `quiet:true` on most transitions, or `audio.auto:false`, then place the few that matter |
| Riser and impact again and again | P | once, before the turn |
| Sounds with nothing to see | compare `sfx` times with the sheet | each has a visible cause; put it on the contact frame, or one after |
| Music that never breathes | `audio`: loudness per second | a gap of .35 to .7 s before a hit, and the one silence of the film (1 to 4 s) before the idea |
| Repeated keys or ticks, all the same | P | change `gain` and `pitch` a little; fewer than one per letter |
| Retiming the picture and forgetting the sound | P | after each change of length, check all `sfx`, `voice` and `silence` times again |

### Ending and words

| Habit | Find it | Fix it |
|---|---|---|
| Logo grows from zero, and a slogan fades up | C | the name arrives because of the last action |
| Name, slogan, address, button, icons | S | name, one line, one address |
| Four seconds of logo | P: end `dur` against total | section 8 of `crafts/launch.md`: under a quarter of the film |
| Two endings | read the last three shots | keep the first |
| "Meet X", "The future of", "Reimagined", "Not just a..." | read the on-screen words alone, in order | the human voice pass in `crafts/writing.md` |
| A line any competitor could sign | cover the name | put back a fact |

## 4. Habits our own library brings

`lib` scenes are starting points. Used untouched, two of our films look like brothers. Know the defaults and change them:

| Default | Seen as | Change |
|---|---|---|
| `statement`: words rise, camera pushes 5%, words rise out | the same shot five times | `type:{enter:'none'}`, `camera:{}`, `exit:false`; never two in a row |
| `statement` `label`, `chapter` `n`, numbers in `steps` | page furniture | leave out, unless the number is the content |
| `handles` around the emphasis | a design-tool cliché | only when the product is a design tool |
| `tour`, `kit.window`: title bar with three dots | a mock-up | `S.image` cropped by the frame. For `kit.window`, `bar:0` |
| `kit.cursor`: a ring on each click | a tutorial | `clicks:[]` and press the target |
| `prompt` as the opening | every AI product | use it as proof, with a real request |
| `end`: impact and shimmer | a jingle | `add('end', {...})[0].sfx = []`, then place your own |
| cream paper and one orange accent, the `lib.brand` defaults | a template | always set `lib.brand` from the brand |
| `number`: a big figure on the accent colour | a KPI slide | give the number a physical size, or put it inside a place |

Search `film.js` before the final pass. More than half of the shots straight from `lib`, unchanged? Open the two weakest and make them the client's.

## 5. When a habit is right

A list of bans becomes a style of its own: big cropped word, hard cut, colour flood, dot that becomes the logo. That is a machine too. **Ask why the choice is there. "This brand, this idea" is a reason. "It looks good" is a habit.**

| Conflict | Rule |
|---|---|
| Something must always move / silence and holds are powerful | no *accidental* stillness. A hold planned in `frames.json` with a reason stays, and it answers the lint warning |
| The title must stand still / a frozen frame looks like a slide | still while it is read; the place behind it may drift |
| Never fade / fades are calm | fade between simple frames, to or from black, or for a tender brand. Not between two layouts |
| Everything centred is lazy / one centred object is strong | centre once or twice, when symmetry means something |
| Paper background is worn out / our colour guide likes warm light | keep it when the brand is print, craft or food, with a real surface and a light. Otherwise choose again |
| End short / let the name rest | reading time decides |
| Real screens only / redrawn interface is clearer | redraw what must change state; tell the user it was redrawn |
| Bold and fast / this brand is quiet | the brand wins. A calm film with one surprise is not a weak film |

A habit kept on purpose gets one line in the delivery note: which one, and why.

## 6. From complaint to change

| They say | First look at | Usual change |
|---|---|---|
| "It feels like slides" | what survives each cut | one object or place through the whole film; half the words; one camera |
| "Too fast" | the holds, not the moves | remove a shot, give its time to the most important one |
| "Boring" | the first two seconds, then equal lengths | start later in the action; one stop; one surprise. Not more effects |
| "Too much" | how many things move together | remove a third of the movement, starting with backgrounds |
| "Looks cheap" | shadows, edges, fake interface, mixed styles | one light, real material, fewer effects |
| "Looks like AI" | sections 3 and 4, then the words | the detail only this brand has |
| "I don't get it" | the sentence in the brief | words before pictures: back to the agency, then the direction board |
| "It isn't us" | the inventory row *Never*, then `brand-voice.md` | ask which frame is most wrong, start there |

Unsure which frame they mean? Ask before you touch anything. If you changed the wrong thing, go back to the last good `film.js` and start from there: do not patch a mistake. Reread the file first, in case the user has edited it, and leave their changes alone.

## 7. The final pass

**Who.** The finishing artist of `agents/screening.md`, which wins where the two pages differ: someone who did not build the film: a new subagent when you can start one, otherwise you, after closing the plan. Give it the sheet, stills from each shot, seam strips, the script, the facts table, the lint report and this file. Do not give it explanations or "this should be fine". The maker sees intentions; the viewer will not.

**In this order**, because there is no point in polishing what may be cut:
1. **True.** Each claim, number, name, quote and screen against the facts table and `assets/rights.md`. Sample data labelled in the notes. No secrets or real customers.
2. **Works.** The right length, no black, empty or repeated frame, nothing outside the frame, in every format.
3. **Idea.** Sheet only, no sound: can the reviewer tell the story? Then logo covered.
4. **Joins.** Seam strips of every cut that is not a plain one.
5. **Hierarchy and time.** One thing to look at per shot. Read the words with a watch, once, as someone who has never seen them.
6. **Surface.** Edges, shadows, spelling and accents on full-size stills, light, grain.
7. **Sound.** Times against pictures, loudness, silence.

**How to write a finding.** One line each, so the editor can act without a meeting:
```
P0 · 6.3 s · product shot · the total reads 1,240 but f4 says 1,204 → correct it · keep the camera move
P1 · 9.1 to 9.4 s · cut · two layouts overlap → cut at 9.2 on the card's move · keep the length
P2 · 14.0 s · end · shimmer with nothing to see → remove · keep the hold
```
- **P0** untrue, broken, unreadable or unsafe: never delivered. Flashing more than three times a second is always P0.
- **P1** a viewer would notice: fix before delivery.
- **P2** we would notice: fix if there is time, or say it.

Name the time and what to *keep*, or the next version loses something good. No marks out of ten: they feel like progress and change nothing. "I could not check this" is a valid finding.

**How many rounds.** Fix all P0 and P1, make a new sheet, and look again at what changed *and at its neighbours*. The finishing artist looks again after each repair; three rounds, then stop: versions become different, not better.

**Before delivering in HD, and again before a 4K the user asked for:** the three stills again · second format looked at, not assumed · each remaining lint warning has a reason · sound times rechecked after the last change of length · poster frame chosen.

**After the final file:** `measure` the file, then two full-size stills. Tell the user what was looked at, what was measured, what nobody has checked, and which shot is the weakest. They must listen once before publishing.

Built from: Tejashmakwana/motionmaxxing, heygen-com/hyperframes, Vincentwei1021/video-shotcraft, bangtutorial/bang-motion, latent-spaces/brag, iart-ai/motion-skills, openfilm/openfilm.
