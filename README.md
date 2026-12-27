# CMO Studio

**A skill for Claude that directs, cuts, colours, scores and checks a whole film.** You give it one idea, a link, or the clips on your phone. It gives you back a finished video, with real footage, music, voice and a sound for every cut, and a plan to publish it.

![Frames from films made with CMO Studio](docs/films.jpg)

Everything in the picture above was cut and coloured with this skill. New films, and what changed in the skill, on Instagram: [@trribile](https://www.instagram.com/trribile/).

## What makes it different

- **A crew, not a prompt.** Thirty specialists, each with one decision: camera, light, colour, letters, sound, cut, words. Six more on call.
- **Directors who can say no.** A direction board can stop the script. A picture board can veto a single shot. The same gate is applied to every film, and `check` refuses the final file until each department has passed.
- **It starts from what already works.** The first agent looks for viral videos on your subject and the directors choose the most beautiful. The second takes it apart, hook, cuts, letters, effects and sounds, to the tenth of a second, and rebuilds the pieces on your story. It copies technique, never footage, music, voice or words. It asks you at once for a video you love. No video? With a browser it goes and looks.
- **A living memory, fed by the people who use it.** The first thing it opens is [Viral Memory](https://github.com/MxrTerry/viral-memory): one public file for each of 24 niches, with posts that held, posts by the same authors that did not, and what they are made of. You do not get the top of a list: you get a recipe drawn for you, with parts changed, so your film is not your neighbour's. If you say yes, what your Claude finds goes back there and helps the next person. Say no and it only reads. Forms ready to follow second by second are [here](library/trends.json). None of this promises views.
- **Launching something? It opens a library of launches first.** For a startup, a product, a feature or a round, the scout searches [Best Launch Videos](https://bestlaunchvideos.com), a free library of more than twelve thousand launch videos by FirstHour Media, for the launch most like yours. It compares recent ones by likes with accounts of the same size, not with the giants, takes the best apart and rebuilds its form on your story. The search happens on your computer: your words are sent nowhere.
- **It reads your first numbers and drops what does not start.** Each test film is compared with your own films at the same age: a new opening for the one people leave at once, more work on the one they stay for, no more time on the one that stands still.
- **Fifteen laws that cannot be switched off.** Thirty seconds or more, a voice, a hook in the first three seconds, a score under the whole film, five beats, one director who is obeyed, movement dictated frame by frame. For a feed it first looks at what works now and what does not, names the thing within two seconds and keeps the voice near three words a second. `laws` measures them on the film itself, and a film that breaks one keeps TRIAL written on every frame.
- **Weak ideas die on paper.** Before a script exists, a separate room scores six ideas or more against an ordinary video. A zero kills. It throws away the weak ones; it does not forecast views, and no honest tool can.
- **Nothing moves like a machine.** Letters and objects speed up, brake, settle, rebound. A drawn object has real measures and real perspective, and somebody who has not read the plan has to name it.
- **Every shot is questioned.** Which distance, which angle, which light, which sound, does it need words at all? What has no reason leaves the film.
- **No two films alike.** The studio remembers the clips, typefaces, grades and music of every film it has made, and does not use them again.
- **Nothing invented.** No made-up numbers, customers or quotes. Every file has a line with its licence.
- **Nothing to install to draw a film.** The engine runs in Chrome or Edge, on Windows, macOS and Linux.

## What is inside

| | |
|---|---|
| Camera | 278 techniques, chosen clip by clip with a written reason |
| Colour | 34 grades, applied shot by shot, plus masks for light, shadow and single colours |
| Effects and transitions | 69 effects, 27 ways to pass from one clip to the next |
| Letters | 120 free typeface families, moved letter by letter |
| Powers | words that follow something in the picture, solid 3D letters, one shape becoming another, grains, shattering, torn mattes, a person seen many times in one room |
| Directors | eighteen ways of directing, each with its camera, its rhythm and its light |
| Sound | real recordings from Openverse first, generated sounds only for what is missing |
| Archive | films and photographs free to use, with their source |
| Kinds of video | 26: launch, demo, testimonial, tutorial, food, event, short, documentary and more |

## Install

**Claude Code**

```
git clone https://github.com/MxrTerry/cmo-studio ~/.claude/skills/cmo-studio
```

**Claude on the web or desktop**

1. Download [`cmo-studio.skill`](https://github.com/MxrTerry/cmo-studio/releases/latest/download/cmo-studio.skill).
2. In Claude, open the page where you manage your skills and upload the file.

Then ask for a film in your own words:

```
Make a 30 second launch video for this: <your link>
Cut these eleven clips into a reel.
Make this clip feel like four in the morning.
```

## What it costs to make films with it

The pictures come from places that already have them: free footage libraries, public archives, or your phone. That is why a film costs little.

| You connect | What you get | Money |
|---|---|---|
| Nothing but a browser and a free [Openverse](https://openverse.org) key | Real footage, recorded sounds, letters, colour, masks, effects, the cut | none |
| **+ ElevenLabs** (where we suggest to start) | Voice and music. Credits go only into a few lines of voice, a track, and the sounds nobody recorded, so one small plan goes a long way | see [their plans](https://elevenlabs.io/pricing) |
| **+ Higgsfield, Wan or another video generator** | The shot nobody ever filmed. Still frames first, and only the chosen one moves | the expensive part, and never required |

You also need a Claude plan that can use skills. The first time, the skill leads you through these steps one by one.
## How a film is made

1. **Agency.** One sentence, who it is for, what is real.
2. **Idea gate, then direction board.** Six ideas judged by somebody who did not invent them. Then three scripts that differ in idea. The board approves one, or none.
3. **Sound first.** Voice and the arc of the music decide the length of every shot.
4. **Camera, picture and look.** A reason for every distance, angle, movement and typeface.
5. **The cut.** Then colour, light, effects and sound on the locked cut.
6. **The sieve.** Every element of every shot is asked for, and stays only with a reason.
7. **Screening.** A viewer who has not read the script says what they understood.
8. **HD file,** and what to post first.

Read [`SKILL.md`](SKILL.md) for the whole path and [`references/engine.md`](references/engine.md) for the commands.

## Honest limits

- It proves that known mistakes are absent. It cannot prove that a film is good: watch it with the sound on before you post it.
- The test audience is simulated. It finds confusion, it does not predict views.
- A full film uses many agents and many tokens. Ask for a quick one when that matters.

## Licence and credits

You may use the skill for your own films and for the films you make for clients. Please read [`LICENSE.md`](LICENSE.md): it also lists the open projects whose handbooks are in `sources/`, each with its own licence.

CMO Studio is an independent project. It is not made or endorsed by Anthropic.