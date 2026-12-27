# Editing real footage

Use this when the user brings a recording: a person talking, an interview, a podcast, a screen capture, a phone clip, or a long video to turn into shorts. Captions are in `captions.md`, sound in `sound.md`, the full API in `../references/engine.md`.

**Contents:** 1 Order of work · 2 Look before you plan · 3 Choosing the words · 4 Cutting inside the engine · 5 Long video to shorts · 6 Reframing to 9:16 · 7 B-roll and graphics over a talking head · 8 Hiding jump cuts · 9 Two cameras · 10 Several speakers · 11 Things behind a person · 12 Colour · 13 The FFmpeg lane · 14 Costly mistakes · 15 Export · 16 Check before delivery

Numbers marked **[J]** are working judgement from editors' notes, not measured laws. Start there, then trust your eyes.

## 1. Order of work
Words, then picture, then graphics, then sound. Each step depends on the one before: move a cut later and every graphic and effect after it is wrong. Captions only if the user asked for them.

1. **Look** at the file (section 2) and listen for speech with `listen`.
2. **Transcript**, corrected by the user (`captions.md` section 2).
3. **Cut plan as text.** Show the user the lines that stay, the lines that go, and how the sentence reads after each cut. Text costs a minute to change; a finished edit costs an hour.
4. **Cut**, make a `sheet`, fix.
5. **Reframe**, then B-roll, then sound. Captions only if the user asked.

**Two lanes.** *Inside the engine* needs only Chrome and covers most jobs. *With FFmpeg* is for what the browser cannot do: files it will not open, HDR, stabilising, denoising, person cut-outs. Check with `ffmpeg -version`. If it is missing, say which step needs it and let the user decide. Never install it yourself.

**Rules that hold in both lanes**
- Never write over the original. Every output gets a new name.
- **Never change what somebody said.** Cut fillers, pauses and failed takes. Do not join halves of different sentences into a claim the person did not make, and do not drop a "not", an "if" or a condition. When a cut changes the meaning even slightly, ask.
- Work on the user's own recordings or on material they have the rights to.
- If the recording is already coherent, recommend no cuts. That is a valid answer.

## 2. Look before you plan
Make a sheet of the raw file before deciding anything: a film with one shot and one `S.clip`, then `sheet -N 30`. Write down:

| Look for | Because |
|---|---|
| Size, orientation, frame rate, length | decides the crop, and whether the engine reads exact frames |
| Where the head is, in several places along the clip | an area that is empty at 0:03 may hold a hand at 0:12 |
| Which area stays empty for the whole clip | the only safe place for words and graphics |
| Camera locked or handheld | things behind a person work only with a locked camera |
| Logos or captions already burned in | they survive every crop and collide with yours |
| Bright or dark room | full-screen graphics should match it, or every cut flashes |

```
studio listen -Film assets/take.mp4            # speech and pauses -> out/listen-take.json
studio listen -Film assets/take.mp4 -N .7      # treat only gaps over .7 s as pauses
```
`listen` works on loudness, so it needs no transcript and any language works. It cannot tell a word from a cough, and music under the voice hides the pauses.

**What the engine opens.** MP4 or MOV in H.264, HEVC, AV1 or VP9 gives exact frames when this browser can decode it. Rotated phone clips, WebM and fragmented files play through a slower seeking path: they work, but check fast cuts frame by frame. The whole file is held in memory and its sound is decoded in one piece, so take the needed section out of an hour-long recording first (section 13) or ask the user for a trimmed file.

## 3. Choosing the words
**Read the whole transcript before cutting.** You are looking for sentences that never finish, a wrong word followed by its correction, the same line said twice, remarks to the crew ("wait, again"), and fillers that break a sentence.

**Repeated takes.** List every attempt of the same sentence side by side with its time, then choose:
1. The complete one. A fluent take with a small flaw beats two halves glued together.
2. If two are complete, usually the later: people repeat a line because the earlier one felt wrong. Not always, so compare the energy.
3. Several sentences said in one breath stay together. The rhythm inside a good run is better than any rhythm you build.

**Transcripts hide failed takes.** Speech-to-text tends to merge a restart into one clean sentence. Give `listen` the transcript, and the script if there is one:
```
studio listen -Film assets/take.mp4,assets/take.srt,assets/script.txt
```
It prints the doubts (a word that lasts too long, voice with no words, a word with no voice, two sentences that open alike), every attempt at every line with its seconds and how many words it has, and the pauses that hold a laugh or a breath. They are suspects: go and hear each one. It lists the attempts, you choose.

