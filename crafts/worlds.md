# Worlds: footage, shaders, 3D and drawing

Read this when a shot needs a place, a material, light, a map, or an animated style. Engine calls are described in `references/engine.md`; this file is about choosing well and building well.

**Contents:** 1 Choose the medium · 2 Shaders in our engine · 3 Shader craft · 4 Raymarching · 5 Materials, light, water, clouds, terrain · 6 3D scene craft · 7 Drawn styles: helpers · 8 Maps and routes · 9 three.js, when you truly need it · 10 Budgets · 11 Debugging · 12 Checks before you deliver

## 1. Choose the medium

**Default: real footage for anything that exists in the real world.** A hand, a street, a kitchen, the sea, the client's shop. People compare a synthetic version with a lifetime of seeing the real one, and they always win. Synthetic is for what a camera cannot get.

| The shot must show | Use | Why |
|---|---|---|
| A person, food, nature, a real place, the product in use | footage or a photograph: `S.clip`, `S.image` | evidence; nothing to explain |
| A place that does not exist, or an impossible camera | `S.world` | true perspective, light and reflections, no licence to clear |
| Light, liquid, cloth, sky, texture behind words | a shader from `library/shaders.js` | continuous motion that never repeats visibly, no files |
| How something works, a count, a comparison | flat drawing: `S.draw`, `S.rect`, `S.text`, `kit.*` | the eye reads a drawing faster than a scene |
| An existing 3D model that must turn exactly | three.js (section 9) | our ray marcher cannot load models |
| The software itself | the real screen, or its interface redrawn from it | an invented interface is a false claim |

Three questions settle most cases:
1. *Would the viewer believe it more if it were filmed?* Then film it, or find it. Sources and licences: `references/tools-and-assets.md`.
2. *Does depth carry meaning?* If the layers of a product come apart, yes. If a logo spins, no.
3. *Can it be done with a layer less?* A good photograph with a slow push beats a mediocre 3D scene, and costs a tenth of the time.

Mixing is normal: footage with a drawn line on top, a shader in the window of a photographed room, a flat map that becomes a globe. Keep one light direction and one grain across the mix, or it reads as collage. If it is meant to be collage, make the edges obvious.

**Honesty.** Never let a built place, a simulated measurement or an illustrated map pass for a record. `lib.place` has `note` for a small label.

Animated styles as ready recipes: `library/animated.js` (84 entries: id, look, palette, type, motion, camera, sound, build). Search it by family or word; do not read it whole. It describes mechanisms, so never go back from a neutral name to somebody's character, logo or interface.

## 2. Shaders in our engine

```js
import '../l/shaders.js';                       // defines SHADERS, shaderFrame, shaderLayer
const { shaderLayer } = globalThis;
// a background
layers: [shaderLayer(S, 'silk', { colors: ['#06231f', '#0f7a66', '#d9fff2'] }), S.text('Folded', { size: 160 })]
// progress under your control, half resolution, blended over a photo
shaderLayer(S, 'caustics', { p: (t, u) => S.ease.inOut(u), res: .5, blend: 'screen', o: .5 })
// a transition: an overlay shot centred on the cut, uP runs 0..1 by itself, full cover exactly in the middle
{ id: 'burn', start: cut - .3, end: cut + .3, overlay: true, layers: [shaderLayer(S, 'filmBurn')] }
```

| For | Names |
|---|---|
| Colour behind type | `liquidGradient` `flutedGlass` `silk` `ditherWash` |
| Light and air | `volumetricLight` `heatHaze` `bokehLights` `starField` `cloudFlight` |
| Water and ink | `caustics` `inkInWater` `rainOnGlass` `marbledPaper` |
| Form and data | `liquidMetal` `topoLines` |
| Transitions (alpha) | `filmBurn` `halftoneSweep` `paperTear` |

`shaderLayer` options: `w h` in units, `res` (.25 to 1 of the pixels), `colors` (three hex values for uA, uB, uC), `p` (number or function), `time` (a function of t: use it for slow motion), plus every ordinary layer property. In `SHADERS[name]`, `use` says when it suits, `cost` is light, medium or heavy.

**Text on a shader.** Contrast changes while it moves, so check the brightest frame, not the first. Calm it with one of these, in this order: colours closer in lightness; a slower `time`; a soft dark `S.rect` behind the words; type above 90 units.

