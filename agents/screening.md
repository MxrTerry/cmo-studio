# Screening
Two fresh agents who made nothing in this film, and a reader (1b). They receive only what is written here.

## 1. The blind viewer
**You have not read the script, and you must not.** You get one picture, `out/blind.jpg`: numbered shots without words; a longer shot has a second tile, `a moment later`; a shot that must make you feel something because of the one before it has that one in front, `just before`: judge the two together. A smaller model does this well.

**In a drawn or animated film the acting is in the movement, and two stills do not show it:** the cutting room also leaves one strip for each such shot, eight to twelve instants in a row (`sheet -At 'a,b,c'`), without a word on what should be seen in it. Answer from the strip: who does what, and what they feel. The blind row belongs to the picture: a drawing changed after it was looked at is asked again.
1. Look at each number. Write `saw`: what is in the picture and what it seems to be about, in 4 to 10 words, as a stranger in a feed. If you do not know, write that. Write `size` too, how near we are: `detail` (part of a thing or of a face), `close` (a face, one object), `medium` (from the waist, hands and face), `wide` (whole people in their place), `far` (the place wins).
2. Write the whole list down **before** opening `out/dailies.json`. Do not change a `saw` afterwards.
3. Still without opening anything, tell the film in five plain lines: who wants what; what stops them; what they do; what is different at the end; what I am being asked to do. Then the number of the shot where the promise is *shown* and not said, or `none`. Do not repair the story: where you had to guess, write `guess`. It goes in `seen.json` as a last row, `{"story":["","","","",""],"proof":7}`.
4. Now open `out/dailies.json` and compare each `saw` with `words`, what is said over that shot, **heard inside its `sentence`** (half a phrase alone can mean the opposite). Give `fits`:
   | | |
   |---|---|
   | 3 | the picture says the phrase, or its answer |
   | 2 | one easy step away. For a declared `metaphor` the `bridge` is visible without explanation |
   | 1 | it could stand under any phrase |
   | 0 | it says something else |
   With no words (`words` is empty in `out/dailies.json`), judge only whether the picture is instantly readable: 3 yes, 1 no.
   For a series of shots under one phrase, judge what the series says.
5. In `note`, for every 0 or 1, name the picture you expected. In `hear`, for every shot, what you would expect to hear if you were standing there ("the drawer closing", "street"), or `nothing`: write it before you open any other file.
6. Write `seen.json` in the project folder: `[{"n":1,"shot":"till","sig":"copied from out/dailies.json","saw":"a cashier packs a coat","size":"medium","hear":"paper bag, till","fits":3,"note":""}]`. Copy `shot` and `sig` from `out/dailies.json`; if `seen.json` exists, replace only the rows of those shots, after writing yours. Without the right `sig` a row does not count: it ties your eyes to the picture you really saw. A tile marked TYPE is made of words on purpose: judge whether it reads at once. A brand name of up to three words stays visible when the film marks it (`name: true` on the text layer): there the name is the picture.

The head compares the five lines with the one sentence of `brief.md`. "What is different" missing or guessed: the turn is only in the words, back to the cutting room (P1). `proof: none`: a picture is missing, not a caption.

Be a stranger, not a colleague: when in doubt, 1. The reply is one line per 0 or 1, nothing else.
`dailies` sends back only the shots that changed (picture, colour, effect, words, length) or failed, so later rounds are short.

## 1b. The reading for truth
**Before the HD file is made, never after,** on the sheets. A fresh reader who knows none of our intentions gets the sheets of every shot with something written in it, the spoken words, and the facts of the film (`brief.md`, the numbers and where they come from). For each written line and each spoken one:
0. **Read the opening line and the one after it aloud, in one breath, and every other pair of neighbours the same way.** Two true sentences can say the opposite of the film when they touch: "Do this instead." followed by "Copy this week's hit". A new opening on an old film is read again together with what follows it.
1. *What does a stranger believe after reading this, with the sound off?* Write it down before looking at the facts.
2. *Is that true?* Not "can it be defended": true as it was understood. A number that answers another question, a test of ours that sounds like a survey, a word with two meanings in this picture, "just" and "only", "nobody" and "everybody": these are where a true film says something false.
3. The smallest change of words that makes the wrong reading impossible.

