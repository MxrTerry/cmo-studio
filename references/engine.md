# Film engine

A film is one JavaScript file, `film.js`. The engine draws every frame in headless Chrome or Edge at the output resolution (real 3840x2160, not an upscale), scores it, masters the sound and writes an H.264 MP4. Nothing else to install.
Code samples in the other reference files explain ideas; **this file is the API**.

**Contents:** 1 Commands · 2 film.js · 3 Units and formats · 4 Animated values · 5 Layers · 6 Text · 7 Camera · 7b Powers · 8 Shots, transitions, mirrors · 9 Grade and lens · 10 Kit · 11 Scene library · 12 Worlds, 12b Real footage · 13 Board and plan · 13b The plans the engine reads · 14 Sound · 15 Voice · 16 QA loop · 17 Speed · 18 Problems

## 1. Commands
Windows: `powershell -ExecutionPolicy Bypass -File <skill>/scripts/studio.ps1 <command> -Project <folder> [options]`
macOS, Linux: `python3 <skill>/scripts/studio.py <command> --project <folder> [options]` (same option names, lower case, two dashes)

| Command | Does | Useful options |
|---|---|---|
| `doctor` | first time or not, browser, Openverse key and its confirmation, voice key | |
| `ready` | the first setup is done (`references/setup.md`) | `-Film "without: ElevenLabs"` |
| `new` | creates a project from the template | |
| `board` | three routes from `brief.json`: place, letters, camera, light, cut, colour, marketing seats, as a picture and as data | |
| `frames` | checks `frames.json` shot by shot and draws the colour script | |
| `sheet` | contact sheet with times and shot names, a few seconds | `-Format 9:16 -N 30` or `-At 1.2,4,7.5`, `-Cols` |
| `still` | one full-quality frame | `-At 4.2 -Quality 4k` |
| `lint` | small text, unreadable speed, unsafe areas, contrast, dead air, pace | `-Format` |
| `audio` | writes `mix.wav`, prints loudness per second, music and every effect against the voice | |
| `joins` | every cut on one page, three frames before and three after: `out/joins-9x16.jpg`. Prints the silence at each join of a voice, pauses of .3 s left inside, sound holes, frames that flash alone near a cut | `-Format 9:16 -From -To` |
| `render` | the MP4 | `-Quality draft/hd/2k/4k` (HD if you say nothing; 4K only when the user asks for it after seeing the HD) `-Format 16:9/9:16/1:1/4:5 -From -To -Fps -Out`. `-Rate .28 -Out name-light.mp4` = the same film at 28% of the bits, for a chat or a phone (47 s in HD: about 25 MB). It stops with "Encoding error" on a busy computer? Make the small copy with `-Quality draft` (37 s: about 20 MB) |
| `measure` | measures any video in the project: cuts, pace, light, palette, tempo | `-Film out/film.mp4` |
| `letters` | the same line in several typefaces, on a frame of the film: `out/letters.jpg` | `-Film "line one/line two" -At "Fraunces:wght@400|Archivo:wght@800" -Out assets/frame.jpg` |
| `dailies` | every shot without words, numbered: `out/blind.jpg`, and `out/dailies.json` with the words. Only new, changed or failed shots | `-N all` for every shot |
| `shotlist` | every camera decision of `camera.json` on its frame, with its reason: `out/shotlist.jpg` | `-Format 9:16` |
| `sieve` | every shot against every question, joined from all the plans: `out/sieve.jpg`, `out/sieve.md` (what is still open) | `-Format 9:16` |
| `colours` | real frames in the 34 looks: `out/colours.jpg` | `-At 4.2,12.8`, `-Out "earth-tones,pastel"`, `-Cols`, `-Format 9:16` |
| `masks` | every shot of a second or more: as it was, masks drawn, lit again, first and last instant, with the light measured: `out/masks.jpg` | `-At "s3,s6"`, `-Format 9:16` |
| `effects` | one real frame under 67 effects (the two of time, `freeze` and `stutter`, need a film): `out/effects.jpg` | `-At 4.2 -World "0.45,0.4"` (where the subject is), `-Out "blur-cinema,streak"`, `-Format 9:16` |
| `turns` | one real cut crossed in the 27 ways of `library/effects.js`: `out/turns.jpg` | `-At s6` (the shot that comes in), `-Out "ink,zoom"`, `-Format 9:16` |
| `soundmap` | frames, wave of the finished mix, a pin for every sound: `out/soundmap.jpg` | `-Format 9:16` |
| `sounds` | real recordings for each moment, from Openverse, free and with nobody to credit, measured, the best first: `out/sounds.json`, and `out/sounds.html` to hear them. Then `get -Film picks` (number 1 of each) or `get -Film ov:<id> -Out door.mp3 -Force` for another | `-Film "door=door creak close@1.5 \| shop=room:small shop ambience"`, `-N 6` for each. Up to four moments in one command; the ones of before stay |
| `foley` | plays the engine's own sounds, one after the other: `out/foley.wav`, `out/foley.json` (level, peak) | `-Film "whoosh,switch"` |
| `vm` | not a command of `studio`: `scripts/vm.ps1` or `python3 scripts/vm.py`. The living memory of 24 niches: `niches`, `show`, `draw`, `job`, `check`, `share`, `settings` (`agents/scout-room.md` D.1, D.4). `VM_OFFLINE=1` keeps it off the network, `VM_REPO=owner/name` reads a private one | `draw -Niche travel-places -Out C:\film` |
| `trends` | the common memory: forms that held real strangers, the newest from GitHub. `-N <id>` writes `reference.json` and `study.json` in the project (`agents/scout-room.md` D). It only reads; `CMO_OFFLINE=1` keeps it off the network | `-N good-then-poor` |
| `launches` | a startup, a product, a feature to launch: searches the 12,000 launch videos of Best Launch Videos (bestlaunchvideos.com), one for each maker, the nearest first, those that held people moved up. `-Q "@handle"` lists every launch of one maker, newest first, twelve at most: there you see which did not work. `-N <id>` shows one in full, with its page and its scenes when there are. The list is kept two days in `~/.cmo-studio` and searched on this computer: the words are sent nowhere. English words for what it is and for whom, not for how it is filmed; `a/b` = either word. `CMO_OFFLINE=1` uses the last copy (`agents/scout-room.md` E) | `-Q "invoices for dentists"`, `-To 60` (seconds at most), `-From 20`, `-At 2026-10` (from that month on), `-Format 9:16` (only vertical) |
| `laws` | the laws on the first cut, in a few seconds: idea, length, voice, score, hook, beats, director, motion score, living movement, drawn objects (`crafts/laws.md`) | `-Format 9:16` |
| `check` | the gate: one test per department, `out/check-16x9.json` (one file per format). `render` in 2k and 4k needs a PASS of the film as it is now and a `finishing-16x9.json` (same `stamp` as the check) without open P0 or P1. Pieces longer than 3 s count as masters too. HD is free, but until the check passes it is named `trial-` and TRIAL is written on every frame | `-Format 9:16` |
| `log` | adds a film to `studio-log.json`, one folder up, without rendering (a master does it by itself) | |
| `score` | the audience gate, reads `audience.json` | |
| `find` | searches the archive by sector, mood, decade, director or word (Italian too): `out/find.jpg`, `out/find.json` | `-Film "medicine calm"`; `-Quality live` adds open archives and the photographs of Openverse (one of its few daily searches). A film found with an id that begins with `nasa:` is not opened by `clip`: give `clip` the direct link of the file |
| `grab` | frames of a long film without downloading it | `-Film <id> -N 12`, or `-At 232,1007` to save them in `assets/` |
| `clip` | a few seconds of a film, saved in `assets/`: picture only, no sound, 60 s at most (to keep the sound: `crafts/edit.md` section 13) | `-Film <id> -From 232 -To 238` |
| `price` | what the shots planned as generated would cost; free, needs no key | `-N <frames> -Quality 1080p` |
| `imagine` | small still frames for one shot, into `out/made/` | `-Film <shot> -N 3 -Format 16:9` |
| `animate` | moves the frame chosen in `made.picked`, into `assets/made-<shot>.mp4` with its rights line | `-Film <shot> -Quality 1080p`; `-Force` = second and last attempt |
| `get` | downloads a whole file and writes its rights line | `-Film <id or link> -Licence "..." -N <max MB>` |
| `beats` | reads a piece of music: tempo, beats, lifts, falls, silences, energy: `out/beats-<name>.json` | `-Film assets/sound/music.mp3` |
| `listen` | finds speech and silences in a recording, or the offset between two. With a transcript: what to doubt in it, every attempt at every line, the pauses that hold a laugh | `-Film assets/talk.mp4`, `-Film talk.mp4,talk.srt,script.txt` |
| `camera` | reads the camera of a reference, shot by shot: `out/camera-<name>.json` | `-Film assets/ref.mp4 -From -To` |
| `track` | follows one thing in a clip and keeps its movement for `S.clone` (section 7b): `out/track-<name>.json`, `.jpg` | `-Film assets/ref.mp4 -At 1.2 -To 2.6 -World "x,y,w,h"` |
| `quote` | reads `voice/score.json`: length, cost, mistakes. Free, no key | |
| `voices`, `credits` | voices to choose from; what is left on the plan | `-Search -Gender female -Language it` |
| `voice`, `sfx`, `music` | make the lines, effects and music of the score with ElevenLabs. They spend the user's credits | `-Film <id>` redoes one and keeps the old take |

