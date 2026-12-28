# The idea machine: from a goal to a film

Read this when a film, ad or post needs an idea. It turns a brief into three storyboards, lets a simulated audience reject the weak ones, and renders the winner. The tool lives in `visual-machine/`.

The core belief: **visuals are sorted by how they work, not by how they look.** A minimal poster and a chaotic collage can do the same job in the viewer's head. "Make it surreal" is a look. "Leave a gap the viewer closes" is an idea. Choose the idea first and the look second, because a look with no idea is what makes work feel generic.

## The four jobs

| Operation | What it does | Use it when |
|---|---|---|
| Differentiate | Makes one thing stand out | They are not looking, or cannot tell you apart |
| Group | Makes things belong together | They see pieces and miss the system |
| Sequence | Controls what comes first, next, last | There is a process, a change or a priority |
| Infer | Leaves a gap the viewer closes | You want them to feel clever, remember, and pass it on |

Each operation runs through channels (feature, grouping, space, social, semantic, cultural, time) to 48 techniques. `visual-machine/taxonomy.js` holds, for each: what happens in the viewer, when to use it, controls, camera, sound, what to avoid, references, evidence level, risk. Search that file by technique id instead of reading it all.

## The seven steps

Do them in order. Each step limits the next one, and that is what keeps the film about one thing.

**1. Goal.** Pick one: `spread`, `followers`, `launch`, `leads`, `trust`. Then write the change in belief as two sentences in the viewer's own voice: "I need to post more" becomes "I need one idea worth looking at". If you cannot write both, you do not have a brief yet. Ask, or infer from the website and say you inferred it.

**2. Difference.** Look at 5-10 recent pieces from direct competitors. Note the shared look, the shared first shot and the shared claim. Put them in `category.styles` and `category.techniques` so the planner avoids them. Break one shared code, not all: break everything and nobody knows what is being sold.

**3. Visual idea.** Ask what must change in the viewer's head and pick the operation from the table. Then find one motif, a single object or shape that can carry the whole film. In the sample film it is an eye: seen too close, then alone, then inside a clock, then as the brand. A motif is what separates a film from a list of nice shots.

**4. Style.** One of the 10 in `styles.js`, or a new one built from the brand. A second style is allowed only when it means something, such as dark for before and bright for after.

**5. Psychology.** For the hook and the turn, state the mechanism in one sentence and its evidence level. "It looks cool" is not a mechanism. Anything marked `craft` is good practice, not science, so do not sell it to the user as science.

**6. Structure.** Hook, tension, turn, how it works, proof, last line. Use at least three of the four operations, and never the same one three times in a row: the viewer would be doing the same mental work over and over. One held silence before the most important line.

**7. Film.** Contact sheet, fix, audience, fix, render.

## How the agents use it

| Agent | Owns | Hands over |
|---|---|---|
| Strategist | Steps 1-2 | `brief.json` |
| Storyteller | The words. Under 7 per shot, spoken language, one accent word marked `*like this*` | `lines` in the brief |
| Director | Steps 3-5. Starts from the three routes and is expected to overrule them | `storyboard.json` |
| Editor A | Rhythm, cuts, sound cues | Timing pass |
| Editor B | Only removes. Which shot can go without losing meaning? | Shorter cut |
| Audience | Rejects weak routes | `audience.json` |

The planner ranks options; it does not have taste. Its routes are a first draft with good reasons attached. The usual improvements a director makes are a motif across shots, a better line, and a surprise the score could not see.

## Commands

Windows, with Chrome or Edge. Nothing to install. Every output goes to `<project>/out/`.

```powershell
powershell -ExecutionPolicy Bypass -File visual-machine\machine.ps1 plan -Project C:\film -File brief.json
powershell -ExecutionPolicy Bypass -File visual-machine\machine.ps1 sheet -Project C:\film -File storyboard.json
powershell -ExecutionPolicy Bypass -File visual-machine\machine.ps1 film -Project C:\film -File storyboard.json -Quality 4k -Out film.mp4
```

