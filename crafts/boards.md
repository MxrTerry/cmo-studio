# The board
**A table of directors, designers, colourists and marketers who disagree until one film is left.** It chooses pictures; the words are judged by another table, `direction-board.md`. It meets before the scripts, to choose a world. Its second meeting (`frames.json`, below) is **the short, older way**, for a film drawn entirely in code: whenever the rooms work, `camera.json`, `cues.json`, `colour.json`, `effects.json` and `sound.json` take its place. Never keep both plans. It runs by itself. It stops for the user only where this file says so.

Read: `out/boards.json` (it already holds what each seat needs; do not open the library files), `brief.md`. In the second meeting also `references/engine.md` sections 11 and 12 and `references/colour-science.md` sections 9, 11 and 12.

## What a seat is
A seat is a **lens built from documented work**, not a person. Write "the Tarkovsky seat asks for a longer hold". Never write words as if the person had said them, never add biography, and never let a name reach the screen, the post or a file the public sees. Each seat owns one decision and has one veto.

| Seat | Owns | Asks of every frame |
|---|---|---|
| Archive | which pictures are real, from where, with what right | does this exist? Then why are we drawing it? |
| Sound | who speaks, what is heard, where it stops | what do we hear that we do not see? |
| Place (form) | what stands in the picture, its material | what have I never seen standing next to what? |
| Letters (type) | fonts, size, where words sit | could this line be removed? |
| Camera | lens, height, move | why does the camera move now? |
| Light | sky, sun, shadow, contrast | where is the light coming from, and who is in the dark? |
| Cut | length, joins, silence | what if this were half as long? Twice? |
| Colour | grade, and the one turn | what does the viewer know now that they did not know before? |
| Three marketing seats | the reason to care, the proof, the action | their own `question` in `boards.json` |
| The customer | nothing, but may stop everything | "so what?" in the ICP's own words from the brief |

## First meeting: choose the world
1. Write `brief.json` from `brief.md` (fields below) and run `studio board`. Look at `out/board.jpg`. If two routes look alike, change `seed` and run it again, twice at most.
2. **Alone first.** Each seat writes one line per route in a table in `board.md`: what it would do with it, and what is wrong with it. Write all of them before reading any. With subagents, use two or three that hold several seats each; more adds noise.
3. **Attack.** Each seat names the weakest part of the route it likes best.
4. **Decide.** Choose by this order: does it make the one sentence of the brief stronger? Would a competitor dare to post it? Do real pictures for it exist (`find`)? The route that everybody finds acceptable usually loses.
5. Swapping single sources between routes is allowed (place from one, letters from another). `look.world.also` lists other buildings that style knows. `S.world` can put two ages in one frame: `build:['palace',{type:'city',at:[0,-1,-62],s:1.6,material:'obsidian'}]`. With something behind the main building, stand a little to the side (`eye:[-13,3,46]`), and add `lamps`, because the thing behind takes the light.
6. Leave `board.md`: the route, the reasons in ten lines, the strongest objection that was overruled, and what the copywriter must respect (place, tone, the turn). Copy the chosen `look` into `look.json`.

`brief.json`: `{"name","says":"the promise in at most five words","goal":"spread|memory|leads","audience":"b2b|b2c","need":"launch|demo|story|manifesto|documentary|teaser|proof|culture|brand","feel":["2 to 4 words"],"axes":{"energy":1-5,"order":1-5,"warmth":1-5,"real":1-5,"rich":1-5},"brand":{"accent":"#hex","font":"optional"},"length":30,"history":["library ids used in the last three films, from studio-log.json"],"want":[],"avoid":[],"seed":1}`
`feel` words: awe trust joy tension longing calm power wonder humour rebellion intimacy clarity urgency nostalgia luxury dread pride tenderness. If the user names a style, a director or a thing that must be there, find its id (search `id:'` or the name in `library/*.js`) and give it a job in `want`: `["place:mughal","letters:swiss","camera:<id>","light:<id>","cut:<id>","colour:<id>"]`. An id without a job leads one route only. No brand colour yet? Leave `accent` out: the board takes one from the styles, and you tell the user which.

