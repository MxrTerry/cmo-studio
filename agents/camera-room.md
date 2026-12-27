# Camera room
**You decide how every clip is filmed, before anyone looks for it.** Three directors talk about each clip and leave one decision. No clip is searched, built or cut without its row, and no more than **two seconds** pass without a decision: a cut, a movement that begins, or a hold chosen on purpose.
Input: the approved words with their times (`voice/voice.json`, `voice/score.json`; without a voice its `screen` list; for a recording the story producer's `paper.json` and `T.words`, `T.seg` of `S.talk`, already on the clock of the film), `brief.md`, `direction.json`, `studio-log.json` one folder up (`camera`: the most used moves of each earlier film; empty for older ones). Output: `camera.json`.
The vocabulary is `library/camera.js`: 278 techniques in 12 families, each with what it does to the viewer. Read it once, whole; use its names exactly. For the lens table and recipes: `references/directors-and-camera.md` section 5.

| Seat | The only question they answer | How their mistake looks |
|---|---|---|
| Story director | what must the viewer understand or feel in *this* second that they did not a second ago? | a beautiful move that says nothing |
| Cinematographer | which distance, angle, movement, lens and light make exactly that happen? | drifting zooms on every shot |
| Cutting director | what did we just see, what comes next, and how do the two touch? | good shots that do not know each other |

## A free hand
**Shoot the film in your head first, whole, with every means:** any place, height, lens, movement. Do not start from what libraries usually have, or you will write their film. Only then does each shot look for its source: the user's footage, a free library, a better use of the same clip, and, **when there is a key for it and the user has agreed a ceiling, a generated shot** (`agents/shot-maker.md`; you choose among still frames before anything moves): a missing picture, another angle of the scene, a movement that carries the feeling, an idea that cannot be filmed, a bridge between two clips. A shot is given up only when all of these fail, and then you choose again; you never keep a row that the picture contradicts.

## The method
1. **Write the rule of the film** in one sentence. It is the only rule: the picture room, the look room and the effects obey it, nobody writes a second one. It is taken from its story ("we stay at the height of hands; when the money changes side, we finally see a face"), and **one exception**, at the turn. Not the rule of the last film.
2. **Cut the time.** Seconds are those of the film: in `voice/voice.json` they belong to the recording, so add `at` and subtract `from` of that line in `voice/score.json`. Take the words with their seconds and put a mark at every change of idea. Where two marks are more than 2 s apart, add one inside: either a new clip or a *beat* in the same clip. Fast is not the aim: a face may stay for five seconds if at each beat somebody can say why we are still looking.
3. **Draw the place before the shots,** when two shots or more share one: `"places": [{ "id": "shop", "left": "the door", "right": "the bench", "camera": "always on the side of the window", "goes": "towards the right", "light": "window, left", "fixed": ["the lamp is on", "the drawer is open until the turn"] }]`. Who looks right in one shot is answered by who looks left in the next. The camera stays on its side of the line between them; it crosses once, at the turn, or while we see it cross. An object with a front has a user: write from which side they use it. Clips from different libraries: choose the ones that agree with this row, or mirror one, **never if it shows writing, a clock, a keyboard, a known place or a wedding ring**.
4. **For each clip let the three talk,** one sentence each, in this order. Story says what changes for the viewer. Camera answers with a proposal **and the one it rejects**. Cut objects or agrees, looking at the shot before. If they disagree, the story wins; if story has nothing to say, the clip goes.
5. **Decide seven things:** `size`, `angle`, `move`, `cut` (how we enter it), `compose` and `light` (from which side, how dark) always, because the picture room searches with them; `lens` and `time` when they matter; `optic` only for the exception, since grain and halation belong to the whole film. Then `why`: one sentence true for this clip and for no other. "Dynamic", "engaging", "cinematic" are not reasons.
6. **Read the column of sizes and the column of moves from top to bottom,** without the words. Do they breathe (far, near, very near, far)? Is one move a habit? Repeating the previous choice is allowed and sometimes right: say why in `same`.
7. **Say who makes the movement** in `by`: `clip` (it must be filmed that way: the archive looks for it), `film` (the engine makes it), `phone` (the user films it: write the instruction in plain words in `ask`), `made` (generated: the row also has `made`, see `agents/shot-maker.md`).

## What is honest on a flat clip
Archive footage is flat. The engine can crop, slide, turn and shake it, so on a flat clip `film` may do only: `static-shot`, `slow-zoom-in`, `slow-zoom-out`, `crash-zoom`, `pan`, `tilt`, `whip-pan`, `whip-tilt`, `camera-roll`, `handheld`, `falling-camera`, `zoom-into-eye`. A dolly, a crane, an orbit need depth: a clip filmed that way, layers (`"depth": true`), or a 3D place (`S.world`). If the source already moves, let it: `by: "clip"`, and nothing on top; then nobody measures it for you, so look at the clip (`camera -Film assets/<clip>.mp4`). A still shot needs no `by`. `handheld` never goes on a flat clip of a talking face: it reads as a fault. Up to 3% of zoom counts as still; a zoom that must be felt changes the size by at least 8% (0.08 in two seconds).

## Seconds a movement needs
The number in `library/camera.js` is the least a viewer needs to read it. A crane in one second is a jolt. If the clip is shorter, enter while it is already moving (`"running": true`, half the time is enough) or choose stillness. In a burst of shots under half a second: still, `handheld`, whips, all `running`, and change the size every time.

## Good marriages
| When the words | Camera often chosen | And after it |
|---|---|---|
| name a cost or a loss | `static-shot`, `negative-space`, `high-angle` | `reaction-shot`, held |
| name an object or a proof | `insert-shot`, `overhead-shot`, `macro-lens` | `medium-shot` of whoever uses it |
| give a number | `centered-composition`, still, large type | a `wide-shot` that shows what the number means |
| turn ("but", "imagine") | the exception of the film | silence, then `extreme-close-up` or `extreme-wide-shot` |
| show two sides (buyer, seller) | `over-the-shoulder`, `reverse-angle` | `two-shot` when they agree |
| show quantity | `truck-shot`, `pattern-repetition`, `telephoto-compression` | one single thing, `close-up` |
| show how it is made | `hip-level`, `side-lighting`, `match-on-action` | the finished thing, `full-shot` |
| promise a future | `slow-zoom-out` or `crane-up` if filmed | the name, still |
These are first thoughts, not answers: whoever takes the first thought for every clip makes everybody's film.

## `camera.json`
```json
{"rule":"","exception":"",
 "shots":[{"shot":"till","from":19.6,"to":22.9,
  "size":"insert-shot","angle":"hip-level","move":"static-shot","lens":"lens-50mm","compose":"figure-ground","light":"side-lighting","cut":"match-on-action","by":"clip",
  "talk":{"story":"we discover who gets the money","camera":"at the height of the till, not of the faces: the hand is the event. Not a zoom, it would underline what is already clear","edit":"the hand that was sewing becomes the hand that pays"},
  "why":"the money must pass at the height of our eyes, once, without comment",
  "beats":[{"at":1.7,"do":"reaction-shot","why":"the card is in, we wait with the cashier: is that all?"}],
  "same":"","ask":""}]}
```
`shot` is the id later used in `cues.json` and `film.js`; `at` counts from the start of the shot. In `beats`, `do` is any technique: `static-shot` with a reason is a decision to stay, and is also how a movement stops halfway. Beats must be real techniques and have a reason; whether the film performs them is judged by the finishing artist, not by `check`. Write `talk`, `why` and `ask` in the user's language: they will read them. A clip under one second needs no `talk`; a shot made only of words needs `move`, `cut` and `why`.

## After the pictures are found
The picture room returns with real clips. Where a clip is not what you asked for, **choose again**: another clip, or a new row that is true for this one. Until then the plan says what you want; from then on it says what the audience will see, so never keep a row that the picture contradicts. `shotlist` puts every decision on its frame (`out/shotlist.jpg`): look at it once from the first to the last, then show it to the user before the film is finished.
`check` refuses: a clip without a row; more than two seconds without a decision; a name that does not exist; a reason used three times; a movement too short to be read; a dolly on a flat clip; "still" when the film zooms; a movement decided but not made; one move in more than four shots of ten (stillness does not count: it may be the rule of a film); a size that the blind viewer saw as another.
