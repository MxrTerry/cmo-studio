<!-- 4 files of the open project `soundexpert` in one, word for word, each after its FILE line. Do not read it whole: take the line number below and read from there. -->
<!-- INDEX
line 8: soundexpert/LICENSE
line 31: soundexpert/02-spot.md
line 190: soundexpert/impacts.md
line 274: soundexpert/search-vocabulary.md
-->
<!-- FILE: soundexpert/LICENSE -->
MIT License

Copyright (c) 2026 AtomCut

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

<!-- FILE: soundexpert/02-spot.md -->
> Read when: listing the moments of a piece — after Brief, before any sound is chosen.

# 02 · Spot — find, measure and weigh every moment

Output: `moments[]` in the cue sheet, each with a frame-accurate `t`, a
`kind`, a `weight`, and `what` in plain words. No sounds yet.

## 1. Passes (do them in this order)

1. **Feel pass** — play at speed, no stopping. Note the 2–5 moments you
   *remember* afterwards. Those are hero candidates.
2. **Detector pass** — run `scripts/se.py hits <video>`; it returns cuts and
   motion-energy peaks as candidate moments (`found_by: detector`, with
   `confidence`). Candidates, not answers (§5).
3. **Frame pass** — step through frame by frame around every candidate and
   every feel-pass note; measure `t` by the rules in §3.
4. **Story pass** — mark `beat`, `place` and `silence` moments: things no
   detector sees (a reveal, a punchline, a change of time, a held breath).
5. **Budget pass** — weigh (§4), then cut to the style's density (§6).

## 2. Moment kinds (contract enum) and what to look for

| Kind        | On screen                                  | Typical weight |
|-------------|--------------------------------------------|----------------|
| `cut`       | edit point, scene change                   | 3 (2 if it is a hard tonal shift) |
| `appear`    | element enters (pop, fade, scale-in, slide-in) | 2–3        |
| `disappear` | element leaves                             | 3              |
| `impact`    | contact: hit, land, slam, collide           | 1–2            |
| `mechanism` | one action of several contacts: reload, latch, ratchet run, machine cycle; `t` = the hero contact (seat, slam) | 1–2 |
| `move`      | travel, swipe, fly-by, camera whip          | 2–3            |
| `transform` | morph, unfold, assemble, colour/state change | 2             |
| `text`      | title, word, counter, type-on              | 2–3            |
| `ui`        | tap, toggle, hover, notification, success  | 2–3            |
| `beat`      | story turn, reveal, punchline, logo resolve | 1             |
| `rhythm`    | music beat the picture cuts to              | 3 (grid, not hits) |
| `place`     | new location, time jump, inside↔outside    | 2 (ambience change) |
| `speech`    | a line that must stay clear                 | — (a protection zone) |
| `silence`   | an intentional drop                         | 1–2            |

Mechanisms: frame-step the action and write every contact's time in `what`
("mag seat 1.20 s, slam 1.84 s"); the family file gives the sentence
(`references/families/`).

Durations: give `end` to `move`, `transform`, `place`, `mechanism`, `silence`, `speech`,
and to holds (a shot that lingers ≥ 1 s on one element).

## 3. Measure frame-accurately

Work in frames, store seconds: `t = frame / fps`, then snap:
`t = round(t × fps) / fps`. Read fps from the file (23.976, 25, 29.97, 30,
50, 59.94, 60 are all common). Inspect stills of `t ± 6 frames`
(`adapters/ffmpeg.md` has the frame-export command).

| Kind | `t` is the frame where… | Gotchas |
|------|--------------------------|---------|
| `impact` | **first frame of contact** — first frame the objects touch, or the first frame of deformation/squash if contact happens between frames. | Motion blur: use the frame the blur ends. Camera shake usually starts 1 frame *after* contact; do not sync to the shake. |
| `appear` | **first visible frame** (opacity > ~10 % or scale > ~10 %). | Ease-in pops: the eye locks on the first frame, not the overshoot peak. Add a second moment at the overshoot only for weight-1 elements. |
| `disappear` | last frame the element is fully present (for a "pop out") or the frame it starts leaving (for a "whoosh out"). | Fades: usually no sound. |
| `move` | **apex / fastest frame** (largest position change between frames) or **arrival** (frame it stops) — whichever the eye follows. Pass-bys: frame of closest approach. `end` = arrival. | Whip pans: fastest frame is mid-blur. |
| `transform` | the **settle frame** (new state complete); risers top there. Long morphs: also `t` at start. | |
| `text` | first visible frame of each word that matters; for type-on, the first and last character. Slams: landing frame. | Don't spot every letter; it becomes texture (one bed cue). |
| `ui` | the frame the **UI state changes** (button depresses, toggle flips) — not when the cursor arrives. | Screen recordings often lag the click by 1–3 frames; trust the visual state. |
| `cut` | first frame of the incoming shot. | Pre-laps belong to the next scene's `place` moment. |
| `beat` | the frame the audience *understands*: reveal frame, punchline end, logo lock. | For a punchline, the beat is the reaction shot, often 4–12 f after the line. |
| `rhythm` | the music beat; compute from BPM: `beat_s = 60 / BPM`. | Match picture cuts to within 1 frame; if they disagree by > 2 f, the picture wins. |
| `place` | first frame of the new place; `end` = last frame. | |
| `silence` | the frame the drop starts; `end` = the frame sound returns (usually the hero). | |