Output goes to `<project>/out/`. `-Timeout 50` stops any command after that many seconds. `grab -N` gives a contact sheet and is quick; `grab -At` saves one file per time and takes one or two seconds for each, so ask for six at most.

## 2. film.js
```js
export const fonts = ['Geist:wght@400;500;700', 'Newsreader:ital,opsz,wght@1,72,400']; // Google Fonts specs, or {family, src:'assets/x.woff2'}
export default async (S, kit, lib) => {
  lib.brand({ paper: '#f4f1ea', ink: '#121214', accent: '#ff4a1c', head: 'Geist', weight: 500, alt: 'Newsreader', grade: 'clean-daylight' });
  const shot = await S.load('assets/app.png');
  const s = []; let t = 0; const add = (name, dur, o) => { const r = lib[name]({ at: t, dur, ...o }); s.push(...r); t = r.end; return r; };
  add('statement', 2.2, { text: 'Your launch gets *three* seconds', handles: true });
  s.push({ id: 'own', start: t, end: t += 2.5, bg: '#0b0b0c', grade: 'black-studio', in: { type: 'whipL', dur: .35 },
    camera: { yaw: [[0, -20], [2.5, 12, 'sine']], blur: .4 }, layers: [S.image(shot, { w: 1300, radius: 20, shadow: true })] });
  add('end', 2.6, { name: 'Acme', line: 'Ship it on Tuesday', url: 'acme.com' });
  return { title: 'Acme launch', slug: 'acme', fps: 30, bpm: 120, shots: s, audio: { music: { style: 'pulse', energy: [[0, .3], [4, .8]] } } };
};
```
Film fields: `title, slug, fps (30), duration, grade, lens, bg, matte, shutter (180), bpm, shots, audio`.
Fields the gate reads: `cues` (from `cues.json`: `{shot, shows, link, bridge, dark}`), `type: {why}`, `own: ['logo']` (files that belong to the brand and may return), `picture: true` on an overlay shot that belongs to the picture (a card, a screen, a drawn object: the blind viewer sees it, captions stay hidden), `name: true` on a text layer that is a brand name of up to three words (the blind viewer sees it: there the name is the picture), `talk: {clip, words}` (a talking head: its recording may return, its words are the transcript on the film clock), `allow: {'rule': 'reason'}` (the rule is the word in brackets at the end of a `check` line).