**Add your own.** `SHADERS.mine = { kind: 'background', cost: 'light', uniforms: { uA:[..], uB:[..], uC:[..] }, frag }`, then `shaderLayer(S, 'mine')`. The contract:
- GLSL ES 3.00 with `#version 300 es` on the very first character. Uniforms `uTime uRes uP uA uB uC`, output `out vec4 o`.
- Position from `gl_FragCoord.xy / uRes`, never from pixel numbers, so 540p drafts and 4K match.
- The picture depends only on the uniforms. No previous frame, no counters. The renderer may ask for frame 300 before frame 10.
- Backgrounds write alpha 1. Overlays write **premultiplied** alpha: `vec4(colour * a, a)`; otherwise edges get a dark or bright rim.

## 3. Shader craft

**Write one sentence first:** subject, light, material, movement, and what must stay quiet for the words. A shader without a subject becomes wallpaper.

**Order of work.** Coordinates, large shape, colour blocks, detail, material, light, air, grade. Finish each at low detail before the next; noise added early hides a weak composition.

**Coordinates.** `p = (gl_FragCoord.xy - .5*uRes) / min(uRes.x, uRes.y)` gives a circle that is round in every format, with the short side from -.5 to .5. Then check 16:9 and 9:16: a light source fixed for the wide frame often leaves the tall one. Express positions from the frame's half size, `ext = .5*uRes/min(uRes.x,uRes.y)`.

**Noise has roles.** Choose by what you imitate:

| Want | Use |
|---|---|
| Hills, slow drift, cloth | gradient noise, 2 to 4 octaves |
| Crests, veins, lightning | ridged: `1 - abs(n)` |
| Puffs, foam, smoke | billow: `abs(n)` |
| Cells, cracks, scales, pebbles | cellular distance |
| Ink, marble, liquid | domain warp: feed noise into the position of noise, 1 to 3 times |

- Rotate the domain between octaves, or the grid shows as a cross pattern.
- Drop octaves smaller than about two pixels. They cannot be seen, they flicker, and video compression pays for them.
- Use different noises for shape, colour and roughness. One noise for all three looks like a stain.
- Use an **integer hash**. `fract(sin(x)*43758.5)` gives different values on different graphics chips, and a film must render the same twice.

**Distance shapes (SDF).** Combine: union `min(a,b)`, cut `max(a,-b)`, outline `abs(d)-w`, round `d-r`. Smooth union melts shapes together; keep its radius smaller than the smallest detail or the detail is eaten. Edges: `smoothstep(px, -px, d)` with `px` near one pixel, or `fwidth(d)`. Call `fwidth` outside `if` branches. Always give `smoothstep` rising edges; the reversed form is undefined in the standard even if it seems to work: write `1. - smoothstep(a, b, x)`, or use the `ss()` of our library, which is defined both ways.

**Colour.** Convert picked colours to linear before mixing, encode once at the end. Red to green through sRGB passes a dead brown; in linear it stays light. Compress highlights gently (`c / (1. + .3*c)`) so bright areas keep their hue. End with one level of dither, or dark gradients show bands after H.264.

**Movement.** Everything that drifts at one speed looks like a sliding texture. Give each octave its own speed and direction. In a 4-second shot a background should travel less than a tenth of the frame; the words are the event.

**Safety.** Guard `sqrt` of negatives, `normalize` of zero, division by distance, `pow` of negatives. One NaN pixel becomes a black block after blur or bloom. No flashes of more than three per second over a large part of the frame.

## 4. Raymarching

Use `S.world` first: it already has places, materials, skies, lamps and signs. Write your own only for one abstract object or a volume, as in `liquidMetal` and `cloudFlight`.

- **Loop:** fixed cap (50 to 90 steps), leave when `d < .001*t`, leave at the far limit. A hit threshold that grows with distance saves steps where nobody can see.
- **Bound it.** Intersect a sphere or a slab first and march only inside. It is usually the largest saving.
- **Broken distances.** Displacement, twist and non-uniform scale make the function overestimate, and the ray jumps through the surface: holes and flicker. Multiply the step by .5 to .8, not the detail.
- **Repetition:** folding space with `mod` is free only if all copies are identical. If size or height varies, also test the neighbouring cell.
- **Normal:** four samples in a tetrahedron, with an epsilon that grows with distance.
- **Height fields:** `p.y - h(p.xz)` is not a true distance on steep ground. Shorten the step, then refine the hit with a few bisections.
- **Silhouettes** shimmer, since one ray per pixel has no antialiasing. Fade the last few degrees of grazing angle into the background, or average four rays for a hero still.

## 5. Materials, light, water, clouds, terrain

**Material = colour, roughness, and what it reflects.** Metals have no diffuse colour: their look is the room around them. A chrome ball in an empty scene is grey, so build the reflections first: one large soft box, one thin strip, a dark floor. Keep ordinary colours between about .05 and .7 in linear light; pure black and pure white leave light nothing to do.

