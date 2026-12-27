// cmo-studio film engine: WebGL2 compositor with a real 3D camera, shutter motion blur,
// depth of field, multi-viewport shots, transitions, per-shot grading and a lens pass.
// World units: 1 unit = 1 px of a 1080-class frame. x right, y down, z toward the viewer, origin = centre.

import { renderWorld } from './world.js';
import { openClip } from './footage.js';
import { applyFx, clock, isMask } from './fx.js';
import { applyMasks } from './masks.js';
import powers from './powers.js';
import { toWords, cutList, timeline, borrowCamera, followFocus, placeScore } from './edit.js';

// ---------- math, easing, keyframes ----------
const R = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const map = (x, a, b, c = 0, d = 1) => lerp(c, d, clamp((x - a) / (b - a)));
export const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
export const noise = (t, seed = 0) => { const h = n => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }; const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; };
const bez = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; let a = 0, b = 1, s = t; for (let i = 0; i < 24; i++) { const x = 3 * s * (1 - s) * (1 - s) * x1 + 3 * s * s * (1 - s) * x2 + s * s * s; if (x < t) a = s; else b = s; s = (a + b) / 2; } return 3 * s * (1 - s) * (1 - s) * y1 + 3 * s * s * (1 - s) * y2 + s * s * s; };
export const ease = {
  linear: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, inOut: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  sine: t => .5 - Math.cos(Math.PI * t) / 2, outQuart: t => 1 - (1 - t) ** 4, outQuint: t => 1 - (1 - t) ** 5, inQuart: t => t ** 4, outExpo: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t), inExpo: t => t <= 0 ? 0 : 2 ** (10 * t - 10),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2,
  back: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, spring: t => t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t),
  apple: bez(.28, .11, .32, 1), swift: bez(.4, 0, .1, 1), ramp: bez(.85, 0, .15, 1), glide: bez(.65, 0, .35, 1), settle: bez(.16, 1, .3, 1), launch: bez(.7, 0, .84, 0), slam: bez(.83, 0, .17, 1), hold: t => t >= 1 ? 1 : 0,
};
/** A real spring. It goes past by 1.7% at .3 (glass), 3.8% at .4 (a card), 6.8% at .5 (a button), 15% at .7 (rubber); none under .2. It is at rest at the end of the move */
export const spring = (bounce = .3) => { const z = Math.max(.25, 1 - clamp(bounce) * .7), w = 5.6 / z, d = w * Math.sqrt(Math.max(1e-6, 1 - z * z)); const f = z > .995 ? t => 1 - Math.exp(-w * t) * (1 + w * t) : t => 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)), left = 1 - f(1); return t => t <= 0 ? 0 : t >= 1 ? 1 : f(t) + left * t ** 5; };
/** A small move the other way before the big one: amount .06 = 6% of the travel, over the first `part` of the time */
export const windup = (amount = .06, part = .22, then = 'outExpo') => t => t <= 0 ? 0 : t < part ? -amount * Math.sin(Math.PI / 2 * t / part) : lerp(-amount, 1, E(then)((t - part) / (1 - part)));
const strange = new Set(), E = e => { if (typeof e === 'function') return e; if (e && !ease[e] && !strange.has(e)) { strange.add(e); throw new Error(`no curve called "${e}": use ${Object.keys(ease).join(', ')}`); } return ease[e] || ease.inOut; };
/** The same movement, later: what is attached follows the body. x: lag(bodyX, .08) */
export const lag = (v, by = .08) => (t, u) => val(v, t - by, u);
/** A drawn path as movement: const p = along('M0 0 C200 -300 600 -300 800 0', { at, dur, ease }); layer: { x: p.x, y: p.y, rz: p.turn } */
export const along = (d, { at = 0, dur = 1, ease: e = 'swift', x = 0, y = 0 } = {}) => { const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', d); const L = q.getTotalLength(), P = t => clamp(E(e)(clamp((t - at) / dur))) * L; return { x: t => x + q.getPointAtLength(P(t)).x, y: t => y + q.getPointAtLength(P(t)).y, turn: t => { const l = P(t), a = q.getPointAtLength(Math.max(0, l - 2)), b = q.getPointAtLength(Math.min(L, l + 2)); return Math.atan2(b.y - a.y, b.x - a.x) / R; }, _span: [at, at + dur] }; };
/** keyframes: [[time, value, easeIntoThisKey], ...] */
export function k(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [t0, a] = keys[i - 1], [t1, b, e] = keys[i], p = E(e)((t - t0) / (t1 - t0));
    return Array.isArray(a) ? a.map((x, j) => lerp(x, b[j], p)) : lerp(a, b, p);
  }
  return keys[keys.length - 1][1];
}
const val = (v, t, u, d = 0) => v == null ? d : typeof v === 'function' ? v(t, u) : Array.isArray(v) ? k(v, t) : v;
/** The window of a shot on the screen: [x, y, w, h], keyframes of it, a function, or four numbers any of which is a function */
export const viewOf = (s, t, u) => !s.view ? [0, 0, 1, 1] : typeof s.view === 'function' ? s.view(t, u) : Array.isArray(s.view[0]) ? k(s.view, t) : s.view.map(v => typeof v === 'function' ? v(t, u) : v);
export const hex = c => { if (Array.isArray(c)) return c; let h = String(c).replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = parseInt(h.slice(0, 6), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// ---------- grades (per shot colour) + lens (whole film) ----------
const G0 = { exposure: 0, contrast: 1, pivot: .44, sat: 1, temp: 0, tint: 0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], shadow: [.5, .5, .5], high: [.5, .5, .5], split: 0, fade: 0, mono: 0, neg: 0, infra: 0, map: null, mapA: 0 };
const L0 = { grain: .02, bloom: 0, thresh: .75, halation: 0, vignette: 0, ca: 0, bars: 0 };
export const GRADES = {
  none: {}, // brand-exact colours
  'clean-daylight': { contrast: 1.03, sat: 1.02, lens: { grain: .012, bloom: .06, thresh: .92 } },
  'black-studio': { contrast: 1.12, sat: .96, lift: [-.012, -.012, -.008], lens: { grain: .022, bloom: .32, thresh: .62, halation: .05, vignette: .22, ca: .3 } },
  'teal-dread': { contrast: 1.12, sat: .72, temp: -.08, shadow: [.36, .5, .56], high: [.55, .53, .46], split: .5, lens: { grain: .04, vignette: .32, halation: .08, bloom: .12 } },
  'golden-memory': { contrast: .96, sat: .94, temp: .12, fade: .05, shadow: [.52, .47, .5], high: [.6, .52, .4], split: .45, lens: { grain: .05, bloom: .25, thresh: .66, halation: .3, vignette: .18 } },
  'bleach-truth': { contrast: 1.3, sat: .42, lens: { grain: .065, vignette: .24, bloom: .06 } },
  'neon-night': { contrast: 1.15, sat: 1.22, temp: -.04, shadow: [.4, .42, .62], high: [.6, .46, .54], split: .4, lens: { grain: .045, bloom: .5, thresh: .52, halation: .4, vignette: .28, ca: .9 } },
  'archive-print': { contrast: 1.06, sat: .7, temp: .07, fade: .08, shadow: [.5, .49, .46], high: [.55, .52, .44], split: .5, lens: { grain: .085, vignette: .28, halation: .14, ca: .5 } },
  'pop-flat': { contrast: 1.06, sat: 1.12, lens: { grain: .01 } },
  'mono-press': { mono: 1, contrast: 1.25, lens: { grain: .075, vignette: .18 } },
  'arctic-glass': { contrast: 1.02, sat: .88, temp: -.07, fade: .02, high: [.47, .51, .57], split: .35, lens: { grain: .015, bloom: .24, thresh: .8 } },
};
const mapOf = g => { if (!g.map) return { m0: [0, 0, 0], m1: [0, 0, 0], m2: [0, 0, 0], m3: [0, 0, 0], m4: [0, 0, 0] }; if (!g._map) { const c = g.map.map(hex), n = c.length - 1; g._map = Object.fromEntries([0, 1, 2, 3, 4].map(i => { const p = i / 4 * n, a = Math.min(n, Math.floor(p)), b = Math.min(n, a + 1), f = p - a; return ['m' + i, c[a].map((v, j) => v + (c[b][j] - v) * f)]; })); } return g._map; };
const ease0 = (g, a) => { if (a == null || a === 1) return g; const o = { ...g }; for (const q in G0) { const z = G0[q], v = g[q]; if (v == null || q === 'map') continue; if (typeof v === 'number') o[q] = z + (v - z) * a; else if (Array.isArray(v) && typeof v[0] === 'number') o[q] = v.map((n, i) => z[i] + (n - z[i]) * a); } return o; };
const gradeOf = g => { const b = typeof g === 'string' ? GRADES[g] : g && g.base ? { ...ease0(GRADES[g.base] || {}, g.amount), ...g } : g; if (g && g.base && !GRADES[g.base]) throw Error(`Unknown grade "${g.base}"`); if (typeof g === 'string' && !b) throw Error(`Unknown grade "${g}". Use: ${Object.keys(GRADES).join(', ')}`); return { ...G0, ...(b || {}) }; };

// ---------- shaders ----------
const VS = `#version 300 es
in vec2 a; uniform mat4 M; uniform vec2 size; uniform float pad; out vec2 p;
void main(){ p = a*(size*.5+pad); gl_Position = M*vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 p; out vec4 o;
uniform vec2 size,texPx; uniform sampler2D T; uniform int kind; uniform vec4 col,uv,clip; uniform float op,blur,rad,tintA,soft,stroke,zc; uniform vec3 tint; uniform sampler2D K; uniform vec4 mt;
float sd(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
float hn(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hn(i),hn(i+vec2(1.,0.)),f.x),mix(hn(i+vec2(0.,1.)),hn(i+1.),f.x),f.y); }
vec4 tx(vec2 q){ vec2 u=q/size+.5; u=u*uv.zw+uv.xy; return texture(T,u); }
void main(){
  vec2 b=size*.5; float aa=max(fwidth(p.x),fwidth(p.y)); vec4 c;
  if(kind==0) c=vec4(col.rgb*col.a,col.a);
  else if(blur*texPx.x/size.x<.6) c=tx(p);
  else { c=vec4(0.); float px=blur*texPx.x/size.x*max(uv.z,.0001), lod=max(0.,log2(px*.42)); vec2 u=(p/size+.5)*uv.zw+uv.xy; vec2 s=vec2(blur)/size*uv.zw;
    for(int i=0;i<22;i++){ float r=sqrt((float(i)+.5)/22.), th=float(i)*2.39996; c+=textureLod(T,u+vec2(cos(th),sin(th))*r*s,lod); } c/=22.; } if(kind==2){ float z=c.a; c.a=zc>0.?1.-smoothstep(zc*.985,zc*1.015,z):1.; c.rgb*=c.a; }
  if(rad>=0.){ float d=sd(p,b,min(rad,min(b.x,b.y))); float w=max(aa*.75,max(soft,blur*.8)); float m=soft>0.?pow(1.-smoothstep(-w,w,d),1.4):1.-smoothstep(-w,w,d);
    if(stroke>0.) m*=smoothstep(-stroke-aa,-stroke+aa,d); c*=m; }
  vec2 q=p/size+.5; vec2 e=vec2(aa)/size;
  if(clip.x>0.) c*=smoothstep(clip.x-e.x,clip.x+e.x,q.x); if(clip.y>0.) c*=smoothstep(clip.y-e.y,clip.y+e.y,q.y);
  if(clip.z<1.) c*=1.-smoothstep(clip.z-e.x,clip.z+e.x,q.x); if(clip.w<1.) c*=1.-smoothstep(clip.w-e.y,clip.w+e.y,q.y);
  if(mt.x>0.){ vec2 g=q*size/max(mt.z,1.)+mt.w*vec2(3.7,9.1), j=vec2(0.); float am=2.; for(int i=0;i<4;i++){ j+=am*(vec2(vn(g),vn(g+41.7))-.5); g=g*2.3+11.3; am*=.52; } float k=texture(K,q+j*mt.y/size).a; c*=mt.x>1.?smoothstep(mt.x-1.5-max(fwidth(k),.02),mt.x-1.5+max(fwidth(k),.02),k):k; }
  c.rgb=mix(c.rgb,tint*c.a,tintA); o=c*op; }`;
const VQ = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }`;
const FBG = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform int kind; uniform vec3 c0,c1,c2,c3; uniform float t,ar,ang,amt,clr;
float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ if(clr>0.){ o=vec4(0.); return; } vec3 c=c0; vec2 q=(v-.5)*vec2(ar,1.);
 if(kind==1){ float d=dot(v-.5,vec2(cos(ang),sin(ang)))+.5; c=mix(c0,c1,smoothstep(0.,1.,d)); }
 if(kind==2){ c=mix(c1,c0,smoothstep(0.,amt,length(q))); }
 if(kind==3){ vec2 w=q*1.15+vec2(n(q*1.3+t*.11),n(q*1.3-t*.09+7.))*1.3; float a=n(w+t*.07),b=n(w*1.25-t*.06+3.),d=n(w*.8+9.+t*.05); c=mix(c0,c1,smoothstep(.28,.62,a)); c=mix(c,c2,smoothstep(.42,.7,b)); c=mix(c,c3,smoothstep(.5,.74,d)); }
 o=vec4(c+(h(gl_FragCoord.xy+t)-.5)/255.,1.); }`;
