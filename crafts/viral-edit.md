# Viral edit: what holds a thumb
What eight short films with large reach do, second by second, and how to do it here without copying anything. For the first two seconds, bursts, transitions, captions of a short. Numbers from the web marked **[J]** are practice or opinion, not laws.

**Contents:** 1 What the eight share · 2 The eight, one by one · 3 Recipes · 4 First three seconds · 5 Cutting speech · 6 Safe areas · 7 How to study another one · 8 What not to believe

## 1. What the eight share
1. **A decision about sound, not a sound on everything.** Two schools. *Cut-led:* the hit falls 0 to 20 ms before the cut (graphics, campaigns, photographs). *Gesture-led:* it falls on what the hand does, and cuts pass in silence (macro, craft). Films that mix the two without a reason sound like templates.
2. **Loud in the first half second, a hole, then the return.** The hole makes the return loud. The last half second to second is really silent, so the loop breathes.
3. **Burst, then one long hold.** Shots of .17 to .3 s in a row, then one picture held five to ten times longer.
4. **One thing survives every cut:** a shape, a hand, a colour, a frame, a tiny title that never moves. That is why speed does not confuse.
5. **One palette for each section,** changed on a beat.
6. **Small and still beats large and moving.** The most confident films use one tiny fixed line while everything behind it runs.

## 2. The eight, one by one
| Film | What it does | Why it holds | Take |
|---|---|---|---|
| Macro gestures, 24 cuts in 7.5 s | each shot is one action: a click, a pour, a ring turned; red on black; ends on a recording light | every shot ends a small expectation, 62 sounds follow the hands | gesture-led sound, one accent, one action a shot |
| Editing tricks, on a speaker | jump cut, colour split, ramp, flash, whip, a panel at a time, a grid, grade wiped across the frame | each name is shown while it is said | say it and do it in the same frame |
| Thirty-four grades | the speaker stays, the grade changes at each name, a list grows | the constant face makes the change visible | hold one thing still to show a variable |
| Thirty-four shots | one place, one person, the camera changes, name on screen | a collection the viewer wants to finish | a list that can be counted |
| Fifteen photographs in a small window | black frame, a tiny window, one picture every .17 s; then the same rhythm full screen | the sudden size is the event, sound rises with it | start small, then open |
| Landscape campaign, fast then still | burst, long hold, picture turned negative on the beat, titles standing inside the landscape | the hold lets the burst be understood | burst and hold, one negative |
| One shape becomes everything | a circle becomes a dot, a sentence, a sphere, an interface | the eye never has to search | an object that crosses every cut |
| Negative black and white campaign | negative pictures of .2 to .3 s, orange detection boxes, one tiny line | looks like evidence, not like advertising | a signal colour used only for boxes |

**Three more, studied later for light and passages** (one film on masking, one on ten editing tricks, one post on four transitions):
| Film | What it does | Take |
|---|---|---|
| Light rebuilt after the shoot | four pictures, each raw, graded, then one soft mask at a time, then all together | the grade makes it pretty, the masks decide who is seen: `agents/look-room.md`, "Light and shadow" |
| Ten tricks in black and white | balls, sorted pixels, light that wins, blocks, stretched edge, shake, dust, melted shapes, single frames, a burst of light; frames of black between shots, long holds | one strange passage at a time, black before and after it, everything else still |
| Four passages | the same round shape in eight pictures; frames of pure speed used as texture; a written word that stays while the place changes; handwriting over the cut | the passage grows out of something that is already in the shot |

