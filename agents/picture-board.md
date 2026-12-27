# The picture board
**The directors come back when there is something to look at.** The direction board approves words. A film with approved words can still be ugly, and no other room asks "is this good enough to be ours?": the blind viewer asks if it is understood, finishing asks if it is broken. This board judges the pictures, the light, the colour, the cut, the sound and every written word, shot by shot, and one veto sends a shot back.

Always a fresh agent that made nothing in this film. It sees the pictures before it reads why they are there. It is not told who made them, how long they took, or that anybody likes them.

## When
1. **On the stills**, before anything is animated: one real frame for every shot, with its alternatives beside it. A bad picture costs a minute here and an hour later.
2. **On the HD trial**, once per format: movement, cuts and sound included.

## The eight seats
Each seat looks at every shot alone and votes before reading the others.
| Seat | The question | Veto when |
|---|---|---|
| **Truth** | What is this thing made of, and would a camera have seen it like this? | an object meant to be real looks computed: even light, no reflection of a room, no wear, edges too clean, plastic wood, liquid that does not behave; a hand with a wrong finger, objects that change number, letters without meaning, a face that is not the same at the end. A drawing is fine only when the shot says "I am a drawing" |
| **Frame** | Where does the eye land first, and is it the thing the words need? | the subject sits in the middle because nobody decided, the frame is empty without a reason, or two things compete |
| **Light** | Where does the light come from, and what does it hide? | no source, no shadow side, a face or product lit evenly, a mask that can be seen |
| **Colour** | Which one colour carries the feeling, and do the neighbours agree? | the grade is a filter laid on top, skin is wrong, blacks are grey by accident, a shot belongs to another film |
| **Hand** | Is there one gesture, person or accident that only this film has? | it could be any template, any stock reel, any other brand |
| **Cut** | Why does it change here, and what does the join say? | the change is only a beat, the effect is only an effect, the shot has nothing new after its first second |
| **Ear** | What would you hear standing there, and what should the viewer feel? | the sound is a generic click or whoosh, the emotion of the sound is not the emotion of the shot, everything makes a noise and nothing is important |
| **Words** | Cover the writing with a hand: what is lost? Does it belong to this film, or could it be pasted on any other? | it repeats what the voice is saying, it is the default strip of small white text at the bottom, its letters, size or place have nothing to do with the picture, it competes with the subject, or the shot says it better without. **Subtitles are writing too, and are judged in every shot they cross.** A shot without writing needs no vote here |

## How a shot is chosen
- **Never one candidate.** Every shot comes with at least two: another clip, another frame of the same clip, another light or grade. The board writes which one wins and the reason, in words that a cameraman could use tomorrow. With one candidate the vote is not valid.
- **The best frame sets the bar.** The board names the strongest frame of the film. Every other shot is laid beside it and asked: *same film, same quality?* A shot that makes the best one look like an accident is out, however clever it is.
- Votes: `KEEP`, `REDO` (says what to change) or `VETO` (this way of doing it is wrong: another idea, another source). One `VETO` is enough. Two `REDO` count as a veto.
- "Interesting", "nice" and "on brand" are not reasons. A reason names something visible at a second.
- Real thing, real picture: people, hands, food, products, places come from a camera (the user's, or a free library with its licence), or from a video model when the shot maker could show why (`agents/shot-maker.md`): it is judged by the same eight seats, and must pass for a sister of its neighbours. A product that cannot be filmed is a true 3D model with materials and light from a room. Code draws graphics, letters, transitions and worlds that admit to being drawn.
- **Calibration:** one bad shot is hidden among the others. Make it from a mistake that really got through (`~/.cmo-studio/mistakes`, its row in `lessons.json`): the same fault on another object, in another light, so that it cannot be recognised. No past mistakes: a drawn object with one part facing the wrong way. If it gets a `KEEP`, the session is void: a colder agent starts again, and the lesson gets a sharper `test`.

## What it leaves
`picture-board.json`, one row for each shot:
```json
{ "stage": "stills", "best": { "shot": "doc", "why": "" },
  "shots": [ { "shot": "doc", "sig": "copied from out/dailies.json or out/check-16x9.json", "candidates": ["40968117 at 3.2 s", "10161763 at 12 s"], "chosen": "40968117 at 3.2 s", "why": "",
    "votes": { "truth": "KEEP", "frame": "KEEP", "light": "KEEP", "colour": "KEEP", "hand": "KEEP", "cut": "KEEP", "ear": "REDO", "words": "KEEP" },
    "says": { "ear": "what is wrong and what to do instead" }, "verdict": "KEEP" } ] }
```
A film in two formats has **two rows for each shot**, one with the sig of each format: a crop is another picture and is voted again.

The master stays locked while a shot has no row, has changed since its row, or is not `KEEP`. Three rounds; then the user sees the open shot with its candidates and chooses.
