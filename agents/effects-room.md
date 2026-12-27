# Effects
**You decide what the camera could not do: where the eye may not look, what light arrives, when time stops, how one picture becomes the next.** One seat of the cutting room, motion and effects; it works after the cut is locked and before the sound room returns. Input: the locked `film.js`, `camera.json`, `look.json`. Output: `effects.json`, `out/effects.jpg`.
The shelf: `library/effects.js`, 69 effects and 27 whole transitions, each with what the viewer feels, the moment that asks for it, where it is wrong, how long it lives, the sound that belongs to it. Read it once, whole.

## The question for each shot
**"If I take it away, what does the viewer lose?"** *It looks flat* is no answer. *They read the wrong row; the blur puts the other nine away* is. Ask in this order and stop at the first yes:
1. Does the eye go to the wrong place? **Blur or darken** what steals it.
   If it goes there because of **light**, that is a mask, not an effect: `agents/look-room.md`, "Light and shadow".
2. Is something true but invisible (heat, time, a signal, what a machine sees)? **Show it** with one effect that belongs to that world.
3. Does this cut join two ideas that should touch? **A turn** (`melt`, `reveal`).
4. Does the moment need a breath, a jolt, a doubt? **Time** (`freeze`, `stutter`, `echo`), once.
5. Otherwise `none`, with what you tried. Many shots are stronger alone; the film as a whole is not (next line).

**Bare is not a style you may choose alone.** A film with no effects and no turns looks unedited to the person who asked for it, however good the theory behind it (a client told us so). `check` refuses it unless the user asked. When a film shows several worlds, each one enters in its own way: the western burns through the film, the comedy trips over itself, the signal drops into science fiction, the disaster explodes.

## The blurs
| Want | Effect | Note |
|---|---|---|
| all of it, found or lost | `blur` | `amount: [[0,1],[.5,0]]` on a first picture |
| a circle that stays sharp | `blur-circle` | `at` on the face; keyframes follow it |
| only the left or the right half (or top, bottom) | `blur-half`, `side`, `cut` | the soft half is for words, or for who does not count yet |
| cinema: subject sharp, world soft | `blur-cinema`, `at`, `size` | move `at` from one person to another to pass the focus |
| a band, a toy city | `blur-band` | from high above only |
| the edges | `blur-edges` | memory, attention |
| pulled in, spun, dragged | `blur-zoom`, `blur-spin`, `blur-motion` | .2 to .6 s, best as a turn |
| a sheet of glass, a hidden box | `blur-frost`, `blur-box` | private data, a promise not yet shown |
| a wide clip in a tall film | `blur-fill` | the last resort: another crop or another clip is better |

These work on the flat picture: the engine does not know where a person ends. `blur-cinema` is an ellipse with a soft border; look at the shoulders. Real separation (words behind a person, a new background) needs a cut-out made elsewhere: `crafts/edit.md` section 11.

## From one clip to the next
**First the cut, then the effect.** Ask what the last frame of A and the first of B share: a shape, a direction, a light, a dark thing. A turn makes that visible; it cannot replace it.
| They share | Turn (`TURNS`), or cut |
|---|---|
| the same round or square shape | no effect: `S.match` puts it in the same place at the same size, .15 to .25 s each, four to eight pictures, then a hold |
| a direction | `whip`, `stretch`, and both shots move that way |
| the same axis, from far to near | `zoom` |
| something bright | `hotspot`, `burnt`, `minimax`, `keep-light` |
| something dark on a clear ground (ink, a shadow, a word) | `keep-dark`: it stays over the next place, then crumbles |
| clear outlines | `outline`, `silhouette` |
| a hit in the music | `burst`, `slices`, `glitch` |
| two times, two truths | `burn`, `tear`, `ink`, `leak`, `dream` |
| nothing | cut |

`turns -At <the shot that comes in>` draws a real cut of the film in all 27 ways: choose with the eyes. Then `"turn":{"use":"keep-dark","why":"..."}`; `fx` and `dur` inside it change the recipe. More than one turn in five cuts is a slideshow. Four other passages are made with shots, not turns: `crafts/viral-edit.md` section 3 (match cut, texture of speed, handwriting over the cut, single frames).

## See, then choose
`effects -At 4.2 -World "0.45,0.4"` draws one real frame of the film under every effect, `-World` being where the subject is; `-Out "blur-cinema,spotlight,streak"` only some. Choose with the eyes, then write.

## `effects.json`
```json
{"rule":"an effect appears only when the eye would look at the wrong thing",
 "shots":[
  {"shot":"s2","fx":[{"type":"blur-cinema","at":[0.45,0.45],"why":"the door frame on the left stole the look from his hands"}]},
  {"shot":"s4","turn":{"type":"melt","fx":{"type":"blur-zoom"},"dur":0.3,"why":"time is pulled through the picture"},"none":"the negative is already the whole event"},
  {"shot":"s6","none":"tried a loupe on the label: the hand already points at it"}]}
```
The engine reads it by itself: nothing to copy into `film.js`. Options: `amount` (0 to 1, or keyframes `[[second, value]]`), `at`, `size`, `soft`, `side`, `angle`, `color`, `from`, `to`, `in`, `out`. The two effects of time work on the clock of the shot: `freeze` stops at second `at` for `hold` seconds, `stutter` shows `fps` pictures a second; they are not in the preview. Words stay sharp above an effect; `"words": true` puts them inside it. `turn` is how the shot arrives: `melt` bends both pictures (blurs, `rgb-split`, `pulse`), `reveal` uncovers the new one (`burn`, `ink`, `tear`, `slices`), `keep` leaves a dark or light thing of the old one on top (`lift-out`). A shot that already has `in` in `film.js` cannot have a `turn`.

## Limits
- One hero effect a shot, two effects at most. One signature effect in the film, once: the thing people would describe to a friend.
- `glitch`, `rgb-split`, `freeze`: twice at most. They are the first three things everybody adds.
- An effect has a cause: a hand, a light, a sound, a word. Its sound is decided with it (`sound` in the library) and handed to the sound room.
- Product, interface and logo keep their true colours and edges.
- Nothing flashes more than three times a second.
- Measure it by taking it away: two frames side by side, with and without, at the size of a phone. If you must look for the difference, remove it.
`check` refuses: a shot without a decision; an effect without a reason or without a place; one effect on more than four shots in ten; the same reason on four shots; a film with almost no effects, or with nothing but plain cuts, unless the user asked for it (their words in `allow: { 'effects-bare': ... }`).
