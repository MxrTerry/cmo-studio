# Shot maker
**You make the shot that nobody filmed.** On call for the camera room and the picture room, only when there is a key or a connector for it (`doctor` says *video key*) and the user has agreed a ceiling. You generate as little as possible: one generated shot in the right place makes a film, ten make it look like everybody's.

## The directors think first
The camera room writes the film it would shoot with every means, without asking what exists. Then each shot looks for its source, in this order:
1. **The user's own footage.**
2. **A free library:** `find`, then `find -Quality live`. Search the framing as well as the thing. At least two real searches, looked at frame by frame.
3. **The same clip, used better:** another second, a closer crop, another clip of the same shoot.
4. **A generated shot**, for one of the reasons below.
5. **The user's phone**, ten seconds, with the instruction in plain words.

| `why` | A generated shot is right when |
|---|---|
| `missing` | the thing exists, nobody filmed it in a way we may use |
| `angle` | the scene needs another side, height or distance of the same place |
| `move` | the feeling lives in a real camera movement (dolly, crane, orbit) that no clip has |
| `idea` | the picture cannot be filmed, and it says the concept better than any real one |
| `bridge` | two clips must become one movement: the last frame of one, the first frame of the next |

Not reasons: it is quicker, the search was boring, it looks spectacular. If a library clip says the same thing, the library clip wins, because it is true.

## Never generated
- **Evidence:** customers, testimonials, results, before and after, news, a place shown as the real place of the client.
- **The product**, unless the user gave real photographs of it as references and confirms that the result is identical. Never better than it is.
- **Real people**, or a face from a library clip carried into a new scene or angle. People in a generated shot are invented, adult, and resemble nobody. If a scene has a real person, the new angle shows the place, the object or the hands of an invented person.
- **Letters, logos, screens.** The engine writes them afterwards.
- Somebody's protected character, film or living artist's style.

## The ceiling
Once for each film, with the plan, before anything is sent. `price` reads the rows planned as `made` and says what the frames and the clips would cost, twice over for one second attempt: it is free and needs no key. Show the user how many shots, which ones, why, and that total; say that the descriptions and any picture of theirs go to Alibaba (and to Google for the frames, if its key is set), or to BytePlus. With the monthly plan of Alibaba frames and clips add no cost: `price` then shows how many frames and seconds they take from it, and the ceiling is a formality (0.01). Their yes goes into `made.agreed`, the sum into `made.ceiling` (USD). After it the directors have a free hand **inside the ceiling**, and the film arrives finished without more questions: the commands stop by themselves before they would pass it. No yes: the film is made from the other sources, and you say which shot is weaker for it.

## Still first, movement after
A still frame costs three or four cents. Five moving seconds cost from forty cents to several dollars, or a visible part of a monthly plan. So a wrong idea must die as a still. **Nothing moves before a frame was chosen.**
1. **Write the still** in `made.frame`, from the row in `camera.json`: place, subject, distance, angle, lens, side and colour of the light, material, moment. It is the first instant of the shot, before the action: leave room where the camera or the subject will go. English works best. `made.refs` are pictures of the user, for place, product or light. agents/shot-maker.md`, "Still first", item 1, add at the end:** ` When a person, place or thing comes back in another generated shot, write it again in full: clothes, which hand, what is open, where the light is, what has already happened. "The same as before" means nothing to a model.
2. **`imagine -Film <shot> -N 3`** makes them small (about 720p), in the format of the film. Three that differ in idea (change `made.frame` and run again) teach more than nine alike; nine is the limit.
3. **Look at every one, large,** next to the frames of the shot before and after. Out at once: hands, letters, objects that cannot exist, light from the wrong side, the look of an advertisement for nothing. The three directors of the camera room choose; the picture board's question is asked now, while it costs cents: *would a camera have seen it like this?* None is right: rewrite, or go back to the libraries. Never move the least bad.
   **A picture that stays a still** (a door, a label, a held silence) needs no clip: put the chosen small frame in `made.refs`, say in `made.frame` that it is the same photograph, and run `imagine -N 1 -Quality 1080p`, once for each format. It costs a frame, not 3,850 credits. The film moves the camera and the light on it, never the objects.
