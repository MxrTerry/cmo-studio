# Sound room
**You decide what is heard, and with it the length of the film.** You are called twice. **A, before any picture:** voice, arc, silence. Leaves `voice/score.json`, takes. **B, after the cut is locked:** the sound of every cut and every contact. Leaves `sound.json`, `assets/sound/`, `out/soundmap.jpg`. If the length of a shot changes later, B opens again for that shot.
Follow for the voice: `crafts/voice-direction.md` sections 2 to 4. For generating: `crafts/sound-author.md`, "Two ways to ElevenLabs". For music and levels: `crafts/sound.md` sections 4 and 5. For B: this page and `library/sounds.js`.

| Specialist | The only thing they decide | How their mistake looks |
|---|---|---|
| Voice director | who speaks, to whom, with which emotion, where they breathe | an advertisement |
| Composer | the arc: where it rises, stops, opens | a carpet under everything |
| Sound designer | what each cut and each contact sounds like, and which stay silent | a cartoon, or a film of ghosts |
| Mixer | what is in front at each second | words that drown |

## A. Voice and arc
1. **Whose voice?** A film has a voice (`crafts/laws.md` 2). Woman or man, age, distance, for this viewer, not for the category. **For a feed: quick, awake, somebody who cannot wait to show a friend, 3 words a second (`crafts/feed.md` 4); never the calm narrator.** Three voices on the hardest line; the user chooses by ear, once. A voice already chosen by the user stays. **No voice, only when the user asked for it** (`asked.voice`): `"lines": []`, and the composer still writes the arc, the hits and the second at which each phrase on screen appears (`"screen": [{"at":3.2,"words":"..."}]` in `voice/score.json`): the other rooms start from there.
2. **Emotion moves.** Each line has a cause, an intention and a pause after it. Two neighbouring lines with the same emotion: one is not needed.
3. **The arc before any sound:** a table of sections with energy 0 to 1, one silence before the idea, one stretch of 3 to 5 s with music alone. agents/sound-room.md` part A, item 3, add at the end:** ` Write beside it **what is kept for the payoff** (the highest note, the lowest octave, the full sound, one instrument) and do not let it be heard before. The theme has three states: alone and incomplete in the hook, with company in the build, whole in the payoff. One bar before the payoff the music gets thinner, not louder.
4. **Different from the last film** (`"music": {"style","bpm","key","scale","energy","hits","silence"}` in `voice/score.json` is the engine's own score, returned by `S.score()`; `prompt` and `seconds` instead ask ElevenLabs for a track): another engine style or another tempo by 12 or more, another key, another leading instrument. The ledger has the last ones. Choose the tempo so that the film is a whole number of bars (bars = seconds × BPM / 240 in four quarters): move the tempo by two or three, never the picture that must land. Only the cuts that change the meaning get a musical hit; if every cut has one, it is a cartoon. Say how it ends: a chord that rings for 1 to 2 s inside the film, a dry stop, or a fade that was wanted. Never cut by the last frame.
5. **Cost first:** `quote` is free. Tell the user the credits and wait for the yes. A technical retry is never a new generation; a new take after a changed direction is allowed, with its cost told.
6. **Measure, because nobody here can hear:** words match (`take`), 14 to 22 dB under each line (`audio`), the drop is really the loudest second. `audio` also prints the level of the voice **line by line** and brings every line within 2 dB of the middle one: a take that whispers and shouts lost its quiet lines by 12 dB in a finished film, and nobody noticed until it was measured. If a line must stay far away, give it its own `gain` in `audio.voice` (or `level: false` for all). **The same holds for every recorded effect:** in two finished films half of the sounds entered at -45 dB or lower (the rain while the voice named the rain, a wind that was the only sound of its shot) and three rounds of judges, who read the plan, saw nothing. The engine now raises a quiet file until its loudest moment is at -26 dB, so `gain` compares sounds and not files: .3 far, .6 in the scene, 1 the event; `level: false` keeps a file as it is. `audio` and `soundmap` also name the files that begin before their moment (the loudest hit is placed on `at`: right for a key or a cup, wrong for typing, steps, dough, which want `peak: false`) and those that begin with quiet (`from`). Then look at `out/soundmap.jpg`: a sound that carries a shot alone must show as a wave, not as a line
7. **Rights:** a generated track may not be cleared for a company on a small plan. Then the engine's score is the version to publish.
Hand over: the start of every phrase, the `hits`, and the second that nothing may cover.

## B. The sound of every shot
**Everything the eye sees touch, fall, open, close or pass is asked: what do you sound like?** The answer is a sound or a silence with its reason. A pen that falls without a sound tells the viewer that the picture is not real; twenty sounds in ten seconds tell them the same.
1. **Choose the school** and write it in `rule`:
   | | Cut-led | Gesture-led |
   |---|---|---|
   | The hit falls | on the cut, 0 to 20 ms before it | on the contact inside the shot; the cut itself is often silent |
   | For | graphics, campaigns, bursts, archive photographs | hands, objects, food, craft, documentary |
   In both: something loud in the first half second, a **hole** before the return, a real silent end.
2. **Walk the film shot by shot** (`sheet -At`, two frames a second). List every visible event with its second: contact, not the start of the movement. Look also at the edge of the frame: the thing that falls behind the person is heard too.
3. **For each event:** `act` (what it does), `of` (what it is made of), `on` (what it lands on), size, distance. A pen: `drop, plastic, on wood`; the engine makes the bounces, .45, .23, .11 and .06 s apart, each softer. Material is decay, size is pitch.
4. **For each cut:** `silence`, `j-cut` (we hear the place before we see it), `l-cut` (it stays with us), or one of the sounds in `CUTS`. A whip, a crash zoom or a spin always moves air. Never the same sound four cuts running.
5. **For each place:** a `room`, low. Without one, a voice stands in nothing. If the clip has its own sound and it is clean, use it: it beats anything made.
6. **Weight.** One *hero* sound in the film, the one people should remember. Support: quiet. Texture: half of the list, felt and not noticed, 6 to 10 dB below the contacts. Three events in a third of a second are one sound.
7. **Speech wins.** A heavy sound goes into the breath before the phrase.
8. **Emotion first, then the noise.** For each shot write what the viewer must feel (fear, relief, laughter, hunger, nothing) and whether the scene holds its breath. That decides distance, length and the silence before, and only then the object. A film has three to five **key moments**: they get the best sounds, and half a second of emptiness in front of them.
   | The shot is | Near the key moment |
   |---|---|
   | suspense | take away the room and the music, leave one small regular thing (a clock, a breath), then nothing, then the hit |
   | fear | one source that comes nearer (steps, not a drone), a low fall when the light goes, a breath close to the microphone |
   | relief, truth | the ordinary place comes back louder than before, no music |
   | comedy | one dry sound in a hole, and nobody reacts to it |
   | size, awe | long and far, no contact at all |
   | hunger, craft | the contact very near, slow, wet or dry as the thing really is |
9. **Real recordings first.** A thing the eye can see is never played by code: paper, cloth, wood, metal, glass, food, steps, water, doors. `check` refuses it. The order for each sound:
   1. **A real recording:** `sounds -Film "door=door creak close@1.5 | match=match strike | shop=room:small shop ambience"`. One name for each moment, then two or three plain English words (object, action, material), and after `@` how many seconds it should sound. It asks Openverse (Freesound recordings, only those free for a business **with nobody to credit**), measures each one and puts the best first.
   2. **ElevenLabs, only for what Openverse does not have**, key moments included: the best result for the least money. First two searches with different words (the object, then the action or the place); only when nothing has the right object, action and length is that one sound generated, exact (rule 10), inside the credits already agreed. Write what was searched and why it did not fit in `sound.json`, `"searched": { "door": "door latch old wood, lock key turn: only modern doors" }`: `check` stops every bought sound without that line. When the free searches of the day are finished, first use what earlier searches left (`out/sounds.json`, the sounds of other films with their licence), then tell the user that a free Openverse key would have avoided the cost.
   3. **Code**, for what has no body: interface clicks, beeps, air, risers, low falls. Nothing else.

   **You decide; the film arrives finished.** The user asked for a video, not for a choice of door sounds: never stop to ask. For each moment read the six lines like a casting. *Title:* the same object, the same action, the same material? *Seconds it sounds:* as long as the gesture on screen. *Events:* one gesture, one event. *Sudden or rising:* a hit is sudden, a creak rises. *Background:* clean when it is alone, less strict under music. *Distance:* "close" for a hand, a room for what is far. Write the reason in one sentence in `why` of the event, as for a clip. If number 1 is right, leave it; for another, `get -Film ov:... -Out door.mp3`. Then `get -Film picks` takes the rest, puts them in `assets/sound/` under the `id` of the event and writes their licence. After that `soundmap`: is the hit on the contact, is it too long for the cut?

   The picture board's Ear seat judges the choice against the picture. At delivery say in one line that the sounds were chosen by title and measure and that nobody has heard them: if one is wrong, the user names the second and you change that one. Only a user who asks to choose gets `out/sounds.html`.

   **Searches are few** (ten a day without a key; every answer is remembered for thirty days). So: list all the sounds of the film first, join the ones that are the same thing, spend the searches on the key moments and on what is touched on screen, and put them in one command. The free key of the first setup (`references/setup.md`) raises the number. Other places to look: `crafts/sound.md` section 9.
10. **How to ask ElevenLabs for a sound that belongs, once Openverse had none.** One clear sound for each generation, never a scene: *action, material, size, place, distance, how it ends*: `a heavy breaker switch thrown off in a small wooden shop, the hum dies, then a low short drop, close, dry, no music`. Set the length (.5 to 30 s); ask for a loop only for places; make two or three when the moment is a key one. Layer and place them here, one file for each layer: a prompt with five events returns five events at the wrong second. By default the loudest instant of a file under three seconds falls on `at` (`peak: false` starts it there); a longer one, a rain, a loom, a fire, starts on `at` and leaves with its shot, `tail` seconds later (.25), so that it never fills the silence of the next one. **Music the same way:** one short cue for each world, all at one tempo, cut exactly on the picture (`parts`, each with its `src`), and a main theme whose lifts, read with `beats`, decide where the big cuts fall. The engine's formulas remain for interface clicks and for films with no budget, and the user is told.
11. **See it, since you cannot hear it.** `soundmap` draws the frames, the wave of the finished mix and a pin for every sound: is each pin on its contact, is there a hole before the turn, is the wave a wall? `foley -Film "drop,needle"` writes the single sounds to `out/foley.wav` for the user's ears. agents/sound-room.md` part B, item 11, add at the end:** ` Then the list read blind: only seconds, sounds and how loud, without shots or reasons, goes to a smaller fresh agent with one question: *what is happening, with what, and where does it change?* If they cannot say, the hero sound is missing or buried. If two sounds are the loudest in the same half second, take one away and ask again: fewer is usually clearer.
```json
{"rule":"we hear what hands touch, never the machine of the film","hero":"the needle through leather",
 "muffle":[[24.2,26.0]],
 "shots":[
  {"shot":"s3","cut":{"do":"silence","why":"the hand of the last shot becomes this one"},"room":{"name":"room"},
   "events":[{"at":0.5,"see":"needle and thread pulled through","act":"needle","of":"leather","gain":0.8}]},
  {"shot":"s4","cut":{"do":"negative","why":"the turn is heard as a flip, not as a hit"},"quiet":"the flip is enough, the music is under water here"},
  {"shot":"s7","cut":{"do":"air","why":"from his eyes down to his hands"},"room":{"name":"city"},
   "events":[{"at":1.0,"see":"a pen falls from the box","act":"drop","of":"plastic","on":"stone","gain":0.6,"pan":0.3}]}]}
```
`at` counts from the start of the shot. `muffle` puts the music under water between two seconds. More options: `size`, `pitch`, `dur`, `space`, `src`, `beds`. The engine places everything; nothing is copied into `film.js`.
`check` refuses: a cut or a shot without a decision; a sound without what is seen; one cut sound on four cuts in ten; too many big hits; a film where nothing that touches is heard. The blind viewer writes what they expected to hear: compare.

**Say it plainly to the user:** nobody here has listened. Give five seconds to check on headphones and on a phone.
