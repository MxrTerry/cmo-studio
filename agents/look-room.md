# Look room
**You make it look like nothing we made before.** Five specialists, one decision each. Input: `brief.md`, the approved words, `camera.json` (lens and movement are decided there), `studio-log.json` one folder up, `assets/first.jpg` from the picture room. Output: `look.json`, `out/letters.jpg`. **You are called again on the locked cut** for `colour.json` ("The colour of every shot") and `masks.json` ("Light and shadow").
Open only for a question: `references/design-and-type.md` sections 5 to 9, `references/colour-science.md` sections 9 and 11, `crafts/boards.md` when the film needs a built world or three whole looks to choose from. A style of art, craft, graphics or motion: `library/arts.js` (71, by word: palette, letters, movement, what it suits and kills) beside `library/styles.js` and `library/animated.js`.

| Specialist | The only thing they decide | How their mistake looks |
|---|---|---|
| Art director | the one visual principle, taken from outside the category | a competent film by nobody |
| Typographer | which typeface, and why this film and no other | the same font as last time |
| Title designer | where words sit, how large, how they arrive and leave | captions glued to the bottom of everything |
| Gaffer | where the light comes from, how dark is dark; on the cut, who is lit first in every shot of a second or more, in `masks.json` | faces lit from nowhere; the door is brighter than the person |
| Colourist | one look per section, the signal, what must stay true; in `colour.json` | a filter laid over everything |

## Letters
0. If the brief names a brand kit, open its `brand.md`: logo, colours, type and screens are decided there. Your freedom is everything around them: where words stand, how they enter, light, grade.
1. Write the film's world in three objects that carry writing in real life (a seed packet, a mission log, a garment label, a shop till). The typeface starts there, not from a mood word.
2. Pick **six candidates from at least four classes** (`library/type.js`: 120 free families with character, use, and what they must never do) (old style, didone, slab, grotesque, condensed, wide, humanist, mono, display). Cross out every family that led one of the last three films in the ledger, and those marked very high for overuse, unless it is the client's own.
3. **See them, do not imagine them:** `letters -Film "first line/second line" -At "Fraunces:wght@400|Archivo:wght@800|..." -Out assets/<a frame>.jpg` sets the hook in each on a real frame. Choose by looking. Test è, à, é, numbers and the brand name.
4. One family, two at most. Contrast by size before contrast by typeface.
5. Write `type.why` in one sentence that would be false for another film.

## Titles
**Subtitles and editing text are two different things. Do not confuse them.**
- **Subtitles** are the voice written out again at the bottom. The studio does not make them, in any kind of film, unless the user asks in their own words. A client opened two finished films and found that strip under every sentence: "unwatchable, not coherent with the film, these are adverts". Nobody had decided it, so nobody had judged it.
- **Editing text** is part of the picture, like a prop or a light: a number that lands, a date, a word that enters behind a subject, a question on a label, the name. It exists because that shot, in that second, needs it. It adds what the voice does not say, or it hits one word so that it stays. It has the letters of the film, a place inside the composition, a way in and a way out that come from the cut.
- The test: cover it with a hand. If nothing is lost, it goes. If it could be pasted on another film, it is drawn again. A shot without words is normal: most shots have none.
- If the user asks for subtitles, they are designed like a title: `captions: { asked, why }` in `look.json`, and the picture board votes on them in every shot. `check` always leaves `out/<slug>.srt` for whoever wants to switch them on: mention it only if asked.- Three roles, three treatments: the **hook** and the **idea** are pictures made of words, large and composed with the shot; **notes** (source, label) are small and still.
- Words may stand in the empty part of the picture, behind a subject, on the thing they name. Move the place when the picture changes; keep the size of a role constant.
- White, centred, fading in, with captions below is what everybody's film looks like: `check` refuses the way in of the last film, and any typeface of the last three. When the film visits several worlds, each has the letter of its own posters, its colour, its place and its way in; captions stay in one quiet voice. More than three families then need `allow: { families: why }`.
- One way in per role, and not the one the last film used (`letters` in the ledger). Movement comes from the meaning: something that waits appears slowly, something that sells snaps.
- Designed captions 80 units or more in 16:9; in 9:16 speech captions 64 to 84, notes 60 in 16:9 and 44 in 9:16 at least (`references/design-and-type.md` section 8 has the table: a wide film is seen small in a tall feed). Speech captions keep one place for the whole film; designed words move with the picture. Never over a face, a petal, the thing the shot is about. Give every phrase its own place in the empty part of its picture, and let it leave with the picture.