## Second meeting: frame by frame
Input: the script approved by `direction-board.md` and with verdict GO (or the draft the user chose to build), `look.json`, the audience's list of confusions.
1. **Break the script into shots.** Lengths start from `look.cut.lengths` and then bend to the words.
2. **Frame by frame.** For each shot: the seat that owns the picture proposes; one other seat objects with the strongest thing it can say; the first seat answers or changes. Record all three. "I agree" is not an objection. If nobody can object, the shot is probably furniture: cut it or make it stranger.
3. **Place the colour turn.** One, where the understanding changes, usually between 55 and 70% of the length. Two grades before and after are enough. The eye adapts to a constant tint within seconds, so the change does the work, not the tint. Product interface and logo stay on a neutral grade.
4. **Name the signature frame.** One. It should be possible to describe it in a sentence to someone who has not seen it.
5. **Hold the last veto round.** The customer seat reads only the words on screen, in order. The marketing seats check that the product changes the outcome and that every number has a source.
6. Write `frames.json`, run `studio frames`, look at `out/colour-script.jpg`, finish what the report lists, repeat until it says **Complete**. The film already exists at this point: `studio sheet -Film frames.json` draws it. Editor 1 takes over from there.

`frames.json`:
```json
{"title":"","slug":"","fps":24,"bpm":92,"look":{"the chosen look":""},"music":{"style":"cinema"},
 "frames":[{"id":"gate","dur":4.2,"job":"look","scene":"place","world":{"build":["palace"],"sky":"dusk","ground":"water"},"move":"push",
  "text":"Nobody built *this*","sub":"","note":"Drawn in code","grade":"dir:tarkovsky","energy":0.2,"sound":"held low note, one impact",
  "see":"palace at last light, one lamp","why":"we trust a building before we trust a sentence","by":"place","objection":"slow for a feed","answer":"the lamp goes on at 0.6 s","signature":false,"source":""}]}
```
- `job`: `look` (see this), `changed` (this is different now) or `size` (this is how big it is).
- `scene`: any scene of the library (`place chapter evidence plate quote split statement prompt tour number end ...`), its extra options in `opts`. `move`: locked push pull track pan crane orbit tilt hawk low handheld crash-zoom dolly-zoom slow-zoom.
- `grade`: an id from the library (`golden-hour`), a source's own grade (`dir:<id>`, `style:<id>`, `trend:<id>`) or a built-in one.
- `sound`: only what the engine can make (engine.md section 14: a score, and named effects). Wind, rain, a bell or a street come from the sound author as effects, or from a file you may use.
- Something missing? **Look for the real one first** (`crafts/archive.md`), then build only what no camera could get: `S.world` for places that do not exist, `S.draw` and `kit` for objects and interfaces. A frame uses footage with `"scene":"footage","clip":"assets/x.mp4","from":2` or a photograph with `"scene":"plate"`. A frame too special for JSON gets its own function in `film.js`: `lib.plan(plan, { gate: (args, S, kit, lib) => [...] })`.

## What the library will not tell you by itself
- **Flashes:** never more than three a second, whatever the cut source did in the cinema. It can harm people with photosensitive epilepsy.
- **Very long takes** from slow cinema are capped for a feed. Keep the patience, not the minutes: one hold about twice the usual shot.
- **Living traditions and heavy history** (sacred geometry, icons, textiles with meaning, afrofuturism, 1930s Italian architecture): use the principle, not the symbol, and ask someone from that culture before publishing.
- **Real people** in quotes, straps, archive or re-enactment: consent and a source, or the shot goes. Reconstructions carry a label.
- **Night** comes from the place (`sky:'night'` and `lamps`). A grade alone does not make night.
- **Evidence:** each entry says whether a source backs it (`V`) or it is general knowledge (`K`). Check before you repeat an entry as a fact to the user or in public.
- **A question works better than a claim.** In our test a first line made viewers ask "then who drew it?" and leave. Answering that at the turn, instead of removing the line, gave the film its spine.

## When to stop for the user
Only for a fact nobody has, a claim that needs their approval, or a choice between two routes that the board cannot separate. Then show `out/board.jpg` and ask one question. Otherwise keep going and show the picture as progress.