**What to remove**
| Remove | Keep |
|---|---|
| "um", "uh", "ehm", "mmm" when they stand alone | the pause before an important line |
| pauses that carry nothing (longer than `gap` of `S.talk`, .5 s by default) | the breath before a thought: without it the person sounds chopped |
| | a laugh, a gasp, a comic silence: a transcript calls them pauses |
| false starts, self-corrections, words to the crew | repetition for emphasis ("important, really important") |
| "like", "cioè", "you know" only when removal leaves the sentence whole | the same words when they mean something |

**What `S.talk` does by itself, when it has the ear** (`ear: await S.hear(file)`, always give it): it takes the edges of each word from the voice and not from the transcript; it leaves .22 s of a cut pause inside a sentence and .34 s after a full stop, most of it after the old word; it never reaches into a removed word; it keeps a pause in which something is heard, and prints it. The mix then crosses every join over 35 ms with the room of the recording underneath, and gives the whole take one level.

**What stays yours.** After a punchline leave .4 to .6 s. When a pause might be deliberate, ask. A kept pause that is only a cough goes in `remove`. "No silence at ..." means that the cut falls inside a sound: move it to another word. When the eyes close right after the last word, end before the blink. If the voice is less than 8 dB over its room, the ear says so and nothing is measured: listen to every join.

## 4. Cutting inside the engine
`S.talk` turns a transcript into picture, sound and word times from one list, so they cannot drift apart.

```js
const c = await S.footage('assets/take.mp4');
const words = await S.words('take.srt');              // SRT, VTT, Whisper JSON or [{w,s,e}]
const ear = await S.hear('assets/take.mp4');          // edges, room and laughs come from the sound
const T = S.talk(c, { words, ear,
  remove: [[12.4, 19.8], [44.1, 46]],                 // failed takes, in seconds of the source
  gap: .5,                                            // a longer pause is cut
  breath: [.22, .34],                                 // what is left of it: inside a sentence, after its end
  punch: 1.07 });                                     // every other piece slightly closer; 1 = off. It hides a join and is not a decision of the camera: a closer cut starts near 1.3
return { duration: T.dur, shots: [
  { id: 'talk', start: 0, end: T.dur, layers: T.layers }],   // asked for captions? add { id: 'caps', start: 0, end: T.dur, order: 9, overlay: true, layers: kit.captions([{ words: T.words }]) }
  audio: { voice: T.voice } };                        // without this line the film is silent
```

| Option | Use |
|---|---|
| `remove:[[a,b]]` | failed takes. The engine cannot judge them; you list them |
| `keep:[[a,b]]` | only these ranges: how a short comes out of a long video |
| `drop:['um','cioè']` | replaces the built-in English and Italian filler list |
| `cuts:[{from,to}]` | skip the transcript and give the pieces yourself, for example from `listen`; `cuts: ear.snap([...])` moves them to the edges of the voice |
| `pad: .09` | the same air everywhere, as films made before `breath` had |
| `at` | film second where the talk starts. The shot must start at the same second |

- `T.words` and `T.seg` are on the film clock. `T.film(sourceSecond)` converts, and returns `null` if that moment was cut.
- An SRT times whole lines, so the words inside are estimates. **Check every cut that falls inside a line**, or use word-level times.
- A piece left with less than .25 s disappears. That is deliberate: it would be a flash.
- `lint` counts the talk as one long shot and warns about slow cutting. Judge the pace from the sheet.

**Sound before picture, or after it.** Letting the next voice start about .3 s before its picture hides a change of place. Write the voice pieces yourself:
```js
voice: [{ src: 'assets/a.mp4', from: 4, to: 9.2, at: 0, cut: true },
        { src: 'assets/b.mp4', from: 1.7, to: 8, at: 5.2, cut: true }]   // its picture starts at 5.5, from second 2
```

**Speed.** `S.clip(c, { time: [[0,10],[2,12],[2.6,18],[4,19.4]] })` maps film seconds to source seconds: a ramp, or a freeze when two values are equal. `time: S.impact({ hit: 1.8, pose: 12.4 })` writes the ramp of a gesture that lands on a drum: source second 12.4 is seen at film second 1.8, the speed peaks two frames before it and then drops (`before`, `after`, `peak`, `back` are speeds). It needs some film before the pose, and says how much. Do not speed up a voice to fit a length beyond about 1.15x; cut words instead. A frozen moving person looks like an error.

