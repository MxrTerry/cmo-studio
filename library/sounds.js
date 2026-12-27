// The sound vocabulary: what a thing does (ACTS), what it is made of (MATERIALS), how a cut is heard (CUTS), where we are (ROOMS).
// The sound designer writes these names in sound.json; engine/foley.js plays them in code, or a recorded file with the same id takes their place.
// acts: id | default material | seconds | what it is for
const A = `
tap|wood|0.1|a finger, a cup, a pen touching a surface
place|wood|0.2|something set down gently
knock|wood|0.5|two or three knocks
slam|wood|0.9|something shut or put down hard
drop|metal|0.9|something falls and bounces: a pen, a coin, a key, a spoon
roll|metal|0.8|it keeps rolling after the fall
slide|wood|0.5|pushed or pulled along a surface: a drawer, a box, a phone on a desk
scrape|metal|0.5|the same, rougher
rustle|cloth|0.6|cloth, paper or leaves that move
tear|paper|0.5|torn paper, a label pulled off
crumple|paper|0.6|paper made into a ball
fold|paper|0.4|one fold, pressed flat
page|paper|0.35|a page turns, a card is flipped
write|paper|0.9|pen or pencil strokes
snap|plastic|0.08|a cap, a stem, a case
switch|plastic|0.09|a light switch, a toggle
button|plastic|0.07|a real button under a finger
latch|metal|0.25|a lock, a suitcase clasp
zip|metal|0.5|a zip opened or closed
dial|metal|0.6|a wheel or ring with clicks: a focus ring, a safe, a volume knob
ratchet|metal|0.5|the same, larger and slower
hinge|metal|0.6|a door or a lid that turns
door|wood|0.7|a door closes
drawer|wood|0.6|a drawer slides and stops
step|stone|0.25|one footstep; with dur it walks
grab|cloth|0.2|a hand takes something
clap|skin|0.2|one clap
coin|metal|0.7|coins on a counter
keys|metal|0.6|a bunch of keys
chain|metal|0.7|links that run
clink|glass|0.8|two glasses, a jar
shatter|glass|1.2|something breaks
pour|water|1.2|liquid into a cup
drip|water|0.25|one drop
splash|water|0.8|something enters the water
bubble|water|0.7|boiling, breathing under water
fizz|water|1.0|a drink opened, foam
flick|metal|0.5|a lighter: wheel, spark, flame
match|wood|0.7|a match is struck and flares
spark|metal|0.6|sparks from a tool or a cable
shutter|metal|0.12|a camera takes a picture
focus|metal|0.5|the soft ring of a lens
flashbulb|glass|0.6|an old flash: pop, then the whine
rec|plastic|0.2|a recorder starts: one short tone
print|plastic|0.8|a receipt or a label comes out
stamp|rubber|0.3|a rubber stamp
scan|plastic|0.2|a code is read: a beep
staple|metal|0.15|a stapler
scissors|metal|0.4|two cuts
sew|metal|0.9|a sewing machine
needle|cloth|0.5|a thread pulled through cloth
tape-rip|plastic|0.4|adhesive tape pulled off the roll
typewriter|metal|0.12|one key; with dur it types
vibrate|plastic|0.5|a phone on a table
breath|skin|0.8|a person breathes in
pass|metal|1.2|a car or a train goes by
wings|cloth|0.6|a bird takes off
thud|cloth|0.4|a body, a bag, a book lands`;
export const ACTS = Object.fromEntries(A.trim().split('\n').map(l => { const [id, of, dur, says] = l.split('|'); return [id, { of, dur: +dur, says }]; }));

export const MATERIALS = ['wood', 'metal', 'glass', 'ceramic', 'plastic', 'stone', 'paper', 'cardboard', 'cloth', 'leather', 'skin', 'rubber', 'water', 'gravel', 'snow', 'grass', 'carpet'];

/** Sounds of the engine that are not things: they may be used as an act too */
export const SYNTH = ['whoosh', 'impact', 'sub', 'riser', 'swell', 'click', 'key', 'pop', 'tick', 'shimmer', 'glitch', 'notify', 'success', 'tape', 'heart', 'suck', 'invert', 'static', 'rewind', 'braam', 'ring'];