## 3. Recipes
```js
// burst, then hold: ten shots of .2 s, then one of 2.4 s
let t = 0; pics.forEach((p, i) => s.push({ id: 'b' + i, start: t, end: t += .2, layers: [S.image(p, { w: S.W })] })); s.push({ id: 'hold', start: t, end: t += 2.4, layers: [S.clip(c)] });
// the small window that opens: the same pictures inside view, then full screen
{ id: 'w0', start: 0, end: .17, view: [.36, .36, .28, .28], layers: [S.image(p)] }
// panels that arrive one at a time: shots that overlap, each with its own view
{ id: 'p1', start: 0, end: 3, view: [0, 0, .5, 1] }, { id: 'p2', start: .5, end: 3, view: [.5, 0, .5, 1] }
// match cut: the same shape, same centre, same size. at = its centre in the source, size = its height as a share of the source; then hold the last
[[c1, [.52, .47], .31], [c2, [.44, .55], .6], [c3, [.5, .5], .22]].forEach(([c, at, size], i, a) => s.push({ id: 'm' + i, start: t, end: t += i === a.length - 1 ? 1.6 : .2, layers: [S.match(c, { at, size, to: .62, from: 2 })] }));
// texture of speed: 3 or 4 frames from the fastest instant of a clip, enlarged by a third, before the quiet picture
{ id: 'rush', start: t, end: t += .13, layers: [S.clip(c, { from: 6.2, pan: [[0, [0, 0, 1.35]]] })] }
// handwriting over the cut: on the last half second of A (from: dur - .5) and the first of B (to: .4, out: .3)
fx: [{ type: 'scribble', from: 1.4, in: .05, color: '#ffffff' }]
// single frames at the hardest cut, once in the film: negative, very near, black and white
fx: [{ type: 'one-framers', at: [.5, .4], to: .26 }]
// ramp and freeze: [second in the shot, second in the source]
S.clip(c, { time: [[0, 3], [.8, 3.5], [1.1, 6], [2, 6.9]] })
```
| Effect wanted | Where |
|---|---|
| negative on the beat, or for one shot | `colour.json`, look `colour-negative`; cut sound `negative` |
| detection boxes and a small label | `effects.json`, `detect` |
| colour split, glitch, video tape | `rgb-split`, `glitch`, `vhs`: once or twice |
| any of 27 ways from one clip to the next | `effects.json`, `"turn":{"use":"zoom","why":"..."}`; see them with `turns` |
| balls, sorted pixels, melted light, blocks, stretched edge | `balls`, `pixel-sort`, `minimax`, `hotspot`, `mosaic`, `stretch` |
| a word or a shadow that stays while the place changes | `keep-dark`, `keep-light` |
| whip between two places | `in: {type:'whipL', dur:.25}` with cut sound `whip` |
| words behind a person | `crafts/edit.md` section 11: needs a cut-out |
| one word at a time, for a burst of the edit and never for the whole voice | `lib.burst`, or `S.text` with `live` (`references/engine.md` 6b) |
| a sharp place among soft things | `blur-circle`, `blur-cinema`, `blur-half` |

**The passage is made by the last frame of A and the first of B,** not by the effect between them. Same height of the eye, same direction, or a deliberate opposite. An effect on a bad join is a bandage.

## 4. The first three seconds
Length, five beats, score, voice and what a hook must contain: `laws.md`, which wins over everything here.
- Build **three different openings on the same speech**, not three wordings. Compare them silent, at the size of a phone, then cut the rest. The hook can be read by .8 to 1 s [J].
- First visual change within about a second, on the first strong word [J]. Frame zero works as a cover.
- On screen six words or fewer, different from the spoken line.
- **Ledger of questions:** one main, one secondary at most, each with the second where it closes. All closed before the request.
- A second hook at about half: a new question or a turn.
- The last picture brings back the first one, or one word of the hook: the replay joins.

## 5. Cutting speech
Pauses, edges and meaning: `agents/on-call.md`, story producer. In addition: hide the join where a graphic lands, or with a change of size near 1.3; fill it with 4 to 8 frames of the room; one fixed gain for the voice; the face on screen at least half of the time [J]; a cutaway on its word, 1 to 2 s, or 4 to 8 s when the source itself is discussed; no cutaway used twice, not even mirrored; no more than 2.2 s without an event unless somebody wrote why (`holds` in `sieve.json`).

## 6. Safe areas of a vertical feed
Measured by others in 2026 on 1080 x 1920, check again: keep words out of the top 230 px, below y 1550, and right of x 930 under y 985. The 4:5 crop of the profile keeps y 285 to 1635: the cover's words stay inside. A 16:9 picture fills a third of a phone: a card of 952 x 1000 fills almost half.

## 7. How to study another one
1. `references/edit-library.md` section 6: play it in the browser, sample it, look at the sheet.
2. **Is the sound on the cuts?** Count the hits within 80 ms of a cut, then move all the cuts by random amounts, a few hundred times, and count again. If chance does as well, the sound follows something else: look at the hands. (On the macro film the first count looked like a proof; chance reached it in 38 tries of 100.)
3. Write: what survives the cuts, the loudest second, the hole, the longest shot, how many colours. Then one sentence: *why did I not leave at second 3?*
4. Take the mechanism. Never frames, clips, music, letters or script of that film.

## 8. What not to believe
Eight films are a small, chosen sample, watched and measured from the page: nobody listened to them, and films that failed with the same tricks are not here. Reach comes also from the account, the day and the audience. A virality score does not separate winners from losers: in the tests we found, it was close to chance. Never promise views.

Built from: our own measurements; ideas compared in Herk, take-one, video-short, master-skills, ig-skill, paidsocial, melvynx (rewritten in our words).