## 3. Units and formats
- 1 unit = 1 pixel of a 1080-class frame. Origin in the centre, **x right, y down, z toward the viewer**. Wide is 1920x1080, tall 1080x1920, square 1080x1080, 4:5 1080x1350.
- `S.W S.H S.format` (`wide|tall|square`), `S.pick(wide, tall, square)` for any value that changes. One film.js serves all formats: re-layout, do not crop.
- `S.safe` = `{x,y,w,h,l,t,r,b}`: where text survives feed interfaces. Centre tall text on `S.safe.y` and keep it within `S.safe.w` (820): the tall box is off-centre because platform buttons sit on the right. For paid placements use the stricter box in `design-and-type.md` section 9.

## 4. Animated values
Any position, scale, opacity, camera or shot value can be a number, a function `(t, u) => n` (seconds, 0..1 of the shot) or keyframes `[[time, value, easeIntoThisKey], ...]`.
Eases: `linear in out inOut sine outQuart outExpo inExpo inOutExpo back spring apple swift ramp hold`.
A move that crosses a cut should be `linear`, or every shot seems to brake. Use `S.rng(seed)` and `S.noise(t)`, never `Math.random()`.

## 5. Layers
Common: `x y z rx ry rz s o blur at until order blend('add'|'screen'|'multiply') shadow(true|{size,o,y,color}) radius tint tintA pop({from,dur,ease}) wipe(+wipeDir 'right'|'left'|'up'|'down')`. Times are seconds from the shot start. **Pictures swapped inside one shot** (`at`/`until` on the beat): let each one end .004 s after the next one starts. On a tempo that divides the frame rate a cut falls exactly on a frame, and a gap of a thousandth is one black frame.
| Call | Notes |
|---|---|
| `S.text(str, opts)` | section 6 |
| `S.rect({w,h,color,radius,stroke,soft,sx,sy})` | `stroke` = outline only, `radius:'round'` |
| `S.image(await S.load(url), {w,h,focus:[x,y],pan:[[t,[x,y,zoom]],..],look,fit})` | `look`: `mono`, `duo:#dark,#light`, `halftone:#dark,#light`, `print`. Paths are relative to the project |
| `S.draw(w,h,(ctx,{t,u,w,h})=>{},{static,pad})` | anything you can draw on a canvas, whose origin is its **top left** corner (the origin of the film is the centre); the way to build a client's own interface or object |
| `S.group(layers,{x,y,z,s,rz,o,at})` | shared transform; children cannot be functions |
| `S.feedback({s,rz,zoom})` | the previous frame as a texture |
| `S.clip(await S.footage(url), {from,speed,time,w,h,focus,pan,radius,loop})` | real footage, frame-exact; fills the frame unless `w` and `h` are given. Section 12b |
| `shaderLayer(S, name, opts)` | after `await import('../l/shaders.js')` inside the film function: light, liquid, cloth, print; `crafts/worlds.md` section 2 |

## 6. Text
`S.text('Say *this* {icon}\nnow', {...})`: `*emphasis*` uses `em:{}`, `{name}` draws `inline:{name:{w,h,draw(ctx,w,h)}}`, `\n` breaks.
`font size weight style color tracking(em) lead align maxW split('word'|'char'|'line'|'none') enter at dur stagger ease from('start'|'center'|'end'|'random') exit:{type,at,dur} gradient outline`
Enter and exit types: `rise mask blur fade scale slam flip depth type decode left none`.
Returns `.w .h .inDur .box(/regex/?)`: use `lib.boxOf(text)` for a box in shot coordinates (handles, markers).

### 6b. Letters and movement (what the motion score asks for)
Every entrance above is a preset. The motion director dictates poses, and the engine plays them:

```js
// a pose is where a letter comes from: x y in heights of the letter, z units, rx ry rz degrees, s scale, blur, o opacity
S.text('NOBODY', { split: 'char', stagger: .03, dur: .5, ease: S.spring(.3), enter: { y: -2.4, rz: -6, o: 1 } })                  // cut paper, falls, goes a little past and comes back
S.text('one of them lies', { enter: (i, n, w) => w === 'lies' ? { x: 1.2, ry: 70 } : { y: .3, o: 0 }, exit: { type: { y: .8, rz: 4 }, at: 2.4, dur: .22 } })  // each word its own way in and out
S.text('slower', { split: 'char', live: (i, t, n) => ({ y: Math.sin(t * 2 + i * .7) * .04, s: 1 + .03 * Math.sin(t + i) }) })   // alive after landing: (index, seconds, how many, letter)
S.text('louder', { font: 'Bricolage Grotesque', grow: [[0, 200], [.7, 800, 'settle']] })                              // weight that changes: variable fonts, loaded with a range (wght@200..800)
S.path('M0 200 C300 0 600 400 900 200', { w: 900, h: 400, at: .2, dur: .9, width: 8, color: '#111', head: 14 })    // a line that draws itself
const p = S.along('M0 0 C200 -300 600 -300 800 0', { at: .3, dur: 1.1, ease: 'glide' });  S.rect({ id: 'card', x: p.x, y: p.y, rz: p.turn })  // an object on a path
const body = [[0, -400], [.5, 0, S.spring(.2)]];  S.rect({ id: 'plate', y: body });  S.text('9 am', { y: S.lag(body, .07) })               // what is attached follows, late
```
- Curves: every name of `crafts/motion.md` 2, plus `glide settle launch slam`, `S.spring(bounce)`, `S.windup(amount, part, then)`, or any `t => 0..1`.
- Give an `id` to every layer that moves and is not a written line: `motion.json` names it. A drawing that contains words needs `says: 'the words'` or the hook law cannot read it. **A word printed on an object is part of the object: draw it** (the name on a window, a label): the blind viewer's sheet hides every `S.text`, and a stranger must be able to read what is printed on things.
- `laws` compares the frame of the start (`at`) and of the landing (`at + dur + stagger x (n - 1)`) with `motion.json`.

