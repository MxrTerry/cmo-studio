# Captions

**Open this page only when the user has asked for subtitles.** Without that request the studio makes none, not even for a talking head: the text a film needs is editing text, and its rules are in `agents/look-room.md`, Titles. When they are asked for, they decide whether the film looks designed or automatic. Use this for spoken words on screen; titles and headlines are in `../references/design-and-type.md`.

**Contents:** 1 The data · 2 Getting the words · 3 Grouping · 4 Reading speed · 5 Position · 6 Twelve styles · 7 Emphasis · 8 Code · 9 Italian · 10 Files and accessibility · 11 Check

Numbers marked **[J]** are working judgement.

## 1. The data
One list of words with start and end in seconds. Everything else is built from it.
```json
[{ "w": "Questo", "s": 0.42, "e": 0.71 }, { "w": "cambia", "s": 0.71, "e": 1.08 }]
```
`await S.words('take.srt')` returns this from SRT, VTT, Whisper-style JSON or the list itself. SRT and VTT time whole lines, so the words inside are estimated: fine for phrases, visibly wrong for word-by-word styles. After a cut, use `T.words` from `S.talk`: it is already on the film clock.

## 2. Getting the words
In this order:
1. **A transcript the user already has**: a script that was read aloud, subtitles from their editor, the subtitle file of their own video.
2. **Speech-to-text on their computer**, if it is installed. Check with `whisper --help`; do not install it without asking. For Italian: `whisper take.wav --model small --language it --word_timestamps True --output_format json`. Always name the language, and avoid models whose name ends in `.en`: they are English only and turn other languages into nonsense or into English. A bigger model makes fewer mistakes with names and takes longer.
3. **By hand.** Run `listen` to get the stretches of speech, ask the user for the text, write one SRT line per stretch. A 30-second film takes a few minutes and the result is often better.
4. For a voice made with `voice`, the times are already in `voice/voice.json`.

Do not send a recording to an online service unless the user chooses it: it contains somebody's voice. Download a video from a website only when the user owns it or has a licence for it, and ask first.

**Correct it before anything else.** Read it all against the sound or the script. Look for names, brands, numbers, technical terms, words repeated by mistake, music symbols, and sentences nobody said (recognition can invent text over music or silence). Show the user the full text and mark what you doubt. Fix the spelling, keep the times:
```js
const FIX = { 'russi': 'Rossi', 'acmi,': 'Acme,' };
const words = (await S.words('take.srt')).map(q => ({ ...q, w: FIX[q.w.toLowerCase()] || q.w }));
```
**Never rewrite what was said.** Removing "um" is fine. Making the sentence better is not: the viewer hears one thing and reads another.

## 3. Grouping
| Delivery | Words at once [J] |
|---|---|
| Fast, energetic | 1 to 3 |
| Normal conversation | 3 to 5 |
| Calm, documentary | up to 2 full lines of about 7 words |

- Break on punctuation and on any pause over half a second. Break on meaning before you break on number.
- Never leave one short word alone because the count ran out. Divide the phrase evenly.
- Never end a group on an article, a preposition or a "not": the eye waits for the rest.
- Keep together: first name and surname, number and unit, "di cui", "per esempio".
- **Do not reveal the answer early.** If the speaker pauses before the punchline, it goes in the next group.
- One group at a time. The old one leaves before the new one arrives.

## 4. Reading speed
- A phrase stays about .3 s per word, at least 1 s in total [J]. If speech is faster, show more words for longer instead of flashing them.
- Traditional subtitles aim for about 17 characters per second or less, 42 per line at most, two lines. These are common broadcaster guidelines, not laws. They matter most for people who read the film because they cannot hear it.
- Appear on the word, up to two frames early. Late captions feel broken; slightly early ones do not.
- If the text does not fit, reduce the size a little, then split the group. Never drop below 44 units in vertical or 60 in wide (a wide film is seen small in a tall feed; `lint` stops you at 44 and 34).

## 5. Position
Look for the calmest area of the actual footage, then check platform margins. Interfaces cover the bottom and the right side of vertical video.

| Format | Where | In our units |
|---|---|---|
| Vertical, organic | below the chin, above the platform text | `y` about 330 (the default), width up to 820 |
| Vertical, paid | higher, inside the stricter box | `y` about 200; box in `design-and-type.md` section 9 |
| Square | lower third | `y` about 380 |
| Wide | low, clear of the player bar | `y` about 400, no wider than 60% of the frame |

- Never over eyes, mouth or hands that are doing something. If the chest is busy, move above the head.
- Speech captions: one position for the whole film. Move only when the picture forces it, and then at a cut. (Designed words, the hook and the idea, move with the picture: `agents/look-room.md`.)
- Do not leave an empty band for captions: they sit on top of the picture. Only keep other small text away from that spot.
- When a graphic or a headline says the same words, switch the captions off for those seconds.

## 6. Twelve styles
Choose by voice and subject, not by fashion. One style per film.

| # | Style | Looks like | Fits | Avoid |
|---|---|---|---|---|
| 1 | **Plain line** | white bold sans, thin dark edge, 3 to 5 words | almost everything | |
| 2 | **Active colour** | the whole phrase visible, the spoken word in one accent | tutorials, energetic talks | very slow speech |
| 3 | **Active box** | capitals, a coloured plate moves from word to word | fast social clips | luxury, serious subjects |
| 4 | **Filling line** | words start dim and light up as they are said | stories, quotes, songs | estimated word times |
| 5 | **One big word** | a single word, very large, centred | a hook, a list, a rhythm | whole films: tiring |
| 6 | **Dark plate** | text on a semi-transparent rounded plate | busy or bright footage | clean, minimal looks |
| 7 | **Two sizes** | small first line, the key word three times larger below | numbers, names, claims | when word order would change |
| 8 | **Lower case, quiet** | small, light, no punctuation at the end | personal, reflective | noisy backgrounds |
| 9 | **Serif accent** | sans line, key word in italic serif | editorial, culture, fashion | tiny sizes |
| 10 | **Marker** | a highlighter stroke crosses the key words | evidence, documents, teaching | more than one stroke per phrase |
| 11 | **Two lines, rolling** | the current line bright, the next one at a third of the strength | long explanations | short clips |
| 12 | **Classic subtitle** | sentence case, two lines, no movement | interviews, documentary, translation | when captions are the design |

