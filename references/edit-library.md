# Edit library

Real edits, measured. Use it to set targets for pace, light and stillness, then check your own film against them with `studio measure`.

**How it was measured (December 2026):** each film played in a browser and sampled 8 times a second for frame difference, brightness and colour; tempo from the audio energy where stated. Cuts between two white frames are partly missed, so white films are cut faster than the number says. ASL = average shot length. Reach claimed by an author is their claim.

**Use the mechanism, not the material.** These films contain other people's clips, faces, logos and music. Nothing in them may be reused. Study the structure.

Short films with large reach, and how to make a burst, a passage or a hook: `crafts/viral-edit.md`.

**Contents:** 1 Numbers · 2 Startup edits, one by one · 3 Apple · 4 What the good ones share · 5 Structures to reuse · 6 Study a new video

## 1. Numbers
| Film | Length | ASL / median shot | Light (0-1) | Colour (0-1) | Tempo |
|---|---|---|---|---|---|
| B2B manufacturing launch (isaacedits_, X) | 65 s | 3.8 / 2.25 | .85 | .08 | 72 or 146 |
| YC-style archive montage (Somitonye, X) | 34.5 s | 1.23 | .33 | low | 119.5 |
| Market manifesto (Adolmeister, X) | 24.4 s | .81 / .63 | dark | duotone | 83 or 166 |
| Launch breakdown (_ganimate_, X) | 129 s | about 6 | mid | blue | 103 |
| Showreel in four panels (ToreraCole, X) | 8.6 s | simultaneous | bright | high | 88 |
| AI product launch (kirtanlb, X) | 62 s | 3.9 / 1.6 | .33 | low | 96 |
| Contrarian strategy film (ArianaSafa4, X) | 59 s | 1.02 / .75 | mid | .42 | 115 |
| Apple, "Don't Blink" (2016) | 119 s | 1.45 / .75 | 78% black | very low | not measured |
| Apple, iPhone 17 Pro film (2025) | 54 s | 2.9 | .12, 67% black | one accent | not measured |
| Apple, Liquid Glass intro (first 152 s) | 274 s | 3 | .57 | mid | not measured |

**Reading it.** Three speeds exist: *burst* (under 1.1 s), *launch* (1.6 to 2.9 s), *explain* (3 s and up). Medians sit well below averages: good edits mix long holds with clusters of very short shots. An even pace is the clearest sign of a template.

## 2. Startup edits, one by one
### isaacedits_: calm B2B on white
- Structure: named pain ("you wait far longer than you should") → "But now" → the solution → proof → booking.
- Picture: white canvas, elegant serif, a single green accent. Hairline guides and selection handles around words. Icons sitting inside sentences. A dotted globe, a gauge, a checklist, a calendar as the call to action. Letters decode into place. A huge soft percentage behind a line.
- Why it works: industrial subject, editorial manners. The design is quiet enough to be believed.
- Take: inline elements (`{icon}` in `S.text`), `handles`, `kit.globe`, `kit.checklist`, a long hold on the name (about 6 s).

### Somitonye: history as momentum
- One sentence spread over many archive images, one word at a time. Words sit behind or around the subject. Black and white with a single orange object. Grain ties mixed sources together.
- Take: `lib.depth`, `look:'mono'`, one accent, a sentence longer than any shot. Use only images you may use: public domain, own, or licensed.

### Adolmeister: one duotone to rule everything
- Teal duotone and halftone over mixed footage, captions small and close to the face, cards inserted between shots, a tilted wall of cards at the peak. The mix is loud and dense.
- Take: `look:'duo:#062a2b,#d9f2e6'` on every image, `lib.wall`, labels near the subject. The treatment is the brand.

### _ganimate_: a narrative ladder
- A creator explains the order used in a fundraising launch film (they call it the Expolinear Method): hook, tension, credibility, traction, complexity, reveal, mechanism, resolution. The product appears only sixth.
- Take: put the reveal after proof when the audience is investors or buyers who doubt you. For a cold consumer feed bring it forward.