## 7. Camera
`camera: {x,y,z,zoom,lens,yaw,pitch,roll,focus,blur,shake}`. `lens` in millimetres: animate it alone for a dolly zoom. `blur` is aperture, `focus` the sharp z. `shake` .3 to 1 for handheld. `roll` turns everything in the shot, words too: put headlines in an `overlay:true` shot, and zoom to about 1.8 during a half turn or the corners show. Real perspective: give layers different `z` before you add camera moves.

## 7b. Powers
`engine/powers.js`. What each one makes the viewer feel, and when it looks cheap: `crafts/powers.md`. All are pure functions of time: any frame can be drawn alone. The layers take the usual options (`x y z s rx ry rz o id at until`), write their own `says` when the source is a text, and give `.lands` (second of the landing) for the sound. A source is a text, a drawing `(ctx, {w, h}) => {}` with `w, h`, or an image where noted. Milliseconds: one 1080x1920 frame on a laptop with integrated graphics; layers that move are painted once per shutter sample (8 in HD).

**Movement: numbers, no cost**
```js
const hero = S.track([0, 0], [[.4, [300, -200], 'morph'], [1.1, [-200, 100], 'press'], [1.8, [0, 0], 9, .72]]); // x: hero.x, y: hero.y
const eye = S.chase(t => [hero.x(t), hero.y(t)], { dur: 2.4, freq: 6, lead: .15, share: .8, max: [200, 200] }); // camera: { x: eye.x, y: eye.y, zoom: eye.zoom }
const hop = S.hop([[-300, 200], [0, 200], [250, -40]], [.3, .8, 1.4], { height: 190 });                         // x y sx sy rz: hop.x ...; hop.contacts = seconds of the touches
```
- `S.track(start, [[second, value, preset | freq, damping], ...])`: one spring whose target changes and which keeps its speed. Presets `morph press camera heavy soft`. Use it when something changes its mind while moving; for one movement keyframes are enough.
- **Order in depth.** There is no depth test: layers are painted by the `z` of their centre. When planes are tilted or stand behind one another give each its `order` (1 = first, furthest), or the table covers the laptop's lid.
- **For the laws:** `steady: 'why, in four words'` on a layer that moves at one speed on purpose (a wheel, rain); `starts: s` when a drawing begins to act later than its shot; `says: 'WORDS'` when a drawing contains writing. In the film: `objects: [{ name, shot, at, parts: ['id', ...], hinges: [['id', 'id']], real: 'its measures in life' }]`, or `objects: 'none: why'`.
- `S.chase(who, {dur, freq, lead, share, stations, breathe, max})`: a camera that follows late and looks ahead. `stations: [[from, to, [x, y], weight]]` are places where it stops.
- `S.hop(points, times, {gravity, hold, squash, stretch, lean, height})`: real parabolas, squash at the contact, base on the ground.

**`S.solid(source, {...})`**: a thing with thickness, ray-marched. 20 to 40 ms.
```js
S.solid('NOVA', { font: 'Archivo', weight: 900, size: 300, material: 'chrome', gloss: .5, yaw: [[0, -24], [2, 8, 'out']], light: [[0, -18], [2, 14]], letters: { stagger: .11, dur: .8 } })
```
- `material`: `chrome gold clay paper glass-dark`, or `{base, color, rough}`; `color` for clay and paper. `depth` (.2 of the size) and `bevel` (.022) in film units. `yaw pitch roll light` are numbers, keyframes or functions, in degrees.
- `stand`: `'floor'` (default: shadow and, with `gloss`, reflection), `'wall'` (lies on the background), `null`. `letters`: they flip up one by one. `into: {to, w, h, at, dur}`: the metal becomes another shape.
- Never over a photograph with another light, never for a sentence: one to six letters or a mark.

**`S.morph(a, b, {at, dur, ease, mode, color: [from, to], a: {}, b: {}})`**: a shape becomes another; the middle always has the ink of both. 1 to 2 ms.
```js
S.morph('NOISE', 'ONE', { font: 'Archivo', weight: 900, size: 280, at: .4, dur: .8, color: ['#121214', '#e4572e'], b: { size: 420 } })
```
- `mode: 'outline'` keeps corners sharp: for two single silhouettes. `'field'` melts: for words. Without `mode` it chooses. `at` is the second of the change; the first shape is there from `on` (0). Never between two long words: the middle is a stain. `S.field(source, {...})` is the distance field alone.

**`S.gather(source | image, {at, dur, from, scatter, swirl, colors, release: {at, dur, to}})`**: grains arrive and become the thing, exactly; `release` blows it away. 2 to 3 ms.
```js
S.gather('SALT', { font: 'Archivo', weight: 900, size: 360, color: '#f3efe6', at: .1, dur: 2.2, from: 'left', release: { at: 3, dur: 1.4, to: 'right' } })
```
- `origin: [x, y]` with `originSize`: they come out of an object in the shot. `max` grains (9000; a photograph wants 14000).

