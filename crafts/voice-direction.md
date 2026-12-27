# Voice direction: the master prompt, the casting card, the score

**Contents:** 1 Master prompt · 2 Casting card · 3 The score · 4 Writing an emotion · 5 Pauses to the hundredth · 6 Direction words · 7 Effects as prompts · 8 Music as a plan · 9 Italian · 10 Retakes · 11 A worked example

A voice in an advert has a few seconds to be believed. What breaks belief is rarely the timbre: it is the same feeling on every line, a pause in the wrong place, a word stressed because it is the brand and not because it matters. So the emotion is *written*, line by line, before anything is generated.

## 1. Master prompt
Give this to the sound author, alone or as an agent, with the files it names. Replace the braces.

```
You are the sound author of this film. You and the director share one job: what the viewer feels, second by second.
FILM: {title}, {seconds}s, {language}, for {platform}. Watched with sound on: {yes / often / rarely}.
VIEWER: {one real person: age, job, where they are, what they were doing one second earlier, what they are tired of hearing}.
AFTER THE FILM the viewer: {one action}. BEFORE IT they believe: {belief}. AFTER IT they believe: {belief}.
FILES: brief.md, scripts.md (winner {id}), frames.json.

Work in this order and write each answer down.
1. WHERE THE VOICE STOPS. A film has a voice (law 2) unless the user asked for none. Name the two or three places where the picture says it better, and be silent there.
2. WHO SPEAKS. Not a "narrator": a person with a reason to say this, to this viewer, now. One sentence: who, to whom, how close, what they want from them, what they are not saying.
3. CASTING. Propose three voices that differ in more than pitch, at least one woman and one man unless the story fixes it. For each: age heard, distance, texture, accent, energy, why THIS viewer keeps listening, what could go wrong. Recommend one. The director decides, the user confirms by ear.
4. THE LINE OF FEELING. Draw the film as five to eight states, each caused by the one before (for example: tired, caught out, curious, relieved, proud). No state twice in a row. Mark the turn. Mark the quietest moment: it carries the most important words.
5. THE SCORE. For every line: intent as a verb done to the listener (warn, tease, admit, invite, dare, reassure); emotion; tone; pace; the one word that carries weight; pause before and after in seconds and what the pause is for; how it hands over to the next line. Then the performed text: the same words, with punctuation and at most two directions in square brackets.
6. THE WORLD. The room the voice is in. One sound that belongs only to this film. Effects only on contact, arrival or change. Where everything stops.
7. MUSIC. Sections with exact lengths that turn where the story turns. Leave the voice's range free. No vocals under words.
8. CHALLENGE YOURSELF. Read it as the viewer's most cynical colleague. Which line sounds like an advert? Rewrite it as something a person would say. Which pause is empty? Remove it. Which feeling has no cause? Give it one or cut it.

Rules: change no fact, invent no number, no name, no quote. Never imitate a real person. The performed words must equal the caption words.
Return voice/score.json in the format of crafts/voice-direction.md section 3, then three sentences to the director: what you need from the pictures, the line you are least sure of, the sound people will remember.
```

## 2. Casting card
Fill it before the storyboard, because a voice changes the length of shots.

| Question | Answer in one line |
|---|---|
| What does the viewer need from this voice? | permission, company, proof, a push, calm |
| Who would they believe on this subject? | someone who does the job, not someone who sells it |
| What voice does this category always use? | then leave it, or go against it, on purpose |
| Distance | lips at the microphone / across a table / across a room |
| Age heard, accent | a person from the viewer's world, not a neutral nowhere |
| Woman or man | see below |
| What must it never sound like? | names the trap |

**Woman or man.** There is no voice that sells more to everybody, and we do not claim one. Decide in this order:
1. *The story fixes it:* the speaker is the founder, or a role seen on screen.
2. *Who is this viewer used to not being heard by, or to hearing from too much?* The less expected voice, if it is credible, buys attention.
3. *The mix:* a low voice under low music disappears; a bright voice over bright percussion tires. Choose the one with free space.
4. *Still open?* The same hard line in both, to the user and three people who resemble the viewer, without saying which one you prefer.
Do not choose by cliché: not a man because it is technology, not a woman because it is care. If the reason on the card would embarrass you in front of the viewer, it is the wrong reason.