**Light.**
1. One key with a clear direction. Name it in the brief ("low, from the left, late afternoon").
2. Fill from the sky, cooler and much weaker. Occlusion darkens the fill, not the key.
3. A rim only when the subject sinks into the ground.
4. Contact: a soft dark patch where things touch. Without it everything floats, and no other error is noticed as fast.
Warm key with cool fill is a reliable start; the reverse says night or unease. Fog takes the colour of the sky in that direction, or it looks like a grey sheet.

**Water.** Broad waves for the shape, small ones only in the normal, and flatten the small ones with distance or the horizon boils. Reflection grows at grazing angles (Fresnel): looking down you see the bottom, looking far you see the sky. Absorption removes red first, so shallow is pale green and deep is blue. Caustics are light gathered by the surface; `caustics` computes that gathering from the wave curvature and does not paint a net.

**Clouds and smoke.** March a bounded slab with 30 to 50 steps, one light sample per step, density from three to five octaves, extinction as `exp(-density*step)`. Stop when almost nothing passes. Offset the first step with a *fixed* hash per pixel, since a changing one crawls. Render at half resolution: clouds are soft and nobody sees it.

**Terrain.** Large masses first and few octaves; erosion is suggested by reducing detail where the slope is already steep. Put a known size in frame (a figure, a road, a house) or a mountain reads as a pebble.

## 6. 3D scene craft

**One subject, one light, one move.** Decide the last frame first, as it holds the words; then walk back to the start.

- **Lens says distance.** 18 to 28 mm: inside, large, a little heroic. 40 to 55: neutral. 85 and more: calm, selective, flat. Do not zoom because the frame is empty; move the camera or remove the emptiness.
- **Height says power.** Low makes a building an authority, eye height makes it a place, high makes it a plan.
- **Moves in `S.world`:** `push` for attention, `track` for a row, `crane` for a reveal, `orbit` for an object. Keep `amount` near 1. Ease the start only at the beginning of the film; a move that crosses a cut is linear.
- **Three depths:** something near and out of focus, the subject, something far and pale. Without the near layer a camera move looks like a zoom.
- **Night needs lamps.** A place without them is a black shape. Few warm pools with darkness between them beat an even glow.
- **Words in the place:** a `sign` receives reflections and hides behind columns; `S.front(world, near)` puts text between building and sky. Use one of them per film: that is the trick people remember.
- **Post.** Exposure first, then contrast, then colour. Bloom only on things that would really glow. Depth of field on the last shot or on a macro, not everywhere. Grain is for the whole film (`lens`), never per layer.
- **Movement with weight.** Wheels turn by distance / radius. Feet do not slide. A heavy thing starts late and stops late. Look at the frame before, during and after each impact.

**2.5D is often enough.** Six to ten flat layers with different `z`, one camera move, blur on the nearest: this gives most of the sensation of depth at the cost of type. Try it before `S.world`.

## 7. Drawn styles: helpers

These are the shorthand names in `library/animated.js`. Paste what you need into film.js.

```js
const on2 = t => Math.floor(t * 12) / 12;                         // twelve poses a second
const P01 = (t, a, b) => S.map(t, a, b);                          // 0..1 between two times, clamped
const len = path => path.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - path[i][0], q[1] - path[i][1]), 0);
const ink = (c, path, p) => {                                     // draw the first p of a polyline
  if (p <= 0) return; const L = len(path); c.save(); c.setLineDash([L * Math.min(1, p), L + 9]); c.beginPath();
  path.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.restore();
};
const along = (path, p) => {                                      // point and angle at p, for the object that leads the line
  let d = len(path) * p; for (let i = 1; i < path.length; i++) { const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l || i === path.length - 1) return { x: a[0] + (b[0] - a[0]) * Math.min(1, d / l), y: a[1] + (b[1] - a[1]) * Math.min(1, d / l), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; d -= l; }
};
const lowres = (c, w, h, sw, sh, fn) => {                         // big hard pixels
  const s = new OffscreenCanvas(sw, sh); fn(s.getContext('2d')); c.imageSmoothingEnabled = false; c.drawImage(s, 0, 0, w, h);
};
```