**`S.shatter(image | drawing, {w, h, at, hit: [x, y], pieces, style: 'glass' | 'stone', slow})`**: cracks, then real pieces with a thickness. 3 ms.
```js
S.shatter(photo, { w: 980, h: 1300, at: .4, hit: [140, -260], pieces: 110 })   // what is behind it is the layer before
```
- `hit` is measured from the centre. `slow: t => t < .35 ? t : .35 + (t - .35) * .35` is slow motion. A drawing with words needs `says`.

**`matte` on `S.clip` and `S.image`**: what you draw is where the picture shows, with a living edge.
```js
S.clip(v, { from: 1, matte: (c, { t, w, h }) => { c.lineWidth = 250; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w * S.ease.out(S.clamp(t)), h / 2); c.stroke(); }, edge: { rough: 26, size: 90, boil: 8 } })
```
- `rough` how torn, `size` of the teeth, `boil` how many times a second the edge changes. `matteStill: true` if the drawing does not move.

**`S.clone(json, {dur, amount, still, smooth, at, size})`** gives `x y s rz`: the movement of one thing in a reference. First `studio track -Film assets/ref.mp4 -At 1.2 -To 2.6 -World "x,y,w,h"` (centre and size of a box on it, from 0 to 1), then **look at `out/track-ref.jpg`: the box must stay on the thing**.
```js
const mv = S.clone(await S.json('out/track-ref.json'), { dur: 1.2 }); S.rect({ w: 220, h: 220, x: t => 300 + mv.x(t), y: mv.y, rz: mv.rz })
```
- `track` also says where the speed peaks, how far it overshoots and the nearest curve. The path is measured in heights of the picture: `size` is that height in units (default: the frame; a wide reference in a vertical film wants about 1080, or the thing leaves the frame). It needs texture under the box; it stops, and says so, when the thing is hidden.

## 8. Shots, transitions, mirrors
- Shot: `{id,start,end,bg,camera,layers,in,grade,lens,view,viewZoom,viewRadius,mirror,fisheye,rgb,overlay,motionBlur,sfx,order,o}`.
- `bg`: colour, or `{type:'linear'|'radial'|'mesh',colors,angle,size,speed}`.
- `in:{type,dur,ease,at,quiet}`: `cut fade whipL/R/U/D pushL/R/U/D zoom pull flash spin wipe wipeY iris blinds blocks`. The outgoing shot continues underneath by itself.
- Split screen: shots that overlap in time, each with `view:[x,y,w,h]` in 0..1, keyframes allowed. `overlay:true` = transparent shot on top (captions); overlays always lie above the pictures, `order` sorts them among themselves.
- `mirror`: `right left floor quad` or `{type:'kaleido',n,angle}`. `fisheye` .1 to .5. `rgb` 1 to 6 for a split-colour jolt.

- **Effects:** `fx: [{ type: 'blur-cinema', at: [.45, .4], size: .5, amount: [[0, 0], [.4, 1]], from: .3, to: 2 }]` on a shot (names and moments in `library/effects.js`). Better in `effects.json`, which the engine reads by itself (`agents/effects-room.md`). Turns made with an effect: `in: { type: 'melt', fx: { type: 'blur-zoom' }, dur: .3 }`, `in: { type: 'reveal', fx: { type: 'burn' }, dur: .6 }`; also `in: { type: 'negative' }`. Words stay sharp unless `words: true`. Ready turns by name: `library/effects.js`, `TURNS`.
- **Masks of light:** `masks: [{ shape: 'gradient', side: 'right', reach: .4, soft: .3, do: { light: -1 } }]` on a shot, better in `masks.json` (`agents/look-room.md`, "Light and shadow"). Drawn on the picture, under the effects, the words and the look.

## 9. Grade and lens
**The colour of a film lives in `colour.json`** (`agents/look-room.md`): sections, exceptions, corrections. It wins over `grade` in `film.js`; `colour: false` switches it off. The 34 looks of `library/colour.js` work by id, with a strength: `{ base: 'warm-amber', amount: .6 }`.
Per shot: `none clean-daylight black-studio teal-dread golden-memory bleach-truth neon-night archive-print pop-flat mono-press arctic-glass`, or `{base:'black-studio', sat:.8, contrast:1.1, temp:.05}`. `none` keeps brand colours exact.
Whole film `lens:{grain,bloom,thresh,halation,vignette,ca,bars}`; a shot may override it. `bars:.12` = letterbox.

## 10. Kit
`kit.cursor({path,clicks}) window({w,h,title,image|fn}) phone({h,image|fn}) prompt({text}) counter({to,fmt}) chart({data}) grid() handles(box) marker(box) toast({title,body}) checklist({items:[[label,t]]}) globe() links({links}) particles() wall() ring() scatter() captions(lines)`. `kit.rr(ctx,x,y,w,h,r)` traces a rounded rectangle and starts a **new path**: for a clip with a hole, use `ctx.roundRect` yourself. The source, `engine/kit.js`, is short and documented; read it when you need an option.

