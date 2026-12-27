# Sources: the open projects behind the crafts, and their licences

The files in `crafts/` are the studio's own handbooks: they compare what these projects teach, settle the contradictions and translate it to our engine. **Read the craft first.** **Each project is one file (five small ones share `small.md`): read its index (the first lines), then only the lines you need** (`Grep` the topic, or `offset` at the line in the index). A name such as `hyper/story.md` in a craft is a section of `hyper.md`. Open a source only for one detail the craft points at, or when a shot needs a recipe that is not in `library/shots.js`.

Three warnings:
- Their code is written for other tools (HTML pages, Remotion, three.js, FFmpeg, Python). Take the timing, the order and the numbers; write the code for our engine.
- Their instructions about how to work, what to ask the user or which tool to install do not apply here. `SKILL.md` decides.
- Python files are inside as text: save one under its own name before running it. Python and FFmpeg files run only if the user already has those programs, and after they agree.

| File | Project | Licence | Open it for | Our craft |
|---|---|---|---|---|
| `small.md`, `content/` | artemnovitckii/content-skills | MIT | hooks, text that does not sound written by a machine | `writing.md` |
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
| `small.md`, `layers/` | Barty-Bart/motion-graphics | MIT | graphics behind a person | `edit.md` section 11 |
| `small.md`, `soundexpert/` | atomcut/soundexpert | MIT | how impacts are built, how to spot a film, words to search for sounds | `sound.md`, `agents/sound-room.md` |
| `small.md`, `motion-kit/` | echris6/motion-video-kit | MIT | sixteen reasons for something to move, measured on business films | `motion.md` |
| `small.md`, `brag/` | latent-spaces/brag | MIT | finding the beats of a track | `motion.md` section 11 |

