# Directors, camera, editing, colour

Craft base for `cmo-studio`. Read section 1 once, then jump to what the brief needs.
## Contents
1. How to use this file (evidence tags, code conventions)
2. Pick a director by job
3. Advertising directors
4. Film directors
5. Lens table and camera-move glossary
6. Editing: pace, cuts, beat
7. Colour grading
8. Device A: Converging timelines
9. Device B: Metacognition and mirrors
10. Pre-render checklist
## 1. How to use this file
### Evidence tags
- **[V]** the fact is supported by the linked source, checked December 2026. Many were checked from search extracts, not a full read. Re-open the link before quoting it publicly.
- **[K]** general film knowledge, not re-verified. Fine for craft decisions. Do not put it in client-facing copy as a sourced fact.
- **[I]** our interpretation or a recommended starting value. All code numbers are [I] unless linked.

**Rule for borrowing:** take the mechanism (why it works), never the surface (shots, costumes, sets, a living director's name in the client's copy). Use at most one lead director and one accent per video.
### Code conventions
- Every scene is a pure function of time: `render(t)`, `t` in seconds. No `Math.random()` without a seed and no wall clock, so frames export identically.
- Units: author at 1920x1080 or 1080x1920, render with a scale of 2 for 4K. Pixel values below are in authoring units.
- Virtual camera: `cam = {x, y, z, rx, ry, rz, fov, focusZ, aperture}`. 2.5D projection: `s = f / (obj.z - cam.z)`, `sx = (obj.x - cam.x) * s`, `sy = (obj.y - cam.y) * s`.
- Minimum depth for believable parallax: 4 planes (foreground occluder, subject, midground, background).
- Motion blur: average 8 to 16 sub-frames over a 180-degree shutter: `t + ((i + 0.5) / N - 0.5) * 0.5 / fps`. Fast moves without blur look like slides, not camera.
### Easing tokens
| Token | cubic-bezier | Use |
|---|---|---|
| `glide` | 0.65, 0, 0.35, 1 | camera moves over 1.2 s |
| `settle` | 0.16, 1, 0.3, 1 | arrivals, UI, type |
| `launch` | 0.7, 0, 0.84, 0 | exits, into a cut |
| `slam` | 0.83, 0, 0.17, 1 | whip pans, collapses |
| `linear` | 0, 0, 1, 1 | slow push-ins that cross a cut, orbits |

