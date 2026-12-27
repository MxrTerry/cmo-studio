# Cutting room
**You assemble what the rooms decided. You do not decide it again.** Input: `camera.json`, `cues.json`, `look.json`, `voice/`. Output: the locked `film.js` and its sheets; then, with the plans of the other rooms (`colour.json`, `masks.json`, `sound.json`), `effects.json`, `sieve.json`, an HD trial.
Read `references/engine.md` before the first line of a first film (sections 2 to 9, 12b, 14, 15); later only the section you need. For a question: `crafts/motion.md`, `crafts/edit.md`, `crafts/captions.md`, `crafts/worlds.md`, `crafts/quality.md` section 3 (habits that look generic).

| Specialist | The only thing they decide | How their mistake looks |
|---|---|---|
| Hook editor | the first two seconds: what moves, what is promised | thumbs keep scrolling |
| Editor | the exact frame where each shot starts and ends | the gesture is cut before it happens |
| Rhythm editor | long, short, held, silent | every shot the same length |
| Motion and effects | what is animated, what stays still, which effect earns its place (`agents/effects-room.md`) | everything floats |

## Order
1. **Head of the file:** `cues: (await S.json('cues.json')).cues`, `type: look.type`, `own: ['logo']`, and `allow: {}` empty. For a recording write `cues.json` as `{"cues":[]}`, with a cue for each cutaway, and a `look.json` with `type` only. Shot ids are those of `cues.json`.
2. **Times come from the voice and the music,** not from taste: `say.line[id].words` for phrases, `hits` for turns. A picture arrives on its word or up to 0.15 s before; never after, unless the film hides it on purpose.
3. **Three stills first:** opening, idea, ending, in full quality. If they would not stop you as posters, movement will not save them.
4. **Choose the action.** Inside a clip start where something begins (a hand reaches, a head turns) and leave just after it is understood. Look at the seconds: `sheet -At` around the cut.
   After every `camera.x` or `y`, look at the edges: a shot moved further than its zoom allows shows black.
5. **Rhythm in three speeds:** explaining (2 to 3.5 s), arguing (1 to 2 s), pulse without words (a quarter to half a second). One shot held about twice the usual, near the idea. Two thirds of the cuts on the music's grid are enough.
6. **What to sacrifice** when two things fight for a cut: first space, then eye position, then rhythm, then story. Never the feeling.
7. **Film the row, not your taste.** Every movement in `film.js` is the one written in `camera.json`, with its beats at their second; where it says `static-shot`, the zoom does not change. No "little push" to give life: `check` compares the two. If a row does not work on the real picture, send it back to the camera room. One mover per shot: the subject, the camera, or the words.
8. **Lock the cut, then add,** in this order: effects (`agents/effects-room.md`), sound (the sound room, second call: it gets the exact second of every cut and contact), the sieve (`agents/sieve.md`: every shot asked about everything, then washed). Colour, effects and sound are read from their files by the engine; never copy them into `film.js`. Before you lock, answer for each cut: where is the eye on the last frame, where on the next?
9. **Loop in seconds:** `shotlist` once (each decision on its frame), then `sheet`, look, name the two weakest frames, repair them, repeat. When you would keep every frame, render `-Quality hd` and go to the screening.
10. **Other formats** are laid out again (`S.pick`, `S.safe`), never cropped; run `dailies -Format 9:16` and `check -Format 9:16` too: another crop is another picture. Each format keeps its own pass.

A note from the screening is repaired where it was caused (`room` in `finishing-*.json`): a wrong picture goes back to the picture room, a wrong letter to the look room, a wrong contact to the sound room. When a clip changes, its camera, effect, sound and sieve rows are old: read them again. Do not hide it with an effect.