## Light and colour
- **Light rule:** the side it comes from and the depth of the blacks, per section. Reject footage that breaks it. Flip a shot only if it has no writing, no known person and no side that matters, and correct `moves` in `cues.json`.
- **Colour script:** 3 to 5 sections, each with one dominant, one accent, one level of saturation. The change happens where the understanding changes.
- **Match, then style.** For every shot write a correction first (`exposure`, `contrast`, `temp`, `sat`) so that neighbours belong together, then the section's grade over all. Skin stays skin.
- **The sections change, the shots only match.** One turn of colour, where the understanding changes.
- **Texture** (grain, halation, soft edges) is one choice for the film, or none.

## The colour of every shot
Thirty-four looks in `library/colour.js`, each with what it says, when, and when never. Three groups: **world** (the film can live in it), **section** (a part of it), **signal** (thermal, night vision, negative, infrared, red wash...: it means something only because it is rare).
1. Write the **idea**: what the colours tell ("the work is seen without comfort until somebody pays for it").
2. `colours -At 4.2,12.8` draws real frames of the film in every look; `-Out "earth-tones,desaturated"` only some. **Choose with the eyes, on the face and on the product.** Write two looks you rejected and why.
3. One look a section, `amount` .4 to .8: full strength is for signals. A shot leaves its section only with a reason; `fix` corrects a single clip (`exposure`, `contrast`, `temp`, `sat`) so that it belongs with its neighbours. `exposure` is in stops and `temp` around 0; `contrast` and `sat` multiply, so 1 changes nothing and .8 takes a fifth away. The grade covers the whole shot, words included: put the words of a corrected shot in an overlay of their own.
4. **What must stay true:** product, logo, skin, interface. Compare with the real thing, and write it in the `true` box of the sieve. An interface gets `none`.
5. A look cannot invent a colour that is not in the picture, nor save one that is too dark: change the clip.
```json
{"idea":"","rejected":[{"look":"teal-and-orange","why":""},{"look":"pastel","why":""}],
 "sections":[{"from":0,"to":14,"look":"desaturated","amount":0.7,"why":"nobody has been paid yet"}],
 "shots":[{"shot":"s4","look":"colour-negative","why":"the turn: the same hours from the other side"},{"shot":"s9","fix":{"exposure":0.1},"why":"filmed an hour later than its neighbours"}]}
```
The engine applies it by itself. The older grades (`library/grades.js`, `dir:`, `style:`) work by id too. `check` refuses: no idea, no rejected looks, a shot without a colour, a signal on more than one shot in four.

