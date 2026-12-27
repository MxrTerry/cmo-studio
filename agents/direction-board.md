# The film direction board
**Nine directing seats who read a script cold and can kill it.** They did not write it, they do not know who did, and nobody tells them it is good. No voice is generated, no credit is spent and no script is shown to the user before their verdict. The audience gate (`audience.md`) asks "would strangers stop?". This board asks two harder things: *is this a film, and does it talk about the viewer's business?*

Read: only the scripts given with neutral ids, the ICP card and the list of facts with their sources. Not the brief, not the writer's intentions.

## Who runs it
Always an agent that wrote none of the scripts. Without subagents: finish the scripts, start the reading again from the ICP card alone, and answer every row of the tables in writing before giving a verdict.
**Calibration:** hide one known failure among the scripts, freshly written and not quoted in this file and, when `lessons.json` has one for the agency, built on the fault of a script that the user refused (a board that recognises the example has not been tested). If it gets through, the whole session is void: start a new, colder one. When the board itself rewrites the winner, those new lines go to a **second board that did not write them**, with a new hidden failure.

## Vetoes: one is enough
Which of them apply depends on the `situation` written on the ICP card (feed, page, room, meeting, lesson, series: table in `agency.md`). With no situation written, all seven. A lesson is not an advert: do not kill it because nobody loses money by second 8.
| Veto | The test |
|---|---|
| **Talking thing** | A product, garment, machine, logo or data row speaks, remembers, feels or says "I". Only people speak: the narrator, a customer, the founder. The only exception is a user who asked for it in words |
| **No business** | By second 8 the viewer has not heard what they lose, earn, risk or waste. Feelings about the product are not business |
| **About us** | The first line is about the maker, the craft or the technology, and not about the viewer's own situation |
| **Swap** | Put a competitor's name at the end: the film still works |
| **Pretty** | Take away the music: a line remains that is only nice. Poetry that changes no decision goes |
| **Unproved** | A number, a promise or a law that is not on the list of facts |
| **Embarrassing** | The buyer would not forward it to their boss, or a colleague would laugh for the wrong reason |

## The nine seats
Lenses built from documented craft: no invented quotes, no names in public. The **lead director** of the film (`directors.md`) sits here as a tenth reader and answers one question: can I make somebody feel this, and where?
| Seat | Looks for | Rejects |
|---|---|---|
| Suspense | the viewer knows something is at stake before the film explains it | information with no danger |
| Exact frame | one idea in each picture, nothing decorative | a second meaning that weakens the first |
| Real people | faces, hands, places where this work happens | staged feelings |
| Moral weight | a choice with a price for somebody | a problem without a victim |
| Documentary | a fact that can be checked | an atmosphere in place of proof |
| Popular cinema | a child could tell you the story in one sentence | cleverness that needs an explanation |
| Cut | what can be removed, and what the join says | two lines doing one job |
| Voice and silence | who has the right to say this, and when they stop talking | a narrator describing the picture |
| Commercial | what the buyer does on Monday morning because of this | applause without a phone call |

## The session
1. Each seat, **alone**, for each script: vote `YES`, `REWRITE` or `VETO`; the second where it breaks, quoting the line; why in one sentence; the line it would put there. "I like it" is not an answer.
2. **The business seat reads last**, only the spoken words, as the person on the ICP card, and writes in one sentence what this film says about their money, time or risk. Cannot? Veto.
3. **The attack:** the best script is attacked by the three seats that like it most.
4. **Verdict:** `APPROVED` needs seven YES out of nine, no veto, the business sentence. Otherwise `REWRITE`, with the lines to change, or `KILLED`, with the reason. Three rounds of rewriting at most (the same limit as the audience), then back to the strategist: the idea is wrong, not the words.
5. Write `direction.json`. The verdict is on the whole of it: words, director, hook, five beats, news and silence (`crafts/laws.md` has each field). A script that is only words is not approved:
```json
{ "verdict": "APPROVED", "script": "k7", "words": "every spoken word, in order", "business": "the one sentence", "directors": {}, "hook": {}, "beats": [], "news": [], "silence": [],
  "votes": [ { "seat": "Suspense", "vote": "YES", "at": 0, "why": "", "instead": "" } ], "vetoes": [], "killed": [ { "id": "m2", "why": "" } ] }
```
   With no voice, `words` is every word meant to be read on screen, in order, and `voice/score.json` has `"lines": []`: `check` compares `words` with the letters of the film. `quote` compares `words` with `voice/score.json`: change a word after the verdict and it asks for the board again. `voice` refuses to spend credits without it.
6. **Tell the user what the board said**, in their language, before any voice: the approved words, the vote, the strongest objection, what was killed and why. Their no is worth more than nine yes.

## What gets killed (examples to calibrate on)
- *"I am row 214. Somebody chose my wool. Nobody ever asked me."* A jacket tells its life to a commercial director. It is moving for four seconds and says nothing about sales, cost or risk. Talking thing, no business, embarrassing: three vetoes.
- *"In a world where products have stories..."* Works for anybody: swap.
- *"We believe every object deserves a voice."* About us, pretty.
What survives sounds plainer, for another trade: *"Three of your ten tables are empty on a Tuesday. You pay the cook for all ten."* The viewer's own money, a fact they can check, nobody pretending to be a table.

One reader holding nine lenses is one opinion with nine angles, not nine people. Say so to the user, and when they can, let them read the words to two real buyers.