## 5. Long video to shorts
**Find the moments.** Read the transcript and mark 8 to 12 candidates per half hour. Loudness is a poor guide: laughter and shouting are loud, the best sentence often is not. Score each one, then show the table to the user.

| Criterion | Weight [J] | Full marks when |
|---|---|---|
| First line | 30 | it opens on a claim, a surprise or a question, not on "so, as I was saying" |
| Stands alone | 25 | a stranger understands it without the rest |
| Tension or feeling | 20 | something is at stake, or the speaker clearly cares |
| Useful density | 15 | little filler, one idea |
| Ending | 10 | it lands on an answer, a turn or a laugh |

Below 60, leave it out. The weights are a way to compare candidates, not a forecast of views, and you say so.

**Reject** a moment that needs "as I said before", that starts with "he" or "this" with nobody named, that stops before the point, or that makes the speaker appear to say something the full video contradicts. Pick moments on different subjects.

**Set the edges.** Start on the first word of a sentence. End after the last word of the closing sentence plus .3 s. If there is a pause within about 1.5 s of an edge, cut in the middle of it.

**Length.** Take the length the idea needs. 20 to 60 s suits most single ideas [J]. Platform maximums change: see `../references/distribution-playbook.md` and re-check.

**Open the short.** If the strongest sentence is in the middle, it can go first and the clip then returns to the start, as long as the meaning stays. Do not cover the first line with a title that repeats it: the title should add what the voice does not say.

```js
const T = S.talk(c, { words, keep: [[612.4, 655.1]], punch: 1.07 });
```

## 6. Reframing to 9:16
A vertical crop of a horizontal frame keeps about a third of the width. First decide what kind of picture it is, because one method does not fit all.

| Picture | Do |
|---|---|
| One person, medium or close | one fixed crop on the face, changed only at a cut |
| One person who walks | follow with a dead zone |
| Two people far apart | split screen, or cut to whoever speaks |
| Screen recording | do not crop to a strip: show the active region large, move only when the action moves |
| Screen with a small webcam | the screen is the subject; put the webcam in its own band |
| Wide shot, or text across the frame | keep the full width in a band, with a title above and captions below |

**Default: hold still.** A frame that chases every nod feels nervous. Choose one position per piece and change it on the cut, where nobody sees it:
```js
const X = [.42, .42, .55];                               // face position for each piece, share of the source width
T.layers[0].aim = true;
T.layers[0].focus = T.seg.map((s, i) => [s.at, [X[i] ?? .42, .4], 'hold']);   // for a talk that starts at 0
```
`aim: true` makes `focus` mean "centre this point of the source". Without it, `focus` is the share of the spare width.

**Following.** `S.follow(points, { dead: .09, dur: .7 })` stays still while the subject is inside the dead zone, then eases over once.
```js
S.clip(c, { aim: true, focus: S.follow([[0, .3, .4], [2.5, .45, .4], [6, .6, .4]], { dead: .06 }) })   // [second, x, y]
```
For somebody who keeps walking, `S.follow(points, { taut: true })` reads the whole path first: it does not move if one place holds them all, otherwise it takes the straightest line that keeps them near the centre, and is never late.
Read the points off a sheet: one every 2 or 3 seconds is enough. `studio camera -Film assets/take.mp4` also writes `out/camera-take.json`, whose `shots[i].subject` can go straight into `S.follow` after you copy the file into the project. **It is not face detection**: it finds the centre of whatever moves, so a second person, a screen or a moving title pulls it away, and on steady movement it lags behind. Always check the sheet, and mark by hand when it is wrong.

**Rules**
- Eyes at about a third of the height, head never touching the top edge. In profile, leave space in front of the face.
- Do not enlarge beyond about 1.5 times the source pixels without saying the result will be softer. A 4K source gives a real wide and a real close shot; a 1080 source gives one vertical frame at roughly 1.8x.
- Moving a crop during a sentence needs a reason. Moving it at a cut needs none.

