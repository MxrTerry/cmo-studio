<!-- 22 files of the open project `shader` in one, word for word, each after its FILE line. Do not read it whole: take the line number below and read from there. -->
<!-- INDEX
line 26: shader/LICENSE
line 49: shader/cinematic-shots.md
line 120: shader/composition-and-debugging.md
line 236: shader/forest-lod-temporal.md
line 296: shader/formula-code-couples-materials.md
line 1086: shader/formula-code-couples-sdf.md
line 1968: shader/formula-code-couples-terrain.md
line 2778: shader/formula-cookbook.md
line 3300: shader/frame-budgets.md
line 3415: shader/material-sampling.md
line 3436: shader/noise-use-cases.md
line 3746: shader/procedural-buildings.md
line 3870: shader/rendering-pipeline.md
line 4034: shader/research-studies.md
line 4130: shader/sdf-library-guide.md
line 4319: shader/shader-art-coding.md
line 4456: shader/shader-workflow.md
line 4566: shader/subject-routing.md
line 4710: shader/terrain-production.md
line 4836: shader/vegetation-habitats.md
line 4849: shader/water-quality.md
line 5013: shader/world-rendering.md
-->
<!-- FILE: shader/LICENSE -->
MIT License

Copyright (c) 2026 gokayfem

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

<!-- FILE: shader/cinematic-shots.md -->
# Cinematic shots and GPU rendering

Use this guide when a shader looks convincing in a still but breaks down as the camera or subject moves. Start with the user's target. A Shadertoy image pass must work with its declared inputs. An installed skill can propose extra passes for a capable host, but a single-pass deliverable must remain playable on its own.

## Contents

