# Sound

Sound tells the viewer what has weight. You cannot hear it: you can measure level and timing, and you must say so. Never write "it sounds great". Give the user the five moments to check with headphones and on a phone.

**Contents:** 1 Order · 2 Sound map · 3 Timing · 4 Levels · 5 Music · 6 Voice · 7 Loudness · 8 Synth or files · 9 Free sounds and licences · 10 FFmpeg · 11 Check

Numbers marked **[J]** are working judgement.

## 1. Order
1. **Voice.** If someone speaks, everything else serves the voice.
2. **Music**, built on the shape of the story, before the pictures are cut (section 5). It sets where cuts and drops fall.
3. **Effects**, last, after the picture is locked. Move one cut and every effect after it must be checked again.
4. **Silence**, planned like a shot. The quiet before a turn makes the turn.

Priority in the mix: **voice, then effects, then music.** Write the list first: `second | what happens | sound | why`. If you cannot write the why, leave it out.

## 2. Sound map
**For cuts and contacts use the vocabulary of `library/sounds.js`** (what a thing does, what it is made of, how a cut is heard, where we are) through `sound.json`: `agents/sound-room.md`, part B. The table below is for interface and graphics, with the engine's own effects.

**How a hit is built.** An edge of 5 to 40 ms (what it is made of), a body 0 to 10 ms later (how heavy), a tail (where we are). Texture has one layer, support one or two, the hero two to four; only one of them goes below 80 Hz. Phones need body between 150 and 400 Hz.
**What people notice.** A contact about 75 ms early or 190 ms late (published research); aim for 0 to 20 ms early, never late, because players add their own delay. A whoosh peaks where the movement is fastest: at the end if it eases in, in the middle if it eases both ways; across a cut 1 or 2 frames before.
**Common pairs.** Click: press and release, two sounds, then the interface answers softly. Whip: air, then the brake. Object turned over: air, a click when it stands on its edge, the landing. Counter: ticks that come closer and rise. Steps: heel, toe 60 to 100 ms later, softer, cloth between.
**Swap test.** Exchange the sounds of two neighbouring shots. If nothing breaks, neither was designed.
`offset` is in frames at 30 fps, from the visible event. `gain` is a starting point for the engine: 1 is full, .5 is 6 dB less, .25 is 12 dB less [J].

| Event | Engine sound | Gain | Offset | Note |
|---|---|---|---|---|
| Fast camera move, swipe, whip | `whoosh` | .35 to .5 | 0, on the fastest frame | it peaks on the time you write and starts earlier by itself |
| Large object lands, main title | `impact` | .5 to .8 | 0, on contact | two or three in a film, not ten |
| Weight under a reveal | `sub` | .4 to .6 | 0 | phones do not reproduce it: never rely on it alone |
| Build-up | `riser`, `dur` 1 to 3 | .4 to .6 | 0: it **ends** on the time you write | must lead to something |
| Short breath before a cut | `swell` | .3 to .5 | 0: it ends there | softer than a riser |
| Button, tap | `click` | .3 to .4 | 0, on the press | the visible press, not the cursor's arrival |
| Typing | `key` | .2 to .3 | 0, one per character | thin it out above 12 per second |
| Small element appears | `pop` | .3 to .4 | 0 to +1 | raise `pitch` slightly along a list |
| Counter, list, menu | `tick` | .15 to .25 | 0 | first, last and strongest are enough |
| Light, detail, logo settles | `shimmer` | .3 to .5 | +2 to +4 | after the impact, never with it |
| Photo, freeze | `shutter` | .4 to .5 | 0 | |
| Error, digital break | `glitch` | .3 to .4 | 0 | once |
| Message arrives | `notify` | .3 to .5 | 0 | viewers may look at their phone: use it with care |
| Task completed | `success` | .3 to .5 | +2, when the result is readable | |
| Everything stops | `tape` + silence | .5 | 0 | once per film |
| Tension, close to a person | `heart` | .4 to .6 | on the beat | easily melodramatic |