**Split screen.** Use it when both people matter at once (reaction, disagreement) or when the screen and the face both matter. Two shots that overlap in time:
```js
{ id: 'top', start: 0, end: 6, view: [0, 0, 1, .5], layers: [S.clip(c, { h: S.H / 2, aim: true, focus: [.25, .4], time: t => T.source(t) })] },
{ id: 'low', start: 0, end: 6, view: [0, .5, 1, .5], layers: [S.clip(c, { h: S.H / 2, aim: true, focus: [.75, .4], time: t => T.source(t) })] }
```
`h: S.H / 2` matters: at full height each half is a tight close-up of a tight crop. Leave the seam for captions, and return to one person when only one matters.

## 7. B-roll and graphics over a talking head
For each sentence, decide what the viewer should look at.

| Treatment | Use it for | Rules |
|---|---|---|
| **Face** | the opening, an opinion, a confession, a turn, the call to action | nothing on top |
| **Overlay** | one concrete thing worth seeing: a number, a name, a short list | in the empty area, never over eyes or mouth, one idea at a time, leaves when the line moves on |
| **Cover** (full screen) | numbers, comparisons, a process, a product, anything with three parts | shows the line, does not decorate it |

- **Open on the face, and usually close on it.** A voice over graphics with nobody seen yet belongs to no one.
- **Whole sentences.** A cover starts and ends in a pause. Half a sentence on a graphic and half on the face loses both.
- **No ping-pong.** In films over a minute keep covers at 3 to 8 s and the face between two covers for at least 3 s [J]; in shorts `crafts/viral-edit.md` section 5 holds. If that does not fit, join the covers or use an overlay.
- **No long bare stretches.** After about 8 s of face alone, change something [J]. Every two seconds the camera room decides, and "stay on the face" is a decision, if it says why.
- **The picture says what the line says.** Best source first: the user's own footage and screens, a graphic drawn here, a licensed picture. A stock clip that is only "about" the subject is worse than plain words.
- **Use what is true.** Only words the speaker says, and numbers from them or from a source. If a number in the speech looks wrong, leave it off screen and tell the user.
- **State changes on the word.** One graphic that ticks, fills or turns as the words arrive beats five cards.
- **Finish early.** The last movement stops about .4 s before the cut, so there is time to read.
- **Room match.** Bright room, light graphic; dark room, dark graphic.
- During a cover, stop the captions if the graphic carries the words.

**When each element moves.** Context (axes, empty cards, the object) may arrive about .2 s before its word. A fact (a price, a percentage) becomes readable **on** its word. A punchline or an answer waits: showing it early spoils it.
```js
const q = T.words.find(x => /trenta|30/i.test(x.w));
{ id: 'cover', start: q.s - .4, end: q.s + 3, order: 1, bg: '#f4f1ea', layers: [S.text('30%', { size: 300, at: .4, dur: .15 })] }
```
The talk shot keeps running underneath and the voice never stops. `order` puts the cover above the talk and the captions above both.

In a product demo the screen is the subject: hide notifications and private data, zoom to the part in use, let each result rest before the next click.

## 8. Hiding jump cuts
Best option first: cut in a real pause; cover the join with B-roll that belongs there; change the shot size; dissolve for .2 s; or leave it. A clean jump cut is an accepted style, a visible trick is not.

- **Change of size.** 1.07 softens a join. About 1.3 reads as a second camera. More than 1.5 reads as an effect, so keep it for one or two lines [J].
- **Push on a sentence, not on a word.** Move during the pause before it, in .4 to .6 s, then hold still until it ends: `pan: [[0,[0,0,1]], [4.2,[0,0,1]], [4.7,[0,0,1.14],'inOut'], [8.1,[0,0,1.14]], [8.6,[0,0,1],'inOut']]`. Do not do it on every sentence: the wide shot is what makes the close one mean something.
- No slow endless zoom and no fake shake on a face. Over a talking person they read as a fault.
- A flash, a whip or a light leak marks a new section, never a join.

## 9. Two cameras, or a separate microphone
```
studio listen -Film assets/camA.mp4,assets/camB.mp4
```
It prints how many seconds B started after A, and a confidence. Above 1.3 is usable. Short clips with few sounds fail: give it at least half a minute of speech. Below 1.3, or when the offset is close to 30 s (the limit of the search), do not trust it: find a clap, a door or a hard consonant in both files and set the offset by hand.