- **Objects on twos, camera on ones.** Handmade things step twelve times a second while the camera moves smoothly. If the camera steps too, it looks like a playback fault. Set `motionBlur: false` on these shots, or the shutter smears the steps away.
- **Line boil:** draw three versions with three seeds and change six times a second. One version is dead, a new one every frame is nervous.
- **Living characters:** breathing under 1%, a blink of about .13 s every 3 to 4 s with a different offset per person, eyes that arrive before the head, the head before the body.
- **Anticipation, action, rest.** About .2 s back, the action, then .3 to .6 s of nothing. The rest is what lets people laugh or understand.
- **Squash keeps volume:** when `sy` drops, `sx` grows by the inverse.
- **`static: true`** on every `S.draw` that does not change. A drawn texture repainted each frame can cost more than the rest of the shot.
- **Texture belongs to the object.** Paper grain that stays still while the paper moves shows the trick. Draw it inside the same layer.
- **A style is a rule, not a filter.** Write three prohibitions for each film (no gradients, only profile heads, one move at a time) and keep them to the last frame.

## 8. Maps and routes

Use a map when *where* explains *why*. If the place is only decoration, show the place.

**One continuous map.** Prefer one sheet and a moving camera to cuts between maps: people keep their orientation only while they can see the journey. Rhythm: fly, stop, name, draw, fly.

**Which map.**

| Story | Build |
|---|---|
| World scale, trade, reach | `kit.globe`, or an equirectangular image with great-circle lines |
| Countries and regions | flat image or public-domain borders in `S.draw` |
| A walk in a city | a drawn model city, declared as illustrative, or footage |
| Relief, effort, strategy | `topoLines` with a path on it |
| A process | a transit-style diagram; it is a list with a direction |

**Sources.** NASA Blue Marble and NASA GIBS images, and Natural Earth borders, are free to use; still credit them, and check the current terms on the source page. Map services and their tiles have conditions: do not record a commercial map. Global satellite mosaics are too coarse for a street, so change to footage before the picture breaks up.

**Projection and route** (equirectangular image of width `w`, height `w/2`):
```js
const at = (lon, lat, w) => [(lon + 180) / 360 * w, (90 - lat) / 180 * w / 2];
const arc = (A, B, n = 60) => {                                   // great circle between [lon,lat] pairs, for flights and trade
  const r = Math.PI / 180, v = ([o, a]) => [Math.cos(a * r) * Math.cos(o * r), Math.cos(a * r) * Math.sin(o * r), Math.sin(a * r)];
  const p = v(A), q = v(B), w = Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])) || 1e-6;
  return [...Array(n + 1)].map((_, i) => { const k = i / n, a = Math.sin((1 - k) * w) / Math.sin(w), b = Math.sin(k * w) / Math.sin(w), m = p.map((x, j) => x * a + q[j] * b); return [Math.atan2(m[1], m[0]) / r, Math.asin(m[2]) / r]; });
};
// route: arc(A, B).map(([lon, lat]) => at(lon, lat, w)), then ink() and along(). A line that crosses the 180 meridian must be cut in two.
```

**Craft.**
- Ships do not cross land: give sea routes waypoints by hand, and check every one on a real map.
- Under each bright line draw a wider dark one. It separates the route from any background.
- The object leads and the line follows. Rotate the object by the path angle.
- Light up a region when it is named. Subject about .9 opacity, context about .2, never more than five at once.
- Zoom in equal *ratios*, not equal steps: `zoom = Math.exp(S.lerp(Math.log(a), Math.log(b), k))`. A linear zoom races at the start and crawls at the end.
- Pins: a point, a stem and a card, on the side with free space. Check that cards do not cover the route.
- Never show the edge of the image. Choose the widest zoom first and buy resolution for the closest one.
- Borders are political. Follow the client's market, use neutral wording, and flag disputed areas to the user before you render.
- Distances and times on screen need a source, or the words "illustrative".

## 9. three.js, when you truly need it

Reasons that justify it: a real product model (`.glb`) that must turn precisely, a skinned character, many thousands of instances, transmission or clearcoat on a real shape. Everything else is cheaper and safer in our engine.

**Ask first.** It is a download. Say to the user: file names, source (the official three.js release), size, licence (MIT), and that it stays inside the project. Continue only after a yes. The model has its own licence: ask for it, too.

**Install as local files.** From one release, put the module build into `assets/`: `three.module.js`, and `three.core.js` beside it if the first file imports it (recent releases are split; read its first import line). The old global `three.min.js` no longer exists in current releases. Add-ons import from the bare name `'three'`, which a browser cannot resolve without an import map, so change that line in your local copy to the relative path. Keep the licence text with the files. Never load it from a network address: the film must render offline and the same next year.