A word **behind** the speaker is not a caption style. It is a rare accent: `edit.md` section 11.

**Tone to type.** Energetic: heavy sans, size 72 to 84, quick scale. Business: medium sans, 64 to 72, soft fade. Story: serif or light sans, 64 to 72, slow fade. Technical: clean sans, mono for code only. In motion, use fade or a small rise. Blur, bounce and spin on every word make people stop reading.

## 7. Emphasis
- One device per film: colour, or size, or a plate. Not all three.
- At most one key word per phrase, and not in every phrase. If everything is loud, nothing is.
- Choose the words that carry the meaning: the number, the name, the "not", the turn. Never pick by length or by position.
- The accent comes from the brand or from the footage, and must differ from the wall behind the speaker. Light accents such as yellow need dark text when used as a plate.
- Do not add emoji unless the brand writes that way.
- **Contrast:** 4.5:1 against the brightest thing that passes behind the text, not against the average. In order: a calmer place, a tight shadow or thin edge, a plate. A wide glow looks cheap and helps little.

## 8. Code
`kit.captions` groups the words (even pieces, never ending on an article or a preposition) and draws them. Put it in an overlay shot that starts at 0, above everything:
```js
{ id: 'caps', start: 0, end: T.dur, order: 9, overlay: true, layers: kit.captions([{ words: T.words }], { max: 4, emph: /gratis|30%/i }) }
```
| Style | Options |
|---|---|
| 1 | `{ max: 4 }` |
| 2 | `{ on: '#ffd400' }` the spoken word changes colour |
| 3 | `{ box: '#e4572e', upper: true, max: 3 }` a plate behind the spoken word |
| 4 | `{ fill: true }` words light up and stay lit |
| 5 | `{ mode: 'word', size: 150, y: 0 }` |
| 6 | `{ bg: 'rgba(0,0,0,.65)' }` |
| 8 | `{ weight: 500, size: 50 }`, with the words lowered first |
| 9 | `{ emph: /parola/i, em: { font: 'Newsreader', style: 'italic' } }` and the font in `fonts` |

Other options: `pause` (silence that starts a new group, .5 s), `edge` (outline of styles 2 to 4, empty for none), `y`, `size`, `font`, `weight`.

- Load the font at the weight you use in `fonts`, or the browser quietly uses another one.
- **`lint` measures text layers, not drawings.** With styles 2, 3 and 4, check safe area, contrast and speed yourself, on a sheet and on a phone.
- To silence captions under a cover: `T.words.filter(q => q.s < a || q.s > b)`.

## 9. Italian
- Do not separate article and noun, preposition and noun, auxiliary and verb ("ho / visto"), "non" and its verb. `kit.captions` covers the common cases; read the result anyway.
- An apostrophe belongs to the next word: "l'idea", "un'ora", "dell'azienda" are one word. Some transcripts write "l' idea": join them before grouping.
- Accents carry meaning: è and e, sì and si, perché, può, né. Capitals keep them: È, PERCHÉ, not E' or PERCHE'.
- Italian usually runs longer than English. When translating captions, plan fewer words per group, and shorten the translation rather than the reading time.
- Numbers: 1.500 and 3,5%. Write € according to the brand's habit, always in the same way.
- Sentence case for captions. Do Not Capitalise Every Word: it is not Italian usage.

## 10. Files and accessibility
Burned-in captions cannot be switched off, translated, resized or read by a screen reader. For anything important, also give an SRT with full sentences and normal punctuation, and upload it with the post.
```
1
00:00:00,420 --> 00:00:02,900
Questo cambia il modo
in cui lavori.
```
VTT is the same with `WEBVTT` as the first line and a dot in the times (`00:00:00.420`). Save as UTF-8, or the accents break. When the video has burned-in captions, name the file so that nobody shows both at once.

For viewers who cannot hear: write the sounds that matter (`[applausi]`, `[musica si ferma]`), say who speaks when it is not visible, and transcribe complete sentences. Do not rely on colour alone to separate speakers. No flashing words: more than three flashes per second can be dangerous.

With FFmpeg, from the folder that holds the file: `ffmpeg -n -i v.mp4 -vf "subtitles=cap.srt" -c:a copy out.mp4` burns them; `-i cap.srt -c copy -c:s mov_text -metadata:s:s:0 language=ita` adds a track that can be switched off. Burn after cropping and scaling, never before. A missing font gives empty boxes without an error, so look at a frame.

## 11. Check
- Read every caption once, slowly, in a full-size still. Names and numbers twice.
- Watch without sound: is the story clear?
- Look at the brightest frame behind the text.
- No caption outlives its sentence, crosses a cover, or repeats a headline.
- First and last word of the film are not cut off.

Built from: heygen-com/hyperframes, bangtutorial/bang-motion, kurbaitaev/ghost-editor, AgriciDaniel/claude-shorts, kajisho5/ffmpeg-skill, ychoi-kr/claude-ffmpeg-skill, iart-ai/motion-skills; code written and tested on our own engine.