`-Quality draft` takes seconds, so use it to judge rhythm. Fonts come from Google Fonts, so the first render needs a connection; the log says which fonts fell back. To let the user explore by hand, open `visual-machine/index.html`: brief, three live routes, map and library.

### brief.json

```json
{"goal":"launch","from":"I need to post more","to":"I need one idea worth looking at","seconds":20,"tone":"neutral",
 "fits":["launch"],"energy":2,"subject":"eye","items":["Goal","Gap","Idea","Film"],"pair":["How it looks","How it works"],
 "strands":["Strategist","Director","Editor"],"number":"48","numberLabel":"techniques",
 "category":{"styles":["acid"],"techniques":["warmcool"]},"used":["popout"],
 "lines":{"hook":"Nobody owes you a *look*","tension":"","reveal":"","mechanism":"","proof":"","resolution":"","cta":""}}
```

`seconds` 12, 20, 30 or 45. `tone` neutral, serious, playful. `energy` 1-3. `used` holds techniques from this brand's last films. `number` must be true and sourced: leave it out if there is none, and the planner will prove the point another way.

### storyboard.json

```json
{"title":"Film","format":"tall","fps":30,"bpm":120,"style":"daylight","mood":"bright","shots":[
 {"beat":"hook","tech":"delayedreveal","dur":2.75,"style":"noir","cam":"none","in":"cut","energy":0.35,
  "snd":["hit","whoosh@1.1"],"content":{"line":"Nobody owes you a *look*","a":"What is this?","subject":"eye"}}]}
```

- `format` tall, wide, square, portrait. `cam` none, push, pull, drift, crane, roll, hand, punch. `in` cut, whip, zoom, wipe, fade.
- `snd` hit, sub, whoosh, riser, tick, pop, snap, chime, type, silence; add `@seconds` to place it inside the shot. `energy` 0-1 sets how full the music is. `mood` "dark" for a minor key.
- `content`: `line`; `a`, `b`, `c` for pairs and strands; `items`; `subject` and `subjectB` (orb, cube, person, walker, stand, doc, phone, key, cup, bulb, bottle, chair, eye, heart, bolt, lock, cursor, house, play, arch); `subjects` for the three strands of `converge`. `image` is a file in the project folder that replaces the subject: a cut-out PNG works best.
- `tech: "endcard"` with `brand` and `cta` closes the film. Put durations on half beats: at 120 bpm, multiples of 0.25 s.
- `music` and `voice: [{"src":"vo.mp3","at":0.4}]` are files in the project folder. The music lowers itself under the voice.

`sheet` and `film` check reading time, text under platform buttons, tiny text and repeated operations. A film with an error is not rendered: fix the storyboard. `-Force` skips the check and should be rare.

**Always look at the contact sheet yourself.** The checks catch arithmetic. They do not catch a boring film.

## The simulated audience

Its job is to find what confuses strangers, and openings nobody stops for, cheaply. It cannot prove that a film will work, so never present its score as a forecast.

There is one panel in this skill: the role file is `agents/audience.md`, the rules are at the end of this page, and `studio score` reads `audience.json`. Show the panel each route's words and its contact sheet, next to an ordinary control. On REWRITE, change the hook or the turn first. After three rewrites the problem is the brief, so return to step 1.

`machine.ps1 audience` exists for a rough look at loose ideas, with its own file format and thresholds. Its result never approves a film.

After publishing, compare real numbers with the panel and write down where it was wrong. That record is worth more than the panel.
## Making it yours

- **New technique:** add an entry to `taxonomy.js` and a function with the same id in `draw.js`. Run `machine.ps1 atlas -Project C:\film -Ids yourid` to see it. Add one only if it works on the viewer differently from the 48. If it only looks different, it is a style.
- **New style:** copy one in `styles.js`. Six colours, three fonts, one way for text to enter.
- **From a reference the user likes:** name the operation, channel and technique before noting the look. Keep the first three, change the look. That is how you learn from work without copying it.

## Limits to be honest about