- [Stage the action](#stage-the-action)
- [Six motion tests](#six-motion-tests)
- [Make the surface explain the light](#make-the-surface-explain-the-light)
- [Choose work by lifetime](#choose-work-by-lifetime)
- [Measure and verify](#measure-and-verify)

## Stage the action

Save a frame before the event, the instant the subject changes state and a frame showing the consequence. Render them with fixed exposure. View the silhouette at thumbnail size, then the contact or highlight at delivery size. If the action is hard to read in depth and material IDs, fix placement or timing first.

- **Scale and lens.** Pick a physical unit. Set field of view with `fovToFocal`. Move the camera to change the relationship between foreground and background. For [thinLensRay](not-included), use the focus target's positive forward depth, `dot(target - ro, cam[2])`. Start each aperture sample from the original camera position because the helper moves its input origin.
- **Framing.** Project extreme points such as antennae, a wing tip or a spray arc with `temporalProjectUV`. Check positive depth before interpreting UVs. Inspect intermediate positions through the shutter, including the fastest reversal. A clean center frame can still have a clipped blur trail.
- **Contact.** Track a point on each contacting surface. During a planted interval, measure normal separation and relative tangential drift in the moving support's frame. Mark the release time. If a foot slides with the camera still, inspect the pose and support mappings before adjusting shadows.
- **Exposure time.** Sample a pose, camera, lens and moving light at consistent times. Compare the projected path of the fastest feature with the spacing between shutter samples. Use more temporal samples or analytic swept coverage if it breaks into dots. Never sample another shot across a cut. For a loop, compare velocity as well as position on either side of the seam.

## Six motion tests

These examples come from procedural films. Apply the physical relationship to a new subject. The tests can be run with simple masks before building expensive materials.

| Film | Relationship to preserve | Failure to look for |
|---|---|---|
| After Rain | Plant feet on the curved fern. Let the support rebound on release. Give the hindwing its own twist and recovery. | Step through the downstroke. Check the feet, wing clearance and shadow at the same sample time. |
| Crosswind | Advance a body along a curve while holding its loaded span against sand. Carry scales on the body and leave pressure marks on the bed. | Freeze the camera and follow a scale against a grain. A released track should remain fixed as the animal advances. |
| New Earth | Drive spray, steam, ripples and the reflected plume from one impact position and time. Carry the cooling crust with the molten surface. | Check one frame before and after contact. Follow a foreground crest through the reflected light. |
| Winter Mail | Derive rolling angle from signed travel divided by wheel radius. Solve the rod endpoint from the crank position, guide axis and fixed length. | Check rod length over a full revolution. A tilted camera can disguise a sliding wheel. |
| Umbra | Launch fragments from the visible fissure. Use a shared acceleration for debris and a consistent light direction for the ring gap and terrain shadow. | Track an isolated glint across several frames. Check that small rocks sit on the actual triangulated surface. |
| First Song | Keep skin markings in rest coordinates. Deform the visible body and shadow together. Move the eyelid over the curved cornea. | Move the camera across the eye. The reflected scene should shift over the recessed iris while pigment stays attached. |

## Make the surface explain the light

**Eyes and fine structures.** Match the anatomy. Compound eyes need facet orientation and coverage. A vertebrate eye needs a curved wet exterior, a recessed iris, lids with thickness and occlusion at the rim. Rotate the view or light independently to expose painted catchlights. Give silhouette hairs and ridges actual coverage. For unresolved scales, blend toward average coverage and roughness using `projectedErrorPx`. Compute derivatives in uniform control flow before cell selection or wrapping.

**Clear water.** Turn off fine noise. Build the broad shape and its shading normal from the same wave phase. [waterWaveD](not-included) returns height, both horizontal derivatives and the Laplacian. Pass a world-space footprint in meters. Use `fresnelDielectric` with the incident and transmitted media in the correct order. Check total internal reflection before using a refracted direction. Apply `beerTransmittance` over the path inside the medium. For a drop, trace the exit interface too. Test whether nearby details move through the bead as the viewing angle changes. See [water quality](water-quality.md).

**Smoke, steam and ice.** Intersect the volume bounds, clamp the far distance to the nearest solid on the same ray and skip empty intervals. [volumeStep](not-included) accepts a source per unit length and handles the zero-extinction limit. Validate any early transmittance cutoff against hot emission behind dense smoke. Render the light and density separately when a plume looks like a uniform glow.

**Color.** Keep the template's established resolve order. The [standard AA path](rendering-pipeline.md) tone maps each spatial sample, averages and encodes once. In a custom film renderer, accumulate scene-linear shutter and lens radiance before the display transform. Document any change of order. Highlights can differ even with identical exposure.

## Choose work by lifetime

First decide what changes the result. Compare a reused pass against a version computed at every sample of the same exposure.

| Lifetime | Candidate work | Invalidation or test |
|---|---|---|
| Asset or seed | Generate a surface atlas, static mesh or spatial hierarchy once. Use instanced draws for repeated geometry. | Key by generator version, parameters, scale and seed. Retain offscreen shadow casters. |
| Frame | Share a slowly varying light field or remote grove over shutter samples. | Check fast light changes and parallax. The After Rain grove could be shared while the nearby wing and fern needed fresh poses. |
| View or pass | Reduce resolution on smooth scattering before changing silhouette resolution. | First Song used quarter width and height for its native water column, giving one ray per 16 output pixels. Inspect depth edges after reconstruction. |
| Secondary reflection | Reuse density and lighting, then integrate from the reflected viewpoint. | New Earth kept visible steam at UHD and used a 1600 × 900 reflection with 800 × 450 steam. Test bright crests and newly visible areas. |
| Ray or hit | Hoist ray-invariant setup. Evaluate expensive attributes after finding a winner. | Preserve displacement, coverage, IDs and all runners-up that affect bevels or blends. |

**Distance bounds.** Respect `@exact`, `@bound` and `@approx`. Extend culling bounds for motion, deformation and smooth blending. If a compact polynomial smooth minimum has radius `k`, a candidate can be skipped only when its lower bound clears the blend region and any secondary query. Preserve signed thresholds when squaring distances. Profile large per-fragment arrays against keeping only the required winners and recomputing cheap sites. [raymarchRefined](not-included) can refine a bracketed crossing. It cannot recover a thin wall stepped over entirely.

**Feedback.** Use separate read and write textures. Specify pass order, formats, filtering, clear values and the first valid frame. Reproject the previous deformed point. Reject out-of-bounds UVs, changed depth and changed feature IDs with the [temporal helpers](not-included). A reflection may need a virtual hit. Compare with history disabled and inspect newly revealed pixels. Reset or replay state on a cut, seek, resize or context restore. See the [reed example](not-included) and [shimmer diagnostics](forest-lod-temporal.md).

**WebGL2 player.** Cache programs and locations. Reuse buffers and framebuffers. Where available, poll [parallel compile completion](https://developer.mozilla.org/en-US/docs/Web/API/KHR_parallel_shader_compile) before checking link status. Verify [float renderability](https://developer.mozilla.org/en-US/docs/Web/API/EXT_color_buffer_float) and framebuffer completeness for the chosen format. Test filtering and blending separately. Keep CPU readback outside playback. Bound outstanding frames with fences and poll later. For sound, sample the playback clock. Pause hidden work and change live resolution only after sustained misses or sustained headroom. See [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).

**Optional custom hosts.** WebGL2 can update a grid by drawing to alternating textures. If the requested runtime supports [WebGPU](https://www.w3.org/TR/webgpu/) or Metal, consider compute for shared volumes, geometry generation or visibility lists. Check device limits and resource formats. Include transfers, synchronization and fallback behavior in the comparison. Keep the portable deliverable intact. Porting alone establishes no performance gain.

## Measure and verify

1. Use [paired measurements](frame-budgets.md) with one GPU workload at a time. Lock resolution, exposure, seed, quality, camera and history. Separate cold compilation from warm draws. For [WebGL2 elapsed queries](https://registry.khronos.org/webgl/extensions/EXT_disjoint_timer_query_webgl2/), poll availability later, discard samples affected by disjoint events and convert nanoseconds to milliseconds. Label draw plus synchronous readback as wall time.
2. Compare the worst crop, the full frame and a short sequence at normal speed. Check a second angle and a reset. Inspect floating-point output for non-finite values before encoding. Report the renderer string, buffer dimensions, sample count, median, p95 and visible regression. Keep a speed-only change when the gain repeats and the image survives.
3. For an offline film, key cached shots on source dependencies, settings, seeds and frame ranges. Decode the final export. Verify frame timestamps, joins, color tags and audio sync. Check the same critical motion after compression. Keep films, timing logs and review sheets outside the installed skill.

<!-- FILE: shader/composition-and-debugging.md -->
# Composition and Debugging

## Contents

- [Composition Rules for Procedural Shaders](#composition-rules-for-procedural-shaders)
- [Debugging Ritual](#debugging-ritual)
- [Formula Verification From Visual Sources](#formula-verification-from-visual-sources)
- [Common Failure Modes](#common-failure-modes)
- [Quality Passes](#quality-passes)
- [Response Pattern](#response-pattern)

## Composition Rules for Procedural Shaders

Make the image readable before making it detailed:

- Use one dominant silhouette or value mass.
- Reserve high contrast for the focal area.
- Separate foreground, midground, and background by value and saturation.
- Use atmosphere, scale, and texture frequency to show depth.
- Let repeated elements vary in size, color, angle, or phase.
- Keep large forms stable; animate small details unless the scene is about motion.

For bilateral organic carrier scenes (characters, creatures, faces, figurines):

- Establish dominant/secondary lobe proportions first.
- Use symmetry only as a starting point; break it with pose, anisotropic strands, shell layers, or expression parameters.
- Detail focal bilateral features more than distant or peripheral shapes.
- Use material contrast to separate subsurface, woven, filament, metallic, accumulation, or prop materials.

For heightfield scenes (landscapes, dunes, oceans):

- Build the heightfield silhouette first.
- Place the sun and horizon early.
- Use distance fog before adding tiny density-field details.
- Use instance/material IDs for variation but keep clump structure coherent.

For constructed objects (buildings, machines, tiled and modular props):

- Define the base primitive and repetition system.
- Keep local coordinates and cell IDs available for color variation.
- Add seams, interstitial fields, bevels, or edge wear after the major tiling reads correctly.

## Debugging Ritual

When a shader fails visually, inspect fields instead of guessing. Every shader in this pack declares
`#define DEBUG_MODE 0` (Shadertoy has no custom uniforms) and uses one numbering:

| Mode | Shows | Library helper | Look for |
|---|---|---|---|
| 0 | final render | | |
| 1 | distance field / contours (2D slice through a 3D scene) | `debugDistance(d)` | wrong signs, kinked blends, bad scale |
| 2 | normals | `debugNormal(n)` | seams, noise, flipped faces |
| 3 | material / cell ids | `debugIdColor(id)` | lost ids, repetition errors |
| 4 | step count or depth | `debugHeat(steps / maxSteps)` | overshooting fields, wasted steps |
| 5 | masks / density | grayscale or RGB-packed masks | hard edges, noisy masks |
| 6 | lighting terms | key, fill, specular in R, G, B | missing shadows, AO on the sun |

Order of inspection: coordinates, raw field, ids, normals, steps, lighting terms, then re-enable composition in
layers. Do not debug a full shaded image when the broken term can be displayed directly.

## Formula Verification From Visual Sources

When learning from a video, screenshot, or visual derivation, sample more than the final frame:

- Early frames reveal the primitive and coordinate system.
- Middle frames reveal IDs, local coordinates, repetition, and masking.
- Late frames reveal material, lighting, and detail breakup.
- Final frames often reveal temporal polish: subtle camera drift, procedural background blur, atmospheric motion, or tiny pose changes.
- Top-ranked code/formula frames often overrepresent final code, so also inspect chronological sheets.

Record the verified formula families, not copied source. For each family, capture:

- visual stage,
- coordinate space,
- scalar/vector field,
- IDs retained,
- visible debug output,
- final material/rendering use.

This prevents the common mistake of remembering the final image but missing the controllable formulas that built it.

## Common Failure Modes

- Aspect distortion: coordinates divide by `iResolution.x` and `iResolution.y` inconsistently.
- Dead noise: high-frequency noise is added before the large form works.
- Mushy SDFs: smooth unions use a radius larger than the feature scale.
- Lost material IDs: geometry distance and material assignment are separated incorrectly.
- Shadow acne: epsilon is too small or not scaled by hit distance.
- Flat composition: all objects have similar value and saturation.
- Expensive loops: nested fbm inside raymarching inside shadow calls.
- Temporal shimmer: noise or thresholds change abruptly with time or distance.

## Quality Passes

Run these passes in order:

- Shape pass: show only silhouettes and major masks.
- Value pass: convert mentally to grayscale; focal contrast should survive.
- Material pass: each material should be identifiable under simple light.
- Light pass: key direction, fill, shadow softness, and rim are deliberate.
- Atmosphere pass: distance, scale, and depth are clear.
- Motion pass: animation has stable phase and loops if requested.
- Performance pass: reduce octaves, step counts, shadow calls, and repeated map evaluations.

## Response Pattern

When presenting a shader, include:

- What the shader renders.
- The complete code or the precise patch.
- Debug controls or intermediate fields.
- Tuning knobs.
- Performance notes if raymarching, fbm, shadows, or volumetrics are involved.
- Whether it was compile-checked (`scripts/glsl_tools.py check`), and how.

<!-- FILE: shader/forest-lod-temporal.md -->
# Forest LOD and temporal shimmer diagnostics

Benchmarking tree representations requires generating one seeded tree as both an exact 3D triangle mesh and a GPU-baked multi-view atlas, sharing lighting, sun, sky, and root-anchored wind across bands, and measuring shimmer separately from disocclusion. Open `multipass/forest-lod/` in `gallery/studies.html` to compare `all-mesh`, `upright-cards`, `parallax-impostors`, and `lod-2band`.

## Contents

- [Dual representation from one seed](#dual-representation-from-one-seed)
- [Parallax impostor marching](#parallax-impostor-marching)
- [Two-band LOD and shared wind](#two-band-lod-and-shared-wind)
- [Motion-compensated shimmer and disocclusion](#motion-compensated-shimmer-and-disocclusion)

## Dual representation from one seed

Generate the canonical tree once per seed with root at `(0, 0, 0)` and normalized height `[0, 1]`. Store trunk, articulated boughs, and needle clusters with vertex normals, vertex AO, material ID (`0` wood, `1` foliage), translucency thickness, and root-anchored wind weights.

Bake the exact GPU mesh into an `8 × 8` full-sphere octahedral atlas (`64` views at `128 × 128` texels = `1024 × 1024`):
- **Albedo + coverage (`RGBA8`)**: `linearToSrgb` base albedo and binary silhouette alpha (`4,194,304` bytes).
- **Normal + AO (`RGBA8`)**: object-space normal and baked vertex AO (`4,194,304` bytes).
- **Depth + material (`RGBA16F`)**: orthographic signed depth `dot(p - center, viewDir) / radius` in `[-1, 1]`, material ID, and thickness (`8,388,608` bytes).

Total steady-state atlas footprint is `16,777,216` bytes (`16.00 MiB`). Using `NEAREST` filtering on depth avoids smearing empty sky depth across branch silhouettes.

## Parallax impostor marching

Rasterize an instanced bounding box expanded slightly for wind sway (`cullFace(FRONT)` so rays entering the box remain valid). Transform the camera ray into canonical un-rotated tree space, intersect the box with `iBox`, and encode the view direction into octahedral grid coordinates to select the nearest atlas slice from the enclosing octahedral triangle.

March the selected view across the box interval in canonical coordinates:

```glsl
// Sample orthographic slice depth at a ray position and test against a thin surface shell.
bool impostorShellHit(float rayDepthNorm, float atlasDepthNorm, float atlasCov, float shellWidth) {
    return atlasCov > 0.5 && rayDepthNorm <= atlasDepthNorm && rayDepthNorm >= atlasDepthNorm - shellWidth;
}
```

When the ray crosses into a view's shell (`shellWidth` around `0.15` in normalized radius units), refine the hit with five binary-search steps, perform a coverage-weighted `2 × 2` filter for albedo and normal within the tile, and write `gl_FragDepth` from the reconstructed world hit so impostors intersect terrain slopes and adjacent 3D meshes accurately.

By contrast, an `upright-cards` baseline rotates a single front slice around Y to face the camera without depth offset or view blending, exposing silhouette error and luminance shimmer under vertical or lateral camera motion.

## Two-band LOD and shared wind

Select near 3D meshes versus far parallax impostors per instance using `projectedErrorPx` from `glsl/camera.glsl`:

```glsl
// Partition tree instances by projected geometric detail error in screen pixels.
bool useNearTreeMesh(float treeScale, float forwardDepth, float focal, float imageHeight, float thresholdPx) {
    float detailErrorWorld = 0.024 * treeScale;
    return projectedErrorPx(detailErrorWorld, forwardDepth, focal, imageHeight) >= thresholdPx;
}
```

Apply the same root-anchored macro bend (`pow(yNorm, 1.45)`) in canonical space to both the 3D mesh vertices and the ray coordinates inside the parallax impostor march so crowns sway together across the LOD boundary. Evaluate `shadeForestSurface` identically on mesh, impostor, upright card, and terrain fragments with warm backlit foliage translucency and aerial fog.

## Motion-compensated shimmer and disocclusion

To distinguish temporal flicker from legitimate camera parallax, output each fragment's previous-frame deformed world position (`prevWorldPos`) and representation ID (`0` sky, `1` terrain, `2` mesh, `3` impostor, `4` card). Reproject `prevWorldPos` with the previous frame's view-projection matrix, reject out-of-bounds UVs, sky/foreground mismatches, or depth discontinuities (`abs(prevDepth - expectedPrevDist) > 0.10 * expectedPrevDist + 0.45`), and compute `abs(curLum - prevLum)` only on mutually visible pixels.

Use the viewer's deterministic fixture paths (`still`, `strafe`, `wind-only`, `disocclusion`, `cut`) and diagnostic modes (`0` final, `1` silhouette/coverage, `2` world normals, `3` LOD band, `4` luminance shimmer error, `5` disocclusion mask) to inspect failing frames before tuning thresholds or adding a coarser canopy band.

<!-- FILE: shader/formula-code-couples-materials.md -->
# Formula-Code Couples: Materials, Color, Composition, and Polish

Use this file when the task needs equation-to-code translation for color ramps, masks, material layering, lighting, antialiasing, composition overlays, texture-like detail, or final polish.

Each couple has:

- Equation: the compact mathematical idea.
- GLSL: an original Shadertoy-friendly implementation.
- Visual result: what should appear when the formula is correct.
- Debug view: the simplest way to inspect it.

## Contents

- [1. Smoothstep Mask](#1-smoothstep-mask)
- [2. Derivative Antialiasing](#2-derivative-antialiasing)
- [3. Fill Mask From SDF](#3-fill-mask-from-sdf)
- [4. Stroke Mask From SDF](#4-stroke-mask-from-sdf)
- [5. Cosine Palette](#5-cosine-palette)
- [6. Warm Light, Cool Shadow](#6-warm-light-cool-shadow)
- [7. Fresnel Rim](#7-fresnel-rim)
- [8. Normal-View Localized Warmth Mask](#8-normal-view-localized-warmth-mask)
- [9. Sparse Stochastic Spot Field](#9-sparse-stochastic-spot-field)
- [10. Radial-Cell ID Albedo Variation](#10-radial-cell-id-albedo-variation)
- [11. Local Cell Grain](#11-local-cell-grain)
- [12. Interstitial Boundary Mask](#12-interstitial-boundary-mask)
- [13. Material Lambda Mix](#13-material-lambda-mix)
- [14. Multi-Material Weighted Sum](#14-multi-material-weighted-sum)
- [15. Edge Wear](#15-edge-wear)
- [16. Dirt or Stain Gravity Bias](#16-dirt-or-stain-gravity-bias)
- [17. Specular Lobe](#17-specular-lobe)
- [18. Radial Chromatic Ring Field](#18-radial-chromatic-ring-field)
- [19. Composition Thirds Overlay](#19-composition-thirds-overlay)
- [20. Golden Ratio Overlay](#20-golden-ratio-overlay)
- [21. Tonemap](#21-tonemap)
- [22. Linear to sRGB](#22-linear-to-srgb)
- [23. Dithering](#23-dithering)
- [24. Slow Procedural Motion](#24-slow-procedural-motion)
- [25. Looping Time Phase](#25-looping-time-phase)
- [26. Temporal Aperture Pulse Mask](#26-temporal-aperture-pulse-mask)
- [27. Background Blur Weight](#27-background-blur-weight)
- [28. Material Debug Router](#28-material-debug-router)

Names here describe geometry, not subjects, so the formulas stay reusable. `subject-routing.md` maps them to subjects (for example, "bilobed carrier" is a head or torso). Helpers such as `sdEllipsoid`, `smin`, `hash12` and `fbm` come from `glsl/` and are verified there.

## 1. Smoothstep Mask

Equation:

```text
m = S(a, b, x)
```

GLSL:

```glsl
float softMask(float a, float b, float x) {
    return smoothstep(a, b, x);
}
```

Visual result:

A soft transition from black to white. This is the base for almost every controllable material boundary.

Debug view:

```glsl
fragColor = vec4(vec3(softMask(a, b, x)), 1.0);
```

## 2. Derivative Antialiasing

Equation:

```text
w = fwidth(x)
m = smoothstep(edge - w, edge + w, x)
```

GLSL:

```glsl
float aaStep(float edge, float x) {
    float w = fwidth(x);
    return smoothstep(edge - w, edge + w, x);
}
```

Visual result:

Sharp analytic masks become clean instead of stair-stepped.

Debug view:

Compare `step(edge, x)` and `aaStep(edge, x)` side by side.

## 3. Fill Mask From SDF

Equation:

```text
fill = smoothstep(w, -w, d)
```

GLSL:

```glsl
float sdfFill(float d) {
    float w = fwidth(d);
    return smoothstep(w, -w, d);
}
```

Visual result:

A filled 2D shape with antialiased edges.

Debug view:

Show `vec3(sdfFill(d))`.

## 4. Stroke Mask From SDF

Equation:

```text
stroke = smoothstep(width+w, width-w, |d|)
```

GLSL:

```glsl
float sdfStroke(float d, float width) {
    float w = fwidth(d);
    return smoothstep(width + w, width - w, abs(d));
}
```

Visual result:

A clean outline or ring around a shape.

Debug view:

Show stroke alone before compositing.

## 5. Cosine Palette

Equation:

```text
color(t) = a + b cos(2pi(c t + d))
```

GLSL:

```glsl
vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) {
    return a + b*cos(6.2831853*(c*t + d));
}
```

Visual result:

Smooth repeating color harmonies useful for abstract shaders, heatmaps, irises, skies, and debug colors.

Debug view:

Render `palette(uv.x, ...)` as a horizontal strip.

## 6. Warm Light, Cool Shadow

Equation:

```text
color = albedo * (ambient + diffuse * warm) + shadowTint * (1-diffuse)
```

GLSL:

```glsl
vec3 warmCoolDiffuse(vec3 albedo, vec3 n, vec3 l) {
    float ndl = max(dot(n, l), 0.0);
    vec3 warm = vec3(1.08, 0.92, 0.72);
    vec3 cool = vec3(0.35, 0.45, 0.70);
    return albedo * (0.18*cool + ndl*warm);
}
```

Visual result:

Objects feel lit by sunlight rather than gray diffuse light.

Debug view:

Show `vec3(ndl)` and then the warm/cool shaded output.

## 7. Fresnel Rim

Equation:

```text
F = (1 + dot(n, rd))^p
```

GLSL:

```glsl
float fresnelRim(vec3 n, vec3 rd, float power) {
    return pow(clamp(1.0 + dot(n, rd), 0.0, 1.0), power);
}
```

Visual result:

A soft rim highlight near silhouettes, useful for subsurface, waxy, crystalline, reflective, or stylized material regions.

Debug view:

Show rim as grayscale; it should hug the silhouette.

## 8. Normal-View Localized Warmth Mask

Equation:

```text
mask = regionMask * max(dot(n, -view), 0)^p
```

GLSL:

```glsl
float normalViewWarmth(vec3 n, vec3 viewDir, float regionMask) {
    float facing = pow(clamp(dot(n, -viewDir), 0.0, 1.0), 2.0);
    return regionMask * facing;
}
```

Visual result:

Soft localized warmth on selected convex material regions.

Debug view:

Show the localized warmth mask over a neutral albedo.

## 9. Sparse Stochastic Spot Field

Equation:

```text
cell = floor(uv N)
q = fract(uv N)-1/2
spot = exp(-k ||q||^2 / r)
spot *= step(threshold, hash(cell))
```

GLSL:

```glsl
float sparseSpotField(vec2 uv) {
    vec2 cell = floor(uv*25.0);
    vec2 q = fract(uv*25.0) - 0.5;
    float r = 0.08 + 0.12*hash12(cell);
    float spot = exp(-24.0*dot(q, q) / r);
    return spot * step(0.78, hash12(cell + 19.1));
}
```

Visual result:

Sparse stochastic spots on a mapped surface. They should appear only inside a deliberate region mask.

Debug view:

Show sparse spots as black dots on white before material mixing.

## 10. Radial-Cell ID Albedo Variation

Equation:

```text
color = mix(C1, C2, hash(id))
```

GLSL:

```glsl
vec3 cellIdAlbedo(vec2 id) {
    float h = hash12(id);
    return mix(vec3(0.42, 0.10, 0.06), vec3(0.86, 0.28, 0.14), h);
}
```

Visual result:

Individual modular cells vary in albedo while remaining one material family.

Debug view:

Render cell IDs as colors before lighting.

## 11. Local Cell Grain

Equation:

```text
grain = fbm(localUV * frequency + seed)
color *= a + b grain
```

GLSL:

```glsl
vec3 applyCellGrain(vec3 color, vec2 localUv, vec2 id) {
    float seed = 13.0*hash12(id);
    float grain = fbm(localUv*18.0 + seed, 4);
    return color * (0.78 + 0.32*grain);
}
```

Visual result:

Rough local-coordinate detail that stays attached to each modular cell.

Debug view:

Show grain only in local coordinates. If it swims or crosses interstitial boundaries, the coordinate space is wrong.

## 12. Interstitial Boundary Mask

Equation:

```text
mask = smoothstep(edge0, edge1, distanceFromMortar)
```

GLSL:

```glsl
float interstitialToCellMask(float distFromInterstitial) {
    return smoothstep(0.02, 0.08, distFromInterstitial);
}
```

Visual result:

Clean transition from an interstitial material to a cell material.

Debug view:

Show the mask as grayscale; the interstitial field should be continuous.

## 13. Material Lambda Mix

Equation:

```text
C = C0(1-lambda) + C1 lambda
```

GLSL:

```glsl
vec3 lambdaMix(vec3 a, vec3 b, float lambda) {
    return mix(a, b, clamp(lambda, 0.0, 1.0));
}
```

Visual result:

Any material blend becomes inspectable through one scalar control.

Debug view:

Always show `lambda` alone first.

## 14. Multi-Material Weighted Sum

Equation:

```text
C = sum_i w_i C_i / sum_i w_i
```

GLSL:

```glsl
vec3 weightedMaterial(vec3 c0, vec3 c1, vec3 c2, vec3 w) {
    w = max(w, vec3(0.0));
    return (c0*w.x + c1*w.y + c2*w.z) / max(0.001, w.x + w.y + w.z);
}
```

Visual result:

Three-channel material blends remain normalized and controllable.

Debug view:

Show `w` as RGB.

## 15. Edge Wear

Equation:

```text
wear = smoothstep(a, b, abs(distanceToEdge))
```

GLSL:

```glsl
float edgeWear(float bevelDistance, float noiseValue) {
    float edge = smoothstep(0.0, 0.08, bevelDistance);
    return clamp((1.0 - edge) + 0.25*noiseValue, 0.0, 1.0);
}
```

Visual result:

Lighter worn edges on any beveled or high-contact material.

Debug view:

Show wear mask before using it in albedo or roughness.

## 16. Dirt or Stain Gravity Bias

Equation:

```text
stain = noise(worldXZ) * smoothstep(top, bottom, y)
```

GLSL:

```glsl
float verticalStain(vec3 p) {
    float flow = (1.0 - smoothstep(-0.4, 0.7, p.y));
    float breakup = fbm(vec2(p.x*1.7, p.z*1.7), 4);
    return flow * smoothstep(0.35, 0.8, breakup);
}
```

Visual result:

Weathering, moss, or grime collects downward rather than randomly everywhere.

Debug view:

Show stain as a mask over a neutral material.

## 17. Specular Lobe

Equation:

```text
spec = max(dot(reflect(-l,n), -rd), 0)^shininess
```

GLSL:

```glsl
float specularLobe(vec3 n, vec3 l, vec3 rd, float shininess) {
    vec3 r = reflect(-l, n);
    return pow(max(dot(r, -rd), 0.0), shininess);
}
```

Visual result:

Controlled highlights on glossy, wet, polished, crystalline, or reflective material regions.

Debug view:

Show specular alone. If it covers the whole object, shininess is too low or normals are wrong.

## 18. Radial Chromatic Ring Field

Equation:

```text
r = ||uv||
a = atan(y,x)
iris = palette(r + noise(a,r))
```

GLSL:

```glsl
vec3 radialRingColor(vec2 uv) {
    float r = length(uv);
    float a = atan(uv.y, uv.x);
    float fibers = 0.5 + 0.5*sin(34.0*a + 8.0*fbm(vec2(r*5.0, a), 4));
    vec3 inner = vec3(0.16, 0.08, 0.03);
    vec3 outer = vec3(0.55, 0.32, 0.12);
    vec3 col = mix(inner, outer, smoothstep(0.08, 0.45, r));
    col += 0.18*fibers*(1.0 - smoothstep(0.35, 0.48, r));
    return col;
}
```

Visual result:

Radial chromatic detail with an inner disk and outer ring.

Debug view:

Render the radial ring field in 2D before mapping it onto a surface.

## 19. Composition Thirds Overlay

Equation:

```text
line = smoothstep(width, 0, |uv.x - k|)
```

GLSL:

```glsl
float lineAt(float x, float k, float w) {
    return smoothstep(w, 0.0, abs(x - k));
}

vec3 thirdsOverlay(vec2 uv, vec3 col) {
    float l = 0.0;
    l = max(l, lineAt(uv.x, -1.0/3.0, 0.006));
    l = max(l, lineAt(uv.x,  1.0/3.0, 0.006));
    l = max(l, lineAt(uv.y, -1.0/3.0, 0.006));
    l = max(l, lineAt(uv.y,  1.0/3.0, 0.006));
    return mix(col, vec3(1.0, 0.85, 0.1), 0.5*l);
}
```

Visual result:

Temporary composition guides to place focal objects and horizon.

Debug view:

Use only during composition, then remove or gate behind a debug constant.

## 20. Golden Ratio Overlay

Equation:

```text
phi^-1 = 0.618...
```

GLSL:

```glsl
vec3 goldenOverlay(vec2 uv, vec3 col) {
    float g = 0.6180339;
    float l = 0.0;
    l = max(l, lineAt(uv.x, -g, 0.005));
    l = max(l, lineAt(uv.x,  g, 0.005));
    l = max(l, lineAt(uv.y, -g, 0.005));
    l = max(l, lineAt(uv.y,  g, 0.005));
    return mix(col, vec3(0.2, 0.9, 1.0), 0.45*l);
}
```

Visual result:

Subtle framing guides for dominant silhouettes, horizons, and focal masses.

Debug view:

Toggle with `#define DEBUG_COMPOSITION 1`.

## 21. Tonemap

Equation:

```text
display = T(exposure * hdr)       T = AgX (default), Khronos Neutral (palette-faithful), ACES (filmic contrast)
```

GLSL: use `glsl/tonemap.glsl`. Every tonemapper there takes linear HDR and returns linear [0,1]. `x / (1 + x)`
looks grey (1.0 maps to 0.5) and shifts hue in highlights; avoid it for finished work.

```glsl
vec3 finishColor(vec3 hdr, float exposure) {
    return tonemapAgX(hdr * exposure);
}
```

Visual result:

Suns, glows and specular highlights roll off smoothly toward white instead of clipping to flat saturated blobs.

Debug view:

Render a horizontal HDR ramp `vec3(exp2(uv.x * 12.0 - 8.0))` through each tonemapper and compare the shoulders.

## 22. Linear to sRGB

Equation:

```text
srgb = 12.92 c                      for c <= 0.0031308
srgb = 1.055 c^(1/2.4) - 0.055      otherwise
```

GLSL: `linearToSrgb` (and the inverse `srgbToLinear`) from `glsl/color.glsl`. `pow(c, 1/2.2)` is visibly wrong near
black: linear 0.001 encodes to 0.013 with the exact curve but 0.043 with gamma 2.2, which lifts and fogs shadows.

```glsl
vec3 encodeOutput(vec3 linearColor) { return linearToSrgb(linearColor); }
```

Visual result:

Correct mid-tones and clean shadows. Apply exactly once, after tonemapping and after averaging AA samples.

Debug view:

A linear ramp `vec3(uv.x)` encoded once should look perceptually even; encoded twice it looks washed out.

## 23. Dithering

Equation:

```text
encoded += (u1 + u2 - 1) / 255        triangular PDF, +-1 LSB, added after encoding
```

GLSL: `ditherTPDF(fragCoord, iFrame)` from `glsl/post.glsl`.

```glsl
vec3 finalPixel(vec3 hdr, float exposure, vec2 fragCoord) {
    return linearToSrgb(tonemapAgX(hdr * exposure)) + ditherTPDF(fragCoord, iFrame);
}
```

Visual result:

Smooth skies, fog and vignettes with no banding and no visible noise.

Debug view:

Multiply the dither by 32 to see its pattern; it should be fine, even grain with no structure.

## 24. Slow Procedural Motion

Equation:

```text
offset(t) = A (noise(wt + seed) - 1/2)
```

GLSL:

```glsl
float slowNoise(float t, float seed) {
    return fbm(vec2(0.13*t, seed), 4);
}

vec3 subtleCameraOffset(float t) {
    return 0.01*vec3(
        slowNoise(t, 1.0) - 0.5,
        slowNoise(t, 2.0) - 0.5,
        slowNoise(t, 3.0) - 0.5
    );
}
```

Visual result:

Camera or subject breathes subtly. Motion should feel alive, not unstable.

Debug view:

Print/plot the offset mentally: it should be low amplitude and low frequency.

## 25. Looping Time Phase

Equation:

```text
phase = 2pi fract(t / duration)
```

GLSL:

```glsl
float loopPhase(float t, float duration) {
    return 6.2831853 * fract(t / duration);
}
```

Visual result:

Reusable loop control for periodic field motion, aperture changes, flow, or camera orbit.

Debug view:

Animate `sin(phase)` and confirm it loops without a jump.

## 26. Temporal Aperture Pulse Mask

Equation:

```text
blink = smooth pulse over phase
```

GLSL:

```glsl
float aperturePulseAmount(float t) {
    float ph = fract(t / 4.0);
    float close = smoothstep(0.02, 0.05, ph);
    float open = smoothstep(0.11, 0.16, ph);
    return close * (1.0 - open);
}
```

Visual result:

A parameter closes briefly and reopens, useful for any aperture-like animated feature.

Debug view:

Show aperture openness as a number or mask before driving geometry.

## 27. Background Blur Weight

Equation:

```text
color' = sum_i w_i color(uv + offset_i) / sum_i w_i
```

GLSL:

```glsl
vec3 tinyBlur(sampler2D tex, vec2 uv, vec2 px) {
    vec3 c = vec3(0.0);
    float wsum = 0.0;
    for (int i = -2; i <= 2; i++) {
        float w = 1.0 - abs(float(i))/3.0;
        c += w * texture(tex, uv + px*float(i)).rgb;
        wsum += w;
    }
    return c / wsum;
}
```

Visual result:

Soft background or post-effect blur when texture input is available. For pure procedural scenes, use distance/fog instead.

Debug view:

Compare blurred and original background side by side.

## 28. Material Debug Router

Equation:

```text
debugMode selects scalar/vector field
```

GLSL:

```glsl
vec3 debugMaterialRouter(int mode, vec3 col, vec3 n, float mat, float depth, float mask) {
    if (mode == 1) return 0.5 + 0.5*n;
    if (mode == 2) return vec3(fract(mat*0.37), fract(mat*0.61), fract(mat*0.83));
    if (mode == 3) return vec3(depth * 0.03);
    if (mode == 4) return vec3(mask);
    return col;
}
```

Visual result:

A shader that can be inspected without rewriting code.

Debug view:

This is itself the debug view; keep it cheap and removable.

<!-- FILE: shader/formula-code-couples-sdf.md -->
# Formula-Code Couples: Implicit Geometry and SDF Operators

Use this file when the task needs equation-to-code translation for implicit primitives, smooth composition, local coordinate transforms, modular radial structures, bilateral feature fields, anisotropic strand fields, shell intersections, or mathematical sculpting.

Each couple has:

- Equation: the compact mathematical idea.
- GLSL: an original Shadertoy-friendly implementation.
- Visual result: what should appear when the formula is correct.
- Debug view: the simplest way to inspect it.

## Contents

- [1. Sphere SDF](#1-sphere-sdf)
- [2. Ellipsoid Approximation](#2-ellipsoid-approximation)
- [3. Box SDF](#3-box-sdf)
- [4. Rounded Box](#4-rounded-box)
- [5. Capsule](#5-capsule)
- [6. Torus and Tube](#6-torus-and-tube)
- [7. Hard Boolean Operations](#7-hard-boolean-operations)
- [8. Polynomial Smooth Minimum](#8-polynomial-smooth-minimum)
- [9. Smooth Subtraction](#9-smooth-subtraction)
- [10. Local Transform Before Evaluation](#10-local-transform-before-evaluation)
- [11. Mirror Symmetry With Later Breakage](#11-mirror-symmetry-with-later-breakage)
- [12. Contour Debug for Distance Fields](#12-contour-debug-for-distance-fields)
- [13. Cylindrical Sector Coordinates](#13-cylindrical-sector-coordinates)
- [14. Radial Row-Cell Local Space](#14-radial-row-cell-local-space)
- [15. Modular Rectangular Cell SDF](#15-modular-rectangular-cell-sdf)
- [16. Continuous Interstitial Radial Shell](#16-continuous-interstitial-radial-shell)
- [17. Bilobed Organic Carrier](#17-bilobed-organic-carrier)
- [18. Paired Concavity Carve](#18-paired-concavity-carve)
- [19. Parametric Arc Aperture Curve](#19-parametric-arc-aperture-curve)
- [20. Soft Parametric Groove](#20-soft-parametric-groove)
- [21. Anisotropic Strand Tube Perturbation](#21-anisotropic-strand-tube-perturbation)
- [22. Ellipsoidal Shell Clipped by Half-Space](#22-ellipsoidal-shell-clipped-by-half-space)
- [23. Fabric Micro-Displacement](#23-fabric-micro-displacement)
- [24. Cone SDF for Trees and Props](#24-cone-sdf-for-trees-and-props)
- [25. Repeated Conical Field (Neighbor-Checked)](#25-repeated-conical-field-neighbor-checked)
- [26. SDF Scene Return With Material ID](#26-sdf-scene-return-with-material-id)

Names here describe geometry, not subjects, so the formulas stay reusable. `subject-routing.md` maps them to subjects (for example, "bilobed carrier" is a head or torso). Helpers such as `sdEllipsoid`, `smin`, `hash12` and `fbm` come from `glsl/` and are verified there.

## 1. Sphere SDF

Equation:

```text
d(p) = ||p|| - r        (translate first: d(p - c) for a sphere centered at c)
```

GLSL:

```glsl
float sdSphere(vec3 p, float r) { return length(p) - r; }
```

Visual result:

A perfectly round volume. Normal debug should show a smooth radial rainbow with no seams.

Debug view:

```glsl
vec3 debugSphere(vec3 p) {
    float d = sdSphere(p, 1.0);
    return vec3(0.5 + 0.5*cos(80.0*d));
}
```

## 2. Ellipsoid Approximation

Equation:

```text
k0 = ||p / r||
k1 = ||p / r^2||
d(p) = k0(k0 - 1) / k1
```

GLSL:

```glsl
float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    if (k1 < 1e-8) return -min(r.x, min(r.y, r.z));
    return k0 * (k0 - 1.0) / k1;
}
```

Visual result:

A soft stretched sphere suitable for any anisotropic lobe, capsule-like mass, soft shell, ovoid inclusion, or rounded protrusion.

Debug view:

```glsl
vec3 debugEllipsoid(vec3 p) {
    float d = sdEllipsoid(p, vec3(0.7, 1.0, 0.55));
    return mix(vec3(fract(16.0*d)), vec3(1.0, 0.25, 0.1), (1.0 - smoothstep(0.0, 0.02, abs(d))));
}
```

## 3. Box SDF

Equation:

```text
q = abs(p) - b
d(p) = ||max(q, 0)|| + min(max(qx, qy, qz), 0)
```

GLSL:

```glsl
float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
}
```

Visual result:

A rectangular implicit solid with correct exterior edge distances and negative inside distance.

Debug view:

```glsl
vec3 debugBox(vec3 p) {
    float d = sdBox(p, vec3(0.8, 0.25, 0.35));
    return vec3((1.0 - smoothstep(-0.02, 0.08, d)));
}
```

## 4. Rounded Box

Equation:

```text
d_round(p) = d_box(p, b - r) - r
```

GLSL:

```glsl
float sdRoundBox(vec3 p, vec3 b, float r) {
    vec3 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
```

Visual result:

A rectangular implicit solid with bevel-like soft edges. Use when a hard-edged element needs a finite edge radius.

Debug view:

```glsl
vec3 debugRoundBox(vec3 p) {
    float d = sdRoundBox(p, vec3(0.8, 0.25, 0.35), 0.05);
    return vec3(0.5 + 0.5*cos(70.0*d));
}
```

## 5. Capsule

Equation:

```text
h = clamp(dot(p-a, b-a) / dot(b-a, b-a), 0, 1)
d(p) = ||p - a - h(b-a)|| - r
```

GLSL:

```glsl
float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
}
```

Visual result:

A swept segment with rounded endpoints. Use for any path-aligned tube, connector, appendage, rail, filament, or strap-like element.

Debug view:

```glsl
vec3 debugCapsule(vec3 p) {
    float d = sdCapsule(p, vec3(-0.6, 0.0, 0.0), vec3(0.6, 0.3, 0.0), 0.12);
    return mix(vec3(0.1), vec3(0.9), (1.0 - smoothstep(-0.03, 0.03, d)));
}
```

## 6. Torus and Tube

Equation:

```text
q = ( ||p_xz|| - R, p_y )
d(p) = ||q|| - r
```

GLSL:

```glsl
float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xz) - t.x, p.y);
    return length(q) - t.y;
}
```

Visual result:

A ring or continuous circular tube. Useful for any annular rim, orbital band, circular seam, or toroidal connector.

Debug view:

```glsl
vec3 debugTorus(vec3 p) {
    float d = sdTorus(p, vec2(0.8, 0.08));
    return vec3((1.0 - smoothstep(-0.02, 0.04, d)));
}
```

## 7. Hard Boolean Operations

Equation:

```text
union:        min(a, b)
intersection: max(a, b)
subtraction:  max(a, -b)
```

GLSL:

```glsl
float opUnion(float a, float b) { return min(a, b); }
float opIntersect(float a, float b) { return max(a, b); }
float opSubtract(float a, float b) { return max(a, -b); }
```

Visual result:

Hard manufactured seams, crisp cuts, sockets, holes, and intersections.

Debug view:

```glsl
vec3 debugBoolean(float a, float b) {
    float d = opSubtract(a, b);
    return vec3(0.5 + 0.5*cos(90.0*d));
}
```

## 8. Polynomial Smooth Minimum

Equation:

```text
h = clamp(1/2 + (b-a)/(2k), 0, 1)
smin(a,b,k) = mix(b,a,h) - k h(1-h)
```

GLSL:

```glsl
float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0);
    return mix(b, a, h) - k*h*(1.0 - h);
}
```

Visual result:

Two implicit primitives merge into one continuous differentiable-looking surface. Use for organic unions, soft accumulations, and clay-like blends.

Debug view:

```glsl
vec3 debugSmin(vec3 p) {
    float a = sdSphere(p - vec3(-0.35, 0.0, 0.0), 0.55);
    float b = sdSphere(p - vec3( 0.35, 0.0, 0.0), 0.55);
    float d = smin(a, b, 0.35);
    return vec3(0.5 + 0.5*cos(70.0*d));
}
```

## 9. Smooth Subtraction

Equation:

```text
smax(a, b, k)           = -smin(-a, -b, k)
smoothSubtract(a, b, k) = smax(a, -b, k)        (a with b carved out)
```

GLSL:

```glsl
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float smoothSubtract(float a, float b, float k) { return smax(a, -b, k); }
```

Visual result:

A soft subtractive depression, groove, socket, seam, indentation, or eroded cut.

Debug view:

```glsl
vec3 debugSmoothSub(vec3 p) {
    float carrier = sdEllipsoid(p, vec3(0.7, 0.95, 0.55));
    float socket = sdSphere(p - vec3(0.25, 0.2, -0.45), 0.28);
    float d = smoothSubtract(carrier, socket, 0.12);
    return vec3(0.5 + 0.5*cos(85.0*d));
}
```

## 10. Local Transform Before Evaluation

Equation:

```text
q = R^-1 (p - c) / s
d_world(p) = s d_local(q)
```

GLSL:

```glsl
mat2 rot2(float a) {
    vec2 cs = normalize(vec2(cos(a), sin(a)));
    return mat2(cs.x, cs.y, -cs.y, cs.x);
}

float posedEllipsoid(vec3 p, vec3 c, vec3 r, float yaw) {
    vec3 q = p - c;
    q.xz = rot2(yaw) * q.xz;   // rot2(a) * v rotates v counter-clockwise by a
    return sdEllipsoid(q, r);
}
```

Visual result:

The object moves, rotates, or poses without complicating the primitive formula. Use this for any local feature, modular cell, tilted lobe, leaning instance, or shell component.

Debug view:

```glsl
vec3 debugLocalTransform(vec3 p) {
    float d = posedEllipsoid(p, vec3(0.0), vec3(0.45, 0.8, 0.35), 0.45);
    return vec3((1.0 - smoothstep(-0.02, 0.05, d)));
}
```

## 11. Mirror Symmetry With Later Breakage

Equation:

```text
q_x = |p_x|
```

GLSL:

```glsl
vec3 mirrorX(vec3 p) {
    p.x = abs(p.x);
    return p;
}
```

Visual result:

Symmetric paired features or bilateral ornamentation. Add small ID-based offsets afterward to avoid a dead mirrored look.

Debug view:

```glsl
vec3 debugMirror(vec3 p) {
    vec3 q = mirrorX(p);
    float d = sdSphere(q - vec3(0.32, 0.15, 0.0), 0.15);
    return vec3((1.0 - smoothstep(-0.01, 0.03, d)));
}
```

## 12. Contour Debug for Distance Fields

Equation:

```text
bands(d) = 1/2 + 1/2 cos(w d)
surface(d) = smoothstep(e, 0, |d|)
```

GLSL:

```glsl
vec3 contourDebug(float d) {
    float bands = 0.5 + 0.5*cos(80.0*d);
    float surface = (1.0 - smoothstep(0.0, 0.02, abs(d)));
    return mix(vec3(bands), vec3(1.0, 0.35, 0.1), surface);
}
```

Visual result:

Evenly spaced lines around clean SDFs. Kinks, pinches, and uneven spacing reveal bad blending, wrong scale, or non-distance operations.

Debug view:

Use this directly as the material color while building geometry.

## 13. Cylindrical Sector Coordinates

Equation:

```text
a = atan(z, x)
r = ||(x,z)||
u = a / 2pi * N
id = floor(u)
local = fract(u) - 1/2
```

GLSL:

```glsl
vec3 cylindricalSector(vec3 p, float sectors, out float sectorId) {
    float a = atan(p.z, p.x);
    float r = length(p.xz);
    float u = a / 6.2831853 * sectors;
    sectorId = floor(u);
    float localAngle = fract(u) - 0.5;
    return vec3(localAngle, p.y, r);
}
```

Visual result:

The scene splits into repeated radial slices. Each slice has a stable ID for color or structural variation.

Debug view:

```glsl
vec3 debugSector(vec3 p) {
    float id;
    vec3 q = cylindricalSector(p, 12.0, id);
    return vec3(fract(id*0.17), fract(id*0.37), fract(id*0.61)) * (1.0 - smoothstep(0.0, 0.48, abs(q.x)));
}
```

## 14. Radial Row-Cell Local Space

Equation:

```text
row = floor(y / H)
u = a / 2pi * N + 0.5 mod(row, 2)
sector = floor(u)
local = (fract(u)-1/2, fract(y/H)-1/2, r-R)
```

GLSL:

```glsl
vec3 radialRowCellSpace(vec3 p, float sectors, float rowHeight, float radius, out vec2 id) {
    float row = floor(p.y / rowHeight);
    float stagger = 0.5 * mod(row, 2.0);
    float a = atan(p.z, p.x);
    float u = a / 6.2831853 * sectors + stagger;
    float sector = floor(u);
    id = vec2(sector, row);
    float lu = fract(u) - 0.5;
    float lv = fract(p.y / rowHeight) - 0.5;
    float lr = length(p.xz) - radius;
    return vec3(lu, lv, lr);
}
```

Visual result:

Staggered modular cells wrapping around a cylinder. If the equation is correct, alternate rows shift by half a cell while the underlying radial shell remains aligned.

Debug view:

```glsl
vec3 debugBrickIds(vec3 p) {
    vec2 id;
    vec3 q = radialRowCellSpace(p, 16.0, 0.22, 1.0, id);
    float mask = step(abs(q.x), 0.45) * step(abs(q.y), 0.42);
    return mask * vec3(fract(id.x*0.13), fract(id.y*0.19), fract(dot(id, vec2(0.07, 0.11))));
}
```

## 15. Modular Rectangular Cell SDF

Equation:

```text
d_cell = sdBox((lu, lv, lr), (W, H, D))
```

GLSL:

```glsl
float sdRadialCell(vec3 p, out vec2 id) {
    vec3 q = radialRowCellSpace(p, 16.0, 0.22, 1.0, id);
    q.x *= 0.75; // angular width correction
    return sdRoundBox(q, vec3(0.32, 0.085, 0.08), 0.018);
}
```

Visual result:

Individual rectangular modules on a cylindrical lattice. Without material variation, the structure should already read from silhouette and gaps.

Debug view:

```glsl
vec3 debugBrickSdf(vec3 p) {
    vec2 id;
    float d = sdRadialCell(p, id);
    return contourDebug(d);
}
```

## 16. Continuous Interstitial Radial Shell

Equation:

```text
d_shell = | ||p_xz|| - R | - thickness
d_interstitial = max(d_shell, vertical/radial trim)
```

GLSL:

```glsl
float sdInterstitialShell(vec3 p, float radius, float thickness) {
    float shell = abs(length(p.xz) - radius) - thickness;
    float heightTrim = abs(p.y - 0.8) - 1.1;
    return max(shell, heightTrim);
}
```

Visual result:

The interstitial shell reads as one continuous binding/support field behind and between modular cells, not as disconnected filler rectangles.

Debug view:

```glsl
vec3 debugMortar(vec3 p) {
    float d = sdInterstitialShell(p, 1.0, 0.025);
    return vec3(0.35, 0.34, 0.31) * (1.0 - smoothstep(-0.01, 0.03, d));
}
```

## 17. Bilobed Organic Carrier

Equation:

```text
d = smin( ellipsoid_lobe_a, ellipsoid_lobe_b, k )
```

GLSL:

```glsl
float sdBilobedCarrier(vec3 p) {
    float upperLobe = sdEllipsoid(p - vec3(0.0, 0.18, 0.0), vec3(0.54, 0.68, 0.46));
    float lowerLobe = sdEllipsoid(p - vec3(0.0, -0.28, 0.02), vec3(0.42, 0.36, 0.38));
    return smin(upperLobe, lowerLobe, 0.22);
}
```

Visual result:

A two-lobe organic carrier: one dominant lobe and one secondary lobe blended into a continuous surface.

Debug view:

```glsl
vec3 debugHeadBase(vec3 p) {
    return contourDebug(sdBilobedCarrier(p));
}
```

## 18. Paired Concavity Carve

Equation:

```text
d = smoothSubtract(carrier, ellipsoid_concavity, k)
```

GLSL:

```glsl
float carvePairedConcavity(float carrierD, vec3 p, float side) {
    vec3 q = p - vec3(0.22*side, 0.12, -0.36);
    q.x *= 1.25;
    float concavity = sdEllipsoid(q, vec3(0.18, 0.11, 0.12));
    return smoothSubtract(carrierD, concavity, 0.08);
}
```

Visual result:

Soft paired concavities in a carrier surface. In lighting, each depression should read before any secondary inset element is added.

Debug view:

Render the carrier field as contour bands before and after applying the carve.

## 19. Parametric Arc Aperture Curve

Equation:

```text
r(x) = open (1 - x^2) (4x^3 - 9x^2 + 6x - 1)
```

GLSL:

```glsl
float apertureCurve(float x, float open) {
    float base = max(0.0, 1.0 - x*x);
    float expression = 4.0*x*x*x - 9.0*x*x + 6.0*x - 1.0;
    return open * base * expression;
}

float apertureMask(vec2 uv, float open) {
    float y = apertureCurve(uv.x, open);
    return (1.0 - smoothstep(0.0, 0.025, abs(uv.y - y)));
}
```

Visual result:

Curved aperture bands with controllable openness and asymmetry. This is better than a circular line when the feature needs expressive deformation.

Debug view:

```glsl
vec3 debugEyelid(vec2 uv) {
    return vec3(apertureMask(uv, 0.18));
}
```

## 20. Soft Parametric Groove

Equation:

```text
d_line = |y - f(x)| - width(x)
mask = smoothstep(e, 0, d_line)
```

GLSL:

```glsl
float softGrooveCurve(vec2 uv) {
    float center = -0.04 + 0.06*uv.x*uv.x;
    float width = 0.018 * (1.0 - smoothstep(0.05, 0.55, abs(uv.x)));
    return abs(uv.y - center) - width;
}

float softGrooveMask(vec2 uv) {
    float d = softGrooveCurve(uv);
    return (1.0 - smoothstep(-0.005, 0.02, d));
}
```

Visual result:

A soft curved groove that can be shaded darker inside and tinted around its border.

Debug view:

Show `softGrooveMask` as grayscale on the local coordinate plane.

## 21. Anisotropic Strand Tube Perturbation

Equation:

```text
q' = q + A1 cos(w1 y + phi_id) + A2 sin(w2 y + psi_id)
```

GLSL:

```glsl
vec3 strandPerturbationSpace(vec3 q, float id) {
    float phase = 6.2831853 * hash12(vec2(id, 4.0));
    q.x += 0.025*cos(23.0*q.y + phase);
    q.z += 0.020*sin(23.0*q.y + phase);
    q.xz += 0.008*vec2(cos(91.0*q.y), sin(87.0*q.y));
    return q;
}

float sdPerturbedStrandSegment(vec3 p, vec3 a, vec3 b, float r, float id) {
    vec3 q = strandPerturbationSpace(p, id);
    return sdCapsule(q, a, b, r);
}
```

Visual result:

A strand-like tube that feels woven or fibrous rather than perfectly cylindrical. Use multiple nearby tubes with alternating phase.

Debug view:

Display strand IDs as color before adding the final anisotropic material.

## 22. Ellipsoidal Shell Clipped by Half-Space

Equation:

```text
d = max(sdEllipsoid(p, r), sdPlane(p, n, h))
```

GLSL:

```glsl
float sdPlane(vec3 p, vec3 n, float h) { return dot(p, n) + h; }   // n must be unit length

float sdClippedEllipsoidShell(vec3 p) {
    float shell = abs(sdEllipsoid(p, vec3(0.72, 0.86, 0.55))) - 0.045;
    float halfSpaceCut = sdPlane(p, vec3(0.0, 0.0, -1.0), -0.42);
    return max(shell, -halfSpaceCut);
}
```

Visual result:

A shell-like surface with a half-space opening or clipped front.

Debug view:

Use material IDs: one color for the carrier, one for the shell, one for the cut/inside.

## 23. Fabric Micro-Displacement

Equation:

```text
d' = d + A sin(wx x) sin(wy y)
```

GLSL:

```glsl
float fabricDisplace(float d, vec3 p) {
    float weave = sin(91.0*p.x) * sin(87.0*p.y);
    float broad = 0.5 + 0.5*sin(7.0*p.y + 2.0*sin(3.0*p.x));
    return d + 0.0035*weave + 0.01*broad;
}
```

Visual result:

Fine fabric or knitted texture that perturbs highlights. Keep amplitude tiny or the cloth silhouette becomes noisy.
High-frequency displacement raises the field's Lipschitz constant (here about 1 + 0.0035 * 91, plus the broad term), so march
with `stepScale` around 0.7 when it is applied.

Debug view:

Show the displacement field as `0.5 + 20.0*(dPrime - d)`.

## 24. Cone SDF for Trees and Props

Equation:

```text
trapezoid in (radius, height):  base disk radius r at y = 0, apex at y = h
d = min(distance to the slanted side segment, distance to the base cap), negative only when inside both
```

GLSL: use `sdCone(p, h, r)` (and `sdCappedCone` for frustums) from `glsl/sdf3d.glsl`. They are exact, including the
base cap. Older shortcuts that clamp y and measure horizontally report every point under the base as "inside" and the
whole interior as 0, which breaks shadows, AO and smooth blends.

```glsl
float sdEvergreen(vec3 p) {
    float tiers = sdCone(p - vec3(0.0, 0.35, 0.0), 0.9, 0.42);
    tiers = smin(tiers, sdCone(p - vec3(0.0, 0.75, 0.0), 0.75, 0.32), 0.05);
    float trunk = sdCylinder(p - vec3(0.0, 0.2, 0.0), 0.2, 0.06);
    return min(tiers, trunk);
}
```

Visual result:

Evergreen silhouettes, roofs, spikes, stylized mountains and cone props with clean contact shadows.

Debug view:

Contour bands on a vertical slice: lines must wrap the base cap, not run straight down below it.

## 25. Repeated Conical Field (Neighbor-Checked)

Equation:

```text
cell = floor(xz / s + 1/2)
d = min over the 2x2 cells nearest p of cone_cell(p - s * cell)
```

When every cell holds a different instance (random height, radius or offset), the nearest surface may belong to a
neighbor cell, so evaluating only the current cell overestimates the distance and the march punches holes. Check
the current cell and the neighbors on the side p leans toward (4 evaluations in 2D).

GLSL:

```glsl
float sdConeForest(vec3 p, float spacing) {
    vec2 id = floor(p.xz / spacing + 0.5);
    vec2 side = sign(p.xz - spacing * id);
    float d = 1e10;
    for (int j = 0; j < 2; j++)
    for (int i = 0; i < 2; i++) {
        vec2 cell = id + vec2(float(i), float(j)) * side;
        vec2 center = spacing * cell;
        float h = mix(0.8, 1.6, hash12(cell));
        float r = mix(0.22, 0.38, hash12(cell + vec2(17.0, 5.0)));
        d = min(d, sdCone(vec3(p.x - center.x, p.y, p.z - center.y), h, r));
    }
    return d;
}
```

Visual result:

A field of repeated conical primitives. Variation should be visible in height and radius, but the set should still
read as one coherent mass, with no missing slivers at cell borders.

Debug view:

Render `hash12(cell)` as color to verify variation is stable in world space, and the step-count heat map to verify
no ray stalls at cell borders.

## 26. SDF Scene Return With Material ID

Equation:

```text
scene(p) = (min_i d_i(p), id of the argmin)
```

GLSL: pack (distance, material id) into a `vec2`. This is the library's scene contract (`vec2 map(vec3 p)`), and it
avoids structs. WebGL rejects `?:` on structs, so a struct-based `pick(a, b)` with a ternary does not compile on
Shadertoy.

```glsl
vec2 opUnionId(vec2 a, vec2 b) { return (b.x < a.x) ? b : a; }   // ternary on vec2 is fine

vec2 map(vec3 p) {
    vec2 res = vec2(p.y + 1.0, 0.0);                                       // ground
    res = opUnionId(res, vec2(sdBilobedCarrier(p), 1.0));
    res = opUnionId(res, vec2(sdClippedEllipsoidShell(p - vec3(0.0, 0.02, 0.0)), 2.0));
    res = opUnionId(res, vec2(sdConeForest(p - vec3(0.0, -1.0, 4.0), 1.1), 3.0));
    return res;
}
```

Visual result:

The closest surface wins and carries a material ID. This is the backbone for readable raymarched scenes and plugs
directly into `raymarch`, `calcNormal`, `softShadow` and `calcAO` from `glsl/raymarch.glsl`.

Debug view:

`debugIdColor(res.y)` from `glsl/debug.glsl`.

<!-- FILE: shader/formula-code-couples-terrain.md -->
# Formula-Code Couples: Heightfields, Density Fields, and Atmosphere

Use this file when the task needs equation-to-code translation for heightfield synthesis, stratified material fields, instanced density fields, accumulation masks, atmosphere, coverage fields, and heightfield rendering.

Each couple has:

- Equation: the compact mathematical idea.
- GLSL: an original Shadertoy-friendly implementation.
- Visual result: what should appear when the formula is correct.
- Debug view: the simplest way to inspect it.

## Contents

- [1. Smooth Cell Interpolation](#1-smooth-cell-interpolation)
- [2. Quintic Interpolation for Better Normals](#2-quintic-interpolation-for-better-normals)
- [3. Polynomial Patch Terrain](#3-polynomial-patch-terrain)
- [4. Rotated Octave Matrix](#4-rotated-octave-matrix)
- [5. Base Shape Plus Detail](#5-base-shape-plus-detail)
- [6. Heightfield Normal](#6-heightfield-normal)
- [7. Heightfield Ray March](#7-heightfield-ray-march)
- [8. Diffuse Terrain Lighting](#8-diffuse-terrain-lighting)
- [9. Heightfield Self Shadow](#9-heightfield-self-shadow)
- [10. Slope Mask](#10-slope-mask)
- [11. Altitude Mask](#11-altitude-mask)
- [12. Stratified Three-Channel Material Mix](#12-stratified-three-channel-material-mix)
- [13. Atmospheric Fog](#13-atmospheric-fog)
- [14. Height Fog](#14-height-fog)
- [15. Sky Gradient](#15-sky-gradient)
- [16. Atmospheric Coverage Field](#16-atmospheric-coverage-field)
- [17. Coverage Horizon Fade](#17-coverage-horizon-fade)
- [18. Directional Coverage Lighting](#18-directional-coverage-lighting)
- [19. Instance Placement Grid](#19-instance-placement-grid)
- [20. Instance Suitability Field](#20-instance-suitability-field)
- [21. Volumetric Clump Density](#21-volumetric-clump-density)
- [22. Upward-Facing Accumulation Mask](#22-upward-facing-accumulation-mask)
- [23. Layered Sinusoidal Ridge](#23-layered-sinusoidal-ridge)
- [24. Curvilinear Basin/Path Mask](#24-curvilinear-basinpath-mask)
- [25. Distance-Based Detail Reduction](#25-distance-based-detail-reduction)
- [26. Complete Terrain Shade Skeleton](#26-complete-terrain-shade-skeleton)

Names here describe geometry, not subjects, so the formulas stay reusable. `subject-routing.md` maps them to subjects (for example, "bilobed carrier" is a head or torso). Helpers such as `sdEllipsoid`, `smin`, `hash12` and `fbm` come from `glsl/` and are verified there.

## 1. Smooth Cell Interpolation

Equation:

```text
i = floor(p)
f = fract(p)
s(f) = f^2(3 - 2f) or f^3(6f^2 - 15f + 10)
h = bilerp(h00, h10, h01, h11, s)
```

GLSL:

`hash12` is the integer PCG hash from `glsl/hash.glsl` (bit-exact on every GPU; no sine).

```glsl
float smoothCell(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 s = f*f*(3.0 - 2.0*f);
    float h00 = hash12(i + vec2(0.0, 0.0));
    float h10 = hash12(i + vec2(1.0, 0.0));
    float h01 = hash12(i + vec2(0.0, 1.0));
    float h11 = hash12(i + vec2(1.0, 1.0));
    return mix(mix(h00, h10, s.x), mix(h01, h11, s.x), s.y);
}
```

Visual result:

A smooth quilt of hills. No hard cell borders, but the cell structure may still be visible at low frequency.

Debug view:

```glsl
vec3 debugSmoothCell(vec2 p) {
    return vec3(smoothCell(p));
}
```

## 2. Quintic Interpolation for Better Normals

Equation:

```text
s(f) = f^3( f(6f - 15) + 10 )
```

GLSL:

```glsl
vec2 quintic(vec2 f) {
    return f*f*f*(f*(f*6.0 - 15.0) + 10.0);
}

float smoothCellQuintic(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 s = quintic(f);
    float h00 = hash12(i + vec2(0.0, 0.0));
    float h10 = hash12(i + vec2(1.0, 0.0));
    float h01 = hash12(i + vec2(0.0, 1.0));
    float h11 = hash12(i + vec2(1.0, 1.0));
    return mix(mix(h00, h10, s.x), mix(h01, h11, s.x), s.y);
}
```

Visual result:

Smoother heightfield lighting near cell borders. Normals should not show obvious seams.

Debug view:

Show normals from finite differences; seams mean interpolation or sampling is wrong.

## 3. Polynomial Patch Terrain

Equation:

```text
f_ij(x,z) = a + bx + cz + d xz + e x^2 + f z^2 + ...
```

GLSL:

```glsl
float patchPoly(vec2 f, vec4 coeffA, vec4 coeffB) {
    float x = f.x;
    float z = f.y;
    return coeffA.x
         + coeffA.y*x
         + coeffA.z*z
         + coeffA.w*x*z
         + coeffB.x*x*x
         + coeffB.y*z*z
         + coeffB.z*x*x*z
         + coeffB.w*x*z*z;
}
```

Visual result:

A cell-local scalar surface that can make ridges, basins, and slopes with more control than simple value noise.

Debug view:

Show one patch in isolation as a height color before layering many cells.

## 4. Rotated Octave Matrix

Equation:

```text
F(p) = sum_n a_n N(M^n p)
a_n = 2^-n
```

GLSL:

```glsl
float fbmTerrain(vec2 p) {
    mat2 m = mat2(0.8, -0.6, 0.6, 0.8) * 2.03;
    float h = 0.0;
    float a = 0.55;
    for (int i = 0; i < 7; i++) {
        h += a * smoothCellQuintic(p);
        p = m * p + 17.3;
        a *= 0.5;
    }
    return h;
}
```

Visual result:

Fractal mountain detail with fewer grid-aligned artifacts. Large forms remain if a separate base shape is added.

Debug view:

```glsl
vec3 debugOctaves(vec2 p) {
    return vec3(fbmTerrain(p));
}
```

## 5. Base Shape Plus Detail

Equation:

```text
h(p) = H_base(p) + A_detail F(p)
```

GLSL:

```glsl
float terrainHeight(vec2 p) {
    float ridge = 0.9*exp(-0.18*abs(p.x + 0.35*p.y));
    float basin = -0.55*exp(-0.08*dot(p - vec2(1.5, -2.0), p - vec2(1.5, -2.0)));
    float detail = fbmTerrain(p*0.45);
    return ridge + basin + 0.38*detail;
}
```

Visual result:

Readable low-frequency height composition with fractal detail. The field should not become an even noisy blanket.

Debug view:

Show `ridge + basin` alone, then `detail` alone, then the combined height.

## 6. Heightfield Normal

Equation:

```text
n = normalize( (-dh/dx, eps, -dh/dz) )
```

GLSL:

```glsl
vec3 terrainNormal(vec2 p) {
    float e = 0.02;
    float h = terrainHeight(p);
    float hx = terrainHeight(p + vec2(e, 0.0)) - h;
    float hz = terrainHeight(p + vec2(0.0, e)) - h;
    return normalize(vec3(-hx, e, -hz));
}
```

Visual result:

The heightfield responds to light as a continuous surface. Steep ridges and basins should be visible under diffuse light.

Debug view:

```glsl
vec3 debugTerrainNormal(vec2 p) {
    return 0.5 + 0.5*terrainNormal(p);
}
```

## 7. Heightfield Ray March

Equation:

```text
find t where ro_y + t rd_y = h(ro_xz + t rd_xz)
```

GLSL:

```glsl
float marchTerrain(vec3 ro, vec3 rd) {
    float t = 0.0;
    float lastDiff = 0.0;
    for (int i = 0; i < 180; i++) {
        vec3 p = ro + rd*t;
        float diff = p.y - terrainHeight(p.xz);
        if (diff < 0.0) {
            float lo = t - max(0.02, 0.5*lastDiff);
            float hi = t;
            for (int j = 0; j < 5; j++) {
                float mid = 0.5*(lo + hi);
                vec3 mp = ro + rd*mid;
                if (mp.y > terrainHeight(mp.xz)) lo = mid; else hi = mid;
            }
            return hi;
        }
        lastDiff = diff;
        t += max(0.03, 0.35*diff);
        if (t > 220.0) break;
    }
    return -1.0;
}
```

Visual result:

A heightfield surface rendered from a camera without polygon geometry.

Debug view:

Show hit distance as fog-like grayscale; missing/black holes mean step size is too large or the heightfield slope is too steep.

## 8. Diffuse Terrain Lighting

Equation:

```text
L_diff = max(dot(n, l), 0)
```

GLSL:

```glsl
vec3 terrainDiffuse(vec3 p, vec3 n, vec3 lightDir) {
    float ndl = max(dot(n, lightDir), 0.0);
    vec3 base = mix(vec3(0.22, 0.18, 0.14), vec3(0.52, 0.48, 0.38), smoothstep(0.0, 1.2, p.y));
    return base * (0.18 + 1.35*ndl);
}
```

Visual result:

Surfaces facing the dominant light are bright; back-facing slopes fall into cool shadow.

Debug view:

Show `vec3(ndl)` before mixing material colors.

## 9. Heightfield Self Shadow

Equation:

```text
shadow = min_t smoothstep(0, k t, rayHeight(t) - terrainHeight(xz + t l_xz))
```

GLSL:

```glsl
float terrainShadow(vec2 xz, float h, vec3 lightDir) {
    float sh = 1.0;
    float t = 0.08;
    for (int i = 0; i < 48; i++) {
        vec2 q = xz + lightDir.xz*t;
        float rayH = h + lightDir.y*t;
        float clearance = rayH - terrainHeight(q);
        sh = min(sh, smoothstep(0.0, 0.18*t, clearance));
        t += 0.15 + 0.08*t;
    }
    return clamp(sh, 0.0, 1.0);
}
```

Visual result:

Elevated heightfield regions cast broad readable shadows over lower regions. The effect should create scale and depth.

Debug view:

Show `vec3(shadow)` only. Harsh flicker means too few steps or thresholds too tight.

## 10. Slope Mask

Equation:

```text
slope = 1 - n_y
mask = smoothstep(a, b, slope)
```

GLSL:

```glsl
float slopeMask(vec3 n) {
    float slope = 1.0 - n.y;
    return smoothstep(0.18, 0.65, slope);
}
```

Visual result:

Steep slopes can select channel B; flatter surfaces can select channel A or channel C.

Debug view:

Show `slopeMask(n)` as grayscale before material mixing.

## 11. Altitude Mask

Equation:

```text
mask = smoothstep(low, high, h)
```

GLSL:

```glsl
float altitudeMask(float h) {
    return smoothstep(0.65, 1.6, h);
}
```

Visual result:

A height-gated material, haze, or accumulation channel appears only above a chosen scalar threshold.

Debug view:

Show the mask alone and move the thresholds until it reads compositionally.

## 12. Stratified Three-Channel Material Mix

Equation:

```text
channelB = slope
channelC = altitude * upward
channelA = (1-channelB)(1-channelC)
color = channelA Ca + channelB Cb + channelC Cc
```

GLSL:

```glsl
vec3 terrainMaterial(vec3 p, vec3 n) {
    float slope = slopeMask(n);
    float high = altitudeMask(p.y);
    float channelC = high * smoothstep(0.45, 0.9, n.y);
    float channelA = (1.0 - slope) * (1.0 - channelC);
    vec3 channelACol = vec3(0.18, 0.34, 0.12);
    vec3 channelBCol = vec3(0.38, 0.34, 0.30);
    vec3 channelCCol = vec3(0.86, 0.90, 0.94);
    vec3 col = channelACol*channelA + channelBCol*slope*(1.0 - channelC) + channelCCol*channelC;
    return col / max(0.001, channelA + slope*(1.0 - channelC) + channelC);
}
```

Visual result:

Natural material zoning: one channel on gentle slopes, one on steep slopes, and one on high/upward-facing regions.

Debug view:

Show the three material masks as RGB channels.

## 13. Atmospheric Fog

Equation:

```text
f = 1 - exp(-density * distance)
color = mix(surface, fogColor, f)
```

GLSL:

```glsl
vec3 applyFog(vec3 col, vec3 fogCol, float dist) {
    float f = 1.0 - exp(-0.022*dist);
    return mix(col, fogCol, clamp(f, 0.0, 1.0));
}
```

Visual result:

Distant surfaces fade into atmospheric color, giving depth and scale.

Debug view:

Show `vec3(f)` to verify the fog curve before coloring.

## 14. Height Fog

Equation:

```text
fog *= exp(-falloff * y)
```

GLSL (a cheap per-point version; the exact integral along the ray is `heightFog(ro, rd, t, a, b)` in `glsl/volume.glsl`):

```glsl
float altitudeHaze(float dist, float y) {
    float base = 1.0 - exp(-0.018*dist);
    float low = exp(-0.65*max(y, 0.0));
    return clamp(base * low, 0.0, 1.0);
}
```

Visual result:

Low-altitude regions hold more haze than exposed high regions.

Debug view:

Render haze as white over black; low-altitude basins should glow softly.

## 15. Sky Gradient

Equation:

```text
t = smoothstep(y0, y1, rd_y)
sky = mix(horizon, zenith, t)
```

GLSL:

```glsl
vec3 skyColor(vec3 rd, vec3 sunDir) {
    float t = smoothstep(-0.15, 0.65, rd.y);
    vec3 horizon = vec3(0.78, 0.86, 0.94);
    vec3 zenith = vec3(0.20, 0.45, 0.78);
    float sun = pow(max(dot(rd, sunDir), 0.0), 450.0);
    return mix(horizon, zenith, t) + sun*vec3(1.0, 0.75, 0.42);
}
```

Visual result:

A readable background radiance field with a warm directional accent and cooler zenith.

Debug view:

Render sky alone before terrain.

## 16. Atmospheric Coverage Field

Equation:

```text
coverage = smoothstep(c, c+w, fbm(p + warp(p)))
```

GLSL:

```glsl
float coverageMask(vec2 p, float coverage) {
    vec2 warp = vec2(fbmTerrain(p*0.18 + 4.1), fbmTerrain(p*0.18 - 2.8));
    float d = fbmTerrain(p + 0.55*warp);
    return smoothstep(coverage, coverage + 0.18, d);
}
```

Visual result:

Soft coverage-field masses with natural breakup. Big masses should exist before high-frequency details.

Debug view:

Show the coverage mask as grayscale over the background field.

## 17. Coverage Horizon Fade

Equation:

```text
coverage *= smoothstep(horizonLow, horizonHigh, y)
```

GLSL:

```glsl
float coverageHorizonFade(vec2 uv) {
    return smoothstep(-0.08, 0.22, uv.y);
}
```

Visual result:

Coverage-field contrast fades near the horizon so the background supports depth.

Debug view:

Show the fade gradient alone.

## 18. Directional Coverage Lighting

Equation:

```text
lit = coverage * (ambient + sunTint * phase)
```

GLSL:

```glsl
vec3 shadeCloud(float mask, vec2 p, vec2 sunDir) {
    float edge = coverageMask(p + 0.05*sunDir, 0.52) - mask;
    float rim = smoothstep(0.0, 0.18, edge);
    return mask * mix(vec3(0.78, 0.82, 0.88), vec3(1.0, 0.86, 0.62), rim);
}
```

Visual result:

Coverage fields have warm highlights on the light-facing side and cooler shaded interiors.

Debug view:

Show `rim` as grayscale to ensure it is directional.

## 19. Instance Placement Grid

Equation:

```text
cell = floor(xz / spacing)
local = fract(xz / spacing) - 1/2
rand = hash(cell)
```

GLSL:

```glsl
vec2 instanceCell(vec2 xz, float spacing, out vec2 id) {
    vec2 g = xz / spacing;
    id = floor(g);
    return fract(g) - 0.5;
}
```

Visual result:

Stable instance positions in world space. Instances do not swim as the camera moves.

Debug view:

Render cell IDs as color.

## 20. Instance Suitability Field

Equation:

```text
density = altitude * flatness * moisture * distanceFade
```

GLSL:

```glsl
float instanceSuitability(float height, float slope, float moisture, float dist) {
    float altitude = smoothstep(0.05, 0.35, height) * (1.0 - smoothstep(0.65, 1.0, height));
    float flatness = (1.0 - smoothstep(0.35, 0.85, slope));
    float distanceFade = (1.0 - smoothstep(20.0, 160.0, dist));
    return altitude * flatness * moisture * distanceFade;
}
```

Visual result:

Instances appear in controlled zones rather than covering every surface.

Debug view:

Show suitability as a heightfield overlay.

## 21. Volumetric Clump Density

Equation:

```text
density = crown(xz) * vertical(y) * breakup(xz)
```

GLSL:

```glsl
float clumpDensity(vec3 p, vec2 cellId) {
    float crown = 1.0 - smoothstep(0.35, 0.95, length(p.xz));
    float vertical = smoothstep(-0.3, 0.15, p.y) * (1.0 - smoothstep(0.45, 1.1, p.y));
    float breakup = 0.65 + 0.35*fbmTerrain(p.xz*3.5 + cellId);
    return crown * vertical * breakup;
}
```

Visual result:

Instanced details read as soft volumes or clumps rather than isolated dots.

Debug view:

Show density as white alpha over the heightfield.

## 22. Upward-Facing Accumulation Mask

Equation:

```text
accumulation = upwardNormal * altitude + noise
```

GLSL:

```glsl
float upwardAccumulation(vec3 n, float height, float noiseValue) {
    float upward = smoothstep(0.35, 0.9, n.y);
    float altitude = smoothstep(-0.2, 0.6, height);
    return clamp(upward * altitude + 0.18*noiseValue, 0.0, 1.0);
}
```

Visual result:

The accumulation material collects on upward-facing and elevated surfaces, not uniformly on every face.

Debug view:

Show the accumulation mask as grayscale before mixing the bright material.

## 23. Layered Sinusoidal Ridge

Equation:

```text
d = |x - sum_i A_i sin(w_i y + phi_i)| - radius(y)
```

GLSL:

```glsl
float layeredRidge(vec2 p) {
    float wave = 0.10*sin(11.0*p.y) + 0.05*sin(23.0*p.y + 1.7);
    float radius = max(0.015, 0.08 - 0.03*p.y);
    return abs(p.x - wave) - radius;
}
```

Visual result:

Stylized ridge field with organic waviness.

Debug view:

Render `(1.0 - smoothstep(-0.01, 0.02, layeredRidge(p)))`.

## 24. Curvilinear Basin/Path Mask

Equation:

```text
lineMask = exp(-k * distanceToCurve^2)
```

GLSL:

```glsl
float curvilinearPathMask(vec2 p) {
    float center = 0.35*sin(0.35*p.y) + 0.18*sin(0.9*p.y + 1.2);
    float d = abs(p.x - center);
    return exp(-8.0*d*d);
}
```

Visual result:

A winding basin/path/shadow corridor that gives the heightfield compositional direction.

Debug view:

Show the curve mask as white over height.

## 25. Distance-Based Detail Reduction

Equation:

```text
detailAmount = smoothstep(far, near, distance)
```

GLSL:

```glsl
float detailFade(float dist) {
    return (1.0 - smoothstep(35.0, 180.0, dist));
}
```

Visual result:

Near regions have crisp detail, distant regions become broad value shapes. This avoids noisy far fields.

Debug view:

Show `detailFade` as grayscale over hit distance.

## 26. Complete Terrain Shade Skeleton

Equation:

```text
color = fog( material(p,n) * light(n,l) * shadow(p,l), distance )
```

GLSL:

```glsl
vec3 shadeTerrain(vec3 ro, vec3 rd, vec3 sunDir) {
    float t = marchTerrain(ro, rd);
    vec3 sky = skyColor(rd, sunDir);
    if (t < 0.0) return sky;

    vec3 p = ro + rd*t;
    vec3 n = terrainNormal(p.xz);
    float ndl = max(dot(n, sunDir), 0.0);
    float sh = terrainShadow(p.xz, p.y, sunDir);
    vec3 mat = terrainMaterial(p, n);
    vec3 col = mat * (0.18 + 1.35*ndl*sh);
    float fog = altitudeHaze(t, p.y);
    return mix(col, sky, fog);
}
```

Visual result:

A coherent heightfield rendering pipeline: scalar shape, material zones, light, shadow, and atmosphere.

Debug view:

Replace the final return with individual terms: `mat`, `vec3(ndl)`, `vec3(sh)`, `vec3(fog)`.

<!-- FILE: shader/formula-cookbook.md -->
# Formula Cookbook

Use this when a prompt needs concrete mathematical construction strategy, not only generic shader structure.

These recipes describe visually verified shader-building patterns: define a simple field, expose IDs and local coordinates, then use those controls for geometry, material, lighting, and variation. The examples are original abstractions, not copied source.

## Contents

- [Visual Formula Audit](#visual-formula-audit)
- [Cylindrical Modular Cell Lattice](#cylindrical-modular-cell-lattice)
- [Polynomial Heightfield Synthesis](#polynomial-heightfield-synthesis)
- [Bilateral Organic SDF Composition](#bilateral-organic-sdf-composition)
- [Vegetation as Volumetric Clumps](#vegetation-as-volumetric-clumps)
- [Clouds and Atmospheric Volume](#clouds-and-atmospheric-volume)
- [Environment Props and Snowy Detail](#environment-props-and-snowy-detail)
- [Temporal Polish](#temporal-polish)
- [Material Breakup Without Noise Soup](#material-breakup-without-noise-soup)
- [Composition Math](#composition-math)
- [Formula Selection Heuristics](#formula-selection-heuristics)

Names here describe geometry, not subjects, so the formulas stay reusable. `subject-routing.md` maps them to subjects (for example, "bilobed carrier" is a head or torso). Helpers such as `sdEllipsoid`, `smin`, `hash12` and `fbm` come from `glsl/` and are verified there.

## Visual Formula Audit

When deriving or checking formulas from a video, screenshot, or sketch:

1. Identify the visible stage: primitive, repetition, material, lighting, or polish.
2. Name the coordinate space before naming the formula.
3. Find the local ID: cell, sector, row, branch, feature, material, or layer.
4. Separate silhouette math from material math.
5. Display the controlling scalar as grayscale before using it in color.
6. Ask what the formula is making controllable: position, thickness, softness, slope, frequency, density, or age.

Good shader formulas usually create knobs. If a formula only makes a picture more complicated and exposes no art control, simplify it.

## Cylindrical Modular Cell Lattice

Use this for radial cell lattices, tiled columns, pipes, shingles, woven bands, modular facades, and radial ornaments.

### Field Stack

1. Convert horizontal position to polar form:
   - `radius = length(p.xz)`
   - `angle = atan(p.z, p.x)`
2. Divide angle into sectors for cell columns.
3. Divide height into rows.
4. Stagger alternate rows by half a sector.
5. Keep IDs:
   - `sectorId` for left/right cell variation.
   - `rowId` for vertical variation.
   - `brickId` for color, displacement, damage, and missing pieces.
6. Convert back to a local cell coordinate:
   - angular local coordinate controls cell width.
   - vertical local coordinate controls cell height.
   - radial coordinate controls wall thickness.
7. Model the interstitial material as its own continuous field, not just leftover space between cells.

### Visual Checks

- With only local cell coordinates visible, every cell should be a centered rectangle.
- With IDs visible, adjacent bricks should not share identical colors too often.
- The interstitial field should remain continuous around the cylinder when rows are staggered.
- Displacement should be strongest inside cell faces, weaker near interstitial boundaries, and not destroy the silhouette unless erosion is intended.

### Generic Formula Sketch

```glsl
vec3 radialCellSpace(vec3 p, float sectors, float rowHeight, out vec2 id) {
    float a = atan(p.z, p.x);
    float r = length(p.xz);
    float row = floor(p.y / rowHeight);
    float stagger = mod(row, 2.0) * 0.5;
    float u = a / 6.2831853 * sectors + stagger;
    float sector = floor(u);
    id = vec2(sector, row);
    float lu = fract(u) - 0.5;
    float lv = fract(p.y / rowHeight) - 0.5;
    return vec3(lu, lv, r);
}
```

Use a box-like SDF in `(lu, lv, radialOffset)` for each cell face. Use a cylinder or radial shell field for an interstitial shell so the binding material feels continuous rather than fragmented.

### Verified Build Order

For cylindrical modular-cell systems, use this order:

1. Start with an existing lit raymarch renderer and a single primitive.
2. Replace the primitive with a box SDF and verify the box in isolation.
3. Introduce polar angle only; render a single angularly controlled band.
4. Add `sectorId = round(angle / sectorAngle)` and rotate the point back into the sector's local axis.
5. Add `rowId = round(y / rowHeight)` and shift the local y coordinate by row height.
6. Add row parity or hash-based stagger before material variation.
7. Add modular-cell SDF.
8. Add interstitial/tube SDF as a separate object/material.
9. Use IDs for color variation and local face coordinates for roughness.
10. Add displacement last; keep it local to cell faces.

### Cell Material Flow

Use IDs for coarse variation and local coordinates for fine variation:

```glsl
float cellRand = hash12(id);
float faceGrain = fbm(local.xy*18.0 + 7.0*cellRand, 4);
float interstitialMask = smoothstep(0.02, 0.08, distanceFromInterstitial);
vec3 cellColor = mix(vec3(0.45, 0.12, 0.07), vec3(0.9, 0.32, 0.18), cellRand);
cellColor *= 0.82 + 0.28*faceGrain;
vec3 color = mix(vec3(0.42, 0.39, 0.34), cellColor, interstitialMask);
```

Do not use the same noise for cell ID, cell grain, interstitial stain, and displacement. Those are different art controls.

## Polynomial Heightfield Synthesis

Use this for heightfields, rolling scalar surfaces, basin/ridge systems, and heightfield-like abstract surfaces.

### Field Stack

1. Start with a height function `h(xz)`, not a mesh.
2. Use low-frequency shape first: ridge, basin, slope, plateau, horizon silhouette.
3. Add multi-scale detail only after the large forms compose well.
4. Estimate normals from finite differences of the exact height function.
5. Derive material masks from interpretable fields:
   - altitude,
   - slope,
   - curvature or ridge strength,
   - moisture/noise,
   - distance from camera.
6. Add atmosphere before vegetation. Fog and sky color establish scale.
7. Add density or material channels as a density field over heightfield, then light them as volumes or clumps.

### Smooth Cell Terrain

For tiled procedural heightfield, avoid visible cell seams by forcing continuity at cell boundaries. A useful pattern is: choose corner heights or coefficients per cell, interpolate with a cubic/quintic curve, then layer octaves. A single high-degree polynomial over the whole scene is too global; small patches give local control.

```glsl
float smoothCellHeight(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f*f*f*(f*(f*6.0 - 15.0) + 10.0);
    float a = hash12(i + vec2(0.0, 0.0));
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
```

### Patch Thinking

For a cell `(i, j)`, treat the local coordinate `(x, z)` as living in `[0,1]^2`. Build the height from values at the four corners plus smooth interpolation:

```glsl
float patchHeight(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 s = f*f*(3.0 - 2.0*f);
    float h00 = hash12(i + vec2(0.0, 0.0));
    float h10 = hash12(i + vec2(1.0, 0.0));
    float h01 = hash12(i + vec2(0.0, 1.0));
    float h11 = hash12(i + vec2(1.0, 1.0));
    return mix(mix(h00, h10, s.x), mix(h01, h11, s.x), s.y);
}
```

Use quintic interpolation when normal smoothness matters. Use derivative-aware or analytic derivatives when available; otherwise use finite differences.

### Octave Matrix

Rotate and scale each octave to avoid grid-aligned mountains:

```glsl
float heightfieldBase(vec2 p) {
    mat2 m = mat2(0.8, -0.6, 0.6, 0.8) * 2.0;
    float h = 0.0;
    float a = 1.0;
    for (int i = 0; i < 7; i++) {
        h += a * patchHeight(p);
        p = m * p + 13.7;
        a *= 0.5;
    }
    return h;
}
```

Keep a separate low-frequency base shape so the composition does not become an even carpet of fractal detail.

### Terrain Normal

```glsl
float terrainHeight(vec2 xz);   // provided by your scene, e.g. 2.0 * erodedFbm(xz * 0.3, 9)

vec3 heightfieldNormal(vec2 xz) {
    float e = 0.02;
    float h = terrainHeight(xz);
    float hx = terrainHeight(xz + vec2(e, 0.0)) - h;
    float hz = terrainHeight(xz + vec2(0.0, e)) - h;
    return normalize(vec3(-hx, e, -hz));
}
```

### Visual Checks

- Show height as grayscale; large slopes should be legible without lighting.
- Show normals as RGB; seams reveal discontinuity immediately.
- Show slope masks before assigning accumulation/channel A/channel B material.
- Show fog alone over depth; atmosphere should create scale before details.

### Heightfield Self-Shadowing

Terrain shadows can be approximated by marching along the light direction in the heightfield. The visual idea is to compare the heightfield height under the ray with the ray's expected height.

```glsl
float heightfieldShadow(vec2 xz, float h, vec3 ldir) {
    float shadow = 1.0;
    float t = 0.05;
    for (int i = 0; i < 48; i++) {
        vec2 q = xz + ldir.xz * t;
        float rayH = h + ldir.y * t;
        float heightfieldH = terrainHeight(q);
        float clearance = rayH - heightfieldH;
        shadow = min(shadow, smoothstep(0.0, 0.25*t, clearance));
        t += 0.12 + 0.08*t;
    }
    return clamp(shadow, 0.0, 1.0);
}
```

This is an art approximation: reduce steps for distant heightfield and soften aggressively to avoid crawling.

## Bilateral Organic SDF Composition

Use this for bilateral organic carriers, articulated forms, stylized ovoids, appendages, shell layers, and props.

### Field Stack

1. Block the primary carrier volume with ellipsoids and capsules.
2. Pose by transforming the local space before evaluating each body part.
3. Blend organic masses with smooth union.
4. Carve concavities, aperture bands, curved grooves, shell seams, and small recesses with subtraction or smooth subtraction.
5. Use material gradients to do some work that geometry should not do: localized warmth, subsurface tint, groove color, aperture shadow, woven-material tint.
6. Add anisotropic strands as repeated curves, capsules, shells, or clumps, not as individually simulated strands unless the shot is close.
7. Add environment only after dominant carrier proportions read.

### Smooth-Min Sculpting

Use smooth minimum to turn primitive intersections into anatomy. The polynomial smooth-min radius should be smaller than the feature being blended:

```glsl
float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0);
    return mix(b, a, h) - k*h*(1.0 - h);
}
```

Use contour-band debug to inspect whether the field remains smooth:

```glsl
vec3 contourDebug(float d) {
    float bands = 0.5 + 0.5*cos(80.0*d);
    float surface = (1.0 - smoothstep(0.0, 0.02, abs(d)));
    return mix(vec3(bands), vec3(1.0, 0.35, 0.1), surface);
}
```

Contours that kink or bunch reveal bad blends, wrong scale, or accidental non-SDF operations.

### Ellipsoid Approximation

```glsl
float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    if (k1 < 1e-8) return -min(r.x, min(r.y, r.z));
    return k0 * (k0 - 1.0) / k1;
}
```

Use ellipsoids for ovoid lobes, convex protrusions, insets, appendages, stones, leaves, and soft props. Use capsules for necks, limbs, strand bundles, straps, stems, and rails.

### Concavity and Aperture Pattern

Create the inset sphere as a sphere/ellipsoid, then shape aperture bands as overlapping soft masks or SDF cuts. The concavity is usually a subtractive or darkened concavity, not merely a flat disk.

Visual controls:

- socket depth,
- lid thickness,
- iris radius,
- highlight radius,
- brow shadow,
- asymmetry/pose.

Eyeaperture bands can be controlled by a curve radius along local x:

```glsl
float lidCurve(float x, float open) {
    float base = 1.0 - x*x;
    float expression = x*x*(2.0*x - 3.0) + 1.0;
    return open * base * expression;
}
```

This style of formula is valuable because it exposes expression controls: openness, tilt, thickness, and asymmetry.

### Subsurface and Soft Materials

For subsurface-like or waxy materials, use:

- warm diffuse base,
- cool soft shadow,
- warm localized curvature/chroma masks,
- high roughness broad specular,
- subtle noise in color, not noisy geometry.

Use geometric fields to place color:

```glsl
float freckleField(vec2 uv) {
    vec2 cell = floor(uv*25.0);
    vec2 q = fract(uv*25.0) - 0.5;
    float r = 0.08 + 0.12*hash12(cell);
    float spot = exp(-24.0*dot(q, q) / r);
    return spot * step(0.78, hash12(cell + 19.1));
}

float softBlush(vec3 n, vec3 viewDir, float cheekMask) {
    float facing = pow(clamp(dot(n, -viewDir), 0.0, 1.0), 2.0);
    return cheekMask * facing;
}
```

Subsurface detail should be sparse and masked. Uniform procedural stochastic spots across every surface look synthetic.

### Anisotropic Strand Clumps

Use a curve or tube coordinate `q`, a strand ID, and sinusoidal offsets:

```glsl
vec3 braidOffset(vec3 q, float id) {
    float phase = 6.28318*hash12(vec2(id, 4.0));
    q.x += 0.025*cos(23.0*q.y + phase);
    q.z += 0.020*sin(23.0*q.y + phase);
    q.xz += 0.008*vec2(cos(91.0*q.y), sin(87.0*q.y));
    return q;
}
```

For visible strand bundles, repeat three or more lobes around the strand-bundle cross-section, then shade with alternating highlights using the strand ID and local tangent direction.

### Visual Checks

- In normal debug, facial planes should flow smoothly across blended forms.
- In material-ID debug, insets, subsurface material, strands, shell layers, and props should be cleanly separable.
- In grayscale, the focal carrier should read without relying on hue.

## Vegetation as Volumetric Clumps

Use this for instanced clump fields, low vegetation density fields, moss-like coverage, and stylized volumetric density.

Do not start with individual leaves. Start with a density envelope:

```glsl
float foliageDensity(vec3 p, vec2 cellId) {
    float crown = 1.0 - smoothstep(0.6, 1.0, length(p.xz));
    float vertical = smoothstep(-0.4, 0.2, p.y) * (1.0 - smoothstep(0.5, 1.2, p.y));
    float breakup = 0.65 + 0.35*fbm(p.xz*4.0 + cellId, 4);
    return crown * vertical * breakup;
}
```

Then shade the clump with directional light, fake self-shadowing, and distance fade. Variation should come from cell IDs: height, hue, lean, crown radius, and density.

For heightfield forests, place clumps using a grid over heightfield, but derive density from slope, altitude, light, and distance:

```glsl
float treeSuitability(float height, float slope, float moisture, float dist) {
    float altitude = smoothstep(0.05, 0.35, height) * (1.0 - smoothstep(0.65, 1.0, height));
    float flatness = (1.0 - smoothstep(0.35, 0.85, slope));
    float distanceFade = (1.0 - smoothstep(20.0, 140.0, dist));
    return altitude * flatness * moisture * distanceFade;
}
```

Instance fields should align to the heightfield normal for close views and become texture/density fields in the distance.

## Clouds and Atmospheric Volume

Use this for skies, fog banks, mist, smoke, and volumetric-looking 2D effects.

Atmospheric coverage recipe:

1. Build a low-frequency coverage field.
2. Warp coordinates gently with fbm.
3. Use height or screen-y to shape coverage layer thickness.
4. Light one side with the sun direction.
5. Fade with distance/horizon.

```glsl
float cloudMask(vec2 p, float coverage) {
    vec2 warp = vec2(fbm(p*0.45 + 4.1, 4), fbm(p*0.45 - 2.8, 4));
    float d = fbm(p + 0.55*warp, 4);
    return smoothstep(coverage, coverage + 0.18, d);
}
```

Visual checks:

- Clouds should have large masses before wispy detail.
- The sun-facing side should be warmer/brighter.
- Coverage contrast should fall near the horizon if atmosphere is present.

## Environment Props and Snowy Detail

Use environment props to support the subject, not compete with it.

Common formulas:

- Cones for conical instance silhouettes.
- Boxes/capsules for rails, planks, fences, bridges, and posts.
- Sine-stacked offsets for layered branches, accumulation ridges, or stylized bark.
- Height masks and upward normals for upward-facing accumulation.
- Low-frequency fbm for uneven ground and wind-drifted accumulation.

```glsl
float snowAccumulation(vec3 n, float height, float noiseValue) {
    float upward = smoothstep(0.35, 0.9, n.y);
    float altitude = smoothstep(-0.2, 0.6, height);
    return clamp(upward * altitude + 0.18*noiseValue, 0.0, 1.0);
}

float layeredBranch(vec2 p) {
    float wave = 0.10*sin(11.0*p.y) + 0.05*sin(23.0*p.y + 1.7);
    return abs(p.x - wave) - (0.08 - 0.03*p.y);
}
```

For accumulation-material scenes, separate white material from bright lighting: the accumulation material has blue/cool shadow, warm highlights, rough sparkle, and soft occlusion in creases.

## Temporal Polish

Use tiny motion fields at the end:

- camera breathing,
- carrier/aperture drift,
- cloth/fog movement,
- branch sway,
- coverage-field drift.

```glsl
float slowNoise(float t, float seed) {
    return fbm(vec2(0.13*t, seed), 4);
}

vec3 subtleCameraOffset(float t) {
    return 0.01*vec3(
        slowNoise(t, 1.0) - 0.5,
        slowNoise(t, 2.0) - 0.5,
        slowNoise(t, 3.0) - 0.5
    );
}
```

Motion should reveal the mathematical form without making the shader harder to inspect.

## Material Breakup Without Noise Soup

Use material breakup in named layers:

- edge wear: function of SDF distance to bevel/edge,
- stains: low-frequency world-space noise with gravity bias,
- grain: tangent or object-local stretched noise,
- cracks: thresholded cellular/noise ridges,
- color variation: ID hash plus low-frequency noise,
- roughness variation: independent from albedo.

Noise should be masked by material logic:

```glsl
float cellInteriorMask = smoothstep(0.08, 0.14, distanceFromInterstitial);
float grain = fbm(localFaceUv*18.0, 4);
albedo *= mix(1.0, 0.75 + 0.35*grain, cellInteriorMask);
```

This keeps detail inside the visual object it belongs to.

## Composition Math

Mathematical images still need composition math:

- Put the focal mass near thirds or golden-ratio intersections, but break exact symmetry.
- Use a broad value ramp from foreground to background.
- Reduce high-frequency detail with distance.
- Use directional light to draw attention toward the subject.
- Use masks to reserve saturated color for the focal area.

Composition overlays can be temporary debug views:

```glsl
float ruleLine(vec2 uv, float x) {
    return (1.0 - smoothstep(0.0, 0.006, abs(uv.x - x)));
}
vec3 compositionOverlay(vec2 uv, vec3 col) {
    float g = 0.618;
    float lines = max(ruleLine(uv, -g), ruleLine(uv, g));
    lines = max(lines, max(ruleLine(uv.yx, -g), ruleLine(uv.yx, g)));
    return mix(col, vec3(1.0, 0.85, 0.15), 0.45*lines);
}
```

## Formula Selection Heuristics

- Need perfect controllable silhouette: use SDF or analytic masks.
- Need broad natural variation: use smooth noise/fbm.
- Need repeated objects: use cell IDs and local coordinates.
- Need organic blends: use smooth union/subtraction.
- Need manufactured seams: use hard booleans, bevels, and separate material IDs.
- Need scale: use fog, value compression, frequency reduction, and desaturation with distance.
- Need bilateral organic appeal: use proportions, asymmetry, warm/cool material gradients, and clean inset/aperture geometry before micro-detail.

<!-- FILE: shader/frame-budgets.md -->
# Keeping shader worlds within a frame budget

A 60 Hz display has 16.67 ms between refreshes. A 30 Hz target has 33.33 ms. Measure a repeatable camera path through the richest area, then turn toward it from a cold start. Separate time spent generating or streaming the world from the cost of drawing it once resident. Record median and p95 frame intervals, per-pass GPU time where available, actual output size, and quality settings. A single stationary FPS reading hides both camera-dependent cost and hitches.

## Contents

- [Compare two versions of a shader](#compare-two-versions-of-a-shader)
- [Choose the first experiment](#choose-the-first-experiment)
- [Underwater scene](#underwater-scene)
- [Landscape renderer](#landscape-renderer)
- [Reproduce the gallery resolution experiment](#reproduce-the-gallery-resolution-experiment)

## Compare two versions of a shader

1. Pick a typical view, a slow view and a detail at risk. Save resolution, camera, time, inputs, seed and
   quality. For feedback, replay the same steps from reset. Disable adaptive scaling during isolation.
2. Name the quantity being timed. GPU timestamps measure work between queries. A CPU timer around command
   submission measures host work. A forced readback adds synchronization. Keep these results in separate
   columns and exclude image capture from the timing loop.
3. Warm both versions. Repeat blocks in original, candidate, candidate, original order. Report sample counts,
   run-to-run spread, median and p95 in milliseconds for each view. Discard invalid GPU queries. If results
   overlap heavily, repeat the experiment or mark it inconclusive.
4. Check aligned crops and moving edges at the original settings. Retest normal adaptive behavior and
   startup separately. Report a quality tradeoff as a separate option.

Record one row per view and timing method. Use the same units for both versions.

| View and method | Samples per version | Original median / p95 (ms) | Candidate median / p95 (ms) | Visible difference | Decision |
|---|---:|---:|---:|---|---|
| _Camera, time and scope_ | _Count_ | _Measured_ | _Measured_ | _Worst crop or motion_ | _Keep, revert or retest_ |

For a positive baseline, frame time saved is `100 × (original − candidate) / original` percent.
A pass dropping from 8 ms to 6 ms saves 25% of that pass. Measure the complete frame to establish its impact.

## Choose the first experiment

| Symptom | Change one thing | Interpret the result |
|---|---|---|
| Looking into cloud or dense shafts slows the view | Reduce width and height while keeping the shot, steps and simulation fixed | A large time saving points toward work per pixel. Isolate the volume from geometry before lowering the entire image. |
| Spinning toward dense foliage slows the frame even at low resolution | Compare visible cells, draw calls, selected clusters and queue drops on the same turn | More draws suggest submission pressure. Many tiny triangles can still cost raster work. Any dropped required work invalidates a speed comparison. |
| First visits hitch, repeat visits are smooth | Record requested bytes, upload bytes per frame and page residency while replaying the same route | Bound installs per frame, prioritize parents and retain coarse coverage during refinement. A steady-state shader change cannot remove a network stall. |
| Frame time jumps only when an effect starts | Capture allocation and pipeline creation on the triggering frame | Keep idle memory small, then prewarm shortly before a predictable burst when first-use latency matters. |
| GPU timings fit but frames arrive late | Inspect CPU update, draw submission and browser scheduling independently | Check repeated instance lookups and synchronous GPU readback before cutting visual detail. Frame intervals include waiting for display refresh. |

## Underwater scene

**Cull ranges, then batch what survives.** The world builder stores members of each mesh or plant family in cell order. Each cell has a start offset and its occupied height interval. The draw loop rejects cells by squared distance and a conservative view test, then merges adjacent visible cells in a row into one indexed or instanced draw. The final sentinel flushes the last run. Expand bounds for the full mesh and vertex animation. To test a port, freeze the same frame with culling disabled, then pan across a cell boundary with strong wind. Compare coverage, draw count and submitted instances. [Cell traversal and draws](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/main.js#L395-L480)

**Spend geometry on blades near the camera.** At full detail, the large kelp uses 9 rows out to distance 24, 5 rows from 24 to 58, and a thinned set of 3-row blades out to 150. The shared instance data lets the host change the vertex pipeline without generating a new blade mesh per plant each frame. Some props also swap to a coarser mesh. Keep the root and large bending motion consistent across tiers. Review a slow forward swim for density pops. [Leaf draws](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/main.js#L475-L480)

**Render shafts at half width and height.** This gives one march per four full-resolution pixels. The dive stores a depth cue in alpha and weights a 3 × 3 neighborhood by relative depth difference during blur. That preserves boundaries between dark wreck ribs and bright open water. Low detail also lowers the shaft loop from 34 samples to 12. These two changes reduce different dimensions of work. Inspect thin silhouettes with a light behind them after each change. [Blur shader](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/shaders.js#L725-L739) · [Quality constants](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/quality.js)

**Schedule passes by what actually changes.** Detail textures and the static shadow map are baked once. Animated water and its four lower mips are updated during rendering. Bloom uses six successively smaller targets and adds the result back up the chain. Target allocation and bind-group creation sit behind a size-change guard. A port with moving shadow casters needs a dynamic shadow path or explicit invalidation. Check that a moving actor's shadow follows it while stationary geometry reuses its bake. [Bakes and target allocation](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/main.js#L302-L371)

**Use GPU headroom to choose pixel count.** The dive reads timestamps asynchronously from six slots and skips sampling when all are busy. Outside a 9.8–13.6 ms GPU band it requests a pixel-count multiplier of 11.7 divided by measured GPU milliseconds, clamped to 0.5–1.7. Width scales with the square root of the pixel ratio. Under load it first reduces pixels to an intermediate budget, then draw distance, then pixels again. Terrain keeps its own range. Without timestamps it waits for sustained slow frame intervals and backs off after an unsuccessful recovery. These thresholds belong to the dive's 60 fps workload. [Timer ring](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/main.js#L372-L389) · [Controller](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/dive/source/src/main.js#L535-L551)

## Landscape renderer

**Reject children before reserving GPU queue space.** Apply the existing projected-error test to the child before appending it. Use the same transformed bounds, animation margins and threshold as the traversal. This removes atomic work and prevents a full queue from silently dropping visible nodes. In the supplied million-patch overview, the old queue dropped over ten million entries in one measured frame. The new run dropped zero. Include shadow-list overflow and selected geometry in the acceptance check. [Traversal and regression measurements](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/vegetation-performance.md#reject-unnecessary-hierarchy-work-before-queueing-it)

**Bound rasterization at pixel centers.** For tiny triangles the scan rectangle can cost more than the pixels shaded. Build inclusive pixel-center bounds from the same quantized, 8-bit-subpixel coordinates as the edge tests. Verify ties, shared edges, viewport clipping, masked surfaces and depth-only paths. The renderer compared 3,430,912 sample positions with an exhaustive rasterizer. Its paired 1080p native Vulkan forest measurements on an RTX 5080 showed the combined changes taking ground-view GPU time from 5.938 to 5.357 ms and a large overview from 4.271 to 3.547 ms. Those are resident-scene GPU medians from the bundled audit. [Raster details and results](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/vegetation-performance.md)

**Use the right depth pyramid for each query.** Occlusion culling summarizes farthest depth for conservative rejection. GI screen traces use nearest depth and align mip coordinates with screen pixels. Reusing one reduction for both operations can reject visible geometry or miss a ray hit. Test an archway with empty space beside a thin foreground object, then compare against culling disabled or a full-resolution trace. [GI pyramid implementation](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/crates/solstice-render/src/gi/depth_pyramid.rs)

**Keep a complete coarse surface during streaming.** Fetch parent dependencies first. Install refinement once the required pages are available together. Bound installation work per frame so a burst of completed downloads leaves time for rendering. The engine describes a roughly 1 MB/frame install allowance. Test a cold turn, constrained bandwidth and eviction while returning to the original viewpoint. Track time to first usable frame and time to full detail separately. [Residency, priorities and budgets](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/streaming.md)

**Cache by actual shader inputs.** The sky-view table depends on sun direction and effective viewer radius. The renderer compares parameter bytes with the previous build. Camera rotation can reuse the table, while a change in sun or effective height invalidates it. Compare against forced reconstruction under all three motions. The same principle applies to the gallery's room transport buffer when moving its lamp. [Sky cache](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/vegetation-performance.md#reuse-an-unchanged-atmosphere-table)

**Separate configured capacity from allocated storage.** The particle pool delays simulation-buffer allocation until an effect first needs it, then retains storage across restarts. The documented idle saving is 27.58 MiB for the default 262,144-particle capacity. Measure the first burst and restart as well as idle memory. [Particle storage](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/vegetation-performance.md#allocate-particle-storage-when-an-effect-needs-it)

**Remove CPU work from repeated updates.** Index the pending transform record per instance and overwrite it on subsequent moves in the same frame. Preserve previous-frame transforms for motion vectors. For streaming, heapify candidates and extract only the pages the current budget permits. Preserve tie ordering so identical camera paths yield identical request traces. [CPU workloads and trace validation](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/docs/performance-audit.md#avoidable-per-frame-cpu-work)

**Keep startup out of automatic quality decisions.** The landscape browser viewer ignores loading and four initial non-loading reports. It steps down after three reports below 28 fps, or two below 14. Its last high-DPI step caps pixels per CSS pixel at one. This controller intentionally holds the chosen lower tier. The underwater controller instead probes for recovery. Choose between these behaviors based on whether settings transitions or sustained loss of detail are more visible in your scene. [Browser preset controller](https://github.com/gokayfem/shader-skills/blob/707e7cd/worlds/landscape-engine/apps/viewer/web/auto-quality.js)

## Reproduce the gallery resolution experiment

Use a full checkout with Playwright and desktop Chrome installed. Keep the two HTML files on the same machine.
The original viewer is self-contained, so you can benchmark it without switching your checkout.

```sh
mkdir -p build
git show 69352bd:gallery/studies.html > build/before.html
python3 tests/profile_resolution.py --chrome --viewer build/before.html alpine-valley volumetric-clouds
python3 tests/profile_resolution.py --chrome alpine-valley volumetric-clouds
python3 tests/profile_resolution.py --chrome --quality 1 volumetric-clouds
python3 tests/profile_resolution.py --chrome --quality 3 volumetric-clouds
python3 tests/profile_resolution.py --chrome ribbed-wreck kelp-passage
```

The probe starts paused at frame zero. It warms each block with five draws, then takes 30 samples in each of
four blocks ordered small, large, large, small. Each cell summarizes 60 draws at one resolution. The measured
interval includes drawing the image pass and reading one pixel to wait for completion. It includes CPU and
readback overhead and excludes startup, simulation stepping and display presentation. Check the reported
renderer, especially when omitting `--chrome`.

| Apple M4 / ANGLE Metal, headless Chrome 158 | 800 × 450 median / p95 | 480 × 270 median / p95 |
|---|---:|---:|
| Alpine valley at 0 s, 69352bd | 86.25 / 96.90 ms | 35.80 / 39.70 ms |
| Alpine valley at 0 s, bounded trace | 64.20 / 71.30 ms | 29.10 / 33.60 ms |
| Clouds at 4 s, 69352bd | 16.80 / 19.30 ms | 6.25 / 8.70 ms |
| Clouds, Interactive | 4.40 / 7.00 ms | 1.90 / 4.40 ms |
| Clouds, Balanced (default) | 11.55 / 13.90 ms | 4.20 / 6.50 ms |
| Clouds, Still | 36.50 / 41.80 ms | 15.30 / 18.40 ms |
| Ribbed wreck | 1.90 / 4.30 ms | 1.25 / 3.30 ms |
| Kelp passage | 1.00 / 2.60 ms | 0.60 / 1.40 ms |

The alpine view retains the same height function, camera and march spacing. For additional shots, pass
`--time 10` or `--time 20` to the alpine command. The cloud revision changes the density spectrum, sky,
mountains and light as well as sampling cost. Use the three current presets for a comparison within that
scene. Interactive is useful while adjusting parameters. Inspect the sun-facing edges and distant clouds
in Still before committing to a lower budget.

In the offline viewer, select **Adaptive · target 60 fps** or **Adaptive · target 30 fps** to exercise dynamic resolution. The viewer takes the median of 45 displayed-frame intervals and waits longer to increase resolution after a slowdown. These modes are frame-time targets. At the lowest resolution, an expensive shader can still exceed its budget.

<!-- FILE: shader/material-sampling.md -->
# Stochastic material sampling and local masks

Use the [patinated brass template](not-included) for surfaces that combine repeating stock material with placed details. Timber, plaster and glazed ceramic can use the same separation. The example uses an analytic tile so the standalone shader needs no textures.

## Inspect the panel

Switch **Stochastic grain** between 0 and 1 in the offline viewer. At 0 the same brush marks recur across the panel. At 1 each lattice vertex supplies a rotation and offset, and the containing triangle blends its three samples. Adjacent triangles share the two seeds along their common edge. Squared and renormalized weights keep more local contrast. The engraving stays in panel coordinates as the grain changes.

Select **Grain / recess / patina**. Red is the grain-derived deposit mask, green is the engraved recess, and blue is their product. Blue must vanish on the flat brass wherever green is zero. To diagnose a lost mask during a material port, temporarily substitute the red channel for the product and compare the same flat patch. Play the animation to move the light. All three masks stay attached to the panel.

Select **Relief normals** to see how the same grain shapes the lit surface. The template differentiates the final blended height, including changes in blend weights. Keep derivative evaluation outside divergent control flow.

## Using image textures

For a texture-backed version, reuse each vertex's UV transform for the color, normal and roughness samples. Transform the pixel gradients along with the UVs and supply them to `textureGrad` to select the mip from the continuous footprint. Hash offsets and chart changes can corrupt an implicit footprint at boundaries. Rotate sampled tangent-space normal offsets back into the common surface frame before blending and normalizing. Filter color in linear light and treat masks as linear scalar data.

Keep lettering, joints and trim in their own authored coordinates. If baking a repeating primary-UV mask into a secondary atlas, use the mesh triangles to map corresponding points. Two faces can share the same secondary UV while requiring different primary-mask values. Give those faces distinct output charts before baking and pad their borders for filtering.

The example trades three evaluations of a small periodic pattern for less repetition. Compare the aligned surface at a fixed output size and under a grazing light before applying the same cost to several texture layers. [SmartImposter ground sampler](https://github.com/SamG-Coder/SmartImposter/blob/34d4cb1/shaders/tri.rchit) · [KingdomComeGlueMapper two-UV audit](https://github.com/SamG-Coder/KingdomComeGlueMapper/blob/47f031a/docs/building-material-audit.md)

<!-- FILE: shader/noise-use-cases.md -->
# Noise learning progression and use cases

A code-backed companion to the ten entries in the **Noise Learning Progression** reference image. The image is a
learning aid, not a specification: base noise, octave accumulation, coordinate transformations and material recipes
are different layers. Start with a scalar field, inspect it, then compose it for a particular subject.

## Contents

- [Find the code](#find-the-code)
- [What the labels mean](#what-the-labels-mean)
- [Ten small recipes](#ten-small-recipes)
- [Putting it together](#putting-it-together)
- [Complete shaders and previews](#complete-shaders-and-previews)
- [Tuning and production use](#tuning-and-production-use)
- [Primary sources and external code](#primary-sources-and-external-code)

## Find the code

All local implementations are in [`../glsl/noise.glsl`](not-included). Hashes come from
[`../glsl/hash.glsl`](not-included). The snippets below call the tested library; bundle them before use.

| Image entry | Local GLSL | Dimensions shipped | Practical use cases |
|---|---|---|---|
| Perlin noise | `gradientNoise`, `gradientNoiseD` | 2D, 3D | Broad hills, wind/weather masks, roughness breakup; analytic derivatives for normals |
| Voronoi noise | `voronoi`, `voronoiBorder`, `smoothVoronoi` | 2D | Rock plates, cracks, cell walls, stained glass, regions |
| Simplex noise | `simplexNoise`, `simplexNoiseD` | 2D | Ripples, flowing lava, animated surface detail; rotating gradients for churning flow |
| Fractal noise / fBm | `fbm`, `erodedFbm` | 2D, 3D fBm; 2D eroded | Multiscale terrain, cloud/dirt masks, rocky detail; slope-damped landscape detail |
| Domain warping | `warpedFbm` | 2D | Marble, agate, distorted cloud bands, alien terrain; use returned `q`/`r` for color |
| Value noise | `valueNoise`, `valueNoiseD` | 2D, 3D values; 2D derivatives | Cheap smooth masks, soft blotches; quantized coordinates for retro blocks |
| Cellular / Worley | `voronoi` F1/F2 and cell ID | 2D | Foam/cells, biome regions, scales, per-stone variation |
| Ridged noise | `ridgedFbm` | 2D | Mountain crests, canyons, veins, rocky heightfields |
| Billow noise | `billowFbm` | 2D, 3D | Puffy smoke, cumulus-like lobes, foam clumps, rounded terrain |
| Hybrid noise | `hybridTerrainHeight` | 2D | Bounded game heightmaps mixing broad hills, warped ridges and cellular detail |

Need a missing dimension, tiling, or different cellular metrics? See the external code table below. A 2D-only
function should not be advertised as a volumetric 3D implementation.

## What the labels mean

- **Perlin-style is gradient noise.** This library uses PCG-hashed gradients and a quintic interpolation curve;
  it does not reproduce the exact samples from Perlin's fixed-permutation reference implementation.
- **Voronoi and Worley overlap.** They describe the same nearest-feature-point family here, not two independent
  algorithms to add together. F1, F2, region IDs, F2−F1 and exact border distance produce different appearances.
- **fBm is an octave recipe**, not a separate base noise. More octaves add frequency bands; they do not add
  erosion, drainage, or a physically simulated cloud.
- **Domain warping transforms coordinates:** evaluate `f(p + strength * warp(p))`. It can distort any base field.
  A river-shaped mask or cave threshold still needs a separate shaping/carving step.
- **Simplex is not universally faster or smoother.** Lattice geometry and evaluation cost differ; benchmark the
  specific implementation, dimension and target GPU. Neither base algorithm automatically produces a layered cloud.
- **Value noise can be smooth.** The library interpolates random corner values with a quintic fade. Blocky values
  come from omitting interpolation or deliberately quantizing the coordinates.
- **Billow and ridges reshape signed noise per octave.** Taking `abs` after the entire fBm sum gives a different
  field. This library's billow also rounds lobes and weights later octaves.
- **Hybrid is a composition strategy.** `hybridTerrainHeight` is this repository's artistic bounded mixture. It is
  not an implementation of Musgrave's specific hybrid-multifractal recurrence.

## Ten small recipes

Each function is a separate usable recipe. Inputs are world/texture coordinates, not pixel coordinates. The normal
shader bundler resolves all library dependencies. Samples intended as masks are clamped into [0,1]; height, density
and material values can then use their own units. These examples are compile-checked with the references.

### 1. Perlin-style: broad hills

Start with one octave so scale is easy to understand. A low frequency controls large landforms. Multiply the
returned value by the desired world-space height. Use `gradientNoiseD` when analytical slope is needed.

```glsl
float studyBroadHills(vec2 world) {
    return clamp(0.5 + 0.7 * gradientNoise(world * 0.35), 0.0, 1.0);
}
```

### 2. Voronoi: constant-width cracks

Use distance to the cell border, not just F2−F1, when a crack must keep a consistent width. `pixelWidth` and
`crackWidth` below are in cell-coordinate units. For a sample at `world * 3.0`, scale its footprint by 3 too.

```glsl
float studyCracks(vec2 world, float crackWidth, float pixelWidth) {
    float border = voronoiBorder(world * 3.0, 0.85).x;
    float aa = max(pixelWidth * 3.0, 0.0001);
    return 1.0 - smoothstep(crackWidth - aa, crackWidth + aa, border);
}
```

Mix a dark crack material with a per-cell rock color. Extruding or displacing this mask creates actual geometry;
the noise alone is only a scalar texture.

### 3. Simplex: churning water or lava

Rotate the lattice gradients to change the pattern in place. The `.yz` derivatives can perturb a normal. This is
flow-like animation; it does not solve fluid dynamics or conserve transported material.

```glsl
vec3 studyChurningSurface(vec2 world, float time) {
    return simplexNoiseD(world * 2.0, time * 0.3);
}
```

The returned gradient is with respect to the scaled input. Multiply `.yz` by 2.0 for derivatives with respect to
`world`. Add more octaves explicitly if the surface needs multiple detail scales.

### 4. fBm: cloud coverage

Combine several frequency bands, then threshold the result into a coverage mask. For a volume, sample the 3D
`fbm` overload and multiply it by a height profile before integrating density and light.

```glsl
float studyCloudCoverage(vec2 world, float time) {
    float n = 0.5 + 0.5 * fbm(world * 0.8 + vec2(time * 0.03, 0.0), 5);
    return smoothstep(0.43, 0.65, n);
}
```

Use `erodedFbm` for a terrain-specific slope-damped look. Its result suggests erosion visually; it is not a
simulation of rainfall, sediment transport or drainage.

### 5. Domain warp: marble veins

Warp the field, then feed it into a band pattern. This gives controllable veins rather than assuming the warped
scalar itself looks like marble. Stronger warp and extra octaves cost more and can alias.

```glsl
float studyMarbleVeins(vec2 world) {
    vec2 q, r;
    float field = warpedFbm(world * 1.2, 3.0, 5, q, r);
    float bands = 0.5 + 0.5 * sin(world.x * 4.0 + 8.0 * field);
    return smoothstep(0.25, 0.8, bands);
}
```

Blend cream/charcoal materials with this mask. Use `q` and `r` separately for mineral color variation. The complete
`pattern-swatches.glsl` template demonstrates a colored warped material.

### 6. Value: smooth masks and retro blocks

Compare the interpolated field against deliberately blocky cells. `hash12` takes integer cell IDs. The blocky
version is intentionally discontinuous and unsuitable for smooth geometric displacement.

```glsl
vec2 studyValueVariants(vec2 world) {
    return vec2(valueNoise(world * 4.0), hash12(floor(world * 4.0)));
}
```

Use the first channel for cheap roughness or weather masks; use the second for per-tile random colors, pixel art
or quick region prototypes. A hash and interpolated value noise have different spatial continuity.

### 7. Cellular / Worley: regions and foam

The same point distribution can drive several effects. `voronoi(...).zw` is a cell ID for stable region choices;
`.x` is F1, `.y` is F2. F2−F1 is useful for stylized boundaries but is not exact border distance.

```glsl
vec3 studyCellularChannels(vec2 world) {
    vec4 cell = voronoi(world * 3.0, 0.85);
    float region = hash12(cell.zw);
    float foam = 1.0 - smoothstep(0.03, 0.16, cell.y - cell.x);
    return vec3(clamp(cell.x, 0.0, 1.0), foam, region);
}
```

The fast 3×3 search is a neighborhood approximation; F2 can miss a candidate at high jitter, as documented on
`voronoi`. Use `voronoiBorder` for the library's two-pass boundary treatment. For Manhattan/Chebyshev metrics or
3D cellular fields, inspect FastNoise Lite's implementation instead of silently reinterpreting Euclidean F1/F2.

### 8. Ridged: mountain crests

Use `ridgedFbm` as a terrain detail layer or as a thresholded vein mask. The inverted absolute-value construction
creates crests; octave weighting gathers fine detail along them.

```glsl
float studyMountainCrests(vec2 world) {
    return ridgedFbm(world * 1.6, 6);
}
```

Mix this with a lower-frequency base so every region is not equally mountainous. Displacement still needs normals,
bounded march steps and distance-dependent detail filtering.

### 9. Billow: puffy density

Use the 3D overload for a solid density field. Combine it with a vertical envelope and a threshold. The envelope
below is zero outside a chosen cloud layer; the result still needs volume integration to look like a cloud.

```glsl
float studyPuffyDensity(vec3 world) {
    float layer = smoothstep(0.0, 0.4, world.y) * (1.0 - smoothstep(1.4, 2.0, world.y));
    return layer * smoothstep(0.08, 0.4, billowFbm(world * 0.9, 5));
}
```

See `volumetric-clouds.glsl` for a complete lighting/integration pipeline; this recipe supplies an alternative
density shape, not a replacement for that pipeline.

### 10. Hybrid: a reusable terrain height

The new library helper warps coordinates, combines broad fBm, ridged detail and cellular breakup, then clamps
the artistic height into [0,1]. It clamps octave count to [1,12] so zero octaves cannot divide by zero.

```glsl
float studyHybridHeight(vec2 world) {
    return hybridTerrainHeight(world * 0.8, 5);
}
```

This is a practical recipe with editable weights, not a universal definition of hybrid noise. Bake it into a game
heightmap or multiply it by a vertical scale for geometry. Biome/material masks should use slope as well as height.

## Putting it together

Build fields with separate jobs: broad hills for silhouette, ridges for mountains, cells for material breakup,
warping for less regular placement, and a shaped contour for a river. Adding every field with equal weight tends
to make a busy surface with no visual hierarchy.

```glsl
vec2 studyTerrainAndRiver(vec2 world) {
    float height = hybridTerrainHeight(world, 5);
    float bend = 0.9 * fbm(vec2(world.y * 0.36, 2.7), 4);
    float riverDistance = abs(world.x - bend);
    float water = 1.0 - smoothstep(0.10, 0.175, riverDistance);
    height = mix(height, 0.19, water);
    return vec2(height, water);
}
```

The river is a designed warped channel; it does not find downhill drainage. Noise cannot promise a traversable
game level, connected cave system or physically valid river network without additional constraints.

## Complete shaders and previews

- [`../templates/noise-progression.glsl`](not-included): ten grayscale tiles, matching
  the table's order. Top row: gradient, Voronoi borders, simplex, fBm, marble warp. Bottom: smooth value, F2−F1
  cellular, ridged, billow, hybrid height. White ticks identify columns 1–5. These are representative studies, not
  reconstructions of the image's exact random seeds or artistic treatment.
- [`../templates/noise-terrain-map.glsl`](not-included): a colored relief map with rocky
  elevations, slope-dependent material, a sandy bank and a carved turquoise river. Debug modes expose height,
  normals and the water mask.
- Existing templates `terrain.glsl`, `volumetric-clouds.glsl`, `pattern-swatches.glsl` show full terrain, cloud and
  material pipelines. Generated standalone code and PNG previews live in the repository's `gallery/` directory.

From the repository root, bundle a complete shader:

```sh
python3 skills/shader-art-coding/scripts/glsl_tools.py bundle skills/shader-art-coding/templates/noise-progression.glsl -o noise-progression.glsl
python3 skills/shader-art-coding/scripts/glsl_tools.py check noise-progression.glsl
```

Paste the bundled output into Shadertoy. For WebGL 2, use the uniform/main wrapper in the test harness; the
templates deliberately follow the repo's Shadertoy interface, without custom uniforms or a `#version` directive.

## Tuning and production use

| Control | Effect | Starting point / caution |
|---|---|---|
| Input frequency | Feature size | Multiply coordinates; larger numbers make smaller features |
| Octaves | Number of detail bands | 4–6 to start; reduce distant or tiny detail; zero octaves return zero for fBm, turbulence, billow and ridges |
| Lacunarity | Frequency multiplier per octave | About 2; noninteger values and rotations reduce aligned repetition |
| Persistence | Amplitude multiplier per octave | About 0.5; larger values add roughness; do not feed negative/nonfinite values |
| Warp strength | Amount of coordinate displacement | 0 for comparison; about 1–3 for exploration; steep warps need filtering |
| Jitter | Cell irregularity | [0,1]; smaller is more regular; changing it moves feature points |
| Threshold / smoothstep | Occupancy and transition | Separate scalar fields from their masks; never use equal smoothstep edges |
| World-space scale | Geometric height or density | Keep normalized noise distinct from meters or extinction coefficients |

For grain on a receding surface, pass `fbmLod` the pixel width in **noise lattice cells**. In uniform fragment
control flow, use the larger of `length(dFdx(q))` and `length(dFdy(q))` for noise coordinates `q`. Inside a
ray-hit branch, estimate surface width from pixel angle × hit distance divided by the absolute view-normal
cosine, then multiply by the material frequency. The terrain template applies this separately to snow and grain.
With eight requested octaves and a footprint of 0.125 cells, only two noise evaluations survive. At 0.5 cells
the result is the mean. Use this for material detail. Changing the field used for intersections can move a silhouette.

For a volume, use `fbmVolumeLod(q, octaves, footprint)` with all distances in the lattice space of `q`.
For isotropic scale `s`, start with `s * max(t * pixelAngle, ds)` for distance `t` and ray step `ds`.
A footprint of 0.5 removes all bands. At zero footprint the result matches `fbm(q, octaves, 2.02, 0.5)`.
The cloud study deliberately filters less along grazing rays to retain distant form. Verify that choice in
motion and against the Still preset. The light march has its own step length and footprint.

For normals, account for the input frequency in the chain rule. For raymarching, noise-displaced or warped fields
are generally not exact SDFs: bound derivatives or use conservative steps. For materials, evaluate colors in linear
space, tonemap HDR once, then encode to sRGB once. Grayscale previews here intentionally display normalized values
directly, so the scalar distributions remain easy to compare.

For games, evaluate in stable world/chunk coordinates to avoid seams, bake expensive static combinations when
appropriate, and use LOD for distant octaves. Do not assume this library's noise tiles at arbitrary periods.

## Primary sources and external code

The local library stays original MIT code. These are primary sources and independently usable implementations,
not vendored dependencies. Preserve each project's notices if reusing its actual code; an article being readable
does not grant permission to copy its shader. Links checked 2026-10-18.

| Technique | Author-maintained source / actual code | Terms and role |
|---|---|---|
| Classic Perlin | [Ken Perlin's improved-noise reference](https://cs.nyu.edu/~perlin/noise/) and [Gustavson's classicnoise2D.glsl](https://github.com/stegu/webgl-noise/blob/master/src/classicnoise2D.glsl) | Perlin page is the algorithm reference; webgl-noise code is MIT, with different sample values from this repo |
| Simplex | [webgl-noise noise2D.glsl](https://github.com/stegu/webgl-noise/blob/master/src/noise2D.glsl), [psrdnoise](https://github.com/stegu/psrdnoise) | MIT implementations; rotating/periodic and higher-dimensional variants differ from this repo's API |
| Voronoi / Worley | [Gustavson's cellular2D.glsl](https://github.com/stegu/webgl-noise/blob/master/src/cellular2D.glsl), [FastNoise Lite GLSL](https://github.com/Auburn/FastNoiseLite/blob/master/GLSL/FastNoiseLite.glsl) | MIT; cellular return modes and distance metrics vary |
| Value | [FastNoise Lite GLSL](https://github.com/Auburn/FastNoiseLite/blob/master/GLSL/FastNoiseLite.glsl) | MIT; value and value-cubic implementations |
| fBm, ridges, warping | [The Book of Shaders, chapter 13](https://thebookofshaders.com/13/) and [FastNoise Lite GLSL](https://github.com/Auburn/FastNoiseLite/blob/master/GLSL/FastNoiseLite.glsl) | Author-written explanation; MIT code alternative in FastNoise Lite; no book code copied here |
| Cellular construction | [The Book of Shaders, chapter 12](https://thebookofshaders.com/12/) | Author-written explanation of feature points, nearest distances and borders; no code copied |
| Billow | [libnoise Billow documentation](https://libnoise.sourceforge.net/docs/classnoise_1_1module_1_1Billow.html) | Explains absolute-value-per-octave billow; its signed/scaled output differs from this library's [0,1] weighted variant |
| Domain warp theory | [Quilez: domain warping](https://iquilezles.org/articles/warp/) | Existing library technique credit; article URL retained, direct retrieval unavailable during this update; chapter 13 above provides an accessible explanation |
| Hybrid composition | `hybridTerrainHeight` and the terrain-map template in this repo | Original MIT example composing the cited primitives; no single canonical algorithm matches the image's generic label |

For external code covering multiple host languages, [FastNoise Lite](https://github.com/Auburn/FastNoiseLite) ships
Perlin, value, cellular, fractal modes and domain warping. Its OpenSimplex2 variants should not be described as the
same implementation as classic simplex. [webgl-noise](https://stegu.github.io/webgl-noise/) also ships classic and
simplex 3D/4D variants. Their performance claims refer to their own code and tests, not this repository.

<!-- FILE: shader/procedural-buildings.md -->
# Procedural buildings and cities

Use this route for architectural massing, towers, streets, windows, roof details and stable per-parcel variation.
The complete starting point is `templates/procedural-city.glsl`. Library helpers are in `glsl/architecture.glsl`.
This shader renders implicit geometry; it does not export editable meshes or implement a full CGA rule engine.

## Contents

- [Construction order](#construction-order)
- [Stable parcels](#stable-parcels)
- [Filtered facade fields](#filtered-facade-fields)
- [Geometry and tracing](#geometry-and-tracing)
- [Materials, lighting and quality](#materials-lighting-and-quality)
- [Use cases and extensions](#use-cases-and-extensions)
- [Sources](#sources)

## Construction order

1. Establish a street grid and parcel IDs in world space.
2. Generate stable dimensions from the parcel ID; reserve roads and margins before adding detail.
3. Compose a podium, main mass, upper setback and roof. Different silhouettes matter more than random windows.
4. Shade the facade with floor/column coordinates; keep facade masks separate from structural distance.
5. Add material families, occupied windows, roof equipment, shadows, ambient occlusion and depth cues.
6. Filter windows and occupation randomness by the ray footprint. Check parcel IDs and march-cost views.

This is the massing hierarchy used in the template. It is inspired by grammar-based architecture, but it is a
fixed procedural recipe rather than an implementation of the full rule language in the cited research.

## Stable parcels

`buildingProfile` takes an integer ID and ordered ranges. It returns height, half-width, half-depth and a discrete
roof-style ID. Half-widths are not full facade widths. Keep the footprint plus podium margin below half the parcel
spacing; changing the seed inputs changes the city, while camera movement does not.

```glsl
vec4 architecturalParcelProfile(vec2 worldXZ) {
    vec2 parcel = domRepeatId(worldXZ, vec2(3.6));
    return buildingProfile(parcel, vec2(2.8, 13.0), vec2(0.75, 1.13));
}
```

For chunked worlds, derive the ID from global coordinates or a global integer chunk ID plus local cell ID. Do not
seed height from camera-relative coordinates. Keep random choices stable across LODs so roofs do not change shape
when the camera moves. The library test checks profile ranges and roof-style discreteness.

## Filtered facade fields

Choose coordinates on the dominant facade plane: X-facing walls use Z/Y, Z-facing walls use X/Y. Divide by window
spacing before calling the filter. `footprint` must also be expressed in these cell units. Supply an explicit
footprint in branches; do not call derivatives after a raymarch or inside material branches.

```glsl
float architecturalWindows(vec2 facadeMeters, vec2 footprintMeters) {
    vec2 spacing = vec2(0.30, 0.43);
    return facadeWindowMask(facadeMeters / spacing, vec2(0.62, 0.65), footprintMeters / spacing);
}
```

The filter integrates a periodic rectangular aperture. It tends toward opening area (`fill.x * fill.y`) when
windows are smaller than a pixel, rather than flickering. At grazing angles enlarge the footprint in the compressed
facade direction. The template uses an explicit ray-footprint estimate; a production renderer can propagate ray
differentials for a better anisotropic footprint.

Occupation randomness is separate from the geometric window mask. Near the camera, hash the building/floor/column
ID to choose lit rooms. In the distance, fade those binary choices toward average occupation. Adding unfiltered
random room brightness after filtering the window shape reintroduces flicker.

## Geometry and tracing

The scene uses tested `sdBox`, `sdRoundBox` and `sdCapsule` primitives. Podium and setbacks are actual surfaces;
windows are material fields. A dark rectangle is not a recessed window. For close architecture, model cavities,
frames, sills and balconies as geometry with appropriate distance bounds.

Per-cell dimensions can make the nearest surface belong to a neighboring cell. The template evaluates a 3×3 grid
around the query, then caps the march step by the horizontal distance to the boundary of the unvisited region.
That cap prevents skipping over a taller block outside the searched cells. It is a traversal bound, not visible
geometry. It stays positive at cell boundaries, so it cannot create a phantom hit there.

All modeled components fit their parcel. If balconies/bridges overhang farther, enlarge the searched neighborhood
and update its unvisited-region cap. For very large or sparse cities, a grid DDA/BVH and analytic ray-box tests are
usually more efficient than evaluating nine detailed buildings at every step.

## Materials, lighting and quality

| Layer | Template behavior | Upgrade for close/high-budget views |
|---|---|---|
| Building masses | Three stacked forms, three roof styles, a hero tower | More silhouette families and explicit grammar rules |
| Facades | Filtered material windows, stable occupied rooms | Frames, recesses, balconies, interiors/parallax volumes |
| Materials | Concrete/metal tint, dark glass approximation | Layered facade materials and reflected scene rays/probes |
| Lighting | PBR direct key, hemisphere fill, AO, soft shadows | Baked or dynamic GI, area lights and reflected emissive windows |
| Atmosphere | Analytic height fog | Physical sky/aerial perspective and volumetric shafts |
| Antialiasing | One sample by default | Set `AA = 4` for a still; tonemap each sample before averaging |

Warm windows are emissive color only. They do not illuminate neighboring buildings. Glass uses an artistic sky
term in its material, not traced interior transmission or full scene reflections. Keep these limits explicit when
using the template as a starting point for a product or architecture visualization.

`DEBUG_MODE` 2 shows normals, 3 parcel IDs, 4 step cost and 5 filtered window coverage. All are compiled/rendered
by the GPU harness, in addition to the beauty view. The numerical test checks periodicity and the filter's
large-footprint mean. Sweep the camera across a parcel boundary to inspect temporal stability.

## Use cases and extensions

- **Game skyline / background city:** keep masses simple, filter windows, fade distant detail and bake static
  lighting. Use instance meshes in an engine when geometry export, collisions or navigation are needed.
- **Hero skyscraper:** retain the mass/setback hierarchy, replace random repetition with intentional floor bands,
  model close recesses, and provide real reflected surroundings.
- **Residential district:** swap tower profiles for gabled roof primitives, smaller floor counts, larger setbacks
  and vegetation masks. Add a road/parcel generator if a non-grid layout is required.
- **Ancient/alien architecture:** combine `domPolar`, columns, arches and bounded decorative repetition. Keep the
  same separation between layout, structural distance, material masks and lighting.

## Sources

- [Müller et al., Procedural Modeling of Buildings, SIGGRAPH 2006](https://doi.org/10.1145/1141911.1141931):
  massing and hierarchical shape grammar concepts. The local shader is an original compact recipe, not their code.
- [Aliaga, Wonka et al., SIGGRAPH 2011 urban-modeling course](https://www.cs.purdue.edu/cgvlab/urban/sg_2011_course/contents.html):
  layout, building design, facades and the distinction between geometric generation and shading.
- [Quilez, filterable procedurals](https://iquilezles.org/articles/filterableprocedurals/): analytic footprint
  integration principle, reimplemented in `facadeWindowMask`.

The local implementation is MIT; no third-party shader source is copied.

<!-- FILE: shader/rendering-pipeline.md -->
# Rendering Pipeline

The order of operations for a finished frame, and the library functions for each stage. Most "it looks off"
problems are pipeline problems: lighting in sRGB, tonemapping after gamma, averaging HDR samples, double encoding,
or fog that ignores the sky.

## Contents

- [Frame anatomy](#frame-anatomy)
- [Raymarching](#raymarching)
- [Lighting](#lighting)
- [Shadows, occlusion, thickness](#shadows-occlusion-thickness)
- [Color and materials](#color-and-materials)
- [Sky, fog and aerial perspective](#sky-fog-and-aerial-perspective)
- [Volumes](#volumes)
- [Exposure and tonemapping](#exposure-and-tonemapping)
- [Antialiasing and filtering](#antialiasing-and-filtering)
- [Performance checklist](#performance-checklist)

## Frame anatomy

```text
for each AA sample:
    camera ray -> march -> normal -> material -> lights (key, fill, bounce, specular) -> fog/atmosphere   [linear HDR]
    exposure, vignette, grain                                                                            [linear HDR]
    tonemap                                                                                               [linear 0..1]
average samples -> linearToSrgb (exactly once) -> ditherTPDF -> fragColor
```

```glsl
vec3 finishPixel(vec3 hdrSum, float samples, float exposure, vec2 fragCoord) {
    // hdrSum must already be tonemapped per sample; this averages, encodes once, then dithers.
    vec3 c = hdrSum / samples;
    return linearToSrgb(c) + ditherTPDF(fragCoord, iFrame);
}
```

Tonemap each sample before averaging: averaging raw HDR lets one sample that hits the sun dominate, so bright edges
stay aliased.

## Raymarching

- `raymarch(ro, rd, tmin, tmax, stepScale)` returns `vec3(t, materialId, steps)`, with `t = -1` on a miss.
- Clip `[tmin, tmax]` analytically before marching: `iBox` / `iSphere` around the scene, `iPlane` for the floor.
  Steps spent in empty space are the most common cost.
- The hit threshold grows with t (pixel footprint), so far geometry does not burn steps or shimmer.
- `stepScale` < 1 only when the field has Lipschitz > 1 (see `sdf-library-guide.md`).
- `calcNormal(p, eps)` with `eps = 0.0005 * t` filters normals in the distance and avoids sparkle.
- Over-relaxation (step `1.2 * d` and fall back when consecutive spheres don't overlap) saves 15-20% on exact fields
  but voids the safety guarantee for bounds; use it only after the scene is final.

## Lighting

Artist units: a light of color C lights a white Lambert surface facing it to C. `shadePBR` and `specularGGX`
already include `NoL`, and π is folded in, so lights multiply directly.

Outdoor rig (the default for landscapes and objects in daylight):

```glsl
vec3 outdoorLight(vec3 p, vec3 n, vec3 v, vec3 albedo, float rough, float metal,
                  vec3 sunDir, vec3 sunCol, float shadow, float ao) {
    vec3 key = shadePBR(n, v, sunDir, albedo, rough, metal) * sunCol * shadow;
    vec3 sky = albedo * (1.0 - metal) * hemisphereLight(n, vec3(0.30, 0.40, 0.55), vec3(0.15, 0.12, 0.10)) * ao;
    vec3 bounceDir = normalize(vec3(-sunDir.x, 0.0, -sunDir.z));
    vec3 bounce = albedo * (1.0 - metal) * sunCol * 0.08 * clamp(dot(n, bounceDir), 0.0, 1.0) * ao;
    vec3 f0 = mix(vec3(0.04), albedo, metal);
    vec3 refl = reflect(-v, n);
    vec3 spec = envBRDFApprox(f0, max(dot(n, v), 0.0), rough) * simpleSky(refl, sunDir) * ao
              * smoothstep(-0.1, 0.3, refl.y);
    return key + sky + bounce + spec;
}
```

Rules that keep it believable:

- AO darkens fill lights only, never the sun. The sun is handled by its shadow.
- Keep albedo around 0.05-0.7 (linear) and brighten the lights, not the albedo. Snow is about 0.85, charcoal 0.04.
- Warm key, cool fill: the sky term is blue, the bounce is the ground color.
- Organic materials: `wrapDiffuse` for soft terminators, `translucency` with `sdfThickness` for backlit leaves, ears
  and wax, `rimLight` for separation from the background.

## Shadows, occlusion, thickness

- `softShadow(p + n * 0.002, sunDir, 0.01, tmax, k)`: k is about 1 / (light angular size). 8 is soft, 32 is crisp.
  Offset the origin along the normal to avoid self-shadow acne.
- `calcAO(p, n, scale)`: scale is the sampling reach in scene units (about 0.1-0.2 of the object size).
- `sdfThickness(p, n, depth)`: an "inverse AO" sampled inside the surface; drive translucency with it.

## Color and materials

- Light in linear. Colors you pick (hex codes, `cosinePalette` presets) are sRGB-encoded: decode with
  `srgbToLinear` before using them as albedo or light color.
- Mix colors in Oklab (`mixOklab`) for gradients without muddy mid-tones; generate hue families with
  `oklchToLinearSrgb(vec3(L, C, h))`, keeping L and C fixed so the swatches have equal weight.
- `blackbody(kelvin)` gives physically plausible light colors: 1800 K candle, 3200 K tungsten, 5500 K sun, 6500 K
  overcast, 10000 K blue sky.
- Metals have no diffuse: `metal = 1` with `albedo` as the specular color (gold `vec3(1.0, 0.78, 0.34)`).

## Sky, fog and aerial perspective

- `simpleSky(rd, sunDir)` is a cheap gradient with sun glow. `atmosphereSky(rd, sunDir, heightKm, intensity)` is
  physically based (Rayleigh + Mie + ozone); work in kilometers.
- Fog must use the sky color, or distant objects turn grey against a blue sky:
  `col = mix(col, sky, distanceFog(t, density))`, or the analytic `heightFog` for valley mist.
- Aerial perspective with a physical sky: attenuate by `exp(-t * atmosphereExtinction(...))` and fill with the sky
  color in a horizon-clamped direction: `normalize(vec3(rd.x, max(rd.y, 0.02), rd.z))`. Below the planet's horizon
  the sky integral jumps (the ray starts hitting the ground), which prints a hard horizontal seam across terrain.
- Sun: `sunDisk(rd, sunDir, angularRadius, pixelAngle)` times a bright color (10-50). It is antialiased and
  limb-darkened.

## Volumes

- Use `volumeStep(radiance, transmittance, sigmaT, inScatter, ds)` with nonnegative extinction and segment length.
  Supply the source per unit length, including scattering density exactly once. For constant coefficients the
  weight is `ds * (1 - exp(-tau)) / tau`, where `tau = sigmaT * ds`. The thin limit is `ds`, even if one color
  channel has zero extinction. Check that splitting a homogeneous step leaves radiance and transmission unchanged.
  Accurate integration within a step still requires enough samples to resolve the field.
- Phase in artist units: multiply `phaseHG` / `phaseDualHG` by 4π so isotropic scattering is 1 and the sun term is
  on the same scale as an ambient color. Without that, the ambient term dominates and clouds look flat.
- In `templates/volumetric-clouds.glsl`, compare 30/2, 52/3 and 96/6 view/light step budgets. Mode 4 shows
  early termination, mode 5 maps opacity to red and midpoint density to green, and mode 6 separates direct
  and ambient light. With zero coverage or extinction, mode 5 should go black and the final view should show clear sky.
- A fixed per-pixel jitter avoids shimmer when no history is available. With temporal accumulation, vary
  the jitter across frames and reject invalid history. For tinted media, terminate only when all three
  transmission channels are sufficiently small.
- Sparse heterogeneous volumes: separate homogeneous analytic transmission (`slabTransmittance`) from bounded
  stochastic tracking (`deltaTrackFreeFlight`, `ratioTrackStep`, `deltaTrackAccept`) and deterministic reference
  quadrature (`quadratureStep`). Pack discrete 3D grids into 2D atlases (`atlasCoord3D`, `sampleTrilinearAtlas`)
  with a `+1`-padded `(BRICK_SIZE + 1)^3` brick majorant table (`brickMajorantFetch`) and skip empty bricks via 3D
  DDA (`brickDdaInit`, `brickDdaStep`) with finite loop caps and bound-violation counters. See
  `templates/sparse-fog-transport.glsl` and `multipass/sparse-volume-grid/`.

## Exposure and tonemapping

| Tonemapper | Use |
|---|---|
| `tonemapAgX` (default) | 3D scenes, glows, fire, skies, volumes: highlights roll off to white with no hue skew |
| `tonemapAgXPunchy` | stylized 3D with more contrast and saturation |
| `tonemapNeutral` | 2D art, product shots, palette-faithful work: [0, 0.76] passes through untouched |
| `tonemapACES` | the saturated filmic look; darker, so raise exposure about 1.6x |
| `tonemapReinhard` | quick previews |

Expose first (`col * exposure`), then tonemap, then encode. A purely LDR 2D piece can skip tonemapping. Never
tonemap or encode twice: a washed-out, low-contrast image usually means double encoding.

## Antialiasing and filtering

- Supersampling: loop `i < AA` with `aaOffset(i)` (R2 sequence), tonemap per sample, average, then encode.
- 2D shapes: `fillAA(d, px)` and `strokeAA(d, halfWidth, px)` with `px = 2.0 / iResolution.y` work everywhere.
  `fillAA(d)` uses derivatives and is only valid outside branches and loops.
- Patterns on surfaces: filter instead of supersampling. `filteredChecker`, `filteredGrid` and `filteredStripes`
  integrate over the pixel footprint. In a raymarcher the footprint is `t * 2.0 / (iResolution.y * focal)`, which
  needs no derivatives.
- Noise: fade octaves whose period approaches 2 pixels instead of letting them alias.

## Performance checklist

- Bound the march (analytic clip) and keep `RAYMARCH_MAX_STEPS` reasonable; check `DEBUG_MODE 4`.
- Put expensive sub-scenes behind a cheap bounding test: `float b = sdBox(p - c, size); if (b > res.x) return res;`.
- Evaluate detail noise only where the base field says it matters (clouds: skip when coverage is 0).
- Use fewer octaves for shadow, AO and light-march samples than for the primary hit.
- Prefer analytic derivatives (`gradientNoiseD`) over 4-6 extra noise evaluations for normals.

<!-- FILE: shader/research-studies.md -->
# Research studies for procedural art

Choose a technique by the change that should remain visible in motion. The offline viewer exposes the camera elevation, wingbeat, optical period, side light, cylinder radius and reaction rates for the relevant studies. Build it from the installed skill with `python3 scripts/build_viewer.py studies.html` and open the file in a WebGL2 browser.

## A black hole with a visible far side

Start with `templates/lensed-disk.glsl`. A null geodesic stays in a plane through the black hole. In units of the Schwarzschild radius, set (u=1/r) and integrate (u''=1.5u^2-u) with respect to orbital angle. A radial basis and its perpendicular in that plane reconstruct the ray in 3D. Disk-plane crossings recur every π radians. Evaluate the radius at the crossing angle, accept emitting material between 3 and 13 Schwarzschild radii, and continue tracing through the empty inner gap.

Lower the camera elevation until the direct face becomes a narrow band. The back of the disk should still arch above the shadow. In diagnostic view 3, blue marks an emitting crossing after at least half a turn. The GPU tests bracket the capture threshold on both sides of the critical impact parameter. The material uses an artistic radial temperature profile and orbiting filaments. A spinning black hole requires a different spacetime. Bruneton uses precomputed beam tracing and pixel integration for stellar images. This example uses fixed-step RK4, one ray per pixel and procedural stars. [Bruneton, 2020](https://arxiv.org/abs/2010.08735)

**Animate the gas at a fixed camera.** In the viewer, enable **Cache light paths**. A full-resolution RGBA32F texture retains either the disk intersection and frequency shift, the escape direction, or a capture tag. New animation times only evaluate emission and background shading. Editing camera elevation or resolution invalidates the texture. A 100-frame fixed-camera shot integrates each pixel’s orbital path once. Pixel shading, sampling and display still run on every frame. In a 100-frame check on Chromium SwiftShader at 480 × 270, the direct and cached outputs matched in all 8-bit RGB channels. Warm median frame time was 9.4 ms direct and 2.5 ms cached, including readback. The bake took 103 ms in that run. Reproduce with `python tests/check_viewer.py --disk-frames 100` from the repository. For continuous camera motion use direct tracing or a camera-independent transfer table.

**Try another shot.** Keep the camera nearly edge-on, reduce the disk’s outer radius and use diagnostic view 3 to isolate the secondary image before grading it. For a high-contrast starfield, supersample the background where the lens compresses it into arcs.

## A butterfly that flashes blue

Start with `templates/morpho.glsl`. The leading and trailing wings have separate outlines. Veins and the dark border belong to the wing coordinates. The blue return responds to the tilt of each wing, local curvature, and variation among scale orientations. Its peak wavelength follows an effective periodic-stack model. The sample maps that peak to a restricted blue–cyan palette.

Pause the viewer and change the layer period. The blue membrane should change while the border stays dark. Restart the wingbeat and watch the two sides flash at different times. A full Morpho scattering model would include the distribution of lamellar heights and directions. Scale curvature also changes how widely a flash is visible. [Kinoshita et al., 2002](https://forma.katachi-jp.com/abstract/1702/17020103.html) · [Morpho wing-scale curvature study](https://doi.org/10.1098/rsbl.2024.0358)

**Try another shot.** Make a close crop of one wingtip at grazing incidence. Broaden the distribution of scale tilts while keeping the dark apical spots fixed. Compare images at the same point in the wingbeat.

## A comb jelly under side light

Start with `templates/comb-jelly.glsl`. An analytical ellipsoid gives both interfaces and the length of the underwater light path. Evaluate eight meridians at each interface. Vary plate orientation along latitude in a traveling wave. Composite the far rows through the gel first and add the near rows last. The study uses a procedural spectral palette to represent the color change caused by the beating cilia.

Set **Side light** to zero while paused. The colored rows disappear and the surrounding water and body rim remain visible. In view 3, red and green distinguish the two interfaces. The rim models scatter and the offset background approximates weak refraction. The measured organ has a coherent ciliary structure. The shader resolves the row pattern at body scale. [Optical properties of the iridescent organ of Beroë cucumis](https://doi.org/10.1103/PhysRevE.73.041916)

**Try another shot.** Rotate toward the long axis and track one wave from pole to pole with a narrow moving light. Keep rear-side contrast lower so the direction of travel stays legible.

## An engraving made from a velocity field

Start with `templates/streamline-press.glsl`. A uniform stream plus a doublet gives tangential flow at the boundary of a cylinder. Integrate short streamlines forward and backward from each pixel. Average paper noise along those paths with a tapered kernel. This produces marks aligned with the flow even where it turns sharply. Use physical speed separately from tracing direction: direction determines the engraving strokes and the potential controls moving accents.

Change the radius while watching the stagnation points. Strokes should bend around the obstacle and realign downstream. The symmetric field describes steady inviscid flow. To depict alternating shed vortices, supply a time-dependent velocity field or a simulated velocity texture. `QUALITY 1` halves the tap count in both tracing directions. [Cabral and Leedom, 1993](https://www.osti.gov/servlets/purl/10185520-hIb0EP/) · [MIT cylinder-flow derivation](https://web.mit.edu/fluids-modules/www/potential_flows/Lectures/lec10/lecture10.pdf)

**Try another shot.** Replace the velocity field with wind sampled from a map, then paint paths crossing a single mountain pass. Keep the source noise stable over time and use the kernel length to control the stroke length.

## Grow a pattern with feedback

Use `multipass/reaction-diffusion/`. Buffer A stores concentrations U and V in red and green. One Euler step adds diffusion from a four-neighbor Laplacian, the reaction UV², feed and removal. The image pass derives normals from concentration differences and lights the pattern like raised ink. The viewer advances five fixed steps per displayed frame. Reset replays the deterministic initial field. A pointer stroke seeds new material.

In Shadertoy, bind **Buffer A to its own channel 0**, then bind **Buffer A to Image channel 0**. Use floating-point buffers, integer fetches for the solver and linear filtering for the display. Enter the two bundled files in their corresponding passes. A single displayed frame advances one solver step on Shadertoy. Preserve separate read and write textures in WebGL. The viewer uses a 320 × 180 simulation grid, independent of display resolution.

Change feed or removal while running. Give the field several hundred steps to respond. The test compares the initial state with step 400, checks that the concentrations remain finite and checks reset against the original field. Parameter values depend on the time step, diffusion coefficients and stencil. [Pearson, Complex Patterns in a Simple System](https://arxiv.org/abs/patt-sol/9304003)

**Try another shot.** Keep the same initial seed and render the field once as flat pigment and once with raking light. This isolates pattern formation from the material used to show it.

## Cache a landscape across camera motion

Use `python3 scripts/build_alpine_cache.py output-directory` to generate the two passes from the alpine scene. Bind Buffer A to its own channel 0 and to Image channel 0. Use linear filtering on Image, clamp wrapping, floating-point storage and no mipmaps. Buffer A saves the world-space height field and copies it on subsequent frames. The offline viewer retains a single texture and skips the copy.

This example uses one fixed rectangle. Inside it, bilinear interpolation changes fine ridges and consequently some normal and shadow samples. Outside it, the image shader evaluates the original terrain. Elevation textures are also the underlying representation in GPU geometry clipmaps, where nested levels update around the camera. For a much longer route, that moving representation would avoid falling back to procedural evaluation. [Asirvatham and Hoppe, GPU-based geometry clipmaps](https://hhoppe.com/proj/gpugcm/)

To compare a change, run `python tests/compare_alpine_cache.py` from the repository root. It records bake time, feedback-copy time, paired warm timings, absolute RGB error and side-by-side images at three camera positions. Compare on the target GPU at the intended display and atlas resolutions.

## Tidal inlet with sluice gate and mobile sediment

Use `multipass/tidal-inlet/` with the declarative `kind: "pipeline"` engine in `viewer/viewer.js`. Three ping-ponged `RGBA32F` `NEAREST` targets (`flux`, `state`, `diag`, default `256 × 144`) advance on a fixed clock (`fixedDt = 0.008 s`, `4` substeps/frame) across a `48 m × 32 m` meandering marsh inlet (`X ∈ [-24, 24]`, `Z ∈ [-16, 16]`) bisected by a stone sluice weir at `x = 0`:

1. `flux.glsl` computes non-negative 4-pipe outgoing volumetric fluxes (`m^3/s`) using Audusse hydrostatic face reconstruction across `z_f = max(max(b_self, b_nbr), y_gate_face)` (zero spurious flow on wet-dry banks and closed gates) and Lisyarus-style per-cell outflow scaling `K = min(1.0, h * dx * dz / (dt * sum(out)))` so depth never goes negative.
2. `state.glsl` updates water depth conservatively, tracks bank wetting/drying (`wetness`), and—when `SEDIMENT_RATE > 0`—advects suspended sediment upwind along exact `flux.curr` with erodibility-weighted scour and deposition that keeps masonry (`inletErodibility == 0`) untouched and preserves `bed + sediment`.
3. `diag.glsl` records velocity `(vx, vz)` and cumulative boundary water/sediment ledgers (`m^3`), reset at `iFrame == 0`.
4. `image.glsl` raymarches the heightfield, SDF masonry piers, liftable steel sluice gate, Fresnel/Beer-Lambert water optics, turbidity, and six diagnostic modes (`DEBUG_MODE 0..5`).

Switching `INIT_MODE` to `3` and resetting keeps the evolved bed for a second flood over the altered channel. Reproduce all conservation, lake-at-rest, 3-probe wave-arrival, boundary-ledger, and mobile-sediment checks with `node tests/check_tidal_inlet.mjs`. ([Audusse et al., 2004](https://doi.org/10.1137/S1064827503431090) · [Mei, Decaudin and Hu, 2007](https://dl.acm.org/doi/10.5555/1338439.1338496) · [Lisyarus](https://lisyarus.github.io/blog/posts/simulating-water-on-gpu.html))

## Grass contact field across LOD

Use `multipass/grass-contact/` for persistent contact simulation or `templates/meadow-wind.glsl` for a single-pass wind-and-wake baseline. Buffer A stores a 128 × 128 world-anchored toroidal grid (plus a metadata row `y = 128`) in `RGBA32F`: `.rg` holds horizontal displacement, `.b` holds contact weight, and `.a` holds arithmetic-packed velocity. On every fixed `1/60` s step, Buffer A centers the grid on the probe, clears newly exposed rows/columns (or the full grid on teleport), applies contact deflection, and advances critically damped recovery (`foliageContactStep`). The Image pass feeds the sampled displacement and weight into `foliageCombineWindContact` and `foliageDeformPoint` for near 3D blades, and applies `foliageCoverNormal` and `foliageCoverAO` to far ground cover so trails survive crossing the LOD boundary.

In Shadertoy, bind **Buffer A to its own channel 0** and to **Image channel 0** with nearest filtering. In the offline viewer, use `PROBE_MODE`, `PROBE_X`, `PROBE_Z`, `LOD_BOUNDARY`, and camera/sun sliders (or URL params and `stepDisplay(dt)`) to test teleportation, 30 vs 120 FPS fixed-step replay, and LOD boundary transitions.

## Compare sparse volume estimators on a brick grid

Start with `templates/sparse-fog-transport.glsl` for the single-pass analytic sun-shaft field, and `multipass/sparse-volume-grid/` (assembled via `python3 scripts/build_sparse_volume.py output-directory`) for the baked 64 × 32 × 32 cell lattice (`65 × 33 × 33` samples) and `16 × 8 × 8` `+1`-padded brick majorant atlas. Two narrow fog strands sit at `x ≈ -1.42` and `x ≈ +1.42` with a strictly zero gap across `x ∈ [-0.82, +0.82]`.

Switch `TRANSPORT_MODE` between brick-DDA ratio tracking (`0`), naive global-majorant ratio tracking (`1`), and deterministic fine-step quadrature (`2`), and vary `WORK_CAP` to observe finite-cap bias versus unbiased ratio tracking. Use mode 4 to inspect density evaluation cost and bound-violation/cap-exit flags, mode 5 for optical depth, and mode 6 for estimator error against quadrature. In Shadertoy, bind **Buffer A to its own channel 0** and **Image channel 0** using floating-point `NEAREST` filtering and `CLAMP_TO_EDGE` wrapping.

## Crack-free 2:1 mesh terrain from orbit to ground

Select **Terrain Lod** in `gallery/studies.html?scene=terrain-lod` (sources in `viewer/terrain-lod.js` and `multipass/terrain-lod/`). The study runs an interactive WebGL2 2:1 balanced quadtree in both flat (`?mode=flat`) and 6-face cube-sphere (`?mode=sphere`) modes with explicit 2-slot edge neighbor tracking, 16-case stitched index buffers, neighbor-LOD normal repair, and canonical 3D direction sampling across all 12 cube edges and 8 cube corners. Toggle **Freeze LOD** (`?freezeLOD=1`) to sweep the camera across static LOD boundaries without asynchronous replacement hiding holes, switch to **Seam / LOD wireframe** (`debug=3`) or **Neutral grayscale** (`debug=1`) to verify zero cracks and zero lighting seams, or run `python3 tests/check_terrain_lod.py`. [hello-terrain (`balance2to1.ts`, `seams.ts`)](https://github.com/kenjinp/hello-terrain/blob/b203ef2b38224af7179a1213fca34cff66a60def/packages/three/src/quadtree/balance2to1.ts) · [SimonDev (`ProceduralTerrain_Part10`)](https://github.com/SimonDevYoutube/ProceduralTerrain_Part10/blob/09448f7cf6fa98a624cb50999109cafd378295a8/src/terrain-builder-threaded-worker.js)

## Bake a triangle mesh to a 3D SDF with an error budget

Start with `templates/mesh-sdf-baker.glsl` (single-pass isotropic trilinear voxel sampling + exact 8-triangle octahedron via `udTriangle` and `triangleSolidAngle`) or the two-pass `multipass/mesh-sdf-baker/` study (128 × 64 × 64 isotropic mesh SDF baked into a 1024 × 512 `RGBA16F` Z-slice atlas and traced via `sampleSdfAtlas` and `raymarchRefined`). The offline Python baker `scripts/bake_mesh_sdf.py` builds closed outward-oriented torus and hollow thin-walled seed-capsule meshes, accelerates closest-triangle queries with a BVH and angle-weighted pseudonormals, and independently cross-checks signs against 3-axis ray parity and the generalized winding number.

Compare **Refined stepping** (`STEP_MODE = 1`, conservative narrow-band stepping + 6-step zero-crossing bisection) against naive sphere tracing (`STEP_MODE = 0`), and lower **Wall thickness** below one voxel in view 5 to expose missed walls and sign collapse. Keep 2D Jump Flooding (`multipass/jfa-2d-slice/`, `jfaStep2D` + `jfaDistance2D`) as a 2D slice experiment and inspect view 4 (pixel error heatmap) to characterize seed quantization and jump artifacts. Reproduce the 32³/64³/128³ error sweep, subvoxel offset checks, grazing-ray miss rates, thin-wall expected failure, and 2D JFA error characterization with `python3 tests/check_mesh_sdf.py`. [Garrett Johnson, three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh) · [XorDev, GM_JFA](https://github.com/XorDev/GM_JFA)

## A seed head built from anisotropic 3D Gaussians

Start with `templates/seed-head-splats.glsl` and `glsl/splat.glsl`. Subpixel plant filaments shimmer or vanish under camera motion when point-sampled. Each coma strand is partitioned into oriented anisotropic 3D Gaussians (`splatCov3D`), transformed to view space, checked against the near plane before Jacobian division, projected to 2D ellipses (`splatProject2D`), validated for finite positive eigenvalues (`splatValidCov2D`), and clamped to a minimum screen footprint with energy-preserving opacity compensation (`splatClampFootprint`).

Compare the real-time depth-sorted splat renderer (`RENDER_MODE 0`) directly against the supersampled exact curve reference (`RENDER_MODE 1`, `DEBUG_MODE 6` split) on the exact same strand positions. Tilt `CAMERA_TILT` toward 1.55 rad for end-on foreshortening and lower `CAMERA_DIST` below 1.1 to cross the near plane without giant quads or holes. Reproduce the full sweep with `python3 tests/check_seed_splats.py`. [Zwicker et al., 2002](https://doi.org/10.1109/TVCG.2002.1021579) · [Kerbl et al., 2023](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) · [MichaelMoroz/VRChatGaussianSplatting](https://github.com/MichaelMoroz/VRChatGaussianSplatting/blob/b9e3db370ce017460eeb96e70ddc6a7c3eeb48c1/Shaders/GSMath.cginc#L74)

<!-- FILE: shader/sdf-library-guide.md -->
# Modeling With the GLSL Library

How to build shapes and patterns with `glsl/`: the scene contract, which distances can be trusted for what,
blending, repetition, deformation, noise, and the WebGL pitfalls that break shaders on Shadertoy.

## Contents

- [Workflow](#workflow)
- [Coordinates and local spaces](#coordinates-and-local-spaces)
- [Exact, bound, approx](#exact-bound-approx)
- [Booleans and smooth blends](#booleans-and-smooth-blends)
- [Repetition](#repetition)
- [Deformation, displacement and warps](#deformation-displacement-and-warps)
- [From 2D to 3D](#from-2d-to-3d)
- [Noise and hashing](#noise-and-hashing)
- [Shaping functions](#shaping-functions)
- [WebGL and Shadertoy pitfalls](#webgl-and-shadertoy-pitfalls)
- [Debugging fields](#debugging-fields)

## Workflow

1. Find building blocks: `python3 scripts/glsl_tools.py search petal leaf` or read `references/library-index.md`.
2. Write the shader against library names (`sdRoundCone`, `smin`, `fbm`, `softShadow`, ...) without pasting them.
3. Bundle: `python3 scripts/glsl_tools.py bundle shader.glsl -o out.glsl` inlines the referenced helper families, in
   declaration order, so `out.glsl` pastes straight into Shadertoy.
4. Check: `python3 scripts/glsl_tools.py check out.glsl --standalone` lints for WebGL1 leftovers, sine hashes, missing `mainImage`,
   and compiles with `glslangValidator` when installed.

Scene contract for raymarching: define `vec2 map(vec3 p)` returning `vec2(distance, materialId)`. `raymarch`,
`calcNormal`, `softShadow`, `calcAO` and `sdfThickness` all call it. Combine objects with plain comparisons:

```glsl
vec2 map(vec3 p) {
    vec2 res = vec2(p.y, 1.0);                                  // ground, material 1
    float body = sdRoundCone(p - vec3(0.0, 0.3, 0.0), 0.35, 0.18, 0.6);
    if (body < res.x) res = vec2(body, 2.0);                     // material 2
    return res;
}
```

## Coordinates and local spaces

- Screen: `vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;` (y in [-1, 1], aspect preserved).
  One pixel is `2.0 / iResolution.y` in these units.
- Move or rotate the point, never the shape: `sdBox(p - center, size)`, `q.xz = rot2(angle) * q.xz`.
  `rot2(a) * v` rotates v counter-clockwise by a. A hand-written `mat2(c, -s, s, c)` rotates the other way.
- Uniform scale keeps distances exact if you scale the result back: `sdShape(p / s) * s`.
  Non-uniform scale is only a bound: multiply by the smallest scale factor.
- Mirror for symmetry, then break it: `p.x = abs(p.x)` makes two eyes from one; add asymmetry after.

## Exact, bound, approx

Every SDF in the library is tagged and tested on the GPU (`tests/properties.py`):

| Tag | Meaning | Safe for |
|---|---|---|
| `@exact` | true Euclidean distance | marching, soft shadows, AO, offsets (`opRound`, `opOnion`), smooth blends with predictable width |
| `@bound` | never overestimates (Lipschitz <= 1) | marching (may take more steps), shadows; offsets come out uneven |
| `@approx` | exact surface, may overestimate | march with `stepScale` 0.7-0.8; avoid for offsets and onion shells |

Lipschitz constant L: how fast the field can change per unit of movement. Sphere tracing is safe only if L <= 1;
otherwise steps overshoot and punch holes or show striping. When L > 1 (displacement, warps, twist), either divide
the distance by L or pass `stepScale = 1/L` to `raymarch`.

## Booleans and smooth blends

- `opUnion` (min) is exact outside but too deep inside. `opIntersect` and `opSubtract` (max) are exact inside but
  underestimate outside. All are safe to march.
- When interior distances matter (inner-penumbra shadows, thickness, `opOnion` of a union), prefer an exact concave
  primitive: `sdDeathStar` (sphere minus sphere), `sdCutHollowSphere`, or 2D `sdMoon` / `sdArc` extruded or revolved.
- `smin(a, b, k)`: k is the blend width in distance units; shapes start blending when `|a - b| < k`, and the
  maximum bulge is `k/4`. Use `sminCubic` for close-up glossy surfaces (C2, no seam in highlights).
- `sminBlend` also returns a weight: use it to blend material colors across the join (skin into cloth, glaze into
  glaze). See `templates/raymarch-sdf.glsl`.
- Smooth unions are not associative. Blend in a fixed order (torso, then limbs, then details), and keep k smaller
  than the smallest feature being blended.
- `opChamferUnion`, `opStairsUnion`, `opEngrave` assume the surfaces meet at about 90 degrees. Keep r much smaller
  than the objects.

## Repetition

`domRepeat(p, s)` evaluates a single cell. That is exact only when every instance is identical and stays inside its
own cell. If instances vary (random height, radius, rotation, jitter), the nearest surface may belong to a neighbor
cell. Then you must check the neighbors on the side the point leans toward:

```glsl
float sdPillarField(vec3 p, float spacing) {
    vec2 id = domRepeatId(p.xz, vec2(spacing));
    vec2 side = sign(p.xz - spacing * id);
    float d = 1e10;
    for (int j = 0; j < 2; j++)
    for (int i = 0; i < 2; i++) {
        vec2 cell = id + vec2(float(i), float(j)) * side;
        float h = mix(0.5, 2.0, hash12(cell));
        vec3 q = vec3(p.x - spacing * cell.x, p.y - h, p.z - spacing * cell.y);
        d = min(d, sdRoundBox(q, vec3(0.2, h, 0.2), 0.03));
    }
    return d;
}
```

Polar repetition has the same rule. `domPolar` is exact for shapes symmetric about their sector's center line. For
asymmetric or varying petals, evaluate the sector and the neighbor p leans toward. `domPolarPair` returns both ids
and `domPolarSector` rotates into either one:

```glsl
float sdPetalRing(vec2 p, float n) {
    vec2 ids = domPolarPair(p, n);
    float d = 1e10;
    for (int i = 0; i < 2; i++) {
        float k = (i == 0) ? ids.x : ids.y;
        vec2 q = domPolarSector(p, k, n);                  // this sector's center line on +X
        float len = 0.5 + 0.2 * hash11(k);                 // per-petal length
        d = min(d, sdUnevenCapsule(vec2(q.y, q.x - 0.15), 0.08, 0.02, len));
    }
    return d;
}
```

Other repetition tools: `domRepeatLimited` (finite grids of windows, keys, posts), `domRepeatMirror` (neighbors
flipped so border-touching shapes join seamlessly), `domFold` (kaleidoscopes, KIFS fractals).

## Deformation, displacement and warps

| Operation | Lipschitz after the change | Fix |
|---|---|---|
| `domTwist(p, k)`, max radius R | `L = a/2 + sqrt(1 + a*a/4)`, a = kR | divide by L |
| `domBend(p, k)` | about `1 + kR` | divide by L |
| displacement `d + A * n(p)` | `1 + A * Lip(n)`; for `sin(f x)` terms Lip = f | stepScale = 1/L |
| domain warp `d(p + A * w(p))` | `1 + A * Lip(w)` | stepScale = 1/L; large warps fold space |

Get as close as possible with exact operations first, then add the smallest displacement that reads.

## From 2D to 3D

- `opExtrude(p, d2(p.xy), h)` turns any exact 2D shape into an exact slab: logos, coins, cookie cutters, petals with
  thickness.
- `opRevolve(p, o)` returns a 2D point for a profile: vases, bottles, chess pieces, mushrooms, wheels.
- `opElongate(p, h)` stretches a shape and keeps interior distances exact: `sdSphere(e.xyz, r) + e.w` is a capsule.

## Noise and hashing

- Hashes take integer-valued inputs (cell ids, pixel coordinates, frame numbers) and drop fractions, which avoids
  undefined negative float-to-uint conversion and the -0.0 vs 0.0 mismatch. Scale continuous values first.
- Never use `fract(sin(dot(p, k)) * 43758.5453)`: `sin` precision is undefined across GPUs, so the pattern changes
  between machines and degrades at large coordinates.
- Use noise in tiers: low frequency for silhouette and mass, mid for material breakup, high for grain. Do not use
  the same noise for shape, color and roughness. Offset or rotate the inputs so the controls stay independent.
- Picking a noise: `gradientNoise` / `fbm` for general use, `simplexNoiseD` for isotropic noise with a gradient (animate
  its rotation for flow noise that churns in place), `valueNoiseD` / `gradientNoiseD` (2D and 3D) when you need
  analytic normals, `erodedFbm` for mountains, `ridgedFbm` for crests and veins, `turbulence` for creased fire and
  marble veins, `billowFbm` for puffy lobes, `warpedFbm` for marble and smoke, `voronoi` for cells and stones,
  `voronoiBorder` for constant-width cracks and leading, `smoothVoronoi` for soft organic cells, `curlNoise` (2D or
  3D) for divergence-free swirling flow.
- Keep coordinates bounded: float precision is about 0.001 at 1e4 and 0.008 at 1e5. Wrap long animations with `mod`.

## Shaping functions

`common.glsl` has the classic art-control curves: `linearstep`, `cubicPulse` (bands and rings), `expImpulse`
(impacts, heartbeats), `gain` (contrast around 0.5), `parabola` (petal and leaf width along length),
`almostIdentity` (soft floors). Name masks by their visual role (`snowMask`, `rimMask`) and show each as grayscale
before it drives color.

## WebGL and Shadertoy pitfalls

- No `?:` on structs (WebGL rejects it). Pack results into `vec2`/`vec4`, or use `if`.
- No implicit int to float: `2 * PI`, `clamp(x, 0, 1)` and `sqrt(2)` fail. Write `2.0`, `0.0`, `1.0`.
- `mod(x, y)` is floor-based (always >= 0 for y > 0); `int()` truncates toward zero, so floor before converting.
- `round()` at .5 is implementation-defined. Use `floor(x + 0.5)`.
- `atan(y, x)` is undefined at (0, 0); `pow(negative, y)`, `sqrt(negative)`, `acos(|x| > 1)`, `log2(0)` and
  `normalize(vec3(0))` produce NaN. Clamp or guard; one NaN poisons an AA average.
- `smoothstep(e0, e1, x)` with `e0 >= e1` is undefined in GLSL ES 3.00. Use `1.0 - smoothstep(e1, e0, x)`.
- `dFdx`/`dFdy`/`fwidth` are undefined inside non-uniform branches and loops. Compute them before branching, or use
  an explicit pixel size (`fillAA(d, px)`).
- Large `map()` functions inlined into several loops can crash WebGL compilers. The library's loops start at
  `ZERO` (`min(iFrame, 0)`) to prevent that; copy the trick into your own loops that call `map`.
- Shadertoy provides `#version`, precision and uniforms; never add your own `#version`. There are no custom
  uniforms (no `iDebugMode`), so use `#define DEBUG_MODE 0`.

## Debugging fields

Use the pack's `DEBUG_MODE` convention (see `glsl/debug.glsl` and `composition-and-debugging.md`):
`0` final, `1` distance field, `2` normals, `3` material ids, `4` step count, `5` masks, `6` lighting terms.

- `debugDistance(d)` on a 2D slice through the scene reveals wrong signs, bad scale and kinked blends.
- `debugHeat(steps / maxSteps)` finds expensive regions and overshooting fields (bright speckle near edges).
- If a field is noisy in grayscale, it will be noisy after coloring. Fix the field, not the palette.

<!-- FILE: shader/shader-art-coding.md -->
---
name: shader-art-coding
description: >-
  Create, debug, optimize, port and explain procedural GLSL fragment shaders for Shadertoy
  (mainImage) and WebGL2 (GLSL ES 3.00). Use for .frag or .glsl code, SDF raymarching,
  procedural textures, terrain, water, volumetric clouds, generative graphics, lighting and
  multipass feedback. Includes a tested shader library, bundler, checker and offline preview.
  Excludes HLSL, Unity ShaderLab, CSS-only graphics and non-graphics compute tasks.
license: MIT
metadata:
  hermes:
    tags:
      - shader
      - glsl
      - shadertoy
      - procedural-art
      - raymarching
      - sdf
    category: development
---

# Shader Art Coding

Start from the intended image and the target host. For a repair, reproduce the failure with the original
camera and inputs. For an explanation, trace the relevant function and caller. Preserve the user's interface,
including existing uniforms and texture bindings, unless a port requires changing them.

## Workflow

1. **Choose a representation.** For a new visual, identify its subject, framing, material, lighting and motion.
   Look for ready-to-use examples first in [GLSL Studies](https://github.com/gokayfem/glsl-studies). Match a
   preview by subject, then check the source, license, uniforms and dependencies. For offline work, diagnostics
   or a missing match, use [the bundled examples](not-included).
2. **Find the working code.** Run `python3 scripts/glsl_tools.py search <words>` and
   `python3 scripts/glsl_tools.py examples <exactName>` from this skill's directory. Read the closest
   implementation and its actual debug branches. Call the library helpers by name.
3. **Review the image.** Save the initial view and inspect the largest visible error. Test shape, contact and
   motion before adding detail. Change its cause, render the same view and challenge the fix with a second
   angle or time. Watch moving edges, reversals and resets. See the [visual review](shader-workflow.md).
   For [cinematic shots](cinematic-shots.md), track a contact or highlight across consecutive
   frames. Check the camera, pose and light at the same shutter time before adjusting surface detail.
4. **Measure changes.** For optimization, isolate the costly pass and compare the complete workload at fixed
   size, quality, inputs and camera path. Separate startup from warm runs. Report the renderer, timing source,
   sample count, median and p95 milliseconds. Compare matched crops and motion. Label unmeasured expectations.
   Use the [benchmark procedure](frame-budgets.md).

For a focused comparison, look up a function signature in [the showcase catalog](not-included).
Each entry has a baseline and an applied example. Function baselines are new demonstrations. The multipass
and world comparisons are single-pass adaptations. Check the native host for buffer and simulation behavior.
Run `python3 scripts/build_showcases.py` in this skill directory to build an offline comparison viewer.

## Validate and preview

For a single Shadertoy image pass, run these commands from the installed skill folder with paths to your working files.
Keep the editable source separate from the output.

```sh
python3 scripts/glsl_tools.py bundle shader.glsl -o out.glsl
python3 scripts/glsl_tools.py check out.glsl --standalone
python3 scripts/build_viewer.py preview.html --shader out.glsl
```

The scripts use Python 3's standard library. The checker injects the Shadertoy host wrapper. `--standalone`
prevents it from silently adding missing library functions. Without glslangValidator it only lints.
Add `--require-compiler` when compilation is required. Use `--variants` to compile all combinations of
the annotated presets and defaults. Fix errors before delivery.

Open the HTML in a WebGL2 browser. Try `preview.html?paused=1&mode=2` for the normal view if defined.
Use `// @render time=4.0` to choose the initial time. Pair `#define QUALITY 2 // 1 fast | 2 balanced | 3 detailed` with separate
`// @variant QUALITY=1` and `// @variant QUALITY=3` lines to enable a preset selector.
The single-file preview has no external textures or feedback. For the bundled multipass studies run
`python3 scripts/build_viewer.py studies.html` and trace the writer, sampler and first frame after reset.

## Conventions

- **Coordinates:** `vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;`, so one pixel is
  `2.0 / iResolution.y`.
- **Scene contract:** `vec2 map(vec3 p)` returns `vec2(distance, materialId)`. `raymarch`, `calcNormal`,
  `softShadow`, `calcAO` and `sdfThickness` all use it.
- **Debug:** `#define DEBUG_MODE 0` with 0 final, 1 distance field, 2 normals, 3 ids, 4 steps, 5 masks,
  6 lighting terms.
- **Color pipeline:** light in linear and decode picked colors with `srgbToLinear`. Then exposure, then the
  tonemap (`tonemapAgX` by default, per AA sample), then the average, then `linearToSrgb` once, then
  `ditherTPDF`.
- **Distances:** respect the `@exact` / `@bound` / `@approx` tags. If a deformation pushes Lipschitz above 1,
  divide the distance or lower the `stepScale` of `raymarch`.

## Shadertoy and portability checks

- For Shadertoy, omit `#version`, custom uniforms, `gl_FragColor`, `texture2D` and `iGlobalTime`.
  A standalone WebGL2 fragment shader needs its own version, precision, uniforms, output and `main` wrapper.
- No `?:` on structs. Use `vec2(distance, id)` or `if`.
- Write float literals: `2.0 * PI`, `clamp(x, 0.0, 1.0)`.
- Prefer `hash12`, `hash22` or `hash33` on integer cell IDs. The checker rejects sine hashes.
  When porting, compare density and contrast because changing the hash changes individual features.
- Keep `smoothstep` edges increasing. Use `1.0 - smoothstep(lo, hi, x)` for a falling ramp.
- Guard NaN sources: `atan(0, 0)`, `pow` of negatives, `sqrt` of negatives, `normalize(vec3(0))`.
- Keep `dFdx` / `fwidth` out of non-uniform branches and loops, or use an explicit pixel size.

## Reference routing

Read only what the task needs:

| File | Read when |
|---|---|
| `references/subject-routing.md` | starting from a subject ("a jellyfish", "mountains"); maps formal names to subjects |
| `references/library-index.md` | choosing functions: every library function with signature, exactness and uses |
| `references/sdf-library-guide.md` | modeling: exactness tiers, blends, neighbor-checked repetition, deformation limits, WebGL pitfalls |
| `references/rendering-pipeline.md` | lighting rigs, shadows/AO, sky and fog, volumes, tonemapping, AA, performance |
| `references/noise-use-cases.md` | choosing Perlin/value/simplex/cellular noise, fBm/ridged/billow/warp/hybrid recipes, game use cases and primary-source code links |
| `references/procedural-buildings.md` | parcel IDs, building massing, setbacks/roofs, facade filtering, city repetition and game integration |
| `references/terrain-production.md` | terrain representations, designed valleys, slope/altitude materials, tracing limits, chunks and LOD |
| `references/research-studies.md` | optics, null geodesics, streamline engraving, reaction-diffusion, terrain caching and offline playback |
| `references/cinematic-shots.md` | framing motion, testing contact and optics, shutter sampling, GPU pass reuse and WebGL2 playback |
| `references/frame-budgets.md` | diagnosing low FPS, GPU timing, foliage culling, half-resolution shafts, cache invalidation, streaming budgets and adaptive resolution |
| `references/vegetation-habitats.md` | placing tree groves, wet-bank species and understory from shared fields |
| `references/forest-lod-temporal.md` | dual mesh/octahedral-atlas trees, parallax impostors, 2-band projected-error LOD, and motion-compensated shimmer/disocclusion metrics |
| `references/world-rendering.md` | kelp forests, sponges, shipwrecks, tides, foliage detail, room radiosity and full-world source navigation |
| `references/water-quality.md` | high-quality ocean/coastal water, wave derivatives, Fresnel/refraction/absorption, foam, presets and engine-side upgrades |
| `references/material-sampling.md` | breaking up tiled materials while preserving authored trim, layer masks, and relief |
| `references/shader-workflow.md` | planning a complex shader end to end; review checklist |
| `references/composition-and-debugging.md` | the image reads poorly, or something is visually wrong |
| `references/formula-cookbook.md` | multi-step recipes: modular cell lattices, terrain synthesis, organic composition |
| `references/formula-code-couples-sdf.md` | equation-to-code for organic and modular SDF features |
| `references/formula-code-couples-terrain.md` | heightfields, density fields, accumulation, atmosphere |
| `references/formula-code-couples-materials.md` | masks, palettes, lighting terms, polish, motion |

## Delivery

- For Shadertoy, deliver bundled `mainImage(out vec4 fragColor, in vec2 fragCoord)` source. For multipass
  work include each pass, channel bindings, iteration order, filtering, precision and reset behavior.
- Keep art controls near the top. Explain which settings change the look or cost and which features are
  approximations. Identify the source you adapted and any changed coordinates, material IDs or loop limits.
- Report what you inspected, compile status, visual differences and measured tradeoffs. For a repository
  template, annotate important quality and debug variants so the harness compiles and renders them.

<!-- FILE: shader/shader-workflow.md -->
# Shader Workflow

Use this workflow when creating or revising procedural shaders.

## Contents

- [1. Visual Contract](#1-visual-contract)
- [2. First Visible Pass](#2-first-visible-pass)
- [3. Layering Order](#3-layering-order)
- [4. Debug Views](#4-debug-views)
- [5. Refinement Strategy](#5-refinement-strategy)
- [6. Review Checklist](#6-review-checklist)

## 1. Visual Contract

Before coding, define the image in operational terms:

- Subject: what the viewer should recognize first.
- Camera: orthographic, perspective, low angle, portrait, macro, wide heightfield, flythrough.
- Spatial model: 2D masks, heightfield, SDF scene, volumetric field, post effect.
- Materials: matte, waxy, stone, subsurface, glass, metal, mist, density-field, painted ink.
- Composition: silhouette, foreground/midground/background, focal contrast, empty space.
- Motion: camera drift, object motion, environmental motion, loop duration.

If the user only gives a vague style, choose a small concrete scene and state it.

## 2. First Visible Pass

Make the shader visible before making it clever:

1. Normalize coordinates with aspect preservation.
2. Draw a background gradient or sky.
3. Add one primitive, mask, SDF, or height profile.
4. Add a single color ramp or diffuse light.
5. Confirm orientation and scale with debug colors.

The first pass should answer: "Is this the right visual family?"

## 3. Layering Order

Build in layers that can be debugged independently:

1. Domain and camera.
2. Large forms.
3. Repetition or variation IDs.
4. Secondary forms and cuts.
5. Material assignment.
6. Lighting and shadows.
7. Atmosphere and depth cues.
8. Surface detail.
9. Color grade and antialiasing.

For 3D SDF scenes, keep geometry and material ID decisions close together. For 2D drawings, keep masks named by visual role rather than math trick.

## 4. Debug Views

Add cheap debug modes while developing:

- Raw SDF distance as grayscale.
- `abs(d)` contour bands for surface inspection.
- Normal direction as `0.5 + 0.5*n`.
- Material ID as flat colors.
- Raymarch step count heatmap.
- Height/noise octave contribution.
- Masks for foreground, midground, atmosphere, and highlights.

Gate them behind `#define DEBUG_MODE 0` using the pack's numbering (0 final, 1 distance, 2 normals, 3 ids,
4 steps, 5 masks, 6 lighting terms); see `composition-and-debugging.md`.

## 5. Refinement Strategy

Refine from global to local:

- Proportions before details.
- Silhouette before material texture.
- Value structure before hue variation.
- Lighting direction before shadow polish.
- One noise layer before many octaves.
- Performance after the visual target is clear.

Save a baseline at the intended display size. Make one prediction before changing a shared function.
If a spring end vanishes on compression, a view of the bounding volume should show whether the end leaves
the traced interval. If the end remains inside, inspect the distance estimate and nearest hit. A brighter
highlight cannot recover missing geometry.

For surface detail, choose a cause, a coordinate system and a scale. Machining marks follow the tool path.
Weathering collects where water runs or settles. Inspect a moving crop for texture sliding and a distant
view for shimmer. Remove detail that weakens the silhouette or obscures the main action.

Repeat the same view after the fix, then choose a view you did not tune against. Keep a matched pair and
the timestamp of any remaining failure. When speed matters, use the accepted result as the baseline for
the [performance comparison](frame-budgets.md).

## 6. Review Checklist

Before finalizing:

- The code has a clear coordinate/camera section.
- Constants have visual names or comments where useful.
- Loops are bounded and have escape conditions.
- Main objects read in silhouette.
- Materials differ in value, roughness, or lighting response, not only hue.
- The shader has antialiasing for sharp masks or edges.
- Lighting happens in linear color; picked colors are decoded with `srgbToLinear`.
- The final color is exposed, tonemapped (per AA sample), then encoded once with `linearToSrgb` and dithered.
- No sine hashes, no `?:` on structs, no `#version`, no custom uniforms.
- The bundled shader passes `python3 scripts/glsl_tools.py check` (it compiles with glslangValidator when installed).
- The response explains the knobs a user can tune.

<!-- FILE: shader/subject-routing.md -->
# Subject Routing

Start here when the request names a subject ("a jellyfish", "a snowy mountain", "a neon logo"). Each row gives the
rendering model, the library functions that do the heavy lifting, the template to start from, and the reference
section with the formulas. The formula files use geometry-first names; this table maps them to subjects.

## Contents

- [Choosing a rendering model](#choosing-a-rendering-model)
- [Characters and creatures](#characters-and-creatures)
- [Plants and nature objects](#plants-and-nature-objects)
- [Landscapes, sky and weather](#landscapes-sky-and-weather)
- [Built and manufactured things](#built-and-manufactured-things)
- [Materials and surfaces](#materials-and-surfaces)
- [2D graphics and motion design](#2d-graphics-and-motion-design)
- [Formal names to subjects](#formal-names-to-subjects)

## Choosing a rendering model

| The image is... | Model | Template |
|---|---|---|
| flat graphic, poster, icon, logo, UI, pattern | 2D distance fields + `fillAA` | `sdf-2d-poster.glsl`, `pattern-swatches.glsl` |
| sculpted 3D objects, characters, still lifes | SDF raymarching | `raymarch-sdf.glsl` |
| landscape, terrain | heightfield march (scaled bound) | `terrain.glsl` |
| sea, ocean, lake surface | heightfield trace in a wave slab + Fresnel reflection | `ocean.glsl` |
| clouds, smoke, fog volumes, nebulae, fire | volume integration | `volumetric-clouds.glsl`, `sparse-fog-transport.glsl` |
| sparse heterogeneous fog, ratio tracking, brick majorant grid | 3D DDA empty-brick skipping + ratio tracking vs fine quadrature | `sparse-fog-transport.glsl`, `multipass/sparse-volume-grid/` |
| Morpho, iridescent butterfly wing | absorbing wing pigment under angle-dependent scale return | `morpho.glsl` |
| sea gooseberry, comb jelly | analytic optical path, eight moving comb rows, back-to-front compositing | `comb-jelly.glsl` |
| black hole, accretion disk | null-ray orbital integration and disk-plane intersections | `lensed-disk.glsl` |
| flow engraving, wind map, streamline print | line integral convolution of paper noise | `streamline-press.glsl` |
| woods, meadow edges, riparian vegetation | Stable founder groves, moisture-dependent species and a crown-derived understory | `woodland-edge.glsl`; [vegetation habitats](vegetation-habitats.md) |
| growing spots, labyrinth patterns, paintable chemical field | persistent two-channel reaction-diffusion | `multipass/reaction-diffusion/` |
| static terrain on a moving camera | feedback height atlas and procedural fallback | `multipass/alpine-cache/` |
| agate, gemstone cross-section, mineral strata | warped contours, filtered growth bands, Voronoi quartz faces | `banded-agate.glsl` |
| patina, layered wear, breaking up repeated surface grain | Blend three seeded samples on a triangular lattice. Keep object-local wear in a separate coordinate system. | `patinated-brass.glsl`; [material sampling study](material-sampling.md) |
| texture, material swatch, wallpaper | 2D procedural pattern | `pattern-swatches.glsl` |
| comparing noise families / learning noise | 2D scalar-field board | `noise-progression.glsl`; `noise-use-cases.md` |
| game heightmap, biome map, designed river | 2D height + separate masks | `noise-terrain-map.glsl`; `hybridTerrainHeight`; `noise-use-cases.md` |
| city, skyscraper, procedural building facade | SDF massing + filtered material fields | `procedural-city.glsl`; `procedural-buildings.md`; `buildingProfile`, `facadeWindowMask` |
| alpine valley, snow/rock biome, production terrain | designed heightfield + material masks | `alpine-valley.glsl`; `terrain-production.md` |
| clear coast, lagoon, shallow refractive water | water/land heightfields + secondary rays | `coastal-water.glsl`; `water-quality.md`; `waterWaveD`, `fresnelDielectric`, `beerTransmittance` |

## Characters and creatures

| Subject | Build with | Formulas |
|---|---|---|
| head, body, torso | `sdEllipsoid` masses joined with `smin`; `sdRoundCone` for neck and snout | couples-sdf 17 (bilobed carrier), cookbook "Bilateral Organic SDF Composition" |
| eye sockets, nostrils, mouth corners | `sdDeathStar` or `smoothSubtract` of an ellipsoid | couples-sdf 18 (paired concavity) |
| eyes | `sdSphere` + analytic `iSphere` for glossy cornea; iris from `voronoi` / radial `cubicPulse` | couples-materials 18 (radial ring field) |
| eyelids, lips, eyebrows | `sdCappedTorus`, `sdArc` (2D), `sdCutHollowSphere` shells | couples-sdf 19 (aperture curve), 22 (clipped shell) |
| limbs, fingers, tails, tentacles | `sdRoundCone`, `sdCapsule`, 3D `sdQuadraticBezier` tubes | sdf-library-guide "Booleans and smooth blends" |
| hair, fur, whiskers | 3D `sdQuadraticBezier` strands, `curlNoise` for flow, anisotropic highlights | couples-sdf 21 (strand perturbation) |
| skin | `wrapDiffuse`, `translucency` + `sdfThickness`, red-tinted terminator | rendering-pipeline "Lighting" |
| cloth, knit | `fabricDisplace`-style micro displacement (stepScale 0.7) | couples-sdf 23 |
| jellyfish, ghosts, glass creatures | `sdCutHollowSphere`, `opOnion`, `translucency`, additive glow | couples-sdf 22 |

## Plants and nature objects

| Subject | Build with | Formulas |
|---|---|---|
| flower, petals | `domPolar` + `sdUnevenCapsule` / `sdVesica`; neighbor-checked for varied petals | sdf-library-guide "Repetition" |
| leaves | `sdVesica` (2D) extruded with `opExtrude`, veins from `voronoiBorder` | couples-materials 12 |
| trees (stylized) | `sdCone` tiers + `sdCylinder` trunk; forests with neighbor-checked repetition | couples-sdf 24-25 |
| grass, foliage clumps | density fields placed on a grid with suitability masks | couples-terrain 19-21 |
| rocks, pebbles | `sdRoundBox` / `sdEllipsoid` + `fbm` displacement, `voronoi` facets | sdf-library-guide "Deformation" |
| coral, sponge, bone | `sdGyroid` intersected with a bounding shape | library-index (sdGyroid) |
| shells, horns | `sdCappedTorus`, `domTwist` (divide by L), `opOnion` | sdf-library-guide "Deformation" |
| fruit | spheres and ellipsoids, `smoothSubtract` dimples, `voronoi` skin pores | couples-sdf 9 |

## Landscapes, sky and weather

| Subject | Build with | Formulas |
|---|---|---|
| mountains | `erodedFbm` height, `ridgedFbm` crests, slope/altitude masks | couples-terrain 1-12, `terrain.glsl` |
| snow | upward-facing accumulation mask (`n.y`) + altitude + noise breakup | couples-terrain 22 |
| desert dunes | `ridgedFbm` along one axis + `warpedFbm`, low sun | couples-terrain 23 (layered ridge) |
| ocean, lakes | `ocean.glsl`: dispersive exp-sine waves with analytic slope and curvature, `fresnelSchlick` sky reflection, GGX glint with distance roughness, curvature foam; calm lakes: `iPlane` + `simplexNoiseD` ripples | rendering-pipeline "Lighting" |
| sky, sunset | `atmosphereSky` (physical) or `simpleSky`; `sunDisk` | rendering-pipeline "Sky, fog and aerial perspective" |
| clouds | `volumetric-clouds.glsl`: coverage fBm, `beerPowder`, `phaseDualHG`, `volumeStep` | rendering-pipeline "Volumes" |
| fog, mist, haze | `distanceFog`, `heightFog`, aerial perspective with horizon-clamped sky | couples-terrain 13-14 |
| night sky, stars | per-cell `hash32` stars, `blackbody` colors, twinkle with `sin(iTime)` | `sdf-2d-poster.glsl` |
| fire, lava, embers | `turbulence`, `warpedFbm` / `curlNoise` (2D or 3D), `simplexNoiseD` with animated rotation for churning flow, `blackbody(1200-1800 K)`, additive glow, AgX | rendering-pipeline "Volumes" |
| rain, snowfall | repeated streaks with `domRepeat` + per-cell `hash12` phase | sdf-library-guide "Repetition" |

## Built and manufactured things

| Subject | Build with | Formulas |
|---|---|---|
| buildings, rooms | `sdBox` / `sdRoundBox`, `opSubtract` windows with `domRepeatLimited` | sdf-library-guide "Repetition" |
| brick or stone tower | radial row-cell space, staggered rows, interstitial mortar shell | couples-sdf 13-16, cookbook "Cylindrical Modular Cell Lattice" |
| machinery, sci-fi panels | `opChamferUnion`, `opEngrave` panel lines, `sdBoxFrame` | library-index (operators) |
| stairs, terraces, ziggurats | `opStairsUnion` | library-index (operators) |
| columns, pillars | `sdCylinder` + `domPolar` flutes, `domRepeatLimited` colonnades | sdf-library-guide "Repetition" |
| vases, bottles, chess pieces | 2D profile + `opRevolve` | sdf-library-guide "From 2D to 3D" |
| chains, rings, jewelry | `sdLink`, `sdTorus`, metal `shadePBR(metal = 1)` | rendering-pipeline "Color and materials" |
| text-like logos, badges | 2D SDFs + `opExtrude`, `sdStar`, `sdRegularPolygon` | sdf-library-guide "From 2D to 3D" |
| glass objects | analytic `iSphere`/`iBox` + `fresnelSchlick` + refracted sky | rendering-pipeline "Lighting" |

## Materials and surfaces

| Subject | Build with | Formulas |
|---|---|---|
| marble, agate | `warpedFbm` (color from q and r) | `pattern-swatches.glsl` |
| wood | rings: `fract(radius * k + fbm)`, grain stretched along one axis | couples-materials 18 |
| cracked mud, crackle glaze | `voronoiBorder` (constant-width cracks) | `pattern-swatches.glsl` |
| tiles, honeycomb, scales | `hexGrid` + `hexEdgeDistance` bevels, per-tile `hash12` color | `pattern-swatches.glsl` |
| checkerboard floors | `filteredChecker` with ray-footprint width | `raymarch-sdf.glsl` |
| rust, dirt, wear | `fbm` masks biased by gravity and curvature, edge wear from AO | couples-materials 15-16 |
| metal, plastic, ceramic | `shadePBR` roughness/metallic, `envBRDFApprox` sky reflections | rendering-pipeline "Lighting" |
| weaves, mazes, circuits | `truchetArcs`, `domRepeatMirror` | `pattern-swatches.glsl` |

## 2D graphics and motion design

| Subject | Build with | Formulas |
|---|---|---|
| poster, landscape silhouette | ridges from `fbm` lines, layered back to front, `mixOklab` sky | `sdf-2d-poster.glsl` |
| icons, UI shapes | `sdRoundedBox` (per-corner), `sdCircle`, `strokeAA` | couples-materials 3-4 |
| loaders, gauges, rings | `sdArc`, `opOnion`, time-driven aperture | couples-materials 25-26 |
| charts, badges, signage | `sdPie` (pie charts, radar sweeps), `sdHorseshoe` (magnets, U-bends), `sdParabolaSegment` (arches, domes), `sdEgg` (eggs, drops, cartoon heads) | library-index (sdf2d) |
| kaleidoscopes, mandalas | `domPolar`, `domFold`, `cosinePalette` | sdf-library-guide "Repetition" |
| retro sunsets, synthwave | `filteredStripes`, `filteredGrid` in perspective, `tonemapNeutral` | `sdf-2d-poster.glsl` |
| looping animation | integer-frequency `cos(TAU * t)`, `cosinePalette` with integer c | couples-materials 25 |

## Formal names to subjects

The formula files name operators by geometry so they stay reusable. Typical subjects:

| Formal name | Typical subjects |
|---|---|
| bilobed (organic) carrier | head + cranium, torso + pelvis, gourd, snowman, peanut |
| paired concavity carve | eye sockets, nostrils, dimples |
| parametric arc aperture curve | eyelids, mouths, smiles, slits |
| soft parametric groove | lip line, crease, seam, wrinkle |
| anisotropic strand field | hair, fur, grass blades, fibers |
| ellipsoidal shell clipped by half-space | eyelid, helmet, beetle shell, hood |
| radial row-cell space | brick tower, beehive, pinecone, shingled roof |
| interstitial shell | mortar, grout, membrane between cells |
| accumulation mask | snow, dust, moss on top surfaces |
| coverage field | clouds, foliage canopy, fog banks |
| sparse stochastic spot field | freckles, stars, sparkles, pores |
| stratified material channels | rock / grass / snow layering |

<!-- FILE: shader/terrain-production.md -->
# Procedural terrain: silhouette to production

Use `templates/alpine-valley.glsl` for a designed valley with ridged/eroded detail, altitude/slope snow, rock strata,
grass and aerial depth. Use `terrain.glsl` for the existing physically based sky example; use
`noise-terrain-map.glsl` for a top-down height/river map. These are heightfields, not arbitrary 3D geology.

## Contents

- [Choose the representation](#choose-the-representation)
- [Build independent fields](#build-independent-fields)
- [Tracing and normals](#tracing-and-normals)
- [Materials and atmosphere](#materials-and-atmosphere)
- [Game integration and LOD](#game-integration-and-lod)
- [Quality checks](#quality-checks)
- [Sources](#sources)

## Choose the representation

| Need | Representation | Cost / limitation |
|---|---|---|
| Mountains, valleys, dunes, islands | Heightfield `y - h(xz)` | One height per horizontal point; no caves or overhangs |
| Caves, arches, undercuts | 3D density / SDF composition | More sampling and stricter distance bounds; meshing needs an extraction stage |
| Interactive terrain in a game | Chunked mesh/clipmap generated from fields | Requires LOD, seams, normals, colliders, streaming and stable coordinates |
| Real drainage/erosion | Separate simulation or constrained graph | A noise warp does not compute sediment transport or connected drainage |

The NVIDIA density-terrain source discusses a meshing pipeline. This repository's standalone examples raymarch
fields; they do not implement that chapter's marching-cubes extraction or GPU block streamer.

## Build independent fields

Choose the valley/canyon/island silhouette first. Add broad variation, then ridged or slope-damped detail. Reserve
river, road and settlement masks before adding high-frequency surface noise. Keep gameplay constraints independent
from aesthetic detail. A template's coordinate scale and altitude are artistic scene units unless explicitly
declared in meters/kilometers.

```glsl
vec2 terrainPlanningFields(vec2 world) {
    float corridor = 1.0 - exp(-0.085 * world.x * world.x);
    float relief = 0.8 + 1.4 * erodedFbm(world * 0.3, 6);
    float elevation = 0.18 + max(relief, 0.1) * corridor;
    return vec2(elevation, 1.0 - corridor);
}
```

The second channel is a planned lowland corridor. It is not guaranteed to drain downhill or connect to a river
outlet. See `noise-use-cases.md` for a deliberately designed river mask and the hybrid height helper.

`erodedFbm` damps detail using accumulated noise slope; it gives an eroded appearance without simulating erosion.
`ridgedFbm` emphasizes crests, while billow gives rounded lobes. Mix different roles rather than assigning all
octaves equal importance everywhere.

## Tracing and normals

`p.y - h(p.xz)` is a vertical gap, not a signed distance. A safe global conversion requires a bound `L` on the
height gradient: divide the gap by `sqrt(1 + L*L)`. An underestimated gradient bound can skip a thin ridge. The
alpine example uses an artistic scale of 0.12 for secondary shadows/AO. It is not a proven global Lipschitz bound
for arbitrary noise amplitudes or warp strengths. Its primary intersection uses distance-proportional sampling
with 320 iterations and ten bisection steps after a crossing. That eliminates the small-gap tracer's horizon
stalling, but a sufficiently narrow feature can still be missed between coarse samples.

The procedural alpine trace first tests `alpineCeiling`, then evaluates two eroded octaves in `alpineMayHit`.
The remaining four eroded octaves have total amplitude at most `sqrt(0.5) * 15/32`. The upper estimate also
allows maximum ridge, broad terrain and grain contributions. Recompute both bounds and the global ceiling
after changing the height coefficients. The cached pass uses bilinear heights, so it bypasses the local
procedural test. The GPU harness samples the full surface to catch regressions in the estimate.

For strict intersection guarantees, derive bounds for every composition or use a bracketed/refined heightfield
tracer with a sampling resolution matched to the smallest feature. For coarse-to-fine traversal, use min/max
height pyramids or hierarchical bounds. Do not increase displacement amplitude without updating traversal.

Normals should come from the same field and filtering as geometry. Analytic `gradientNoiseD` derivatives are
useful when every transform's chain rule is included. Otherwise use a finite-difference epsilon proportional to
the world-space pixel footprint; a fixed tiny epsilon makes distant snow/rock shimmer.

## Materials and atmosphere

| Field | Material use | Important control |
|---|---|---|
| Altitude | Snow line, tree line, sediment bands | World units; add a small low-frequency breakup |
| Upward normal | Snow accumulation, grass on flats, exposed rock on steep faces | Smooth transitions instead of binary masks |
| Slope / aspect | Wetness, sun-exposed versus sheltered terrain | Use the geometric normal and consistent sun direction |
| Surface grain | Rock color, roughness and fine detail | Fade frequencies that fall below a pixel |
| Planned corridor | Grass valley, river or road reservation | Carve/flatten geometry separately from painting a mask |
| Distance / height fog | Atmospheric depth between ridges | Match fog to the sky; avoid a separate grey horizon strip |

The alpine template uses analytic sky color and height fog for a compact reference. `terrain.glsl` demonstrates
the more expensive physical atmosphere. Snow is a material mask in both; neither simulates accumulation, melting
or wind transport. Rock strata affect color, not geological layers of separate geometry.

## Game integration and LOD

- Derive coordinates from stable global/chunk IDs. Camera-relative rendering can improve precision, but the
  procedural seed and phase must stay tied to the world.
- Sample the same boundary coordinates on neighboring chunks. Skirts alone hide gaps but do not make different
  height samples agree. Shared edge samples, transition meshes or geomorphing are needed for correct LOD seams.
- Evaluate geometric displacement at the mesh's resolvable scale. Put smaller detail into filtered normal or
  roughness fields. Generate colliders at a suitable gameplay resolution, not necessarily render resolution.
- **Opt-in WebGL2 mesh LOD study (`terrain-lod`):** Open `gallery/studies.html?scene=terrain-lod` (implemented in `viewer/terrain-lod.js` and `multipass/terrain-lod/`). It demonstrates both a flat heightfield and a 6-face cube-sphere from orbit to ground using a 2:1 balanced quadtree, explicit 2-slot edge neighbor tracking, 16-variant macro-quad edge stitching, neighbor-LOD normal repair, and canonical 3D world-direction sampling with bit-exact dyadic boundary coordinates. Use `Freeze LOD` (`?freezeLOD=1`) and `window.__terrainDebug` to verify zero cracks and zero lighting seams across all 12 cube edges and 8 cube corners during static camera sweeps.
- Bake static expensive masks when appropriate. Update terrain, biome, water, foliage and collision data together
  when the base field changes. A rendered fragment shader is not an exported terrain asset.
- Heights alone do not guarantee navigability. Slope limits, road connectivity, playable areas and water outlets
  should be explicit constraints.

## Quality checks

The harness compiles and renders beauty plus elevation, normal, material and step-cost views. Inspect foreground,
silhouette, grazing views and multiple camera positions. No-NaN/nonblack rendering is a smoke test; it does not
prove intersection correctness or aesthetic quality. Inspect images after each field/lighting change.

For close views, add supersampling and shadow detail only after silhouettes and material separation read well.
For an engine, test across LOD transitions and chunk borders. For water/shore coupling, compare the actual surface
heights before choosing the visible material; sea-level altitude alone is insufficient when waves move.

## Sources

- [Ryan Geiss, GPU Gems 3 chapter 1](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu):
  density functions, caves/overhangs, GPU blocks and surface extraction; different from a simple heightfield.
- [Quilez, advanced noise](https://iquilezles.org/articles/morenoise/): derivative/slope-aware detail, credited
  by the existing `erodedFbm` implementation.
- [The Book of Shaders, fBm](https://thebookofshaders.com/13/): octave composition and ridged shaping.
- [Kenny Pirman, `hello-terrain`](https://github.com/kenjinp/hello-terrain/blob/b203ef2b38224af7179a1213fca34cff66a60def/packages/three/src/quadtree/balance2to1.ts): 2:1 quadtree balancing and 2-slot edge seam patterns (`balance2to1.ts`, `seams.ts`).
- [SimonDev, `ProceduralTerrain_Part10`](https://github.com/SimonDevYoutube/ProceduralTerrain_Part10/blob/09448f7cf6fa98a624cb50999109cafd378295a8/src/terrain-builder-threaded-worker.js): neighbor-LOD conformity and repaired edge normals.

The local shaders compose original MIT library functions; no external shader source is copied.

<!-- FILE: shader/vegetation-habitats.md -->
# Vegetation habitats

The [woodland edge shader](not-included) draws an overhead vegetation study. Start with the fixed camera so changes in placement are easy to see. The stream animates while plants stay rooted.

**Follow a grove from water to meadow.** Each world-space cell supplies a stable founder and two smaller candidates nearby. Moisture favors alder on the banks. A slower site field admits oak groves on dry ground. Water excludes roots. The crown radius and position of each surviving tree contribute to canopy cover at the ground plant's root. Ground plants use that cover and the same moisture field to select damp shade for ferns, partial cover for shrubs, and open dry ground for flowers. These are illustrative habitat preferences. This small, stateless model generates one cohort of neighbors; it does not simulate years of competition or growth.

**Open a clearing.** Increase Clearing radius and compare the same patch in the two diagnostic views. In Root cover / moisture / crown silhouette, the red and blue channels recede while the green moisture field stays fixed. In Fern / edge shrub / meadow flowers, inspect the suitability channels even where tree crowns hide plants in the beauty view. Partially covered ground favors shrubs. A clearing beside a stream can remain too wet for meadow flowers.

**Widen the wet bank.** Restore the clearing, then increase Wet bank width. This changes species and understory suitability while preserving the stream path and existing candidate coordinates. In a mesh renderer, store the accepted placements with stable IDs and derive the canopy field from their actual crown footprints. Expand culling bounds to include swaying branches over a cell edge.

For a persistent landscape, age the stand offline. Give species different establishment delays, shade tolerances, dispersal radii and lifespans. Save the resulting stand and regenerate its understory after disturbances. SmartImposter implements generation-based stand growth and canopy-dependent understory. KingdomComeGlueMapper provides a separate example of preserving instance transforms when regrouping vegetation into sectors. [Stand growth](https://github.com/SamG-Coder/SmartImposter/blob/34d4cb1/src/world.rs#L580) · [Biome roles](https://github.com/SamG-Coder/SmartImposter/blob/34d4cb1/src/biome.rs) · [Sector conversion](https://github.com/SamG-Coder/KingdomComeGlueMapper/blob/47f031a/tools/merged_vegetation.py)

<!-- FILE: shader/water-quality.md -->
# High-quality water: surface, optics and integration

Use `templates/coastal-water.glsl` for shallow water with a visible seabed and shoreline. Use the existing
`ocean.glsl` for open-water swell, filtered microdetail, curvature foam and atmospheric sun glitter. Reusable
wave/optics functions are in `glsl/water.glsl`. Quality depends on the target scene, resolution and rendering budget;
there is no single shader that is highest quality in every setting.

## Contents

- [Choose a water target](#choose-a-water-target)
- [What the coastal example implements](#what-the-coastal-example-implements)
- [Wave geometry and normals](#wave-geometry-and-normals)
- [Optical paths](#optical-paths)
- [Filtering, foam and caustics](#filtering-foam-and-caustics)
- [Quality presets and debug views](#quality-presets-and-debug-views)
- [Production upgrades](#production-upgrades)
- [Validation and sources](#validation-and-sources)

## Choose a water target

| Target | Start from | Features that matter most |
|---|---|---|
| Clear coast / lagoon | `coastal-water.glsl` | Correct seabed intersections, refraction, depth absorption, shore contact |
| Open ocean | `ocean.glsl` | Wave spectrum, distance filtering, wide glints, whitecaps, atmosphere |
| Calm reflective lake | Coastal optics + low wave amplitudes | Reflected surroundings, low-frequency ripples, depth tint |
| River | Terrain corridor + flow-oriented waves | Surface slope, varying velocity, bank interaction, foam advection |
| Underwater view | Separate inside-medium camera path | Correct IOR direction, TIR, fog/scattering, shafts and surface underside |
| Film/export still | Quality 3 plus engine/path-tracer extensions | More samples, scene reflection/transmission, GI and coherent detail |

The coastal camera is above water. Changing its height to a negative value does not create a correct underwater
renderer: the medium, normal orientation, refraction ratio and absorption segments must be changed deliberately.

## What the coastal example implements

- An animated sum of sine waves with analytic height, horizontal derivatives and Laplacian.
- Gravity-wave dispersion at a fixed 3 m reference depth. This avoids an incorrect spatially varying phase term;
  it is not bathymetric wave refraction/shoaling or a breaking-wave solver.
- Primary intersection against the higher of water and terrain, so exposed land occludes the water.
- A refracted ray to the same procedural seabed used by the primary scene, with optical path-length attenuation.
- A reflected ray to exposed land in quality 2/3; sky reflection in every preset.
- Exact unpolarized air-water Fresnel, GGX sun glints and separate reflected/transmitted contributions.
- RGB Beer-Lambert attenuation and an artistic approximation to in-scattered water-body light.
- Filtered fine waves, increased unresolved-wave roughness, shoreline/curvature foam, and an artistic seabed
  caustic pattern. These last terms are not simulated spray, transported foam, or photon-traced caustics.
- A bounded ray budget with a distant mean-water-plane fallback; waves far below pixel size become a smooth
  rough reflection instead of a broken sky/water checker pattern.

The primary/secondary tracer takes a distance-dependent minimum step and refines detected crossings by ten
bisection steps. This avoids grazing-angle stalls; it is a sampled heightfield method, not a proof that an
arbitrarily narrow changed feature cannot be skipped. Keep displacement and trace resolution consistent.

Land in this small scene is an analytic island heightfield. It is included to exercise reflected/refracted
geometry and shore contact, not to claim a photoreal island asset or a coupled coastal simulation.

## Wave geometry and normals

`waterDispersion(k, depth, g)` evaluates `sqrt(g*k*tanh(k*depth))`. `waterWaveD` returns
`vec4(height, dh/dx, dh/dz, Laplacian)` for one wave. Wavelength/amplitude/depth are meters, time is seconds,
gravity is m/s², and input direction is normalized internally. A zero direction uses +X.

```glsl
vec4 coastalWaveSample(vec2 worldXZ, float time, float pixelFootprintMeters) {
    vec4 swell = waterWaveD(worldXZ, time, vec2(0.8,0.6), 4.5, 0.075, 3.0, pixelFootprintMeters);
    vec4 chop = waterWaveD(worldXZ, time, vec2(-0.3,0.9), 1.2, 0.018, 3.0, pixelFootprintMeters);
    return swell + chop;
}
```

Convert the summed slope to `normalize(vec3(-dh_dx, 1, -dh_dz))`. The analytic derivatives treat footprint as
constant locally. If amplitude, depth or direction varies with position, include the derivatives of that envelope
or phase, or use finite differences on the complete field. Applying spatial shoaling to height while ignoring it
in normals produces inconsistent glints.

Finite-depth dispersion alone does not solve shoaling, wave refraction around bathymetry, horizontal Gerstner
displacement or breaking. The existing ocean template uses a sharpened exp-sine profile rather than this sine
helper; those profiles should not be conflated.

## Optical paths

Use the refracted path to the bottom, not vertical water depth, for absorption. `EXTINCTION` is RGB extinction
per meter. Red attenuating faster than green/blue can give clear water its depth-dependent hue. The values in the
demo are artistic coefficients, not measured ocean-water data.

```glsl
vec3 coastalOpticalMix(vec3 reflectedLight, vec3 bottomLight, vec3 scatterColor,
                     vec3 extinctionPerMeter, float refractedPath, float cosIncident) {
    float F = fresnelDielectric(cosIncident, 1.0, 1.333);
    vec3 T = beerTransmittance(extinctionPerMeter, refractedPath);
    vec3 transmittedLight = bottomLight * T + scatterColor * (1.0 - T);
    return reflectedLight * F + transmittedLight * (1.0 - F);
}
```

This is a compact radiance composition with approximate scattering, not a full participating-medium integrator.
The bottom's sunlight is also attenuated along its light path in the template. Environment reflection, direct sun
specular and foam remain separate so they can be inspected for double-counting and tuned deliberately.

For total internal reflection use `fresnelDielectric(cosIncident, 1.333, 1.0)` when the incident medium is water.
The helper returns 1 above the critical angle. Do not blindly use the above-air eta ratio for underwater rays.

## Filtering, foam and caustics

Remove geometric/normal waves as their wavelengths approach 2–6 pixel footprints. Add unresolved slope energy to
roughness rather than leaving subpixel normals active. The coastal example uses a compact roughness ramp; the
open-ocean example has more detailed directional footprint and lost-slope-variance tracking.

Shore foam compares moving surface height against the seabed and uses a patterned shallow band. Crest foam uses
negative Laplacian as an artistic coverage cue. Both are instantaneous fields. A production foam system should
advect, accumulate and decay foam, with separate spray if required.

The bright seabed pattern is filtered and attenuated by depth/light direction, but it is not generated from the
surface-to-bottom refraction Jacobian. For physically meaningful caustics, use photon mapping, refracted light
tracing or a controlled projected-caustic method that accounts for energy/area changes.

## Quality presets and debug views

| `QUALITY` | Samples / waves / primary iteration cap | Reflection |
|---|---|---|
| 1 | 1 / 8 / 180 | Sky only; still traces refraction to seabed |
| 2 (default) | 1 / 8 / 180 | Sky plus exposed-land ray |
| 3 | 4 / 12 / 240 | Sky plus exposed-land ray; more surface detail and AA |

These are budgets, not promised FPS. The harness renders all three presets on the current GPU and in CI.
Secondary rays use the same bounded iteration cap. Four samples are useful for a still but do not equal a
converged path-traced image. More waves change detail, not the underlying fluid model.

`DEBUG_MODE`: 1 optical path, 2 water normals, 3 foam, 4 primary cost, 5 Fresnel, 6 RGB transmittance. The quality
presets and every debug view are compile-checked and rendered through `@variant` annotations. Diagnostic masks
can be legitimately mostly black; the harness's no-NaN checks still matter.

## Production upgrades

| Goal | Add outside this standalone single-pass example |
|---|---|
| Large wind-driven ocean | Measured/specified spectral model, FFT cascades, stable patch blending and floating origin |
| Hero breaking surf | Coupled shallow-water/fluid simulation, displacement/velocity fields, foam transport and spray |
| Reliable scene reflections | Ray tracing or planar reflection plus SSR/probe fallbacks, rough-reflection filtering |
| Temporal stability | Jittered sampling, motion vectors, history rejection, TAA/accumulation and exposure control |
| Underwater realism | Medium-aware ray segments, multiple scattering approximations, shafts and surface underside |
| Interactive shores | Scene-depth intersections, object displacement, wetness/foam history and bathymetry coupling |
| Export-quality film | More samples and light bounces, spectral/volume treatment when needed, denoising and measured validation |

Pick improvements from the target and budget rather than turning every setting up. “Highest quality” needs a
reference image, target resolution/frame time and host renderer to be a measurable requirement. The skill should
state which of these features are actually implemented whenever proposing a production water solution.

## Validation and sources

GPU properties check wave derivatives against finite differences, Laplacian identity, dispersion limits, Fresnel
normal incidence/reciprocity/TIR, and attenuation bounds/zero path/composition over segments. Images are also
inspected for shore leaks, missing horizon samples, aliasing and reflected-land placement.

- [Mark Finch, GPU Gems chapter 1](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models):
  wave sums, analytic normals, surface detail and Gerstner alternatives.
- [MIT Marine Hydrodynamics, lecture 20](https://ocw.mit.edu/courses/2-20-marine-hydrodynamics-13-021-spring-2005/5d48a5937971d973fd8ca90c051a83f8_lecture20.pdf):
  finite-depth gravity-wave dispersion and deep/shallow limits.
- [PBRT, specular reflection and transmission](https://www.pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission)
  and [transmittance](https://www.pbr-book.org/4ed/Volume_Scattering/Transmittance): dielectric Fresnel and Beer attenuation.
- [GPU Gems 2 chapter 19](https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation):
  scene-buffer refraction as an engine-side alternative; not the actual ray-to-heightfield method used here.

All shipped implementations are original MIT GLSL, with technique credits in `CREDITS.md`.

<!-- FILE: shader/world-rendering.md -->
# Building a world around a shot

Start at the camera and choose what needs to survive movement. Each of the following studies has a working template or pair of passes, an offline viewer control and a diagnostic view.

| Shot | Representation and controls | A concrete review |
|---|---|---|
| Swim between kelp | `kelp-passage` layers blade silhouettes, wildlife and suspended particles. Increase Current strength and then Sun shafts independently. | Hold the frame on a blade base. The tip should travel farther than the base. Use the kelp/wildlife/shafts view to check that the manta still reads through overlapping fronds. |
| Drift over sponges | `sponge-shelf` gives each barrel an open mouth, wall, lip and pores. Rim fluorescence controls the lip response. | Switch to normals. The inner wall should turn away from the outer wall. If the mouth looks painted on, tune its radius and thickness before increasing fluorescence. |
| Inspect a submerged wreck | `ribbed-wreck` traces a keel, transverse ribs and mast. Orbit angle changes the silhouette, Dive depth changes the view and Water attenuation controls the medium. | Orbit until ribs overlap. Use Trace cost to locate slow rays, particularly at grazing angles. Compare the structure against open water and against the seabed before tuning caustics. |
| Grade a coast over a day | `tide-observatory` combines sun, cloud cover, a phase-lit moon, stars and a lighthouse. | Compare twilight and midnight at fixed cloud cover. Sweep lunar phase while paused. Check the limb silhouette separately from the terminator. |
| Cross a forest detail boundary | `cloudline-forest` layers seven ridges. A projected branch error blends six explicit boughs into a crown proxy. | Lower Branch error to reveal more boughs. In the detail view, inspect adjacent trees across the transition, then resize and compare coverage at the same camera position. |
| Examine color bleeding | `pigment-chamber` evaluates an area light and a one-bounce approximation on two colored walls. Move the lamp with Wall bounce at zero, then restore bounce. | Compare the channels in Direct / left / right bounce. The sphere can occlude a lighting segment even where both endpoints face each other. |
| Retain diffuse transport | `room-radiosity` stores 80 wall patches in a 20 × 4 floating-point texture. Frame zero seeds direct light. Three further Jacobi passes gather from the previous texture. | Move the lamp while paused. Wall colors should update immediately. Set Indirect contribution to zero to isolate direct illumination. Keep ping-pong textures separate and sample only the previous iteration. |
| Relight a curled leaf | `curled-leaf-transfer` bakes front and back real SH (L=0..3) irradiance into a 512 × 64 RGBA16F atlas once on load, then multiplies by exact procedural lamina albedo and Beer-Lambert transmittance at full pixel resolution. | Sweep Lamp angle across the fold while comparing Transfer reconstruction, Direct-only, Indirect-only, Reference, Coarse proxy (8×8), and Order-3 SH. Raise Lamp intensity at grazing incidence to expose SH negative lobes, then lower SH window to inspect the ringing/softness trade-off. |

## Representation and cost

**Keep density and shading separate.** Establish large empty passages before distributing plants, silt or rocks. Give depth cues different scales of motion. A nearby blade can swing through the frame while a distant ridge shifts little. If turning fog off makes the scene unreadable, adjust silhouettes and placement first.

**Choose where to pay for light transport.** A one-bounce analytic shader works in a single Image pass. With feedback available, hold outgoing diffuse radiance at each patch. Weight transfer by the emitter area, facing cosines, visibility and inverse squared distance. Clamp the sum of approximate weights to conserve energy on nearby patches. An emissive panel moving across the ceiling invalidates the solution. Exposure and camera motion can reuse it when the geometry and lighting remain fixed. The coarse grid smooths small contact detail, which still needs direct visibility at the shaded point.

**Budget geometry in screen space.** Estimate the pixel size of the branch that a simpler crown would omit. Cross-fade the two silhouettes over an error interval. Apply wind to their shared parent coordinate before evaluating either shape so the transition follows the same motion. Inspect the proxy view at two resolutions.

**Separate dimensions of quality.** For a GPU-limited dive, compare shaft steps, shadow resolution, geometry density and output resolution separately with the same camera. In a streaming landscape, profile the first visit to a region separately from the return visit. Record viewport size, warm-up frames and camera path with frame time.

## Working at engine scale

In a full shader-skills checkout, open `worlds/README.md` for a subsystem map and `worlds/catalog.md` for the complete file index. The dive includes world construction, WebGPU materials, camera collision, quality levels and procedural audio. The landscape includes clustered geometry, streaming, weather, GI, water, a bake pipeline and a browser editor. Installed skill users can use all seven studies directly from this package.