A move that starts or ends inside the shot needs an ease. A move already running at both cuts should be linear, otherwise every shot appears to brake.
## 2. Pick a director by job
| Brief | Lead | Accent | Avoid |
|---|---|---|---|
| Category-defining launch, one enemy | Ridley Scott | Kubrick | Wes Anderson |
| Developer tool, infrastructure | Fincher | Villeneuve | Hype Williams |
| Consumer app, joy | Jonze | Gondry | Tarkovsky |
| "Three teams, one product" | Nolan | Hudson split screen | long oner |
| Founder / personal brand story | Spielberg | Scorsese | Kubrick |
| Feature round-up, many small steps | Edgar Wright | Aronofsky | Villeneuve |
| AI product that changes how you think | Satoshi Kon | Glazer | Pytka |
| Luxury, design object | Villeneuve | Tarsem | crash zooms |
| Night, finance, security | Michael Mann | Fincher | pastel looks |
| Nostalgia, relationships, longing | Wong Kar-wai | Dougal Wilson | hard UI demo |
| Social cause, human proof | Kim Gehrig | Kurosawa | heavy VFX |
| Before/after, inequality, two worlds | Bong Joon-ho | Converging timelines | random montage |
## 3. Advertising directors
### Ridley Scott: Apple "1984"
- Fact: directed by Scott, shot in England, conceived at Chiat/Day by Steve Hayden, Brent Thomas and Lee Clow [V: https://en.wikipedia.org/wiki/1984_(advertisement)]. Reported budgets conflict, so never cite one.
- Signature: smoke, shafts of light, a grey crowd, one saturated body moving against the flow [K].
- Why it works: figure-ground contrast. The viewer finds the hero in one frame and the product is the hammer, not the hero [I]. Use: challenger brand with a named status quo. Fails when the enemy is vague.
- Code: 200+ instanced grey silhouettes walking left at constant speed; hero (only saturated element, sat 1.2 vs 0.15) moves right at 2.5x. Add 3 fog planes, alpha 0.12 to 0.25. Intercut hero and crowd 1.2 s, 1.0 s, 0.8 s, 0.6 s, impact, 4 frames of white, silence.
### Joe Pytka: Pepsi with Cindy Crawford (1992), Nike "Hare Jordan"
- Fact: he directed both, and later *Space Jam* [V: https://en.wikipedia.org/wiki/Joe_Pytka, https://uk.news.yahoo.com/cindy-crawford-pepsi-ad-commercial-1992-director-interview-230720259.html].
- Signature: one simple human situation, observers reacting, reveal of the product as the punchline [K].
- Why it works: the reaction tells the viewer how to feel, and the last-second turn rewards attention [I]. Use: one joke, one product, 15 to 30 s.
- Code: hold a locked wide 3 s, cut to reaction 1.2 s, slow push-in on object (scale 1.00 to 1.06 over 3 s, linear), punchline as type on a hard cut with no transition.
### Jonathan Glazer: Guinness "Surfer", Sony Bravia "Paint"
- Fact: "Surfer" (1999, AMV BBDO) was shot in Hawaii over nine days [V: https://en.wikipedia.org/wiki/Surfer_(advertisement)]. "Paint" used 70,000 litres at a condemned tower block in Glasgow [V: https://en.wikipedia.org/wiki/Paint_(advertisement)]. "Balls" was directed by Nicolai Fuglsig, not Glazer [V: https://shootonline.com/?p=16984].
- Signature: a long wait, then a mythic release. Physical scale. Sound carries dread [K].
- Why it works: anticipation stores energy; the metaphor is felt before it is decoded [I]. Use: one benefit expressed as a force of nature. Needs patience: 45 s or longer.
- Code: 60% build with near-static camera (push 1.00 to 1.04 over 6 s), heartbeat at 60 bpm, luminance held under 35%. Release: 1,500+ particles from one origin, speed ramp 0.25x to 1x, luminance to 85%, cut score to a single sustained note.
### Spike Jonze: Apple HomePod "Welcome Home", Kenzo "My Mutant Brain"
- Fact: "Welcome Home" used a mostly practical moving set with little CGI [V: https://www.macrumors.com/2018/03/22/behind-scenes-spike-jonze-homepod/]. The Kenzo film has Margaret Qualley, choreography by Ryan Heffington, shot at the Dorothy Chandler Pavilion in Los Angeles [V: https://thefilmstage.com/news/watch-spike-jonzes-new-short-film-my-mutant-brain/, https://www.stashmedia.tv/spike-jonze-my-mutant-brain-directors-cut/].
- Signature: a tired person, a private trigger, then the world bends to the body [I].
- Why it works: the environment becomes the feeling, so the product effect is visible without a claim [I]. Use: any product that changes mood or gives control.
- Code: build the room from vertical strips. On each beat offset strip widths with `w[i] = w0 * (1 + 0.35 * exp(-((i - hit)^2) / 6) * env(t))`. Start desaturated 0.4, reach 1.25 across 6 s. Character movement always leads the set by 2 to 3 frames.
### Michel Gondry: Levi's "Drugstore", Smirnoff "Smarienberg"
- Fact: he directed both. "Drugstore" was listed by Guinness World Records for most awards won by a TV commercial. "Smarienberg" moves between scenes through the bottle [V: https://en.wikipedia.org/wiki/Michel_Gondry, https://boldcontentvideo.com/2015/06/11/8-great-tv-ads-directed-by-michel-gondry/].
- Signature: visible handmade trick, loops, object as portal [K].
- Why it works: the viewer enjoys solving how it was made, which holds attention through the brand [I]. Use: product as a lens. "Look through it and the problem looks different."
- Code: mask scene B inside the product silhouette, with a refraction shader (`uv += normal.xy * 0.04`). Push the camera through the mask: scale 1 to 14 in 700 ms `slam`, swap scenes at scale 8.
### David Fincher (ads): Nike "Fate", Apple iPhone "Break In"
- Fact: he directed "Fate" [V: https://www.westword.com/news/denver-born-director-david-finchers-new-ad-is-among-nikes-best-5881257] and "Break In" (2009) [V: https://theweek.com/articles/466297/14-tv-commercials-made-by-famous-movie-directors].
- Signature and code: see Fincher in section 4. For ads, keep the parallel-lives cut: two subjects, matched size and screen position, colliding at the end.
### Kim Gehrig: "This Girl Can", Apple "The Greatest", Nike "So Win"
- Fact: credits and awards on her own site [V: https://www.kimgehrig.com/about]. Also Nike "Dream Crazier" [V: https://en.wikipedia.org/wiki/Kim_Gehrig].
- Signature: real bodies, music-led cutting, short declarative supers, no pity [I].
- Why it works: specific people beat generic diversity montage; rhythm turns testimony into momentum [I]. Use: customer proof, community, accessibility. Requires real customers and signed consent.
- Code: real photos cut to 1.0 to 1.6 s with 2.5D parallax (subject cut-out offset 1.5% against background). One super per person, 2 to 4 words, hard cut on the downbeat.
### Dougal Wilson: John Lewis "The Long Wait", "Monty the Penguin"
- Fact: director of both [V: https://en.wikipedia.org/wiki/Dougal_Wilson, https://lbbonline.com/news/how-mpc-brought-john-lewis-adorable-monty-the-penguin-to-life].
- Signature: small wordless story with a withheld motive, revealed in the last seconds [I]. Use: holiday, loyalty, gift. Never for a feature list.
- Code: 5 to 7 static tableaux, 3 s each, one element changing per tableau. Reveal on a reverse angle. Logo only after 1 s of silence.
### Tony Kaye: Dunlop "Tested for the Unexpected", Volvo "Twister"
- Fact: he directed the Dunlop film (1993), set to "Venus in Furs" [V: https://en.wikipedia.org/wiki/Tony_Kaye_(director)]; "Twister" (1996) is credited to him by D&AD per https://www.dandad.org/annual/2020/entry/professional/21342 [V].
- Signature: surreal, aggressive imagery on a plain product claim [K]. Use: boring category with a real torture-test proof.
- Code: high-contrast mono plus one hot colour, cuts of 6 to 14 frames, scale jumps of at least 3x between shots, one absurd object per shot.
### Frank Budgen: Nike "Tag", PlayStation "Mountain"
- Fact: he directed both; "Tag" won the 2002 Cannes Grand Prix. He also directed Sony Bravia "Play-Doh" [V: https://en.wikipedia.org/wiki/Frank_Budgen_(director), https://lbbonline.com/news/sad-day-in-soho-as-frank-budgen-dies].
- Signature: a whole city obeys one rule of play [I]. Use: network effects, multiplayer, viral products. The rule must be stated in one shot.
- Code: one agent touches another and transfers state (colour). Simulate 500+ agents with a contagion radius of 40 px, then pull back from close-up to top shot in 5 s, `glide`.
### Mark Romanek
- Fact: his AdForum profile lists campaigns for Apple, Nike, ESPN, Samsung and Honda [V, search extract only: https://br.adforum.com/talent/55105-mark-romanek]. We could **not** confirm that he directed the iPod silhouette spots. Do not say so.
- Signature: graphic studio frames, single idea per setup, immaculate light [K]. Use for product-as-icon.
- Code: seamless background, one key light gradient, object centred at 45% of frame height, 12-degree orbit in 4 s, linear.
### Hype Williams (mostly music videos)
- Fact: known for fisheye and extreme wide lenses [V: https://en.wikipedia.org/wiki/Hype_Williams].
- Signature: fisheye, glossy saturated sets, performer addressing the lens [K]. Use: personal brands, streetwear, music, creator tools.
- Code: barrel distortion `r' = r * (1 + 0.35 r^2 + 0.12 r^4)`, subject 70% of frame, floor and ceiling visible, two complementary gels, saturation 1.35.
### Tarsem Singh: Levi's "Swimmer", Nike "Good vs Evil"
- Fact: both credited to him [V: https://en.wikipedia.org/wiki/Tarsem_Singh].
- Signature: painterly symmetry, monumental costume and location [K]. Use: fashion, travel, heroic brand worlds.
- Code: centred composition, 3-colour palette, tiny figure (6 to 10% of frame height), cloth or dust simulation, 5 s holds.

**Also useful:** Oscar Hudson, Nike "You Can't Stop Us" (split screen, section 8). Daniel Wolfe, Honda "The Other Side" (section 8). Traktor, Tide, and Terri Timely, GEICO (section 9). Tom Kuntz, Old Spice "The Man Your Man Could Smell Like", a single uninterrupted take [V: https://en.wikipedia.org/wiki/The_Man_Your_Man_Could_Smell_Like].
## 4. Film directors
### Stanley Kubrick: one-point perspective, slow zoom
- Fact: one-point framing recurs across his films [V: https://filmmakermagazine.com/?p=85083]. *Barry Lyndon* candle scenes used Zeiss f/0.7 lenses [V: https://www.zeiss.com/consumer-products/int/home/content/newsroom/news-overview/2022/zeiss-planar-07-50.html]; Zeiss says there is no evidence for the "dark side of the moon" story, so do not repeat it.
- Why: all lines point to one place, so gaze has no choice. Symmetry held too long becomes tension [I]. Use: monolithic product, data centres, "inevitable" statements.
- Code: vanishing point at exact centre; corridor planes every 200 units; push at constant speed, 1.5 to 3% scale per second, linear, 4 to 8 s. No rotation, not even 0.1 degree. Cut on silence.
### Christopher Nolan: strands with different clocks
- Fact: *Dunkirk* braids one week on land, one day at sea and one hour in the air, structured after the Shepard tone [V: https://www.mentalfloss.com/entertainment/movies/10-fascinating-facts-about-dunkirk, https://www.voanews.com/a/tick-tock-christopher-nolan-rhythm-dunkirk/3944598.html].
- Why: each cut leaves a question open in one strand and advances another, so there is never a safe moment to leave [I]. Use and code: section 8.
### Denis Villeneuve with Roger Deakins: scale and restraint
- Fact: *Blade Runner 2049* was storyboarded together, shot on ALEXA with Master Primes; one rig used 256 Fresnels on two rings to simulate moving sun [V: https://www.arri.com/news-en/lighting-blade-runner-2049-, https://britishcinematographer.co.uk/roger-deakins-cbe-bsc-asc-blade-runner-2049/].
- Why: a small figure in a simple shape gives scale instantly. Slow light movement reads as expensive [I]. Use: deep tech, climate, AI infrastructure, premium hardware.
- Code: 3 tonal values only, 60 to 75% negative space, atmosphere fog `mix(col, fog, 1 - exp(-z * 0.0009))`, light source sweeps 30 degrees in 6 s while the camera moves under 1% per second. Sub-bass drone, no beat.
### Wes Anderson: planimetric frames, compass-point cuts
- Fact: Bordwell describes the planimetric image and compass-point editing; *The Grand Budapest Hotel* gives each period its own aspect ratio [V: https://www.davidbordwell.net/blog/2014/03/26/the-grand-budapest-hotel-wes-anderson-takes-the-43-challenge/].
- Why: order plus deadpan makes any catalogue charming [I]. Use: product line-ups, "meet the team", craft brands. Overused as a meme, so take the grid and leave the pastel.
- Code: all planes parallel to the lens, `ry` only 0, 90, 180, 270. Lateral track at constant speed with a stop every 1.5 s. Whip pan 90 degrees in 8 frames with 14-sample blur. Change aspect ratio per chapter with a 500 ms matte move.
### Edgar Wright: mundane action as action cinema
- Fact: known for whip pans and fast transitions [V: https://en.wikipedia.org/wiki/Edgar_Wright]. *Baby Driver* was cut exactly to its score [V: https://guru.bafta.org/paul-machliss-on-editing].
- Why: sound accent plus scale jump gives a routine step the weight of an event [I]. Use: onboarding flow, "set it up in 4 steps", integrations.
- Code: 4 to 7 inserts of 8 to 12 frames. Each: crash zoom scale 1.0 to 1.9 in 5 frames `launch`, 3-frame hold, foley hit on frame 5. Alternate direction. End on a deadpan static wide of 1.5 s; without that release the gag does not land.
### David Fincher: motivated, near-invisible camera
- Fact: moves mirror the actor's behaviour, down to tiny tilts [V: https://nofilmschool.com/2017/10/watch-david-fincher-camera-movement-characters].
- Why: when camera and subject share velocity, the viewer locks on and stops noticing the frame [I]. Use: UI demo. The cursor or the changed element is the actor. This is the best default for software.
- Code: `cam.target = actor.pos` through a critically damped spring (stiffness 90, damping 19). Start with the actor, stop with the actor, never earlier. No idle drift. Palette: desaturated 0.78, cool shadows, warm practicals.
### Wong Kar-wai: step printing
- Fact: in *Chungking Express*, reported capture rates include 8 fps with each frame printed 3 times, 6 fps printed 4 times and 12 fps doubled [V: https://indepthcine.com/videos/chungking-express, https://tynesidecinema.co.uk/?p=32604].
- Why: time smears around a still person, which reads as memory or loneliness [I]. Use: city life, fatigue before the product, nostalgia.
- Code: quantise background time only: `tb = floor(t * 8) / 8`, with 360-degree shutter blur; subject stays at full rate. Teal-green shadows, tungsten highlights, halation 0.35. Limit to 2 to 4 s.
### Steven Spielberg: the invisible oner
- Fact: a *Raiders* example joins a push-in, two matching singles and an insert in one take of 1 min 26 s [V: https://nofilmschool.com/spielberg-oner-raiders].
- Why: blocking changes shot size without a cut, so story time feels real [I]. Use: founder story, product tour in one continuous space.
- Code: one camera path with 4 rest poses (wide, medium, close, insert). Moves 0.9 to 1.4 s `glide`, rests 1.5 to 2.5 s. Move only when an element in frame moves first. For wonder: push to a face before showing what it sees.
### Andrei Tarkovsky: time pressure
- Fact: he set out his preference for time held inside the shot in *Sculpting in Time* [V: https://dlib.si/stream/URN:NBN:SI:DOC-K8SY5SLJ/bcdb412b-0a2f-4232-9272-291b10d3d707/PDF].
- Use: wellness, craft, a brand that dares silence. Poor choice for cold social feeds.
- Code: one 10 to 15 s shot, lateral track of 40 px per second, water or wind as the only event, natural sound at -18 LUFS, one line of type in the last 3 s.
### Alfred Hitchcock: dolly zoom, information gap
- Fact: worked out for *Vertigo* by second-unit cameraman Irmin Roberts [V: https://en.wikipedia.org/wiki/Dolly_zoom].
- Why: size stays fixed while space warps, so the viewer senses a mental event, not a move [I]. Use: the instant of realisation. Once per video.
- Code: in section 5. For suspense, show the viewer the problem 3 s before the character notices.
### Martin Scorsese: momentum plus voice
- Fact: the *Goodfellas* Copacabana Steadicam shot runs about three minutes and opens on "Then He Kissed Me" [V: https://filmglossary.ccnmtl.columbia.edu/term/steadicam-shot, https://nofilmschool.com/goodfellas-copacabana-shot].
- Why: first-person narration plus forward travel feels like privileged access [I]. Use: founder narration, "come with me" tours.
- Code: continuous dolly through doorways (occluder wipe every 2.5 s). Freeze frame: stop time for 1.2 s, desaturate background to 0.3, keep the voice running, add a label.
### Satoshi Kon: match cuts between realities
- Fact: the opening four minutes of *Paprika* link five dreams, each by a match cut [V: https://filmmakermagazine.com/?p=86886]. In *Perfect Blue* the double appears in mirrors and windows [V: https://deepfocusreview.com/reviews/perfect-blue/].
- Why: the eye accepts continuity of shape and movement while the mind notices the world changed [I]. Use: AI, identity, before/after, anything about perception. Highest fit with code-made video.
- Code: carry one invariant across the cut (centroid, angle, velocity). `B.pos(0) = A.pos(end)`, `B.vel(0) = A.vel(end)`, position error under 2% of frame width. Cut in the middle of the movement, not at rest.
### Darren Aronofsky: hip-hop montage, SnorriCam
- Fact: *Requiem for a Dream* has about 2,000 edits against 600 to 700 for a typical feature (approximate, secondary) [V: https://nofilmschool.com/2017/07/watch-requiem-for-a-dream-editing].
- Why: identical inserts repeated become ritual, then compulsion [I]. Use: habit pain ("check inbox, again"). Break the loop when the product arrives.
- Code: 5 inserts of 4 to 6 frames each, identical order and sounds, repeated 3 times, each pass 15% faster. Fourth pass: remove one insert. The gap is the message.
### Michael Mann: digital night
- Fact: *Collateral* used the Viper HD camera for night exteriors to see into the dark, with interiors on 35mm [V: https://theasc.com/articles/hell-on-wheels-collateral, https://en.wikipedia.org/wiki/Collateral_(film)].
- Use: fintech, security, always-on infrastructure.
- Code: raised blacks (offset +0.02), cyan-black sky, sodium point lights with bokeh, long-lens FOV 14 degrees, subject at frame edge, digital noise rather than film grain.
### Bong Joon-ho: vertical space as class
- Fact: he called *Parasite* a "staircase movie" [V: https://www.scmp.com/magazines/style/tech-design/article/3051568/parasite-how-director-bong-joon-ho-used-staircases]. Its peach montage is about sixty shots in five minutes [V: https://nofilmschool.com/parasite-montage].
- Why: up and down is a comparison nobody has to explain [I]. Use: old way versus new way.
- Code: one tall world (1080 x 6000). Problem lives at the bottom, outcome on top. A single vertical crane carries the argument: 3 stops, 1.2 s moves. Slow motion with constant-velocity camera moves ties many shots into one phrase.
### Akira Kurosawa: movement in every layer
- Fact: Tony Zhou groups his movement into nature, groups, individuals, camera and cut [V: https://filmmakermagazine.com/?p=93558]. From *Seven Samurai* on he used long lenses and multiple cameras [V: https://www.wikipedia.org/wiki/Filmmaking_technique_of_Kurosawa].
- Why: a static frame with moving weather still feels alive [I]. Use: rescue a dull shot. Add nature before adding camera.
- Code: always run one ambient layer (rain, dust, light flicker) at 5 to 12% opacity. Axial cut: same axis, scale 1.0, 1.6, 2.6 on three beats.
## 5. Lens table and camera moves
**Focal length to field of view** (full-frame width 36 mm, 16:9 crop; arithmetic)

| Lens | Horizontal FOV | Vertical FOV (three.js `fov`) | Feel |
|---|---|---|---|
| 18 mm | 90.0 | 58.7 | immersive, distorted, comic or tense |
| 24 mm | 73.7 | 45.7 | energetic, spatial |
| 35 mm | 54.4 | 32.3 | natural, reportage |
| 50 mm | 39.6 | 22.9 | neutral |
| 85 mm | 23.9 | 13.6 | intimate, flattering |
| 135 mm | 15.2 | 8.6 | compressed, observed |

For 9:16 output, swap the two FOV columns.
### "Hawk-eye" has two meanings. Ask or infer from context.
1. As users usually mean it: an aerial or bird's-eye viewpoint, straight down or steeply high. It is informal, not a standard term. Use "top shot".
2. Hawk is a line of anamorphic lenses made by Vantage Film in Germany [V: https://www.vantagefilm.com/en/products/hawk-anamorphic-lenses/v-lite]. If the user wants that look, use the anamorphic row.
### Moves
The whole vocabulary, with the effect on the viewer and the seconds each move needs, is `library/camera.js`; the choice clip by clip is made in `agents/camera-room.md`. Below: how to build the ones the engine makes.
| Move | Feeling | Use | Avoid | Code recipe |
|---|---|---|---|---|
| Top shot / hawk-eye | order, fate, overview | maps, systems, desk rituals | emotional close moments | `rx = -90`, FOV 24 to 32, rise `z` 1x to 3x in 3 s `glide`, slow `rz` 4 degrees |
| FPV | speed, freedom | tours, data pipelines | dense text | Catmull-Rom path, bank `rz = -k * lateralAccel` (max 25 degrees), FOV 85 to 100, look-ahead 0.4 s |
| Fisheye | swagger, absurdity | creators, music, humour | trust claims, faces of executives | barrel shader k1 0.35, k2 0.12; crop black corners or keep them on purpose |
| Probe / macro | wonder, tactility | product materials, UI pixels | long explanation | FOV 20, aperture high, focus plane 3 to 5% deep, forward 15 px/s, occluders brushing the lens |
| Anamorphic | cinema, romance | hero film, night | square or vertical-first cuts | 2.39:1 matte, oval bokeh (scaleX 0.55), horizontal flare on highlights above 0.92, slight edge stretch 1.03 |
| SnorriCam | panic, intoxication | overload before the product | calm benefit | lock subject transform to camera, move world by inverse motion plus 1.5% noise at 2 Hz |
| Dolly zoom | realisation | one turning point | twice in one film | `W = 2 * d0 * tan(fov0/2)`; animate `d`; `fov = 2 * atan(W / (2 * d))`; 1.2 to 2.5 s |
| Whip pan | energy, connection | joining two places | every cut | 60 to 120 degrees in 6 to 9 frames `slam`, 14 blur samples, cut at peak velocity, same direction out |
| Crash zoom | surprise, comedy | single accent | elegance | scale 1.0 to 1.9 in 4 to 6 frames, 1 overshoot of 3%, sound hit on last frame |
| Push-in | attention, decision | claim, face, key number | when nothing changes | 1.5 to 3% per second, linear or late `glide`; stop on the word that matters |
| Pull-back | scale, consequence | reveal of system | opening frames on mobile | start at 3x crop, 1.2 s to 1x `glide`, details appear in rings from centre |
| Orbit | object desire | hardware, 3D logo | flat UI | 12 to 20 degrees in 4 s linear; key light fixed in world, not camera |
| Rack focus | shift of importance | two ideas in one frame | small text | animate `focusZ` in 350 to 500 ms; blur `r = aperture * abs(z - focusZ) / z`; breathe scale 1.5% |
| Speed ramp | power, emphasis | impact, transformation | continuous use | time remap: 2x, then 0.2x for 0.6 s, then 1x; ramp in 5 frames; pitch sound with it |
| Match cut | insight | link problem and answer | weak shape similarity | see Kon; overlap both outlines at 50% to test |
| J-cut / L-cut | flow, anticipation | dialogue, chapter change | beat-driven montage | J: next audio leads 200 to 500 ms. L: previous audio trails 300 to 800 ms |
| Split screen | comparison, simultaneity | before/after, teams | more than 3 panels on a phone | shared horizon and scale; one panel active, others at 60% luminance |
| Step print | memory, haze | mood, fatigue | product detail | `tb = floor(t * 8) / 8` on background only |
### What research says about movement
- A moving camera, Steadicam in particular, was tested against still and zoom with EEG and found to change viewers' sensorimotor response [V: https://doaj.org/article/c4108e93b7d647fa94a08e5c1701ceec]. That is engagement of motor areas, not proof of persuasion.
- A 2023 study with 44 viewers found movement affected involvement but not necessarily emotion [V: https://www.frontiersin.org/articles/10.3389/fnins.2023.1160843/full].
- "Low angle makes the product look better" rests on older work with mixed replication and depends on the product [V: https://blogs.cornell.edu/socomm/files/2013/08/Schuldt-Konrath-Schwarz-2012-s6grr4.pdf, https://essay.utwente.nl/58759]. Use it as style, never as a promise.

**Decision rule:** every camera move must answer one of three questions: what should I look at, what just changed, how big is it. If it answers none, lock the camera.
## 6. Editing
### Average shot length (ASL) reference
| Source | Figure |
|---|---|
| Hollywood 1930 to 1960 | about 8 to 11 s [V: Bordwell, https://www.scribd.com/document/414274235/Bordwell02-pdf] |
| Later mainstream films | about 3 to 5 s [V: Bordwell, https://www.artforum.com/features/david-bordwell-2-195241/] |
| Very fast 1990s films (*The Crow*, *Sleepy Hollow*) | 2.7 s [V: same Bordwell essay as row 1] |
| 160 films, 1935 to 2010 | shots got shorter, shorter shots carry more motion, films got darker [V: Cutting et al., https://pmc.ncbi.nlm.nih.gov/articles/PMC3485803] |
| About 2,000 startup launch videos | median 53 s, new shot every 3.5 s [V as reported by a vendor, https://www.flowjam.com/blog/state-of-launch-videos-2026; original study not found] |

The authors of the 160-film study interpret these trends as tighter control of attention. That is not evidence that faster is better for ads.

**Pace by format** [I]

| Format | Length | ASL | First cut or change by | Longest hold |
|---|---|---|---|---|
| TikTok / Reels / Shorts | 30 to 60 s | 1.2 to 3 s, by the lead director | 1.0 s | the payoff: 3 to 6 s |
| X launch video | 25 to 60 s | 1.8 to 3.5 s | 1.5 s | 4 s on the demo |
| LinkedIn B2B | 30 to 75 s | 2.5 to 4 s | 2 s | 6 s talking head |
| Brand film | 60 to 120 s | 3 to 6 s | 3 s | 12 s, once |
| UI walkthrough | 20 to 45 s | 3 to 6 s, continuous camera | 2 s | until the action completes |

Vary shot length. Same-length shots feel mechanical even when short. Write a sequence such as `2.4, 1.2, 1.2, 0.6, 3.0`, then check that the longest shot holds the most important information.

**Murch's Rule of Six** as usually reported: emotion 51%, story 23%, rhythm 10%, eye-trace 7%, 2D plane 5%, 3D space 4% [V: https://www.studiobinder.com/blog/walter-murch-rule-of-six/]. If something must go, give up from the bottom. For fast short-form, raise eye-trace: place the next focal point within 15% of frame width of the last one, or signal the jump with movement [I; a similar argument in https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect].
### Kuleshov effect
- A neutral face takes emotion from the next image. A 2016 study with 36 participants found support for the effect; earlier replication attempts were few and mixed [V: https://pubmed.ncbi.nlm.nih.gov/27056181/, https://pmc.ncbi.nlm.nih.gov/articles/PMC5632723].
- Practical use: the shot after a face defines the product. Put outcome after the face, not the logo [I].
### Event segmentation
- Viewers split a film into events; continuity editing keeps understanding intact across breaks in space and time [V: Magliano and Zacks, https://pmc.ncbi.nlm.nih.gov/articles/PMC3208769]. Cuts that follow continuity rules are missed more often [V: Smith and Henderson, https://www.mdpi.com/1995-8692/2/2/11].
- Practical use: change place, time and goal together to mark a chapter; change only one to stay in the same idea. A 30 s ad holds about 3 to 4 events [I].
### On beat or off beat
- Experiments find attention and perception differences between on-beat and off-beat music videos [V: https://katalog.lib.cas.cz/KNAV/EdsRecord/edb,149872035], while another test of synchronisation was inconclusive [V: https://arxiv.org/pdf/1910.08773]. Treat it as craft.
- Rules [I]: land visual impacts on the beat, but cut 1 to 2 frames early so the new image is present when the beat sounds. Hit the downbeat for claims and logo only. Let 60 to 70% of cuts follow the beat, break the pattern before the reveal, and let voice override music.
- Beat to frames at 30 fps: `frames = 1800 / bpm`. 120 bpm is 15 frames, 100 bpm is 18, 90 bpm is 20.
## 7. Colour grading
**Order of operations:** decode to linear, exposure, white balance, slope/offset/power, saturation, contrast curve, split tone, halation, bloom, vignette, grain, encode Rec.709.

```glsl
// c: display-referred 0..1 is acceptable for motion graphics
vec3 grade(vec3 c, vec3 slope, vec3 offset, vec3 power, float sat, float con) {
  c = pow(max(c * slope + offset, 0.0), power);        // gain, lift, gamma in effect
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));      // Rec.709 luma
  c = mix(vec3(y), c, sat);
  c = (c - 0.435) * con + 0.435;                       // pivot near middle grey
  return clamp(c, 0.0, 1.0);
}
```

This follows the ASC CDL structure: slope, offset, power, then a saturation stage with Rec.709 weights [V: https://en.wikipedia.org/wiki/ASC_CDL]. Slope behaves like gain, offset like lift, power like gamma. They are related, not identical, to lift/gamma/gain wheels.

**Looks** (starting values [I]; adjust to footage, protect skin and brand colour)

| Look | Slope RGB | Offset RGB | Power | Sat | Con | Grain | Halation | Bloom | Vignette | Palette |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 Clean product white | 1.03 1.03 1.02 | .01 .01 .012 | 0.95 | 1.02 | 1.02 | 0 | 0 | .05 | 0 | #FFFFFF #F2F3F5 #C9CED6 #111318 |
| 2 Precision dark | .98 1.0 1.04 | .008 .01 .016 | 1.05 | .85 | 1.12 | .02 | 0 | .12 | .15 | #08090C #15181F #5B6472 #E8ECF2 |
| 3 Night city | .95 1.0 1.08 | .015 .022 .03 | 1.02 | .95 | 1.08 | .05 | .15 | .20 | .20 | #071018 #12303A #E58A2B #F4D9A8 |
| 4 Teal and amber blockbuster | 1.06 1.0 .94 | -.01 .004 .02 | 1.0 | 1.08 | 1.15 | .03 | .10 | .10 | .18 | #0F2A30 #2C6E73 #E39A5B #FBE3C5 |
| 5 Neon longing | 1.04 .98 .95 | .01 .025 .02 | 1.04 | 1.15 | 1.10 | .08 | .35 | .22 | .22 | #0B1F1C #1E5A4C #D9412B #F2B45A |
| 6 Warm film memory | 1.05 1.0 .92 | .03 .024 .018 | .98 | .90 | .94 | .09 | .25 | .12 | .15 | #2B1D14 #8A5A3A #D9A873 #F6E7D0 |
| 7 Monumental haze | 1.02 .98 .90 | .04 .035 .025 | 1.0 | .70 | .92 | .03 | .05 | .18 | .08 | #3A2A1C #A8693A #E0A768 #F3DFC0 |
| 8 Silver bleach | 1.04 1.04 1.05 | -.01 -.01 -.008 | 1.08 | .45 | 1.30 | .10 | 0 | .05 | .25 | #0C0D0E #4A4F55 #A7ADB3 #F4F5F6 |
| 9 Pastel order | 1.03 1.01 1.0 | .05 .045 .05 | .92 | .88 | .88 | .02 | 0 | .04 | 0 | #F4C9C4 #F6E3B4 #A9C7C5 #7A3B3B |
| 10 Pop saturated | 1.05 1.05 1.05 | 0 0 0 | .97 | 1.35 | 1.12 | 0 | 0 | .08 | 0 | #FF3B1F #FFD400 #1746FF #FFFFFF |
| 11 One-colour rebellion | 1.0 1.0 1.02 | .005 .006 .01 | 1.06 | .15, hero 1.2 | 1.20 | .07 | .05 | .10 | .25 | #1A1C1F #6E7378 #D8DADC #E8331C |
| 12 Honest daylight | 1.01 1.0 .99 | .012 .012 .012 | 1.0 | .98 | 1.0 | .02 | 0 | .03 | 0 | #FAF8F3 #C8B79E #5F7F63 #22262A |
### Mapping to feeling and video type
| Intent | Look | Good for | Poor for |
|---|---|---|---|
| Clarity, trust | 1, 12 | UI demo, health, B2B | hype teaser |
| Competence, focus | 2 | dev tools, security | family brands |
| Tension, ambition | 3, 4 | fintech, launch trailer | onboarding |
| Longing, intimacy | 5, 6 | founder story, travel | dashboards |
| Awe | 7 | deep tech, climate | 9 s social |
| Severity, truth | 8, 11 | manifesto, enemy framing | playful brand |
| Delight | 9, 10 | consumer, food, creator | grief, finance crisis |
### CSS approximation when no shader is available
- Look 2: `filter: contrast(1.12) saturate(.85) brightness(.97)` plus a `#0A1830` overlay, `mix-blend-mode: soft-light`, opacity .25.
- Look 6: `filter: contrast(.94) saturate(.9) sepia(.12) brightness(1.03)`.
- Look 8: `filter: contrast(1.3) saturate(.45)`.
### Finishing effects
- Halation: take pixels above luma 0.75, blur 1.2% of frame width, tint `#FF5A2A`, screen at the table value. It must sit on edges of light, not over the whole frame.
- Bloom: threshold 0.85, three blur radii (0.4%, 1.2%, 3.5%), add. Above .25 it looks like a template.
- Grain: animate at 24 per second, size at least 1.5 px at 1080 and 3 px at 4K, strongest in midtones. Social compression destroys fine grain and turns it into blocks, so upload-test at .05 first.
- Vignette: elliptical, start at 65% radius. Above .3 is visible as an effect.
### Evidence caveats
- A review of 132 reports with 42,266 participants in 64 countries found systematic links between colour and emotion, but mostly many-to-many, driven by lightness, saturation and hue [V: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12325498/]. "Blue equals trust" is too simple.
- Control lightness and saturation first, hue second. Raise saturation for arousal, raise lightness for positive tone [I, broadly consistent with the review].
- Grade never overrides brand colour. Keep the brand hex exempt with a mask, or apply the look before compositing UI and logo.
## 8. Device A: Converging timelines
**Definition.** Two to four storylines, shown at once or intercut, that look separate and collapse into one moment. The collapse is the product.
### Precedents
- *Dunkirk*: week, day and hour braided to one place (section 4).
- *Inception*: four embedded dream levels cross-cut to a shared release [V: https://www.rogerebert.com/?p=3618, https://www.davidbordwell.net/blog/2010/08/12/revisiting-inception/].
- Nike "You Can't Stop Us" (Oscar Hudson, Wieden+Kennedy): 72 clips from about 4,000 joined in 36 split-screen pairs, 90 s [V: https://www.netimperative.com/?p=43750, https://digitalsynopsis.com/advertising/nike-you-cant-stop-us/].
- Honda "The Other Side" (Daniel Wolfe, 2014): two synchronised films, the viewer holds R to switch [V: https://lbbonline.com/news/wk-london-daniel-wolfes-dual-narrative-honda-film-makes-you-the-director, https://www.adweek.com/creativity/hondas-double-sided-story-youtube-mind-bendingly-brilliant-161091/].
- Apple "Fuzzy Feelings" (Lucia Aniello, stop motion by Anna Mantzaris): an office world and an animated world that comment on each other [V: https://www.thedrum.com/news/2023/11/22/ad-the-day-apple-s-holiday-spot-brings-all-the-fuzzy-feelings].

**Why it works** [I]. Open questions in several strands keep attention, and the viewer makes the final link, so the message feels discovered rather than told.
### Beat structure
| Beat | 15 s | 30 s | 60 s |
|---|---|---|---|
| Plant strands with one shared motif | 0 to 3 (2 strands) | 0 to 6 (3 strands) | 0 to 12 (3 strands) |
| Each strand meets its obstacle | 3 to 7 | 6 to 14 | 12 to 28 |
| Acceleration, shots shrink | 7 to 10.5 | 14 to 21 | 28 to 44 |
| False stop: silence or black | 10.5 to 11 | 21 to 22 | 44 to 46 |
| Collapse into one frame | 11 to 12.5 | 22 to 25 | 46 to 52 |
| Consequence, name, CTA | 12.5 to 15 | 25 to 30 | 52 to 60 |
### Visual grammar
- Give every strand its own colour temperature, movement direction and sound. The viewer must identify a strand within 0.3 s.
- Share one motif across strands from the first shot: a circle, a horizon line, a 3-note phrase.
- Strands move toward a common screen point: left strand travels right, right strand travels left, top strand falls.
- At the collapse all differences vanish: one colour, one direction, one sound.
### Code recipe
```js
// 1. Different clocks, same arrival. k = how much story time a strand spends per screen second.
const strandTime = (t, T, k, tEvent) => tEvent - k * (T - t);   // all reach tEvent at t = T

// 2. Shrinking shots. N shots fill T seconds with ratio r.
const first = (T, r, N) => T * (1 - r) / (1 - r ** N);
// T = 12, r = 0.82, N = 14 -> 2.30 s first shot, 0.17 s last shot (about 5 frames at 30 fps)

// 3. Panels collapse. p goes 0 -> 1 in 700 ms with `slam`.
const panelW = (i, n, p, W) => (i === hero ? lerp(W / n, W, p) : lerp(W / n, 0, p));
```

- Intercut order: A B C A B C, then A C B, then A B, then all three in 6 frames. Break the order once or the pattern gets predictable.
- Audio: rising layers. Each strand adds one instrument; at the false stop cut everything for 12 to 20 frames; the collapse returns on a unison note. For a Shepard-style rise, stack 5 octaves of a tone, sweep upward together and fade the outer octaves in and out.
- Mobile: sequential intercutting is safer than split screen. If split, stack 2 or 3 horizontal bands in 9:16.

**Good briefs:** collaboration tools (three people, one doc), marketplaces (buyer and seller), logistics, agents working in parallel, a founder's past and present.
### Failure modes
- Strands not distinguishable: fix colour and direction before adding shots.
- The collapse is only a logo. It must be an event: a file sent, a door opened, a payment landing.
- Too many strands: 15 s allows 2, 30 s allows 3, 60 s allows 4.
- Acceleration with no silence. Without the stop the climax is just noise.
- Muted viewing hides the audio link: carry the motif visually too.
## 9. Device B: Metacognition and mirrors
**Definition.** The film makes viewers notice their own thinking: what they assumed, missed or are doing right now. Tools: attention tests, reflections, self-reference, the ad that knows it is an ad.
### Precedents
- Transport for London "Awareness Test" (WCRS, 2008): count the passes, miss the moonwalking bear [V: https://www.dandad.org/work/d-ad-awards-archive/awareness-test, https://bikeportland.org/2008/03/12/the-test-you-cant-see-what-youre-not-looking-for/]. The psychologist Daniel Simons objected that it borrowed closely from his work without contact [V: https://www.bikebiz.com/tfls-viral-ad-is-a-rip-off/]. Lesson: credit or clear the experiment you adapt.
- Tide "It's a Tide Ad" (Saatchi & Saatchi New York, directed by Traktor, 2018): every ad cliche becomes a Tide ad; D&AD Black Pencil [V: https://www.dandad.org/insights/awards/tide-ad-campaign-case-study-insights].
- GEICO "Unskippable: Family" (The Martin Agency, directed by Terri Timely, 2015): the pitch ends before the skip button matters; Cannes Film Grand Prix [V: https://shootonline.com/article/dual-cannes-grand-prix-honors-film-geicos-unskippable-saatchis-leica-100, https://parkpictures.com/news/geico-unskippable-wins-grand-prix-awards-in-film-at-cannes].
- Dissolve "This Is a Generic Brand Video", from Kendra Eash's McSweeney's piece, made only of stock clips [V: https://en.wikipedia.org/wiki/This_Is_a_Generic_Brand_Video].
- Dove "Evolution" (2006): shows how a beauty image is manufactured [V: https://en.wikipedia.org/wiki/Evolution_(advertisement)].
- *Perfect Blue*: the reflection that disobeys (section 4).
### Evidence
- People hold knowledge about persuasion tactics and use it to cope [V: Friestad and Wright 1994, https://ideas.repec.org/a/oup/jconrs/v21y1994i1p1-31.html]. This usually raises scepticism, but can raise credibility when the tactic itself is credible [V: Isaac and Grayson 2017, https://www.kellogg.northwestern.edu/academics-research/research/detail/2017/beyond-skepticism-can-accessing-persuasion-knowledge-bolster-credibility/].
- Mirrors have long been used in experiments to induce self-focused attention and comparison with one's standards [V: https://en.wikipedia.org/wiki/Objective_self-awareness]. That is a real mirror in a lab. A mirror on screen having the same effect is our extrapolation [I].
- So: exposing the trick helps only if what remains is honest and strong. Admit a tactic, then show proof.
### Four mechanisms
| Mechanism | Viewer thought | Best for |
|---|---|---|
| Attention test | "How did I miss that?" | security, analytics, safety |
| Prediction trap | "I assumed the wrong thing" | category reframing |
| Ad about the ad | "They know that I know" | sceptical audiences, developers, creators |
| Disobedient reflection | "Which one is me?" | identity, AI, personal brand |
### Beat structure
| Beat | 15 s | 30 s | 60 s |
|---|---|---|---|
| Task or familiar cliche | 0 to 4 | 0 to 8 | 0 to 15 |
| Viewer commits to a reading | 4 to 7 | 8 to 14 | 15 to 28 |
| Rupture: address the viewer's thought | 7 to 9 | 14 to 18 | 28 to 36 |
| Replay with the missed thing visible | 9 to 12 | 18 to 24 | 36 to 48 |
| Product as the tool that sees it | 12 to 15 | 24 to 30 | 48 to 60 |

The replay is not optional. Without it viewers feel tricked instead of clever.
### Visual grammar
- Mirror axis fixed at exact centre, or at one third if the reflection is a second character.
- One rule per film for what differs in the reflection: time, colour, action or text. Never all four.
- Direct address in plain short lines. "You looked at the left side." must be true for the majority: test on 5 people.
- Expose the machinery: timeline, layers panel, render bar, cursor, safe-zone lines. Since this studio makes films in code, showing the real code is honest.
### Code recipe
```js
// Reflection with its own clock: agrees, then lags, then disobeys
const lag = t < tBreak ? 0 : lerp(0, 0.35, clamp((t - tBreak) / 1.5));   // seconds
drawScene(ctx, t);
ctx.save(); ctx.translate(2 * axisX, 0); ctx.scale(-1, 1);
ctx.globalAlpha = 0.72; ctx.filter = 'blur(1.2px) saturate(.85)';
drawScene(ctx, t - lag, { variant: t > tBreak ? 'truth' : 'same' });
ctx.restore();

// Infinite mirror: draw a stored previous frame, scaled, each frame
// scale .86, rotate .6deg, alpha .92, tint 2% per generation, 9 to 12 generations
```

- For deterministic export, compute mirror generations from `t - n * delay`, not from a live feedback buffer.
- WebGL: render the scene to a texture with the camera reflected across the mirror plane, then sample with ripple `uv += 0.004 * noise(uv * 8 + t)`. A ripple of 300 ms marks the rupture.
- Attention test: hide the change under a high-motion event elsewhere, 25% or more of frame width away. Keep it present for at least 2 s, so the replay is fair.
- Fake skip button, notification or cursor: draw it clearly inside the story. Never imitate a real platform control that people could tap, or a system warning.
### Failure modes
- Smugness. The joke is on the genre or on us, never on the viewer.
- Meta with no product. If the film works with a competitor's logo, rewrite.
- Too late: keep the rupture before 50% of the runtime and give a small wink in the first 2 s [I].
- Repeating the famous bear, the Tide line or the skip gag. Use the mechanism with a new object.
- Invented statistics about attention. Leave them out.

**Combining A and B.** Strands converge on a mirror: three people work separately, the final frame shows they are one person at three times, and the last reflection is the viewer's dark screen (cut to black, one line of type). Use at 45 s or more.
## 10. Pre-render checklist
- [ ] One lead director mechanism, stated in one sentence, plus at most one accent.
- [ ] Each shot has a job: look here, this changed, or this is how big.
- [ ] Eye-trace checked on every cut under 1.5 s.
- [ ] Moves crossing a cut are linear; moves inside a shot are eased; fast moves have blur.
- [ ] At least one hold longer than twice the ASL, on the proof.
- [ ] One silence or stop before the main event.
- [ ] Grade tested on phone at 50% brightness; brand hex unchanged.
- [ ] No more than three flashes in any second [V: https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html].
- [ ] The film is understandable muted.
- [ ] No recognisable shot, character or line taken from a named film or ad.