- Subjects are drawn flat shapes or images you supply. For faces, real places or products in use, bring footage or generated images.
- The scoring weights are a reasoned starting point, not measured results. Adjust them with the brand's own numbers.
- Do not reproduce named works. References are for thinking. Quote only public-domain art, and avoid living people.

## Where it comes from

Sorting visuals by how they work was prompted by a reel by Jason Murray (@jason_swet), who presents a taxonomy of operations, domains, techniques and executions. The names of most techniques are common terms in design, film and perception research. Which technique sits in which channel, the scoring, the motion techniques, the beats, the drawings and the code are ours, so do not attribute them to him. Background: Wagemans et al. 2012 on perceptual grouping (doi 10.1037/a0029333); Phillips and McQuarrie 2004, "Beyond Visual Metaphor"; Sajjacholapunt and Ball 2014 on gaze cues in banners.

# The audience gate (for the team, never for the panel)
**The panel advises; it stops a script only when fewer viewers stop for it than for the ordinary control.** The boards, the laws and `check` keep their vetoes. It costs minutes to rewrite a table and hours to rewrite a film: read its notes before you build.
Why it is no longer a wall: on 28 December 2026 we showed it six reels already published. With the old pass mark (100 points and six conditions) it refused all six, the only one that took off included (70 points). The same film got 75 and 30 from two runs with almost the same words. The share that stops put the best reel first each time. Six reels, one account, panels that knew the brand: a sign, not proof.
The panel must not see what the writers intend. Give it only `panel.md` (the neutral ids and the `seconds | picture | words | sound` tables), the ICP card and the platform: no brief, no idea lines, no opinions. Each run is a new agent that writes its own `panel-run1.json` or `panel-run2.json`.
Collect both runs in `audience.json`: `{"control":"<id>","goal":"spread|memory|leads","ask":"contact|comment","platform":"x|tiktok|shorts|linkedin","panel":[rows]}` and run `score`. **`ask` is what the last line of the film asks for:** an e-mail or a booking (`contact`, also when it is missing), or a word in the comments (`comment`). The five points go to that action: a reel that asked for a comment was once judged on e-mails it never requested, and that line stayed at zero in all six runs. Choose it before the panel runs, never after a bad result, and let the control ask for the same thing. With one run only (quick films) add `"provisional":true`: PROVISIONAL GO is enough there, and the user is told. Points: **lead 5, repost 3, comment 2, like 1**, per 100 viewers. **To pass, at least as many viewers stop as for the control, over both runs.** `score` also writes notes that do not stop anything: under 100 points or 1.5 times the control, under 45% stopping, and, of those who stopped, under 80% understanding, 50% naming the brand or 40% amazed (`surprised`: they have not seen this in another video), a run lost to the control, a leads goal without an ICP lead. A gap of 20 or 40 points between two scripts can be chance.
- **`prediction.json`, before publishing:** `{"film","date","stop","control","order":["best first"],"doubt"}`. At 24 hours put the real numbers beside it in `learnings.md`. After ten films you will know whether the panel is worth its cost.
- **Blind means blind:** helper agents may see the user's notes or the name of this skill in their context. Ask each run to say what it already knew, and write it beside the result.
- **INVALID RUN:** the panel was too kind. Discard the whole run and start a fresh one, colder. Do the same if an agent says it adjusted its rows. Nobody edits a number, and nobody repeats a run because the result was disappointing: decide before the rerun that its result stands, and tell the user about any discarded run.
- **For the team only, never told to the panel:** more than a third of all viewers liking, or two thirds stopping, looks too kind. A panel that knows these limits counts its rows and corrects itself (it happened).
- **REWRITE, or a GO with heavy notes:** use the listed confusions and objections. Change the idea if they did not stop, the words if they did not understand, the offer if they did not act. Keep every round in its own folder (`round-1/`, `round-2/`), always with the same control. Three rounds at most, one if the user has no time. Then show the user the best script, its open problem and any untested improvement, labelled as untested. A script that keeps failing the one condition may still be built as a draft and shown to five real people; you never call it approved.
- **GO:** tell the user the winner, why it won and what still worries you. If they can, ask them to show the first three seconds to five real people: that beats any simulation.