// How a cut can be heard. layers: [seconds from the cut, name, options]. The name is an engine sound, or an act written as act:material.
// says: what it does to the viewer. with: the pictures it belongs to
export const CUTS = {
  'silence': { layers: [], says: 'the picture changes and nothing underlines it', with: 'talk, tenderness, any cut the music or a word already marks' },
  'j-cut': { layers: [], early: .35, says: 'we hear the next place before we see it', with: 'moving to a new place; write the next sound with at below zero' },
  'l-cut': { layers: [], says: 'the last place goes on for a moment under the new picture', with: 'thoughts, consequences; give its bed a later end' },
  'tick': { layers: [[0, 'tap:plastic', { gain: .5 }]], says: 'counted, exact', with: 'fast series of objects, interface details' },
  'air': { layers: [[0, 'whoosh', { dur: .3, gain: .55 }]], says: 'light movement', with: 'a slide, a small camera move over the cut' },
  'whip': { layers: [[0, 'whoosh', { dur: .42, gain: 1 }], [.03, 'tap:cloth', { gain: .5 }]], says: 'thrown to another place', with: 'whip-pan, push, spin' },
  'zoom-in': { layers: [[0, 'whoosh', { dur: .5, gain: .8 }], [.02, 'thud', { gain: .5 }]], says: 'we arrive on it', with: 'crash-zoom, a fast push' },
  'zoom-out': { layers: [[0, 'suck', { dur: .45, gain: .7 }], [.02, 'sub', { gain: .35 }]], says: 'the ground opens', with: 'pull back, the reveal of the whole' },
  'suck': { layers: [[0, 'suck', { dur: .7, gain: 1 }]], says: 'something is taken away', with: 'the cut to black, the last frame before an idea' },
  'slam': { layers: [[-.02, 'suck', { dur: .3, gain: .6 }], [0, 'impact', { gain: .8 }], [0, 'slam:wood', { gain: .6 }]], says: 'the point is made', with: 'a title, a hard statement; twice in a film at most' },
  'boom': { layers: [[0, 'impact', { gain: 1 }], [.01, 'sub', { gain: .7 }]], says: 'weight', with: 'the drop, the biggest image' },
  'drop': { layers: [[0, 'riser', { dur: 1.6, gain: .8 }], [0, 'impact', { gain: 1 }], [0, 'sub', { gain: .8 }], [.06, 'shimmer', { gain: .4 }]], says: 'everything led here', with: 'the one turn of the film' },
  'flash': { layers: [[0, 'shutter', { gain: .7 }], [0, 'flashbulb', { gain: .6 }]], says: 'a memory, a proof', with: 'white flash, a photo' },
  'negative': { layers: [[0, 'invert', { gain: .8 }]], says: 'the same thing, seen from its other side', with: 'a picture that flips to its negative or to a white silhouette' },
  'glitch': { layers: [[0, 'glitch', { gain: .8 }], [0, 'static', { dur: .16, gain: .5 }]], says: 'the signal breaks', with: 'split colours, digital worlds; once or twice' },
  'static': { layers: [[0, 'static', { dur: .22, gain: .8 }]], says: 'another channel', with: 'old tape, television, archive' },
  'tape-stop': { layers: [[0, 'tape', { gain: .9 }]], says: 'everything stops', with: 'a silence that must be noticed; once' },
  'rewind': { layers: [[0, 'rewind', { dur: .6, gain: .8 }]], says: 'back to before', with: 'reverse-motion, a flashback' },
  'page': { layers: [[0, 'page', { gain: 1 }]], says: 'next chapter', with: 'paper worlds, wipes, chapters' },
  'tear': { layers: [[0, 'tear', { dur: .3, gain: 1 }]], says: 'one picture is pulled off another', with: 'torn edges, collage' },
  'shutter': { layers: [[0, 'shutter', { gain: 1 }]], says: 'caught', with: 'photographs, freeze frames, a series of proofs' },
  'dial': { layers: [[-.18, 'dial', { dur: .2, gain: .8 }], [0, 'switch:metal', { gain: .8 }]], says: 'chosen, tuned', with: 'series of variants, slides, years' },
  'click': { layers: [[0, 'click', { gain: 1 }]], says: 'somebody did this', with: 'interface, a press that changes the picture' },
  'door': { layers: [[0, 'door:wood', { gain: .9 }]], says: 'we are in, or we are out', with: 'entering or leaving a place' },
  'splash': { layers: [[0, 'splash', { gain: .9 }]], says: 'under the surface', with: 'water, ink, a dive' },
  'fire': { layers: [[0, 'match', { gain: .9 }]], says: 'it catches', with: 'light that appears, warmth, a beginning' },
  'braam': { layers: [[0, 'braam', { gain: .8 }]], says: 'something larger than us', with: 'scale; easily a cliche, so once or never' },
  'ring': { layers: [[0, 'ring', { dur: 1.8, gain: .5 }]], says: 'shock, the world is far away', with: 'after a boom, over a face' },
  'breath': { layers: [[0, 'breath', { dur: .5, gain: .9, end: true }]], says: 'somebody is about to speak', with: 'before a first word or an answer' },
  'shimmer': { layers: [[0, 'shimmer', { gain: .8 }]], says: 'light settles', with: 'a logo, a clean ending' },
};

export const ROOMS = { room: 'an indoor place, nobody speaks', hum: 'machines, a fridge, an office at night', wind: 'open land, height', rain: 'rain on a street or a window', sea: 'waves', city: 'traffic far away', night: 'insects, still air', fire: 'a fireplace, a candle close to the ear', vinyl: 'an old record', tape: 'a cassette, a home movie', underwater: 'a body under water', void: 'space, a museum, an idea' };

// The camera already promises a sound: a cut entered with one of these is not silent by accident
export const LOUD_MOVES = ['whip-pan', 'whip-tilt', 'crash-zoom'];
/** The engine's own transitions and the cut they usually sound like */
export const FOR_IN = { whip: 'whip', push: 'air', zoom: 'zoom-in', pull: 'zoom-out', spin: 'whip', flash: 'flash', blocks: 'glitch', negative: 'negative', cutout: 'negative', blinds: 'dial', wipe: 'air', wipeY: 'air', iris: 'shutter', fade: 'silence', cut: 'silence' };