**What usually stays silent** (written as a decision, `silence` or `quiet`): captions, plain cuts between two shots of a person, slow zooms, anything the music already marks.

**Rules**
- **Match the material.** Paper sounds like paper, glass like glass. A machine beep on a paper card breaks the scene.
- **Three or four families in a film.** The same action always makes the same sound; the same sound never means two things.
- **Repeats need variety.** Change `pitch` by a few percent and lower the gain along the series (.4, .34, .28), or it sounds like a machine gun.
- **Few that are noticed.** Over a voice, six to twelve sounds a minute that somebody would remember [J]; the rest is texture, 6 to 10 dB lower. A graphic film without a voice takes one a second or more.
- **Ending phrase:** `riser` into the landing, `impact` on it, `shimmer` after. It works because it is rare.
- **Comic sounds** come after the joke, never on it, and only when the brand jokes.

## 3. Timing
- The **peak** goes on the picture, not the start of the file. Many recordings begin with air or a slow attack: find the loudest instant and place the file earlier by that amount.
- About three frames late is noticed; one frame early usually is not [J]. When unsure, go early.
- Tie effects to the picture, not to typed numbers: `[T.seg[1].at, 'whoosh']`, `[shot.end, 'impact']`. They follow when the edit changes.
- Transitions in the engine add their own sound. Use `quiet: true` on one, or `auto: false` in `audio`, so that you do not get two.
- Keep loud effects out of key words. Put them in the breath before the sentence.

## 4. Levels
Effects are set against the **voice**, never against the finished mix. Distances from the voice's loud moments [J]: small interface sounds 14 dB below, whooshes 12, impacts 8. Music under speech 18 to 20 dB below as the aim, 14 to 22 as the limits, whatever the source file's level.

`audio` prints these distances for every effect, with "louder than the words" over +1.5 dB, "almost nobody will hear it" under -22 and the aim when it is more than 4 dB away; `check` repeats the first two. A sound can be out of the numbers on purpose: say why.

It also prints the level second by second. Read it like a graph: lower under words, a hole at the silence, a peak where the story turns. If it is flat, the mix has no story.

## 5. Music: the score comes before the cut
A soundtrack chosen at the end is wallpaper. A score is a second script: it says where the film holds its breath and where it opens. Work in this order.

**1. Draw the arc, in words, before any sound.** One row per section of the script: second, what the viewer should feel, how loud (0 to 1), what plays, what stops. Mark the **hits**, the two or three seconds that must land: the turn, the idea, the logo. If every section is above .6 there is no climax, there is noise.

**2. Decide the silence first.** The biggest moment needs an empty place before it. There are two holes, not one: the *silence* of the film (once, 2.5 s at most: law 3) and the *gap* before a hit (.2 to .45 s, or it counts as a hole). Stop everything one or two seconds before the idea, let the voice speak alone, let the music come back under the last words, then open. The drop is loud because of what came before it, not because of its level.

**3. Leave a place without a voice.** After the idea give the music 3 to 5 s alone. It is where the fast images go, and where the viewer feels instead of listening. A film with words from the first second to the last has no soundtrack, only a background.

**4. Choose by mechanism, never by a composer's name.**

| The feeling | What makes it | Engine style and tempo |
|---|---|---|
| Awe, scale, the big idea | organ ostinato, one clock note, long pedal, strings that open, full organ on the drop, cathedral tail | `voyage`, 96 to 112 |
| Launch, product | clear pulse, rising | `pulse`, 118 to 126 |
| Converging stories, trailer | slow, large, then wide open | `cinema`, 84 to 100 |
| Introspective, psychological | sparse, uneasy | `mind`, 80 to 96 |
| Manifesto, social | heavy, syncopated | `street`, 136 to 150 |
| Warm, human, tutorial | light keys | `bright`, 100 to 116 |

Tempo ranges are starting points [J]. A cheerful track over a serious claim makes the claim look false.

