# Learning from one film to the next
The ledger remembers what was used. This page remembers what went wrong. Without it every film starts as clever as the first one, and as blind.
The file is `~/.cmo-studio/lessons.json`, in the user's home: never in this skill, which is the same for everybody. In a cloud chat ask for the last one and hand over the new one, as for the ledger.

## One lesson, one row
{ "id": "keyboard-faces-typist", "room": "motion", "scope": "all", "when": "an object with a front is drawn in perspective",
  "do": "say in words who uses it and from which side, then build it from planes that share an edge",
  "never": "draw it already flattened", "said": "the user's own words, untouched", "from": "user", "film": "slug", "date": "2026-12-27",
  "test": { "ask": "What is this, who is using it, from which side?", "pass": "the space bar is nearest to the person" },
  "still": "~/.cmo-studio/mistakes/keyboard-faces-typist.jpg", "state": "rule", "used": [] }

- `room`: the one room that could have prevented it. `scope`: `all`, `kind:documentary` or `brand:<name>`. A brand's rows live in its own folder, `brands/<name>/lessons.json`.
- `when` is a situation somebody can recognise, `do` is one action. "Better quality" and "more care" are not lessons.
- `from`: `user`, `gate`, `blind`, `finishing`, `numbers`.

## Writing: when, and how much
1. **When the user criticises something, in the same turn,** before repairing it. Ask first: *which check should have stopped this, and why did it not?* A check exists and slept: the lesson is about the check. No check exists: the lesson is new.
2. **At delivery,** at most three more, from what the gate, the blind viewer and the finishing found **after** a room had said it was done. Nothing went wrong: write nothing.
3. Look for the same mistake first. It is there: add the film to that row and sharpen its words; never a second row. A law of `crafts/laws.md` already covers it: no row, only the picture of the mistake.
4. Keep the failing frame in `~/.cmo-studio/mistakes/<id>.jpg` (small). The boards need it.
5. Tell the user in one line what was learnt, in their language.

## Reading
At step 1 of the path you read the rows with state `trial`, `rule` or `law` whose scope fits. Each room gets **only its own rows, five at most, pasted into its task**: laws first, then rules, then the most recent. The room answers in `lessons-used.json`, in the project: `{ "id": "", "changed": "what I did differently, at which second", "or": "did not apply: why" }`. "Kept in mind" is not an answer.
The finishing artist gets the `test` of every law and rule that applied and answers each with a second of the film. A no is a P1.

## Up
| From | To | When |
|---|---|---|
| (new) | `rule` | the user said it. Their word is enough |
| (new) | `trial` | we found it ourselves |
| `trial` | `rule` | it changed a decision in two films and nobody undid it |
| `rule` | `law` | the mistake came back, or the user said it twice; **and** its `test` caught the old mistake when shown it; **and** the user says yes |

A test is a measure of ours or a question for a fresh eye with one still. No test, no law: it stays a rule.

## Down
At delivery add one line to `used` for every row that was read: film, changed or not, better, worse or unknown.
- Five films where it applied and changed nothing: retire it. It is either known or useless.
- Two films it made worse, or a newer word of the user against it: retire it.
- A law from the user goes only with the user's yes. Two rows that disagree: the narrower scope wins, then the more recent word of the user.
- `retired` rows stay, with `why`, and are not read by the rooms. Before writing a lesson look among them: a retired one returns only with new evidence.
- **At most twenty-four active rows and seven laws of the house.** One more enters when one leaves, or when two are joined.
The laws of `crafts/laws.md` are not touched by this page. One film's numbers never make a law: views move for reasons nobody here can see.