```js
const off = 2.34;                                                       // B started 2.34 s after A
const x = 6;                                                            // film second where the shot on camera B starts
{ id: 'camB', start: x, end: x + 3, order: 1, layers: [S.clip(b, { time: t => T.source(x + t) - off })] }
```
- **One sound for the whole film**, the best microphone. Changing microphones at each cut is heard at once.
- The sync aligns sound, not lips. Check one hard "p" or "b" in a still.
- **Drift.** Two devices that recorded for more than about ten minutes may slide apart. Check the offset near the end too. If it moved, correct each piece with its own offset.
- Change camera on a sentence, a turn or a gesture. Use the second angle to hide joins first, variety second.
- Match B's colour to A first (section 12).

## 10. Several speakers
- Show the speaker, and spend a second on the listener when the reaction says something.
- Do not cut to someone for a "yes" or a laugh under about 1 s. It becomes a tennis match.
- When two people talk at once, use a wide shot or a split screen.
- Loudness on separate microphones suggests who is speaking. It is not identification: names come from the user.
- Put the name and role on screen once, at the first real sentence.
- In an interview, do not move an answer under a different question.

## 11. Things behind a person
A big word or an object between the speaker and the wall gives depth. It needs three things:
1. **A locked camera.** On handheld footage the object slides.
2. **A cut-out of the person** with transparency, a WebM (VP9 alpha) or PNG that covers the same seconds as the original. The engine does not make it. Free local tools exist, but check their licences: some popular background-removal models are non-commercial and one common video matting model is GPL. Many editors export a cut-out too.
3. **Overlap.** Head or shoulders must hide part of the object, or it is only a sticker.

```js
layers: [S.clip(c, { from: 12 }), S.text('ZERO', { size: 420, y: -330, at: .2 }), S.clip(cut, { from: 0 })]   // original, word, cut-out
```
Use the same crop, zoom and timing on both clips. Look at hair, hands and chair edges in a full-size `still`. Two to four words per film at most: every time after that it is worth less. Do not repeat the word in the captions.

Without a cut-out, use the empty wall beside the head, or make the graphic a cover.

## 12. Colour
Correct first, then match, then style. Style never repairs a wrong white balance.

1. **Correct** the talking head so that skin looks like skin. Small moves.
2. **Match** everything else to it: brightness first, then warmth, then saturation. Compare two stills side by side. If a clip needs a violent correction, choose another clip.
3. **Style** lightly on people. Tape, print or mono looks are for inserts, or when asked.

Inside the engine colour is per shot: `grade: { base: 'none', temp: .04, sat: .95, contrast: 1.05 }` or a library grade. The `look` option works on images, not on clips. Two sources that need different corrections go in different shots.

- Product and brand colours must stay true: use `grade: 'none'`, or tell the user what moved.
- Do not lighten, slim or smooth a person unless they asked.
- To hide a face, a plate or an address, cover it with a solid shape for **every** frame where it shows, plus a margin. Blur can sometimes be reversed, and one missed frame gives it away.

## 13. The FFmpeg lane
Use it to **prepare** files for the engine, or to finish a simple job without it. Try any command on five seconds first (`-t 5`). `-n` refuses to overwrite. They are standard patterns and depend on the build: read the output.

**Probe first, always**
```
ffprobe -v error -show_entries stream=codec_name,width,height,pix_fmt,r_frame_rate,avg_frame_rate,color_transfer,color_primaries,channels:stream_side_data=rotation:format=duration -of json in.mp4
```
| You see | It means | Do |
|---|---|---|
| `r_frame_rate` differs from `avg_frame_rate` | variable frame rate (phones, screen recorders) | convert to a constant rate |
| `color_transfer` is `arib-std-b67` or `smpte2084` | HDR | tone-map; relabelling alone gives grey or burnt pictures |
| `pix_fmt` with `10le` but `bt709` | 10-bit SDR | do not tone-map |
| flat grey picture tagged as normal | a log profile | apply the camera's own LUT first |
| `rotation` is not 0 | phone held upright | re-encoding turns it upright |

**Make any file safe for the engine** (constant rate, upright, normal sound)
```
ffmpeg -n -i in.mov -vf "fps=30,format=yuv420p" -c:v libx264 -crf 16 -preset medium -c:a aac -b:a 192k -ar 48000 -movflags +faststart safe.mp4
```
Keep 60 for sport and games: halving the rate damages fast motion.

