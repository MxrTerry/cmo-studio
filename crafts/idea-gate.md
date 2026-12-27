# The idea gate
No script is written before an idea passes here: a bad idea costs a line to kill now and a day later. Two rooms, never mixed: **in the first nobody judges, in the second nobody invents.** It runs after the brief, before the three scripts, and leaves `idea.json`.

It finds weakness. **It does not predict views; never say it does** (section C).

# A. The idea room
**1. Raw material.** Write ten true things: four facts of the brief with their source, two sentences somebody really said, two things we can film or already own, one thing this category always does, one thing everybody does and nobody admits. An idea that touches none of them belongs to somebody else.

**2. Twelve ideas, one operator each.** One line per idea: somebody or something wants or does this, BUT that happens. Throw away the first idea each operator gives: everybody gets that one. With subagents: four fresh agents, three operators each, who do not see each other.

| `operator` | Do this | One of ours |
|---|---|---|
| `neighbour` | keep one thing identical, change only what stands beside it | the same three seconds of a dog look lonely, hungry, brave |
| `absence` | take away what cannot be missing | a car chase without cars: only heads turning on the pavement |
| `literal` | make a figure of speech happen | "we cut a few corners": a carpenter saws them off until the table rolls away |
| `payer` | tell it from whoever pays for it | "free returns", seen by the courier on the same stairs four times |
| `viewer` | give the viewer's body a part | the film tells your thumb not to move, then is silent for two seconds |
| `backwards` | begin with the result, walk back to the cause | a smashed cup closes in a hand; the last shot is why it was thrown |
| `rule` | one rule, obeyed until the only moment it may break | the camera never rises above a child's eyes, until the last mark on the door |
| `small` | give a tiny thing an enormous want, and no words | a paper square is afraid to jump |
| `weigh` | turn a number into weight and place | a year of waiting for one page to load, as till roll down the real street |
| `costume` | film it with the seriousness of another genre | a parcel returned to a shop, shot as an exchange of hostages |
| `wrongguess` | two clues for the false answer, one for the true | a boy times his grandfather's steps with a stopwatch. Cruel? He is asking for a longer green light |
| `unsaid` | show what everybody does and nobody says | the whole meeting nods; six notebooks; six drawings of the same boat |

**3. Merge the twins.** Same first picture, same turn or same feeling: one idea in two hats. Keep the stranger one, replace the other.

**4. Slop: out before the scoring.** Change one noun: if it now fits another brief, it is slop. Also: "X is changing forever" · tips over stock footage · fast cuts in place of a thought · glowing brains, robots, light bulbs, hourglasses, a city from a drone · a person at a window with a piano · "imagine a world" · before and after with nothing in between · a product that talks · it was a dream · a lesson said aloud · a famous advert with other nouns · a trend with our logo on it · begging the thumb to stop, unless the thumb **is** the story.

**5. Develop two or three.** For each finalist:
- **Line**: twenty words, with its BUT. Read it once to a fresh agent, who tells it to another. If the turn is lost on the way, remove something; do not explain.
- **Picture**: the one frame a person would describe the next day. A subject, a place, one thing wrong.
- **First three seconds**, second by second.
- **Question** they open, and the shot that closes it.
- **Wrong guess**: what they will expect, two details that make them expect it, the detail that was already telling the truth.
- **First and last frame**: the same place or object, seen with other eyes.

# B. The gate
**1. First cut.** One fresh judge gives every idea the six keys without a star. Any 0: dead.
**2. Real answers for the finalists,** three at most:
- **Three fresh readers** get only the first half and write the ending, and a second one they also find possible. The first half holds only what a viewer has seen and heard so far: a detail described on purpose ("a chair with a hat") gives the trick away on paper and not on the screen. Three agents of one model often guess the same thing: that is one voice, so give them different lives, and count a guess only when their first ending names the event.
- **Four fresh readers** get a pair: ours and a **control**, the competent video this category publishes every week, written with the same length and care, as if you wanted it to win. Two read ours first, two the control. Never ask which is better: *"You may send one of these to one person you know. Which, to whom, and what do you write? Neither is a normal answer."*