## 3. The score
`voice/score.json`: one file, one clock.
```json
{ "language": "it", "model_id": "eleven_v4",
  "cast": { "narrator": { "voice_id": "", "name": "", "gender": "female", "age": "35-45", "distance": "across a table", "why": "she sounds like the colleague who already did it", "other": "man, 50s, dry: more authority, less company" } },
  "arc": ["tired", "caught out", "curious", "relieved", "proud"],
  "lines": [ { "id": "l1", "who": "narrator", "at": 0.6, "max": 3.0, "text": "In questo Excel c'è un passaporto.",
      "intent": "tease", "emotion": "quiet amusement, she knows something", "tone": "low, near", "pace": "slow", "stress": "passaporto",
      "perform": "[low, amused] In questo Excel... c'è un passaporto.", "gaps": [[3, 0.35]], "after": 0.7, "stability": 0.4 } ],
  "sfx": [ { "id": "stamp", "at": 13.0, "prompt": "Heavy brass seal pressed into thick paper on a wooden desk, one dull thud, close microphone, dry room", "seconds": 1.2, "influence": 0.6 } ],
  "music": { "plan": [ { "text": "[Intro] {one soft low note, breathing}", "seconds": 6, "like": ["warm analogue", "sparse"], "not": ["vocals", "drums"] } ] } }
```
- `text` is what captions show; `perform` is what the voice receives. `quote` stops you if the words differ.
- `gaps`: `[after which word, seconds]`: silence inserted by our engine, section 5. `after`: air kept before the next line.
- `stability`: lower varies more, higher stays nearer the same delivery. Start at .45; .35 for intimate or playful, .6 for a plain fact. Change one thing at a time.

In `film.js`:
```js
const say = await S.score();             // reads voice/score.json, places lines with their exact pauses
// audio: { voice: say.voice, sfx: say.sfx, beds: say.beds, music: say.music }  and  ...kit.captions([{ words: say.words }])
// before the recordings exist, lines are timed by estimate and stay silent: you can already cut the picture
// say.line.l1 = { at, end, words }: cut the picture on these times
```
Commands: `quote`, `voices -Search -Gender female -Language it`, `voice`, `sfx`, `music`, `credits`. `-Film <id>` redoes one item and keeps the old take.

## 4. Writing an emotion
A feeling is playable when it has a cause and a target. "Warm and professional" is neither.

| Weak | Playable |
|---|---|
| friendly | she has just found the mistake and is relieved it was not yours |
| excited | trying not to smile before the good part |
| serious | says it once, because once is enough |
| reassuring | has seen this go wrong many times, and it did not matter |
| inspiring | remembers the day it was impossible |
| urgent | keeps the voice down because it is late, not because it is loud |

- **Move by one step.** From tired to proud in one line is acting. Tired, then amused, then curious, then sure: that is a person.
- **Underplay the claim.** The bigger the sentence, the smaller the voice.
- **Stress new information.** In "every row becomes a passport" the weight is on *row* the first time and on *passport* the second.
- **Let one line fail a little:** a breath, a half laugh, a restart. Once per film. It is what people recognise as real.

## 5. Pauses to the hundredth
The expressive model follows punctuation and directions; it does not accept a pause in milliseconds. So we do both: punctuation shapes the melody, the engine sets the length by separating the recording between two words.

| Pause | Seconds | For |
|---|---|---|
| Catch | .15 to .25 | separate two ideas in a line |
| Weight | .3 to .5 | before the word that matters |
| Turn | .6 to .9 | the viewer understands, before we say it |
| Held | 1.0 to 1.8 | once per film, with a picture strong enough to stand alone |