Holds: a shot held on one element ≥ 1 s with no motion is a *rest*. Mark it
only if it is a deliberate dramatic pause (`silence`, weight 2).

Precision rule: an impact or UI moment measured to ±1 frame is acceptable at
≤ 30 fps; at ≥ 50 fps measure to ±2 frames (both ≈ 33–40 ms).

## 4. Weigh

- **Weight 1 (hero)**: the 1–2 moments per scene (or per 10–15 s) the piece is
  *about*: the reveal, the biggest impact, the logo, the punchline. Test:
  "if this had no sound, would the piece feel broken?" Yes → hero.
- **Weight 2 (support)**: moments that carry information or rhythm: key UI
  actions, product features, scene changes with new places, secondary hits.
- **Weight 3 (texture)**: everything else that moves. Most get no sound.

Hierarchy check: heroes ≤ 10 % of moments; weight 3 ≥ 50 %. A list with more
heroes than that has no hero.

## 5. Turning detector candidates into judged moments

For each `se.py hits` candidate:

1. **Re-measure**: motion-energy peaks often land 1–2 frames *after* contact
   (deformation, shake) or mid-move. Re-find the true frame by §3.
2. **Classify**: cut → `cut` (or `place` if location changes). Motion peak →
   ask what moved: contact → `impact`; entry → `appear`; travel → `move`.
3. **Discard**: camera noise, compression flicker, lighting changes,
   particles, cuts inside a continuous sequence the eye ignores (match cuts),
   anything with `confidence < 0.3` you cannot see on stepping.
4. **Merge**: candidates < 3 frames apart are one moment (keep the earliest
   frame the eye locks on).
5. **Add** what detectors miss: story beats, punchlines, small UI clicks,
   moments of stillness, off-screen events implied by reactions.
6. Keep `found_by: detector` on kept candidates; set `confidence` to your
   own judgement after inspection (≥ 0.8 when stepped and confirmed).

## 6. Decide density — and what gets no sound

Start from the style's density dial (cues per 10 s at weights 1/2/3), then:

- Weight 1: always sound (silence counts as a sound — see 03-treat `silence`).
- Weight 2: sound unless it collides with a hero or speech (§7).
- Weight 3: sound only up to the style's budget; group the rest into a
  bed/texture cue or leave them.
- **Never** spot two weight-1 moments < 1 s apart; demote one.
- **Fast montage** (cuts < 12 frames apart): do not hit every cut; hit every
  2nd or 4th on the music grid, or carry them with one whoosh/riser.
- **Repeated identical motions** (a list of 6 bullets popping in): sound all
  or every other; vary each (05-build §5). More than ~6 identical sounds in
  3 s reads as a machine gun — switch to one designed group sound.

### Anti-pattern: "every keyframe gets a blip" (reads as AI-sloppy)

A UI blip on every keyframe, label or element entry, over a constant synth
bed, was judged "AI sloppy" by a real client. **Density follows story
weight, not animation events.** Tests before you keep a weight-3 sound:

- Does it mark something the *story* needs (an action, a change, a result)?
  An element merely animating in is not enough.
- Would a viewer miss it if it were gone? If not, delete it.
- Is there a continuous bed under everything? Remove it unless the style
  requires one; a bed with no arc is wallpaper.
- Target: a **small designed set** of sounds at exact, measured times — real
  clicks and keys for UI, impacts timed from the motion — not one sound per
  event the detector found.

## 7. Protection and collision zones

- `speech` moments: no weight-2/3 transients inside words; hero hits only in
  gaps ≥ 300 ms. Mark gaps while spotting.
- Two moments ≤ 4 frames apart: they will smear into one perceptual event
  (≈ 100–150 ms). Pick the one the eye follows; the other gets no transient
  (body or tail only).
- Before each weight-1 moment, check the 0.25–1 s before it: candidates
  there fight the hero. Remove them, or mark a `silence` moment.

