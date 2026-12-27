// The camera vocabulary: 278 techniques in 12 families, plus the plain cut. The names follow the public index of ScreenWeaver
// (https://www.screenweaver.ai/film-techniques, where each one has a clip and a storyboard note); the notes here are our own, for short films that sell something.
// moves:  id | seconds it needs to be read in a short film | who can make it | what it does to the viewer
//         e = the engine, on any flat clip or photo   3 = the engine, only with layers in depth or a 3D place   s = only if the clip was filmed that way
// others: id | what it does to the viewer
const F = {
  'camera-movement': `
static-shot|0|e|I trust this picture; look for what moves inside it. The strongest choice after movement
slow-zoom-in|1.2|e|attention closes on one thing; observing, not entering. The honest name for a push on flat footage
slow-zoom-out|1.5|e|there is more than you thought; the context changes the meaning
crash-zoom|0.4|e|exclamation mark. Comedy, shock, one object. Once in a film
dolly-in|1.5|3|we enter: a decision, the moment it becomes personal
dolly-out|1.8|3|we leave somebody with the consequence; endings
truck-shot|1.5|3|passing along: quantity, a row of things, accumulation
pan|1|e|two things in one place belong together
tilt|1|e|from the detail to its size, or from the face to the hands
whip-pan|0.3|e|and at the same time, over there; hides a cut
whip-tilt|0.3|e|the same, between high and low
pedestal|1.5|3|two levels that live together: shelf over shelf, floor over floor
crane-up|2|3|release, scale, the end of an effort
crane-down|2|3|arriving from the world to one person
crane-over|2.5|3|over an obstacle, and there it is
jib-shot|1.5|3|a small elegant rise that gives a plain gesture some ceremony
orbit-360|2.5|3|this moment deserves every side
arc-shot|1.5|3|the relation changes while we look; an object becomes desirable
tracking-shot|1.5|s|we travel with somebody who has a purpose
follow-shot|1.5|s|we do not know what they will find; identification
steadicam|2|s|a floating presence, one place explored without a cut
handheld|0.6|e|it is happening now; use shake on a flat clip, sparingly
gimbal-shot|1.5|s|smooth movement with the action, close to people
fpv-drone|1.5|3|speed and freedom in the stomach
aerial-shot|1.2|s|where this is, how much of it there is
aerial-pullback|2|s|from one person to everything around them
camera-roll|0.8|e|the rules just broke
dolly-zoom|1.2|3|the ground goes: a realisation. Once in a film
double-dolly|1.5|s|carried by fate, not walking
snorricam|1.2|s|the world shakes, the face does not
walk-and-talk|3|s|dense words, no time: the talk moves the story
hyperlapse|1.5|s|a long distance in one breath
slider-shot|1.2|3|a small reveal from behind something
robotic-arm|0.8|s|time opens around a detail
turntable-shot|1.5|3|the product is the fixed point; its whole form
parallax-shot|1.2|3|the picture has depth; discovery
pass-through|1.5|3|through the wall, the window, the box: what was closed is connected
falling-camera|0.8|e|control is lost
floating-camera|2|3|nobody's point of view: memory, presence
zoom-into-eye|0.8|e|into somebody's head, a door to another scene
earth-zoom|2|3|from the planet to this street
car-mount|2|s|a confession on the road
chase-car-shot|1|s|the story has become a race`,
  'shot-size': `
extreme-close-up|one detail carries everything: a stitch, a fingertip, an eye
insert-shot|the object that moves the story: a receipt, a label, a price
product-shot|the payoff: the thing itself, clean, desirable
close-up|what somebody thinks before they say it
medium-close-up|a person speaking to you
medium-shot|hands and face together: people at work
cowboy-shot|somebody standing up to something
full-shot|the whole gesture, the whole garment
wide-shot|a person inside their place
extreme-wide-shot|the place wins; how small we are, how large the market
establishing-shot|where, when, which air. Every change of place needs its answer
master-shot|the whole scene in one view; everything else hangs on it
two-shot|the relation between two people without a cut
three-shot|alliances: two against one
group-shot|the group is the character: a team, a queue, a crowd
cutaway|away for a second: relieves, delays, hides a cut in speech
reaction-shot|what it did to them. Often stronger than the action
wide-angle-close-up|a face or an object pushed against the lens, the place still readable: intimate and slightly wrong
fisheye-close-up|the thing swells towards us: comic, hungry, street
high-angle-close-up|a face looking up at us: small, honest, asking
low-angle-close-up|a face above us: sure of itself, or a threat
selfie-shot|one arm away: it is me telling you, no crew between us
over-the-shoulder|two people measuring each other: seller and buyer
single-shot|this one, alone, now
interview-framing|a witness who was there`,
  'camera-angles': `
eye-level|trust, equality. The default needs a reason too
high-angle|losing ground, under a weight
low-angle|importance, ambition; the product as a monument (no promise that it sells more)
birds-eye-view|a map, a system, fate
worms-eye-view|everything above is huge
overhead-shot|the table as a world: work, food, tools, unboxing
ground-level|along the floor: steps, wheels, what arrives
dutch-angle|something is wrong here
pov-shot|you are the one doing it
profile-shot|they do not look at us: thought, distance
three-quarter-angle|face and volume together: the most readable face or object
reverse-angle|the other side of the counter
trunk-shot|from inside the box, looking at who opens it
hip-level|the height of hands, bags, pockets, tills
shoulder-level|being there, next to them
fourth-wall|they look at you
overhead-fisheye|the whole room bends round one person: a game board, a ritual
rear-shot|from behind: we go with them and do not know their face yet
hoop-level|at the height of the target (basket, slot, shelf): we wait where the thing must arrive
inside-container|from the bottom of the box, bag, fridge, drawer: hands come to take us
inside-hole|through a pipe, a ring, a roll: a round frame that the world gave us
object-pov|what the parcel, the shelf or the till would see (never a talking object)`,
  'composition': `
rule-of-thirds|natural balance and a free side for the words
golden-ratio|the eye arrives at one point and stops
centered-composition|a declaration: this, and nothing else
symmetry|order, control, ritual
asymmetry|tension, something missing
leading-lines|the picture itself points at the subject
frame-within-frame|closed in, or chosen: doors, windows, shelves
negative-space|loneliness or calm; the right home for large type
foreground-occlusion|something near passes and covers the picture: curiosity, and a hidden cut
foreground-focus|the near thing sharp, the person soft behind it: the object decides
background-focus|the near thing soft, the far one sharp: we look past somebody at what matters
foreground-interest|something near that gives depth and an opinion
layered-depth|two stories in one shot: buyer in front, stock behind
diagonal-composition|something is happening
triangular-composition|three forces in balance
headroom|the air over a head: right is invisible, too much is loneliness
lead-room|where they are going
short-siding|no way out
visual-weight|who wins the frame
pattern-repetition|a system, an industry, quantity
figure-ground|one shape cut out from the noise: readable on a phone
tonal-contrast|dark against light: the fastest reading
one-point-perspective|a destination: corridor, aisle, road
dirty-frame|somebody else is in the room
clean-frame|nothing distracts
reflection-shot|somebody checking who they are
tableau-shot|a whole story in one still picture
voyeur-shot|watched without knowing it`,
  'lenses': `
ultra-wide-lens|space as a character; near things huge
wide-lens-24mm|crowded rooms, moving camera
lens-35mm|reportage: you are there
lens-50mm|no comment, only the thing
portrait-lens-85mm|one face, the rest melts
telephoto-135mm|watched from a distance
long-telephoto|surveillance, heat, waiting
anamorphic-lens|cinema, night, spectacle; needs a wide format
fisheye-lens|a crooked perception; music, humour
tilt-shift|the world as a model
magnifying-glass|a lens inside the picture: the detail grows and its place stays
prism-reflection|the picture split and doubled by glass at its edge: memory, music, before a turn
macro-lens|the tiny becomes important: threads, pores, seeds
probe-lens|travelling inside small things
split-diopter|two sharp things far apart: look at both
vintage-lens|a texture of memory
telephoto-compression|things pressed together: traffic, crowds, stock`,
  'time-motion': `
slow-motion|this instant counts more than its neighbours; loses force when repeated
fast-motion|busy, comic, mechanical
speed-ramp|the exact moment that matters inside a movement
freeze-frame|remember this one; a name, a number, an end
time-lapse|time itself is the subject
step-printing|out of step with the world
reverse-motion|undoing: what if it had not happened
bullet-time|time stops, we do not
long-take|presence and pressure; no cut to hide in
motion-blur|speed you can feel
stutter-motion|chaos, danger
boomerang|stuck on one gesture
seamless-loop|no beginning and no end; good for feeds that repeat
stop-motion|made by hand, on purpose`,
  'optical-effects': `
rack-focus|attention moves without a cut: from the buyer to the thing
shallow-depth-of-field|only this person exists
deep-focus|everything matters at once
bokeh|a feeling more than a place
lens-flare|light has a body
anamorphic-flare|spectacle, night, machines
halation|lamps that breathe; a remembered warmth
film-grain|a skin for the picture
double-exposure|one thing inside another: a person and what they think
forced-perspective|size as a joke or a claim
light-leak|found film, a summer
vignette|told from inside a head
infrared|a known place made foreign
night-vision|seeing in the dark is the power
thermal-vision|only where the bodies are
slit-scan|crossing a threshold
kaleidoscope|perception breaks
morphing|one thing becomes the other: the change is the subject
cinemagraph|a still picture with one living thing
duplication|the same person many times: roles, routine
levitation|the ordinary gives way
mixed-media|two worlds meet: drawing on film
object-portal|through an object into another scene
ratio-switch|the frame itself opens or closes
scale-shift|small in a large world, or the reverse
wigglegram|a snapshot with a heartbeat
x-ray|what is inside
zoetrope|wonder of the first cinema
glitch|the medium is failing`,
  'editing': `
hard-cut|the plain cut: new information, no comment. Say what is new
match-cut|two things are one idea
graphic-match|same shape, two meanings: compare
match-on-action|a gesture begins here and ends there: nobody sees the cut
jump-cut|time is short, nerves
smash-cut|punchline or punch
axial-cut|closer on the same line: look, here
cross-cutting|two places race towards each other
j-cut-l-cut|sound leads or trails: the join is heard, not seen
flash-cut|a thought interrupts
montage-sequence|weeks in seconds
invisible-cut|we never stopped
split-screen|at the same time; compare
dissolve|time passes, softly
fade|a chapter closes
wipe|meanwhile, elsewhere
iris|a wink`,
  'lighting': `
three-point-lighting|readable, neutral, professional
key-light|where the scene's truth comes from
fill-light|how much we forgive the shadows
backlight|arrival, memory, edges of gold
rim-light|kept visible in the dark
kicker-light|muscle, texture, sweat
hair-light|glamour
eye-light|somebody is alive in there
high-key|open, safe, happy
low-key|secret, weight
chiaroscuro|timeless, solemn; craft and hands
rembrandt-lighting|a person with a burden
butterfly-lighting|a star
loop-lighting|a good face for a conversation
split-lighting|two loyalties
short-lighting|inner life
broad-lighting|sincere, approachable
silhouette|more than a person: an idea
motivated-lighting|light that comes from something we can see
practical-lighting|lamps in the shot: who lives here, what time it is
available-light|true before beautiful
bounce-light|human faces
hard-light|no mercy; also crisp product edges
soft-light|people on their best day
side-lighting|how things are made: grain, weave, stitches
top-light|observed, pressed down
underlighting|campfire, threat
cross-lighting|two centres
window-light|inside looking out
candlelight|before electricity
neon-lighting|the city after closing time
golden-hour|warmth, farewell
blue-hour|melancholy and possibility
dappled-light|a place that breathes
gobo-lighting|drawing with shadow
volumetric-light|air becomes architecture
cameo-lighting|no place, no time, only them
spotlight|to be seen is the point`,
  'color': `
teal-and-orange|people apart from their world; worn out by use
bleach-bypass|comfort removed
black-and-white|form, history, judgement
sepia|labelled as past; easily false
desaturated|life has gone out
hyper-saturated|volume up
cool-blue-grade|distance
warm-amber-grade|home
faded-film|time has passed over it
cross-processing|aggressive, young
day-for-night|night with a landscape
tungsten-balance|cold outside, warm inside
moonlight-gel|a night you can read
split-toning|an undertone nobody can name
overexposed|too bright to hold`,
  'atmosphere': `
rain|makes heavier what is already there
fog|we do not know what comes
atmospheric-haze|depth, silence
smoke|pressure in a room
dust-motes|nobody has been here
steam|effort, food, warmth
snow|silence, change
wet-down|night streets that shine
sparks-and-embers|work, danger
sandstorm|weather as an enemy
underwater|other rules`,
  'genre-looks': `
film-noir|bad choices, hard shadows
neo-noir|the same, in colour
tech-noir|machines that watch
cyberpunk|life in the cracks of a corporation
blockbuster-look|heroism, scale
documentary-look|I could check this
cinema-verite|nobody arranged this
found-footage|somebody was really there
french-new-wave|free, talkative, young
german-expressionism|the set is the mind
giallo|a witness, colour as threat
spaghetti-western|eyes, distance, waiting
wuxia|honour, flight
arthouse|time is trusted
magical-realism|the impossible at the kitchen table
southern-gothic|beauty over a secret
dystopian|order without people
cosmic-horror|too large to understand
dreamcore|a school at night
vaporwave|optimism left behind`
};
export const FAMILIES = Object.keys(F);
export const TECHNIQUES = Object.fromEntries(FAMILIES.flatMap(f => F[f].trim().split('\n').map(l => { const p = l.split('|'); return [p[0], f === 'camera-movement' ? { family: f, min: +p[1], by: p[2], says: p[3] } : { family: f, says: p[1] }]; })));
/** How near we are, 0 detail to 4 far, as the blind viewer names it */
export const NEAR = ['detail', 'close', 'medium', 'wide', 'far'];
export const DISTANCE = { 'extreme-close-up': 0, 'insert-shot': 0, 'product-shot': 1, 'close-up': 1, 'wide-angle-close-up': 1, 'fisheye-close-up': 1, 'high-angle-close-up': 1, 'low-angle-close-up': 1, 'selfie-shot': 1, 'medium-close-up': 1, 'medium-shot': 2, 'cowboy-shot': 2, 'over-the-shoulder': 2, 'interview-framing': 2, 'two-shot': 2, 'three-shot': 2, 'full-shot': 3, 'group-shot': 3, 'wide-shot': 3, 'master-shot': 3, 'establishing-shot': 4, 'extreme-wide-shot': 4 };
