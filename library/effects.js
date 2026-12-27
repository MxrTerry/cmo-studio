// The effects supervisor's shelf. id|group|what the viewer feels|the moment that asks for it|where it is wrong|seconds
// The names are the ones of engine/fx.js. "sound" is the cut sound or act that usually belongs to it (library/sounds.js)
const E = `
blur|blur|out of reach, not yet|focus found or lost: amount from 1 to 0 in .4 s on a first image; behind a title|to hide a bad picture for a whole shot|.3-1|focus
blur-circle|blur|look here, only here|one face, one detail in a busy place; at follows the subject|when the subject already stands alone|1-4|
blur-half|blur|one side counts, the other waits|words on the soft side, person on the sharp one; before and after, side by side|with nothing written on the soft side|1.5-4|
blur-band|blur|a toy world, seen from above|streets, crowds, factories from high up|faces, interiors|2-4|
blur-cinema|blur|a real lens, one person in the world|a person or product in a place filmed with everything sharp; move at to pass the focus from one to the other|flat screens, landscapes with no subject|1.5-5|focus
blur-edges|blur|the eye stays in the middle|a memory, a tunnel of attention, an old lens|when important things stand at the border|1-4|
blur-zoom|blur|pulled in|the instant of a decision, an arrival; .2 to .4 s, also as a melt transition|held for seconds|.2-.5|zoom-in
blur-spin|blur|the world turns|a change of time, dizziness, wheels; ends a montage|over words|.2-.6|whip
blur-motion|blur|speed|between two places, with the angle of the real movement|on a still subject without a cause|.15-.4|whip
blur-frost|blur|behind glass|something private, a teaser, an interface panel|over a face with no reason|1-3|
blur-box|blur|protected|faces, plates, personal data that must not be read|as decoration|all|
blur-fill|blur|the whole picture, in another format|a wide recording inside a vertical film when a crop would lose the action|when a crop works: it looks like television|2-6|
dream|blur|soft, remembered|skin, dawn, a wish|proof, numbers|1-4|
streak|light|cinema, the future|night lamps, headlights, metal|daylight with no light in it|1-3|
rays|light|something is revealed|windows, trees, a logo with light behind|flat light|1-3|shimmer
leak|light|a roll of film, a happy day|between memories, summer, travel; .4 to .8 s over a cut|technology, precision|.4-1.2|
glint|light|new, precious|one pass over a logo, metal, glass|twice on the same object|.8-1.2|shimmer
spotlight|light|only this|a person in a crowd, a row in a table|when everything is already dark|1-4|switch
exposed|light|too much to bear|the start of a memory, stepping out into the sun; falls in .3 s|over white products|.2-.6|flash
rgb-split|signal|something slipped|one beat, .1 to .2 s|all through a film: it is the cheapest cliche|.08-.25|glitch
glitch|signal|the system fails|the problem, a hacked or broken thing|health, food, elegance|.15-.5|glitch
vhs|signal|somebody kept this|the nineties, home, a found recording|for a date that is not old|1-5|static
crt|signal|a screen of that time|retro computers, control rooms|small text to be read|1-5|
pixelate|signal|not yet revealed|a reveal: amount from 1 to 0 in steps; a game|on faces you want to protect: use blur-box at full strength|.3-1|dial
mosaic-box|signal|censored, on purpose|a joke, a product not announced yet|real privacy: it can be undone, cover it with redact|1-3|
ascii|signal|made of code|software, machines that think|warm human moments|.5-3|key
dither|signal|early computer, printed by a machine|manifestos, raw brands|skin tones|.5-3|
smear|signal|the picture melts|music, art, a mind overloaded|explaining something|.3-1|
silhouette|cut-out|only the shape matters|on the beat, .1 to .3 s, a body against a clear background; also black shape on brand colour|subject and background with the same light|.1-.5|negative
outline|cut-out|energy around the body|dance, sport, the exact accent|calm|.1-.6|
posterize|cut-out|a poster, a print|stylised portraits, music|products where material matters|.3-3|
bulge|lens|comic, curious|a nose, a product pushed to the camera|respect, luxury|.3-1.5|
barrel|lens|wide, reckless|sport, street, small rooms|architecture|.5-3|
aberration|lens|an imperfect glass|the border of a shock, a dream|text near the corners|.2-3|
shake|lens|impact, presence|the .2 s after a hit; amount falls to 0|over words to be read; more than half a second|.15-.5|slam
pulse|lens|a heart, a beat|with the kick of the music: amount as keyframes on the beats|without music|.1-.2|
loupe|lens|look closer|one number on a screen, a detail of a product|when a cut to a macro is possible|1-3|focus
dust|matter|projected long ago|archive, sixties, craft|clean interfaces|1-5|vinyl
grit|matter|rough, honest|war, sport, night, black and white|cosmetics|1-10|
paper|matter|printed, held in the hand|collage, stories, titles|video of people|1-10|page
halftone|matter|newspaper, comic|a proof from the press, pop portraits|small detail|.5-3|page
burn|matter|the film itself gives way|one passage between two times: in reveal|corporate calm|.5-1|fire
ink|matter|it spreads by itself|an idea that takes over the frame: in reveal; water, writing|hard technology|.7-1.5|splash
tear|matter|pulled away by hand|collage worlds, a truth under another: in reveal|3D, photographic realism|.4-.7|tear
ripple|space|something fell in|a touch, a drop, a word that has consequences|with no centre that causes it|.6-1.5|drip
heat|space|pressure, desert, engine|fire, asphalt, anger|cold scenes|1-4|
underwater|space|suspended|a dive, a doubt, silence|hard news|1-5|bubble
fluted|space|seen through ribbed glass|architecture, elegant teasers, interface backgrounds|over the thing to be understood|.5-3|
slices|space|the image is taken apart|on the beat, as a reveal; music, fashion|slow films|.2-.5|page
pixel-sort|signal|the light runs out of the shapes|a memory that dissolves, music, a mountain that becomes the next place; angle 90 falls, 0 runs sideways|faces of people who must be believed|.4-1.2|shimmer
mosaic|signal|the picture breaks into blocks, a few at a time|the end of a chapter before black, data being lost or arriving|soft, natural films|.3-.7|dial
one-framers|signal|something else was there for an instant|once, on the hardest cut: negative, very near, black and white, each for one frame; at is what we come near to|twice in the same film; viewers sensitive to light: check counts the flashes|.25|shutter
hotspot|light|the light wins|lamps, sun, water, metal: what is already bright grows until all is white; or the reverse, out of the white|pictures with no bright point|.3-.7|flash
burst|light|it goes off from here|a hit, a kick, a chord, a product that lands: at is the point it leaves from|calm; more than twice|.4-.9|boom
balls|matter|the picture is made of things|toys, sweets, data, sport: the image turns into a floor of balls|documents, faces that speak|.4-1.2|click
minimax|matter|light spreads like paint|night, city, dream; the bright areas swallow the dark ones (dark: 1 does the opposite)|when the shape must stay readable|.3-.8|suck
scribble|mark|somebody is thinking by hand|notes, ideas, songs: strokes over the last half second and the first of the next shot; speed is how fast they are written|cold technology; under words to be read|.4-1.2|key
lift-out|cut-out|one thing stays while the place changes|dark ink on light paper, a black shape, a lit sign (light: 1): use it in a keep turn|when there is no clear dark or light shape|.6-1.2|silence
stretch-wipe|space|dragged from one place to the next|the edge of the picture is pulled across the screen; side is where it goes|faces near that edge|.3-.5|whip
tiles|space|many of the same|quantity, repetition, routine|one precious object|.4-2|shutter
swirl|space|pulled under|a change of world, a spell|facts|.4-.9|suck
tunnel|space|no way out, or a way in|obsession, an endless process|without a clear centre|.5-2|
stretch|space|time pulled like a thread|speed, a passage; pixels drawn from one line|on faces|.2-.5|whip
detect|mark|a machine has seen it|recognition, control, data on real things|when no machine is involved in the story|.4-2|scan
redact|mark|this cannot be said|secrets, what the others do not tell you|over real personal data without checking the frame edges|.4-2|slide
echo|time|every instant remains|dance, sport, one body on a dark background|busy pictures|.5-2|
ghost|time|slow, not awake|night, tiredness, a presence|sharp products|.5-3|
stutter|time|made by hand, or broken|animation at 8 to 12 pictures a second, a memory|smooth products|.5-10|
freeze|time|this very moment|the proof, a name to give, before the turn|more than twice in a film|.4-1.2|shutter`;
export const EFFECTS = Object.fromEntries(E.trim().split('\n').map(l => { const [id, group, says, when, never, secs, sound] = l.split('|'); return [id, { group, says, when, never, secs, sound }]; }));
/** Whole transitions, ready to be named in effects.json: "turn": { "use": "pixel-sort", "why": "..." }. type melt: the effect grows on the shot that leaves and shrinks on the one that comes. reveal: the new shot appears through the shape. keep: a dark or light thing of the old shot stays over the new one, then crumbles */
const T = `
zoom|melt|.4|blur-zoom|{}|we fall into it|from the whole to its detail, along the same axis|between two equal sizes|zoom-in
spin|melt|.4|blur-spin|{}|the world turns over|time passes, a day ends|talk|whip
whip|melt|.3|blur-motion|{"length":0.5}|the head turns|both shots move the same way; angle is that way|two still shots|whip
focus|melt|.8|blur|{"radius":0.045}|the eye rests, then sees again|a thought, an hour later|fast films|breath
burnt|melt|.35|exposed|{}|a blow of light|stepping outside, the start of a memory|white products|flash
leak|melt|.7|leak|{}|the end of a roll|summer, family, travel|precision|air
hotspot|melt|.55|hotspot|{}|the light takes everything|lamps, sun, water in both shots|no bright point|flash
pixel-sort|melt|.6|pixel-sort|{"length":0.8}|the picture runs away in threads|a place that becomes another|faces|shimmer
mosaic|melt|.5|mosaic|{}|it falls to blocks|data, games, end of a chapter|nature|dial
pixels|melt|.4|pixelate|{"rows":14}|not ready yet|a reveal, retro|elegance|dial
balls|melt|.6|balls|{}|the picture was made of things|toys, sport, play|documents|click
stretch|melt|.45|stretch-wipe|{}|pulled across|moving on: side is the direction of travel|a face on that edge|whip
minimax|melt|.6|minimax|{"radius":0.09}|light swallows the shapes|night, dream, cities|explaining|suck
swirl|melt|.6|swirl|{}|pulled under|a spell, a change of world|facts|suck
outline|melt|.45|outline|{"keep":0}|only the lines are left|a drawing becomes the thing, or the reverse|dim pictures without edges|shimmer
silhouette|melt|.3|silhouette|{}|only the shape|two strong shapes on clear backgrounds|busy pictures|negative
halftone|melt|.5|halftone|{"rows":70}|it goes to print|press, comics, posters|fine detail|page
glitch|melt|.25|glitch|{}|the system jumps|the problem begins|more than once|glitch
fluted|melt|.5|fluted|{}|through ribbed glass|architecture, interface, elegance|speed|air
dream|melt|.9|dream|{"radius":0.06}|softly remembered|the past, a wish|numbers|breath
ink|reveal|.9|ink|{}|it spreads|an idea takes the frame|hard technology|splash
burn|reveal|.8|burn|{}|the film gives way|between two times, once|corporate calm|fire
tear|reveal|.5|tear|{}|pulled away by hand|the truth under another picture|3D|tear
slices|reveal|.35|slices|{}|put together in strips|music, fashion, on the beat|slow films|page
keep-dark|keep|.9|lift-out|{"cut":0.38}|one thing comes with us|ink, a black shape or a shadow on a light ground: it stays over the next place, then crumbles|a dark picture: everything would stay|silence
keep-light|keep|.9|lift-out|{"cut":0.32,"light":1}|one light comes with us|a sign, a lamp, white writing on dark|a bright picture|silence
burst|melt|.5|burst|{}|it goes off|the hit of the music, the product lands|calm|boom`;
export const TURNS = Object.fromEntries(T.trim().split('\n').map(l => { const [id, type, dur, fx, p, says, when, never, sound] = l.split('|'); return [id, { type, dur: +dur, fx: { type: fx, ...JSON.parse(p) }, says, when, never, sound }]; }));
/** Effects that must be told where the subject is */
export const NEED_AT = ['burst', 'one-framers','blur-circle', 'blur-cinema', 'blur-box', 'blur-band', 'spotlight', 'loupe', 'detect', 'mosaic-box', 'redact', 'ripple', 'bulge'];