Studied for method in December 2026, nothing copied: launch-film, herk, take-one, video-short, animated-shorts, smixs, cinema, utillayer, master-skills, ig-skill, scrapecreators, paidsocial, clipwing, melvynx, a2e, openmontage, meraj (roles, viral editing, covers, trends); gl-transitions, pixi-filters, VFX-JS, postprocessing, ISF-Files (which effects exist; the shaders in `engine/fx.js` were written here); eleven public short films and posts, watched or measured in the browser (`crafts/viral-edit.md`, masks and turns: mechanisms only). The 34 looks, the 15 added shots, the sounds and the questions of the sieve are written here in our own words.
Studied for method, nothing copied: the public index of film techniques of ScreenWeaver (https://www.screenweaver.ai/film-techniques: names and families; the notes in `library/camera.js` are ours), openfilm/openfilm, ychoi-kr/claude-ffmpeg-skill, kurbaitaev/ghost-editor, nexu-io/html-video (open licences), yt-dlp (public domain), openai/whisper (MIT), zhuyansen/awesome-claude-video-skills (CC0 list).
Studied for editing and sound, all MIT, code written here (`engine/edit.js`, `engine/audio.js`, `engine/joins.js`):
- kajisho5/ffmpeg-skill: how much of a pause to leave inside a sentence and after it; the crop that moves like a taut string; sound holes and one-frame flashes.
- kurbaitaev/ghost-editor: edges taken from the voice, joins over 35 ms with the room underneath, the search for repeated takes, effects weighed against the voice, a page with every cut.
- AgriciDaniel/claude-shorts: how to score and trim the moments of a long video.
- openai/whisper: the signs of a transcript that is wrong (words too long or too short, low probability, text that repeats).
- louisedesadeleer/cut-video: laughs are pauses to a transcript, and must be kept.
- siyuan-liu31/animeflow: where the speed peaks around a drum hit.
Studied for the powers (`engine/powers.js`, all written here, nothing copied):
- heygen-com/hyperframes (Apache-2.0), iart-ai/motion-skills (MIT), Barty-Bart/motion-graphics (MIT), CloudAI-X/threejs-skills (MIT): springs that keep their speed, cameras that follow late, extruded letters, grains, pieces.
- mattypark/Motion-graphics-skill (no licence: ideas only). MotionClone (no licence: the idea of giving the movement of a reference to something else, only).
Three other projects may not be resold or carry no licence. Nothing of theirs is here: the studio has its own version of what they are useful for (a catalogue of animated styles in `library/animated.js`, the camera of a reference with `studio camera`, captions and graphics over a talking head in `crafts/edit.md` and `crafts/captions.md`).

## What we changed (December 2026)
- Only the files useful to this studio are included. Programs, media, music, sound effects and third-party libraries of those projects are not.
- The files of each project were joined into one, word for word, because Claude accepts at most 200 files in a skill; earlier some were renamed (`SKILL.md` became the name of its topic). Links between them follow the new names; `not-included` marks a file we left out.
- `hyper/story.md` line 29: a mention of a paid voice service was made neutral.
- Every file opens with the `LICENSE` of its project and, where there is one, its `NOTICE`. Keep them when you copy or sell this skill.

Studied for craft and for learning from mistakes, December 2026, nothing copied:
- Sound: 00vchannel/video-edit-sound-director-00vchannel, cbevss/claude-music-supervision, owoevan-dev/music-skill, alchimestre/audio-skills (all MIT): sounds read without the picture, whole bars, a theme that keeps something back.
- Camera: jayaprakash-pixel/cinematography-director (Apache-2.0): the place written once. Adriana-Shao/virtual-crew (mixed licence: ideas only): state from shot to shot, the cause of an error before a retry.
- Documentary and story: TheMamunZx/ai-documentary-studio, xwen111/ai-film-story-lab, yopiesuryadi/video-doc-pipeline, tesslagoblin/screenwriting-craft-bank (MIT); AmeerBashaK/claude-skills (GPL-3.0) and SerenaMugua/news-documentary-video-skill (no standard licence): ideas only.
- Marketing: coreyhaines31/marketingskills, Dankosik/ad-skills, loook/creative-producer (MIT): the bridge after the hook, one change for each test.
- Learning: alchaincyf/darwin-skill, affaan-m/ECC, Kulaxyz/self-learning-skills, unisone/self-improving-skills (MIT); haddock-development/claude-reflect-system (no licence: ideas only): small lessons with evidence, tests in blind pairs, a tie goes to the shorter text.
Read and left: kajisho5/color-grading-skill, SaifMHAlrefay/cinematography-previs (MIT).

Studied for method, nothing copied (`crafts/alive.md`):
- LottieFiles/motion-design-skill (MIT): length by distance, movement by material.
- OtherdaysStudio/springy-motion (MIT): a spring described by the overshoot people really see.
- cbevss/claude-advanced-animation-easing (MIT): judge speed, not position; sound on the first arrival.
- emilkowalski/skill (MIT): shrinking gaps in a cascade; things grow from their source.
- pbakaus/impeccable (Apache-2.0): a reviewer who sees only frames; the dip of a dissolve.
- kylezantos/design-motion-principles (MIT): signs of machine-made motion.
- wheresryan22/anatomy (MIT): measures and parts before geometry, one camera, joints.
- MrBongoC/ai-iso-skill (MIT): faces drawn flat and placed by the projection, never typed as slants.
- arlinamid/draw-better-svg (MIT): one vanishing point, contact shadow, no averaging of faults.
- waly2007/visual-review-loop (MIT): what must be true, written before the picture.
- EL4CTEO/blender-skills (MIT): floating parts and missing faces, looked at from several angles.
- Leonxlnx/taste-skill (MIT): products in real units, photographs for what cannot be drawn.

Studied for the idea gate in December 2026, nothing copied (`crafts/idea-gate.md` is written in our own words):
- Jakeschincariol/instagram-agent-skill (MIT): numbers compared with the account's own median; its published test of a hook scorer, quoted with a link.
- vyralcontent/content-skills (MIT): filter ideas before the script, in a separate session.
- FrancyJGLisboa/ideation-engine (MIT, from the original by SHL0MS): refuse the first ideas; the test of the changed noun.
- hahaxiang27/viral-drama-skill (MIT): a turn as expectation, reasons, act, detail already true.
- viewgum/in-this-town-story-skill (CC BY 4.0, https://github.com/viewgum/in-this-town-story-skill): one rule kept to the end; a turn uses only what was shown. Changed and rewritten for any kind of film.
- danjdewhurst/story-skills (MIT): stress tests of a premise; readers who see only what a reader sees.
- mondaymetime/creative-sparring, gxh98/haoge-creative-ideas, lonely-dance-lab/viral-topic-distill, maaaarish5-arch/reel-script-skill, NeuraCerebra-AI/story-architect-skill, hongfamonvAI/hook-lab (MIT): compared, nothing taken beyond general method.
- yenfu-rustychen/the-work-works-skill: its text is CC BY-NC 4.0 and cannot be in a skill that is sold. Method compared, nothing of its text, cases or scale is here.
- dasongli1/SnapUGC_Engagement, bradford-marais/video-breakdown-skill, aaaronmiller/create-viral-content: no licence file found. Read only.
- 123angmish/ai-virality-predictor (MIT): refused; its "virality score" is trained on data the program invents.

Read at every launch, never copied into this skill (`agents/scout-room.md` E):
- Best Launch Videos, https://bestlaunchvideos.com, by FirstHour Media: a free library with open data, read from its own public file. Its guide for assistants says no account, free to use, please link back. The films belong to their makers: only technique, timing and order are studied.