These are working ranges, not laws. Rules that do hold: pause *before* the important word, not after; never let two gaps in a row have the same length; music drops under a held pause instead of filling it; a pause with nothing on screen is a mistake that sounds like one. Place `gaps` where the voice already falls (comma, dots), or the joint will be heard.

## 6. Direction words
In square brackets, in the performed text, before the words they colour. Documented examples include `[whispers] [sighs] [exhales] [laughs] [curious] [excited] [sarcastic] [mischievously]`; free descriptions of the voice such as `[low, close]` also work. They are requests: test each one with the chosen voice.
- Describe the *voice*, not a scene: `[quiet, near]`, not `[in a dark room]`, which may come out as a noise.
- One or two per line. Three fight each other.
- Dots slow and suspend. A comma breathes. A full stop closes; two short sentences are firmer than one with "and". CAPITALS press one word: once per film.
- Give the neighbours: our command sends the previous and next line, so the melody continues across cuts.
- Numbers, initials and brand names: write them as they must sound if the first take is wrong, and keep the caption form in `text` (then tell `quote`'s warning apart: it is right to complain, check it by eye).

## 7. Effects as prompts
Material, action, size, distance, room, length, and what is absent: "Thick wool cloth cut by long steel scissors, two slow strokes, very close, dry room, no music". One event per file; layer them in the film. Loops only for rooms and weather. `influence` .5 to .7 for objects, .3 for atmospheres. Real contact sounds make a drawn interface believable; the engine's own clicks and whooshes remain for small things. Levels and offsets: `crafts/sound.md`.

## 8. Music as a plan
Write sections, not adjectives: each `plan` section has a length in seconds (3 at least), what plays, what must not. Cut the sections where the *story* turns, so the change lands on the picture without editing. Ask for no vocals in every section. Tempo in the text is a wish: run `measure` or `listen` on the result, then move cuts to what is really there. Under a voice: fewer notes, nothing busy where speech lives, and a real stop before the turn.

## 9. Italian
- Lines run longer than in English for the same meaning. Rewrite; do not translate and squeeze.
- *Tu* or *lei* is a casting decision: write it on the card.
- Stress falls where the sentence ends: put the important word last.
- English product words: decide how this viewer says them ("Excel", "software") and keep one way.
- Write accents correctly (`è` and `é`, `perché`): they change the sound. Doubtful words: respell in `perform`.
- Avoid the dubbing voice: round, perfect, from nowhere. A light regional colour, if it belongs to the speaker, sounds true.

## 10. Retakes
| What you find | Change |
|---|---|
| Same music on every line | emotions too similar: rewrite the arc before touching settings |
| It reads | the intent is missing, or the line is written for the eye: shorter, spoken words |
| It overacts | raise stability a little, remove directions, make the feeling smaller |
| A direction is spoken or becomes a noise | describe the voice instead, or remove it |
| Wrong word stressed | move it to the end, or a comma before it |
| Too long | cut words |
| Joint heard at a gap | move the gap to a comma, or make it shorter than .25 |
Three takes for one line is the limit. After that the line is wrong, not the voice.

## 11. A worked example
Viewer: head of operations in a clothing firm, tired of another platform. Speaker: a colleague one desk away, a woman of about forty, who did this last week. Reason: the category speaks like a consultant; she speaks like someone who wants to go home on time.

| At | Line | Intent | Emotion | Pause |
|---|---|---|---|---|
| 0.6 | In questo Excel c'è un passaporto. | tease | amused, keeps it low | .35 before *c'è* |
| 3.9 | È la riga duecentoquattordici. | point | matter of fact, almost bored | .7 after: the jacket is on screen |
| 7.4 | Lana. Tagliata a mano. Controllata il dodici marzo. | show | quiet respect for the work | .25, then .4 |
| 12.0 | Carichi il file. | invite | light, nothing to prove | 1.2 held: the seal falls |
| 14.6 | Ogni riga diventa un passaporto. | admit | she still finds it a bit funny that it is this easy | .3 before *un passaporto* |

The strongest sentence is the last, and it is the quietest.