const FC = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec4 rect; uniform vec2 out_,foc; uniform float vz,op,rad,mk,mp,rot,zm,fish,split_,flash; uniform vec2 off,mc; uniform int mirror,ovl; uniform float mirN,mirA,useA;
uniform float exposure,contrast,pivot,sat,temp,tint,splitT,fade,mono,neg,infra,mapA; uniform vec3 lift,gam,gain,shadow,high,m0,m1,m2,m3,m4;
float sd(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
vec3 gmap(float l){ l=clamp(l,0.,1.)*4.; return l<1.?mix(m0,m1,l):l<2.?mix(m1,m2,l-1.):l<3.?mix(m2,m3,l-2.):mix(m3,m4,l-3.); }
vec3 grade(vec3 c){ if(infra>0.) c=mix(c,clamp(vec3(1.6*c.g-.6*c.b,c.r,.5*c.g+.5*c.b),0.,1.),infra); if(neg>0.) c=mix(c,1.-clamp(c,0.,1.),neg); c*=exp2(exposure); c*=vec3(1.+temp*.5,1.+tint*.3,1.-temp*.5); c=pow(max(c*gain+lift*(1.-c),0.),1./gam); c=(c-pivot)*contrast+pivot; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat*(1.-mono)); l=clamp(l,0.,1.); vec3 s=mix(shadow,high,smoothstep(.15,.85,l)); vec3 k=clamp(c,0.,1.); vec3 sl=mix(2.*k*s+k*k*(1.-2.*s),2.*k*(1.-s)+sqrt(k)*(2.*s-1.),step(.5,s)); c=mix(c,sl,splitT); if(mapA>0.) c=mix(c,gmap(dot(clamp(c,0.,1.),vec3(.2126,.7152,.0722))),mapA); return c*(1.-fade)+fade*.55; }
void main(){ vec2 q=(v-rect.xy)/rect.zw; vec2 px=(q-.5)*rect.zw*out_; float d=sd(px,rect.zw*out_*.5,rad); float al=1.-smoothstep(-.75,.75,d); if(rad<=0.){ vec2 lo=step(rect.xy,vec2(.0002)), hi=step(vec2(.9998),rect.xy+rect.zw), w=rect.zw*out_*.5, e=min(mix(px+w,vec2(9.),lo),mix(w-px,vec2(9.),hi)); al=1.-smoothstep(-.75,.75,-min(e.x,e.y)); } if(al<=0.) discard;
 float ar=rect.z/rect.w; vec2 cr=ar>1.?vec2(1.,1./ar):vec2(ar,1.); float A=out_.x/out_.y;
 vec2 u=(q-.5)*cr/vz; u-=off; u.x*=A; float cs=cos(rot),sn=sin(rot); u=mat2(cs,-sn,sn,cs)*u/zm;
 if(fish!=0.){ float r=length(u); u*=1.+fish*r*r; }
 if(mirror==1) u.x=mc.x+abs(u.x-mc.x); else if(mirror==2) u.x=mc.x-abs(u.x-mc.x); else if(mirror==3) u.y=mc.y-abs(u.y-mc.y); else if(mirror==4){ u=mc-abs(u-mc); } else if(mirror==5){ float r=length(u-mc),a=atan(u.y-mc.y,u.x-mc.x)+mirA; float s=6.28318/mirN; a=abs(mod(a,s)-s*.5); u=mc+r*vec2(cos(a),sin(a)); }
 u.x/=A; u+=.5+foc; vec2 b=u; if(mirror!=0||fish!=0.){ u=1.-abs(1.-mod(u,2.)); }
 vec3 c; vec2 sp=vec2(split_,0.); vec4 s0=texture(T,vec2(u.x,1.-u.y)); c=split_==0.?s0.rgb:vec3(texture(T,vec2(u.x+sp.x,1.-u.y)).r,s0.g,texture(T,vec2(u.x-sp.x,1.-u.y)).b);
 if(b.x<-.0005||b.x>1.0005||b.y<-.0005||b.y>1.0005){ if(mirror==0&&fish==0.) al=0.; }
 if(ovl==0){ c=grade(c); c=mix(c,vec3(1.),flash); }
 float m=1.; vec2 z=(v-.5)*vec2(A,1.);
 if(mk==1.) m=1.-smoothstep(mp-.002,mp+.002,v.x); if(mk==2.) m=1.-smoothstep(mp-.002,mp+.002,v.y);
 if(mk==3.) m=1.-smoothstep(mp*1.2-.002,mp*1.2+.002,length(z-mc)); if(mk==4.){ float i=floor(v.x*7.); float g=clamp(mp*1.9-i*.13,0.,1.); g=1.-pow(1.-g,3.); m=mod(i,2.)<1.?step(v.y,g):step(1.-v.y,g); }
 if(mk==5.) m=smoothstep(0.,.08,mp*1.08-fract(sin(dot(floor(v*vec2(A,1.)*18.),vec2(12.9,78.2)))*43758.5));
 if(useA>0.) al*=s0.a; al*=m*op; o=vec4(clamp(c,0.,1.)*al,ovl==1?s0.a*al:al); }`;
const FD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec2 dir; uniform float th; uniform int mode;
void main(){ vec2 u=vec2(v.x,1.-v.y); if(mode==0){ vec3 c=vec3(0.); for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) c+=texture(T,u+vec2(x,y)*dir).rgb; c/=9.; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(th,min(1.,th+.25),l),1.); }
 else { vec3 c=vec3(0.); float w=0.; for(int i=-8;i<=8;i++){ float g=exp(-float(i*i)/28.); c+=texture(T,u+dir*float(i)).rgb*g; w+=g; } o=vec4(c/w,1.); } }`;
