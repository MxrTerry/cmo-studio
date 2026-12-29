# CMO Studio

**A skill for Claude that turns one idea, a link or the clips on your phone into a finished video, with real footage, music, voice and a sound for every cut.**

[![Five seconds of the launch film: the same shopkeeper in a western, a comedy and a science fiction film](docs/demo-launch.webp)](docs/demo-launch.mp4)

**The launch film** (58 s, in Italian). Asked, in Italian, as a video to launch CMO Studio that shows its full power in one minute at most. The man in the shop is one and the same shot all along: only light, colour, sound and cut change.

## Install

Paste this in a terminal (PowerShell, macOS or Linux), then open a new Claude Code session:

```
git clone --depth 1 https://github.com/MxrTerry/cmo-studio "$HOME/.claude/skills/cmo-studio"
```

On Claude for web or desktop, download [`cmo-studio.skill`](https://github.com/MxrTerry/cmo-studio/releases/latest/download/cmo-studio.skill) and upload it on the page where you manage your skills.

Then ask in your own words:

```
Make a 30 second launch video for this: <your link>
```

[More films](#more-films) · [How it works](#how-a-film-is-made) · [What it costs](#what-it-costs) · [Limits](#honest-limits) · [Licence](#licence-and-credits)

## More films

| <a href="docs/demo-sorry.mp4"><img src="docs/demo-sorry.webp" alt="Four sheets of paper with the word Sorry in front of a door" width="340"></a> | <a href="docs/demo-axe.mp4"><img src="docs/demo-axe.webp" alt="A film of 1895 cut in two by a pair of scissors" width="340"></a> |
|---|---|
| **Which sorry do you forgive?** (37 s)<br>The same word, four kinds of letters, four ways to arrive. Every picture is drawn in code.<br>Made by Claude running CMO Studio for [@trribile](https://www.instagram.com/trribile/). | **One hidden cut** (45 s)<br>A trick from an 1895 film in the public domain, explained while the video plays the same trick on you.<br>Made by Claude running CMO Studio for [@trribile](https://www.instagram.com/trribile/). |

The previews are silent. Click one to open its file, then **View raw** or the download button gives you the film with sound. Voice, music and most sounds in these three were made with ElevenLabs. New films are on Instagram: [@trribile](https://www.instagram.com/trribile/).

## Why it is different

- **It starts from what already works.** It looks for viral videos on your subject, takes the best one apart (hook, cuts, letters, effects, sound) and rebuilds the technique on your story. It never copies footage, music, voice or words.
- **Directors who can say no.** Weak ideas are thrown away before a script exists. A board can stop the script, another can veto a single shot, and a film that has not passed `check` keeps TRIAL written on every frame.
- **Real pictures first.** Free footage libraries, public archives or your phone. A video generator is never required.
- **No two films alike.** It remembers the clips, typefaces, grades and music of the films it has made, so that the next one looks different.
- **Nothing invented.** No made-up numbers, customers or quotes. Every file has a line with its licence.

## How a film is made

1. **Idea.** One sentence, who it is for, what is real. Six ideas are judged, then three scripts; the board approves one, or none.
2. **Sound first.** The voice and the music decide the length of every shot.
3. **Camera and look.** A written reason for every distance, angle, movement and typeface.
4. **The cut.** Then colour, light, effects and sound on top of it.
5. **Screening.** A viewer who has not read the script says what they understood.
6. **An HD file,** and what to post first.

The engine runs in Chrome or Edge, on Windows, macOS and Linux.

<details>
<summary><b>What is inside</b></summary>

| | |
|---|---|
| Crew | thirty specialists, each with one decision, and six more on call |
| Directors | eighteen ways of directing, each with its camera, rhythm and light |
| Camera | 278 techniques, chosen clip by clip |
| Colour | 34 grades, plus masks for light, shadow and single colours |
| Effects | 69 effects and 27 ways to pass from one clip to the next |
| Letters | 120 free typeface families, moved letter by letter |
| Sound | real recordings from Openverse first, generated sounds only for what is missing |
| Kinds of video | 26: launch, demo, testimonial, tutorial, food, event, short, documentary and more |

The whole path is in [`SKILL.md`](SKILL.md), the commands in [`references/engine.md`](references/engine.md), what changed in [`docs/CHANGELOG.md`](docs/CHANGELOG.md).

</details>

## What it costs

You need a Claude plan that can use skills. The rest is up to you:

| You connect | What you get | Money |
|---|---|---|
| A browser and a free [Openverse](https://openverse.org) key | Real footage, recorded sounds, letters, colour, effects, the cut | none |
| **+ ElevenLabs** | Voice and music | [their plans](https://elevenlabs.io/pricing) |
| **+ a video generator** | The shot nobody ever filmed | the expensive part, never required |

The skill leads you through the setup the first time.

## Honest limits

- It proves that known mistakes are absent. It cannot prove that a film is good: watch it with the sound on before you post it.
- The test audience is simulated. It finds confusion; it does not predict views.
- A full film uses many agents and many tokens. Ask for a quick one when that matters.

## Goes well with

[Viral Memory](https://github.com/MxrTerry/viral-memory): a public file, niche by niche, of short videos that held people and videos by the same authors that did not. CMO Studio reads it before it starts. If you say yes, what your Claude finds goes back there; if you say no, it only reads.

## Licence and credits

Free to use, also at work, and the films you make are yours to publish and sell. You may not sell the skill itself: the terms are in [`LICENSE.md`](LICENSE.md). It includes handbooks from other projects, each under its own licence, listed in [`sources/README.md`](sources/README.md).

Something broke, or a film came out badly? [Open an issue](https://github.com/MxrTerry/cmo-studio/issues) with what you asked for. Star it if it helps.

CMO Studio is an independent project. It is not made or endorsed by Anthropic.