## 11. Scene library
`lib.x({at, dur, ...})` returns shots with `.end` and `.t` (key moments). All accept `id, in, grade, bg, layers, sfx`.
| Scene | Main options |
|---|---|
| `statement` | `text, handles, grid, label, push` |
| `burst` | `words:['a',['b',.6]], bpm or step, hold, colors, same` (ignores `dur`) |
| `depth` | `back, mid (layer), front` |
| `converge` | `strands:[{label,bg,grade,scene:({i,w,h,story,size,wide})=>layers}], eventText or eventLayers, silence, ratio, cuts` ; `story(t)` is that strand's clock |
| `mirror` | `text, truth, breakAt` |
| `infinite` | `text` |
| `attention` | `copy:{task,miss,reveal}, secret, odd` |
| `prompt` | `text, zoom, label` ; returns `.t.sent` |
| `tour` | `image or fn, w, h, stops:[{t,x,y,zoom,say}]` |
| `wall` | `card:(i,{w,h,hero})=>layer, n, hero` |
| `steps` | `items:[[title, detail, layer?]]` |
| `compare` | `before:{text,layers}, after:{...}, takeAt` |
| `dolly`, `hawk` | `text` |
| `number` | `to, fmt, label, source` (source is required) |
| `annotate` | `subject (layer), notes:[{x,y,tx,ty,text,side}]` |
| `exposed` | `text` ; draws the film's real shot list, live |
| `place` | `world:{...}` (section 12), `text, sub, place:'centre\|lower\|upper\|left', depth:true` (words stand behind the building), `move, note` (small honest label) |
| `footage` | `clip` (`await S.footage(...)`, or a path in `frames.json`), `from, speed, focus, pan, text, sub, place, credit, veil` |
| `split` | `worlds:[{...},{...}], labels, move` ; two or three places on the same clock |
| `chapter` | `n, text, line, dark` ; documentary pause |
| `evidence` | `title, lines:[...], mark:index, source` ; a page, the camera finds one line, a marker crosses it |
| `plate` | `img, caption, credit, from:[x,y,zoom], to, look` ; an archive picture held long enough to be read |
| `quote`, `lower` | `text, who, source` ; `name, role` (overlay). Real, consenting people only |
| `end` | `name, line, url, mark` |

Helpers: `lib.T` (brand text), `lib.label` (mono), `lib.plate` (text on a plate), `lib.fit`, `lib.boxOf`, `lib.B` (brand values). To change a scene deeply, copy it from `engine/scenes.js` into film.js.

## 12. Worlds: places built in code
For a place that exists, use real footage (`crafts/archive.md`). For a place no camera could reach, build it. `S.world(o, layerOptions)` draws a real 3D place (ray marched, output resolution, no licence to clear). `lib.place` wraps it with words.
```js
S.world({ build: ['palace', { type: 'city', at: [0,-1,-62], s: 1.6, material: 'obsidian', accent: 'glass' }, { type: 'figure', at: [-7,0,24] }],
  material: 'marble', accent: 'chrome', sky: 'night', ground: 'water', move: 'push',
  lamps: [{ at: [0,2.6,4.4], repx: 3, nx: 6, color: '#ffb560', power: 5 }],
  sign: { text: 'TOMORROW', w: 30, h: 6, y: 25, z: -9, color: '#8fe3ff', glow: 1.7 } })
```
- `build`: `temple palace dome arcade tower corridor stairs room city monolith ring spheres dunes mountains sea statue screens garden bridge figure`. Several at once: `{type, at:[x,y,z], s, ry, material, accent}`. The first one decides the default camera.
- `material`, `accent`: `marble plaster concrete brick terracotta wood fabric paper sand rock leaf snow brass gold chrome copper glass obsidian water neon light`, or `{base:'plaster', a:'#e4572e'}` for a brand colour.
- `sky`: `dawn noon dusk night void haze studio storm overcast aurora`; change it with `light:{az,el,power,fog,amb,clouds,top,hor,sun}`. `ground`: `water marble obsidian wood sand concrete plaster chrome snow` or `null`.
- `sign`: text, `image: await S.load(...)` or `fn(ctx,{t,w,h})` standing inside the place. Columns hide it, water and polished floors mirror it, it lights what is near. This is how a product screen enters a palace. Put it where nothing stands in front of it, and check.
- `lamps`: warm windows and pools of light; `repx`/`repz` repeats one along a wall. At night a building without lamps is a black shape.
- Camera: `move` (`locked push pull track crane orbit tilt hawk low`), `amount`, `lens`, or `eye:[x,y,z], look:[x,y,z]`, or `cam:{lens:[[0,20],[3,46]], dz:[[0,0],[3,1.3]]}` (share of the distance).
- `S.front(layer, near)` redraws what is nearer than `near` metres above other layers: words between the building and the sky.
- Mirror: `ground:'water'` or `'obsidian'`, or the shot option `mirror:'floor'`.
- **Speed:** at full size a heavy place costs 2 to 4 s per 4K frame on integrated graphics, against .25 s for type. `-World .7` on `render` (or `worldRes: .7` in the film) draws only the places at 70% and keeps words and interface at full size: a 28 s film made entirely of places then took 6.5 minutes. Stone gets slightly softer, so say it when you deliver. Sheets stay fast. Light places: `monolith sea room corridor`; heavy: `palace city garden temple`.
- Say what it is. A built place in a documentary carries a `note` ("Drawn in code", "Reconstruction"), and is never passed off as a real location or a real event.

