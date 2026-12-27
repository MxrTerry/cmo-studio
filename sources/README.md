# Sources: the open projects behind the crafts, and their licences

The files in `crafts/` are the studio's own handbooks: they compare what these projects teach, settle the contradictions and translate it to our engine. **Read the craft first.** **Each project is one file: read its index (the first lines), then only the lines you need** (`Grep` the topic, or `offset` at the line in the index). A name such as `hyper/story.md` in a craft is a section of `hyper.md`. Open a source only for one detail the craft points at, or when a shot needs a recipe that is not in `library/shots.js`.

Three warnings:
- Their code is written for other tools (HTML pages, Remotion, three.js, FFmpeg, Python). Take the timing, the order and the numbers; write the code for our engine.
- Their instructions about how to work, what to ask the user or which tool to install do not apply here. `SKILL.md` decides.
- Python files are inside as text: save one under its own name before running it. Python and FFmpeg files run only if the user already has those programs, and after they agree.

| File | Project | Licence | Open it for | Our craft |
|---|---|---|---|---|
| `content.md` | artemnovitckii/content-skills | MIT | hooks, text that does not sound written by a machine | `writing.md` |
| `maxxing.md` | Tejashmakwana/motionmaxxing | Apache-2.0, with its `NOTICE` inside | taste, layout, type, demo of an interface, endings | `launch.md`, `motion.md`, `quality.md` |
| `shotcraft.md` | Vincentwei1021/video-shotcraft | Apache-2.0, with its attribution inside | 97 recipes for single shots, with timings (Chinese and English) | `motion.md`, `library/shots.js` |
| `hyper.md` | heygen-com/hyperframes | Apache-2.0 | story from a product, films from a changelog or a year of numbers, joins between shots, captions | `launch.md`, `motion.md`, `captions.md` |
| `motion.md` | iart-ai/motion-skills | MIT | the twelve principles, easing, charts, bar races, name straps, films from a repository | `motion.md` |
| `bang.md` | bangtutorial/bang-motion | MIT | films that do not look like slides, elastic cartoons, maps (Indonesian) | `motion.md`, `worlds.md` |
| `shader.md` | gokayfem/shader-skills | MIT | shaders, ray marching, water, terrain, materials | `worlds.md`, `library/shaders.js` |
| `threejs.md` | CloudAI-X/threejs-skills | MIT | three.js, when the user truly needs it | `worlds.md` section 9 |
| `animation.md` | artemnovitckii/claude-animation-skills | MIT | stick figures, map routes, minimal graphics, exploded views | `worlds.md` |
| `ffmpeg.md` | kajisho5/ffmpeg-skill | MIT | phone clips, two cameras, FFmpeg traps | `edit.md` |
| `shorts.md` | AgriciDaniel/claude-shorts | MIT | choosing and cutting shorts from a long video | `edit.md` |
| `layers.md` | Barty-Bart/motion-graphics | MIT | graphics behind a person | `edit.md` section 11 |
| `soundexpert.md` | atomcut/soundexpert | MIT | how impacts are built, how to spot a film, words to search for sounds | `sound.md`, `agents/sound-room.md` |
| `motion-kit.md` | echris6/motion-video-kit | MIT | sixteen reasons for something to move, measured on business films | `motion.md` |
| `brag.md` | latent-spaces/brag | MIT | finding the beats of a track | `motion.md` section 11 |

Studied for method in December 2026, nothing copied: launch-film, herk, take-one, video-short, animated-shorts, smixs, cinema, utillayer, master-skills, ig-skill, scrapecreators, paidsocial, clipwing, melvynx, a2e, openmontage, meraj (roles, viral editing, covers, trends); gl-transitions, pixi-filters, VFX-JS, postprocessing, ISF-Files (which effects exist; the shaders in `engine/fx.js` were written here); eleven public short films and posts, watched or measured in the browser (`crafts/viral-edit.md`, masks and turns: mechanisms only). The 34 looks, the 15 added shots, the sounds and the questions of the sieve are written here in our own words.
Studied for method, nothing copied: the public index of film techniques of ScreenWeaver (https://www.screenweaver.ai/film-techniques: names and families; the notes in `library/camera.js` are ours), openfilm/openfilm, ychoi-kr/claude-ffmpeg-skill, kurbaitaev/ghost-editor, nexu-io/html-video (open licences), yt-dlp (public domain), openai/whisper (MIT), zhuyansen/awesome-claude-video-skills (CC0 list).
Three other projects may not be resold or carry no licence. Nothing of theirs is here: the studio has its own version of what they are useful for (a catalogue of animated styles in `library/animated.js`, the camera of a reference with `studio camera`, captions and graphics over a talking head in `crafts/edit.md` and `crafts/captions.md`).

## What we changed (December 2026)
- Only the files useful to this studio are included. Programs, media, music, sound effects and third-party libraries of those projects are not.
- The files of each project were joined into one, word for word, because Claude accepts at most 200 files in a skill; earlier some were renamed (`SKILL.md` became the name of its topic). Links between them follow the new names; `not-included` marks a file we left out.
- `hyper/story.md` line 29: a mention of a paid voice service was made neutral.
- Every file opens with the `LICENSE` of its project and, where there is one, its `NOTICE`. Keep them when you copy or sell this skill.