## 8. Write it

```json
{ "id": "m07", "t": 12.433, "kind": "impact", "weight": 1,
  "what": "phone lands on table, logo flashes", "found_by": "detector",
  "confidence": 0.9 }
```

Ids never renumber; new moments take the next free id (`m14`, `m07b`).
Order `moments[]` by `t`.

Sources: Chion, *Audio-Vision* (synchresis); ITU-R BT.1359-1; Thom,
*Designing a Movie for Sound*; practice notes in `research/craft.md`.

<!-- FILE: soundexpert/impacts.md -->
> Read when: something hits, drops, lands, bounces, breaks or scatters — and its material, size or weight must read correctly (real or stylised).

# Impacts: material, size, weight

An impact is one contact pulse into two bodies (the object and what it
hits). The ear decodes **material from decay**, **size from pitch**,
**weight from low body and the absence of bounce**, **hardness from the
brightness of the transient**.

## 1. Read the picture into numbers

| Picture | Sound parameter | Rule |
|---------|-----------------|------|
| object size L | modal pitch | f ∝ 1/L: double the size → one octave down |
| material | ring time | T60 = 2.2 / (f η): metal ≫ glass > wood > plastic > rubber |
| hardness of both | transient brightness | contact time τ: softer partner dominates |
| speed at contact | level and brightness | louder, and τ ∝ v^−1/5 → brighter |
| drop height h | first-impact speed, bounce rhythm | v = √(2gh); gaps 2v/g, shrinking by e each bounce |
| weight | low body, few bounces | heavy: e ≤ 0.2, body 40–150 Hz; light: e 0.4–0.7, no body |
| hollow vs solid | cavity resonance | hollow adds a low, longer ring (box, barrel, can) |
| surface | second body | floor material rings too: concrete dull 200–600 Hz, wood floor 100–300 Hz boomy, metal grate bright rattle |

Restitution e (bounce/impact speed ratio): rubber ball 0.8, steel on steel
0.6, glass marble on stone 0.6, brass casing on concrete 0.4–0.6, wood on
wood 0.4, plastic toy 0.3–0.5, phone on floor 0.1–0.2, sandbag 0.

## 2. Layers

| Layer | Content | Placement |
|-------|---------|-----------|
| transient | the click/crack: contact noise, 1–5 ms | on the contact frame, 0 to −1 f |
| body | the object's modes | same sample as the transient |
| weight | sub/low thump 40–120 Hz, 50–200 ms | only when the object is heavy or the moment is hero |
| surface | the floor/wall answering | −3 to −10 dB |
| debris | scatter: small bodies, Poisson, decaying rate | starts 20–80 ms after, 0.2–2 s |
| tail | space: room or designed | carries location, not weight |

Stylised hero hits (trailers, mograph) stack a designed sub boom (`se.py
synth impact` won't do this; use the procedural sub recipe in
`sources/generators/procedural.md`) under a real material transient.

## 3. Bounces, rolls and scatter

- Bounce sequence: compute it (`se.py synth impact -p restitution=0.5 -p
  height=0.8`) or match it to the frames: each bounce is a moment. Levels
  fall with v (≈ −6 dB per halving of speed).
- Tumbling objects (casings, dice, keys) hit on different edges: vary e by
  ±30 % (`-p tumble=0.35`) and amplitude by ±3 dB.