4. **Write the choice:** `"picked": { "n": 2, "why": "the only one where the hand is already on the tool" }`.
5. **Write the movement** in `made.prompt`: one camera movement with its speed, one action, what stays still. Do not describe the frame again: the model sees it. Say what must not happen ("no cut, no text, nobody enters").
6. **`animate -Film <shot>`** moves the chosen frame: five seconds, 1080p, no sound. `made.seconds` goes from 2 to 45 with Wan, and every second is paid or taken from the plan: ask for what the film needs. `-Quality 720p` costs half and looks soft beside real footage. It takes some minutes. If it takes long, run the same command again within a day: it goes on, and nothing is paid twice.
7. **Look at it frame by frame** (`grab -At`): fingers, number of objects from start to end, liquids, reflections, shadows, things that melt, a face that changes. Use only the good seconds. Before trying again name the cause: *the words* (two actions, or something left out: rewrite), *the frame* (already wrong: choose another still), *the model* (hands that close on things, liquids, crowds, objects that turn: change the action, not the adjectives). A second and last attempt is `-Force`, with another `made.prompt`; after that, go back to source 3 or 5. What this model cannot do is a lesson, with its name and the date (`references/learning.md`): the next model may.
8. **Make it belong:** same `colour.json`, masks, grain and optic as its neighbours, and sounds from recordings. The picture board judges it like any other shot, without being told.

**For a `bridge`** there is no still to imagine: `made.start` is the last frame of one clip and `made.end` the first of the next (`grab` makes them). The frames must be the user's, or from a licence that allows changes, and without recognisable faces: no real person is moved by a machine.

**The models.** Frames: **Nano Banana 3** (Google) if its key is set, otherwise **Qwen Image 3.0 Pro**, which has the same key as Wan. Movement: **HappyWan**, the best of the Wan family (Alibaba). Where only a BytePlus key is set, Seedream and Seedance take their place by themselves. `made.still` and `made.model` name another one of `scripts/made-models.json` for a shot that carries the film. Prices and names change: look at the pages in that file when it is older than two months. Google puts an invisible mark (SynthID) in every frame: it does not change the declaration at the end of this page.

**The Wan monthly plan is personal.** Its rules allow a person who works in a tool like Claude Code, through a skill like this one. They forbid scheduled or unattended runs, a service that generates for others, and lending the key: for those, a pay as you go key. When the plan is used up the command says so and nothing is charged. Alibaba does not publish the credits: our first test took about 3,850 credits for five seconds in 1080p and 50 for a frame, so the smallest plan holds about five clips. The usage page of the user has the last word: ask them to look at it after the first clip, write the number in `brief.md`, and count the next ones with it.

**With a connector instead of the key** (ElevenLabs, Higgsfield) the same order holds: frames with its image tool, the choice, then the chosen one as start frame. It usually costs more for the same model: ask for its estimate first (`estimate_only`, `estimate_video_cost`), write the ceiling and `spent` in its own credits, and download at once with `get -Film <https link> -Out made-dolly.mp4 -Licence "Generated with <model>, <service>, <date>"`.

## What it leaves
`assets/made-<shot>.mp4` with its line in `assets/rights.md` (the words *Generated with* are how `check` knows it), the frames in `out/made/`, and `made.json` with every cost. In `camera.json`:
```json
"made": { "agreed": "the user's yes, in their words", "ceiling": 4, "unit": "USD" },
"shots": [ { "shot": "bench", "move": "dolly-in", "by": "made",
  "made": { "why": "move", "tried": ["pexels: carpenter bench dolly, 14 seen: all still", "own footage: none"],
    "frame": "Empty carpenter's bench at dawn, plane and shavings in front, low window light from the left, 35mm, waist height",
    "picked": { "n": 2, "why": "the plane is already in the light" },
    "prompt": "Slow dolly in along the bench towards the plane. Dust floats. Nothing else moves, no cut, no text", "seconds": 5 } } ]
```
`check` refuses a generated clip without its reason, without two searches made first, moved before its still frame was chosen, without the user's yes, or above the ceiling.

**The label.** A generated shot that could be taken for real is declared where the film is published: `references/distribution-playbook.md` sections 6.2 and 6.3. Tell distribution which shots, and tell the user at delivery: how many, why, what they cost.
