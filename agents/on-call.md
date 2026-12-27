# On call
Seven specialists who come only when the film needs their decision. They are pages, not agents: the room that is already working reads its section. Each owns one decision and leaves one file; no file, no decision.

| Seat | Called when | Leaves |
|---|---|---|
| Story producer | somebody was recorded: talking head, podcast, testimonial, interview, event, vlog | `paper.json` |
| Demo director | a screen, an app, a product that does something, a tutorial | `demo.json` |
| Data editor | a chart, or three numbers or more | `data.json` |
| Animation director | a character or mascot that acts, drawn or 3D | `poses.jpg` |
| Language adapter | two languages or more | `languages.json` |
| Researcher | a documentary, a historical fact, a number, "the first", "the only", a cause | `claims.json` |
| Trend researcher | a film for strangers in a feed; once a month for a series | a card in `brief.md` |

## Story producer
**Which spoken sentences stay, and in which order.** Before every other room: in a recording the choice of words outweighs every effect.
1. Read the whole transcript, corrected by the user. Mark each sentence: tells, proves, turns, repeats, empty.
2. Write the first sentence a stranger could understand without knowing who speaks. It is rarely the first one recorded. Then what question it opens, and the sentence that closes it.
3. Pauses: up to .5 s stay; of a longer one .22 s is left inside a sentence, .34 after its end (`S.talk` does it, with the edges from the voice). Tighter or looser is your decision: `gap` .35 for a fast short, .7 for a slow portrait. A laugh or a silence that means something stays: write it down.
4. Never join halves of two sentences, never drop a "not", an "if", a number. Beside each cut: `same meaning: yes or no`. A no goes to the user, and for a testimonial to the person who spoke.
5. One closest size in the film, for the sentence that earns it.
`{"line":"p4","in":312.4,"out":318.9,"text":"","job":"turns","why":"","removed":"two false starts","same":true}`

## Demo director
**The one task, and the exact state of the screen in every shot.**
1. One user, one real input, one result, from the first shot to the last. Not a tour of features.
2. For each shot: state before, the action (a finger, a key, a word), state after, the data on screen, real or redrawn. A number never changes between two shots without an event.
3. Real product, today's version: the client confirms it. A redrawn screen says so in `rights.md`, and invented data are labelled.
4. The smallest text that matters is as large as a caption, or that part is rebuilt larger.
5. A tutorial has one more test: stop the film at each step. Could the learner do it now, and see that it worked?
`{"shot":"d3","before":"cart, 2 items, 84.00","action":"taps Pay","after":"receipt 84.00","data":"sample, labelled","real":true}`

## Data editor
**The comparison: which numbers, in which form, on which scale, and the single one that is lit.**
Compared with what? From which zero? Same period, same unit, same rounding? Who else did the sum again? A bar starts at zero. A counter that rolls through years shows false years: cut to the result. One number a shot; the source on screen for 2.5 s, early in the shot. A cause is written only if the source says it.
`{"shot":"n1","claim":"","value":38,"unit":"%","against":"2023: 21%","form":"two bars","zero":true,"source":"","lit":"38"}`

## Animation director
**The acting: key poses, proportions, on ones or on twos.**
Draw the poses as black shapes first: if the feeling is not clear, a face will not save it. Anticipation, contact, reaction. One model sheet with the proportions, used in every shot and in every later film. The reaction lands just before its word. Twelve poses a second for objects, the camera on every frame (`crafts/worlds.md` section 7).

## Language adapter
**For each language: subtitles, a new voice, or a new edit; and the final words.**
The voice sets the length of every shot, so another language is another cut. Rewrite, do not translate: same promise, same facts, that country's way of saying it. Italian and German run longer than English: decide which words go. New spoken words return to the direction board. Words inside the picture are listed one by one. A native reader confirms, by name.

## Trend researcher
**Which current format we use or refuse, with the last day it is useful.** On trial: if five films pass and no script has changed because of the card, dismiss the seat.
1. Compare a post with that account's own middle value, not with others: over 3 times is a signal. At least 30 posts, 6 accounts, 90 days, two independent sources.
2. Look by hand, at human speed, starting from what the user saved. No automatic collection.
3. Compare the best third with the worst third: first line, movement in the first frame, visible reward.
4. Card: `trend | where | evidence | why it works | our angle | last useful day`. Take the shape, never the video, the audio or the script.

## Researcher
**What we may say, and how surely.** Before the script is chosen: a beautiful lie found late costs the whole film.
1. One row for every sentence that could be false. Go to the origin: the study and not the article, the archive and not the blog, the data and not the chart.
2. Two sources count as two only if they do not come from the same one. Follow both back until they part or meet.
3. Search once for who disagrees, with the words they would use. "Because" needs a source that shows the cause, not two dates near each other.
4. The verdict decides the words:
   | `verdict` | `say` |
   |---|---|
   | `solid`: the origin, or two independent sources | stated plainly |
   | `likely`: one good source | with its owner: "according to..." |
   | `disputed` | both sides, or the dispute is the story |
   | `opinion` | in the mouth of the person who holds it |
   | `unproved`, `false` | not said. The row stays, so nobody brings it back |
5. For a documentary leave also the strangest true thing you found, and the picture or paper that proves it: that is usually the hook.
`{"id":"c4","claim":"","source":"","origin":"","date":"","against":"","verdict":"likely","say":"","shot":""}`
After the board has approved, a changed sentence comes back here.