**5a. Engine score: it follows the film to the second.**
- `hits: [7.35, { at: 35.1, chords: [5, 2, 6, 0] }]`: every hit starts a new bar, so the downbeat falls where the story turns, whatever the tempo.
- `energy: [[0,.1],[7,.2],[7.35,.35,'step'],[25,.7],[35.1,1,'step']]` decides which instruments play, and in `voyage` also how big the room is. `silence: [[25.9,29]]` cuts the organ and leaves its echo.
- It is original and has no licence to check: use it for the version to publish when the rights of a generated or bought track are not certain.

**5b. A generated or licensed track: it never lands where you asked.** Ask for the arc with times (`0:25 everything stops, 0:34 enormous climax`), instruments, tempo and key, instrumental. Ask for 5 s more than the film. Then read what you really got:
- `beats -Film assets/sound/music.mp3` prints tempo, lifts, falls, silences and the energy every two seconds. In the first film made this way the model put the stop and the climax within half a second of the request, but the climax was 12 dB *softer* than the tension before it. Nobody would have seen that from the prompt.
- Cut it to the film with `parts: [{ at, from, to, gain, in, out }]`: its real fall on your silence, its strongest lift on your drop, its own level for each part. Generate again only if the material is wrong, not if the timing is.

**6. Now cut the pictures on that grid.** Write cuts as beats from the last hit: `const b = n => hit + n * 60 / bpm`. Two or three beats a shot while somebody explains, one beat or half a beat when nobody speaks. The biggest image on the downbeat, a little longer than the others. Not every cut on a beat all film long: that is a metronome. Reading time wins over the beat.

**7. Under a voice.** The engine lowers the music by itself just before each line and brings it back after (`duck: .34`, about 9 dB; smaller is quieter). `audio` measures the music under **every line** of the finished mix, for a file and for the engine: aim for 14 to 22 dB. Dense music (organ, full strings) usually needs `duck: .24`. If words are still hard to follow, lower the energy of that section, not the whole track. Do not raise the voice until it distorts.

**8. End on a real ending,** or fade over 1 to 1.5 s. Never cut the music in the middle of a bar. Tempo detectors often answer half or double: check the beats at the start **and** at the end.

**Moving things to the music.** A glow or a background may breathe a little with the level (2 to 5%). Never text, never the whole frame, and no equaliser bars unless the film is about music.

## 6. Voice
- **Footage is silent until you say so:** `S.clip` is only the picture. Add `audio: { voice: T.voice }`, or `voice: [{ src: 'assets/take.mp4', at: 0, from: 12, to: 20 }]`.
- Pieces with `from`, `to` or `cut` get a fade of about 12 ms at both ends, which removes clicks. The engine also cuts rumble below 85 Hz and adds a little clarity near 3.6 kHz.
- A voice may not run past the end of the film: the render stops with a message.
- Problems to name to the user: echo from an empty room, clipping, wind, music already mixed in. The engine does not repair them. A better recording beats any repair, so ask whether one exists.
- When a cut removes the room sound, a pause becomes digital silence and feels like a fault. Put a few seconds of the same room underneath.
- **Another person's voice** needs their consent, for cutting it into an ad as much as for copying it.

## 7. Loudness
| Destination | Integrated | True peak |
|---|---|---|
| Social and web video | -14 LUFS | -1 dBTP |
| Podcast | -16 LUFS | -1.5 dBTP |
| Broadcast, Europe (EBU R128) | -23 LUFS | -1 dBTP |
| Broadcast, US | -24 LKFS | -2 dBTP |

The engine masters to -14 with a ceiling of -1.2 dB; `lufs: -16` changes the target. Its peak is measured on samples: true peak can be slightly higher. For broadcast, measure again with a dedicated tool and follow the station's own sheet.

A correct number does not prove a good mix. Loudness can be right while the voice is buried or an effect is painful.