- Rolling: continuous friction texture whose rate and brightness follow
  speed + periodic bumps at circumference rate (v / (π d)). Ends in a
  slowing wobble for a coin or lid (Euler's disk: rate *rises* as it settles).
- Debris: 5–40 small contacts, Poisson rate falling exponentially
  (τ 0.2–0.6 s), sizes 10–30 % of the main object (pitch 3–10× higher).

## 4. Material quick table

| Material | Transient | Body band | T60 (5 cm part) | CatID |
|----------|-----------|-----------|-----------------|-------|
| steel, held | bright, 6–12 kHz | 1.5–6 kHz partials | 0.3–0.5 s | `METLImpt` |
| cast iron / heavy steel | mid-bright | 300 Hz–2 kHz | 0.5–1.5 s | `METLImpt` |
| aluminium | bright, short | 1–4 kHz | 0.2–0.4 s | `METLImpt` |
| glass | very bright, pure | 1.5–6 kHz, inharmonic | 0.5–1 s | `GLASImpt` |
| ceramic | bright, slightly dull | 1–5 kHz | 0.3–0.6 s | `CERMImpt` |
| wood | knock, no top | 300–1500 Hz | 0.03–0.1 s | `WOODImpt` |
| plastic | dull click | 800 Hz–3 kHz | 0.01–0.05 s | `PLASImpt` |
| cardboard | papery thud | 150–800 Hz + noise | < 0.03 s | `PAPRImpt` |
| rubber | thud | 100–500 Hz | very short | `RUBRImpt` |
| flesh / body | low thud + cloth | 80–400 Hz | short | `FGHTImpt`, `FGHTBf` |

## 5. Don'ts

- Glass that does not ring, metal that does not ring, wood that rings.
- A small object with a sub layer (wrong size) — unless the style says hyperreal.
- Bounces with random gaps (physics is geometric, the ear knows).
- Debris starting on the impact frame (it follows, 20–80 ms).
- Same file for every bounce.

## Sources
Restitution values: typical measured coefficients (engineering tables) ·
Hertz contact: Johnson, *Contact Mechanics* · material perception from decay:
Wildes & Richards 1988; Klatzky, Pai, Krotkov 2000 (decay → material) ·
size from pitch: Grassi 2005 · README kernel.

<!-- FILE: soundexpert/search-vocabulary.md -->
> Read when: writing a search query or a filename — UCS CatIDs, the naming convention, and the words (synonyms, onomatopoeia, materials, actions, perspective) that make searches hit.

# Search vocabulary

## UCS in one paragraph

The Universal Category System (universalcategorysystem.com, free, v8.2.1) is the
sound-effects industry's shared category list: 82 categories, ~750 subcategories,
each with a **CatID** (e.g. `DOORWood`). Soundly, BaseHead, Soundminer, Pro Sound
Effects, BOOM, Sonniss and most pro libraries name and tag files with it, so a CatID
is the most precise search term there is. On free sites (Freesound, Pixabay) use the
CatID's *words* (`door wood`), not the code.

**There is no IMPACT or TRANSITION category.** Impacts are filed by material
(`METLImpt`, `WOODImpt`, `GLASImpt`…), by fight (`FGHTImpt`, `FGHTBf` = bodyfall), or
as designed (`DSGNImpt`, `DSGNBoom`). Transitions are `WHSH`/`SWSH`/`DSGNWhsh`.

## Role → CatIDs to try first

| Role | CatIDs |
|---|---|
| impact | `DSGNImpt` (stylised big hit) · `DSGNBoom` (sub hit, trailer low end) · `<MAT>Impt` (real) · `FGHTImpt` · `TOONImpt` |
| whoosh | `WHSH` (large object) · `SWSH` (small/fast: arm, sword) · `DSGNWhsh` (stylised) · `TOONSwsh` · `FIREWhsh` |
| riser | `DSGNRise` · `DSGNSynth` · `DSGNTonl` |
| stinger | `DSGNStngr` · `MUSCStngr` · `DSGNBram` (horn-like braam) |
| ui | `UIClick` (press) · `UIMvmt` (slide, swipe, open/close, appear) · `UIAlert` (notification) · `UIBeep` · `UIData` (scan, text-on) · `UIGlitch` · `MECHClik`/`MECHSwtch` (physical) |
| foley | `FOLYClth`/`CLOTHMvmt` · `FEETHmn` · `FOLYHand` · `FOLYProp` · `PAPRHndl` · `OBJ*` (bag, keys, coin, zipper) |
| ambience | `AMBRoom` (room tone) · `AMBUrbn` · `AMBForst` · `AMBOffc` · `AMBHome` · `AMBTraf` · `AMBSci` · `AMBFant` · `WIND` · `RAIN` |
| design | `DSGNDron` · `DSGNErie` · `DSGNMorph` · `DSGNGran` · `MAGShim` · `MAGSpel` · `SCIEnrg` · `ELECZap` |
| cartoon | `TOONBoing` · `TOONPop` · `TOONSqk` · `TOONStrch` · `TOONTwang` · `TOONZip` · `TOONSplt` |
| text on screen | `UIData` (typewriter-like data) · `COMType` (typewriter) · `CMPTKey` (keyboard) · `MAGShim` (sparkle reveal) |
| mechanism | `MECHLtch` · `MECHLock` · `MECHClik` · `MECHRtch` · `MECHSwtch` · `MECHLvr` · `METLHndl` · `PLASHndl` |
| gun handling | `GUNMech` (actions) · `GUNHndl` · `BLLTShel` (casings) · words: rack, charge, mag insert, mag drop, bolt, pump, cock |
| industrial | `MACHInd` · `MACHMech` · `MECHGear` · `MECHHydr` · `MOTRElec` · `TOOLPneu` · `AIRHiss` · `ELECBuzz` · `AMBInd` |
| tools | `TOOLHand` · `TOOLPowr` · `TOOLPneu` · `MECHRtch` · `METLFric` · `WOODFric` |
| wind | `WIND` · `WINDGust` · `WINDInt` (from inside) · `WINDTonl` (whistle/howl) · `WINDVege` (foliage) · `WINDTurb` |
| desktop / input | `UIClick` · `CMPTKey` · `CMPTMisc` (mouse) · `UIMvmt` (drag, window) · `MECHClik` |
| logo / reveal | `DSGNStngr` · `DSGNImpt` + `DSGNRise` · `MUSCChim`/`MUSCBell` |

## All CatIDs (UCS v8.2.1, ARCHIVED omitted)

CatID = category prefix + subcategory. `Misc` = everything else in that category.
`Tonl` = tonal/resonant ring · `Fric` = friction/scrape · `Hndl` = handling · `Mvmt` = movement · `Crsh` = crush/crash · `Brk` = break.

```
AIR: AIRBlow AIRBrst AIRHiss AIRMisc AIRSuck
AIRCRAFT: AERODoor AEROHeli AEROInt AEROJet AEROMech AEROMil AEROMisc AEROProp AERORadio AERORckt
ALARMS: ALRMBell ALRMBuzr ALRMClok ALRMElec ALRMMisc ALRMSirn
AMBIENCE: AMBAir AMBAlpn AMBAmus AMBBird AMBCele AMBCnst AMBDsrt AMBDsgn AMBEmrg AMBFant AMBFarm AMBForst AMBGras AMBHist AMBTech AMBHosp AMBInd AMBInsc AMBLake AMBMrkt AMBMisc AMBNaut AMBOffc AMBPark AMBPrisn AMBPrtst AMBPubl AMBRlgn AMBHome AMBRest AMBRoom AMBRurl AMBSchl AMBSci AMBSea AMBSprt AMBSubn AMBSwmp AMBTown AMBTraf AMBTran AMBTrop AMBTndra AMBUndr AMBUndwtr AMBUrbn AMBWar
ANIMALS: ANMLAmph ANMLAqua ANMLBat ANMLCat ANMLWcat ANMLDog ANMLWdog ANMLFarm ANMLHors ANMLInsc ANMLMisc ANMLPrim ANMLRept ANMLRdnt ANMLWild
BEEPS: BEEPAppl BEEP BEEPLofi BEEPMed BEEPTimer BEEPVeh
BELLS: BELLAnml BELLDoor BELLGong BELLHand BELLLrg BELLMisc
BIRDS: BIRDPrey BIRDCrow BIRDFowl BIRDMisc BIRDSea BIRDSong BIRDTrop BIRDWade
BOATS: BOATAir BOATWash BOATDoor BOATElec BOATFish BOATHorn BOATInt BOATMech BOATMil BOATMisc BOATMotr BOATRace BOATRow BOATSail BOATShip BOATStm BOATSub BOATUndwtr
BULLETS: BLLTBy BLLTImpt BLLTMisc BLLTRico BLLTShel
CARTOON: TOONAnml TOONBoing TOONClang TOONCreak TOONHorn TOONImpt TOONMach TOONMisc TOONMx TOONPluk TOONPop TOONShake TOONSplt TOONSqk TOONStrch TOONSwsh TOONTwang TOONVeh TOONVox TOONWarb TOONWhis TOONZip
CERAMICS: CERMBrk CERMCrsh CERMFric CERMHndl CERMImpt CERMMisc CERMMvmt CERMTonl
CHAINS: CHAINBrk CHAINHndl CHAINImpt CHAINMisc CHAINMvmt
CHEMICALS: CHEMAcid CHEMMisc CHEMReac
CLOCKS: CLOCKChim CLOCKMech CLOCKMisc CLOCKTick
CLOTH: CLOTHFlp CLOTHHndl CLOTHImpt CLOTHMisc CLOTHMvmt CLOTHRip
COMMUNICATIONS: COMAv COMCam COMCell COMMic COMMisc COMPhono COMRadio COMStatic COMTelm COMTelph COMTv COMTran COMType
COMPUTERS: CMPTDriv CMPTKey CMPTMisc
CREATURES: CREAAqua CREAAvian CREABeast CREABlob CREADino CREADrgn CREAElem CREAEthr CREAHmn CREAInsc CREAMisc CREAMnstr CREARept CREASmall CREASrce
CROWDS: CRWDAngr CRWDApls CRWDBatl CRWDCele CRWDCheer CRWDChld CRWDConv CRWDLaff CRWDLoop CRWDMisc CRWDPanic CRWDQuiet CRWDReac CRWDSing CRWDSprt CRWDWalla
DESIGNED: DSGNBass DSGNBoom DSGNBram DSGNDist DSGNDron DSGNErie DSGNEthr DSGNGran DSGNImpt DSGNMisc DSGNMorph DSGNRise DSGNRmbl DSGNRythm DSGNSrce DSGNStngr DSGNSynth DSGNTonl DSGNVocl DSGNWhsh
DESTRUCTION: DESTRClpse DESTRCrsh DESTRMisc
DIRT & SAND: DIRTCrsh DIRTDust DIRTHndl DIRTImpt DIRTMisc DIRTMvmt DIRTTonl
DOORS: DOORAntq DOORAppl DOORCab DOORComp DOORCreak DOORDungn DOORElec DOORGate DOORGlas DOORHdwr DOORTech DOORHydr DOORKnck DOORMetl DOORMisc DOORPlas DOORPrisn DOORRevl DOORSlid DOORSton DOORSwng DOORWood
DRAWERS: DRWRMetl DRWRMisc DRWRPlas DRWRWood
ELECTRICITY: ELECArc ELECBuzz ELECEmf ELECMisc ELECSprk ELECZap
EQUIPMENT: EQUIPBridle EQUIPTech EQUIPMisc EQUIPRec EQUIPSprt EQUIPTact
EXPLOSIONS: EXPLDsgn EXPLMisc EXPLReal
FARTS: FARTDsgn FARTMisc FARTReal
FIGHT: FGHTBf FGHTClth FGHTGrab FGHTImpt FGHTMisc
FIRE: FIREBurn FIREBrst FIRECrkl FIREGas FIREIgn FIREMisc FIRESizz FIRETrch FIRETurb FIREWhsh
FIREWORKS: FRWKComr FRWKMisc FRWKRec
FOLEY: FOLYClth FOLYFeet FOLYHand FOLYMisc FOLYProp
FOOD & DRINK: FOODCook FOODDrnk FOODEat FOODGware FOODIngr FOODKware FOODMisc FOODPour FOODTware
FOOTSTEPS: FEETAnml FEETCrea FEETHors FEETHmn FEETMisc
GAMES: GAMEArcd GAMEBoard GAMECas GAMEMisc GAMEVideo
GEOTHERMAL: GEOFuma GEOGeyser GEOLava GEOMisc GEOMudpot
GLASS: GLASBrk GLASCrsh GLASFric GLASHndl GLASImpt GLASMisc GLASMvmt GLASTonl
GORE: GOREBlood GOREBone GOREBurn GOREFlsh GOREMisc GOREOoze GORESrce GORESplt GORESqsh GOREStab
GUNS: GUNAntq GUNArtl GUNAuto GUNCano GUNHndl GUNTech GUNMech GUNMisc GUNPis GUNRif GUNShotg GUNSupr
HORNS: HORNAir HORNCele HORNMisc HORNTrad
HUMAN: HMNBlow HMNBrth HMNBurp HMNCough HMNHart HMNKiss HMNMisc HMNPee HMNSkin HMNSneez HMNSniff HMNSnor HMNSpit HMNVomit
ICE: ICEBrk ICECrsh ICEFric ICEHndl ICEImpt ICEMisc ICEMvmt ICETonl
LASERS: LASRBeam LASRGun LASRImpt LASRMisc
LEATHER: LETHRCreak LETHRHndl LETHRImpt LETHRMisc LETHRMvmt
LIQUID & MUD: LIQBubl LIQImpt LIQMisc LIQMvmt LIQSuct
MACHINES: MACHAmus MACHAntq MACHAppl MACHCnst MACHElev MACHEscl MACHFan MACHGrdn MACHGym MACHTech MACHHvac MACHInd MACHMech MACHMed MACHMisc MACHOffc MACHPump
MAGIC: MAGAngl MAGElem MAGEvil MAGMisc MAGPoof MAGShim MAGSpel
MECHANICAL: MECHClik MECHGear MECHHydr MECHLtch MECHLvr MECHLock MECHMisc MECHPuly MECHRtch MECHRelay MECHRolr MECHSwtch
METAL: METLBrk METLCrsh METLFric METLHndl METLImpt METLMisc METLMvmt METLTonl
MOTORS: MOTRAntq MOTRComb MOTRElec MOTRMisc MOTRSrvo MOTRTurb
MOVEMENT: MOVEActv MOVEAnml MOVECrea MOVECrwd MOVEHmn MOVEInsc MOVEMisc MOVEPres
MUSICAL: MUSCBell MUSCBrass MUSCChim MUSCChor MUSCExpr MUSCInst MUSCKeyd MUSCLoop MUSCMisc MUSCPerc MUSCTnprc MUSCPrfm MUSCPluck MUSCSmpl MUSCShake MUSCSong MUSCStngr MUSCStr MUSCSynth MUSCToy MUSCWind
NATURAL DISASTER: NATDAval NATDQuak NATDMisc NATDTorn NATDTsun NATDThyp NATDVolc
OBJECTS: OBJBag OBJBook OBJCoin OBJCont OBJFash OBJFurn OBJGrdn OBJGym OBJHsehld OBJJewl OBJKey OBJLug OBJMed OBJMisc OBJOffc OBJPack OBJTape OBJUmbr OBJWhled OBJWrite OBJZipr
PAPER: PAPRFltr PAPRFric PAPRHndl PAPRImpt PAPRMisc PAPRRip PAPRTonl
PLASTIC: PLASBrk PLASCrsh PLASFric PLASHndl PLASImpt PLASMisc PLASMvmt PLASTonl
RAIN: RAINClth RAINConc RAIN RAINGlas RAINInt RAINMetl RAINPlas RAINVege RAINWatr RAINWood
ROBOTS: ROBTMisc ROBTMvmt ROBTVox
ROCKS: ROCKBrk ROCKCrsh ROCKFric ROCKHndl ROCKImpt ROCKMisc ROCKMvmt ROCKTonl
ROPE: ROPECreak ROPEHndl ROPEImpt ROPEMisc ROPEMvmt
RUBBER: RUBRCrsh RUBRFric RUBRHndl RUBRImpt RUBRMisc RUBRMvmt RUBRTonl
SCIFI: SCIAlrm SCICmpt SCIDoor SCIEnrg SCIImpt SCIMach SCIMech SCIMisc SCIRetro SCIShip SCIVeh SCIWeap
SNOW: SNOWCrsh SNOWFric SNOWHndl SNOWImpt SNOWMisc SNOWMvmt
SPORTS: SPRTCourt SPRTField SPRTGym SPRTIndor SPRTMisc SPRTSkate SPRTTrck SPRTWatr SPRTWntr
SWOOSHES: SWSH WHSH
TOOLS: TOOLGrdn TOOLHand TOOLMisc TOOLPneu TOOLPowr
TOYS: TOYElec TOYMech TOYMisc
TRAINS: TRNBrake TRNClak TRNDoor TRNDiesl TRNElec TRNHspd TRNHorn TRNInt TRNMech TRNMisc TRNSteam TRNSbwy TRNTram
USER INTERFACE: UIAlert UIBeep UIClick UIData UIGlitch UIMisc UIMvmt
VEGETATION: VEGEGras VEGELeaf VEGEMisc VEGETree
VEHICLES: VEHAlrm VEHAntq VEHAtv VEHBike VEHBrake VEHBus VEHCar VEHCnst VEHDoor VEHElec VEHEmrg VEHFarm VEHFrght VEHBy VEHHorn VEHInt VEHJalop VEHMech VEHMil VEHMisc VEHMoto VEHRace VEHSirn VEHSkid VEHSusp VEHTire VEHTruck VEHUtil VEHWagn VEHWndw
VOICES: VOXAlien VOXBaby VOXCheer VOXChld VOXCry VOXEfrt VOXFem VOXFutz VOXHist VOXLaff VOXMale VOXMisc VOXReac VOXScrm VOXSing VOXWhsp
WATER: WATRBubl WATRDran WATRDrip WATRFizz WATRFlow WATRFoun WATRImpt WATRLap WATRMisc WATRMvmt WATRPlmb WATRPour WATRSplsh WATRSpray WATRStm WATRSurf WATRTurb WATRUndwtr WATRFall WATRWave
WEAPONS: WEAPArmr WEAPArro WEAPAxe WEAPBlnt WEAPBow WEAPKnif WEAPMisc WEAPPole WEAPSiege WEAPSwrd WEAPWhip
WEATHER: HAIL WTHR STORM THUN
WHISTLES: WHSTHmn WHSTMech WHSTMisc
WIND: WINDDsgn WIND WINDGust WINDInt WINDTonl WINDTurb WINDVege
WINDOWS: WNDWCover WNDWHdwr WNDWKnck WNDWMetl WNDWMisc WNDWPlas WNDWWood
WINGS: WINGBird WINGCrea WINGInsc WINGMisc
WOOD: WOODBrk WOODCrsh WOODFric WOODHndl WOODImpt WOODMisc WOODMvmt WOODTonl
```

## Filename convention (UCS)

```
CatID[-UserCategory]_FXName_CreatorID_SourceID[_UserData].wav
DOORWood_Heavy Oak Door Slam Close Up_SE_CueSheetC12.wav
WHSH-Fast_Air Pass By Short Bright_SE_Gen-ElevenSFX.wav
```

- `CatID`: exact case. Optional `-UserCategory` after a hyphen (`WHSH-Fast`).
- `FXName`: ≤ 25 characters ideally, Title Case, most important word first, spaces allowed.
- `CreatorID`: who made/recorded it (initials or studio).
- `SourceID`: library or project short name (`FS523456`, `GDC26`, `ProjX`).
- Separator is underscore only between fields; no underscores inside fields.

## Query grammar

`[object] [material] [action] [size/character] [perspective] [space]` → drop words until
results appear, add words until results are right. Order of importance: action ≈ object
> material > character > perspective.

### Actions (verbs libraries actually tag)

hit, impact, slam, smash, crash, break, shatter, crack, snap, pop, thud, thump, knock,
tap, click, clack, clatter, rattle, jingle, scrape, drag, slide, rub, squeak, creak,
groan, rip, tear, crumple, crinkle, rustle, flap, flutter, swish, whoosh, whip, swing,
pass-by, fly-by, drop, fall, bounce, roll, tumble, open, close, lock, latch, unzip,
pour, splash, drip, spray, fizz, sizzle, crackle, hiss, hum, buzz, whir, whine, beep,
ding, chime, ring, zap, charge, power-up, power-down, rise, sweep, swell, drone.

### Materials

metal (sheet, pipe, chain, tin can, steel plate) · wood (plank, branch, door, crate,
stick) · glass (bottle, window, wine glass) · plastic (bottle, case, tray) · ceramic
(plate, mug, tile) · paper/cardboard · cloth/fabric/leather · rubber · stone/rock/gravel
· dirt/sand/mud · water/liquid · ice/snow · flesh/body · electronic/synthetic.

### Character and size

small, light, tiny, delicate · medium · large, heavy, massive, huge · sharp, crisp,
bright, snappy, tight · soft, muffled, dull, damp, padded · deep, low, sub, boomy ·
high, thin, airy · metallic, tonal, resonant, ringing · gritty, dirty, crunchy,
distorted · clean, dry · wet, reverberant · fast, quick, short · slow, long, sustained
· cartoon, comedic · cinematic, trailer, epic · retro, 8-bit, chiptune, lo-fi · organic
vs synthetic · subtle.

### Perspective and space

close-up, close, CU, near · medium, MS · distant, far, BG (background) · interior/INT,
exterior/EXT · pass-by, approach, away, fly-by, Doppler · POV, onboard · dry, room,
hall, cave, tunnel, underwater, outdoor, slapback · mono, stereo, binaural, M/S, ambisonic.

### Onomatopoeia (useful on free sites, where uploaders type what they hear)

bang, boom, kaboom, crash, clang, clank, clink, ding, dong, bong, thud, thump, whomp,
wham, smack, slap, thwack, crunch, splat, splash, plop, blip, bloop, boop, beep, bleep,
ping, pew, zap, zing, zip, swoosh, swish, whoosh, woosh, fwoosh, vroom, whirr, buzz,
hiss, fizz, pop, poof, boing, sproing, twang, squeak, creak, tick, tock, click, clack.

### Synonym swaps when a search is dry

| Word | Also try |
|---|---|
| whoosh | swish, swoosh, woosh, pass-by, fly-by, swipe, air, wind gust short, transition |
| impact | hit, thud, slam, punch, boom, smash, collision, drop |
| riser | rise, build, swell, uplifter, tension, sweep up, reverse cymbal, crescendo |
| stinger | sting, hit, accent, braam, shock, stab |
| UI click | button, tap, tick, select, toggle, interface, menu |
| notification | alert, chime, ding, ping, message, pop-up |
| ambience | atmosphere, atmos, bg, background, room tone, environment, soundscape, bed |
| glitch | digital error, data, stutter, malfunction, bitcrush, static |
| sparkle | shimmer, twinkle, magic, glitter, chime, fairy dust |
| footsteps | steps, walk, run, feet, shoe, boots, heels, sneakers + surface |
| bodyfall | body drop, fall, thud body |
| crowd | walla, murmur, people, chatter, audience |

### Trailer and design jargon

braam, boom, hit, sub drop, downer, riser, uplifter, reverse, suck-back, whoosh-in,
stinger, swell, drone, pulse, ticker, tension bed, sound logo, ident, sweetener, LFE.

## Negative terms (put in `cue.query.avoid`)

`music`, `loop` (for one-shots), `voice`, `vocal` (unless wanted), `reverb`/`hall`
(for dry), `distant`, `crowd`, `compilation`, `pack`, `multiple`, `sequence`, `demo`.
On Freesound use `-term` in `query` (e.g. `whoosh -music -voice`).