const FF = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T,B; uniform vec2 px; uniform float grain,bloom,halation,vignette,ca,bars,seed,ar,one;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
void main(){ vec2 u=vec2(v.x,1.-v.y),d=u-.5; vec3 c; if(ca>0.){ vec2 k=d*dot(d,d)*ca*.006; c=vec3(texture(T,u+k).r,texture(T,u).g,texture(T,u-k).b);} else c=texture(T,u).rgb;
 if(bloom+halation>0.){ vec3 b=texture(B,u).rgb; c=1.-(1.-c)*(1.-clamp(b*bloom,0.,1.)); float l=max(b.r,max(b.g,b.b)); c+=vec3(1.,.28,.08)*l*halation*.35*(1.-c); }
 vec2 e=d*vec2(min(ar,1.6),1.); c*=1.-vignette*smoothstep(.28,.95,length(e)*1.15);
 float L=dot(c,vec3(.3,.6,.1)); vec2 g=floor(v/px/one); float n=h(g+seed*17.31)+h(g*1.7+seed*9.7+4.)-1.; c+=n*grain*(.35+1.3*(1.-abs(2.*L-1.)))*.9;
 if(bars>0.&&(v.y<bars||v.y>1.-bars)) c=vec3(0.); o=vec4(c+(h(v/px+seed)-.5)/255.,1.); }`;

// ---------- engine ----------
export class Stage {
  constructor(canvas, { width, height, subframes = 6 }) {
    this.cv = canvas; canvas.width = width; canvas.height = height; this.ow = width; this.oh = height; this.sub = subframes;
    const ar = width / height; this.W = ar >= 1 ? 1080 * ar : 1080; this.H = ar >= 1 ? 1080 : 1080 / ar;
    this.format = ar > 1.2 ? 'wide' : ar < .7 ? 'tall' : 'square'; this.px = height / this.H;
    // where text survives the interface of every feed (organic posts). y and w: centre and usable width for centred type
    this.VQ = VQ; this.pick = this.pick.bind(this); this.safe = this.format === 'tall' ? { l: 65, t: 230, r: 950, b: 1498, x: 0, y: -96, w: 820, h: 1268 } : { l: this.W * .05, t: this.H * .06, r: this.W * .95, b: this.H * .94, x: 0, y: 0, w: this.W * .84, h: this.H * .88 };
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    if (!gl) throw Error('WebGL2 is not available in this browser');
    this.f16 = !!gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear'); this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    this.maxT = Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE));
    this.P = { layer: this.prog(VS, FS), bg: this.prog(VQ, FBG), comp: this.prog(VQ, FC), down: this.prog(VQ, FD), fin: this.prog(VQ, FF) };
    this.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.shotF = this.fbo(width, height); this.frameF = this.fbo(width, height); this.acc = this.fbo(width, height, this.f16);
    const bw = Math.round(width / 6), bh = Math.round(height / 6); this.b1 = this.fbo(bw, bh); this.b2 = this.fbo(bw, bh);
    this.prev = null; this.blank = this.fbo(2, 2); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.disable(gl.DEPTH_TEST);
    this.mctx = new OffscreenCanvas(8, 8).getContext('2d');
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error('shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('link: ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u };
  }
  use(P, vals) {
    const gl = this.gl; gl.useProgram(P.p); for (const n in vals) { const x = P.u[n]; if (!x) continue; const v = vals[n], [l, t] = x;
      if (t === gl.FLOAT) gl.uniform1f(l, v); else if (t === gl.FLOAT_VEC2) gl.uniform2f(l, v[0], v[1]); else if (t === gl.FLOAT_VEC3) gl.uniform3f(l, v[0], v[1], v[2]); else if (t === gl.FLOAT_VEC4) gl.uniform4f(l, v[0], v[1], v[2], v[3]); else if (t === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else gl.uniform1i(l, v); }
  }
  fbo(w, h, half) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, half ? gl.RGBA16F : gl.RGBA8, w, h);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { f, t, w, h };
  }
  bind(F) { const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, F ? F.f : null); gl.viewport(0, 0, F ? F.w : this.ow, F ? F.h : this.oh); }
  tex(i, t) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }
  upload(src, old) {
    const gl = this.gl, w = src.displayWidth || src.videoWidth || src.width, h = src.displayHeight || src.videoHeight || src.height; let o = old && old.w === w && old.h === h ? old : null; if (old && !o) gl.deleteTexture(old.t);
    if (!o) { o = { t: gl.createTexture(), w, h }; this.tex(0, o.t); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
    this.tex(0, o.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); return o;
  }

  // ---- authoring API -------------------------------------------------
  /** pick(wide, tall, square): choose a value for the output format */
  pick(wide, tall, square) { return this.format === 'wide' ? wide : this.format === 'tall' ? tall ?? wide : square ?? tall ?? wide; }
  /** Text. Marks: *emphasis*, {name} inline element, \n line break. */
  text(str, o = {}) {
    const s = { font: 'Inter Tight', size: 100, weight: 600, style: 'normal', color: '#111', tracking: -.02, lead: 1.04, align: 'center', maxW: this.W * .84, split: 'word', enter: 'rise', at: 0, dur: .7, stagger: .05, ease: 'outExpo', from: 'start', balance: true, ...o };
    const em = { ...s, ...(o.em || {}) }, c = this.mctx, F = q => `${q.style} ${q.weight} ${q.size}px "${q.font}", sans-serif`;
    const set = q => { c.font = F(q); c.letterSpacing = q.tracking * q.size + 'px'; c.fontKerning = 'normal'; };
    const toks = []; str.split('\n').forEach((ln, li) => { if (li) toks.push({ br: 1 }); let e = false; ln.split(' ').filter(Boolean).forEach(w => {
      const runs = []; for (const part of w.split(/(\*|\{[\w-]+\})/)) { if (!part) continue; if (part === '*') { e = !e; continue; } if (part[0] === '{') runs.push({ inl: part.slice(1, -1) }); else runs.push({ s: part, q: e ? em : s, e }); }
      if (!runs.length) return; let W = 0; for (const r of runs) { if (r.inl) { r.o = (s.inline || {})[r.inl]; if (!r.o) throw Error(`text(): inline element {${r.inl}} is missing`); r.w = r.o.w; } else { set(r.q); r.w = c.measureText(r.s).width; } r.x = W; W += r.w; } toks.push({ runs, w: W }); }); });
    set(s); const sp = c.measureText(' ').width;
    const wrap = mw => { const L = [[]]; let x = 0; for (const t of toks) { if (t.br) { L.push([]); x = 0; continue; } if (x && x + t.w > mw) { L.push([]); x = 0; } L[L.length - 1].push(t); t.x = x; x += t.w + sp; } return L; };
    let L = wrap(s.maxW); if (s.balance && L.length > 1 && !str.includes('\n')) { let a = Math.max(...toks.map(t => t.w || 0)), b = s.maxW; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (wrap(m).length > L.length) a = m; else b = m; } L = wrap(b + .5); }
    const lh = s.size * s.lead, lw = L.map(l => l.length ? l[l.length - 1].x + l[l.length - 1].w : 0), W = Math.max(...lw), Hh = lh * L.length, units = [];
    L.forEach((l, i) => { const x0 = s.align === 'left' ? -W / 2 : s.align === 'right' ? W / 2 - lw[i] : -lw[i] / 2, y = -Hh / 2 + lh * (i + .5); const line = [];
      l.forEach((t, wi) => { for (const r of t.runs) { const base = { line: i, word: units.length, y, e: r.e };
        if (r.inl) line.push({ ...base, inl: r.o, x: x0 + t.x + r.x + r.w / 2, w: r.o.w, h: r.o.h, y: y + (r.o.dy || 0) });
        else if (s.split === 'char') { set(r.q); [...r.s].forEach((ch, j, a) => { const pre = c.measureText(a.slice(0, j).join('')).width, to = c.measureText(a.slice(0, j + 1).join('')).width; line.push({ ...base, s: ch, q: r.q, x: x0 + t.x + r.x + (pre + to) / 2, w: to - pre, h: lh }); }); }
        else line.push({ ...base, s: r.s, q: r.q, x: x0 + t.x + r.x + r.w / 2, w: r.w, h: lh }); } });
      units.push(...line); });
    if (s.split === 'none' || s.split === 'line') for (const u of units) u.grp = s.split === 'line' ? u.line : 0;
    const n = s.split === 'line' ? L.length : s.split === 'none' ? 1 : units.length, r = rng(o.seed || 7), rnd = [...Array(n)].map(() => r());
    const idx = [...Array(n).keys()].sort((a, b) => rnd[a] - rnd[b]);
    units.forEach((u, i) => { const g = u.grp ?? i; u.ord = s.from === 'center' ? Math.abs(g - (n - 1) / 2) : s.from === 'end' ? n - 1 - g : s.from === 'random' ? idx.indexOf(g) : g; });
    const total = s.dur + s.stagger * (n - 1);
    return { kind: 'text', str, st: s, units, w: W, h: Hh, n, inDur: total, ...pickProps(o), words: str.replace(/[*{}]/g, '').split(/\s+/).filter(Boolean).length, box: re => { const f = units.filter(u => re ? re.test(u.s || '') : u.e); if (!f.length) return null; const a = Math.min(...f.map(u => u.x - u.w / 2)), b = Math.max(...f.map(u => u.x + u.w / 2)), y0 = Math.min(...f.map(u => u.y)), y1 = Math.max(...f.map(u => u.y)); return { x: (a + b) / 2, y: (y0 + y1) / 2, w: b - a, h: y1 - y0 + s.size }; } };
  }
  /** Solid shape. radius: number | 'round'; stroke draws only an outline */
  rect(o) { return { kind: 'rect', w: 100, h: 100, color: '#111', radius: 0, ...o }; }
  /** Canvas-drawn layer. fn(ctx, {t,u,w,h}) in world units. static:true draws once. */
  draw(w, h, fn, o = {}) { return { kind: 'draw', w, h, fn, ...o }; }
  /** A line that draws itself. d = SVG path data from the top left of a w x h layer. head = radius of the dot that leads, undo = second at which it is wiped from its start */
  path(d, { w, h, at = 0, dur = .8, ease: e = 'glide', width = 6, color = '#111', cap = 'round', head = 0, undo, undoDur = .4, ...o } = {}) { const n = document.createElementNS('http://www.w3.org/2000/svg', 'path'); n.setAttribute('d', d); const L = n.getTotalLength(), P = new Path2D(d); return this.draw(w || this.W, h || this.H, (c, { t }) => { const p = E(e)(clamp((t - at) / dur)), q = undo == null ? 0 : E('in')(clamp((t - undo) / undoDur)); if (p <= 0 || q >= 1) return; c.strokeStyle = c.fillStyle = color; c.lineWidth = width; c.lineCap = cap; c.lineJoin = 'round'; c.setLineDash([L * Math.max(0, p - q), L * 2]); c.lineDashOffset = -L * q; c.stroke(P); if (head && p < 1) { const k = n.getPointAtLength(L * p); c.setLineDash([]); c.beginPath(); c.arc(k.x, k.y, head, 0, 7); c.fill(); } }, o); }
  /** Photo/screenshot already loaded with S.load(). look: 'mono' | 'duo:#dark,#light' | 'halftone:#dark,#light' | 'print' */
  image(img, o = {}) { if (!img || !img.width) throw Error('image(): pass the result of await S.load(url)'); const w = o.w || 800, h = o.h || w * img.height / img.width; return { kind: 'image', img, w, h, radius: 0, focus: [.5, .5], ...o }; }
  /** Real footage: const c = await S.footage('assets/x.mp4'); S.clip(c, {from, speed | time:[[t,sourceSecond],..], w, h, focus:[x,y], pan:[[t,[x,y,zoom]],..], radius, loop}). Fills the frame unless w and h are given */
  async footage(url) { this.clips = this.clips || {}; if (this.clips[url]) return this.clips[url]; const r = await fetch(/^(https?:|data:|blob:)/.test(url) ? url : this.root + url); if (!r.ok) throw Error(`Footage not found (${r.status}): ${url}`); return this.clips[url] = await openClip(await r.blob(), url); }
  /** Slow motion: a camera gives 25 pictures a second, at half speed the same one would stand for two or three frames and the gesture goes in steps. Here each picture melts into the next */
  async between(L, q, fps, end) {
    const x = q * fps, i = Math.floor(x + 1e-4), k = Math.max(0, x - i), keep = L._two || (L._two = new Map()), get = async n => { if (keep.has(n)) return keep.get(n); const v = await L._r.at(Math.min(n / fps + .001, end)), w = v.displayWidth || v.videoWidth, h = v.displayHeight || v.videoHeight, cv = keep.spare || new OffscreenCanvas(w, h); keep.spare = null; cv.getContext('2d', { alpha: false }).drawImage(v, 0, 0, w, h); keep.set(n, cv); return cv; };
    for (const n of [...keep.keys()]) if (n !== i && n !== i + 1) { keep.spare = keep.get(n); keep.delete(n); } const A = await get(i), B = await get(i + 1); L._mix = L._mix || new OffscreenCanvas(A.width, A.height); const c = L._mix.getContext('2d', { alpha: false }); c.globalAlpha = 1; c.drawImage(A, 0, 0); c.globalAlpha = k; c.drawImage(B, 0, 0); return L._mix;
  }
  clip(c, o = {}) { if (!c || !c.reader) throw Error('clip(): pass the result of await S.footage(url)'); return { kind: 'clip', clip: c, w: this.W, h: this.H, radius: 0, focus: [.5, .5], from: 0, speed: 1, ...o }; }
  /** The same shape in the same place, shot after shot: at = centre of the shape in the source (0..1), size = its height as a share of the source height, to = the height it takes on our frame, where = its place on our frame */
  match(c, { at = [.5, .5], size = .3, to = .42, where = [.5, .5], ...o } = {}) { const cover = Math.max(this.W / c.width, this.H / c.height), want = this.H * to / (c.height * size), a = Math.max(cover, want), su = this.W / (c.width * a), sv = this.H / (c.height * a), f = (p, w, z) => z > .999 ? .5 : clamp((p - w * z) / (1 - z)); if (want < cover * .97 && this.log) this.log(`match: the shape in ${c.name || 'the clip'} is already larger than asked (${(size * cover * c.height / this.H).toFixed(2)} of the frame): use to: ${(size * cover * c.height / this.H).toFixed(2)} on all of them`); return this.clip(c, { ...o, focus: [f(at[0], where[0], su), f(at[1], where[1], sv)], pan: [[0, [0, 0, a / cover]]] }); }
  /** A transcript as [{w,s,e}]: SRT, VTT, speech-to-text JSON or voice.json */
  async words(url) { const r = await fetch(this.root + url); if (!r.ok) throw Error(`Transcript not found (${r.status}): ${url}`); return toWords(await r.text()); }
  /** Cuts a recording by its words. Returns { layers, voice, words, dur, end, seg }: put layers in one shot that starts at `at`, voice in film.audio.voice, words in kit.captions */
  talk(clip, { words = [], cuts, at = 0, src, punch = 1.07, focus = [.5, .5], gain, ...o } = {}) { const T = timeline(cuts || cutList(words, o), words, at), { gap, pad, drop, remove, keep, min, ...L } = o; const pan = punch > 1 ? T.seg.map((s, i) => [s.at - at, [0, 0, i % 2 ? punch : 1], 'hold']) : undefined; return { ...T, layers: [this.clip(clip, { ...L, focus, pan: L.pan || pan, time: t => T.source(t + at) })], voice: T.seg.map(s => ({ src: src || clip.name, at: s.at, from: s.from, to: s.to, gain, cut: true })) }; }
  /** The camera of a reference video, read by `studio camera`, stretched to a shot of `dur` seconds */
  /** voice/score.json on the film clock: { voice, words, line, sfx, beds, music, end, todo }. Lines without a recording are timed by estimate */
  async score(json) { const j = json || await this.json('voice/score.json'), files = [...(j.sfx || []).map(x => x.id), (j.music || {}).id || 'music'].map(n => `assets/sound/${n}.mp3`), ok = new Set(); await Promise.all(files.map(async f => { try { const r = await fetch(this.root + f, { cache: 'no-store' }); if (r.ok) ok.add(f); } catch { } })); const p = placeScore(j, this.vo || {}, f => ok.has(f)); const say = this.log || console.warn; if (p.todo.length) await say(`score: not generated yet, timed by estimate or left silent: ${p.todo.join(', ')}`); if (p.late.length) await say(`score: these lines start before the previous one has finished: ${p.late.join(', ')}`); return p; }
  borrow(json, i, dur, o) { const s = json.shots[i]; if (!s) throw Error(`borrow(): the reference has ${json.shots.length} shots`); return borrowCamera(s, dur, { W: this.W, ...o }); }
  follow(subject, o) { return followFocus(subject, o); }
  /** Fetches the source frames a film frame needs. Call before render(T) */
  async ready(T) {
    if (!this.clips) return; const go = async (Ls, s, t, d) => { for (const L of Ls || []) { if (!L) continue; const lt = t - (L.at || 0); if (lt < 0 || (L.until != null && t > L.until)) continue; if (L.kind === 'group') { await go(L.layers, s, lt, d - (L.at || 0)); continue; } if (L.kind !== 'clip') continue; if (L.twin) { L._t = L.twin._t; continue; }
      const c = L.clip, end = c.duration - .5 / (c.fps || 25); let q = L.time ? val(L.time, lt, lt / d) : L.from + lt * L.speed; q = L.loop ? ((q % end) + end) % end : clamp(q, 0, Math.max(0, end)); L._r = L._r || c.reader(); if (c.exact && c.fps && !L.loop && !L.time && L.speed > 0 && L.speed < .75 && L.smooth !== false) { L._t = this.upload(await this.between(L, q, c.fps, end), L._t); L._id = null; this.live.add(L); continue; } const f = await L._r.at(q); const id = f.timestamp ?? q; if (L._t && L._id === id) continue; L._t = this.upload(f, L._t); L._id = id; this.live.add(L); } };
    this.live = this.live || new Set(); for (const s of this.active(T)) await go(s.layers, s, clock(s, Math.max(0, T - s.start)), s.dur);
  }
  async frame(T, fps, sub) { await this.ready(T); this.render(T, fps, sub); }
  /** The previous finished frame as a texture: infinite mirrors, screens inside screens */
  feedback(o) { this.wantsPrev = true; return { kind: 'feedback', w: this.W, h: this.H, radius: 0, ...o }; }
  /** A place made in code (engine/world.js): S.world({build:['palace'], material, accent, sky, ground, move, sign}). Second argument: normal layer options */
  world(o, l = {}) { return { kind: 'world', w: this.W, h: this.H, world: { ...o, build: [].concat(o.build || 'monolith') }, z: 0, ...l }; }
  /** The part of a world nearer than `near` metres, drawn again on top: type can stand behind a column */
  front(worldLayer, near, l = {}) { return { ...worldLayer, kind: 'world', of: worldLayer, near, order: 500, ...l }; }
  /** Group: children share a transform (x,y,s,rz,o) and time offset (at) */
  group(layers, o = {}) { return { kind: 'group', layers, ...o }; }
  async load(url) {
    if (!this.root) throw Error('Stage has no project root'); const src = /^(https?:|data:|blob:)/.test(url) ? url : this.root + url;
    const r = await fetch(src); if (!r.ok) throw Error(`Asset not found (${r.status}): ${url}`); const b = await r.blob();
    if (b.type.includes('svg') || /\.svg($|\?)/.test(url)) { const i = new Image(); i.src = URL.createObjectURL(new Blob([await b.text()], { type: 'image/svg+xml' })); await i.decode(); const kx = Math.max(1, 2000 / Math.max(i.naturalWidth || 300, i.naturalHeight || 150)), c = new OffscreenCanvas(Math.round((i.naturalWidth || 300) * kx), Math.round((i.naturalHeight || 150) * kx)); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.file = url; return c; }
    const i = await createImageBitmap(b); i.file = url; return i;
  }

  // ---- film ----------------------------------------------------------
  setFilm(film) {
    this.film = film; const S = film.shots; if (!S || !S.length) throw Error('film.shots is empty');
    if (S.some(s => (s.fx || []).some(f => f && (f.type === 'echo' || f.type === 'ghost')))) this.wantsPrev = true; S.forEach((s, i) => { if (!(s.end > s.start)) throw Error(`Shot "${s.id || i}" needs start < end`); s.dur = s.end - s.start; s.i = i; s.id = s.id || 'shot' + i; s.tail = s.end; s.g = gradeOf(s.grade || film.grade || 'none'); });
    S.forEach(s => { if (s.in && s.in.type !== 'cut') { s.in.dur = s.in.dur || .4; const p = S.filter(q => q !== s && Math.abs(q.end - s.start) < .02 && !q.view && !q.overlay); for (const q of p) { q.tail = Math.max(q.tail, s.start + s.in.dur); q.out = s.in; } } });
    const l = film.lens || (gradeOf(film.grade || 'none').lens) || {}; this.lens = { ...L0, ...l };
    this.own(); this.duration = film.duration || Math.max(...S.map(s => s.end));
  }
  cam(s, t) {
    const u = clamp(t / s.dur, 0, 1.2), c = typeof s.camera === 'function' ? s.camera(t, u) : s.camera || {}, o = {}; const D = { x: 0, y: 0, z: 0, zoom: 1, lens: 50, yaw: 0, pitch: 0, roll: 0, focus: 0, blur: 0, shake: 0 };
    for (const q in D) o[q] = val(c[q], t, u, D[q]); if (o.shake) { const f = 1.7; o.x += noise(t * f, 1) * 14 * o.shake; o.y += noise(t * f, 2) * 11 * o.shake; o.roll += noise(t * f * .7, 3) * .5 * o.shake; } return o;
  }
  view(c) { // returns world -> clip matrix builder
    const D0 = Math.max(this.W, this.H) * c.lens / 36, D = D0 / c.zoom, [sy, cy, sp, cp, sr, cr] = [Math.sin(c.yaw * R), Math.cos(c.yaw * R), Math.sin(c.pitch * R), Math.cos(c.pitch * R), Math.sin(c.roll * R), Math.cos(c.roll * R)];
    // rows of rotation Rz*Rx*Ry
    const r1 = [cy, 0, sy], r2 = [sp * sy, cp, -sp * cy], r3 = [-cp * sy, sp, cp * cy], a = r1.map((x, i) => cr * x - sr * r2[i]), b = r1.map((x, i) => sr * x + cr * r2[i]);
    return { D0, D, rows: [a, b, r3], c, kx: D0 * 2 / this.W, ky: D0 * 2 / this.H };
  }
  matrix(V, m) { // m: {p:[x,y,z], ax:[..], ay:[..]} layer axes in world
    const { rows, D, kx, ky, c } = V, q = [m.p[0] - c.x, m.p[1] - c.y, m.p[2] - c.z], dot = (r, v) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2], near = 20;
    const X = [dot(rows[0], m.ax), dot(rows[0], m.ay), dot(rows[0], q)], Y = [dot(rows[1], m.ax), dot(rows[1], m.ay), dot(rows[1], q)], Z = [dot(rows[2], m.ax), dot(rows[2], m.ay), dot(rows[2], q)]; const d = D - Z[2];
    return { d, sc: V.D0 / d, m: [X[0] * kx, -Y[0] * ky, -Z[0], -Z[0], X[1] * kx, -Y[1] * ky, -Z[1], -Z[1], 0, 0, 1, 0, X[2] * kx, -Y[2] * ky, d - 2 * near, d], sx: X[2] * V.D0 / d, sy: Y[2] * V.D0 / d };
  }
  static axes(rx, ry, rz, s) { const [a, b, c] = [rx * R, ry * R, rz * R], [sx, cx, sy, cy, sz, cz] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)]; return { ax: [cy * cz * s, (sx * sy * cz + cx * sz) * s, (-cx * sy * cz + sx * sz) * s], ay: [-cy * sz * s, (-sx * sy * sz + cx * cz) * s, (cx * sy * sz + sx * cz) * s] }; }

  dens(L, s) { // texture density: output px per unit times the closest the camera gets
    if (L._d) return L._d; let m = 1; const S = L._shot || s, V = [...Array(9)].map((_, i) => S.dur * i / 8), base = L._gs || 1;
    for (const t of V) { const c = this.cam(S, t), tt = t - (L._at || 0), z = val(L.z, tt, t / S.dur, 0) - c.z; const d0 = Math.max(this.W, this.H) * c.lens / 36; m = Math.max(m, d0 / Math.max(80, d0 / c.zoom - z) * val(L.s, tt, t / S.dur, 1) * base); }
    return L._d = this.px * Math.min(m, 5) * (L.density || 1);
  }
  raster(w, h, d, fn, pad = 0) { const W = w + pad * 2, H = h + pad * 2, k = Math.min(d, this.maxT / W, this.maxT / H), c = new OffscreenCanvas(Math.max(2, Math.ceil(W * k)), Math.max(2, Math.ceil(H * k))), x = c.getContext('2d'); x.scale(c.width / W, c.height / H); x.translate(pad, pad); fn(x); return c; }
  imageTex(L, d) {
    const { img, w, h, focus, look, fit } = L; const c = this.raster(w, h, Math.min(d, Math.max(img.width / w, img.height / h) * 1.5), x => {
      const k = fit === 'contain' ? Math.min(w / img.width, h / img.height) : Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k; x.imageSmoothingQuality = 'high'; if (L.bg) { x.fillStyle = L.bg; x.fillRect(0, 0, w, h); }
      x.drawImage(img, fit === 'contain' ? (w - iw) / 2 : (w - iw) * focus[0], fit === 'contain' ? (h - ih) / 2 : (h - ih) * focus[1], iw, ih); });
    if (look) { const x = c.getContext('2d'), I = x.getImageData(0, 0, c.width, c.height), p = I.data, [mode, args] = look.split(':'), [a, b] = (args || '#0b0b0c,#f4f1ea').split(',').map(hex), cell = Math.max(3, Math.round(c.width / w * (L.dot || 5)));
      if (mode !== 'halftone') for (let i = 0; i < p.length; i += 4) { let l = (.2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2]) / 255; l = clamp((l - .5) * 1.18 + .5); if (mode === 'mono') p[i] = p[i + 1] = p[i + 2] = l * 255; else if (mode === 'duo') for (let j = 0; j < 3; j++) p[i + j] = lerp(a[j], b[j], l) * 255; else if (mode === 'print') { p[i] = lerp(p[i], 255 * l, .35) * .94 + 14; p[i + 1] = lerp(p[i + 1], 255 * l, .35) * .92 + 13; p[i + 2] = lerp(p[i + 2], 255 * l, .35) * .84 + 12; } else throw Error('Unknown image look: ' + mode); }
      else { const W = c.width, H = c.height, src = new Uint8ClampedArray(p); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const cx = Math.min(W - 1, (Math.floor(X / cell) + .5) * cell | 0), cy = Math.min(H - 1, (Math.floor(y / cell) + .5) * cell | 0), q = (cy * W + cx) * 4, l = (.2126 * src[q] + .7152 * src[q + 1] + .0722 * src[q + 2]) / 255, r = Math.hypot(X - cx, y - cy) / cell, on = clamp((Math.sqrt(clamp(1.12 - l)) * .72 - r) * cell + .5), i = (y * W + X) * 4; for (let j = 0; j < 3; j++) p[i + j] = lerp(b[j], a[j], on) * 255; } }
      x.putImageData(I, 0, 0); }
    return c;
  }
  quad(V, L, w, h, m, o) {
    const gl = this.gl, blur = o.blur || 0, pad = (o.rad >= 0 ? blur + (o.soft || 0) : 0) + 1;
    this.use(this.P.layer, { M: new Float32Array(m.m), size: [w, h], pad, T: 0, zc: o.zc || 0, kind: o.kind ?? (o.tex ? 1 : 0), col: o.col || [0, 0, 0, 1], uv: o.uv || [0, 0, 1, 1], clip: o.clip || [0, 0, 1, 1], texPx: o.tex ? [o.tex.w, o.tex.h] : [1, 1], op: o.op, blur, rad: o.rad ?? -1, tint: o.tint || [0, 0, 0], tintA: o.tintA || 0, soft: o.soft || 0, stroke: o.stroke || 0, K: 3, mt: o.matte ? o.matte.mt : [0, 0, 0, 0] }); if (o.matte) this.tex(3, o.matte.t.t);
    if (o.tex) this.tex(0, o.tex.t); const b = o.blend; if (b === 'add') gl.blendFunc(gl.ONE, gl.ONE); else if (b === 'screen') gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); else if (b === 'multiply') gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  layer(V, s, L, t, first, G) {
    const at = L.kind === 'text' ? 0 : L.at || 0, u = clamp((t) / s.dur), lt = t - at; if (L.kind === 'group') {
      if (lt < 0 || (L.until != null && t > L.until)) return; const gs = val(L.s, lt, u, 1), rz = val(L.rz, lt, u) * R, g = { x: val(L.x, lt, u), y: val(L.y, lt, u), z: val(L.z, lt, u), s: gs, c: Math.cos(rz), n: Math.sin(rz), rz: rz / R, o: val(L.o, lt, u, 1), up: G };
      for (const c of L.layers) { if (!c) continue; c._shot = s; c._at = (L._at || 0) + at; c._gs = (L._gs || 1) * (typeof L.s === 'number' ? L.s : 1.5); this.layer(V, { ...s, dur: s.dur - at }, c, lt, first, g); } return; }
    if (lt < 0 || (L.until != null && t > L.until)) return; let o = val(L.o, lt, u, 1); let x = val(L.x, lt, u), y = val(L.y, lt, u), z = val(L.z, lt, u), sc = val(L.s, lt, u, 1), rz = val(L.rz, lt, u); const rx = val(L.rx, lt, u), ry = val(L.ry, lt, u);
    let g = G; while (g) { const X = x * g.s, Y = y * g.s; x = g.x + X * g.c - Y * g.n; y = g.y + X * g.n + Y * g.c; z = g.z + z * g.s; sc *= g.s; rz += g.rz; o *= g.o; g = g.up; }
    if (o <= .002 || sc <= .0005) return; const blurOf = d => { const c = V.c; return val(L.blur, lt, u) + (c.blur ? c.blur * 60 * Math.abs(d - (V.D - (c.focus - c.z))) / V.D0 : 0); };
    if (L.pop) { const p = clamp(lt / (L.pop.dur || .45)); const e = E(L.pop.ease || 'back')(p); sc *= lerp(L.pop.from ?? .6, 1, e); o *= clamp(p * 4); }
    if (L.kind === 'text') return this.textLayer(V, s, L, t, { x, y, z, sc, rx, ry, rz, o, u }, blurOf);
    const M = this.matrix(V, { p: [x, y, z], ...Stage.axes(rx, ry, rz, sc) }); if (M.d < 25) return; const w = L.w, h = L.h, blur = blurOf(M.d) / sc, rad = L.radius === 'round' ? Math.min(w, h) / 2 : L.radius || 0;
    const wipe = L.wipe ? val(L.wipe, lt, u, 1) : 1, clip = wipe < 1 ? L.wipeDir === 'up' ? [0, 1 - wipe, 1, 1] : L.wipeDir === 'down' ? [0, 0, 1, wipe] : L.wipeDir === 'left' ? [1 - wipe, 0, 1, 1] : [0, 0, wipe, 1] : null;
    if (L.shadow) { const sh = L.shadow === true ? {} : L.shadow, f = sh.size || Math.min(w, h) * .12, m2 = this.matrix(V, { p: [x, y + (sh.y ?? f * .55) * sc, z - .1], ...Stage.axes(rx, ry, rz, sc) }); this.quad(V, L, w, h, m2, { col: [...hex(sh.color || '#000'), 1], op: o * (sh.o ?? .28) * (clip ? wipe : 1), rad: rad + f * .4, soft: f }); }
    const q = { op: o, blur, rad, clip, blend: L.blend, tint: L.tint && hex(L.tint), tintA: val(L.tintA, lt, u, L.tint ? 1 : 0) };
    if (L.matte && (L.kind === 'image' || L.kind === 'clip')) q.matte = this.matteOf(L, lt, u, first, s);
    if (L.kind === 'rect') { const c = L.colorFn ? L.colorFn(lt, u) : L.color; return this.quad(V, L, w * val(L.sx, lt, u, 1), h * val(L.sy, lt, u, 1), M, { ...q, col: [...hex(c), 1], stroke: L.stroke || 0, soft: L.soft || 0 }); }
    if (L.kind === 'feedback') { if (!this.prev) return; const zz = val(L.zoom, lt, u, 1); return this.quad(V, L, w, h, M, { ...q, tex: this.prev, uv: [.5 - .5 / zz, .5 + .5 / zz, 1 / zz, -1 / zz] }); }
    const d = this.dens(L, L._shot || s);
    if (L.kind === 'world') { const src = L.of || L; if (!L.of && (!L._w || (!L.static && first))) { renderWorld(this, L, lt, u, val, L.dur || s.dur); this.live.add(L); } if (!src._w) return; const zz = val(L.zoom, lt, u, 1); return this.quad(V, L, w, h, M, { ...q, rad: L.radius ? rad : -1, kind: 2, zc: val(L.near, lt, u, 0), tex: src._w, uv: [.5 - .5 / zz, .5 + .5 / zz, 1 / zz, -1 / zz] }); }
    if (L.kind === 'image') { if (!L._t) { L._t = this.upload(this.imageTex(L, d)); this.live.add(L); } const kb = L.pan ? k(L.pan, lt) : null, zz = kb ? kb[2] : 1, room = 1 - 1 / zz; if (!L.radius) q.rad = 0; return this.quad(V, L, w, h, M, { ...q, tex: L._t, uv: kb ? [room * (.5 + kb[0]), room * (.5 + kb[1]), 1 / zz, 1 / zz] : [0, 0, 1, 1] }); }
    if (L.kind === 'clip') { if (!L._t) return; const c = L.clip, kb = L.pan ? k(L.pan, lt) : [0, 0, 1], bx = (L.crop && c.box) || [0, 0, 1, 1], Bw = bx[2] - bx[0], Bh = bx[3] - bx[1], a = Math.max(w / (c.width * Bw), h / (c.height * Bh)) * kb[2], su = w / (c.width * a), sv = h / (c.height * a); if (!L.radius) q.rad = 0; const fo = typeof L.focus === 'function' ? L.focus(lt, u) : Array.isArray(L.focus[0]) ? k(L.focus, lt) : L.focus, put = (f, z, i) => clamp(f - z / 2, bx[i], bx[i + 2] - z); return this.quad(V, L, w, h, M, { ...q, tex: L._t, uv: [L.aim ? put(fo[0], su, 0) : bx[0] + (Bw - su) * clamp(fo[0] + kb[0]), L.aim ? put(fo[1], sv, 1) : bx[1] + (Bh - sv) * clamp(fo[1] + kb[1]), su, sv] }); }
    if (L.kind === 'draw' && L.gpu) { if (!L._w || first || (L.busy && L.busy(lt))) L.gpu(this, L, { t: lt, u, d }); return L._w && this.quad(V, L, w * val(L.sx, lt, u, 1), h * val(L.sy, lt, u, 1), M, { ...q, rad: L.radius ? rad : -1, tex: L._w }); }
    if (L.kind === 'draw') { if (!L._t || (!L.static && first)) { const pad = L.pad || 0; const c = this.raster(w, h, Math.min(d, L.static ? 99 : this.px * 1.5), X => L.fn(X, { t: lt, u, w, h, dur: s.dur }), pad); L._t = this.upload(c, L._t); this.live.add(L); } return this.quad(V, L, (w + (L.pad || 0) * 2) * val(L.sx, lt, u, 1), (h + (L.pad || 0) * 2) * val(L.sy, lt, u, 1), M, { ...q, rad: L.radius ? rad : -1, tex: L._t }); }
    throw Error('Unknown layer kind ' + L.kind);
  }
  /** A drawn shape as a mask on a picture: matte: (ctx, {t,w,h}) => {}. edge: { rough, size, boil, cut } makes its border alive */
  matteOf(L, lt, u, first, s) { if (!L._m || (!L.matteStill && first)) { const c = this.raster(L.w, L.h, this.px * (L.matteRes || .6), x => { x.fillStyle = x.strokeStyle = '#fff'; L.matte(x, { t: lt, u, w: L.w, h: L.h, dur: s.dur }); }); L._m = this.upload(c, L._m); this.live.add(L); } const e = L.edge; return { t: L._m, mt: e ? [1.5 + (e.cut ?? .5), e.rough ?? 6, e.size ?? 60, Math.floor(lt * (e.boil ?? 8)) * 1.7] : [1, 0, 1, 0] }; }
  textLayer(V, s, L, t, T, blurOf) {
    const st = L.st, sz = st.size, ex = st.exit, d = this.dens(L, L._shot || s), sc = T.sc;
    const A = Stage.axes(T.rx, T.ry, T.rz, sc);
    for (const u of L.units) {
      const t0 = st.at + u.ord * st.stagger, p0 = clamp((t - t0) / st.dur); if (t < t0 && st.enter !== 'none') continue; const p = E(st.ease)(p0); let dx = 0, dy = 0, dz = 0, us = 1, op = 1, bl = 0, rx = 0, clip = null, alt = -1, en = st.enter;
      let ry = 0, rz = 0; const pose = (m, i) => { dx += (m.x || 0) * sz * i; dy += (m.y || 0) * sz * i; dz += (m.z || 0) * i; rx += (m.rx || 0) * i; ry += (m.ry || 0) * i; rz += (m.rz || 0) * i; us *= Math.max(.001, lerp(1, m.s ?? 1, i)); bl += Math.max(0, (m.blur || 0) * sz * i); }; const fx = (n, q, dir) => { const i = 1 - q; if (typeof n === 'function') n = n(u.ord, L.n, u.s); if (n && typeof n === 'object') { pose(n, i); op *= n.o == null ? clamp(q * 2.5) : clamp(lerp(n.o, 1, clamp(q * 1.6))); } else if (n === 'rise') { dy += i * sz * .55 * dir; op *= clamp(q * 1.8); } else if (n === 'mask') { dy += i * sz * 1.05 * dir; clip = [0, 0, 1, 1]; clip.cut = dir > 0 ? 1 : -1; clip.k = i; } else if (n === 'blur') { bl += i * sz * .16; op *= q; us *= lerp(1.06, 1, q); } else if (n === 'fade') op *= q; else if (n === 'scale') { us *= lerp(.4, 1, q); op *= clamp(q * 2.5); } else if (n === 'slam') { us *= lerp(2.6, 1, q); op *= clamp(q * 3); bl += i * sz * .05; } else if (n === 'flip') { rx += i * -92; op *= clamp(q * 3); } else if (n === 'depth') { dz += i * -900; op *= q; } else if (n === 'type') op *= q > 0 ? 1 : 0; else if (n === 'decode') { if (q < 1) alt = Math.floor(t * 18 + u.x) & 3; op *= clamp(q * 6); } else if (n === 'left') { dx += -i * sz * 1.4 * dir; op *= clamp(q * 2); } else if (n !== 'none') throw Error('Unknown text animation: ' + n); };
      fx(en, en === 'decode' || en === 'type' ? p0 : p, 1);
      if (ex) { const e0 = (ex.at ?? s.dur - (ex.dur || .35)) + u.ord * (ex.stagger ?? .015), q = clamp((t - e0) / (ex.dur || .35)); if (q > 0) fx(ex.type || 'rise', 1 - E(ex.ease || 'in')(q), -1); }
      if (st.live) { const m = st.live(u.ord, t - st.at, L.n, u.s) || {}; pose({ ...m, s: 1 }, 1); if (m.s != null) us *= m.s; if (m.o != null) op *= m.o; } if (op <= .003) continue; const X = (u.x + dx), Y = (u.y + dy), P = [T.x + A.ax[0] * X + A.ay[0] * Y, T.y + A.ax[1] * X + A.ay[1] * Y, T.z + A.ax[2] * X + A.ay[2] * Y + dz], ax = rx || ry || rz ? Stage.axes(T.rx + rx, T.ry + ry, T.rz + rz, sc * us) : { ax: A.ax.map(v => v * us), ay: A.ay.map(v => v * us) };
      const M = this.matrix(V, { p: P, ...ax }); if (M.d < 25) continue; const pad = u.inl ? 0 : sz * .34, w = u.w + pad * 2, h = u.h + pad * 2;
      const heavy = st.grow && !u.inl ? Math.round(clamp(val(st.grow, t - t0, p0), 100, 900) / 25) * 25 : 0, key = u.inl ? 'i' : 'a' + alt + (heavy ? 'w' + heavy : ''); u.tx = u.tx || {}; if (!u.tx[key]) {
        const G = 'ABCDEFGHKLMNPRSTUVXYZabcdefhkmnorstuvxz0123456789#%&/+=<>', q = u.q, str = u.inl ? '' : alt < 0 ? u.s : [...u.s].map((_, i) => G[(u.s.charCodeAt(i) * 7 + i * 13 + alt * 29) % G.length]).join('');
        u.tx[key] = this.upload(this.raster(u.w, u.h, d, c => { if (u.inl) return u.inl.draw(c, u.w, u.h); c.font = `${q.style} ${heavy || q.weight} ${q.size}px "${q.font}", sans-serif`; c.letterSpacing = q.tracking * q.size + 'px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; if (heavy) c.translate((u.w - c.measureText(str).width) / 2, 0); const m = c.measureText('x'); const by = u.h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; if (q.gradient) { const g = c.createLinearGradient(0, 0, q.gradient.v ? 0 : u.w, q.gradient.v ? u.h : 0); (q.gradient.stops || q.gradient).forEach((cc, i, a) => g.addColorStop(i / (a.length - 1), cc)); c.fillStyle = g; } else c.fillStyle = q.color; if (q.outline) { c.strokeStyle = q.color; c.lineWidth = q.outline; c.strokeText(str, 0, by); } else if (alt >= 0) { c.textAlign = 'center'; c.letterSpacing = '0px'; const mw = c.measureText(str).width; const f = Math.min(1, u.w / mw); c.translate(u.w / 2, by); c.scale(f, 1); c.fillText(str, 0, 0); } else c.fillText(str, 0, by); }, pad)); this.live.add(L); }
      if (clip) { const e = u.h * .5 + sz * .12; if (clip.cut > 0) { const c = (h / 2 + e - dy) / h; clip = [0, 0, 1, clamp(c, 0, 1)]; } else { const c = (h / 2 - e - dy) / h; clip = [0, clamp(c, 0, 1), 1, 1]; } }
      this.quad(V, L, w, h, M, { tex: u.tx[key], op: op * T.o, blur: bl + blurOf(M.d) / sc, clip, blend: L.blend });
    }
  }
  bgOf(s, t) { const b = val(typeof s.bg === 'function' ? s.bg : null, t, t / s.dur, null) || (typeof s.bg === 'function' ? '#000' : s.bg) || this.film.bg || '#fff'; if (typeof b === 'string' || (Array.isArray(b) && typeof b[0] === 'number')) return { kind: 0, c0: hex(b), c1: hex(b), c2: hex(b), c3: hex(b) }; const c = b.colors.map(hex); return { kind: { linear: 1, radial: 2, mesh: 3 }[b.type] || 0, c0: c[0], c1: c[1] || c[0], c2: c[2] || c[0], c3: c[3] || c[1] || c[0], ang: (b.angle ?? 90) * R, amt: b.size || .75, sp: b.speed ?? 1 }; }
  /** The effect a transition puts on this shot now: { type:'melt', fx } on both sides of the cut, { type:'reveal', fx } on the new shot only */
  turn(s, T) { const t = T - s.start, I = s.in, O = s.out, live = (I, a, t0 = 0) => ({ ...I.fx, _live: Math.max(.0006, a), _t0: t0 }); if (O && O.fx && O.type === 'keep' && T >= s.end) return live(O, clamp((T - s.end) / O.dur), s.dur); if (I && I.fx && I.type !== 'keep' && t < I.dur) { const p = clamp(t / I.dur); return I.type === 'reveal' ? live(I, 1 - E(I.ease || 'sine')(p)) : live(I, 1 - E('sine')(clamp((p - .5) * 2))); } if (O && O.fx && O.type === 'melt' && T >= s.end) return live(O, E('sine')(clamp((T - s.end) / O.dur * 2)), s.dur); return null; }
  renderShot(s, t, first, T) {
    const gl = this.gl; this.bind(this.shotF); this.tex(0, this.blank.t); gl.disable(gl.BLEND); const b = this.bgOf(s, t); this.use(this.P.bg, { ...b, t: t * (b.sp || 1) * 2 + s.i * 7, ar: this.W / this.H, clr: s.overlay ? 1 : 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const V = this.view(this.cam(s, t)); const Ls = s.layers || []; const zof = L => val(L.z, t - (L.at || 0), t / s.dur, 0); const ord = Ls.map((L, i) => [L, L.order ?? zof(L), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]); const X = this.turn(s, T ?? s.start + t), fx = (s.fx && s.fx.length) || X, up = fx && !X && !(s.fx || []).some(f => f && f.words) ? L => L.over || L.kind === 'text' : () => false, lit = s.masks && s.masks.length, top = L => L.over || L.kind === 'text' || (L.order ?? 0) >= 800; for (const [L] of ord) if (L && !up(L) && !(lit && top(L))) this.layer(V, s, L, t, first, null);
    if (lit) { applyMasks(this, s, t, { val, k }); this.bind(this.shotF); for (const [L] of ord) if (L && !up(L) && top(L)) this.layer(V, s, L, t, first, null); }
    if (fx) { applyFx(this, s, t, X, first, { val, hex }); this.bind(this.shotF); for (const [L] of ord) if (L && up(L)) this.layer(V, s, L, t, first, null); }
  }
  composite(s, T, target) {
    const gl = this.gl, t = T - s.start, u = t / s.dur; let r = viewOf(s, t, u); if (r[2] <= 0 || r[3] <= 0) return; const x = { op: val(s.o, t, u, 1), mk: 0, mp: 0, rot: 0, zm: 1, off: [0, 0], flash: 0, split_: val(s.rgb, t, u, 0) * .004, mc: [0, 0] };
    const tr = (I, p, inn) => { const e = E(I.ease || 'swift')(p), i = inn ? 1 - e : e, dir = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[(I.type.match(/^(?:whip|push)([LRUD])$/) || [])[1] || 'L']; const ty = I.type.replace(/[LRUD]$/, ''); if (ty === 'melt') { if (inn) x.op *= clamp((p - .4) * 5); return; } if (ty === 'reveal') { if (inn) x.useA = 1; return; } if (ty === 'keep') { if (!inn) x.useA = 1; return; }
      if (ty === 'fade') { if (inn) x.op *= e; } else if (ty === 'whip' || ty === 'push') { const q = ty === 'whip' ? E('inOutExpo')(p) : e; x.off = dir.map(v => v * (inn ? q - 1 : q)); } else if (ty === 'zoom') { if (inn) { x.zm = lerp(.35, 1, e); x.op *= clamp(p * 2.2 - .5); } else x.zm = lerp(1, 4, E('in')(p)); } else if (ty === 'pull') { if (inn) { x.zm = lerp(2.4, 1, e); x.op *= clamp(p * 2); } else x.zm = lerp(1, .3, e); } else if (ty === 'flash') { x.flash = Math.max(x.flash, inn ? 1 - E('out')(p) : 0); if (!inn) x.op = 0; } else if (ty === 'negative') { if (inn) x.negT = 1; else x.op = 0; } else if (ty === 'spin') { x.rot = (inn ? -(1 - e) : e) * 1.6; x.zm *= 1 + i * .8; if (inn) x.op *= clamp(p * 3 - 1); } else if (inn) { x.mk = { wipe: 1, wipeY: 2, iris: 3, blinds: 4, blocks: 5 }[I.type]; if (!x.mk) throw Error('Unknown transition: ' + I.type); x.mp = e; if (I.type === 'iris') x.mc = I.at ? [(I.at[0]) / this.H, (I.at[1]) / this.H] : [0, 0]; } };
    if (s.in && s.in.type !== 'cut') { const p = t / s.in.dur; if (p < 1) tr(s.in, clamp(p), true); } if (s.out && T >= s.end) tr(s.out, clamp((T - s.end) / s.out.dur), false);
    if (x.op <= 0) return; const m = s.mirror, mode = m ? { right: 1, left: 2, floor: 3, quad: 4, kaleido: 5 }[m.type || m] : 0, g = s.g; const mc = mode ? [(val(m.x, t, u, 0)) / this.H, (val(m.y, t, u, 0)) / this.H] : x.mc;
    this.bind(target); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.tex(0, this.shotF.t);
    this.use(this.P.comp, { T: 0, rect: r, out_: [this.ow, this.oh], foc: s.focusAt ? [s.focusAt[0], s.focusAt[1]] : [0, 0], vz: val(s.viewZoom, t, u, 1), rad: val(s.viewRadius, t, u, 0) * this.px, fish: val(s.fisheye, t, u, 0), ovl: s.overlay ? 1 : 0, mirror: mode, useA: (s.fx || []).some(isMask) ? 1 : 0, mirN: (m && m.n) || 6, mirA: val(m && m.angle, t, u, 0) * R, ...x, mc, exposure: val(g.exposure, t, u), contrast: g.contrast, pivot: g.pivot, sat: val(g.sat, t, u, 1), temp: g.temp, tint: g.tint, splitT: g.split, fade: g.fade, mono: val(g.mono, t, u), lift: g.lift, gam: g.gamma, gain: g.gain, shadow: g.shadow, high: g.high, neg: Math.max(val(g.neg, t, u), x.negT || 0), infra: val(g.infra, t, u), mapA: g.map ? val(g.mapA, t, u, 1) : 0, ...mapOf(g) }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gradeOf(g) { return gradeOf(g); }
  active(T) { return this.film.shots.filter(s => T >= s.start - 1e-6 && T < s.tail - 1e-6); }
  /** How many shutter samples this frame needs: still frames cost one pass, fast ones the full count */
  samples(A, T, sh, sub) {
    if (sub <= 1) return 1; if (sub >= 6) sub *= 3; /* six copies of a fast letter can be counted: eighteen are a blur */ let mv = 0; for (const s of A) {
      if (s.motionBlur === false) continue; const t = T - s.start, a = t, b = t + sh; if ((s.in && s.in.type !== 'cut' && t < s.in.dur) || T >= s.end) return sub; if (s.view) { const g = q => viewOf(s, q, q / s.dur), p = g(a), r = g(b); if (p.some((v, i) => Math.abs(v - r[i]) > .0004)) return sub; }
      const V0 = this.view(this.cam(s, a)), V1 = this.view(this.cam(s, b)); const at = (V, L, q, dx, dy, G) => { const lt = q - (L.kind === 'text' ? 0 : L.at || 0), u = q / s.dur, sc = val(L.s, lt, u, 1), ax = Stage.axes(val(L.rx, lt, u), val(L.ry, lt, u), val(L.rz, lt, u), sc); const P = [0, 1, 2].map(i => [val(L.x, lt, u), val(L.y, lt, u), val(L.z, lt, u)][i] + ax.ax[i] * dx + ax.ay[i] * dy); return this.matrix(V, { p: G ? P.map((v, i) => v * G.s + [G.x, G.y, G.z][i]) : P, ax: [1, 0, 0], ay: [0, 1, 0] }); };
      const visit = (L, G) => { if (!L || mv > 40) return; if (L.kind === 'group') { const lt = a - (L.at || 0), l2 = b - (L.at || 0), g = q => ({ x: val(L.x, q, q / s.dur), y: val(L.y, q, q / s.dur), z: val(L.z, q, q / s.dur), s: val(L.s, q, q / s.dur, 1) }), g0 = g(lt), g1 = g(l2); mv = Math.max(mv, (Math.abs(g0.x - g1.x) + Math.abs(g0.y - g1.y) + Math.abs(g0.s - g1.s) * 500 + Math.abs(val(L.rz, lt, 0) - val(L.rz, l2, 0)) * 8) * this.px); L.layers.forEach(c => visit(c, g0)); return; }
        if (L.busy && a >= (L.at || 0) && L.busy(a - (L.at || 0))) { mv = 99; return; } if (a < (L.kind === 'text' ? L.st.at : L.at || 0) || (L.until != null && a > L.until)) return; if (L.kind === 'text') { const st = L.st, e = st.exit, e0 = e ? (e.at ?? s.dur - (e.dur || .35)) : 1e9; if (st.live || (!['fade', 'type', 'none', 'decode'].includes(st.enter) && a < st.at + L.inDur) || (a > e0 && e.type !== 'fade')) { mv = 99; return; } } else if (L.pop && a - (L.at || 0) < (L.pop.dur || .45)) { mv = 99; return; }
        for (const [x, y] of [[-1, -1], [1, 1], [0, 0]]) { const p = at(V0, L, a, x * L.w / 2, y * L.h / 2, G), q = at(V1, L, b, x * L.w / 2, y * L.h / 2, G); if (p.d > 25 && q.d > 25) mv = Math.max(mv, Math.hypot(p.sx - q.sx, p.sy - q.sy) * this.px); } };
      (s.layers || []).forEach(L => visit(L)); if (mv > 40) return sub; }
    return mv < 1.2 ? 1 : Math.min(sub, Math.max(2, Math.ceil(mv / 2.5)));
  }
  render(T, fps, sub = this.sub) {
    const gl = this.gl; this.live = this.live || new Set(); const A0 = this.active(T); const sh = (this.film.shutter ?? 180) / 360 / fps, N = this.samples(A0, T, sh, sub); this.dt = sh / N; this.bind(this.acc); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let i = 0; i < N; i++) { const t = T + (N > 1 ? i / N * sh : 0), A = A0.filter(s => t < s.tail); this.bind(this.frameF); const mb = hex(this.film.matte || '#000'); gl.clearColor(mb[0], mb[1], mb[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
      const rank = q => (q.overlay ? 1e3 + (q.order ?? q.i) : q.order ?? q.i) + (q.out && q.out.type === 'keep' && t >= q.end ? 1.5 : 0); for (const s of A.sort((a, b) => rank(a) - rank(b))) { this.renderShot(s, clock(s, Math.max(0, t - s.start)), i === 0, t); this.composite(s, t, this.frameF); }
      this.bind(this.acc); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, this.f16 ? 1 / N : 1 / (i + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, this.f16 ? gl.ONE : gl.ONE_MINUS_CONSTANT_ALPHA); this.tex(0, this.frameF.t); this.blit(); gl.disable(gl.BLEND); }
    const l = { ...this.lens }; const top = A0.filter(s => !s.overlay).pop(); if (top && top.lens) Object.assign(l, top.lens); for (const q in l) l[q] = val(l[q], T, 0);
    if (l.bloom + l.halation > 0) { this.bind(this.b1); this.tex(0, this.acc.t); this.use(this.P.down, { T: 0, mode: 0, th: l.thresh, dir: [2 / this.ow, 2 / this.oh] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); for (const r of [1, 2.6]) { this.bind(this.b2); this.tex(0, this.b1.t); this.use(this.P.down, { T: 0, mode: 1, dir: [r / this.b1.w * this.b1.h / 180, 0] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.bind(this.b1); this.tex(0, this.b2.t); this.use(this.P.down, { T: 0, mode: 1, dir: [0, r / 180] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    this.bind(null); gl.disable(gl.BLEND); this.tex(1, this.b1.t); this.tex(0, this.acc.t); this.use(this.P.fin, { T: 0, B: 1, px: [1 / this.ow, 1 / this.oh], one: Math.max(1, this.px * .8), ar: this.W / this.H, seed: Math.floor(T * 24) % 97 + 1, ...l }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (this.wantsPrev) { if (!this.prev) { this.prev = { ...this.fbo(this.ow, this.oh) }; } this.tex(0, this.prev.t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, this.ow, this.oh); }
    for (const L of this.live) { const s = L._s; if (s && T > s.tail + .05) this.free(L); }
  }
  blit() { if (!this.P.copy) this.P.copy = this.prog(VQ, `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; void main(){ o=vec4(texture(T,vec2(v.x,1.-v.y)).rgb,1.); }`); this.use(this.P.copy, { T: 0 }); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
  free(L) { const gl = this.gl; if (L._r) { L._r.close(); L._r = null; L._id = null; } if (L._w) { gl.deleteTexture(L._w.t); gl.deleteFramebuffer(L._w.f); L._w = L._t = null; } if (L._t) { gl.deleteTexture(L._t.t); L._t = null; } if (L._m) { gl.deleteTexture(L._m.t); L._m = null; } if (L.units) for (const u of L.units) { for (const q in u.tx || {}) gl.deleteTexture(u.tx[q].t); u.tx = null; } this.live.delete(L); }
  own() { const walk = (L, s) => { if (!L) return; L._s = L._s && L._s.tail > s.tail ? L._s : s; if (Array.isArray(L.layers)) L.layers.forEach(c => walk(c, s)); }; for (const s of this.film.shots) (s.layers || []).forEach(L => walk(L, s)); }
  /** projected bounds of a text layer (px, 1080-class) for lint */
  bounds(s, L, t) { const V = this.view(this.cam(s, t)), u = t / s.dur, sc = val(L.s, t, u, 1), M = this.matrix(V, { p: [val(L.x, t, u), val(L.y, t, u), val(L.z, t, u)], ...Stage.axes(0, 0, 0, sc) }); return { x: M.sx + this.W / 2, y: M.sy + this.H / 2, w: L.w * M.sc * sc, h: L.h * M.sc * sc, k: M.sc * sc }; }
}
powers(Stage, { val, E, clamp, lerp, rng, hex, spring });
const PROPS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'blur', 'blend', 'until', 'order', 'density', 'role'];
function pickProps(o) { const r = {}; for (const p of PROPS) if (o[p] !== undefined) r[p] = o[p]; return r; }