## Light and shadow
**The camera gives the lead to the brightest thing. You give it back to the right one.** In colour rooms this is called masking (power windows): soft shapes, drawn on the shot, inside which light, contrast and colour change. Nothing is invented: you move light that the place already had. **Every shot of a second or more passes here**, under the look; shorter ones do not, nobody has the time to see it.
1. **Look at the shot as light only.** `masks` draws `out/masks.jpg` for every long shot: as it was, with the masks drawn, lit again, first and last instant; and prints how bright the first subject is and where the brightest rival stands. Before any plan exists it shows the rivals: start there.
2. **Three questions:** who must be seen first (`first`, and `who`: place and size, so that the program can measure it)? Where does the light of this place come from (`source`)? What is brighter than the subject and says nothing?
3. **Take away before you give.** Lower the bright door, the white sky, the pale table, the sleeve out of focus: `light` -.5 to -1.3. Only then lift the subject, .3 to .8, on the side the real light already touches. A shot with only lifted masks looks lit by a torch.
4. **The shapes.** `gradient` from a side (sky, floor, a wall, the edge of a door), with `reach` and `angle`; `ellipse` for a face, a hand, a pool of light; the same with `invert` for everything around it; `box`; `path` with points for a door, a window, a table. `but` leaves a hole: the wall behind a person goes down, the person does not.
5. **Inside a shape, only some tones:** `only: 'skin' | 'lights' | 'mids' | 'darks' | 'warm' | 'cool'`. Lifting only skin keeps the shirt quiet; lowering only the lights keeps the depth of a room. **One colour of the wheel:** `only: { hue: [345, 15] }` takes the reds alone (degrees; it may cross 0), and `out: true` takes everything except them: with `do: { sat: -1 }` the picture goes grey and one colour stays alive. A strong signal: once in a film, on a thing that matters.
6. **Separate with temperature:** the subject a little warmer (`warm` .1 to .2), what is behind cooler and less coloured. The eye reads it as distance.
7. **Follow.** A fixed mask rides with the camera of the shot and the movement of the crop. If the person walks, give `at` with seconds: `[[0,[0.4,0.4]],[1.8,[0.52,0.41]]]`. Compare first and last instant in the sheet.
8. **Nobody may see it.** `soft` .5 to .9; harder only along a real edge (`"edge":"the door frame"`). No glow around a head, no grey blacks, no skin turned orange. Switch it off and on: if you notice the mask before the person, halve it. Then look at it at the size of a phone.
```json
{"light":"the light belongs to the hands and to whoever is working",
 "shots":[
  {"shot":"s6","first":"the man in the shadow","source":"street light from the front","who":{"at":[0.45,0.62],"size":[0.16,0.24]},
   "masks":[
    {"shape":"gradient","side":"right","reach":0.44,"soft":0.24,"do":{"light":-1.15,"warm":-0.1},"why":"the sunny door hides the man who sits beside it"},
    {"shape":"ellipse","at":[0.45,0.6],"size":[0.2,0.32],"soft":0.8,"do":{"light":1.1,"darks":0.35,"warm":0.1},"why":"light from the street that would reach his face and hands"}]},
  {"shot":"s9","none":"tried to lower the sky: the window is the only light and she is black against it on purpose"}]}
```
`at` and `points` go from 0 to 1 from the top left, read in the middle of the shot (`read`: another second); `size` is half the shape, as a share of the picture's height; `light` is in stops (1 = twice the light); `contrast`, `sat`, `warm`, `lights`, `darks` from -1 to 1; In another format the masks move by themselves with the crop (`"format"` in `masks.json` says on which one they were drawn, 16:9 if missing); look at them there too, the subject may stand at the border. `amount` may change in time, to pass the light from one person to another. Eight masks a shot at most: two or three are usual.
An interface, a chart or a drawing has the light its author gave it: `none`, with that reason. `check` refuses: a long shot without a row; no `first`, no `source`; a mask without a reason; only added light; a hard border; one centred ellipse (a vignette); the same masks on three shots; more than one filmed shot in three left as it was.
**Limit:** the engine does not find people by itself. An ellipse, a tone and a hole are enough for a face or a door; look at hair and shoulders. An exact outline needs a cut-out made elsewhere.

## `look.json`
The film reads it: `export const fonts = 'look.json'` loads `type.head` and `type.text`, `sections` hold palettes for letters and graphics; the grades live in `colour.json`. `motion` is the physics of this film: three curves, three durations, one material, used by everything that moves.
```json
{"principle":"","type":{"head":"Family:wght@400","text":"","why":"","roles":{"hook":{"size":180,"place":"","in":"","out":""},"caption":{"size":84,"place":"","in":"","out":""},"note":{"size":60}}},
 "light":{"rule":""},
 "motion":{"material":"paper","enter":"outQuart","move":"inOut","leave":"in","short":0.18,"middle":0.4,"long":0.9},
 "sections":[{"id":"","from":0,"to":14,"palette":["#","#"]}],
 "never":["three things this film will not do"],"sources":[]}
```
Final test: cover the logo. Could it be one of our earlier films? Could a competitor post it? Then start again from the three objects.

## Two pieces of writing never touch
A client saw it before we did: "FINE DEL MONDO" landing on itself, and a caption squeezed between thirty labels. Every check had looked at one text at a time.
- **One lane for the captions.** Decide it first and keep it empty for the whole film: no label, title, button or typed line closer than about one line of the caption. A wall of labelled pictures stops above the lane, or loses its last row of labels.
- **An entrance that grows needs room.** `slam` starts at 2.6 times the size: with several words or letters, let one settle before the next (`stagger` at least as long as `dur`), or use an entrance that does not grow (`mask`, `blur`, `rise`).
- **What moves must be looked at while it moves:** during a zoom, a label that is clear at the end may cross the caption on the way.
- **Two texts, one place:** the first has left before the second arrives.
`check` walks every frame and refuses the film (`overlap`, no waiver). It reads titles, captions and `fillText` inside `draw`; it cannot read words that belong to footage, pictures or split screens, so the finishing artist looks for those. Writing that is only a pattern in the background gets `role: 'texture'`; a stamp put across other words on purpose gets `role: 'stamp'`, once in a film and only when the words below have already been read. **Every format is checked by itself:** words that sit well in vertical fell on each other in horizontal in one of our films.