### ToreraCole: four at once
- Four finished pieces play together in a 2x2 grid for under nine seconds. Bold flat colours, type on curves, marker strokes, a countdown.
- Take: simultaneous `view` panels make 8 s feel like 30. Good for showreels and "everything we shipped".

### kirtanlb: dark image, white sentence
- Surreal dark pictures (ink, x-ray, black hole) alternate with pure white text cards. A famous phrase is stated, then contradicted. A prompt types itself while the camera leans in. Clean sans with a serif italic for the turn. Name in the last seconds only.
- Take: alternation of black picture and white sentence is a pulse in itself. `lib.prompt`, a prediction trap, late naming.

### ArianaSafa4: an argument at speed
- Opens against its own medium (virality is not the goal). Three numbered steps joined by one drawn line. Memes, node graphs, counters with rings, a big word over an eye, a board of notes, a wall of posters. Electric blue holds it together.
- Take: `lib.steps` gives a fast film a spine. Without the numbered line this would be noise.

### jason_swet (Instagram): a map as the promise
- 102 s, split screen with the speaker below and the visual above. Opens on two things that look alike and mean different things, then shows a zoomable map of visual ideas. The call to action is a one-word comment.
- Take: showing the *whole map* first makes people want the parts. Note the change since: comment-for-the-link posts lost reach on LinkedIn in 2026 (see `distribution-playbook.md`).

## 3. Apple
- **"Don't Blink".** Words stand still, the cut moves. Small words on black flip to white inverted cards every 0.15 to 0.5 s; 54% of frames are identical to the previous one. Humour is in the timing: a sudden long pause after a flood. Take: `lib.burst` with short words, then one word held six times longer.
- **iPhone 17 Pro.** One claim per shot. Objects come out of darkness as macro details, one orange accent. Order: title, claims, a zoom demonstration, colours, name, logo. Take: `black-studio`, one light move per shot, never two ideas at once.
- **Liquid Glass.** Real glass first, the interface after. A person explains, then a white studio with a macro of the interface. Take: show the material before the feature.
- Published analysis of the first two, with sources, is in `launch-video-playbook.md`.

## 4. What the good ones share
1. **One treatment** (duotone, white canvas, blue) applied to everything, so mixed material looks intended.
2. **A spine:** a sentence, three numbers, a line, a question. Take it away and the film collapses.
3. **Two speeds,** with one clear stop.
4. **Type does one trick,** repeated, and breaks it once.
5. **The name comes late,** and is held long.
6. **Sound lands on contact:** cursor, cut, card. Not on everything.

## 5. Structures to reuse
| Name | Beats | Best for |
|---|---|---|
| Pain, now, proof | pain 20%, turn 10%, product 40%, proof 20%, act 10% | B2B leads |
| Ladder | hook, tension, credibility, traction, complexity, reveal, mechanism, resolution | fundraising, category |
| One long sentence | 10 to 20 words, one per picture, last word is the point | manifesto, hiring |
| Quote and betray | known phrase, pause, its opposite, evidence | AI and dev tools |
| Three on a line | 1, 2, 3 joined by a line, then the whole line from above | strategy, how-to |
| Flood and stop | 20 very short shots, black, one held frame | recap, drop |
| Everything at once | 4 panels, then one takes the frame | showreel, changelog |

## 6. Study a new video
When the user sends a link they love, measure it before imitating it.
1. Open the page in a browser tool and make sure the video plays. Paste `engine/watch.js` into the JavaScript tool, then run `const r = await watchVideo(document.querySelector('video'), {from:0, to:40}); r.stats`. Long films: several calls.
2. Append `r.sheet` to the page and take a screenshot to see the shots. Read the frames for composition, type and colour.
3. For a file the user owns: put it in the project and run `studio measure -Film name.mp4`, which adds tempo and loudness.
4. Write an entry like the ones above: structure in beats, picture, why it works, what to take, what not to take. Add it to the user's own `my-edit-library.md`, not to this file.

Do not download the video from the platform, and do not lift frames, clips or music from it.
