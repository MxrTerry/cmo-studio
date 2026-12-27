# The laws
Fifteen laws for every film of this studio, first of all for the ones made for strangers in a feed. `laws` measures them on the first cut in a few seconds; `check` measures them again at the end. They cannot be waived in `film.js`, and a film that breaks one keeps **TRIAL** written on every frame.

They exist because of forty-five shorts that were refused: 13 to 18 seconds long, eighteen of them with no voice before the ending, music in pieces, every written line motionless, every department switched off in one line of code. All the rules were already written. Nobody had measured them. Laws 11 and 12 come from one shot: a paper laptop whose keyboard was wider far away than near, and that fell and stopped like a robot. It had passed every check, because it had been judged on pictures as large as a stamp.

| # | Law | Measured as |
|---|---|---|
| 1 | **A story lasts 30 seconds or more.** Aim for 35 to 60 | length of the film. Tall video: three minutes at most |
| 2 | **Somebody speaks**, from the first second and a half | first word by 1.5 s; words during at least 40% of the film; still there at the payoff |
| 3 | **The score runs under the whole film.** Sounds never replace it, and it never replaces the sounds | music heard in 95% of the film, no hole above .45 s; one silence, written with its reason, 2.5 s at most |
| 4 | **The hook is first, always**, in picture, voice and words together | within 3.2 s; something moves in the first second; it is understood with the sound off |
| 5 | **Five beats: hook, build, turn, payoff, close** | `beats` in `direction.json`, without holes, in this order; close 20% at most; payoff starts between 40 and 85% |
| 6 | **Something new every ten seconds** | `news`: what the viewer learns, and when. A new effect is not news |
| 7 | **The music grows with the story** | the payoff is louder than the build-up, before the voice lowers it. One theme that changes, not a playlist |
| 8 | **One director leads, and is obeyed** | the camera moves in `camera.json` and the length of the shots are those of the director's card |
| 9 | **Nothing moves before a director has dictated it, frame by frame** | `motion.json`, compared with what the film really does |
| 10 | **No department is sent home** | `colour`, `masks`, `effects`, `sound`, `sieve` can never be `false` |
| 11 | **Nothing moves like a machine** (`crafts/alive.md`) | everything we move accelerates and brakes, or its stop is answered within ten frames by a rebound, a recoil, a squash. Refused: a dead stop from speed, twelve frames or more at one speed. On purpose? `steady: 'why, in four words'` on the layer. **And no word ever crosses a face**, not even while it arrives or leaves: the place of the face is `who` in `masks.json` |
| 12 | **A drawn object is an object** (`crafts/alive.md` 2) | `objects` in `film.js`: its parts are planes placed in space, those that share a hinge touch along it, its measures in life are written, and a stranger has named it from one large still and found nothing wrong (`objects.json`) |
| 13 | **The idea is judged before it is made** (`crafts/idea-gate.md`) | `idea.json`: six ideas or more found in five different ways, scored by somebody who did not invent them; the chosen one has no zero, 12 points of 16 (a proof that shows a thing working: 7), a message a reader really wrote, and beats an ordinary film three times of four. It throws away the weak ones; it does not forecast views |
| 14 | **A feed has its own door and its own voice** (`crafts/feed.md`, tall films) | `hook.topic`, what we offer, written or said by 2 s; `hook.title` on screen from .5 s and for 2 s; 2.6 to 4.2 words a second from the first word to the last, one hole over .6 s at most |
| 15 | **We never begin from zero** (`agents/scout-room.md`): the user's link, else the browser, else a form of the common memory (`trends`) | `study.json`: five posts that worked and two of the same authors that did not; `reference.json`: one viral film taken apart, six pieces of four kinds, each found in our film at its second: something changes at the cut, something is written at the letters, an exact hook starts when theirs does |

**The only exceptions** are idea, length, voice, score, pace, study and reference, and only when **the user asked**, in their own words: `"asked": { "length": "make it 12 seconds for the shop screen" }` in `direction.json`. Your own opinion that a short one works better is not an exception. When one is used, tell the user.