## 8. Synth or files
**The engine's own sounds** are generated by code, so there is nothing to license, credit or download. Use them for interface, abstract, technical and graphic films. They are less convincing for real materials (paper, wood, cloth, crowds, rain).

**Files** are better for real materials, places and music with character. The sound author makes them with ElevenLabs from `voice/score.json` (`crafts/voice-direction.md` sections 7 and 8), or you bring a file you may use.
```js
audio: { music: { src: 'assets/sound/music.mp3', gain: .8, offset: 12.4, fadeOut: 1.5, silence: [[13.4, 14]] },
         sfx: [[2.1, 'click', { gain: .35 }], [3.2, { src: 'assets/sound/paper.mp3', gain: .5 }], [8, 'impact', { gain: .7 }]],
         beds: [{ src: 'assets/sound/street.mp3', at: 0, to: 12, gain: .25, fade: 1, duck: true }],
         voice: say.voice }
```
- **An effect file lands on its loudest instant**, not on its first sample: write the time of the contact you see. `peak: 0` places it by its start instead.
- **`beds`** are places (street, rain, room tone): several at once, each with its fade; `duck: true` lowers it under the voice.
- There is one music slot. `music.src` repeats when it is shorter than the film, and the join may be heard: choose a longer track or set `loop: false`.

## 9. Free sounds and licences
**Where to look, in this order** (read on 26 December 2026; the page of the day wins):
| Source | Licence | How | Best for |
|---|---|---|---|
| **Openverse, command `sounds`** (reads Freesound) | CC0 and public domain only: nobody to credit | already here; ten searches a day, more with the free key of the first setup | everything a hand touches, places, crowds. Files are 128 kbit/s MP3: right for an effect in a film for the web; for a cinema or a sound that plays alone, the user downloads the original from its Freesound page |
| The engine (`library/sounds.js`) | ours, nothing to credit | already here | interface, air, risers, light. Never a real thing the eye sees |
| Kenney packs, as WAV at `github.com/Calinou/kenney-interface-sounds` and `kenney-ui-audio` | CC0 | direct file from GitHub | clicks, switches, ticks, glass, small drops |
| Sonic Pi samples (`github.com/sonic-pi-net/sonic-pi`, `etc/samples`) | CC0 | direct file | whooshes, impacts, vinyl, door |
| VCSL (`github.com/sgossner/VCSL`) | CC0 | direct file | struck metal and wood, gongs, ratchet |
| USC film library, `archive.org`, items `SSE_Library_*` and `Red_Library_*` | labelled CC0 by the Archive, which does not guarantee it: fine in a film with its line in `rights.md`, not to be shipped | `archive.org/download/<item>/<file>`, single files | paper, cloth, leather, coins, glass, doors, steps, crowds, old and warm |
| US National Park Service sound gallery | public domain, credit asked | direct mp3 | rain, thunder, sea, birds, crickets |
| Wikimedia Commons, `incategory:CC-Zero` | per file | direct file (`Pen_dropped.ogg` is a real pen falling) | single real sounds |
| BigSoundBank | CC0, **but closed to scripts and assistants** | give the user the page to click | the best modern foley: pens, paper, keys |
| Freesound, directly | per file | the user's own account | the original file of a sound found with `sounds` |
| Sonniss GDC bundles, DailySounds, 99Sounds | free in a film, never shipped as files | the user downloads | large transitions, atmospheres |
Not for adverts: BBC Sound Effects, Uppbeat's free plan, EchoThief. "CC0" on the Internet Archive uploaded by a stranger is often stolen: accept a known author or institution only. Search by object, material, action, distance (`pen drop wood table close`), one event per file, and measure where its peak is.

"Free" is not a licence. Before using a file, open its own page, read the licence shown today, and write a line in `assets/rights.md`: file, title, author, page, licence, date, what it is used for. Ask before downloading.