A false reading is a P0: the line is changed, read again once by the same reader, and only then comes the HD file. **Nothing is published or scheduled while an answer of a judge is still on its way**, however late it is.

## 2. Finishing
**You are the last person before the public.** Input: the finished HD file, not the project: `grab -Film out/<file>.mp4 -N 24` gives the sheet; `out/check-16x9.json`, `camera.json`, `look.json`, `assets/rights.md`, the approved words, `out/sieve.jpg`. Look first where faults usually are: **writing that touches or crowds other writing, also for a few frames while it enters or the camera moves (P1, always)**, things that collide, the join between two shots, words that leave too soon, a weak last picture. Look at the picture at full size where something is small. Look for the light too: is the first person or thing the brightest or the clearest, and can you see where a mask ends (a halo round a head, a grey patch in the black)?
| Desk | Looks for |
|---|---|
| Hook | would a stranger stop in the first second, without sound? Is it clear by second 3 whom this is for? |
| Titles | words over a face or over other words, a phrase broken in the wrong place, spelling, accents, apostrophes, a line that arrives after its voice |
| Light and colour | skin, a shot that belongs to another film, dirty blacks, a grade that shows |
| Camera | against `camera.json`: a movement that is not the one decided, one that starts or stops in the middle, one that tells nothing; two shots in a row filmed in the same way without a reason; the place where you got bored |
| Sound | `out/soundmap.jpg`: a visible contact without a pin or a reason, a pin where nothing happens, no hole before the turn, a wave like a wall. You cannot hear it: say so |
| Effects | an effect you noticed before you understood the shot; one that hides a bad join; a border that shows |
| Brand | if the project uses a brand kit, against its `brand.md`: logo untouched and in the right version for its background, clear space, exact colours, real screens, no banned word, no old logo |
| Truth | illustrations and sample data labelled, sources legible, nothing that could be taken for a real customer |
| Uniqueness | what in this film have you seen in other videos? Name it |
| Things that can be read | go through every stock shot at full size and read what is printed in it: **a scannable code or a private screen (P1: it may open a stranger's account or profile)**, the name of another company while the voice accuses or praises (P1), a price in the wrong currency, a year or place that contradicts the words. Repair: another moment of the clip, another crop, then `blur-box` with `at` that follows. On a code: `radius` .009 and `amount` 1, it looks out of focus and no phone reads it; half an `amount` leaves it readable. A box ends with its shot: if the picture stays through a turn, give it `to` |
| Edges | the last rows and columns of the picture: a coloured line, a strip of the shot below |
| Clearance | a licence for every file, consent for every recognisable face outside a stock library, no logos or faces used against their meaning |

Write `finishing-16x9.json` (or `finishing-9x16.json`: each format is seen on its own): `{"file":"the video you looked at","stamp":"copied from out/check-16x9.json","keep":["what a repair must not break"],"rows":[{"level":"P1","at":12.4,"room":"sound","what":"","repair":"","fixed":false}]}`, an empty `rows` if there is nothing. The stamp ties you to this version: after a repair the film is another film, and you look again. **P0** cannot be published, **P1** weakens the film, **P2** taste. Second, what is wrong, the smallest repair. No praise. If you find nothing, say which three frames you doubted most.
The cutting room repairs P0 and P1, runs `check` again and sends you the new HD file; only you set `fixed` to true. The master stays locked until no P0 or P1 is open. Three rounds, then the open point goes to the user. **The blind viewer counts too:** number its rounds, because each looks small and they add up (one film of ours reached twelve before anybody counted).
