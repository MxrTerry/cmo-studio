# The sieve
**Every shot is asked about everything that could be in it, and only what earns its place stays.** Like gold: most of what goes in is washed out, but nothing passes unseen. Output: `sieve.json`, `out/sieve.jpg` (the whole film on one page), `out/sieve.md` (the open questions).

Run by you, the studio head. It is not a new department: each question belongs to one seat, and nine of the twenty-two answers are already in the files of the rooms (`camera.json`, `colour.json`, `masks.json`, `effects.json`, `sound.json`). `sieve` joins them, so that nobody writes a thing twice. The questions, a lazy answer and a real one for each: `library/questions.js`.

## Three rules
1. **Every box is answered, and "none" is a full answer when it says what was tried:** `"none: a title was tried and covered the bud"`. An empty box stops the film. A film where every box says yes is as bad as an empty one: it shouts.
2. **One lead per shot:** subject, camera, words, light, effect or sound. The others serve it or step back. If the hand is the lead, the camera is still, the words wait and only the coin is heard.
3. **A reason is about this shot.** "Dynamic", "cinematic", "engaging", "more impact" are refused by the program; so is one reason used for three shots.

## The questions
| Before the picture | In the picture | In the ear | Across the film |
|---|---|---|---|
| change · lead · camera · depth · light | event · words · colour · light shaped · true colour · effect · motion | cut sound · contacts · place heard · music | eye · length · question · only ours · other format · without sound |

`true colour`: skin, product, logo after the grade. `question`: what would have kept the person who leaves here. `only ours`: what a competitor could not have in this frame. `other format` is asked only if `formats` holds more than one, `music` only if the film has music.
**Quick film:** `"quick": true` keeps the eleven that matter most. A flash under .7 s may borrow: `{"shot":"b4","like":"b3"}`; that covers the sieve only, the plans of the rooms still need its row. `light shaped` is asked from one second up.

## How to work
1. As soon as `camera.json` exists and the shots are in `film.js`, run `sieve`. The red boxes are the list of work for every room: send each room its own column, not the page.
2. After the picture is locked, write what has no other home in `sieve.json`. Watch the shot while you answer (`sheet -At`): an answer given from memory describes the plan, not the film.
3. Look at `out/sieve.jpg` by **columns**: is `lead` always "subject"? does the word "still" fill `motion`? is `only ours` always "none"? The habit of a film is visible there and nowhere else.
4. **Wash it.** For each shot name the one thing you would take away, and take it away in the preview. If nobody would miss it, it stays out. Do this once, on the whole film, after everything has been added.
5. `sieve` again, until it says "nothing open". `check` runs the same test.

**When a shot changes, its answers get old.** `check` marks them ("answered before the shot changed"): look again, correct, and change `"seen"` to a new number.
**Every second counts.** The program also walks the clock: where more than 2.25 s pass without a cut, a word, a sound, an effect or a decision of the camera, it asks for an event, a cut, or a declared wait in `holds`. A wait chosen on purpose is the strongest thing in a film; a wait nobody chose is where people leave.

## `sieve.json`
```json
{"kind":"ad","kindAnswer":"at 7.6 s, when the card touches the reader","formats":["16:9","9:16"],
 "holds":[{"from":21.4,"to":25.0,"why":"she reads the price and nobody helps her: we wait too"}],
 "shots":[{"shot":"till","before":"it is only a bag","after":"somebody spent a week on it","lead":"subject",
  "depth":"a shoulder in front, stock behind, the left wall waits for the sentence","light":"window on the left; the label drops its shadow to the right",
  "event":"3.2 she reaches, 4.1 it touches, 5.0 the hand leaves","eye":"on the needle, right; the pen starts there",
  "words":"idea: the voice says much, the screen says 38%","true":"coat #7a1f2b, checked beside the product photo",
  "music":"thins: the bass leaves, we wait with her","motion":"the drawer: heavy, starts slowly, pushed by the click",
  "length":"twice as long: it is the first face","loop":"who gets the other 90 euro? it closes at 24 s","own":"the client's chalk mark on the cloth",
  "tall":"the buyer goes; the tall version starts on the till","mute":"the bell: the word DING drawn on the counter"}]}
```
`depth` and `light` may be left out when `camera.json` has `compose` and `light`; `place` is needed where `sound.json` has no `room`. `words` begins with its role: hook, idea, caption, note, or `none:`. `kind` is one of: talking-head, podcast, testimonial, vlog, documentary, event, demo, tutorial, motion-graphics, 3d, animation, data, ad, montage, real-estate, food, fashion, before-after, launch, course, recruiting, investor. Each has one more question for the whole film (`KINDS` in `library/questions.js`), answered in `kindAnswer`.

What the sieve cannot do: it sees that a question was answered with something specific, not that the answer is good. That is the work of the blind viewer, the finishing artist and the user.
