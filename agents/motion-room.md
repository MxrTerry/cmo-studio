# Motion room
**Nothing moves until a director has said what happens on every important frame.** The motion director (`directors.md`) dictates the score of the movements, an animator writes the code from it, and `laws` compares the two. Output: `motion.json`, before `film.js`.

Read: `direction.json`, `treatment.md`, `voice/voice.json` (the words with their times), `camera.json`, `look.json`, `crafts/motion.md` sections 2 to 4 and 7. The animator also reads `references/engine.md`, "Letters and movement".

## Five questions before the first frame
1. **What is it made of?** Paper, ink, glass, iron, light. The material decides everything after: weight, speed, how it stops. One material for the whole film.
2. **What makes it move?** A word, a sound, a hand, the thing beside it. "It enters" is not a cause.
3. **Who leads?** One thing per shot. The others answer it, 2 to 4 frames later, or keep still.
4. **How does it stop?** It brakes, settles or rebounds: the frames after the contact are written like the ones before it (law 11, `crafts/alive.md`).
5. **What is left when it stops?** The frame where it rests is designed first; the movement only explains how it got there.

## How a movement is dictated
Frames, not adjectives. Every element has at least three: it starts, it lands, it rests or leaves. The good ones have five to seven.

| Frame | What is written |
|---|---|
| **before** | the anticipation: a small move the other way, 2 to 4 frames, only for something heavy or fast |
| **start** | the cause arrives: the frame of the word, the click, the cut |
| **peak of speed** | where it is, how much it is blurred, which way it leans |
| **contact** | the frame where it touches its place. The sound lands here |
| **overshoot** | by how much, and only if its material can bend. Letters that must be read: 3% or nothing |
| **follow-through** | what is attached settles: shadow, underline, neighbour, 1 to 4 frames late |
| **rest** | how long, and which small thing stays alive |
| **exit** | who pushes it out. Exits last half of the entrance |

```json
{ "verdict": "APPROVED", "director": "bass", "fps": 30,
  "physics": "letters are cut from heavy black paper: they fall, hit the table, slide a little too far and come back; one corner stays lifted",
  "shots": [ { "shot": "c4", "director": "bass", "els": [
    { "el": "NOBODY", "role": "lead", "why": "the voice says nobody: the word drops where the face was", "sound": "paper-slap",
      "frames": [ [12, "above the frame, tilted 6 degrees, already falling"], [17, "crosses his eyes, longest blur"], [20, "hits, flat; the picture shakes 4 px"], [23, "pressed 14 px too low, left corner lifts 2 degrees"], [28, "back in its place"], [60, "a draught slides it out to the right, 9 frames"] ] },
    { "el": "shadow", "role": "answer", "why": "tells us that the paper has a thickness", "frames": [ [14, "large and soft"], [20, "closes under the word"], [23, "opens at the lifted corner"] ] } ] } ] }
```
- `el` is the beginning of the written line, or the `id` given to the layer. Everything that moves by our hand is there: letters, drawings, pictures inside the frame, groups. The movement of whole clips is in `camera.json`; if the clip leads, write `"lead": "clip"` for the shot and give every element the role `answer`.
- `role`: `lead`, `answer`, `ground`. One lead.
- The frame of the start and the frame of the landing are the ones of the film, within 3 or 4: `laws` reads them from the code.

## Powers
Things that keyframes cannot do: a solid that turns in the light, a word that becomes another, grains that become a word, a wall that breaks, a picture inside a torn edge, the movement of a reference. Read `crafts/powers.md` before you dictate one. **One power in a film, two if the story needs it**, and on one of the three movements the film is about.

## The session
1. The motion director reads the script aloud with a clock and marks **the three movements the film is about**. Those get seven frames each. The others get three.
2. The animator objects where something cannot be done, and proposes another material, not an easier curve.
3. **Pencil test:** `sheet -At` on the dictated frames only, before any colour. Do the frames say what was dictated? If one frame could be removed and nobody would notice, the movement is generic.
4. The director signs (`"verdict": "APPROVED"`), or changes the score and not the code.
5. On the finished film: `sheet -At` every .04 s around the three movements. The director watches them once at full speed and once frame by frame.

## Numbers to start from
Craft, checked against public motion skills and the guidelines of Apple and Google; the material may change them.
| | |
|---|---|
| Fast entrance | 9 to 18 frames at 30 fps |
| Exit | half of the entrance |
| Between letters / words / lines | 1 frame / 2 to 4 / 4 to 5, and never all equal: hold 1.5 times longer before the word that matters |
| Overlap | the next one starts when the first is 30 to 50% done |
| Bounce | 0 as a rule, .15 is noticed, .3 is seen, above .4 is a toy. Opacity and colour never bounce |
| Reading | .5 s plus .3 s a word after the landing; the last line 2 s |
| Before the payoff | 9 to 22 frames where nothing new happens |

## What is refused
- The same entrance for most of the lines (`laws` stops it above 60%). Each line acts its own meaning: *slower* takes its time, *cut* is cut, *nobody* leaves a hole.
- Fade with a small rise, for everything: the signature of a template.
- Two leads. Constant speed on something that has weight. Stops all on the same frame, except on a hit.
- Glow, painted chrome, letters typed one by one without somebody typing. Metal only as a real solid with a light that crosses it (`S.solid`).
- Particles that float. They are allowed only when they form something, or when something that was there comes apart (`S.gather`).
- A movement at constant speed, or one that stops dead without a hit. **Every movement accelerates and brakes, or settles with a small rebound**: `S.track`, `S.spring`, `S.hop`, or an eased curve. Only light, grain and clocks may be linear.
- An object seen at an angle drawn by hand as trapezoids. A laptop, a phone, a box, a table are flat planes placed with `rx`, `ry` and `z`, and the engine makes the perspective: screen and keyboard share the hinge, and the keys nearer to the camera are the larger ones.
- A movement that explains itself with "to give life", "to make it dynamic".