| Licence or source | In a finished video | Shipped as a file, in a template or a tool |
|---|---|---|
| **CC0** (many sounds on Freesound; the Kenney packs) | yes, no credit required | yes |
| **CC BY** | allowed, but **not used here**: it asks for a name in every post, and one day somebody forgets it. Only if the user brings the file | yes, with credit |
| **CC BY-NC** | not for a business | no |
| **CC BY-SA** | read it first: it can require you to share alike | same terms |
| **CC BY-ND** | not when edited or synchronised | unmodified only |
| Mixkit | yes under its free licences; music has limits such as no TV, radio or games | **no** |
| Pixabay | yes under its content licence | **no** as a standalone file |
| YouTube Audio Library | made for videos on YouTube; some tracks need credit | **no** |
| Game-audio bundles (Sonniss) | yes under their terms | **no** raw files, no AI training |
| Subscription libraries | only for the channels and period the plan covers | **no** |

This table sums up what the projects listed below reported in late 2026. Terms change: the page wins.

- **Not allowed:** sounds taken from videos, films, games or TV, "meme" packs with no author, music from a platform's in-app library inside an advert (personal and business rights differ), and a famous song "for a few seconds": no fixed number of seconds is free.
- Freesound mixes licences: `sounds` only asks for CC0 and public domain. A licence is what the uploader declared: for a paid campaign open the page of each sound that stays, and prefer an author with many recordings of their own. Music on Openverse is mostly non-commercial: not for adverts.
- A claim can arrive even with a valid licence. The line in `rights.md` is the proof you send.
- CC BY credit: "Title" by Author, source link, CC BY 4.0, changes made. Put it in the description, not only in the project folder.
- Search for the source, not the feeling: `paper slide dry`, `single switch click`, `short soft whoosh`. "Epic" finds noise.
- Prefer short, dry, single sounds. A long tail blurs the next event.

## 10. FFmpeg, if it is installed
Try on a copy; `-n` refuses to overwrite.
```
# measure
ffmpeg -hide_banner -nostats -i film.mp4 -vn -af ebur128=peak=true -f null -

# loudness in two passes: read the JSON of the first, put its numbers in the second
ffmpeg -hide_banner -i film.mp4 -vn -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null -
ffmpeg -n -i film.mp4 -c:v copy -af loudnorm=I=-14:TP=-1:LRA=11:measured_I=A:measured_TP=B:measured_LRA=C:measured_thresh=D:offset=E:linear=true -ar 48000 -c:a aac -b:a 192k out.mp4

# music that makes room for a voice
ffmpeg -n -i voice.wav -i music.mp3 -filter_complex "[0:a]asplit=2[v][key];[1:a]volume=0.35[m];[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[d];[v][d]amix=inputs=2:duration=first:normalize=0[a]" -map "[a]" -ar 48000 mix.wav

# put a finished mix under the picture without touching the picture
ffmpeg -n -i film.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out.mp4
```
Do not raise a recording that holds only room noise to a speech target: you get loud hiss. Some screen recorders write several audio tracks and some drones none, so check with `ffprobe` before promising sound.

## 11. Check
1. Run `audio`: beds 18 to 22 dB under the voice, music 14 to 22 (it prints the distance under every line; a note appears when the words are covered), loudness on target, peak at or under -1 dB, and the level per second follows the story.
2. For each effect, `sheet -At` one frame before, on, and one frame after: does the event happen where the sound is?
3. No two loud effects within half a second, except the ending phrase.
4. The film still works with the sound off, and the words are clear with the music on.
5. Every file has its line in `rights.md`; every CC BY credit is in the post text.
6. Give the user five times to listen to: the first second, the loudest hit, the busiest speech under music, the silence, the ending. On headphones **and** on a phone speaker.
7. Say plainly: "I measured the levels. Nobody has listened yet."

Built from: Barty-Bart/motion-graphics, latent-spaces/brag, Vincentwei1021/video-shotcraft, kurbaitaev/ghost-editor, bangtutorial/bang-motion, heygen-com/hyperframes, kajisho5/ffmpeg-skill, openfilm/openfilm; engine facts read from our own `audio.js`.