**3. Two fresh judges** score all eight keys. They get the ideas with neutral ids, the endings, the messages and **only the table below**, never this file: its examples give the answers away. Hide one trap among them, weak and well written, never one named here. If it reaches 12, the session is void. **Where the two differ, the lower score counts.** No evidence in one line: 0.

| key | The test | 0 | 1 | 2 |
|---|---|---|---|---|
| `stop` | sound off, inside the first second: say what a stranger sees | a title, a logo, a face about to talk, a pretty view | clear, but seen before; or it stops only because of written words | one thing is wrong or interrupted, named in eight words: "a hand tears the picture beside the dog" |
| `own` | put another title on the first three seconds | fits any film | fits other films on this subject | only this film can begin so |
| `question` | write what they ask at second three | none, or an obvious yes | they can guess the answer, or there are two | one, concrete, and one named shot closes it |
| `turn`* | the three endings. A guess counts if it names the event or the trick, even without details | two or three guessed, or it comes from nowhere | one guessed, or no shot prepares it | nobody guessed, and the shot that prepared it is named |
| `feel` | name the reaction, the second, the act that causes it | "interesting", "inspiring", "nice" | real but mild, or brought by music and narrator | an act on screen makes them laugh, hold their breath, swallow, get angry at a situation |
| `send`* | the four messages, as written | nobody sends it | somebody does, with words that fit other films | two or more, with words that make sense only here: "same three seconds, and I felt sorry at the bread" |
| `show` | payoff with the sound off | a sentence, a claim, an offer | a picture that needs one line of help | the picture answers alone, the proof happens in the frame |
| `make` | hook, turn, payoff: a named source for each | one needs what we cannot have, a missing consent, or a faked real thing | one is still to be shot or found, or is called only "stock" | all three in hand: file, archive page, or a drawn world that admits it |

**Stories and proofs.** Write the kind in `idea.json`. A **story** makes them feel something through a turn: every rule below holds. A **proof** shows a useful thing at work (a result, a list, a transformation step by step) and gives it away: a turn would be a lie there, and the title rightly announces what comes. For a proof: `"kind": "proof"`, `"proof": { "thing": "what the viewer takes away", "seen": "the shot in which it works" }`; the control still loses three times of four; no 0 on `stop`, `own`, `send`, `show`, `make`, while `turn`, `question` and `feel` may be 0; **7 of 16 at least**, the lower of the two judges. Only a film that shows the thing working is a proof: a person who talks about it is not.

**Kill rules**
1. **Any 0 kills.** A great turn nobody stops for is not seen.
2. **Below 12 of 16 kills** a story, below 7 a proof.
3. **`send` must be 2** for a story, 1 for a proof: messages really written, not imagined.
4. **The control must lose three times of four,** at least once in each order. Neither counts as lost.
5. Dead without scoring: `slop` · `twin` · `guest` (the brief sells something; take the product away and the story still stands) · `unproved` (it rests on a number or result we cannot show).
6. **One repair,** only of the weak key, under a new id (`c` becomes `c2`), with fresh judges; if the first half or the turn changed, fresh readers too. Dies again: it stays dead. Nobody edits a score.
7. Nobody passes: other operators, another round. After three, stop: the brief is wrong, or the film is of another kind. **Never lower the threshold to finish, and never go on until something slips through.** Show the user the best two in four lines each: the score, what killed it, how many viewers sent it. A line that everybody forwarded and that died only on the turn is worth showing: the turn is judged on paper, by readers who guess more than people do. If the user wants it, knowing that, their words go in `"asked": { "idea": "..." }` in `direction.json`. The choice is theirs, never yours.

Two survivors: more wins, then the higher total, then the stranger picture. **Quick films:** one judge, two readers, one for each order; both must choose ours. In a page, a meeting or a lesson, `stop` is "they look up" and `send` is "they repeat it to a colleague".

