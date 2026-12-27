// CMO Studio shader library: original WebGL2 fragment shaders for backgrounds and transitions.
// window.SHADERS[name] = { kind, use, cost, uniforms, frag }
//   uTime seconds | uRes pixels | uP 0..1 progress of the shot or of the transition | uA uB uC colours, 0..1 sRGB
// Every frame depends only on the uniforms (no feedback, no random state), so a still at 7.2 s equals frame 216.
// kind 'transition' writes premultiplied alpha: clear at uP 0, full cover at uP .5 (put the cut there), clear at uP 1.
// window.shaderLayer(S, name, opts) turns one into an S.draw layer. See crafts/worlds.md.
(() => {
  // Shared head. Integer hash instead of sin(): sin hashes change between GPUs, and a film must not.
  const H = `#version 300 es
precision highp float; precision highp int;
uniform float uTime, uP; uniform vec2 uRes; uniform vec3 uA, uB, uC; out vec4 o;
uint hu(ivec2 p){ uint x = uint(p.x) * 0x8da6b343u ^ uint(p.y) * 0xd8163841u; x ^= x >> 15; x *= 0x2c1b3c6du; x ^= x >> 12; x *= 0x297a2d39u; return x ^ (x >> 15); }
float h1(vec2 p){ return float(hu(ivec2(floor(p))) & 0xffffffu) / 16777216.; }
vec2 h2(vec2 p){ uint x = hu(ivec2(floor(p))); return vec2(x & 0xffffu, x >> 16) / 65536.; }
float gr(vec2 i, vec2 f){ float a = h1(i) * 6.2831853; return dot(vec2(cos(a), sin(a)), f); }
float ns(vec2 p){ vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.); return 1.4 * mix(mix(gr(i, f), gr(i + vec2(1, 0), f - vec2(1, 0)), u.x), mix(gr(i + vec2(0, 1), f - vec2(0, 1)), gr(i + vec2(1, 1), f - vec2(1, 1)), u.x), u.y); }
float ss(float a, float b, float x){ x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); } // like smoothstep, but falling edges (a > b) are defined too
const mat2 R2 = mat2(.8, .6, -.6, .8);
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * ns(p); p = R2 * p * 2.03 + 17.3; a *= .5; } return s; }
float sq(float x){ return x * x; }
vec3 L(vec3 c){ return c * c; }
vec2 P(){ return (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y); }
vec3 enc(vec3 c){ return sqrt(max(c, 0.)) + (h1(gl_FragCoord.xy) + h1(gl_FragCoord.xy + 91.) - 1.) / 255.; }
void fin(vec3 c){ o = vec4(enc(c), 1.); }
`;
  const std = (a, b, c) => ({ uTime: 'seconds', uRes: 'pixels', uP: '0..1', uA: a, uB: b, uC: c });
  const SH = {};

  SH.liquidGradient = { kind: 'background', cost: 'light', use: 'Slow liquid colour behind type or a product. Keep the three colours close in lightness if text sits on top.', uniforms: std([.07, .10, .30], [.93, .36, .30], [.99, .80, .55]), frag: H + `
void main(){
  vec2 p = P() * 1.25; float t = uTime * .11;
  vec2 q = p + .75 * vec2(ns(p + vec2(t, 1.7)), ns(p + vec2(5.2, 1.3 - t)));
  q += .38 * vec2(ns(q * 1.8 + vec2(-t, 8.)), ns(q * 1.8 + vec2(3., t * 1.2)));
  float f = ns(q * 1.05 + 3.1), g = ns(q * 1.25 - vec2(7., t * .6));
  vec3 c = mix(L(uA), L(uB), ss(-.38, .42, f));
  c = mix(c, L(uC), ss(.0, .62, g) * .9);
  vec2 s = vec2(ns(q * 1.05 + vec2(3.13, 3.1)) - f, ns(q * 1.05 + vec2(3.1, 3.13)) - f) / .03;
  c *= 1. + .28 * dot(s, vec2(-.5, .8));
  fin(c); }` };

  SH.volumetricLight = { kind: 'background', cost: 'light', use: 'Shafts of light with dust: reveals, openings, a product in the dark. uP opens the shutter.', uniforms: std([.02, .03, .06], [.95, .72, .42], [1, .93, .80]), frag: H + `
void main(){
  vec2 p = P(), x = .5 * uRes / min(uRes.x, uRes.y), s = vec2(-x.x - .21, x.y + .28), d = p - s; float r = length(d), a = atan(d.y, d.x), t = uTime;
  float open = .35 + .65 * ss(0., .8, uP), w = 0.;
  float b = .5 + .5 * ns(vec2(a * 9., t * .07)) + .45 * ns(vec2(a * 23., 4. - t * .11));
  w = ss(.30, 1.05, b) + .10;
  float cone = ss(.62 * open, .1, abs(a - atan(-s.y, -s.x) + .10));
  float fog = .62 + .75 * fbm(p * 1.9 + vec2(-t * .05, t * .03));
  float I = w * cone * fog * open * 1.9 / (.45 + r * r * .8);
  vec3 c = L(uA) * (1. + .6 * fbm(p * 1.4 + 9.)) + L(uB) * I + L(uC) * I * I * .35;
  c += L(uB) * .5 * open * exp(-r * r * 9.);
  for (int k = 0; k < 3; k++) { float K = float(k), z = 9. + 8. * K; vec2 g = p * z + vec2(t * (.12 + .05 * K), -t * .07 + 3. * sin(t * .05 + K)) + K * 31.; vec2 i = floor(g), h = h2(i), f = g - i - .25 - .5 * h;
    f += .12 * vec2(sin(t * .7 + h.x * 30.), cos(t * .6 + h.y * 30.));
    float sz = mix(.02, .085, h.y * h.y) * (1. + .5 * K * .3); c += L(uC) * ss(sz, sz * .25, length(f)) * step(.45, h.x) * (.03 + 1.1 * I) * (1. - .25 * K); }
  c *= 1. - .35 * dot(p, p); fin(c / (1. + .35 * c)); }` };

  // Light through a wavy surface gathers where the map x -> x + k*grad(h) folds, so brightness is 1/|det Jacobian|. Slope and curvature are analytic.
  SH.caustics = { kind: 'background', cost: 'light', use: 'Pool-floor light: water, skin care, summer, calm. Also works as an additive layer over a photo.', uniforms: std([.02, .22, .34], [.10, .62, .70], [.86, 1, .95]), frag: H + `
void main(){
  vec2 p = P() * 7.4; float t = uTime * .85; p += .35 * vec2(ns(p * .35 + t * .05), ns(p * .35 + 7. - t * .04));
  vec2 x = p; float hxx = 0., hyy = 0., hxy = 0.;
  for (int j = 0; j < 3; j++) { vec2 g = vec2(0); hxx = hyy = hxy = 0.;
    for (int i = 0; i < 9; i++) { float I = float(i), an = I * 2.39996 + .4, f = 1.15 + I * .33; vec2 k = f * vec2(cos(an), sin(an)); float am = .46 / (f * f), ph = dot(k, x) + t * sqrt(f) * 1.1 + I * I * 1.7, c = am * cos(ph), s = am * sin(ph); g += k * c; hxx -= k.x * k.x * s; hyy -= k.y * k.y * s; hxy -= k.x * k.y * s; }
    x = p - .62 * g; }
  vec3 K = vec3(.80, .85, .90), det = (1. + K * hxx) * (1. + K * hyy) - K * K * hxy * hxy;
  det = mix(det, -.22 * det, step(det, vec3(0.))); vec3 I = .15 / (det + .10); I = I * I * .62 + I * .16;
  vec3 c = mix(L(uA), L(uB), .5 + .32 * ns(p * .32 + t * .06) + .18 * P().y) + L(uC) * I * .95;
  fin(c / (1. + .3 * c)); }` };

  SH.inkInWater = { kind: 'background', cost: 'medium', use: 'Ink falling through clear water: ideas, perfume, tension, title cards. uP grows the plume from nothing.', uniforms: std([.93, .94, .92], [.05, .08, .26], [.55, .10, .28]), frag: H + `
void main(){
  vec2 p = P(); float t = uTime * .16, g = ss(0., 1., uP) * .95 + .05; float tall = uRes.y / min(uRes.x, uRes.y); vec2 q = p * vec2(1., .82) / pow(tall, .55) - vec2(0., .41 * pow(tall, .45) - .07), w = q;
  float a = .30, f = 1.7;
  for (int i = 0; i < 5; i++) { w += a * g * vec2(ns(w * f + vec2(float(i) * 7.1, t)), ns(w.yx * f + vec2(t * .8 + 3., float(i) * 3.7))); a *= .62; f *= 1.75; }
  float r = length(w * vec2(1.25, .8) + vec2(0., .34 * g)), R = .72 * g;
  float body = ss(R, R * .15, r);
  float fil = 1. - abs(ns(w * 5.5 + 3.)) * 1.9; fil = pow(clamp(fil, 0., 1.), 3.);
  float stem = ss(.055, .0, abs(w.x) - .02) * ss(-.1, .25, w.y);
  float d = body * (.55 + .7 * fbm(w * 3. + 5.)) + body * fil * .9 + stem * .9;
  float m = ss(-.25, .35, ns(w * 2.1 + 11.));
  vec3 bg = L(uA) * (1.03 - .35 * dot(p, p)), ab = -log(clamp(mix(L(uB), L(uC), m), .003, .98));
  vec3 c = bg * exp(-max(d, 0.) * .95 * ab);
  fin(c); }` };

  SH.heatHaze = { kind: 'background', cost: 'light', use: 'A low sun over hot ground with mirage. Desert, engines, endurance, summer campaigns. uP lowers the sun.', uniforms: std([.35, .13, .22], [.96, .52, .24], [1, .90, .62]), frag: H + `
void main(){
  vec2 p = P(); float t = uTime, hz = -.2, dy = p.y - hz, near = exp(-abs(dy) * 7.);
  p.x += near * (.020 * ns(vec2(p.x * 3., p.y * 34. - t * 2.3)) + .010 * ns(vec2(p.x * 9., p.y * 80. - t * 4.)));
  p.y += near * .012 * ns(vec2(p.x * 7. + 3., p.y * 26. - t * 1.9)); dy = p.y - hz;
  float mir = ss(-.16, -.0, dy) * step(dy, 0.), y = abs(dy);
  vec3 sky = mix(L(uB) * 1.05, L(uA), ss(0., .72, y)); sky = mix(sky, L(uC), .5 * exp(-y * 9.));
  vec2 s = vec2(p.x, y - mix(.30, .08, uP)); float r = length(s), cut = .8 + .2 * ss(-.02, .02, sin(s.y * 70.) + s.y * 8. + .9);
  vec3 c = sky + L(uC) * (.45 * exp(-r * 5.) + .16 * exp(-r * 1.6)); c = mix(c, L(uC) * 1.25, ss(.172, .167, r) * cut);
  vec3 gnd = L(uA) * (.34 + .22 * fbm(vec2(p.x / (abs(dy) + .05), 1. / (abs(dy) + .05)) * 1.1)) + L(uB) * .10 * exp(dy * 7.);
  float shim = .5 + .5 * ns(vec2(p.x * 3., p.y * 60. - t * 1.5));
  c = dy > 0. ? c : mix(gnd, c * .86, mir * ss(.12, .75, mir + shim * .45));
  float rid = hz + .028 + .035 * fbm(vec2(p.x * 2.2, 4.)); c = mix(c, mix(L(uA), sky, .42), ss(.003, -.003, p.y - rid) * step(0., dy));
  fin(c / (1. + .18 * c)); }` };

  SH.starField = { kind: 'background', cost: 'medium', use: 'Forward flight through stars with a dust band. Scale, ambition, night. Quiet enough for a title.', uniforms: std([.012, .016, .045], [.28, .20, .48], [.80, .88, 1]), frag: H + `
void main(){
  vec2 p = P(); float t = uTime * .035, px = 1. / min(uRes.x, uRes.y); vec2 q = R2 * p;
  float n = fbm(q * vec2(1.3, 2.6) + vec2(t * .6, 2.)), band = exp(-sq((q.y + .10 * n) * 3.1)), dust = ss(-.12, .38, fbm(q * vec2(3., 6.) + 13. + t * .3));
  vec3 c = L(uA) + L(uB) * band * (.55 + .8 * n) * (1. - .72 * dust * band) + L(uC) * .035 * band;
  for (int k = 0; k < 6; k++) { float K = float(k), z = fract(K / 6. + t), sc = mix(26., 2.6, z), fade = ss(0., .25, z) * ss(1., .78, z);
    vec2 g = p * sc + K * 37.7; vec2 i = floor(g), h = h2(i), f = (g - i - .2 - .6 * h) / sc; float m = h1(i + 57.), rad = max(px * 1.25, .0024 * m * m * m * (.4 + z)), d = length(f);
    float s = ss(rad, rad * .15, d) + .05 * pow(m, 7.) * exp(-d * d / (rad * rad * 9.));
    c += mix(L(uC), vec3(1., .82, .62), step(.78, h1(i + 9.))) * s * fade * (.10 + 2.1 * pow(m, 7.)) * step(.62, h1(i + 3.)); }
  fin(c); }` };

  SH.topoLines = { kind: 'background', cost: 'light', use: 'Contour map: strategy, outdoors, data, routes. uP draws the land from the valleys up.', uniforms: std([.95, .93, .87], [.16, .29, .25], [.85, .34, .18]), frag: H + `
void main(){
  vec2 p = P() * 1.55 + vec2(uTime * .018, uTime * .008); p += .16 * vec2(ns(p * 1.4), ns(p * 1.4 + 5.));
  float h = .5 + .62 * ns(p) + .27 * ns(R2 * p * 2.05 + 3.) + .08 * ns(p * 4.4 + 9.); h = min(h, 1.2);
  float n = h * 19., w = fwidth(n) + 1e-4, k = floor(n + .5), d = abs(n - k) / w, bold = step(abs(mod(k, 5.)), .5), res = min(uRes.x, uRes.y) / 1080.;
  float line = ss(mix(.75, 1.5, bold) * res + .7, mix(.75, 1.5, bold) * res - .3, d) * ss(.75, .3, w);
  float up = mix(-.05, 1.25, ss(0., 1., uP)), on = ss(up + .004, up - .02, h), tip = ss(.05, .0, abs(h - up + .02));
  vec3 paper = L(uA) * (1. + .02 * ns(p * 60.)), tint = mix(paper, paper * mix(vec3(1), L(uB) * 2.6 + .25, .42), clamp(floor(h * 6.) / 7., 0., 1.) * on);
  vec3 c = mix(tint, L(uB), line * on * mix(.55, .95, bold)); c = mix(c, L(uC), max(tip * .55, 0.) * (.25 + .75 * line));
  fin(c); }` };

  SH.silk = { kind: 'background', cost: 'medium', use: 'Folded cloth with a moving sheen: fashion, beauty, premium packaging, name cards.', uniforms: std([.16, .02, .07], [.66, .07, .20], [1, .78, .74]), frag: H + `
float ht(vec2 p){ float t = uTime * .13; vec2 q = p + .30 * vec2(ns(p * 1.1 + t), ns(p * 1.1 + vec2(4., -t))); float a = dot(q, vec2(.82, .57)), b = dot(q, vec2(-.57, .82));
  float f = sin(a * 7.2 + 1.9 * ns(vec2(a * 1.2, b * .9) + 3.) + t * 1.4) * .5 + .5; f = f * f * (3. - 2. * f);
  return .115 * f + .045 * sin(a * 15. + 3.1 * ns(q * 1.3 + 8.) - t * 2.) * (.4 + f) + .05 * ns(q * 2.1); }
void main(){
  vec2 p = P() * 1.15; const float e = .004; float h = ht(p); vec2 g = vec2(ht(p + vec2(e, 0)) - h, ht(p + vec2(0, e)) - h) / e;
  vec3 n = normalize(vec3(-g * 1.15, 1.)), l = normalize(vec3(-.45, .62, .64)), v = vec3(0, 0, 1), hv = normalize(l + v);
  float df = max(dot(n, l), 0.), sp = pow(max(dot(n, hv), 0.), 26.), sh = pow(1. - n.z, 1.6), cav = ss(-.03, .15, h);
  float thread = 1. + .035 * sin((p.x * .57 - p.y * .82) * 900.) * ss(700., 1400., min(uRes.x, uRes.y));
  vec3 c = mix(L(uA), L(uB), df * cav) * (.35 + 1.0 * df) * thread + L(uC) * sp * .55 * (.35 + .65 * cav) + mix(L(uB), L(uC), .45) * sh * .55 * cav;
  fin(c / (1. + .25 * c)); }` };

  SH.ditherWash = { kind: 'background', cost: 'light', use: 'Ordered-dither gradient in three flat inks: technical, retro computer, indie. No bloom or blur over it. uP fills the frame.', uniforms: std([.07, .07, .09], [.94, .36, .16], [.97, .92, .82]), frag: H + `
float bay(ivec2 q){ int v = 0; for (int i = 0; i < 3; i++) { int x = (q.x >> i) & 1, y = (q.y >> i) & 1; v |= ((x ^ y) << (5 - 2 * i)) | (y << (4 - 2 * i)); } return (float(v) + .5) / 64.; }
void main(){
  float cell = max(1., floor(min(uRes.x, uRes.y) / 216.)); ivec2 q = ivec2(gl_FragCoord.xy / cell); vec2 p = (vec2(q) * cell - .5 * uRes) / min(uRes.x, uRes.y); float t = floor(uTime * 12.) / 12.;
  float v = .5 - p.y * .95 + .42 * ns(p * vec2(1.5, 2.6) + vec2(t * .10, -t * .16)) + .22 * ns(p * vec2(4., 6.) - vec2(t * .2, 2.)) + mix(-.55, .55, uP), b = bay(q);
  v = clamp(v, 0., 1.) * 2.; float k = floor(v) + step(b, fract(v)); k = min(k, 2.);
  vec3 c = k < .5 ? uA : k < 1.5 ? uB : uC; o = vec4(c, 1.); }` };

  SH.flutedGlass = { kind: 'background', cost: 'light', use: 'Coloured light seen through ribbed glass with a little dispersion: modern product, music, hospitality. uP slides the light.', uniforms: std([.05, .07, .13], [.20, .42, .98], [1, .52, .34]), frag: H + `
vec3 bg(vec2 p){ float t = uTime * .22; vec3 c = L(uA); vec2 a = vec2(.42 * sin(t) + .5 * (uP - .5), .20 * cos(t * 1.3)), b = vec2(-.40 * cos(t * .8), -.16 + .22 * sin(t * .9));
  c += L(uB) * 1.25 * exp(-dot(p - a, p - a) * 7.) + L(uC) * 1.2 * exp(-dot(p - b, p - b) * 9.); c += mix(L(uB), L(uC), .5) * .6 * exp(-sq(p.y + .28 * sin(p.x * 2.2 + t)) * 40.); return c; }
void main(){
  vec2 p = P(); float N = 17., x = p.x * N, f = fract(x) - .5, s = f * 2., lens = s * (1. + .5 * s * s);
  float d = -lens * .135; vec3 c = vec3(bg(p + vec2(d * .94, 0)).r, bg(p + vec2(d, 0)).g, bg(p + vec2(d * 1.07, 0)).b);
  float w = fwidth(x) * 1.2, seam = ss(.5 - .05 - w, .5, abs(f)); c *= 1. - .5 * seam;
  c += L(uC) * .10 * ss(.10, 0., abs(f + .28)) + vec3(.05) * ss(.05, 0., abs(f - .36));
  c *= .9 + .12 * s; fin(c / (1. + .25 * c)); }` };

  SH.bokehLights = { kind: 'background', cost: 'medium', use: 'City lights out of focus behind a person or a title. Night, warmth, end cards. uP racks the focus (0 sharp points, 1 large discs).', uniforms: std([.02, .025, .06], [1, .55, .22], [.36, .66, 1]), frag: H + `
void main(){
  vec2 p = P(); float t = uTime, px = 1.5 / min(uRes.x, uRes.y); vec3 c = L(uA) * (1.2 - p.y) + L(uB) * .035 * exp(-sq(p.y + .15) * 9.);
  for (int k = 0; k < 3; k++) { float K = float(k), z = 3.2 + K * 2.1, R = mix(.012, .118 - .026 * K, ss(0., 1., uP)); vec2 g = p * z + vec2(t * .05 * (1.4 - K * .4) + K * 19., K * 7.3 + .05 * sin(t * .2 + K)), i = floor(g);
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 j = i + vec2(x, y), h = h2(j + K * 53.); float on = step(.50 + .75 * abs(j.y / z + .10 - K * 7.3 / z), h1(j + 11.)); 
      vec2 f = (g - j - h) / z; float r = R * (.75 + .5 * h1(j + 5.)), d = length(f), e = max(px, r * .05), disc = clamp((r + e - d) / (2. * e), 0., 1.), rim = clamp((d / r - .8) * 5., 0., 1.) * disc;
      float I = (.55 + .45 * sin(t * (.6 + h.x) + h.y * 40.)) * .0021 / (r * r + .0012); c += mix(L(uB), L(uC), step(.62, h.x)) * (disc * .62 + rim * .5) * I * 1.5 * on; } }
  fin(c / (1. + .30 * c)); }` };

  SH.rainOnGlass = { kind: 'background', cost: 'medium', use: 'Drops running down a window over blurred lights: intimacy, waiting, the city at night, sad openings.', uniforms: std([.03, .05, .09], [1, .50, .20], [.25, .55, .80]), frag: H + `
vec3 city(vec2 p){ vec3 c = L(uA) * (1.3 + p.y); for (int i = 0; i < 9; i++) { float I = float(i); vec2 h = h2(vec2(I, 7.)), s = (h - .5) * uRes / min(uRes.x, uRes.y), d = p - s; c += (h1(vec2(I, 3.)) > .45 ? L(uB) : L(uC)) * (.55 * exp(-dot(d, d) * 26.) + .06 * exp(-dot(d, d) * 4.)); } return c; }
vec3 drops(vec2 p, float t){ // xy: surface slope, z: mask
  vec3 r = vec3(0); vec2 u = p * vec2(7., 2.2); float cx = floor(u.x), h = h1(vec2(cx, 2.)); float yy = u.y + t * (.16 + .16 * h) + h * 9.; vec2 id = vec2(cx, floor(yy)), q = h2(id + 40.); float fy = yy - id.y, wob = .16 * sin(p.y * 22. + h * 20.) * sin(p.y * 7. + h * 9.);
  float T = fract(t * (.16 + .12 * q.x) + q.y), y0 = .86 - .72 * T * T * (3. - 2. * T), x0 = .5 + (q.x - .5) * .4 + wob; vec2 d = (vec2(fract(u.x), fy) - vec2(x0, y0)) / vec2(7., 2.2);
  float R = .022, m = ss(R, R * .8, length(d * vec2(1., d.y > 0. ? .62 : 1.))) * step(.3, q.y); r += vec3(d / R, 1.) * m;
  float tr = ss(.012, .004, abs(d.x)) * step(0., d.y) * ss(.30, .0, d.y) * step(.3, q.y); vec2 bd = vec2(d.x, (fract(p.y * 46.) - .5) / 46.); float bm = ss(.0085, .006, length(bd)) * tr * (1. - m); r += vec3(bd / .008, 1.) * bm;
  for (int k = 0; k < 2; k++) { float z = 11. + 10. * float(k); vec2 g = p * z + 3.7 * float(k), i = floor(g), hh = h2(i + 80.), f = (g - i - .25 - .5 * hh); float life = fract(t * .07 + h1(i + 5.)), s = (.08 + .22 * hh.y * hh.y) * ss(0., .1, life) * ss(1., .8, life) * step(.62, hh.x), b = ss(s, s * .75, length(f)) * step(.01, s) * (1. - r.z); r += vec3(f / max(s, .01), 1.) * b * vec3(1, 1, 1); }
  return r; }
void main(){
  vec2 p = P(); vec3 d = drops(p, uTime); float m = clamp(d.z, 0., 1.), k = dot(d.xy, d.xy);
  vec3 fog = city(p) * .62 + L(uC) * .035, c = mix(fog, city(p * .55 - d.xy * .62) * 1.55, m);
  c *= 1. - m * .72 * ss(.45, 1., k); c += m * vec3(.55) * ss(.30, .05, length(d.xy - vec2(-.35, .45)));
  fin(c / (1. + .25 * c)); }` };

  // Volume: Beer-Lambert steps, one light sample, fixed jitter. The only heavy one: render it at res .5 (clouds are soft, nobody sees it).
  SH.cloudFlight = { kind: 'background', cost: 'heavy', use: 'Flying over a sea of clouds. Freedom, travel, a big claim. Use res .5 for 4K. uP lifts the camera.', uniforms: std([.18, .36, .66], [.98, .66, .46], [1, .95, .88]), frag: H + `
float n3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); vec2 a = i.xy + i.z * vec2(37., 17.), b = a + vec2(37., 17.);
  return mix(mix(mix(h1(a), h1(a + vec2(1, 0)), f.x), mix(h1(a + vec2(0, 1)), h1(a + vec2(1, 1)), f.x), f.y), mix(mix(h1(b), h1(b + vec2(1, 0)), f.x), mix(h1(b + vec2(0, 1)), h1(b + vec2(1, 1)), f.x), f.y), f.z); }
float den(vec3 p, int oc){ vec3 q = p * .42 + vec3(0, 0, uTime * .12); float s = 0., a = .5; for (int i = 0; i < 5; i++) { if (i >= oc) break; s += a * n3(q); q = q.zxy * 2.07 + 3.1; a *= .5; } return clamp((s - .43 - .30 * max(p.y, 0.) - .12 * p.y) * 2.6, 0., 1.); }
void main(){
  vec2 p = P(); vec3 ro = vec3(0, 1.75 + .7 * uP, uTime * .55), rd = normalize(vec3(p.x, p.y - .16, 1.15)), sun = normalize(vec3(.35, .16, 1.));
  float s = max(dot(rd, sun), 0.); vec3 sky = mix(L(uB), L(uA), ss(-.05, .48, rd.y)) + L(uC) * (.5 * pow(s, 24.) + 1.3 * pow(s, 900.)), c = sky;
  float t0 = rd.y < 0. ? max((1.15 - ro.y) / rd.y, 0.) : 60., t = t0, T = 1.; vec3 acc = vec3(0); t += .22 * h1(gl_FragCoord.xy);
  for (int i = 0; i < 46; i++) { if (T < .03 || t > 34.) break; vec3 q = ro + rd * t; if (q.y < -1.4) break; float d = den(q, t < 9. ? 5 : 3), dt = .13 + .035 * t;
    if (d > .01) { float l = exp(-1.9 * den(q + sun * .55, 2)), a = 1. - exp(-d * dt * 3.2); vec3 e = mix(L(uA) * .75 + L(uB) * .18, L(uC) * 1.25, l * (.45 + .55 * clamp(q.y + .7, 0., 1.))); e = mix(sky, e, exp(-t * .055)); acc += T * a * e; T *= 1. - a; } t += dt; }
  if (rd.y < 0.) c = mix(sky, L(uA) * .8 + L(uB) * .2, .35 * exp(-t0 * .1)); fin(acc + T * c); }` };

  SH.liquidMetal = { kind: 'background', cost: 'medium', use: 'Chrome drops that merge and part: technology, fusion, partnership, music. uP pulls them together.', uniforms: std([.03, .035, .05], [.42, .55, .95], [1, .82, .70]), frag: H + `
float sm(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float map(vec3 p){ float t = uTime * .55, g = mix(1.25, .55, ss(0., 1., uP)), d = length(p - vec3(.12 * sin(t), .10 * cos(t * .8), 0)) - .50;
  for (int i = 0; i < 5; i++) { float I = float(i), a = I * 1.2566 + t * (.5 + .08 * I); d = sm(d, length(p - g * vec3(cos(a) * .95, sin(a * 1.1 + I) * .52, sin(a) * .45)) - (.20 + .045 * mod(I, 3.)), .42); } return d; }
vec3 env(vec3 d){ vec3 c = mix(L(uA) * .8 + L(uB) * .10 * ss(.1, -.9, d.y), L(uB) * .55, ss(-.5, .9, d.y)); c += L(uC) * 2.4 * ss(.10, .0, abs(d.y - .55) - .10) * ss(.75, .55, abs(d.x + .15)); c += L(uB) * 1.6 * ss(.07, 0., abs(d.x - .78) - .05); c += L(uC) * .55 * ss(.05, 0., abs(d.y + .30) - .012); return c; }
void main(){
  vec2 p = P(); vec3 ro = vec3(0, 0, 4.2), rd = normalize(vec3(p, -1.55)); float t = 2.2, d = 1.; bool hit = false;
  for (int i = 0; i < 56; i++) { d = map(ro + rd * t); if (d < .0012 * t) { hit = true; break; } t += d * .92; if (t > 7.) break; }
  vec3 c = mix(L(uA), L(uB) * .30, .5 * exp(-dot(p, p) * 5.)) * (1. - .5 * dot(p, p));
  if (hit) { vec3 q = ro + rd * t; const vec2 e = vec2(1, -1) * .0025; vec3 n = normalize(e.xyy * map(q + e.xyy) + e.yyx * map(q + e.yyx) + e.yxy * map(q + e.yxy) + e.xxx * map(q + e.xxx));
    float F = .72 + .28 * pow(1. - max(dot(n, -rd), 0.), 5.); vec3 r = reflect(rd, n); r += .05 * vec3(ns(q.xy * 2.), ns(q.yz * 2.), 0.); float ao = clamp(.45 + map(q + n * .22) / .22 * .55, 0., 1.); c = mix(c, env(normalize(r)) * F * ao, ss(.02, .22, dot(n, -rd))); }
  fin(c / (1. + .30 * c)); }` };

  // Ink drops push earlier ink outward and keep its area, so the look-up runs the drops backwards (Aubrey Jaffer's mathematical marbling).
  SH.marbledPaper = { kind: 'background', cost: 'medium', use: 'Marbled endpaper: publishing, craft, heritage, chapter cards. uP drags the comb through the ink.', uniforms: std([.95, .90, .80], [.12, .22, .36], [.76, .25, .18]), frag: H + `
vec3 ink(vec2 p){
  float t = uTime * .05, cm = ss(0., 1., uP);
  p.y += cm * .115 * sin(p.x * 44.) * exp(-.4 * abs(p.x)); p.x += cm * .10 * sin(p.y * 13. + 1.); p += .055 * vec2(ns(p * 2.2 + t), ns(p * 2.2 + vec2(9., -t)));
  float id = -1., e = 1.;
  for (int i = 27; i >= 0; i--) { vec2 h = h2(vec2(float(i), 21.)), c = (h - .5) * 1.12 * uRes / min(uRes.x, uRes.y); float r = .13 + .13 * h1(vec2(float(i), 4.)), d2 = dot(p - c, p - c), r2 = r * r; if (d2 < r2) { id = float(i); e = 1. - sqrt(d2 / r2); break; } p = c + (p - c) * sqrt(1. - r2 / d2); }
  float k = id < 0. ? 0. : mod(id, 4.); vec3 c = k < .5 ? L(uA) : k < 1.5 ? L(uB) : k < 2.5 ? L(uC) : mix(L(uA), L(uB), .42);
  if (id >= 0.) { float ring = fract(e * 3.2); c = mix(c, L(uA), .55 * ss(.10, .04, abs(ring - .5)) * step(.5, k)); }
  return c; }
void main(){
  vec2 p = P(), e = vec2(.375, .125) / min(uRes.x, uRes.y); vec3 c = .25 * (ink(p + e) + ink(p - e) + ink(p + vec2(-e.y, e.x)) + ink(p + vec2(e.y, -e.x)));
  fin(c * (1. + .05 * ns(gl_FragCoord.xy / min(uRes.x, uRes.y) * 210.))); }` };

  SH.filmBurn = { kind: 'transition', cost: 'light', use: 'Film burning through the gate, over a cut. Memory, rupture, music. 14 to 24 frames.', uniforms: std([.10, .02, .01], [1, .34, .04], [1, .90, .62]), frag: H + `
void main(){
  vec2 p = P(); float up = 1. - abs(uP * 2. - 1.), cov = ss(0., 1., up), side = uP < .5 ? 1. : -1.;
  float n = .5 + .62 * fbm(p * 1.5 + vec2(3., uTime * .25)) + .16 * ns(p * 9. + uTime * .6) - side * .30 * p.x; n = clamp(n, 0., 1.);
  float d = cov * 1.45 - n - .02, a = ss(0., .035, d);
  vec3 c = mix(L(uA), L(uB), ss(.02, .15, d)); c = mix(c, L(uC) * 1.2, ss(.13, .36, d)); c = mix(c, vec3(1.), ss(.30, .62, d) * .9);
  float glow = pow(ss(-.30, .0, d), 2.5) * (1. - a) * ss(0., .1, cov); vec3 e = clamp(enc(c), 0., 1.);
  o = vec4(e * a + uB * glow * .55, a + glow * .28); }` };

  SH.halftoneSweep = { kind: 'transition', cost: 'light', use: 'Printed dots swell until they cover, then shrink away. Pop, retail, editorial. 10 to 16 frames.', uniforms: std([.07, .07, .09], [.94, .28, .22], [.98, .94, .86]), frag: H + `
float dots(vec2 p, float cov, float N){ vec2 g = R2 * p * N, f = fract(g) - .5, c = (transpose(R2) * (floor(g) + .5)) / N; float q = cov * 2.35 - (dot(c, vec2(.62, -.35)) + .72) * .95, r = clamp(q, 0., 1.) * .78, w = fwidth(g.x) + fwidth(g.y); return ss(r + w * .5, r - w * .5, length(f)) * step(.002, r); }
void main(){
  vec2 p = P(); float asp = max(uRes.x, uRes.y) / min(uRes.x, uRes.y); p /= max(1., asp * .72); p *= uP < .5 ? 1. : -1.; float cov = ss(0., 1., 1. - abs(uP * 2. - 1.));
  float a = dots(p, cov * 1.12, 17.), b = dots(p + .008, cov, 17.); vec3 c = mix(uB, uA, b); float m = max(a, b); o = vec4(c * m, m); }` };

  SH.paperTear = { kind: 'transition', cost: 'light', use: 'A torn sheet slides across and leaves. Collage, news, memory. 14 to 20 frames.', uniforms: std([.90, .85, .75], [.30, .24, .20], [1, .99, .96]), frag: H + `
float edge(float y, float s){ return .055 * ns(vec2(y * 2.3, s)) + .026 * ns(vec2(y * 7., s + 4.)) + .009 * ns(vec2(y * 31., s + 8.)); }
void main(){
  vec2 p = P(); float hw = .5 * uRes.x / min(uRes.x, uRes.y) + .16, e = uP * uP * (3. - 2. * uP), sh = .12 * p.y, X = p.x + sh;
  float lead = mix(-hw - .1, hw * 3.1 + .1, e) , tail = lead - 2.1 * hw, a1 = lead + edge(p.y, 2.) - X, w1 = a1 - .020 - .016 * ns(vec2(p.y * 13., 6.)) - .004 * ns(p * 70.), a2 = X - tail - edge(p.y, 11.), w2 = a2 - .020 - .016 * ns(vec2(p.y * 13., 16.)) - .004 * ns(p * 70. + 5.);
  float px = 1.2 / min(uRes.x, uRes.y), a = ss(-px, px, min(a1, a2)), body = ss(-px, px, min(w1, w2));
  vec2 s = vec2(X - lead, p.y); float fib = fbm(s * 5.) * .10 + .06 * ns(s * vec2(38., 160.)) + .05 * ns(s * 210.);
  vec3 c = mix(uC * (1. + .10 * ns(s * 90.) ), uA * (1. + fib), body); c *= 1. - .10 * ss(.05, 0., min(w1, w2)) * body;
  float shd = .50 * ss(-.085, 0., min(a1, a2)) * (1. - a); o = vec4(clamp(c, 0., 1.) * a + uB * .25 * shd, a + shd); }` };

  window.SHADERS = SH;

  // One WebGL2 context for all shaders; frames are copied into the 2D canvas of an S.draw layer.
  // opts: w h (units, default the frame) | res (0.25..1 of the layer's pixels) | colors ['#..','#..','#..'] | p (number or (t,u,dur)=>n, default u) | time (t=>seconds) | any layer property
  let gl = null; const progs = {};
  const rgb = v => Array.isArray(v) ? v : [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16) / 255);
  window.shaderFrame = (name, W, Hh, u = {}) => {
    const def = SH[name]; if (!def) throw Error('No shader named ' + name + '. Known: ' + Object.keys(SH).join(' '));
    if (!gl) { gl = new OffscreenCanvas(16, 16).getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw Error('WebGL2 is not available'); }
    if (!progs[name]) { const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(name + ': ' + gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }')); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, def.frag)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(name + ': ' + gl.getProgramInfoLog(p)); progs[name] = p; }
    const c = gl.canvas, p = progs[name], loc = n => gl.getUniformLocation(p, n), d = def.uniforms; if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
    gl.viewport(0, 0, W, Hh); gl.useProgram(p); gl.uniform1f(loc('uTime'), u.time || 0); gl.uniform1f(loc('uP'), u.p == null ? .5 : u.p); gl.uniform2f(loc('uRes'), W, Hh);
    ['uA', 'uB', 'uC'].forEach((n, i) => gl.uniform3fv(loc(n), rgb((u.colors && u.colors[i]) || d[n]))); gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); return c;
  };
  window.shaderLayer = (S, name, { w = S.W, h = S.H, res = SH[name] && SH[name].cost === 'heavy' ? .5 : 1, colors, p, time, ...rest } = {}) => Object.assign(S.draw(w, h, (ctx, { t, u, dur }) => {
    const k = Math.min(1, res), W = Math.max(2, Math.round(ctx.canvas.width * k)), Hh = Math.max(2, Math.round(ctx.canvas.height * k));
    ctx.drawImage(window.shaderFrame(name, W, Hh, { time: time ? time(t) : t, p: typeof p === 'function' ? p(t, u, dur) : p == null ? u : p, colors }), 0, 0, w, h);
  }, rest), { code: JSON.stringify([SH[name] || name, colors, String(p), String(time)]) }); // code: a drawing that changes is a new picture for the check
})();