## What is measured and what is craft
Say which is which when a user asks. None of this promises views.
- **Length** [data, association and not cause]. Buffer compared 2.73 million reels, each with its own account's average: under 30 s slightly below, 30 to 59 s +2.7%, 90 to 179 s +7.4%, above three minutes −49% ([source](https://buffer.com/resources/instagram-reels-length)). Socialinsider, 9.77 million brand reels: 45 to 60 s had the highest median views ([source](https://www.socialinsider.io/blog/instagram-reels-length/)). Length is a weak lever: **never stretch**. If the story is over at 20 s, what is missing is a turn or a proof.
- **The opening** [data]. About six viewers in ten leave within three seconds ([source](https://socialinsider.io/blog/instagram-reels-statistics/)). This is where the work goes.
- **Sound** [official]. Over 75% of Reels views are with sound ([source](https://developers.facebook.com/blog/post/2024/11/07/unlock-the-power-of-reel-ads/)), so voice and score are not optional; one in four is not, so the hook must also be read.
- **Music** [data, weak]. A controlled study found no constant effect of background music on persuasion. We score a film because it carries feeling and hides nothing when it is chosen well, not because it "retains".
- **Beats and news** [craft]. No public study measures them.

## The structure, in seconds
| | 30 s | 45 s | 60 s | What it does to the viewer |
|---|---|---|---|---|
| **Hook** | 0-3 | 0-3 | 0-4 | opens one question they cannot answer alone |
| **Build** | 3-13 | 3-20 | 4-27 | raises the price of not knowing: each shot worse, nearer, stranger than the last |
| **Turn** | 13-18 | 20-27 | 27-36 | what they believed is wrong, or somebody chooses. A pause of .3 to .75 s before it |
| **Payoff** | 18-26 | 27-40 | 36-53 | the question is answered, in a picture they have waited for |
| **Close** | 26-30 | 40-45 | 53-60 | one thing to do, and the first frame seen with other eyes |
| Words, tall film for a feed | 85 to 95 | 125 to 140 | 170 to 185 | 2.8 to 3.6 words a second, measured on the real voice |

**Hook.** For a feed open `crafts/feed.md` first: who stops must be who wants what is offered. Write it in four lines before anything, then `topic` (the thing we offer, by its name) and `title` (the line that stays): `see` (a picture already in motion, never a title on a background), `hear` (the first word and the first sound), `read` (two to seven words, not the voice written out), `question` (the one that stays open until the payoff). Five that work, one per film: the result before the cause · a contradiction ("this man has never moved") · an action caught in the middle · a number that hurts, with its source · a direct order to the eye ("look at his hand"). Refused: greetings, "in this video", a logo, a slow fade, a question whose answer is yes.

**Build.** A build-up is not a list. Test it: exchange two shots. If nothing breaks, it is a list. Shots get shorter or nearer, the music adds one instrument at a time, and each piece of news makes the question more expensive.

**Turn.** Something already seen changes meaning. Choose how, and write it in `does`:
- the same gesture, seen again, had another reason;
- the limit becomes the tool (what was missing is what makes it work);
- one object holds two feelings: it was the loss, it is the proof;
- the thing repeats, and this time one detail is different;
- we learn who they are, and what they did before weighs more;
- the good result had a price somebody paid in silence.
**Test:** take away the first half. If the turn still works, it is only a piece of news: put its cause into the build, as a picture. Then, and only then, light, size or silence mark that frame. The score may stop here, and only here.

**Payoff.** The longest shot, the widest or the nearest, and the only moment when picture, music and voice all rise together.

**Close.** At most a fifth. In a series the close may repeat, the four beats before it never.

```json
{ "verdict": "APPROVED", "words": "...",
  "directors": { "lead": "hitchcock", "motion": "bass", "camera": "fincher", "why": "the viewer knows the cut is a lie before the man does: suspense, with paper-cut letters" },
  "hook": { "see": "a man turns his head, already in close-up", "hear": "'He never saw her', then a chair creaks", "question": "whom is he looking at?" },
  "beats": [ { "beat": "hook", "from": 0, "to": 3, "does": "they believe he sees somebody" }, { "beat": "build", "from": 3, "to": 13.4, "does": "..." } ],
  "news": [ { "at": 4.2, "what": "the two shots were filmed years apart" } ],
  "silence": [ { "from": 13.1, "to": 13.9, "why": "the lie is discovered: we hear only the room" } ] }
```

## A drawn object, step by step
1. Write the prompt of the object before drawing it: OBJECT, MEASURES in life, EYE (height, distance), PARTS and which edge they share, what MUST BE TRUE, LIGHT, TEST (template in `crafts/alive.md`).
2. Build it from planes: `rx` positive lays a sheet towards us (near edge at the bottom, wider), negative away from us. A plane turned by `rx` on a hinge at height `y0`: `y = y0 + cos(rx)*h/2`, `z = sin(rx)*h/2`. Never a trapezoid by hand.
3. `objects: [{ name: 'laptop', shot: 'drop', at: 42.4, parts: ['screen', 'base'], hinges: [['screen', 'base']], real: 'screen 32 x 20 cm, base the same, seen from a little above' }]`. Nothing to recognise? `objects: 'none: ' ` and why.
4. `still -At` that instant, large. A fresh agent gets only the picture and one question: *what is this, and what is wrong with it?* Its answer goes in `objects.json`: `[{ "name": "laptop", "called": "an open laptop", "wrong": "nothing", "stamp": "..." }]`; `check` prints the stamp, and asks again when the object changes.

## A series
Several shorts from one idea are made as **one film and other openings**, not as many weak films. The body passes the whole gate once. Each version changes the hook (picture, first line, first sound) **and the first phrase of the build, up to about second 10, which must go on with what that hook promised**: a hook about money followed by a sentence about design loses the people it had stopped. Read hook and next line aloud, alone: does the second answer the first? One thing changes from version to version, or nobody learns which one worked; and an idea is judged after three versions, not after one. Write `series: 'name'` in every film of the family: the ledger then lets them share clips, letters and music, and still refuses the clips of other films. **Every version goes through `laws` and `check`**: a batch is where rules are forgotten. If the time is not enough for all of them, make fewer.

## Order of work
`study.json`, `reference.json` → beats and hook → directors → words → voice → **score** → camera → motion score → pictures → `laws` on the first cut → sounds, colour, light, effects → sieve → `check`. The score is written before the pictures, so it can never be the thing somebody forgot.