## 12b. Real footage
```js
const c = await S.footage('assets/loom.mp4');                       // MP4 (H.264) or WebM; c.width c.height c.duration c.fps
S.clip(c, { from: 3.2, speed: .8, focus: [.5, .4] })                // fills the frame; focus keeps the subject in a vertical crop
// below .75 of the speed each picture melts into the next, so slow motion does not go in steps (smooth: false switches it off). A fast gesture then shows a soft double edge: look at two frames in a row
// a focus that starts at 0 or 1 is held at the edge of the clip and then jumps: start from where the crop can really move
S.clip(c, { time: [[0, 3], [1, 3.6], [1.2, 3.6, 'hold']] })         // ramps and freezes: [second in the shot, second in the source]
S.clip(c, { time: S.impact({ hit: 1.8, pose: 12.4 }) })             // a gesture that lands on the drum: options before 1, after .25, peak 3, back 1 (speeds), rise .35, fall .13, hold .12, rest .35 (seconds), dur, from instead of pose
S.clip(c, { aim: true, focus: S.follow(points, { taut: true }) })   // the straightest crop that holds a moving subject; crop .32 = share of the source width that is seen, slack .16
const ear = await S.hear('assets/talk.mp4');                        // the sound of a recording: ear.snap(cuts), ear.floor, ear.loud, ear.weak
const T = S.talk(clip, { words: await S.words('assets/talk.json'), ear, src: 'assets/talk.mp4' }); // talking head without silences and fillers: T.layers T.words T.voice T.dur. gap .5, breath [.22, .34], edge [.12, .4], or pad for the same air everywhere
camera: S.borrow(await S.json('out/camera-ref.json'), 0, 3)         // the camera of shot 0 of a reference, on your own picture, for 3 s
```
Music in `audio.music.parts` may come from several files: give a part its own `src`, and one film can pass through a western, a comedy and a disaster on the cut. `pan: [[0, [x, y, zoom]]]` on a clip or a picture is its crop: x and y go from -.5 to .5 and 0 is the middle, so `[[0, [0, 0, 2.2]]]` shows the centre of the source 2.2 times nearer. `S.clip(c, { twin: other, ... })` shows the frame another clip layer, earlier in the same shot, has already decoded: a wall of thirty crops of one take costs one decode.
`S.match(c, { at: [.52, .47], size: .3, to: .6 })` is a clip cropped so that a shape stands in the same place at the same size in shot after shot (match cut).
Transcripts, captions, reframing, two cameras: `crafts/edit.md`. With `"score": true` the words of a `footage` frame go to the upper third by themselves, because captions own the lower one; `place` overrides. Black bars baked into an old copy are cut by themselves in a `footage` frame (`"opts": {"crop": false}` keeps them). A clip needs a second more than the shot at both ends. Its colour comes from the `grade` of its shot, like any other.

## 13. The board and the plan
| File | Made by | Used by |
|---|---|---|
| `brief.json` | strategist | `board` -> `out/board.jpg` (three routes to look at), `out/boards.json` |
| `look.json` | board, first meeting | `lib.brand`, every later choice |
| `frames.json` | board, second meeting | `frames` -> `out/frames-report.md`, `out/colour-script.jpg`; `sheet -Film frames.json`, `render -Film frames.json` |
The shortest useful one, with no board (the short path):
```json
{ "title": "Test", "slug": "test", "fps": 24,
  "look": { "brand": { "paper": "#f4f1ea", "ink": "#121214", "accent": "#ff4a1c", "head": "Geist", "weight": 500, "mono": "Geist Mono", "grade": "mono-press" } },
  "frames": [ { "id": "street", "dur": 2.4, "clip": "assets/a-12s.mp4", "from": 0.5, "text": "Two words *here*", "credit": "Director, 1929" },
              { "id": "turn", "dur": 2, "scene": "statement", "text": "One line", "sound": "silence" },
              { "id": "end", "dur": 2.4, "scene": "end", "opts": { "name": "Brand", "line": "What it is", "url": "where to go" } } ] }
```
`opts` carries any option of the scene (section 11). `end` needs `name`. For the short path ignore the notes of `frames` about seats and objections; never ignore "cannot be drawn yet".
`frames.json` is already a film. To refine it, start `film.js` from it and replace single frames:
```js
export const fonts = 'frames.json'; // letters chosen by the board
export default async (S, kit, lib) => lib.plan(await S.json('frames.json'), { gate: (a, S, kit, lib) => lib.place({ ...a, depth: true }) });
```
Library grades work by id anywhere: `grade:'golden-hour'`, `'dir:tarkovsky'`, `'style:swiss'`, `'trend:<id>'`. Their grain and glow belong to the whole film, so set `lens` once if you mix several.

## 13b. The plans the engine reads
| File | Written by | The engine | Off with |
|---|---|---|---|
| `camera.json` | camera room | compares it with the film | |
| `colour.json` | colourist | grades every shot | nothing: `check` refuses it |
| `masks.json` | gaffer | lights again every shot of a second or more | nothing: `check` refuses it |
| `effects.json` | motion and effects | adds effects and turns | nothing: `check` refuses it |
| `sound.json` | sound designer | places cuts, contacts, rooms, muffled music | nothing: `check` refuses it |
| `sieve.json` | studio head | joins the five above with the rest of the questions | nothing: `check` refuses it |
| `motion.json` | motion room | `laws` compares its frames with the film | nothing |
| `direction.json` | directors and board | `laws` reads directors, hook, beats, news, silence, asked | nothing |
| `idea.json` | agency, before the scripts | `laws` reads scores, kills, the control and who sends it to whom (`crafts/idea-gate.md`) | nothing |
| `objects.json` | a fresh eye, one large still for each drawn object | `check` compares name, faults and stamp with `objects` in `film.js` | nothing |

The switches `colour: false` and the others exist for a test, never for a film. Changing a plan changes the film: `check` and finishing are done again.