**The file**
```json
{ "kind": "story", "ideas": [
    { "id": "c2", "line": "...", "picture": "...", "operator": "neighbour",
      "scores": { "stop": 2, "own": 2, "question": 1, "turn": 1, "feel": 1, "send": 2, "show": 2, "make": 1 }, "total": 12, "killed": null },
    { "id": "d", "line": "...", "picture": "...", "operator": "unsaid", "scores": {}, "total": 0, "killed": "slop: fits any product" } ],
  "chosen": "c2",
  "share": { "who": "a woman who talks to her dog", "to": "her sister", "message": "..." },
  "evidence": { "question": "...", "closes": "shot 9", "guesses": ["...", "...", "..."], "prepared": "shot 3", "sources": ["hook: ...", "turn: ...", "payoff: ..."] },
  "against": { "control": "...", "wins": 4, "of": 4 }, "why": "..." }
```
Six ideas or more, five different operators, four with at least the six keys. The chosen one has all eight. `total` is the sum of the scores present. `killed` is `null` or `reason: one sentence`; the reason is a key, `total`, `control`, `slop`, `twin`, `guest` or `unproved`. `share` is copied from a reader. `why` says what still worries you. Tell the user the idea, the strongest objection and two of the dead. Their no closes the discussion.

# C. What we know, and how the gate learns
**Data.** Awe, amusement, anger and anxiety travel, sadness less ([news articles](https://doi.org/10.1509/jmr.10.0353)). People share what says something about them or does something for the other ([Scholz](https://pmc.ncbi.nlm.nih.gov/articles/PMC5358393)). Too vague and too complete both lose clicks ([headline tests](https://doi.org/10.1038/s41598-024-81575-9)). **Official:** Instagram ranks reels on the chance of being reshared, watched to the end and liked, and shows less the muted and the mostly text ([source](https://about.instagram.com/blog/announcements/instagram-ranking-explained)).
**Craft, not data:** operators, keys, equal weights, 12, three of four (luck alone gives that almost one time in three). Readers and judges are simulated.
**The limit.** A public scorer of hooks, tried on real ones, told good from deliberately bad (AUC .83), but a creator's hits from their own misses hardly at all (.56; a coin is .50) ([source](https://github.com/Jakeschincariol/instagram-agent-skill/blob/HEAD/skills/ig-reel/hookscore.py)). Expect the same: this removes the bad, it does not find the hit.

**Tested on real posts, 27 December 2026.** Two blind judges scored seven real shorts on the same subject; the lower total counts. Hits: 17 effects in a phone (1M views) 7, a car from toy to film (166K likes) 9, a wall of styles (15.6K comments) 7, a folding city (5.7K likes) 13. Misses by the same or similar authors: advice said to camera (2.9K views) 3, a sketch that becomes a game (14.4K) 10, 33 effects (12.5K) 8. With the old rule, 12 for everybody, **three hits of four died.** So the threshold for proofs is that of the weakest real hit. The gate throws away the empty film; it did **not** tell the other two misses from the hits, and no key did, "would you save it" included. Seven posts are few: repeat the test with every ten films, and move the numbers only with real posts, never to let one film through.

**Seven days after each post,** write beside its scores, against the account's own median:
| Number | Judges |
|---|---|
| 3-second hold: still there / started | `stop`, `own` |
| average watch time / length | `question`, `turn`, `feel` |
| shares / reach | `send`, `show` |
| follows / reach | no key: high reach without follows is the profile's problem |

**After ten posts:**
1. For each key, compare the median of the films with 2 and with 1. No better: rewrite its anchors with two real examples. Useless after ten more: remove it.
2. Six chosen films or more under the old median in shares: threshold 13. One point at a time.
3. The gate never sees what it killed by mistake. If the user agrees, one film in ten is a **probe**: no zeros, 10 or 11 points, made cheaply, their words in `"asked"`. Two probes above the median: threshold 11.
4. Ten posts are a hint. Say how many each time.