**Take out a section, exactly**
```
ffmpeg -n -ss 612.4 -i in.mp4 -t 42.7 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 part.mp4
```
With `-c copy` it is instant but starts on the previous key frame, sometimes seconds early. Use that only for a rough section you will cut again.

**HDR to normal** (the build needs `zscale`)
```
ffmpeg -n -i hdr.mov -vf "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p" -c:v libx264 -crf 16 -c:a copy sdr.mp4
```
**Log to normal:** `-vf "lut3d=file=camera.cube,format=yuv420p"`

**Find pauses:** `ffmpeg -hide_banner -i in.mp4 -vn -af silencedetect=noise=-35dB:d=0.6 -f null -`. The right level depends on the room: set it about 10 dB under the voice and above the noise.

**Vertical crop**, centred at 42% of the spare width
```
ffmpeg -n -i in.mp4 -vf "crop=trunc(ih*9/16/2)*2:ih:(iw-ow)*0.42:0,scale=1080:1920:flags=lanczos,setsar=1" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy v.mp4
```
**Full width over a blurred copy**
```
ffmpeg -n -i in.mp4 -filter_complex "[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=30[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,setsar=1[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy v.mp4
```
**Stabilise, then brighten, then denoise**, in that order: brightening reveals the noise, so the denoiser must come after it. Stabilising crops the edges, so do it before framing.

**Join** pieces with the same codec, size and rate: `ffmpeg -n -f concat -safe 0 -i list.txt -c copy joined.mp4`. If anything differs, use the `concat` filter and re-encode.

**Clean extracted voice:** `-af "highpass=f=80,afftdn=nr=12"`. More reduction makes voices watery. Sound levels and loudness are in `sound.md`.

**Cut-out for the engine:** `-c:v libvpx-vp9 -pix_fmt yuva420p -crf 24 -b:v 0 cut.webm`. H.264 throws transparency away without a warning.

Keep intermediates at `-crf 16` to `18` and re-encode as few times as possible.

## 14. Costly mistakes
| Mistake | What happens |
|---|---|
| Graphics placed before the cut is final | everything after the change is late |
| Picture and sound cut from two separate lists | rounding adds up and lips slide |
| `audio: { voice: T.voice }` forgotten | the picture is right and the film is silent |
| The clip's crop changed but not the cut-out's | a ghost around the person |
| Captions burned in before the crop | words cut off, or blurred by the enlargement |
| Trusting one good frame | the subject moves: check the start, the middle and the end of each piece |
| A cut in the last .1 s of a word | the ending disappears ("importan-") |
| Last clip shorter than the voice | the end freezes on one frame, or goes black in FFmpeg |
| Loud room noise raised to speech level | hiss becomes the subject; leave silent clips quiet |
| Correct loudness taken as proof of no distortion | check the peak as well |
| Tone-mapping a normal 10-bit file | flat, strange colours |

## 15. Export
The engine writes H.264 with AAC at 48 kHz, ready to upload. Deliver in HD; `render -Quality 4k` when the user asks for it and the source is 4K; do not sell an enlargement as 4K. Platform limits and bitrates are in `../references/distribution-playbook.md`.

With FFmpeg: H.264 High, `yuv420p`, even width and height, constant frame rate equal to the source, `-crf 18`, AAC 192k at 48 kHz, `-movflags +faststart`. For an editor who will continue the work, give ProRes 422 HQ, or ProRes 4444 when transparency is needed.

Also give the user the cut list as text (source time, film time, line), so another editor can rebuild it.

## 16. Check before delivery
- `joins`: three frames before and after **every** cut on one page, with the silence at each join, the holes in the sound and the frames that flash alone. Look for a blink, a half gesture, a jump in brightness; listen where it says that the voice is cut inside a sound.
- Read `T.words` aloud as one text. Does it still say what the person meant?
- Voice and lips agree at the start, in the middle and at the end.
- No graphic touches eyes or mouth at any moment it is visible.
- Every cover starts and ends in a pause.
- The original files are untouched.
- Tell the user what you removed, what you were unsure about, and that nobody has listened to the result yet.

Built from: kajisho5/ffmpeg-skill, ychoi-kr/claude-ffmpeg-skill, AgriciDaniel/claude-shorts, kurbaitaev/ghost-editor, bangtutorial/bang-motion, iart-ai/motion-skills, Barty-Bart/motion-graphics, heygen-com/hyperframes, openfilm/openfilm; engine recipes written and tested on our own engine.