## 14. Sound
```js
audio: { music: { style: 'cinema', bpm: 100, key: 'D', scale: 'minor', energy: [[0,.2],[8,.7],[14,1]], silence: [[14.2,14.8]], tail: .6 },
         sfx: [[2.1,'click'],[8,'riser',{dur:2}]], voice: [{ id:'l1', at: .6 }], lufs: -14, auto: true }
```
- Styles: `pulse cinema mind street bright voyage` (`voyage` is a pipe organ for awe and big ideas). `hits: [12, {at: 30, chords: [5,2,6,0]}]` restarts the bar on those seconds, so the downbeat falls on the turn of the story. A track file can be cut to the film with `parts: [{at, from, to, gain, in, out}]`. The score is synthesised, so it is original and free to use. A licensed track: `music:{src:'assets/track.mp3', gain, offset, loop, fadeOut, silence}` (fade 1.2 s by default). `style: 'none'` is a film without music.
- **The sound of cuts, contacts and places lives in `sound.json`** (`agents/sound-room.md`, part B), read by the engine; `sound: false` switches it off. Every name of `library/sounds.js` is played in code: `sfx: [[3.2, 'drop:plastic', { on: 'wood', gain: .6 }]]`, `beds: [{ name: 'rain', at: 0, to: 12, gain: .25 }]` (rooms: room, hum, wind, rain, sea, city, night, fire, vinyl, tape, underwater, void). A file `assets/sound/<id>.wav` or `.mp3` takes the place of the event with that `id`.
- SFX: `whoosh impact sub riser swell click key pop tick shimmer shutter glitch heart notify success tape`. Per shot: `sfx:[[t,name,{gain,pitch,dur}]]`. Transitions add their own; `auto:false` stops that.
- Files: `sfx: [[3.2, { src: 'assets/sound/paper.mp3', gain: .5 }]]` puts its loudest instant on that second. `beds: [{ src, at, to, gain, fade, duck }]` are places that go on under a scene.
- Voice pieces that touch on the film and come from one file are one take: one level, joins crossed over 35 ms, the room of the recording under them. `audio.tone: false` takes the room off, `true` also puts it between lines placed by hand; `level: false` leaves the levels alone.
- Energy decides which instruments play. Put a drop where the story turns, and a silence before it. Mastering to -14 LUFS (-20 when there is neither music nor voice), peaks under -1 dB, is automatic.

## 15. Voice
The sound author writes `voice/score.json`: casting, words, emotion, pauses, effects, music (`crafts/voice-direction.md`). Then:
1. `quote`: length, price and mistakes. Free, needs no key. Fix the list, tell the user the price, wait for a yes.
2. `voices -Gender female -Language it`: three candidates; the user listens to the links and chooses.
   Voice needs the approved words of the direction board: `direction.json` (`agents/direction-board.md`).
3. `voice`, `sfx`, `music`. What has not changed is not made again. These use a key. With the ElevenLabs connector instead, generate one take and run `take -Film voice/take.mp3,voice/take-words.json` (steps in `crafts/sound-author.md`).
4. In `film.js`:
```js
const say = await S.score();   // say.voice say.sfx say.beds say.music say.words, say.line.l1 = {at, end, words}
audio: { voice: say.voice, sfx: say.sfx, beds: say.beds, music: say.music || { style: 'cinema' } }
{ id: 'caps', overlay: true, start: 0, end: 30, order: 9, layers: kit.captions([{ words: say.words }]) }
```
Without recordings the lines are timed by estimate and stay silent, so the cut can start first. In `frames.json` write `"score": true`. The key is read from the environment variable `ELEVENLABS_API_KEY`, set by the user in their own terminal; it never goes in chat or in a file.

## 16. QA loop

**What `check` tests:** the laws; words approved; no writing on another in any frame; a camera decision for every clip and every two seconds, and a film that obeys it; a colour, light shaped by masks from one second up, an effect or its refusal, a sound or a chosen silence for every cut and shot, recorded and not made by code when it is a real thing; every question of the sieve answered; no second in which nothing happens unless somebody wrote why; a cue for every spoken shot; every shot kept by the picture board; every generated shot with its reason, two searches before it, its chosen still, inside the ceiling; every shot seen by the blind viewer; no clip twice, none from earlier films, no look-alikes; new letters with a reason; different music; nothing burnt or black by accident; one held shot, no metronome, no dangerous flashing; a licence for every file; readable, safe, fast enough.
1. `sheet` in the main format. **Look at the picture.** Fix composition before motion.
2. `sheet -At` around fast moments, then the second format.
3. `lint`; fix, or note why a warning is intended (a `burst` is fast on purpose).
4. `audio`; check the energy line falls and rises where the story does. You cannot hear it: ask the user to listen before publishing.
5. `render -Quality draft` for the user to watch, `measure` it against the target in `edit-library.md`.
6. Lock the cut. A transition eats its first half: start the shot .15 to .25 s before the word, so that the picture is there when the word is. `colours`, `masks`, `effects`, `turns`, `soundmap`: look, then write the plans. `sieve` until nothing is open.
7. `dailies`, the blind viewer, `check` until PASS. `render -Quality hd`, the finishing artist, `finishing-16x9.json` with the stamp of the check.
8. `render -Quality hd` is the delivery; `still -At` on two frames at full size to check edges and spelling. `-Quality 4k` only on the user's request.
A film only for phones takes `-Format 9:16` on every command; its files end in `-9x16`, answers and stamps are kept per format.

## 17. Speed
On a 2019 laptop with integrated graphics: a sheet takes 5 to 15 s; 4K renders at about 4 frames a second, so 30 s of film takes about 4 minutes. Run 4K in the background. Two renders at once share one graphics chip and gain nothing. Motion blur is computed only when something moves.

## 18. Problems
| Message or symptom | Do |
|---|---|
| Google Fonts refused | check the family name and weights on Google Fonts; or ship a font file you may use |
| A place is black | add `lamps`, a `sign` with glow, or `light:{power:2,amb:.4}` |
| A place looks flat | side light (`light:{az:60,el:25}`), less `fog`, a `figure` for scale |
| Asset not found | paths are relative to the project folder |
| Text is not where the handles are | use `lib.boxOf(text)` |
| Flat, lifeless | give layers `z`, move the camera slower, add one shadow |
| Looks like slides | cut text by half, vary scale, let one element survive the cut |
| Cannot encode 4K | the machine lacks an encoder: use `-Quality 2k` and tell the user the real size |
| Opus warning | this browser has no AAC; some platforms refuse the file. Render on Chrome for Windows or macOS |