This pattern follows from how `S.draw` and shaders work here, but it has not been run with a real three.js file, so test one still first:
```js
import * as THREE from './assets/three.module.js';
const gl = new THREE.WebGLRenderer({ canvas: new OffscreenCanvas(16, 16), antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.toneMapping = THREE.ACESFilmicToneMapping; gl.setPixelRatio(1);
const three = (scene, cam, pose, o = {}) => S.draw(S.W, S.H, (c, { t, u }) => {
  const w = c.canvas.width, h = c.canvas.height; gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  pose(t, u); gl.render(scene, cam); c.drawImage(gl.domElement, 0, 0, S.W, S.H);
}, o);
```

Rules that differ from a web page:
- **Time comes only from `t`.** No animation loop, no clock, no physics that depends on the previous frame. Baked animation: set the mixer to an absolute time.
- Load everything before returning the film (`await loader.loadAsync`), and render once so shaders compile before the first frame.
- Colour textures are sRGB; normal, roughness and metalness maps are not. The wrong setting is the usual cause of washed-out models.
- Metals need an environment to reflect. Build one from a few bright planes, or use an HDR file with a licence.
- The shadow camera covers a small box by default: fit it to the subject, then raise the normal bias slightly if stripes appear.
- Merge or instance repeated objects. Draw calls hurt before triangles do.
- One tone mapping only: with three.js filmic output, keep our `grade` light or `none`.

## 10. Budgets on an integrated GPU

Measured once on the development laptop (integrated graphics, 1920x1080, averages of two frames that include copying the picture back). Read them as proportions, not as promises:

| Milliseconds per 1080p frame | Shaders |
|---|---|
| 30 to 50 | `flutedGlass` `filmBurn` `liquidMetal` `rainOnGlass` `topoLines` `bokehLights` `paperTear` `caustics` |
| 55 to 80 | `heatHaze` `liquidGradient` `volumetricLight` `starField` `inkInWater` `marbledPaper` |
| about 145 | `silk` |
| about 230 | `cloudFlight`: `shaderLayer` draws it at half resolution by default |

4K has four times the pixels, so expect roughly four times the time. The first frame of each shader also pays for compiling, often close to a second. Then:
- Soft things (clouds, gradients, light, out-of-focus) at `res: .5`. Fine lines, dither and text-like edges at 1.
- Cost is pixels x steps x samples. Halving the resolution divides it by four; removing one octave does little.
- A very long single draw can make Windows reset the graphics driver. If one frame passes a second, lower `res` or the step count.
- Heavy `S.world` places cost seconds per 4K frame; `-World .7` halves it. Figures are in `references/engine.md`.
- Drafts always small. Do not polish at 4K what the user has not approved at 540p.

## 11. Debugging

Look at causes one at a time. Return, instead of the final colour: the distance as grey, the normal as `n*.5+.5`, a flat colour per material, the number of steps divided by the maximum, one mask. Then the light terms, one by one.

| You see | Likely cause |
|---|---|
| Black frame, no error | alpha 0, light behind the surface, or NaN: return a constant colour first |
| Compile error in line 1 | something before `#version 300 es`, even a line break |
| `int` and `float` errors | GLSL does not convert: `2.` not `2` |
| Holes, flicker on curved parts | step too long: scale it down |
| Bands in dark areas | no dither, or grade lifted too much |
| A crawling pattern after export | detail below two pixels, or noise that changes each frame |
| Different picture in draft and final | pixel numbers instead of `gl_FragCoord/uRes`, or a sine hash |
| Colours washed out | encoded twice; dark and muddy: never encoded |
| Fine in 16:9, empty in 9:16 | positions written for one frame shape |
| Halo around an overlay | alpha not premultiplied |

Method: `sheet -At` for three times and both formats, then one `still -Quality 4k`. Change one thing, look again. If three changes did not help, return to the last good version and question the composition.

## 12. Checks before you deliver

- Would the shot be better filmed? Ask again now that you see it.
- With the sound off and the words covered, is there still a subject?
- Is the brightest moment of the background behind the words? Move one of them.
- Contact, weight, direction of light: does anything float, slide or disagree?
- Is any style, map, figure or place claiming something that is not true?
- Can a stranger name the film the style was copied from? Then change the palette, the shapes and the type until only the mechanism remains.
- Does a second render of the same second give the same picture?

**Built from:** ideas studied and rewritten from gokayfem/shader-skills (MIT), CloudAI-X/threejs-skills (MIT), artemnovitckii/claude-animation-skills (MIT), bangtutorial/bang-motion (MIT), heygen-com/hyperframes (Apache-2.0) and nexu-io/html-video (Apache-2.0). The distance-field vocabulary of section 3 is common knowledge in the field and owes much to the published articles of Inigo Quilez. The shaders in `library/shaders.js` were written for CMO Studio; `marbledPaper` uses the ink-drop formula from Aubrey Jaffer's work on mathematical marbling.
