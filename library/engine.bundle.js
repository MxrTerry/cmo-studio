// Generated from engine/*.js for library/index.html. Do not edit: change the engine files, then run scripts/room.ps1.
globalThis.CMO_ENGINE = {};
(() => {
// Worlds made in code: architecture, materials, sky, water and light, drawn by a ray marcher at output resolution.
// Nothing is downloaded, so there is no licence to clear. A sign (text, screenshot or drawing) stands inside the
// world: columns hide it, water and polished floors reflect it, and it lights what is near.
// Space: y up, 1 unit = about 1 metre, the camera looks toward -z. Buildings stand around the origin.

const R = Math.PI / 180;
const rgb = c => { if (Array.isArray(c)) return c; const n = parseInt(String(c).replace('#', '').slice(0, 6), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const lin = c => rgb(c).map(v => Math.pow(v, 2.2));
const f = x => { const s = String(+(+x).toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; };
const v3 = a => `vec3(${a.map(f).join(',')})`;

/** Sky presets. top, horizon, haze: colours; sun: colour; el, az: sun height and side in degrees; power; fog per unit; amb: sky fill */
const SKIES = {
  dawn: { top: '#3f62a0', hor: '#efc3a4', sun: '#ffd2a6', el: 9, az: -38, power: 3.0, fog: .0055, amb: .55, clouds: .5, disc: 1 },
  noon: { top: '#2f6fb8', hor: '#cfe3ef', sun: '#fff3dc', el: 56, az: 35, power: 3.0, fog: .004, amb: .8, clouds: .45, disc: 0 },
  dusk: { top: '#24356f', hor: '#e08e66', sun: '#ffb07a', el: 5, az: 32, power: 3.0, fog: .006, amb: .42, clouds: .6, disc: 1 },
  night: { top: '#04060f', hor: '#16233f', sun: '#a9c1ff', el: 38, az: -30, power: .75, fog: .012, amb: .24, clouds: .25, disc: 1, stars: 1 },
  void: { top: '#000000', hor: '#050506', sun: '#ffffff', el: 50, az: -48, power: 2.4, fog: .03, amb: .08, clouds: 0, disc: 0 },
  haze: { top: '#c98b4e', hor: '#e9b678', sun: '#ffd9a0', el: 20, az: -25, power: 2.5, fog: .015, amb: .6, clouds: 0, disc: 1 },
  studio: { top: '#dfe2e6', hor: '#f3f4f5', sun: '#ffffff', el: 48, az: -42, power: 1.7, fog: .012, amb: 1.0, clouds: 0, disc: 0 },
  storm: { top: '#20262c', hor: '#6d7a80', sun: '#cfd8dc', el: 40, az: 40, power: .8, fog: .018, amb: .55, clouds: 1, disc: 0 },
  overcast: { top: '#9aa6ae', hor: '#c9d0d3', sun: '#e9edf0', el: 62, az: 20, power: .9, fog: .012, amb: .95, clouds: .7, disc: 0 },
  aurora: { top: '#030914', hor: '#0b2530', sun: '#9fc6ff', el: 30, az: -35, power: .55, fog: .008, amb: .3, clouds: 0, disc: 0, stars: 1, aurora: 1 },
};
/** Materials: albedo, second colour, pattern, reflectivity, metal, emission */
const MATERIALS = {
  marble: { a: '#e9e4da', b: '#8d8a86', pat: 'vein', refl: .10 }, plaster: { a: '#e6ddcf', b: '#cfc3b0', pat: 'soft', refl: 0 }, concrete: { a: '#a3a19c', b: '#7c7a76', pat: 'board', refl: 0 },
  brick: { a: '#8d4a34', b: '#c9b9a4', pat: 'brick', refl: 0 }, terracotta: { a: '#c0623c', b: '#a14c2c', pat: 'soft', refl: 0 }, wood: { a: '#8a5a34', b: '#5d3a20', pat: 'plank', refl: .06 },
  fabric: { a: '#b23a34', b: '#7f2622', pat: 'weave', refl: 0 }, paper: { a: '#f3efe6', b: '#e4ddcf', pat: 'soft', refl: 0 }, sand: { a: '#d9a565', b: '#c48a4c', pat: 'ripple', refl: 0 }, rock: { a: '#6d655e', b: '#3f3a37', pat: 'soft', refl: 0 }, leaf: { a: '#2f4a2b', b: '#16240f', pat: 'soft', refl: 0 }, snow: { a: '#eef3f8', b: '#cfdbe8', pat: 'soft', refl: .03 },
  brass: { a: '#c79a4b', b: '#8f6a2c', pat: 'brush', refl: .5, metal: 1 }, gold: { a: '#f0b64a', b: '#c98a22', pat: 'none', refl: .72, metal: 1 }, chrome: { a: '#e8edf2', b: '#cfd6dd', pat: 'none', refl: .9, metal: 1 }, copper: { a: '#c8714a', b: '#8f4a2c', pat: 'brush', refl: .55, metal: 1 },
  glass: { a: '#1d2a30', b: '#26363d', pat: 'none', refl: .55, fres: 1 }, obsidian: { a: '#0b0c0f', b: '#15171c', pat: 'none', refl: .28, fres: 1 }, water: { a: '#04161c', b: '#0a2a33', pat: 'wave', refl: .2, fres: 1 },
  neon: { a: '#ff3d7f', b: '#ff3d7f', pat: 'none', refl: 0, emit: 2.4 }, light: { a: '#fff1d8', b: '#fff1d8', pat: 'none', refl: 0, emit: 3 },
};

const LIB = `
float bx(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float bx2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float cy(vec3 p,float r,float h){ vec2 d=vec2(length(p.xz)-r,abs(p.y)-h); return min(max(d.x,d.y),0.)+length(max(d,0.)); }
float el(vec3 p,vec3 r){ float k=length(p/r); return k*(k-1.)/length(p/(r*r)); }
float smin(float a,float b,float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float rp(float x,float s,float n){ return x-s*clamp(floor(x/s+.5),-n,n); }
float ro(float x,float s){ return x-s*floor(x/s+.5); }
float arch(vec2 p,float w,float h){ p.x=abs(p.x); return p.y<h?max(p.x-w,-p.y-9.):length(p-vec2(0.,h))-w; }
vec2 mn(vec2 a,vec2 b){ return a.x<b.x?a:b; }
float colm(vec3 p,float r,float h){ float bd=length(p.xz)-r*2.1; if(bd>r) return bd; float y=clamp(p.y/h,0.,1.), rr=r*(1.-.15*y*y); float a=atan(p.z,p.x); float d=max(length(p.xz)-rr+.05*r*abs(sin(a*10.)),abs(p.y-h*.5)-h*.5); d=min(d,bx(p-vec3(0.,r*.16,0.),vec3(r*1.32,r*.16,r*1.32))); d=min(d,cy(p-vec3(0.,r*.45,0.),r*1.16,r*.13)-.02); d=min(d,cy(p-vec3(0.,h-r*.42,0.),r*1.12,r*.16)-.03); d=min(d,bx(p-vec3(0.,h-r*.13,0.),vec3(r*1.4,r*.13,r*1.4))); return d*.85; }
`;
/** Each build: glsl body of vec2 name(vec3 p) with M1 (main material) and M2 (accent); r = bounding radius; eye/look = a good first frame */
const BUILDS = {
  temple: { r: 17, lit: 1, eye: [-15, 1.7, 31], look: [.5, 4.9, 0], g: `vec3 q=p-vec3(0.,.9,0.); float d=bx(p-vec3(0.,.15,0.),vec3(8.4,.15,12.4)); d=min(d,bx(p-vec3(0.,.45,0.),vec3(7.9,.15,11.9))); d=min(d,bx(p-vec3(0.,.75,0.),vec3(7.4,.15,11.4)));
    vec3 a=vec3(rp(q.x-.95,1.9,3.)  ,q.y,abs(q.z)-10.6); if(q.x<-5.7) a.x=q.x+6.65; vec3 c=vec3(abs(q.x)-6.65,q.y,rp(q.z,1.927,5.)); d=min(d,colm(a,.5,6.)); d=min(d,colm(c,.5,6.));
    d=min(d,bx(q-vec3(0.,6.5,0.),vec3(7.3,.5,11.3))); d=min(d,bx(q-vec3(0.,7.1,0.),vec3(7.7,.12,11.7))); vec3 t=q-vec3(0.,7.2,0.); float pr=max(dot(vec2(abs(t.x),t.y),vec2(.292,.956))-2.24,max(-t.y,abs(t.z)-11.7)); d=min(d,pr);
    vec2 o=vec2(d,M1); float in_=max(bx(q-vec3(0.,3.,0.),vec3(4.2,3.,8.2)),-bx(q-vec3(0.,2.3,8.2),vec3(1.1,2.3,.8))); return mn(o,vec2(in_,M2));` },
  palace: { r: 27, lit: 1, eye: [-13, 2.2, 46], look: [0, 8.2, 0], g: `float d=bx(p-vec3(0.,.3,0.),vec3(23.,.3,9.)); vec3 q=p-vec3(0.,.6,0.); float w=bx(q-vec3(0.,5.6,0.),vec3(21.,5.6,6.)); float x=rp(q.x,3.,6.);
    float o1=max(arch(vec2(x,q.y),1.05,2.9),abs(q.z-5.6)-1.5), o2=max(arch(vec2(x,q.y-6.2),.95,2.3),abs(q.z-5.6)-1.5); w=max(w,-min(o1,o2)); d=min(d,w); vec3 c=vec3(ro(q.x-1.5,3.),q.y,q.z-6.15); if(abs(q.x)<21.) d=min(d,colm(c,.27,5.3)); vec3 c2=vec3(c.x,q.y-6.,c.z); if(abs(q.x)<21.) d=min(d,colm(c2,.23,4.6));
    d=min(d,bx(q-vec3(0.,5.65,0.),vec3(21.5,.28,6.7))); d=min(d,bx(q-vec3(0.,11.2,0.),vec3(21.8,.35,7.))); d=min(d,max(bx(q-vec3(0.,11.9,6.3),vec3(21.,.35,.12)),-(abs(ro(q.x,.6))-.2)*1.));
    vec3 u=q-vec3(0.,11.5,0.); d=min(d,cy(u-vec3(0.,1.4,0.),5.,1.4)); float an=atan(u.z,u.x); float dm=max(length(u-vec3(0.,2.8,0.))-4.7+.06*abs(sin(an*12.)),-(u.y-2.8)); vec2 o=vec2(d*.9,M1); o=mn(o,vec2(dm*.9,M2)); o=mn(o,vec2(cy(u-vec3(0.,8.,0.),.6,.8),M1)); o=mn(o,vec2(length(u-vec3(0.,9.2,0.))-.5,M2));
    vec3 s=vec3(abs(q.x)-21.,q.y,q.z); o=mn(o,vec2(bx(s-vec3(0.,6.6,0.),vec3(2.2,6.6,7.)),M1)); float ni=max(min(arch(vec2(s.x,q.y-.8),.95,3.),arch(vec2(s.x,q.y-7.),.8,2.6)),abs(q.z-7.)-.55); o.x=max(o.x,-ni); vec3 k=s-vec3(0.,13.2,0.); o=mn(o,vec2(max(length(k)-2.1,-k.y),M2)); return o;` },
  dome: { r: 13, eye: [6, 1.7, 22], look: [0, 6.5, 0], g: `float d=cy(p-vec3(0.,.25,0.),9.,.25); d=min(d,cy(p-vec3(0.,5.6,0.),5.6,.5)); float a=atan(p.z,p.x); float s=6.28318/16., k=(floor(a/s)+.5)*s; vec2 q=mat2(cos(k),-sin(k),sin(k),cos(k))*p.xz; d=min(d,colm(vec3(q.x-5.1,p.y-.5,q.y),.4,4.7)); vec3 u=p-vec3(0.,6.1,0.); float dm=max(abs(length(u)-5.)-.18+.05*abs(sin(a*12.)),-u.y); dm=max(dm,-(length(u.xz)-1.1)); return mn(vec2(d,M1),vec2(dm*.85,M2));` },
  arcade: { r: 1e4, inside: 1, eye: [0, 1.7, 8], look: [0, 2.6, -20], g: `float z=ro(p.z,4.); float y=p.y-3.6; float sh=y<0.?2.9-abs(p.x):2.9-length(vec2(p.x,y)); float rib=(abs(z)-1.55); float op=max(arch(vec2(z,p.y),1.15,2.6),2.4-abs(p.x)); float d=max(sh,-op); float rb=y<0.?2.62-abs(p.x):2.62-length(vec2(p.x,y)); d=min(d,max(rb,1.62-abs(z))); d=max(d,abs(p.x)-3.5); vec2 o=vec2(d*.9,M1); vec3 c=vec3(abs(p.x)-2.62,p.y,abs(z)-1.62); o=mn(o,vec2(colm(c,.2,3.55),M2)); return o;` },
  corridor: { r: 1e4, inside: 1, eye: [0, 1.5, 8], look: [0, 1.6, -30], g: `float z=ro(p.z,3.); float d=min(2.-abs(p.x),3.2-p.y); float fr=max(min(1.78-abs(p.x),2.98-p.y),abs(z)-.18); d=min(d,fr); vec2 o=vec2(d,M1); float li=max(bx2(vec2(abs(p.x)-1.77,p.y-2.97),vec2(.035)),abs(z)-.19); o=mn(o,vec2(li,M2)); return o;` },
  tower: { r: 26, lit: 1, win: 1, eye: [10, 1.7, 34], look: [0, 15, 0], g: `float d=1e3; vec3 q=p; q.xz=abs(q.xz); float h[5]=float[5](9.,16.,21.,25.,28.); float w[5]=float[5](5.,3.9,2.9,2.,1.1); for(int i=0;i<5;i++){ float e=.14*step(.5,fract(max(q.x,q.z)*0.+ (q.x>q.z?p.z:p.x)*1.1)); d=min(d,bx(p-vec3(0.,h[i]*.5,0.),vec3(w[i]-e,h[i]*.5,w[i]-e))); } vec2 o=vec2(d*.75,M1); o=mn(o,vec2(cy(p-vec3(0.,31.,0.),.16*(1.-clamp((p.y-28.)/6.,0.,.9)),3.),M2)); vec3 c=p; for(int i=0;i<4;i++) o=mn(o,vec2(bx(p-vec3(0.,h[i],0.),vec3(w[i]+.12,.12,w[i]+.12)),M2)); return o;` },
  stairs: { r: 40, eye: [0, 1.7, 13], look: [0, 6, -14], g: `vec2 q=vec2(-p.z,p.y); float k=clamp(floor(q.x/.62),0.,34.); float d=1e3; for(int i=-1;i<2;i++){ float j=clamp(k+float(i),0.,34.); d=min(d,bx2(q-vec2((j+.5)*.62,(j+1.)*.3-6.),vec2(.31,6.))); } d=max(d,abs(p.x)-4.2); float sl=max(abs(abs(p.x)-4.7)-.5,max(q.y-(clamp(q.x,0.,21.7)*.484+.95),max(-q.x-.4,q.x-21.7))); vec2 o=vec2(min(d,sl*.85),M1); vec3 t=p-vec3(0.,10.5,-23.); float g=max(bx(t-vec3(0.,4.,0.),vec3(4.4,4.6,.6)),-max(arch(t.xy,2.3,4.4),abs(t.z)-2.)); o=mn(o,vec2(g,M2)); return o;` },
  room: { r: 1e4, inside: 1, lit: 1, sun: { az: -58, el: 27, power: 5 }, eye: [2.2, 1.6, 6.5], look: [-.6, 1.8, -4], g: `vec3 q=p-vec3(0.,2.1,0.); float d=max(-bx(q,vec3(5.,2.5,8.)),bx(q,vec3(5.5,3.,8.5))); d=max(d,-bx(p-vec3(-5.3,2.3,-1.),vec3(.9,1.5,2.))); vec2 o=vec2(d,M1); vec3 b=p-vec3(-5.05,2.3,-1.); float m=min(bx(vec3(b.x,b.y,rp(b.z,1.35,1.)),vec3(.05,1.5,.04)),bx(b,vec3(.05,.04,2.))); o=mn(o,vec2(m,M2)); o=mn(o,vec2(bx(p-vec3(0.,.45,-3.),vec3(.7,.45,.7)),M2)); return o;` },
  city: { r: 1e4, win: 1, eye: [0, 9, 26], look: [0, 12, -40], g: `vec2 c=floor(p.xz/7.); vec2 q=p.xz-(c+.5)*7.; float h=fract(sin(dot(c,vec2(127.1,311.7)))*43758.5); float ht=4.+h*h*30.; if(abs(c.x+.5)<1.) ht=-2.; if(p.z>14.) ht=-2.; float w=2.3+fract(h*91.)*.7; float d=bx(vec3(q.x,p.y-ht*.5,q.y),vec3(w,ht*.5,w)); if(h>.72&&ht>0.) d=min(d,bx(vec3(q.x,p.y-ht*.5-2.,q.y),vec3(w*.55,ht*.5+2.,w*.55))); float e=min(3.5-abs(q.x),3.5-abs(q.y))+.15; return vec2(min(d,e+max(0.,p.y-36.)),mod(h*7.,1.)>.6?M2:M1);` },
  monolith: { r: 9, eye: [-5, 1.6, 17], look: [0, 3.6, 0], g: `return vec2(bx(p-vec3(0.,4.,0.),vec3(1.78,4.,.44))-.01,M1);` },
  ring: { r: 9, eye: [-3, 1.7, 18], look: [0, 5, 0], g: `vec3 q=p-vec3(0.,5.6,0.); float a=length(q.xy)-5.; vec2 o=vec2(max(abs(a)-.32,abs(q.z)-.42)-.03,M1); o=mn(o,vec2(length(vec2(a+.4,q.z))-.05,M2)); return o;` },
  spheres: { r: 14, eye: [0, 2.2, 15], look: [0, 3.4, 0], g: `float d=1e3; vec2 o=vec2(1e3,M1); for(int i=0;i<6;i++){ float k=float(i); vec3 c=vec3(sin(k*2.4)*(2.+k*.9),2.2+sin(k*1.7+T*.35)*.35+k*.75,cos(k*2.4)*(1.6+k*.8)-1.); float s=length(p-c)-(1.7-k*.2); o=mn(o,vec2(s,mod(k,3.)<.5?M2:M1)); } return o;` },
  dunes: { r: 1e4, land: 1, eye: [0, 3.2, 20], look: [0, 3.5, -30], g: `float h=2.6*sin(p.x*.07+1.3*sin(p.z*.045))+1.7*sin(p.z*.085+p.x*.035)+.5*sin(p.x*.23+p.z*.17); h*=smoothstep(4.,34.,length(p.xz)); return vec2((p.y-h+1.2)*.62,M1);` },
  mountains: { r: 1e4, land: 1, eye: [0, 2.4, 20], look: [0, 9, -60], g: `float m=smoothstep(26.,95.,-p.z+abs(p.x)*.28); if(p.y>46.) return vec2(p.y-44.,M1); float h=0.,a=1.; vec2 q=p.xz*.026; for(int i=0;i<5;i++){ float n=vn(vec3(q,3.7)); h+=a*(1.-abs(n*2.-1.)); a*=.48; q=mat2(1.62,1.18,-1.18,1.62)*q+7.; } h=(h-.55)*27.*m-.5; return vec2((p.y-h)*.5,p.y>15.+3.*sin(p.x*.3)?M2:M1);` },
  statue: { r: 6, lit: 1, lens: 58, eye: [-3.4, 1.5, 10], look: [0, 3.15, 0], g: `vec2 o=vec2(min(bx(p-vec3(0.,.55,0.),vec3(1.05,.55,1.05)),bx(p-vec3(0.,1.15,0.),vec3(1.2,.07,1.2))),M2); vec3 q=p-vec3(0.,1.2,0.); if(length(q-vec3(0.,1.9,0.))>3.2) return mn(o,vec2(length(q-vec3(0.,1.9,0.))-2.6,M1)); q.xz=mat2(.94,.34,-.34,.94)*q.xz; float a=atan(q.z,q.x), y=q.y; float r=mix(.72,.36,smoothstep(0.,2.1,y))+.05*sin(a*11.+y*1.6)*smoothstep(2.4,.6,y)+.025*sin(a*23.-y*3.)*smoothstep(2.2,.3,y); float b=max(length(q.xz*vec2(1.,1.25))-r,max(-y,y-2.3)); b=smin(b,el(q-vec3(0.,2.35,0.),vec3(.62,.34,.36)),.18); b=smin(b,cy(q-vec3(0.,2.72,.02),.14,.2),.08); vec3 h=q-vec3(.02,3.06,.07); h.yz=mat2(.97,.24,-.24,.97)*h.yz; b=smin(b,el(h,vec3(.235,.32,.28)),.09); float vy=clamp((q.y-2.25)/.95,0.,1.); vec3 vq=q-vec3(0.,0.,-.05*vy); float va=atan(vq.z,vq.x); float ve=max(length(vq.xz*vec2(1.,1.12))-mix(.5,.25,smoothstep(.1,1.,vy))-.03*sin(va*9.+q.y*5.)*(1.-vy*.7),abs(q.y-2.3)-.86)-.02; b=smin(b,ve,.22); vec3 m=q; m.x=abs(m.x); vec3 pa=m-vec3(.56,2.3,0.), ba=vec3(-.12,-.85,.34); float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); b=smin(b,length(pa-ba*hh)-.13+.03*hh,.1); vec3 pb=m-vec3(.44,1.45,.34), bb=vec3(-.4,.18,.14); hh=clamp(dot(pb,bb)/dot(bb,bb),0.,1.); b=smin(b,length(pb-bb*hh)-.095,.08); return mn(o,vec2(b*.72,M1));` },
  screens: { r: 15, eye: [0, 2, 16], look: [0, 3.2, 0], g: `vec2 o=vec2(1e3,M1); for(int i=-2;i<3;i++){ float k=float(i), a=k*.42; vec3 q=p-vec3(sin(a)*9.,3.4+.18*sin(T*.5+k),-cos(a)*9.+7.); q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz; o=mn(o,vec2(bx(q,vec3(1.55,2.1,.05))-.03,M1)); o=mn(o,vec2(max(bx(q,vec3(1.6,2.15,.03)),-bx(q,vec3(1.57,2.12,.5))),M2)); } return o;` },
  garden: { r: 1e4, eye: [0, 1.7, 14], look: [0, 3, -20], g: `float z=rp(p.z+20.,4.4,8.); vec3 q=vec3(abs(p.x)-5.2,p.y,z); float n=.16*sin(q.x*7.+p.z)*sin(q.y*6.)*sin(q.z*7.); float d=el(q-vec3(0.,3.5,0.),vec3(.85,3.3,.85))+n; vec2 o=vec2(d*.6,M1); o=mn(o,vec2(bx(vec3(abs(p.x)-3.4,p.y-.3,p.z+18.),vec3(.35,.3,24.)),M2)); return o;` },
  bridge: { r: 1e4, eye: [-16, 2.2, 22], look: [6, 6, -8], g: `vec3 q=p+vec3(0.,0.,8.); float x=ro(q.x,9.); float d=bx(vec3(0.,q.y-5.,q.z),vec3(1.,5.,2.)); float o1=max(arch(vec2(x,q.y),3.7,4.4),abs(q.z)-3.); d=max(d,-o1); float d2=bx(vec3(0.,q.y-12.5,q.z),vec3(1.,2.4,1.6)); float x2=ro(q.x,4.5); d2=max(d2,-max(arch(vec2(x2,q.y-10.),1.6,2.3),abs(q.z)-3.)); return mn(mn(vec2(d,M1),vec2(d2,M1)),vec2(bx(vec3(0.,q.y-10.05,q.z),vec3(1.,.12,2.3)),M2));` },
  sea: { r: 1e4, eye: [0, 2.2, 20], look: [0, 3.4, -30], g: `return vec2(1e3,M1);` }, // open water: only sky and waves
  figure: { r: 2.2, eye: [0, 1.7, 14], look: [0, 1.4, 0], g: `vec3 q=p; float w=sin(T*3.2)*.16; float d=el(q-vec3(0.,1.66,0.),vec3(.1,.135,.115)); d=smin(d,el(q-vec3(0.,1.2,0.),vec3(.2,.36,.125)),.07); d=smin(d,el(q-vec3(0.,.86,0.),vec3(.19,.3,.15)),.1); vec3 a=q-vec3(.085,.8,0.); float h=clamp(-a.y/.78,0.,1.); d=smin(d,length(a-vec3(0.,-.78*h,w*h))-.075+.02*h,.05); a=q-vec3(-.085,.8,0.); h=clamp(-a.y/.78,0.,1.); d=smin(d,length(a-vec3(0.,-.78*h,-w*h))-.075+.02*h,.05); a=q-vec3(.21,1.4,0.); h=clamp(-a.y/.6,0.,1.); d=smin(d,length(a-vec3(.05*h,-.6*h,-w*.8*h))-.048,.05); a=q-vec3(-.21,1.4,0.); h=clamp(-a.y/.6,0.,1.); d=smin(d,length(a-vec3(-.05*h,-.6*h,w*.8*h))-.048,.05); return vec2(d*.9,M1);` },
};
const GROUNDS = { water: 'water', marble: 'marble', sand: 'sand', concrete: 'concrete', obsidian: 'obsidian', snow: 'snow', plaster: 'plaster', wood: 'wood', chrome: 'chrome', none: null };

const PAT = {
  none: 'k=0.;', soft: 'k=fb(p*.9)*.9;', vein: 'float w=fb(p*.55+3.*fb(p*.35)); k=1.-smoothstep(.0,.035,abs(w-.5)); k=k*.5+.16*fb(p*3.);', board: 'k=.55*fb(p*vec3(.7,3.,.7))+.3*step(.965,fract(p.y*.8));',
  brick: 'float r=floor(p.y*5.); vec2 q=vec2((abs(n.x)>.5?p.z:p.x)*2.2+mod(r,2.)*.5,p.y*5.); vec2 g=abs(fract(q)-.5); k=max(smoothstep(.455,.485,g.x),smoothstep(.4,.45,g.y)); a*=.8+.45*vn(vec3(floor(q),2.));', plank: 'float r=floor(p.x*2.6); k=.55*vn(vec3(p.x*9.+r*7.,p.y*9.,p.z*.9+r*5.3))+.35*h1(vec3(r,floor(p.z*.35+h1(vec3(r)))  ,1.)); k=max(k,smoothstep(.46,.49,abs(fract(p.x*2.6)-.5)));', weave: 'k=.5+.5*sin(p.x*60.)*sin(p.y*60.);', ripple: 'k=.5+.5*sin(p.x*7.+2.*fb(p*.6)*6.28+p.z*2.); k*=.5;', brush: 'k=.35*vn(p*vec3(1.,40.,1.));', wave: 'k=0.;',
};

/** Compile a world description into a fragment shader. Same description = same shader (cached by the caller) */
function shader(o) {
  const mats = [], idx = m => { const d = typeof m === 'string' ? { ...(MATERIALS[m] || (() => { throw Error(`Unknown material "${m}". Use: ${Object.keys(MATERIALS).join(', ')}`); })()), name: m } : { ...MATERIALS[m.base || 'plaster'], ...m }; const k = JSON.stringify(d); let i = mats.findIndex(x => x.k === k); if (i < 0) { mats.push({ k, d }); i = mats.length - 1; } return i; };
  const g = o.build.some(b => (b.type || b) === 'sea') ? 'water' : o.ground === undefined ? 'marble' : o.ground, gi = g ? idx(g) : -1; const calls = [], fns = []; let inside = 0;
  o.build.forEach((b, i) => { const q = typeof b === 'string' ? { type: b } : b, B = BUILDS[q.type]; if (!B) throw Error(`Unknown build "${q.type}". Use: ${Object.keys(BUILDS).join(', ')}`); inside = inside || B.inside; const land = { dunes: 'sand', mountains: 'rock', garden: 'leaf', figure: 'obsidian' }[q.type];
    const m1 = idx(q.material || land || o.material || 'marble'), m2 = idx(q.accent || (q.type === 'mountains' ? 'snow' : o.accent) || o.material || 'marble'), s = q.s || 1, [x, y, z] = q.at || [0, 0, 0], a = (q.ry || 0) * R; const wind = (name) => `(mats[${name}])`;
    fns.push(`vec2 b${i}(vec3 p){ float M1=${f(m1)},M2=${f(m2)}; ${B.g} }`); const P = `(p-${v3([x, y, z])})`; const rot = a ? `q.xz=mat2(${f(Math.cos(a))},${f(-Math.sin(a))},${f(Math.sin(a))},${f(Math.cos(a))})*q.xz;` : '';
    calls.push(`{ vec3 q=${P}/${f(s)}; ${rot} ${B.r < 1e3 ? `float bd=length(q-vec3(0.,${f(Math.min(B.r * .4, 8))},0.))-${f(B.r)}; if(bd>3.) r=mn(r,vec2(bd*${f(s)},0.)); else` : ''} { vec2 h=b${i}(q); h.x*=${f(s)};${B.win ? ' h.y+=.3;' : ''} r=mn(r,h); } }`); });
  const signs = (o.sign ? [].concat(o.sign) : []); const n = signs.length;
  return { n, src: `#version 300 es
precision highp float; precision highp int; in vec2 v; out vec4 o_;
uniform vec3 ro_,ta; uniform float lens,roll,ar,T,px,fogM,expo,wet; uniform vec4 tile; uniform vec3 sTop,sHor,sSun,sDir; uniform vec4 sP,sQ; uniform vec2 jit;
${signs.map((_, i) => `uniform sampler2D S${i}; uniform vec4 sp${i},sz${i}; uniform vec3 sc${i};`).join('\n')}
float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fb(vec3 p){ return .533*vn(p)+.267*vn(p*2.03+5.)+.133*vn(p*4.1+9.)+.067*vn(p*8.2+2.); }
${LIB}${fns.join('\n')}
vec2 mp(vec3 p){ vec2 r=vec2(${gi >= 0 ? `p.y,${f(gi)}` : '1e3,0.'}); ${calls.join('\n ')} return r; }
vec3 sky(vec3 d){ float y=max(d.y,0.); vec3 c=mix(sHor,sTop,1.-exp(-y*3.2)); float s=max(dot(d,sDir),0.); c+=sSun*(pow(s,6.)*.10+pow(s,48.)*.22)*sP.x*.5; if(sP.z>0.&&d.y>.0){ vec2 q=d.xz/(d.y+.12); float n=fb(vec3(q*1.1+T*.012,T*.02)); float k=smoothstep(.62-.3*sP.z,.95,n)*sP.z*smoothstep(0.,.18,d.y); c=mix(c,mix(sHor*.92+sSun*.10*sP.x,sHor*.5,.35),k*.8); }
 if(sQ.y>0.){ vec3 g=floor(d*620.); float st=step(.9991,h1(g+3.)); c+=st*vec3(.7,.8,1.)*smoothstep(.02,.3,d.y)*(.5+.5*h1(g)); } if(sQ.z>0.&&d.y>0.){ float x=d.x/(d.y+.25); float w=fb(vec3(x*1.6,T*.05,1.)); float b=exp(-pow((d.y-.34-.22*w)*7.,2.)); c+=b*(.35+.65*vn(vec3(x*14.,T*.25,d.y*2.)))*mix(vec3(.05,.9,.45),vec3(.35,.2,.9),smoothstep(.3,.62,d.y))*.75; } if(sP.w>0.) c+=sSun*smoothstep(.99965,.9998,s)*6.*sP.w; return c; }
vec3 nr(vec3 p,float t){ vec3 n=vec3(0.); float e=.0006*t+.0012; for(int i=min(0,int(T)*0);i<4;i++){ vec3 k=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.); n+=k*mp(p+k*e).x; } return normalize(n); }
float shd(vec3 p,vec3 d){ float r=1.,t=.06; for(int i=min(0,int(T)*0);i<36;i++){ float h=mp(p+d*t).x; r=min(r,14.*h/t); t+=clamp(h,.05,2.4); if(r<.01||t>60.) break; } r=clamp(r,0.,1.); return r*r*(3.-2.*r); }
float ao(vec3 p,vec3 n){ float a=0.,s=1.; for(int i=min(0,int(T)*0);i<4;i++){ float h=.05+.38*float(i); a+=(h-mp(p+n*h).x)*s; s*=.62; } return clamp(1.-.62*a,0.,1.); }
void mt(float id,vec3 p,inout vec3 n,out vec3 a,out float rf,out float me,out float em,out float fr,out float gl){ float k=0.; a=vec3(.5); vec3 b=a; rf=0.;me=0.;em=0.;fr=0.;gl=0.;
${mats.map(({ d }, i) => ` ${i ? 'else ' : ''}if(id<${f(i + .5)}){ a=${v3(lin(d.a))}; b=${v3(lin(d.b))}; ${PAT[d.pat] || ''} a=mix(a,b,clamp(k,0.,1.)); rf=${f(d.refl || 0)}; me=${f(d.metal || 0)}; em=${f(d.emit || 0)}; fr=${f(d.fres || 0)}; ${d.pat === 'wave' ? 'float fo=1./(1.+length(p-ro_)*.05); vec2 g=vec2(vn(vec3(p.xz*1.3,T*.55))-.5,vn(vec3(p.zx*1.3+9.,T*.5))-.5)+.5*vec2(vn(vec3(p.xz*4.3,T*.9))-.5,vn(vec3(p.zx*4.1+4.,T*.8))-.5); n=normalize(n+vec3(g.x,0.,g.y)*.085*wet*fo);' : ''} }`).join('\n')}
 if(rf<.02&&wet>1.5&&n.y>.8){ rf=.12; fr=1.; } }
void main(){ vec2 q=(vec2(v.x,1.-v.y)-.5)*2.; vec2 pj=(tile.xy+vec2(v.x,1.-v.y)*tile.zw)*2.-1.; pj+=jit; float vf=ar>1.?1./ar:1.; float hf=ar>1.?1.:ar; vec3 w=normalize(ta-ro_), u=normalize(cross(w,vec3(sin(roll),cos(roll),0.))), up=cross(u,w); vec3 d=normalize(u*pj.x*hf*18./lens+up*pj.y*vf*18./lens+w); vec3 o=ro_; vec3 C=vec3(0.),thr=vec3(1.); float dep=400.; float path=0.;
 for(int b=min(0,int(T)*0);b<${o.bounces || (mats.some(m => m.d.metal) ? 3 : 2)};b++){ float t=.02,id=-1.; for(int i=0;i<${o.steps || 130};i++){ if(b>0&&i>64) break; vec2 h=mp(o+d*t); if(h.x<.0004*(t+path)+.0006+(b>0?.004:0.)){ id=h.y; break; } t+=h.x; if(t>260.) break; } if(id<0.) t=400.;
${signs.map((s, i) => `  { float ca=cos(sp${i}.w),sa=sin(sp${i}.w); vec3 rr=o-sp${i}.xyz; vec3 lo=vec3(ca*rr.x-sa*rr.z,rr.y,sa*rr.x+ca*rr.z), ld=vec3(ca*d.x-sa*d.z,d.y,sa*d.x+ca*d.z); float ts=-lo.z/ld.z; if(ts>.02&&ts<t){ vec2 h=lo.xy+ld.xy*ts; vec2 g=vec2(h.x/sz${i}.x+.5,.5-h.y/sz${i}.y); if(all(greaterThan(g,vec2(0.)))&&all(lessThan(g,vec2(1.)))){ ${s.mirrorBack === false ? '' : 'if(ld.z>0.) g.x=1.-g.x;'} float ld_=log2(max(1.,(ts+path)*px*${f(2048)}/sz${i}.x/max(.15,abs(ld.z)))); vec4 k=textureLod(S${i},g,ld_)*sz${i}.w; vec3 kc=pow(max(k.rgb/max(k.a,.001),0.),vec3(2.2))*k.a; float fg=exp(-ts*fogM*.5); C+=thr*kc*sz${i}.z*fg; thr*=1.-k.a; if(b==0&&k.a>.5) dep=min(dep,ts); } } }`).join('\n')}
  if(b==0) dep=min(dep,t); if(id<0.){ C+=thr*sky(d); break; }
  vec3 p=o+d*t, n=nr(p,t+path), gn=n, a; float rf,me,em,fr,gl; mt(id,p,n,a,rf,me,em,fr,gl); float df=max(dot(n,sDir),0.); float sh=df>0.&&sP.x>.01&&b<2?shd(p+gn*.012,sDir):0.; float oc=b==0?ao(p,gn):.75; vec3 L=sSun*sP.x*df*sh+mix(sHor*.55,sTop*.6+sHor*.4,.5+.5*n.y)*sP.y*oc+sHor*sSun*.18*sP.y*max(dot(n,normalize(vec3(-sDir.x,.1,-sDir.z))),0.)*oc;
${o.build.some(b => (b.type || b) === 'corridor') ? `  { vec2 e=vec2(abs(p.x)-1.6,p.y-2.85); float r2=dot(e,e); L+=${v3(lin(o.lampColor || (MATERIALS[o.accent] && MATERIALS[o.accent].emit ? MATERIALS[o.accent].a : '#fff1d8')))}*(.95/(1.+r2*1.5))*(.45+.55*oc)*${f(typeof o.lamps === 'number' ? o.lamps : 1)}; }` : ''}
${signs.map((s, i) => `  { vec3 l=sp${i}.xyz-p; float r2=dot(l,l); L+=sc${i}*sz${i}.z*sz${i}.w*(.25+.75*max(dot(n,l)/sqrt(r2),0.))*sz${i}.x*sz${i}.y*.16/(1.+r2*.55); }`).join('\n')}
${(o.lamps && o.lamps.map ? o.lamps : []).map(q => `  { vec3 l=${v3(q.at)}-p; ${q.repx ? `l.x=-rp(-l.x,${f(q.repx)},${f(q.nx ?? 6)});` : '} ${q.repz ? `l.z=-rp(-l.z,${f(q.repz)},${f(q.nz ?? 6)});` : '} float r2=dot(l,l); L+=${v3(lin(q.color || '#ffc27a'))}*${f(q.power ?? 2)}*(.2+.8*max(dot(n,l)/sqrt(r2),0.))*oc/(1.+r2*${f(q.fall ?? .5)}); }`).join('\n')}
  float F=pow(1.-max(dot(n,-d),0.),5.); float R=clamp(rf+(1.-rf)*F*(fr>.5?.92:(rf>.02?.35:0.)),0.,1.); vec3 hv=normalize(sDir-d); float sp=pow(max(dot(n,hv),0.),me>.5?90.:260.)*sh*(rf>.02?1.:.0); vec3 c=a*L*(1.-me*.92)*(fr>.5?1.-R:1.)+a*em+sSun*sP.x*sp*(me>.5?a:vec3(1.))*(.35+rf);
${o.build.some(b => BUILDS[b.type || b].win) ? `  if(n.y<.5&&p.y>.3&&fract(id)>.2){ vec2 g=vec2((abs(n.x)>.5?p.z:p.x)*1.35,p.y*1.1); vec2 cl=floor(g); float on=step(${f(1 - (o.lights ?? .35))},h1(vec3(cl,floor(p.x/7.)+floor(p.z/7.)*3.))); vec2 e=abs(fract(g)-.5); c+=on*step(e.x,.3)*step(e.y,.27)*${v3(lin(o.lightColor || '#ffcf8a'))}*${f(o.lightPower ?? .9)}*smoothstep(140.,20.,t); }` : ''}
  float fg=1.-exp(-t*fogM*(.45+.55*exp(-max(p.y,0.)*.10))); vec3 fc=sHor+sSun*sP.x*.22*pow(max(dot(d,sDir),0.),5.); C+=thr*mix(c,fc,fg); thr*=(1.-fg)*R*(me>.5?a*1.15:vec3(1.)); if(max(thr.r,max(thr.g,thr.b))<.025) break; o=p+gn*.02; d=reflect(d,n); path+=t; }
 C*=expo; C=(C*(2.51*C+.03))/(C*(2.43*C+.59)+.14); C=pow(clamp(C,0.,1.),vec3(1./2.2)); o_=vec4(C,dep); }` };
}

/** Camera moves, relative to the default frame of the first build. amount 1 = normal */
const MOVES = {
  locked: () => ({}), push: (d, a) => ({ dz: [[0, 0], [d, -.24 * a, 'linear']] }), pull: (d, a) => ({ dz: [[0, -.3 * a], [d, .05, 'linear']] }), track: (d, a) => ({ dx: [[0, -.2 * a], [d, .2 * a, 'linear']] }), crane: (d, a) => ({ dy: [[0, 0], [d, .5 * a, 'sine']], dz: [[0, 0], [d, .08, 'sine']] }),
  orbit: (d, a) => ({ orb: [[0, -16 * a], [d, 16 * a, 'linear']] }), tilt: (d, a) => ({ tilt: [[0, -.55 * a], [d, 0, 'sine']] }), hawk: (d, a) => ({ top: [[0, .15], [d, 1, 'sine']] }), low: (d, a) => ({ low: 1, dz: [[0, 0], [d, -.12 * a, 'linear']] }),
};

function renderWorld(S, L, t, u, val, dur) {
  const gl = S.gl, o = L.world, sky = { ...SKIES[o.sky || 'dusk'], ...(o.light || {}) }; if (!SKIES[o.sky || 'dusk']) throw Error(`Unknown sky "${o.sky}". Use: ${Object.keys(SKIES).join(', ')}`);
  S.worlds = S.worlds || new Map(); const sh = shader(o); let P = S.worlds.get(sh.src); if (!P) { P = S.prog(S.VQ, sh.src); S.worlds.set(sh.src, P); }
  const res = (o.res || 1) * (S.worldRes || 1), w = Math.max(16, Math.round(L.w * S.px * res)), h = Math.max(16, Math.round(L.h * S.px * res)); if (!L._w || L._w.w !== w) L._w = S.fbo(w, h, S.f16); L._t = L._w;
  const first = typeof o.build[0] === 'string' ? { type: o.build[0] } : o.build[0], b0 = BUILDS[first.type], k0 = first.s || 1, at = first.at || [0, 0, 0], sc = (x, i) => x * k0 + at[i]; let eye = (o.eye || b0.eye.map(sc)).slice(), look = (o.look || b0.look.map(sc)).slice(); const D = Math.hypot(eye[0] - look[0], eye[1] - look[1], eye[2] - look[2]), tall = S.H > S.W ? 1 : 0;
  if (tall && !o.eye && !b0.inside) { const q = o.tallBack || 1.45; eye = [eye[0] * q, eye[1], look[2] + (eye[2] - look[2]) * q]; }
  const m = { ...MOVES[o.move || 'push'](dur, o.amount ?? 1), ...(o.cam || {}) }, g = (q, d = 0) => val(q, t, u, d); const F = [look[0] - eye[0], look[1] - eye[1], look[2] - eye[2]], fl = Math.hypot(F[0], F[2]) || 1, fx = F[0] / fl, fz = F[2] / fl; const dz = -g(m.dz) * D, dx = g(m.dx) * D, dy = g(m.dy) * D;
  eye[0] += fx * dz - fz * dx; eye[2] += fz * dz + fx * dx; look[0] += -fz * dx * .8; look[2] += fx * dx * .8; if (b0.inside) { look[0] += fx * dz; look[2] += fz * dz; } eye[1] = Math.max(.25, eye[1] + dy + (F[1] / D) * dz * .35); look[1] += dy * .25 + g(m.tilt) * D * .4; if (m.low) eye[1] = .45;
  if (m.orb) { const a = g(m.orb) * R, X = eye[0] - look[0], Z = eye[2] - look[2]; eye[0] = look[0] + X * Math.cos(a) - Z * Math.sin(a); eye[2] = look[2] + X * Math.sin(a) + Z * Math.cos(a); } if (m.top) { const q = g(m.top); eye[1] += D * 1.15 * q; eye[2] = look[2] + (eye[2] - look[2]) * (1 - .82 * q); look[1] *= 1 - q; }
  for (const [q, i] of [['x', 0], ['y', 1], ['z', 2]]) if (m[q] != null) eye[i] = g(m[q]); for (const [q, i] of [['tx', 0], ['ty', 1], ['tz', 2]]) if (m[q] != null) look[i] = g(m[q]);
  Object.assign(sky, b0.sun || {}, o.light || {}); const back = o.backlight ?? (!b0.lit && ['dawn', 'dusk', 'haze', 'night'].includes(o.sky || 'dusk')); const lens = g(o.lens ?? m.lens, b0.lens || (b0.inside ? 22 : 30)), az = g(sky.az) * R, el = g(sky.el) * R, dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * (back ? -1 : 1)];
  const U = { ro_: eye, ta: look, lens, roll: g(m.roll) * R, ar: L.w / L.h, T: (o.time ?? 0) + t * (o.speed ?? 1), px: 36 / lens / Math.max(w, h), fogM: g(o.fog ?? sky.fog), expo: g(o.exposure, 1), wet: g(o.waves, 1), sTop: lin(sky.top), sHor: lin(sky.hor), sSun: lin(sky.sun), sDir: dir, sP: [g(sky.power), g(sky.amb), g(sky.clouds), sky.disc || 0], sQ: [0, sky.stars || 0, sky.aurora || 0, 0] };
  const signs = o.sign ? [].concat(o.sign) : []; signs.forEach((s, i) => {
    const W = s.w || 8, H = s.h || W * .3; if (!s._t || s.fn || s.live) { const cw = 2048, c = S.raster(cw, Math.round(cw * H / W), 1, x => { const hh = cw * H / W; if (s.bg) { x.fillStyle = s.bg; x.fillRect(0, 0, cw, hh); } if (s.image) { const k = Math.max(cw / s.image.width, hh / s.image.height); x.imageSmoothingQuality = 'high'; x.drawImage(s.image, (cw - s.image.width * k) / 2, 0, s.image.width * k, s.image.height * k); } if (s.fn) s.fn(x, { t: t - (s.at || 0), u, w: cw, h: hh }); if (s.text) { const ls = s.text.split('\n'); let z = hh / ls.length * .82; x.textAlign = 'center'; x.textBaseline = 'middle'; const set = () => { x.font = `${s.style || 'normal'} ${s.weight || 600} ${z}px "${s.font || 'Inter Tight'}"`; x.letterSpacing = (s.tracking ?? -.02) * z + 'px'; }; set(); const mw = Math.max(...ls.map(q => x.measureText(q).width)); if (mw > cw * .96) { z *= cw * .96 / mw; set(); } x.fillStyle = s.color || '#fff'; ls.forEach((q, j) => x.fillText(q, cw / 2, hh * (j + .5) / ls.length)); } }); s._t = S.upload(c, s._t); }
    const p = [g(s.x, 0), g(s.y, 3.2), g(s.z, 0)], on = t < (s.at || 0) ? 0 : val(s.o, t - (s.at || 0), u, 1); Object.assign(U, { ['S' + i]: i, ['sp' + i]: [...p, g(s.ry) * R], ['sz' + i]: [W, H, g(s.glow, 1.15), on], ['sc' + i]: lin(s.light || s.color || '#ffffff').map(q => q * (s.spill ?? (s.image || s.bg || s.fn ? .5 : .3))) }); });
  gl.disable(gl.BLEND); S.bind(L._w); const aa = S.worldAA || o.aa || (S.oh * S.ow < 3e6 ? 2 : 1), nt = Math.max(1, Math.round(w * h * aa * aa / 9e5)), nx = Math.ceil(Math.sqrt(nt * w / h)), ny = Math.ceil(nt / nx);
  const J = aa === 1 ? [[0, 0]] : [...Array(aa * aa)].map((_, i) => [((i % aa) + .5) / aa - .5, (Math.floor(i / aa) + .5) / aa - .5]);
  J.forEach(([jx, jy], j) => { if (j) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, 1 / (j + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); }
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const x0 = Math.floor(w * x / nx), x1 = Math.floor(w * (x + 1) / nx), y0 = Math.floor(h * y / ny), y1 = Math.floor(h * (y + 1) / ny); gl.viewport(x0, y0, x1 - x0, y1 - y0); S.use(P, { ...U, tile: [x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h], jit: [jx * 2 / w, jy * 2 / h] }); signs.forEach((s, i) => S.tex(i, s._t.t)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.flush(); } });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); S.tex(0, S.blank.t); S.bind(S.shotF); return L._t;
}

CMO_ENGINE.world = { SKIES, MATERIALS, BUILDS, GROUNDS, shader, renderWorld };
})();
(() => {
// Real footage inside a film: exact frames from MP4/MOV (H.264, HEVC, AV1, VP9) through WebCodecs,
// anything else the browser can play (WebM, some OGV) through a <video> element.
// openClip(blob, name) -> { width, height, duration, fps, reader() }; reader.at(seconds) -> VideoFrame or <video>, reader.close()

const u32 = (d, o) => d.getUint32(o), str = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
function boxes(d, a, b) { const out = []; while (a + 8 <= b) { let n = u32(d, a), h = 8; const t = str(d, a + 4); if (n === 1) { n = Number(d.getBigUint64(a + 8)); h = 16; } if (n === 0) n = b - a; if (n < h || a + n > b + 8) break; out.push({ t, a: a + h, b: Math.min(b, a + n), s: a }); a += n; } return out; }
const find = (d, box, ...path) => { let c = box; for (const p of path) { c = boxes(d, c.a, c.b).find(x => x.t === p); if (!c) return null; } return c; };

/** Order, times and length from raw sample tables */
function finish({ width, height, rot, codec, desc, ts, n, pts, key, pos, size }) {
  let lo = Infinity; for (const p of pts) lo = Math.min(lo, p); const us = Array.from(pts, p => Math.round((p - lo) / ts * 1e6)), order = us.map((_, i) => i).sort((a, b) => us[a] - us[b]), dur = us[order[n - 1]] / 1e6 + (n > 1 ? (us[order[n - 1]] - us[order[0]]) / 1e6 / (n - 1) : .04);
  return { width, height, rot, codec, desc, n, us, order, key, pos, size, duration: dur, fps: n / dur };
}
/** Fragmented files (moof + mdat pairs), as many stock sites deliver them */
async function fragments(blob, at, d, root, mvex, trak) {
  const id = (b => u32(d, b.a + (d.getUint8(b.a) === 1 ? 20 : 12)))(find(d, trak, 'tkhd')), trex = boxes(d, mvex.a, mvex.b).find(x => x.t === 'trex' && u32(d, x.a + 4) === id), D = trex ? { dur: u32(d, trex.a + 12), size: u32(d, trex.a + 16), flags: u32(d, trex.a + 20) } : { dur: 0, size: 0, flags: 0 }, pts = [], key = [], pos = [], size = []; let clock = 0; at += root.b;
  while (at + 8 <= blob.size) {
    const h = new DataView(await blob.slice(at, at + 16).arrayBuffer()); let n = u32(h, 0); const t = str(h, 4); if (n === 1) n = Number(h.getBigUint64(8)); if (n === 0) n = blob.size - at; if (n < 8) break;
    if (t === 'moof') { const m = new DataView(await blob.slice(at, at + n).arrayBuffer()); for (const traf of boxes(m, 8, n).filter(x => x.t === 'traf')) {
      const B = boxes(m, traf.a, traf.b), hd = B.find(x => x.t === 'tfhd'); if (!hd || u32(m, hd.a + 4) !== id) continue; const F = u32(m, hd.a) & 0xffffff; let o = hd.a + 8, base = at, dd = D.dur, ds = D.size, df = D.flags; if (F & 1) { base = Number(m.getBigUint64(o)); o += 8; } if (F & 2) o += 4; if (F & 8) { dd = u32(m, o); o += 4; } if (F & 16) { ds = u32(m, o); o += 4; } if (F & 32) df = u32(m, o);
      const td = B.find(x => x.t === 'tfdt'); if (td) clock = m.getUint8(td.a) === 1 ? Number(m.getBigUint64(td.a + 4)) : u32(m, td.a + 4); let p = base;
      for (const r of B.filter(x => x.t === 'trun')) { const G = u32(m, r.a) & 0xffffff, c = u32(m, r.a + 4); let q = r.a + 8, first = null; if (G & 1) { p = base + m.getInt32(q); q += 4; } if (G & 4) { first = u32(m, q); q += 4; } for (let i = 0; i < c; i++) { let du = dd, sz = ds, fl = i === 0 && first != null ? first : df, ct = 0; if (G & 256) { du = u32(m, q); q += 4; } if (G & 512) { sz = u32(m, q); q += 4; } if (G & 1024) { fl = u32(m, q); q += 4; } if (G & 2048) { ct = m.getInt32(q); q += 4; } pts.push(clock + ct); key.push(fl & 0x10000 ? 0 : 1); pos.push(p); size.push(sz); p += sz; clock += du; } }
    } } at += n;
  }
  return { n: pts.length, pts, key, pos, size };
}
/** Sample table of the first video track */
async function parse(blob) {
  let at = 0, moov = null; while (at + 8 <= blob.size) { const h = new DataView(await blob.slice(at, at + 16).arrayBuffer()); let n = u32(h, 0); const t = str(h, 4); if (n === 1) n = Number(h.getBigUint64(8)); if (n === 0) n = blob.size - at; if (n < 8) break; if (t === 'moov') { moov = await blob.slice(at, at + n).arrayBuffer(); break; } if (at === 0 && t !== 'ftyp' && t !== 'wide' && t !== 'free' && t !== 'mdat' && t !== 'skip') return null; at += n; }
  if (!moov) return null; const d = new DataView(moov), root = { a: 8, b: moov.byteLength }; const mvex = find(d, root, 'mvex');
  for (const trak of boxes(d, root.a, root.b).filter(x => x.t === 'trak')) {
    const hdlr = find(d, trak, 'mdia', 'hdlr'); if (!hdlr || str(d, hdlr.a + 8) !== 'vide') continue;
    const mdhd = find(d, trak, 'mdia', 'mdhd'), v1 = d.getUint8(mdhd.a) === 1, ts = u32(d, mdhd.a + (v1 ? 20 : 12)), stbl = find(d, trak, 'mdia', 'minf', 'stbl'), g = n => { const b = find(d, stbl, n); return b && b.a; };
    const tkhd = find(d, trak, 'tkhd'), mo = tkhd.a + (d.getUint8(tkhd.a) === 1 ? 52 : 40), rot = Math.round(Math.atan2(d.getInt32(mo + 4), d.getInt32(mo)) * 180 / Math.PI);
    const stsd = find(d, stbl, 'stsd'), e = boxes(d, stsd.a + 8, stsd.b)[0], width = d.getUint16(e.a + 24), height = d.getUint16(e.a + 26), conf = boxes(d, e.a + 78, e.b), hex = (x, n = 2) => x.toString(16).padStart(n, '0'); let codec, desc;
    const c = conf.find(x => ['avcC', 'hvcC', 'av1C', 'vpcC'].includes(x.t)); if (!c) return null; const B = i => d.getUint8(c.a + i);
    if (c.t === 'avcC') { codec = `${e.t}.${hex(B(1))}${hex(B(2))}${hex(B(3))}`; desc = moov.slice(c.a, c.b); }
    else if (c.t === 'hvcC') { const p = B(1), f = u32(d, c.a + 2); let r = 0; for (let i = 0; i < 32; i++) r |= ((f >>> i) & 1) << (31 - i); let con = ''; for (let i = 11; i >= 6; i--) if (B(i) || con) con = '.' + hex(B(i), 1) + con; codec = `${e.t}.${['', 'A', 'B', 'C'][p >> 6]}${p & 31}.${(r >>> 0).toString(16)}.${p & 32 ? 'H' : 'L'}${B(12)}${con}`; desc = moov.slice(c.a, c.b); }
    else if (c.t === 'av1C') { const p = B(1), q = B(2); codec = `av01.${p >> 5}.${String(p & 31).padStart(2, '0')}${q & 128 ? 'H' : 'M'}.${q & 64 ? '10' : '08'}`; }
    else codec = `vp09.${String(B(4)).padStart(2, '0')}.${String(B(5)).padStart(2, '0')}.${String(B(6) >> 4).padStart(2, '0')}`;
    if (mvex) { const S = await fragments(blob, at, d, root, mvex, trak); if (!S || !S.n) return null; return finish({ width, height, rot, codec, desc, ts, ...S }); }
    const z = g('stsz'), n = u32(d, z + 8), same = u32(d, z + 4), size = new Uint32Array(n), pts = new Float64Array(n), pos = new Float64Array(n), key = new Uint8Array(n); for (let i = 0; i < n; i++) size[i] = same || u32(d, z + 12 + i * 4);
    { const o = g('stts'), m = u32(d, o + 4); let i = 0, t = 0; for (let j = 0; j < m; j++) { const c = u32(d, o + 8 + j * 8), dt = u32(d, o + 12 + j * 8); for (let q = 0; q < c && i < n; q++) { pts[i++] = t; t += dt; } } }
    const ct = g('ctts'); if (ct) { const m = u32(d, ct + 4); let i = 0; for (let j = 0; j < m; j++) { const c = u32(d, ct + 8 + j * 8), off = d.getInt32(ct + 12 + j * 8); for (let q = 0; q < c && i < n; q++) pts[i++] += off; } }
    const ss = g('stss'); if (ss) for (let j = 0; j < u32(d, ss + 4); j++) key[u32(d, ss + 8 + j * 4) - 1] = 1; else key.fill(1);
    { const o64 = g('co64'), co = o64 || g('stco'), nc = u32(d, co + 4), sc = g('stsc'), ns = u32(d, sc + 4); let i = 0, r = 0; for (let ch = 1; ch <= nc && i < n; ch++) { while (r + 1 < ns && u32(d, sc + 8 + (r + 1) * 12) <= ch) r++; let p = o64 ? Number(d.getBigUint64(co + 8 + (ch - 1) * 8)) : u32(d, co + 8 + (ch - 1) * 4); for (let q = 0; q < u32(d, sc + 12 + r * 12) && i < n; q++) { pos[i] = p; p += size[i++]; } } }
    return finish({ width, height, rot, codec, desc, ts, n, pts, key, pos, size });
  }
  return null;
}

class Exact { // walks forward through the file, jumps to a key frame only when it must
  constructor(blob, m) { Object.assign(this, { blob, m, q: [], fed: -1, last: -1, run: false }); }
  start(i) { this.stop(); const m = this.m; this.dec = new VideoDecoder({ output: f => { if (this.dec && !this.closed) this.q.push(f); else f.close(); if (this.wake) this.wake(); }, error: e => { this.err = e; if (this.wake) this.wake(); } }); this.dec.configure({ codec: m.codec, codedWidth: m.width, codedHeight: m.height, description: m.desc, optimizeForLatency: false }); this.fed = i; this.last = -1; this.ended = false; this.run = true; }
  stop() { this.q.forEach(f => f.close()); this.q = []; if (this.dec && this.dec.state !== 'closed') this.dec.close(); this.dec = null; this.run = false; }
  async bytes(i) { const m = this.m; if (!this.buf || m.pos[i] < this.b0 || m.pos[i] + m.size[i] > this.b0 + this.buf.byteLength) { const next = this.buf && m.pos[i] >= this.b0 && m.pos[i] <= this.b0 + this.buf.byteLength + 4e6; this.step = !this.blob.remote ? 8e6 : next ? Math.min(8e6, this.step * 2) : 6e5; /* a still far away costs little, a run of frames is read in bigger pieces */ const b0 = m.pos[i], buf = await this.blob.slice(b0, b0 + Math.max(m.size[i], this.step)).arrayBuffer(); this.b0 = b0; this.buf = buf; return new Uint8Array(buf, 0, m.size[i]); /* two shots may read the same clip at once: never trust the shared window after a wait */ } return new Uint8Array(this.buf, m.pos[i] - this.b0, m.size[i]); }
  async at(t) {
    const m = this.m, T = t * 1e6 + 500; let a = 0, b = m.n - 1; while (a < b) { const c = (a + b + 1) >> 1; if (m.us[m.order[c]] <= T) a = c; else b = c - 1; }
    const i = m.order[a], want = m.us[i]; if (this.cur && this.want === want) return this.cur; let k = i; while (k > 0 && !m.key[k]) k--;
    if (!this.run || want <= this.last || k > this.fed || this.ended) this.start(k); this.want = want;
    for (let guard = 0; ; guard++) {
      if (this.err) throw Error('footage: ' + this.err.message); let hit = null; while (this.q.length && this.q[0].timestamp <= want) { const f = this.q.shift(); this.last = f.timestamp; if (f.timestamp === want) { hit = f; break; } f.close(); }
      if (!hit && this.q.length && this.q[0].timestamp > want) hit = this.q.shift(); if (hit) { if (this.cur) this.cur.close(); return this.cur = hit; } if (guard > 4000) throw Error('footage: a frame never arrived');
      if (this.fed < m.n && this.dec.decodeQueueSize < 8) { const j = this.fed++; this.dec.decode(new EncodedVideoChunk({ type: m.key[j] ? 'key' : 'delta', timestamp: m.us[j], data: await this.bytes(j) })); if (this.fed === m.n) { /* never wait here: the chip may need frames we still hold before it can finish */ this.ended = true; const dec = this.dec; this.drained = false; const end = e => { if (this.dec !== dec) return; if (e) this.err = this.err || e; this.drained = true; if (this.wake) this.wake(); }; this.dec.flush().then(() => end(), end); } }
      else { if (this.fed >= m.n && this.drained && !this.q.length) { if (this.cur) return this.cur; throw Error('footage: the file ended early'); } await new Promise(r => { this.wake = r; setTimeout(r, 30); }); this.wake = null; }
    }
  }
  close() { this.closed = true; this.stop(); if (this.cur) this.cur.close(); this.cur = null; }
}
class Seek { // any file the browser plays
  constructor(url) { this.url = url; }
  async at(t) { if (!this.v) { const v = this.v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = this.url; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(Error('footage does not play')); }); } const v = this.v; if (Math.abs(v.currentTime - t) > .004) { await new Promise((ok, no) => { v.onseeked = ok; v.onerror = () => no(Error('footage seek failed')); v.currentTime = t; }); } return v; }
  close() { if (this.v) { this.v.removeAttribute('src'); this.v.load(); this.v = null; } }
}
/** A file on an archive, read in pieces through the local server: only the seconds you use are fetched */
async function remote(url) {
  const get = async (a, b) => { for (let i = 0; ; i++) { try { const r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } }); if (r.status === 206) return r; if (r.status === 200 && a === 0) throw Error('this source does not serve parts of a file: download it with `get`'); throw Error(`source answered ${r.status}`); } catch (e) { if (i > 2 || /does not serve/.test(e.message)) throw e; await new Promise(z => setTimeout(z, 1500 * (i + 1))); } } };
  const h = await get(0, 1024), size = +(h.headers.get('X-Total') || (h.headers.get('Content-Range') || '').split('/')[1]); await h.arrayBuffer(); if (!size) throw Error('unknown file size'); return { size, remote: true, slice: (a, b) => ({ arrayBuffer: async () => { b = Math.min(b, size); const out = new Uint8Array(b - a); for (let p = a; p < b; p += 8e6) out.set(new Uint8Array(await (await get(p, Math.min(b, p + 8e6))).arrayBuffer()), p - a); return out.buffer; } }) };
}
async function openClip(blob, name = 'clip') {
  let m = null; try { m = await parse(blob); } catch { m = null; } if (m && m.rot === 0 && 'VideoDecoder' in globalThis) { try { if ((await VideoDecoder.isConfigSupported({ codec: m.codec, codedWidth: m.width, codedHeight: m.height, description: m.desc })).supported) return { name, width: m.width, height: m.height, duration: m.duration, fps: m.fps, exact: true, reader: () => new Exact(blob, m) }; } catch { } }
  if (blob.remote) throw Error(`"${name}" cannot be read in pieces (codec ${m ? m.codec : 'unknown'}). Download it with get, or pick the MP4 version.`); const url = URL.createObjectURL(blob), v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = url; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(Error(`Footage "${name}" does not play in this browser. Use an MP4 (H.264) or WebM version.`)); }); return { name, width: v.videoWidth, height: v.videoHeight, duration: v.duration, fps: m ? m.fps : 0, exact: false, reader: () => new Seek(url) };
}

/** Black bars baked into an old copy: [x0, y0, x1, y1] of the real picture, 0..1. Cuts only bars that are there in three moments, on both sides, with a hard edge */
async function bars(c) {
  if (c.box) return c.box; c.box = [0, 0, 1, 1]; if (c.duration > 90) return c.box;
  const N = 160, M = 120, cv = new OffscreenCanvas(N, M), x = cv.getContext('2d', { willReadFrequently: true }), col = new Float32Array(N), row = new Float32Array(M), r = c.reader();
  for (const q of [.1, .5, .85]) { x.drawImage(await r.at(c.duration * q), 0, 0, N, M); const d = x.getImageData(0, 0, N, M).data, C = new Float32Array(N), R = new Float32Array(M); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = (j * N + i) * 4, l = Math.max(d[p], d[p + 1], d[p + 2]); C[i] += l / M; R[j] += l / N; } C.forEach((v, i) => col[i] = Math.max(col[i], v)); R.forEach((v, i) => row[i] = Math.max(row[i], v)); }
  if (r.close) r.close();
  const cut = L => { const n = L.length, m = Math.round(n * .22); let a = 0, b = n - 1; while (a < m && L[a] < 16) a++; while (n - 1 - b < m && L[b] < 16) b--; const l = a, r = n - 1 - b; return l < n * .025 || r < n * .025 || l >= m || r >= m || Math.abs(l - r) > n * .05 || L[a + 1] < 34 || L[b - 1] < 34 ? [0, 1] : [(a + 1) / n, b / n]; };
  const [x0, x1] = cut(col), [y0, y1] = cut(row); return c.box = [x0, y0, x1, y1];
}

CMO_ENGINE.footage = { remote, openClip, bars };
})();
(() => {
// Editing real footage from its words and its sound, and borrowing the camera of a reference video.
// Everything here is plain arithmetic: no model to download, no program to install.

const num = s => { const m = String(s).trim().replace(',', '.').split(':').map(Number); return m.reduce((a, b) => a * 60 + b, 0); };
const spread = (text, s, e) => { const w = text.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean), L = w.map(x => x.length + 1.5), T = L.reduce((a, b) => a + b, 0) || 1; let t = s; return w.map((x, i) => { const d = (e - s) * L[i] / T, r = { w: x, s: +t.toFixed(3), e: +(t + d * .94).toFixed(3) }; t += d; return r; }); };

/** Any transcript -> [{w, s, e}] in seconds. Takes SRT, VTT, Whisper JSON, voice.json entries, or the list itself.
 *  SRT and VTT only time whole lines: the words inside are spread by length, so check cuts that fall inside a line. */
function toWords(d) {
  if (typeof d === 'string') { const t = d.replace(/^\uFEFF/, '').replace(/\r/g, ''); if (/^\s*[\[{]/.test(t)) return toWords(JSON.parse(t)); const out = []; for (const b of t.split(/\n{2,}/)) { const l = b.split('\n'), i = l.findIndex(x => x.includes('-->')); if (i < 0) continue; const [a, z] = l[i].split('-->').map(x => num(x.trim().split(/\s/)[0])); out.push(...spread(l.slice(i + 1).join(' '), a, z)); } if (!out.length) throw Error('Transcript not understood: use SRT, VTT or JSON with word times'); return out; }
  if (d.words) return toWords(d.words); if (d.segments) return d.segments.flatMap(s => s.words && s.words.length ? toWords(s.words) : spread(s.text, s.start ?? s.s, s.end ?? s.e));
  if (Array.isArray(d)) return d.map(x => ({ w: String(x.w ?? x.word ?? x.text ?? '').trim(), s: +(x.s ?? x.start), e: +(x.e ?? x.end), ...(x.probability != null || x.p != null ? { p: +(x.probability ?? x.p) } : x.logprob != null ? { p: Math.exp(x.logprob) } : {}) })).filter(x => x.w && x.e >= x.s); throw Error('Transcript not understood');
}

const plain = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}' ]/gu, '');
const FILLERS = { en: ['um', 'uh', 'uhm', 'erm', 'hmm', 'mmm', 'ah'], it: ['ehm', 'eh', 'mmm', 'uhm', 'mh', 'emm'] };
const ENDS = /[.!?\u2026]['"\u2019\u201d\u00bb)]*$/, mid = x => (x.s + x.e) / 2, dB = q => 10 * Math.log10(q + 1e-10);
/** The ear: the level of a recording every 10 ms, its room (floor), its voice (loud), and where a cut may fall. weak: the voice is too near the room to judge anything */
function hearing(buf) {
  const sr = buf.sampleRate, d = buf.getChannelData(0), hop = sr / 100, N = Math.max(1, Math.floor(d.length / hop) - 1), env = new Float32Array(N), P = new Float64Array(N + 1); for (let i = 0; i < N; i++) { let q = 0; const a = Math.round(i * hop), z = Math.min(d.length, Math.round((i + 2) * hop)); for (let j = a; j < z; j++) q += d[j] * d[j]; env[i] = dB(q / (z - a)); P[i + 1] = P[i] + q / (z - a); }
  const o = [...env].sort((a, b) => a - b), floor = o[N * .08 | 0], loud = o[N * .95 | 0], weak = loud - floor < 8, th = Math.max(floor + Math.min(14, (loud - floor) / 2), loud - 36), half = []; for (let i = 0; i + 50 <= N; i += 50) half.push(dB((P[i + 50] - P[i]) / 50)); half.sort((a, b) => a - b); const room = half.length ? half[half.length * .1 | 0] : floor, idx = t => Math.max(0, Math.min(N - 1, Math.round(t * 100)));
  // stretches inside a..b whose level is `ok`; what is shorter than `skip` does not split them: a click is not a word
  const runs = (a, b, ok, least, skip = 6) => { const R = []; let c = null; for (let i = idx(a), z = idx(b - .02); i <= z; i++) if (ok(env[i])) { if (c && i - c[1] <= skip + 1) c[1] = i; else { if (c) R.push(c); c = [i, i]; } } if (c) R.push(c); return R.map(r => [r[0] / 100, r[1] / 100 + .02]).filter(r => r[1] - r[0] >= least); };
  // the silence that belongs to an edge: long, and near the time the transcript gives. None: the lowest instant near it, and no air
  const edge = (t, a, b, side) => { a = Math.max(0, a); b = Math.max(a + .04, b); const r = runs(a, b, e => e < th, .03).map(r => ({ r, v: Math.min(.5, r[1] - r[0]) - Math.abs(r[side] - t) })).sort((x, y) => y.v - x.v)[0]; if (r && r.v > 0) return { t: r.r[side], lim: r.r[1 - side] }; let m = idx(Math.max(a, t - .12)); for (let i = m; i <= idx(Math.min(b, t + .12)); i++) if (env[i] < env[m]) m = i; return { t: m / 100 + .01, lim: m / 100 + .01, tight: true }; };
  const ear = { seconds: d.length / sr, env, floor, room, loud, th, weak, runs,
    on: (x, p) => edge(x.s, Math.max(p ? mid(p) : 0, x.s - .6), Math.min(mid(x), x.s + .35), 1), off: (x, n) => edge(x.e, Math.max(mid(x), x.e - .35), Math.min(n ? mid(n) : 1e9, x.e + .6), 0),
    /** What happens in a pause: dB over the room of a laugh, a gasp, a word nobody wrote. 0 = nothing */
    heard: (a, b) => { const l = Math.max(room + 10, loud - 32), R = b - a > .1 ? runs(a, b, e => e > l, .12, 5) : []; return R.length ? Math.round(Math.max(...R.map(([x, y]) => { let m = -99; for (let i = idx(x); i < idx(y); i++) m = Math.max(m, env[i]); return m; })) - room) : 0; },
    /** Pieces written by hand, moved to the edges of the voice */
    snap: cuts => weak ? cuts : cuts.map((c, i) => { const p = cuts[i - 1], n = cuts[i + 1], a = ear.on({ s: c.from, e: c.from + .7 }, p && c.from - p.to < .6 ? { s: c.from, e: c.from } : null), z = ear.off({ s: c.to - .7, e: c.to }, n && n.from - c.to < .6 ? { s: c.to, e: c.to } : null); return { ...c, from: +Math.max(a.lim, a.t - .12).toFixed(3), to: +Math.min(z.lim, z.t + .18).toFixed(3) }; }),
    /** The quietest steady stretch: the tone of the room, to lay under the joins */
    still: () => { for (const L of [150, 80, 40]) { const C = []; for (let i = 0; i + L <= N; i += 5) C.push([dB((P[i + L] - P[i]) / L), i]); C.sort((a, b) => a[0] - b[0]); for (const [m, i] of C.slice(0, 200)) { if (m > floor + 8) break; const w = [...env.subarray(i, i + L)].sort((a, b) => a - b); if (w[L - 1] > w[L >> 1] + 9.5) continue; let pk = 0; for (let j = Math.round(i * hop), z = Math.round((i + L) * hop); j < z; j++) pk = Math.max(pk, Math.abs(d[j])); if (pk <= .06) return [i / 100, (i + L) / 100]; } } return null; } };
  return ear;
}
/** The sound of a file in the project, for S.talk({ ear }) */
async function hear(root, src, say) { const r = await fetch(root + src); if (!r.ok) throw Error(`hear(): file not found (${r.status}): ${src}`); let b; try { b = await new OfflineAudioContext(1, 48000, 48000).decodeAudioData(await r.arrayBuffer()); } catch { throw Error(src + ' has no sound the browser can read'); } return Object.assign(hearing(b), { say }); }

/** Words -> parts of the source to keep. gap: a pause longer than this is cut; breath: what is left of it, inside a sentence and after its end (60% after the old word, 40% before the new one);
 *  edge: air before the first word and after the last; ear: await S.hear(file), edges taken from the voice and laughs kept; pad: the same air everywhere, as older films had; drop: words to remove;
 *  remove: [[from,to],...] in source seconds; keep: only these ranges. Repeated takes are a judgement: list them in `remove`. The list carries .kept [[from, to, dB]] and .tight [seconds] */
function cutList(words, { gap = .5, pad, breath = [.22, .34], edge = [.12, .4], ear = null, drop = [...FILLERS.en, ...FILLERS.it], remove = [], keep = null, min = .25 } = {}) {
  const bad = new Set(drop.map(plain)), W = words.filter(x => !bad.has(plain(x.w)) && !remove.some(([a, b]) => mid(x) >= a && mid(x) < b) && (!keep || keep.some(([a, b]) => x.s >= a - .02 && x.e <= b + .02))); if (!W.length) throw Error('Nothing left after the cuts');
  const E = ear && !ear.weak ? ear : null, at = new Map(words.map((w, i) => [w, i])), left = new Set(W), near = (x, d) => words[at.get(x) + d], kept = [], tight = [], out = []; let c = null;
  // where a word begins and ends, and how far its air may go: never into a word that was taken away
  const on = x => { const p = near(x, -1); return E ? E.on(x, p) : { t: x.s, lim: p && !left.has(p) ? Math.min(x.s, p.e + .01) : 0 }; }, off = x => { const n = near(x, 1); return E ? E.off(x, n) : { t: x.e, lim: n && !left.has(n) ? Math.max(x.e, n.s - .01) : 1e9 }; };
  for (const x of W) {
    const p = c && c.last; if (p && at.get(x) - at.get(p) === 1) { const a = off(p), b = on(x), P = a.tight || b.tight ? x.s - p.e : b.t - a.t; if (P <= gap) { c.last = x; continue; } const d = E && !remove.some(([q, z]) => q < b.t && z > a.t) ? E.heard(a.t + .06, b.t - .06) : 0; if (d) { kept.push([+a.t.toFixed(2), +b.t.toFixed(2), d]); c.last = x; continue; } }
    const air = p ? breath[ENDS.test(p.w) ? 1 : 0] : 0; if (c) { c.tail = pad ?? air * .6; out.push(c); } c = { first: x, last: x, lead: pad ?? (p ? air * .4 : edge[0]) };
  } c.tail = pad ?? edge[1]; out.push(c);
  const S = out.map(o => { const a = on(o.first), b = off(o.last); if (a.tight) tight.push(+a.t.toFixed(2)); if (b.tight) tight.push(+b.t.toFixed(2)); return { from: Math.max(0, a.lim, a.t - o.lead), to: Math.min(b.lim, b.t + o.tail, ear ? ear.seconds : 1e9) }; });
  for (let i = 1; i < S.length; i++) if (S[i].from < S[i - 1].to) { const m = (S[i].from + S[i - 1].to) / 2; S[i].from = S[i - 1].to = m; }
  if (ear && ear.say) { const m = [ear.weak && 'the voice is less than 8 dB over its room: edges and pauses come from the transcript, a person must listen', kept.length && `pauses kept because something is heard in them (a laugh, a breath, a word nobody wrote): ${kept.map(([a, b, d]) => `${a}-${b} s +${d} dB`).join(', ')}. To cut one, put it in remove`, tight.length && `no silence at ${tight.join(', ')} s: listen to these cuts`].filter(Boolean); if (m.length) ear.say('talk: ' + m.join('; ')); }
  return Object.assign(S.filter(s => s.to - s.from >= min).map(s => ({ from: +s.from.toFixed(3), to: +s.to.toFixed(3) })), { kept, tight });
}
/** Which voice pieces are one take: they touch on the film, or they were one stretch of the recording. Map: piece -> { take, prev, next, whole }. next: the piece that starts where it ends; whole: nothing was cut between them */
function takes(voice) {
  const V = voice.filter(v => v.src).sort((a, b) => (a.at || 0) - (b.at || 0)), M = new Map(V.map((v, i) => [v, { take: i }]));
  for (let i = 1; i < V.length; i++) { const p = V[i - 1], n = V[i]; if (p.src !== n.src || p.to == null) continue; const touch = Math.abs((p.at || 0) + p.to - (p.from || 0) - (n.at || 0)) < .004, whole = Math.abs(p.to - (n.from || 0)) < .002; if (touch || whole) M.get(n).take = M.get(p).take; if (touch) { M.get(p).next = n; M.get(n).prev = p; M.get(p).whole = whole; } } return M;
}

const flatKey = t => plain(String(t)).replace(/[' ]/g, ''), like = (a, b) => { if (a === b) return 1; if (a.length > 3 && b.length > 3 && a.slice(0, 4) === b.slice(0, 4)) return .8; const n = a.length, m = b.length; if (Math.min(n, m) < 3) return 0; let r = [...Array(m + 1).keys()]; for (let i = 1; i <= n; i++) { const q = [i]; for (let j = 1; j <= m; j++) q[j] = Math.min(r[j] + 1, q[j - 1] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = q; } const v = 1 - r[m] / Math.max(n, m); return v >= .72 ? v : 0; };
/** Where a transcript may be lying: [[second, what to go and hear]]. Suspects, not proofs */
async function doubts(words, ear) {
  const D = [], L = words.map(w => w.e - w.s).sort((a, b) => a - b), med = Math.min(.7, L[L.length >> 1] || .3), n = w => flatKey(w.w).length || 1, E = ear && !ear.weak ? ear : null;
  for (const w of words) { const l = w.e - w.s; if (l > 1 || (l > med * 2 && l / n(w) > .14)) D.push([w.s, `"${w.w}" lasts ${l.toFixed(1)} s: a restart or a pause may be hidden in it`]); else if (l < .133 && n(w) > 4) D.push([w.s, `"${w.w}" in ${l.toFixed(2)} s: too short to be said`]); if (w.p != null && w.p < .15) D.push([w.s, `"${w.w}": the transcript itself is not sure`]); if (E && l > .06 && !E.runs(w.s - .08, w.e + .08, e => e > E.th, .03).length) D.push([w.s, `"${w.w}": nothing is heard here`]); }
  if (E) for (const [a, b] of E.runs(0, E.seconds, e => e > E.th, .1, 15)) { let t = a; for (const w of [...words.filter(w => w.e > a - .3 && w.s < b + .3), { s: b + .2, e: b + .2 }]) { if (w.s - .2 - t > .5) D.push([t, `${(w.s - .2 - t).toFixed(1)} s of voice with no words: a take, a laugh or a remark the transcript left out`]); t = Math.max(t, w.e + .2); } }
  const G = [[]]; words.forEach((w, i) => { G[G.length - 1].push(w); if (ENDS.test(w.w) || (words[i + 1] && words[i + 1].s - w.e > .6)) G.push([]); }); for (let i = 1; i < G.length; i++) if (G[i].length > 1 && G[i - 1].length > 1 && [0, 1].every(j => flatKey(G[i][j].w) === flatKey(G[i - 1][j].w))) D.push([G[i][0].s, `two sentences in a row begin with "${G[i][0].w} ${G[i][1].w}": one may be a failed take`]);
  for (let t = 0, z = words.length ? words[words.length - 1].e : 0; t < z; t += 30) { const x = new TextEncoder().encode(words.filter(w => w.s >= t && w.s < t + 30).map(w => w.w).join(' ')); if (x.length < 80) continue; const c = (await new Response(new Blob([x]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()).byteLength; if (x.length / c > 2.4) D.push([t, `the same words again and again until ${Math.round(Math.min(z, t + 30))} s: the transcript may have looped`]); }
  return D.sort((a, b) => a[0] - b[0]).map(([t, m]) => [+t.toFixed(2), m]);
}
/** Every attempt at every sentence. With a script: each line looked for again and again in the transcript. Without: groups of four words that come back within a minute. It lists, a person chooses */
function retakes(words, script = null) {
  const H = words.map(w => flatKey(w.w)), m = H.length;
  if (!script) { const R = []; for (let i = 0; i + 4 <= m; i++) for (let j = i + 4; j + 4 <= m && words[j].s - words[i].s < 60; j++) { let s = 0; for (let q = 0; q < 4; q++) s += like(H[i + q], H[j + q]) > 0; if (s < 3 || !like(H[i], H[j])) continue; const l = R.find(r => Math.abs(j - i - r.gap) < 3 && i - r.i < 5); if (l) { l.i = i; l.n = i + 4 - l.a; } else R.push({ a: i, i, gap: j - i, n: 4 }); } return R.map(r => ({ text: words.slice(r.a, r.a + r.n).map(w => w.w).join(' '), tries: [r.a, r.a + r.gap].map(q => ({ from: words[q].s, to: words[Math.min(m - 1, q + r.n - 1)].e })) })); }
  const all = [].concat(script).flatMap(l => String(l.text ?? l).split(/(?<=[.!?\u2026])\s+|\n+/)).map(t => t.trim()).filter(Boolean).map(text => ({ text, K: text.split(/\s+/).map(flatKey).filter(Boolean), tries: [] })).filter(l => l.K.length > 1), used = new Uint8Array(m);
  const best = l => { const n = l.K.length, S = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)), B = S.map(() => new Uint8Array(m + 1)); let top = 0, I = 0, J = 0; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { if (used[j - 1]) continue; const k = like(l.K[i - 1], H[j - 1]), a = S[i - 1][j - 1] + (k ? 2 * k : -1), b = S[i - 1][j] - .8, c = S[i][j - 1] - .6, v = Math.max(0, a, b, c); S[i][j] = v; B[i][j] = v <= 0 ? 0 : v === a ? 1 : v === b ? 2 : 3; if (v > top) { top = v; I = i; J = j; } }
    const hit = new Set(), to = J - 1; let from = to; while (I > 0 && J > 0 && B[I][J]) { const b = B[I][J]; if (b === 1) { if (like(l.K[I - 1], H[J - 1])) hit.add(I - 1); from = J - 1; I--; J--; } else if (b === 2) I--; else J--; } return { top, hit, from, to, n }; };
  // the line that fits best takes its words first, so that two similar lines do not steal from each other
  for (let turn = 0; turn < all.length * 8; turn++) { let w = null; for (const l of all) { if (l.done) continue; if (!l.b) l.b = best(l); if (l.b.top < Math.max(3, .9 * l.b.n) || l.b.hit.size < Math.max(2, .3 * l.b.n)) { l.done = true; continue; } if (!w || l.b.top / l.b.n > w.b.top / w.b.n) w = l; } if (!w) break; const b = w.b; used.fill(1, b.from, b.to + 1); w.tries.push({ from: words[b.from].s, to: words[b.to].e, got: b.hit.size, of: b.n, complete: b.hit.size >= .9 * b.n && b.hit.has(0) && b.hit.has(b.n - 1) }); for (const l of all) if (l.b && l.b.from <= b.to && l.b.to >= b.from) l.b = null; }
  return all.map(({ text, tries }) => ({ text, tries: tries.sort((a, b) => a.from - b.from) }));
}
/** Time keys for S.clip({ time }): the gesture arrives on the drum. hit: second of the shot where the drum falls; pose: second of the source seen on it; before, after: speed until the rush, and just after the hit.
 *  The speed peaks two frames early, falls to `after`, holds, then goes to `back`. It never runs backwards */
function impact({ hit, pose, from = 0, before = 1, after = .25, peak = Math.max(3, before * 3), back = 1, rise = .35, lead = 1 / 30, fall = .13, hold = .12, rest = .35, dur = hit + 10 } = {}) {
  if (!(hit > 0) || [before, after, peak, back].some(v => !(v >= 0))) throw Error('impact(): hit is a second of the shot after 0, and no speed is below 0');
  const p = Math.max(0, hit - lead), a = Math.max(0, p - rise), b = hit + fall, c = b + hold, d = c + rest, u = (t, x, y) => Math.max(0, Math.min(1, (t - x) / (y - x || 1))), sm = q => q * q * (3 - 2 * q), v = t => t < p ? before + (peak - before) * u(t, a, p) ** 2 : t < c ? peak + (after - peak) * sm(u(t, p, b)) : after + (back - after) * sm(u(t, c, d));
  const K = [[0, 0]], go = t => { const [x, y] = K[K.length - 1]; if (t > x + 1e-6) K.push([t, y + (t - x) * (v(x) + 4 * v((x + t) / 2) + v(t)) / 6]); }; go(a); for (const [x, y] of [[a, p], [p, hit], [hit, b], [b, c], [c, d]]) { const n = Math.max(1, Math.ceil((y - x) * 60)); for (let i = 1; i <= n; i++) go(x + (y - x) * i / n); } go(Math.max(dur, d));
  const at = K.find(q => Math.abs(q[0] - hit) < 1e-5)[1], o = pose == null ? from : pose - at; if (o < -1e-6) throw Error(`impact(): the clip needs ${at.toFixed(2)} s before the pose, it has ${pose} s. Lower before or peak, or bring the hit nearer`); return K.map(([t, s]) => [+t.toFixed(4), +(s + o).toFixed(4), 'linear']);
}

/** Parts -> film clock. words come back on the film's time */
function timeline(cuts, words = [], at = 0) {
  let t = at; const seg = cuts.map(c => { const s = { ...c, at: t }; t += c.to - c.from; return s; }), film = q => { const s = seg.find(x => q >= x.from - 1e-3 && q <= x.to + 1e-3); return s ? s.at + q - s.from : null; };
  return { seg, end: t, dur: t - at, film, source: q => { let s = seg[0]; for (const x of seg) if (q >= x.at - 1e-6) s = x; return Math.min(s.to, s.from + Math.max(0, q - s.at)); }, words: words.map(w => { const a = film((w.s + w.e) / 2); return a == null ? null : { ...w, s: a - (w.e - w.s) / 2, e: a + (w.e - w.s) / 2 }; }).filter(Boolean) };
}

/** The sound author's score on the film's clock. Lines keep their written pauses: the recording is separated between two words.
 *  A line with no recording yet is timed by estimate (2.5 words a second), so the pictures can be cut before a voice is paid for. */
function placeScore(score, vo = {}, have = () => true) {
  const voice = [], words = [], line = {}, todo = [], late = []; let clock = 0;
  for (const l of score.lines || []) { if (!String(l.text || '').trim()) continue;
    const v = vo[l.id], raw = String(l.text).split(/\s+/).filter(Boolean), at = l.at ?? clock, B = (v && v.from) || 0, W = v && v.words && v.words.length ? v.words.map(x => ({ w: x.w, s: x.s - B, e: x.e - B })) : spread(l.text, 0, (v && v.dur) || raw.length / 2.5), gaps = (l.gaps || []).map(([n, s]) => [n, s]).filter(([n, s]) => n > 0 && n < W.length && s > 0).sort((a, b) => a[0] - b[0]);
    const cut = []; let from = 0, k = 0, shift = 0; const mine = []; for (const [n, sec] of [...gaps, [W.length, 0]]) { const last = n >= W.length, to = last ? null : (W[n - 1].e + W[n].s) / 2; cut.push({ from, to, at: at + from + shift }); for (; k < n; k++) mine.push({ w: W[k].w, s: at + W[k].s + shift, e: at + W[k].e + shift }); if (!last) { from = to; shift += Math.max(0, sec - (W[n].s - W[n - 1].e)); } }
    const end = mine[mine.length - 1].e; line[l.id] = { at, end, words: mine, emotion: l.emotion, intent: l.intent, estimated: !v }; words.push(...mine); if (at < clock - .02 && voice.length + todo.length) late.push(l.id); clock = end + (l.after ?? .35);
    if (v) for (const c of cut) voice.push({ src: 'voice/' + v.file, at: c.at, from: c.from + B, ...(c.to == null ? { to: Math.min(W[W.length - 1].e + (l.tail ?? .35) + B, v.to ?? 1e9), trim: true } : { to: c.to + B }), gain: l.gain, cut: true }); else todo.push(l.id);
  }
  const sfx = [], beds = []; for (const x of score.sfx || []) { const src = `assets/sound/${x.id}.mp3`; if (!have(src)) { todo.push(x.id); continue; } if (x.loop) beds.push({ src, at: x.at || 0, to: x.to, gain: x.gain }); else for (const at of [].concat(x.at)) sfx.push({ at, src, gain: x.gain, peak: x.peak }); }
  const M = score.music, ms = M && `assets/sound/${M.id || 'music'}.mp3`; return { voice, words, line, sfx, beds, music: M && have(ms) ? { src: ms, gain: M.gain, silence: M.silence, loop: false } : M && M.style ? (({ id, prompt, seconds, plan, instrumental, ...m }) => m)(M) : null, end: clock, todo, late };
}

/** One performance of the whole script, cut into its lines: the words of a transcript are matched to the words of voice/score.json. Returns the entries of voice/voice.json */
function sliceTake(score, heard, file) {
  const key = t => String(t).toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, ''), H = heard.filter(x => key(x.w)), want = []; for (const l of score.lines) for (const w of String(l.text).split(/\s+/).filter(x => key(x))) want.push({ id: l.id, w });
  const n = want.length, m = H.length, D = Array.from({ length: n + 1 }, (_, i) => { const r = new Float32Array(m + 1); r[0] = i; return r; }); for (let j = 1; j <= m; j++) D[0][j] = j; const c = (i, j) => { const a = key(want[i - 1].w), b = key(H[j - 1].w); return a === b ? 0 : a[0] === b[0] ? .6 : 1; }; for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + c(i, j), D[i - 1][j] + 1, D[i][j - 1] + 1);
  for (let i = n, j = m; i > 0;) { if (j > 0 && Math.abs(D[i][j] - D[i - 1][j - 1] - c(i, j)) < 1e-3) { want[i - 1].h = H[j - 1]; want[i - 1].ok = c(i, j) === 0; i--; j--; } else if (j > 0 && Math.abs(D[i][j] - D[i][j - 1] - 1) < 1e-3) j--; else i--; }
  const wrong = want.filter(x => !x.ok).map(x => `${x.id}: "${x.w}" was heard as "${x.h ? x.h.w : 'nothing'}"`); want.forEach((x, i) => { if (!x.h) { const p = want[i - 1] && want[i - 1].h, q = want.slice(i + 1).find(y => y.h); const s = p ? p.e : 0, e = q ? q.h.s : s + .3; x.h = { s, e: Math.max(e, s + .05) }; } });
  const lines = score.lines.map(l => { const W = want.filter(x => x.id === l.id); return { id: l.id, file, text: l.text, words: W.map(x => ({ w: x.w, s: x.h.s, e: x.h.e })) }; }); lines.forEach((l, i) => { const a = i ? lines[i - 1].words.at(-1).e : 0, b = l.words[0].s, z = l.words.at(-1).e, q = lines[i + 1] ? lines[i + 1].words[0].s : z + .6; l.from = +Math.max(a, b - Math.min(.12, (b - a) / 2)).toFixed(3); l.to = +(z + Math.min(.4, (q - z) * .7)).toFixed(3); l.dur = +(z - l.from).toFixed(3); });
  return { lines, wrong };
}

/** Moves the cuts between the lines of a take into the real silence of the sound: transcripts are off by a tenth of a second. Returns the lines with no silence before them */
function snapLines(buf, lines) {
  const sr = buf.sampleRate, d = buf.getChannelData(0), hop = Math.round(sr * .01), db = i => { let s = 0; for (let j = i * hop; j < (i + 1) * hop && j < d.length; j++) s += d[j] * d[j]; return 10 * Math.log10(s / hop + 1e-9); }, tight = [];
  for (let k = 1; k < lines.length; k++) {
    const A = lines[k - 1], B = lines[k], p = A.words[A.words.length - 1], q = B.words[0], i0 = Math.round((p.s + (p.e - p.s) * .4) * 100), i1 = Math.round(Math.min(q.e, q.s + .25) * 100), E = []; for (let i = i0; i <= i1; i++) E.push(db(i)); const th = Math.max(-52, Math.min(...E) + 6); let best = [0, 0], c = null; E.forEach((e, i) => { if (e <= th) { c = c || [i, i]; c[1] = i + 1; if (c[1] - c[0] > best[1] - best[0]) best = [...c]; } else c = null; });
    const a = (i0 + best[0]) / 100, b = (i0 + best[1]) / 100, len = b - a; if (len < .08) tight.push(B.id); p.e = Math.max(p.s + .05, Math.min(p.e, a + .02)); q.s = Math.max(q.s, b); if (q.e < q.s + .05) q.e = q.s + .05; A.to = +(a + Math.min(.3, len * .6)).toFixed(3); B.from = +(b - Math.min(.05, len * .3)).toFixed(3); A.dur = +(p.e - A.from).toFixed(3); B.dur = +(B.words[B.words.length - 1].e - B.from).toFixed(3);
  }
  return tight;
}

/** Speech and pauses from loudness alone. Works on any language, needs no transcript */
function findSpeech(buf, { gap = .45, min = .2 } = {}) {
  const sr = buf.sampleRate, hop = Math.round(sr * .02), chs = [...Array(buf.numberOfChannels)].map((_, i) => buf.getChannelData(i)), N = Math.floor(buf.length / hop), e = new Float32Array(N); for (let i = 0; i < N; i++) { let s = 0; for (const a of chs) for (let j = i * hop; j < (i + 1) * hop; j++) s += a[j] * a[j]; e[i] = 10 * Math.log10(s / hop / chs.length + 1e-9); }
  const o = [...e].sort((a, b) => a - b), floor = o[N * .1 | 0], loud = o[N * .95 | 0], th = Math.max(floor + Math.min(10, (loud - floor) * .35), loud - 38), speech = []; let c = null; for (let i = 0; i < N; i++) if (e[i] > th) { const t = i * .02; if (c && t - c[1] <= gap) c[1] = t + .02; else { if (c) speech.push(c); c = [t, t + .02]; } } if (c) speech.push(c);
  return { floor: Math.round(floor), loud: Math.round(loud), threshold: Math.round(th), speech: speech.filter(([a, b]) => b - a >= min).map(p => p.map(x => +x.toFixed(2))), envelope: e };
}
/** Offset in seconds between two recordings of the same moment (second camera, separate microphone): b starts `offset` after a */
function syncOffset(a, b, max = 30) {
  const rise = e => { const r = new Float32Array(e.length); for (let i = 1; i < e.length; i++) r[i] = Math.max(0, e[i] - e[i - 1]); const m = r.reduce((x, y) => x + y, 0) / r.length; return r.map(x => x - m); }, A = rise(findSpeech(a).envelope), B = rise(findSpeech(b).envelope), L = Math.round(max / .02), R = []; for (let k = -L; k <= L; k++) { let s = 0, n = 0; for (let i = Math.max(0, k); i < Math.min(A.length, B.length + k); i++) { s += A[i] * B[i - k]; n++; } R.push(n > 100 ? s / Math.sqrt(n) : -1e9); }
  let i = 0; for (let j = 0; j < R.length; j++) if (R[j] > R[i]) i = j; const rest = R.filter((x, j) => Math.abs(j - i) > 15 && x > -1e8).sort((x, y) => y - x)[0] || 1; return { offset: +((i - L) * .02).toFixed(2), confidence: +(R[i] / Math.max(1e-6, rest)).toFixed(2) };
}

// ---- the camera of a reference video -------------------------------------------------
const half = (g, w, h) => { const W = w >> 1, H = h >> 1, o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * 2 * w + x * 2; o[y * W + x] = (g[i] + g[i + 1] + g[i + w] + g[i + w + 1]) / 4; } return [o, W, H]; };
const solve = (A, b) => { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-9) return null; for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; } return x; };
/** Zoom, roll and shift that carry picture a onto picture b, ignoring what moves on its own. Units: share of the width */
function globalMotion(a, b, w, h) {
  const P = [[a, b, w, h]]; while (P[P.length - 1][2] > 50) { const [g, q, W, H] = P[P.length - 1], [x, m, n] = half(g, W, H), [y] = half(q, W, H); P.push([x, y, m, n]); } let p = [0, 0, 0, 0], left = null, cx = .5, cy = .5; // p: zoom-1, roll, tx, ty (shares of width)
  for (let l = P.length - 1; l >= 0; l--) { const [A, B, W, H] = P[l]; for (let it = 0; it < 7; it++) {
    const M = [...Array(4)].map(() => [0, 0, 0, 0]), v = [0, 0, 0, 0], R = []; const rows = []; for (let y = 1; y < H - 1; y += 1) for (let x = 1; x < W - 1; x += 1) { const X = x / W - .5, Y = (y - H / 2) / W, qx = x + (p[0] * X - p[1] * Y + p[2]) * W, qy = y + (p[1] * X + p[0] * Y + p[3]) * W; if (qx < 1 || qy < 1 || qx > W - 3 || qy > H - 3) continue; const ix = qx | 0, iy = qy | 0, fx = qx - ix, fy = qy - iy, i = iy * W + ix, S = (d) => (B[i + d] * (1 - fx) + B[i + d + 1] * fx) * (1 - fy) + (B[i + d + W] * (1 - fx) + B[i + d + W + 1] * fx) * fy, r = S(0) - A[y * W + x], gx = (S(1) - S(-1)) / 2 * W, gy = (S(W) - S(-W)) / 2 * W; rows.push([gx * X + gy * Y, -gx * Y + gy * X, gx, gy, r, X, Y]); R.push(Math.abs(r)); }
    if (rows.length < 60) break; const s = R.sort((x, y) => x - y)[R.length >> 1] * 2.5 + .6; for (const g of rows) { const u = g[4] / (s * 2.2), k = Math.abs(u) < 1 ? (1 - u * u) ** 2 : 0; if (!k) continue; for (let i = 0; i < 4; i++) { v[i] -= k * g[i] * g[4]; for (let j = 0; j < 4; j++) M[i][j] += k * g[i] * g[j]; } } for (let i = 0; i < 4; i++) M[i][i] += 1e-3 * M[i][i] + 1e-6; const d = solve(M, v); if (!d) break; p = p.map((x, i) => x + d[i]); if (l === 0 && it === 6) left = rows;
    if (Math.max(...d.map(Math.abs)) < 2e-5) { if (l === 0) left = rows; break; } } if (l === 0 && !left) left = null; }
  if (left) { let s = 0, x = 0, y = 0; for (const g of left) { const m = Math.max(0, Math.abs(g[4]) - 6); s += m; x += m * (g[5] + .5); y += m * (g[6] * w / h + .5); } if (s / left.length > .15) { cx = x / s; cy = y / s; } else cx = null; } return { zoom: 1 + p[0], roll: p[1], x: p[2], y: p[3], subject: cx == null ? null : [cx, cy] };
}
const label = (z, x, y, r, d) => { const a = []; if (Math.abs(Math.log(z)) / d > .012) a.push(z > 1 ? 'push in' : 'pull out'); if (Math.abs(x) / d > .012) a.push(x > 0 ? 'move left' : 'move right'); if (Math.abs(y) / d > .012) a.push(y > 0 ? 'move up' : 'move down'); if (Math.abs(r) / d > .01) a.push('roll'); return a.join(' + ') || 'locked'; };
/** Reads the camera, shot by shot, from a <video>. cuts: seconds where the picture changes */
async function readCamera(v, { from = 0, to, fps = 12, cuts = [] } = {}) {
  to = Math.min(to || v.duration, v.duration); const w = 160, h = Math.round(160 * v.videoHeight / v.videoWidth / 2) * 2, c = new OffscreenCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true }), E = [from, ...cuts.filter(q => q > from && q < to), to], shots = [], grey = async t => { await new Promise(r => { let n = 0; const f = () => { if (!n++) r(); }; v.addEventListener('seeked', f, { once: true }); v.currentTime = t; setTimeout(f, 4000); }); x.drawImage(v, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return g; };
  for (let i = 0; i + 1 < E.length; i++) { const a = E[i] + (i ? .06 : 0), b = E[i + 1] - .06; if (b - a < .25) continue; let prev = await grey(a), z = 1, X = 0, Y = 0, R = 0, sub = null; const keys = [[0, 0, 0, 1, 0]], subject = []; for (let t = a + 1 / fps; t < b; t += 1 / fps) { const g = await grey(t), m = globalMotion(prev, g, w, h); prev = g; X = X * m.zoom + m.x; Y = Y * m.zoom + m.y; z *= m.zoom; R += m.roll; keys.push([+(t - a).toFixed(3), +X.toFixed(4), +Y.toFixed(4), +z.toFixed(4), +(R * 180 / Math.PI).toFixed(2)]); if (m.subject) { sub = sub ? sub.map((q, j) => q + (m.subject[j] - q) * .12) : m.subject; } if (sub) subject.push([+(t - a).toFixed(3), +sub[0].toFixed(3), +sub[1].toFixed(3)]); }
    shots.push({ from: +a.toFixed(2), to: +b.toFixed(2), move: label(z, X, Y, R, b - a), keys, subject }); } return { width: v.videoWidth, height: v.videoHeight, shots };
}
/** A measured camera -> camera values for a shot of any length. amount scales the move, smooth removes hand jitter (0 keeps it) */
function borrowCamera(shot, dur, { W = 1920, amount = 1, smooth = .5 } = {}) {
  let K = shot.keys; const last = K[K.length - 1][0] || 1; if (smooth) { const n = Math.max(1, Math.round(K.length * smooth * .3)); K = K.map((q, i) => [q[0], ...[1, 2, 3, 4].map(j => { const r = Math.min(n, i, K.length - 1 - i); let s = 0; for (let d = -r; d <= r; d++) s += K[i + d][j]; return s / (2 * r + 1); })]); }
  const ch = (j, f) => K.map(q => [q[0] / last * dur, f(q[j], q), 'linear']); return { x: ch(1, (x, q) => -x * W * amount / q[3]), y: ch(2, (y, q) => -y * W * amount / q[3]), zoom: ch(3, z => 1 + (z - 1) * amount), roll: ch(4, r => r * amount) };
}
// the straightest path that keeps every point within `slack` of the crop on either side: a string pulled between two walls, then rounded over .3 s on each side. One place that holds them all: it never moves
const string = (P, j, tol, a, b) => {
  const lo = P.map(p => Math.max(a, Math.min(b, p[j] - tol))), hi = P.map(p => Math.max(a, Math.min(b, p[j] + tol))), L = Math.max(...lo), H = Math.min(...hi), early = P.filter(p => p[0] <= P[0][0] + .5), m = early.reduce((s, p) => s + p[j], 0) / early.length; if (L <= H) return P.map(() => Math.max(L, Math.min(H, m)));
  const x = P.map((p, i) => Math.max(lo[i], Math.min(hi[i], m))), n = x.length, fit = (i, v) => Math.max(lo[i], Math.min(hi[i], v)); for (let k = 0; k < 6000; k++) { let d = 0; for (let i = 1; i < n; i++) { const v = fit(i, i === n - 1 ? x[i - 1] : (x[i - 1] + x[i + 1]) / 2); d = Math.max(d, Math.abs(v - x[i])); x[i] = v; } if (d < 1e-6) break; }
  const r = Math.round(.3 / Math.max(.01, P[1][0] - P[0][0])); return x.map((_, i) => { let s = 0, w = 0; for (let q = -r; q <= r; q++) { const g = r + 1 - Math.abs(q); s += g * x[Math.max(0, Math.min(n - 1, i + q))]; w += g; } return s / w; });
};
/** Keeps a moving subject in a narrower frame without nervous pans: holds still inside the dead zone, then eases over. taut: true knows the whole path in advance, so it is never late; crop: the share of the source width that is seen */
function followFocus(subject, { dead = .09, ease = 'inOut', dur = .7, start = [.5, .5], taut = false, crop = .32, slack = .16 } = {}) {
  if (!subject || !subject.length) return start;
  if (taut && subject.length > 1) { const t0 = subject[0][0], z = subject[subject.length - 1][0], n = Math.max(2, Math.min(240, Math.ceil((z - t0) / .1) + 1)), P = [...Array(n)].map((_, i) => { const t = t0 + (z - t0) * i / (n - 1); let k = 1; while (k < subject.length - 1 && subject[k][0] < t) k++; const [a, b] = [subject[k - 1], subject[k]], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0] || 1))); return [t, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }), X = string(P, 1, slack * crop, crop / 2, 1 - crop / 2), Y = string(P, 2, slack, 0, 1), still = X.every(v => v === X[0]) && Y.every(v => v === Y[0]); return still ? [[0, [+X[0].toFixed(4), +Y[0].toFixed(4)]]] : P.map((p, i) => [+p[0].toFixed(3), [+X[i].toFixed(4), +Y[i].toFixed(4)], 'linear']); } let c = [subject[0][1], subject[0][2]], busy = 0; const K = [[0, [...c]]]; for (const [t, x, y] of subject) if (t >= busy && (Math.abs(x - c[0]) > dead || Math.abs(y - c[1]) > dead * 1.6)) { K.push([t, [...c]]); c = [x, y]; busy = t + dur; K.push([busy, [...c], ease]); } return K;
}

CMO_ENGINE.edit = { toWords, FILLERS, hearing, hear, cutList, takes, doubts, retakes, impact, timeline, placeScore, sliceTake, snapLines, findSpeech, syncOffset, globalMotion, readCamera, borrowCamera, followFocus };
})();
(() => {
// Effects on a whole shot, before its grade: every kind of blur, light, signal, lens, matter, space, marks. All written here, nothing to license.
// A shot takes fx: [{ type, amount, at:[x,y], size, soft, angle, side, color, from, to, in, out, words }]. Positions are 0..1 from the top left corner.
// amount is 0..1, a number or keyframes. Words stay sharp above the effect unless words:true. The same effects make transitions: in: { type:'melt', fx:{...} } and in: { type:'reveal', fx:{...} }

const HEAD = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T,H; uniform vec2 px,at,size; uniform float A,amt,t,soft,ang,p1,p2,p3,lodk; uniform vec3 c0,c1; uniform int side;
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n1(p)*.5+n1(p*2.1+3.)*.27+n1(p*4.3+7.)*.15+n1(p*8.7+1.)*.08; }
vec4 S(vec2 u,float l){ return textureLod(T,vec2(u.x,1.-u.y),l); } vec4 S(vec2 u){ return S(u,0.); }
float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); } vec2 Q(vec2 u){ return (u-.5)*vec2(A,1.); } vec2 U(vec2 q){ return q/vec2(A,1.)+.5; }
vec4 G(vec2 u,float r,float hot){ if(r*lodk<.7) return S(u); float l=max(0.,log2(r*lodk*.36)); vec4 s=vec4(0.); float w=0.; for(int i=0;i<44;i++){ float f=(float(i)+.5)/44.,a=float(i)*2.39996,q=sqrt(f)*r; vec4 c=S(u+vec2(cos(a)/A,sin(a))*q,l); float k=1.+hot*pow(max(0.,lum(c.rgb)-.45),2.)*22.; s+=c*k; w+=k; } return s/w; }
float ell(vec2 u){ return length((u-at)*vec2(A,1.)/max(size,vec2(.001))); }
`;
// p: defaults. mip: the source needs its smaller copies. mask: writes how much of the shot is visible in alpha (for reveal)
const F = (group, body, p = {}, o = {}) => ({ group, body, p, ...o }), mip = { mip: true };
const FX = {
  // blurs. radius: share of the picture height
  'blur': F('blur', 'o=G(v,p1*amt,p2);', { radius: .03, hot: .3 }, mip),
  'blur-circle': F('blur', 'float m=smoothstep(1.,1.+soft*2.5,ell(v)); if(p3>0.) m=1.-m; o=G(v,p1*amt*m,p2);', { radius: .03, hot: .3, invert: 0, size: [.32, .32], soft: .35 }, { mip: true, at: true }),
  'blur-half': F('blur', 'float d=side==0?p3-v.x:side==1?v.x-(1.-p3):side==2?p3-v.y:v.y-(1.-p3); o=G(v,p1*amt*smoothstep(-soft*.25,soft*.25+.0005,d),p2);', { radius: .03, hot: .2, cut: .5, soft: .3, side: 'left' }, mip),
  'blur-band': F('blur', 'vec2 q=(v-at)*vec2(A,1.); float d=abs(q.x*sin(ang)+q.y*cos(ang)); o=G(v,p1*amt*smoothstep(size.y,size.y+soft+.001,d),p2);', { radius: .025, hot: .5, size: [1, .1], soft: .3 }, { mip: true, at: true }),
  'blur-cinema': F('blur', 'float e=ell(v),m=smoothstep(1.,1.+soft*3.,e); float far=smoothstep(at.y+size.y*.9,at.y-size.y*1.3,v.y); o=G(v,p1*amt*m*(.55+.45*max(far,smoothstep(1.4,3.,e))),p2); float w=smoothstep(.5,1.5,length((v-at)*vec2(A,1.))); o.rgb*=1.-.22*amt*w;', { radius: .034, hot: 1, size: [.26, .42], soft: .5 }, { mip: true, at: true }),
  'blur-edges': F('blur', 'float d=length(Q(v)/vec2(A,1.))*1.42; o=G(v,p1*amt*smoothstep(p3,1.05,d),p2);', { radius: .03, hot: .2, clear: .45 }, mip),
  'blur-zoom': F('blur', 'vec4 s=vec4(0.); float w=0.,j=h1(v/px); vec2 d=at-v; for(int i=0;i<30;i++){ float f=(float(i)+j)/30.; float k=1.-f*.6; s+=S(v+d*f*p1*amt,1.)*k; w+=k; } o=s/w;', { strength: .28 }, { mip: true, at: true }),
  'blur-spin': F('blur', 'vec4 s=vec4(0.); float j=h1(v/px); vec2 q=(v-at)*vec2(A,1.); for(int i=0;i<30;i++){ float a=((float(i)+j)/30.-.5)*p1*amt; float c=cos(a),n=sin(a); s+=S(at+mat2(c,n,-n,c)*q/vec2(A,1.),1.); } o=s/30.;', { turn: .5 }, { mip: true, at: true }),
  'blur-motion': F('blur', 'vec4 s=vec4(0.); float j=h1(v/px); vec2 d=vec2(cos(ang)/A,sin(ang))*p1*amt; for(int i=0;i<30;i++) s+=S(v+d*((float(i)+j)/30.-.5),1.); o=s/30.;', { length: .16 }, mip),
  'blur-frost': F('blur', 'vec2 q=vec2(n1(v*vec2(A,1.)*140.),n1(v*vec2(A,1.)*140.+9.))-.5; o=G(v+q*p1*amt*.9,p1*amt,0.); o.rgb=mix(o.rgb,vec3(1.),.1*amt);', { radius: .03 }, mip),
  'blur-box': F('blur', 'vec2 d=abs((v-at)*vec2(A,1.))-size*.5; float m=1.-smoothstep(-.004,.004+soft*.05,max(d.x,d.y)); o=mix(S(v),G(v,p1,0.),m*amt);', { radius: .04, size: [.3, .2], soft: .1 }, { mip: true, at: true }),
  'blur-fill': F('blur', 'vec2 q=(v-at)/max(p2,.05)+.5; bool in_=all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.))); vec4 b=G(U(Q(v)*.82),p1,0.); b.rgb*=.72; o=mix(S(v),in_?S(q):b,amt);', { radius: .05, inner: .72 }, { mip: true, at: true }),
  'dream': F('blur', 'vec4 c=S(v),b=G(v,p1,.6); vec3 s=1.-(1.-c.rgb)*(1.-b.rgb*.75); o=vec4(mix(c.rgb,mix(s,b.rgb,.25),amt),c.a);', { radius: .03 }, mip),
  // light
  'streak': F('light', 'vec4 c=S(v); vec3 s=vec3(0.); for(int i=-16;i<=16;i++){ float f=float(i)/16.; vec3 q=S(v+vec2(f*p1,0.),3.).rgb; s+=q*smoothstep(p2,1.,lum(q))*(1.-abs(f)); } s=1.-exp(-s*.11); o=vec4(c.rgb+s*c0*amt*(1.-c.rgb)*.85,c.a);', { length: .4, thresh: .72, color: '#6fa8ff' }, mip),
  'rays': F('light', 'vec4 c=S(v); vec3 s=vec3(0.); float j=h1(v/px),k=1.; vec2 d=(at-v); for(int i=0;i<36;i++){ vec3 q=S(v+d*(float(i)+j)/36.*p1,2.).rgb; s+=q*smoothstep(p2,1.,lum(q))*k; k*=.955; } s=1.-exp(-s/36.*2.4); o=vec4(c.rgb+s*c0*amt*(1.-c.rgb)*.85,c.a);', { length: .9, thresh: .6, color: '#ffe2b8' }, { mip: true, at: true }),
  'leak': F('light', 'vec4 c=S(v); vec2 q=v+vec2(t*.09,0.); float a=fb(vec2(q.x*1.3-t*.35,q.y*.9+t*.1)),e=side==0?1.-v.x:side==1?v.x:side==2?1.-v.y:v.y; float m=smoothstep(.35,1.1,a*.75+e*.7)*amt; vec3 l=mix(c0,c1,smoothstep(.2,.9,a)); o=vec4(1.-(1.-c.rgb)*(1.-l*m*1.05),max(c.a,m));', { color: '#ff5a1f', color2: '#ffd98a', side: 'right' }),
  'glint': F('light', 'vec4 c=S(v); float x=(v.x-.5)*A*cos(ang)+(v.y-.5)*sin(ang); float g=exp(-pow((x-mix(-A*.7,A*.7,p1))/.07,2.)); o=vec4(c.rgb+c.rgb*g*amt*1.5+g*amt*.07,c.a);', { pos: [[0, 0], [1.1, 1]], angle: 20 }),
  'spotlight': F('light', 'float m=1.-smoothstep(1.,1.+soft*2.,ell(v)); vec4 c=S(v); o=vec4(c.rgb*mix(1.,mix(p1,1.08,m),amt),c.a);', { dark: .22, size: [.3, .3], soft: .5 }, { at: true }),
  'exposed': F('light', 'vec4 c=G(v,.01*amt,1.); o=vec4(mix(c.rgb,1.-pow(1.-clamp(c.rgb,0.,1.),vec3(1.+5.*amt)),amt)+amt*amt*.35,c.a);', {}, mip),
  'hotspot': F('light', 'vec4 c=S(v),b=G(v,p1*(.4+amt),.8); float th=mix(.9,-.1,amt*amt),m=smoothstep(th,th+.32,lum(b.rgb)+amt*.12); vec3 r=1.-(1.-c.rgb)*(1.-b.rgb*amt*.6); o=vec4(mix(r,c0,clamp(m*min(1.,amt*2.2),0.,1.)),c.a);', { radius: .05, color: '#ffffff' }, mip),
  'burst': F('light', 'vec4 c=S(v); vec2 q=(v-at)*vec2(A,1.); float r=length(q),a=atan(q.y,q.x)/6.28319+.5,s=0.; for(int j=0;j<3;j++){ float f=float(j),n=floor(p2*(.6+.4*f)),i=floor(a*n),h=h1(vec2(i,f*7.+1.)),w=abs(fract(a*n)-.5)*6.28319/n*r,z=t-h*.22,R=z*p1*(.45+h1(vec2(i,f+3.))),e=p3*(.25+h); s+=step(0.,z)*step(.4,h1(vec2(i,f+11.)))*(1.-smoothstep(R-.01,R,r))*smoothstep(R-e,R,r)*(1.-smoothstep(.0009,.0036,w))*exp(-max(0.,z)*1.7); } s+=exp(-r*8.)*exp(-t*8.)*.9; o=vec4(1.-(1.-c.rgb)*(1.-min(s,1.)*c0*amt),c.a);', { speed: 1.5, count: 150, length: .26, color: '#fff2d8' }, { at: true, peek: .34 }),
  // signal
  'rgb-split': F('signal', 'vec2 d=vec2(cos(ang)/A,sin(ang))*p1*amt; vec4 c=S(v); o=vec4(S(v+d).r,c.g,S(v-d).b,c.a);', { shift: .012 }),
  'glitch': F('signal', 'float k=floor(t*14.); vec2 u=v; float r=floor(v.y*mix(9.,34.,h1(vec2(k,3.)))); float on=step(1.-.5*amt,h1(vec2(r,k))); u.x+=on*(h1(vec2(r,k+5.))-.5)*.34*p1*amt; float b=step(1.-.16*amt,h1(vec2(floor(v.x*7.),floor(v.y*12.)+k*3.))); u+=b*(vec2(h1(vec2(k,1.)),h1(vec2(k,2.)))-.5)*.16*p1; vec2 d=vec2(.014*p1*amt*(.4+on),0.); vec4 c=S(u); o=vec4(S(u+d).r,c.g,S(u-d).b,c.a);', { strength: 1 }),
  'vhs': F('signal', 'float y=v.y,k=floor(t*30.); float w=(n1(vec2(y*90.,t*40.))-.5)*.0035+(y>.955?(n1(vec2(y*220.,k))-.5)*.12:0.); float tr=smoothstep(.025,0.,abs(y-fract(-t*.13)))*(h1(vec2(floor(y*260.),k))-.35)*.06; vec2 u=v+vec2(w+tr,0.)*amt; vec4 c=S(u); vec3 b=vec3(0.); for(int i=0;i<7;i++) b+=S(u+vec2(float(i)*.0032-.004,0.),1.).rgb; b/=7.; vec3 r=vec3(lum(c.rgb))+(b-lum(b)); r=r*.93+.045; r+=(h1(vec2(floor(v.x/px.x/3.),floor(v.y/px.y/2.))+k)-.5)*.16; r*=.9+.1*sin(v.y*1500.); r=mix(vec3(lum(r)),r,1.25)*vec3(1.05,.98,1.02); o=vec4(mix(c.rgb,r,amt),c.a);', {}, mip),
  'crt': F('signal', 'vec2 q=Q(v); q*=1.+.07*amt*dot(q,q); vec2 u=U(q); vec4 c=S(u); vec3 g=S(u,2.5).rgb; float l=.62+.38*sin(u.y*p1*6.2832); vec3 m=.8+.2*cos(6.2832*(u.x/px.x/3.+vec3(0.,.333,.667))); vec3 r=(c.rgb*l*m*1.45+g*.22); float e=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); o=vec4(mix(c.rgb,r*e,amt),c.a);', { lines: 270 }, mip),
  'pixelate': F('signal', 'float n=mix(1./px.y,p1,sqrt(amt)); vec2 g=vec2(n*A,n); vec2 u=(floor(v*g)+.5)/g; o=S(u,max(0.,log2(1./(n*px.y))-1.));', { rows: 28 }, mip),
  'mosaic-box': F('signal', 'vec2 d=abs((v-at)*vec2(A,1.))-size*.5; float m=step(max(d.x,d.y),0.); vec2 g=vec2(p1*A,p1); o=mix(S(v),S((floor(v*g)+.5)/g,4.),m*step(.5,amt));', { rows: 34, size: [.3, .2] }, { mip: true, at: true }),
  'ascii': F('signal', 'float n=p1; vec2 g=vec2(n*A*1.7,n),c=floor(v*g),f=fract(v*g); float l=pow(clamp(lum(S((c+.5)/g,3.).rgb)*1.25,0.,1.),.8); vec2 q=abs(f-.5); float d=1.; if(l>.12) d=length(q)-.1; if(l>.26) d=max(q.y-.07,q.x-.32); if(l>.42) d=min(max(q.y-.07,q.x-.34),max(q.x-.09,q.y-.34)); if(l>.58) d=min(abs(q.x-q.y)-.09,max(q.x-.08,q.y-.4)); if(l>.76) d=max(max(q.x-.4,q.y-.42),.1-min(abs(q.x-.2),abs(q.y-.2))); float m=1.-smoothstep(-.03,.05,d); vec4 s=S(v); vec3 k=mix(c1,c0*(.45+.75*l),l>.12?m:0.); o=vec4(mix(s.rgb,k,amt),s.a);', { rows: 62, color: '#33ff66', color2: '#000000' }, mip),
  'dither': F('signal', 'float n=p1; vec2 g=vec2(n*A,n),c=floor(v*g); ivec2 i=ivec2(mod(c,4.)); int k=i.x+i.y*4; float b[16]=float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); vec4 s=S(v); float l=lum(S((c+.5)/g,1.).rgb); o=vec4(mix(s.rgb,mix(c1,c0,step((b[k]+.5)/16.,l*1.05)),amt),s.a);', { rows: 300, color: '#f2efe6', color2: '#141414' }, mip),
  'smear': F('signal', 'vec2 d=vec2(cos(ang),sin(ang))*vec2(1./A,1.); vec4 c=S(v); vec4 b=c; for(int i=1;i<40;i++){ vec4 q=S(v-d*float(i)*p1*amt/40.); if(lum(q.rgb)>max(p2,lum(b.rgb))) b=mix(q,b,float(i)/60.); } o=mix(c,b,step(p2*.6,lum(b.rgb)));', { length: .3, thresh: .45, angle: 90 }),
  'pixel-sort': F('signal', 'vec2 d=vec2(cos(ang)/A,sin(ang)); float ln=floor(dot(v*vec2(A,1.),vec2(-sin(ang),cos(ang)))*360.),th=p2+(h1(vec2(ln,2.))-.5)*.14,st=p1*amt*(.3+.7*h1(vec2(ln,1.)))/22.; vec4 s=S(v); vec3 r=s.rgb; if(lum(s.rgb)>th){ float a=0.,b=0.; bool ga=true,gb=true; vec3 lo=s.rgb,hi=s.rgb; for(int i=1;i<=22;i++){ float f=float(i)*st; if(ga){ vec3 c=S(v-d*f,1.).rgb; if(lum(c)<th) ga=false; else { a=f; if(lum(c)<lum(lo)) lo=c; if(lum(c)>lum(hi)) hi=c; } } if(gb){ vec3 c=S(v+d*f,1.).rgb; if(lum(c)<th) gb=false; else { b=f; if(lum(c)<lum(lo)) lo=c; if(lum(c)>lum(hi)) hi=c; } } } r=mix(hi,lo,a/max(a+b,1e-5)); } o=vec4(mix(s.rgb,r,smoothstep(0.,.12,amt)),s.a);', { length: .5, thresh: .3, angle: 90 }, mip),
  'mosaic': F('signal', 'vec2 g=vec2(floor(p1*A+.5),p1),i=floor(v*g); float k=h1(i+p2); if(h1(i+p2+5.)>.45){ g*=2.; i=floor(v*g); k=h1(i+p2+9.); if(h1(i+p2+2.)>.6){ g*=2.; i=floor(v*g); k=h1(i+p2+17.); } } vec4 s=S(v),b=S((i+.5)/g,max(0.,log2(1./(g.y*px.y))-.5)); o=k<amt*1.02?b:s;', { rows: 9, seed: 3 }, mip),
  'one-framers': F('signal', 'float k=floor(t*24.+.01); vec4 c=S(v); vec3 r=c.rgb; if(k==0.) r=1.-r; else if(k==2.) r=S((v-at)/2.7+at).rgb; else if(k==3.) r=vec3(smoothstep(.36,.46,lum(S(v,1.5).rgb))); else if(k==5.) r=1.-vec3(lum(S((v-at)/1.6+at).rgb)); o=vec4(mix(c.rgb,r,step(.05,amt)),c.a);', {}, { mip: true, at: true, peek: .14 }),
  // cut-outs by light: they need a subject clearly lighter or darker than what is behind it
  'silhouette': F('cut-out', 'float l=lum(S(v,1.5).rgb); float m=smoothstep(p1-soft*.12,p1+soft*.12+.002,l); if(p2>0.) m=1.-m; vec4 c=S(v); o=vec4(mix(c.rgb,mix(c1,c0,m),amt),c.a);', { cut: .42, invert: 0, color: '#ffffff', color2: '#000000', soft: .2 }, mip),
  'outline': F('cut-out', 'vec2 e=px*p1; float a=lum(S(v+vec2(-e.x,-e.y),1.).rgb),b=lum(S(v+vec2(0.,-e.y),1.).rgb),c=lum(S(v+vec2(e.x,-e.y),1.).rgb),d=lum(S(v+vec2(-e.x,0.),1.).rgb),f=lum(S(v+vec2(e.x,0.),1.).rgb),g=lum(S(v+vec2(-e.x,e.y),1.).rgb),h=lum(S(v+vec2(0.,e.y),1.).rgb),i=lum(S(v+e,1.).rgb); float s=length(vec2(c+2.*f+i-a-2.*d-g,g+2.*h+i-a-2.*b-c)); s=smoothstep(.12,.55,s); vec4 k=S(v); o=vec4(mix(k.rgb,mix(k.rgb*p2,c0,s),amt),k.a);', { width: 2.2, keep: .12, color: '#ffffff' }, mip),
  'posterize': F('cut-out', 'vec4 c=S(v,1.); vec3 q=floor(c.rgb*p1+.5)/p1; o=vec4(mix(S(v).rgb,q,amt),c.a);', { steps: 4 }, mip),
  // lens
  'bulge': F('lens', 'vec2 q=(v-at)*vec2(A,1.); float r=length(q)/size.y; float k=r<1.?mix(1.,mix(1.,r*r*(3.-2.*r)*.7+.3,1.),p1*amt):1.; o=S(at+q*k/vec2(A,1.));', { strength: .8, size: [.5, .5] }, { at: true }),
  'barrel': F('lens', 'vec2 q=Q(v); float r=dot(q,q); q*=(1.+p1*amt*r)/(1.+p1*amt*.25*(p1>0.?A*A*.7:0.)); vec2 u=U(q); o=S(1.-abs(1.-mod(u,2.)));', { bend: .9 }),
  'aberration': F('lens', 'vec2 d=(v-.5)*dot(Q(v),Q(v))*p1*amt; vec4 c=S(v); vec3 r=vec3(0.),w=vec3(0.); for(int i=0;i<9;i++){ float f=float(i)/8.; vec3 k=clamp(vec3(1.-abs(f)*2.,1.-abs(f-.5)*2.,1.-abs(f-1.)*2.),0.,1.); r+=S(v+d*(f-.5)*2.).rgb*k; w+=k; } o=vec4(r/w,c.a);', { strength: .06 }),
  'shake': F('lens', 'float k=t*p2; vec2 d=vec2(n1(vec2(k,1.)),n1(vec2(k,7.)))-.5; float r=(n1(vec2(k,13.))-.5)*.05*amt; vec2 q=Q(v)*(1.-.07*amt*p1); q=mat2(cos(r),-sin(r),sin(r),cos(r))*q+d*.06*p1*amt; o=S(U(q));', { strength: 1, speed: 13 }),
  'pulse': F('lens', 'vec2 q=(v-at)/(1.+p1*amt); o=S(at+q);', { grow: .07 }, { at: true }),
  'loupe': F('lens', 'vec2 q=(v-at)*vec2(A,1.); float r=length(q)/size.y; vec4 c=S(v); if(r<1.){ float k=mix(1.,1./p1,amt); k*=1.+.25*r*r*r*amt; c=S(at+q*k/vec2(A,1.)); c.rgb+=smoothstep(.9,1.,r)*.25*amt; } else c.rgb*=1.-.45*amt*exp(-(r-1.)*9.); float e=smoothstep(.035,.02,abs(r-1.)); c.rgb=mix(c.rgb,c0,e*amt); o=c;', { times: 2.2, size: [.24, .24], color: '#ffffff' }, { at: true }),
  // matter
  'dust': F('matter', 'vec4 c=S(v); float k=floor(t*12.); float s=0.; for(int i=0;i<3;i++){ float f=float(i); float x=h1(vec2(k,f+2.)); s+=step(.55,h1(vec2(k,f+9.)))*smoothstep(.0011,0.,abs(v.x-x-(n1(vec2(v.y*3.,k))-.5)*.01))*.5*step(h1(vec2(k,f+20.))*.6,n1(vec2(v.y*2.,f+k))); } vec2 w=v*vec2(A,1.)*70.,g=floor(w); float d=0.; if(h1(g+k*3.1)>.9986){ vec2 q=fract(w)-.5-(vec2(h1(g+k+5.),h1(g+k+8.))-.5)*.5; float an=h1(g+2.)*6.28,R=mix(.06,.26,pow(h1(g+k+17.),3.)); q=mat2(cos(an),-sin(an),sin(an),cos(an))*q; q.y*=1.+3.*h1(g+11.); R*=.6+.8*n1(q*24.+g); d=smoothstep(R,R*.5,length(q)); } vec3 r=c.rgb+(s+d*.8)*mix(1.,-1.,step(.5,h1(vec2(k,31.)))); r*=1.+(h1(vec2(k,40.))-.5)*.07; o=vec4(mix(c.rgb,r,amt),c.a);', {}),
  'grit': F('matter', 'vec4 c=S(v); float k=floor(t*24.); float g=h1(floor(v/px/p2)+k*7.)+h1(floor(v/px/p2/1.7)+k*3.)-1.; o=vec4(c.rgb+g*p1*amt,c.a);', { strength: .22, grain: 1.6 }),
  'paper': F('matter', 'vec4 c=S(v); vec2 q=v*vec2(A,1.); float f=fb(q*vec2(60.,190.))*.5+fb(q*210.)*.5; float w=fb(q*5.); vec3 r=c.rgb*(.86+.26*f)*(.94+.1*w)*mix(vec3(1.),c0,.6); o=vec4(mix(c.rgb,r,amt),c.a);', { color: '#f6efe0' }),
  'halftone': F('matter', 'vec2 q=v*vec2(A,1.)*p1; float cs=cos(ang),sn=sin(ang); q=mat2(cs,sn,-sn,cs)*q; vec2 i=floor(q)+.5,w=mat2(cs,-sn,sn,cs)*i/p1/vec2(A,1.); vec4 c=S(v); float l=lum(S(w,2.5).rgb); float d=length(q-i)-sqrt(clamp(1.08-l,0.,1.))*.7; o=vec4(mix(c.rgb,mix(c1,c0,smoothstep(-.09,.09,d)),amt),c.a);', { rows: 110, angle: 45, color: '#f7f2e6', color2: '#17130f' }, mip),
  'burn': F('matter', 'vec2 q=mat2(.8,-.6,.6,.8)*(v*vec2(A,1.)*3.2); q+=.9*(vec2(fb(q*1.6+9.3),fb(q*1.6+31.7))-.5); float n=fb(q+p1),e=n-mix(1.02,-.12,1.-amt); float m=smoothstep(0.,.02,e); vec4 c=S(v); vec3 f=mix(vec3(.05,.01,0.),mix(c0,c1,smoothstep(.018,.0,e)),smoothstep(.06,.012,e)); o=vec4(mix(c.rgb,f*1.3,smoothstep(.07,.015,e)*step(.002,amt)),m);', { seed: 4, color: '#ff5b12', color2: '#ffe9b0' }, { mask: true }),
  'ink': F('matter', 'vec2 q=(v-at)*vec2(A,1.); float r=length(q),n=fb(q*3.4+vec2(p1,0.))*.5+fb(q*11.+n1(q*3.)*2.)*.22; float d=r+n*.75-mix(1.9,-.1,amt); float m=1.-smoothstep(-.02,.05,d); vec4 c=S(v); o=vec4(mix(c.rgb,c0,smoothstep(-.13,.02,d)*step(.002,amt)*.75),m);', { seed: 2, color: '#1b1f6b' }, { at: true, mask: true }),
  'tear': F('matter', 'float y=mix(-.12,1.12,amt),e=(fb(vec2(v.x*7.*A,p1))-.5)*.1+(n1(vec2(v.x*90.*A,p1))-.5)*.012; float d=(1.-v.y)-(1.-y)-e; float s=v.y-y-e; float m=smoothstep(-.001,.001,s); vec4 c=S(v); float w=smoothstep(.022+.012*n1(vec2(v.x*40.,3.)),.018,s); o=vec4(mix(c.rgb,c0,w*step(.002,amt)),m);', { seed: 5, color: '#fbf8f1' }, { mask: true }),
  'balls': F('matter', 'vec2 g=vec2(p1*A,p1),f=v*g,c=(floor(f)+.5)/g,q=fract(f)-.5; float r=mix(.76,.47,smoothstep(0.,.55,amt)),d=length(q)/r; vec4 s=S(v),b=S(c,max(0.,log2(1./(p1*px.y))-1.)); vec3 N=vec3(q/r,sqrt(max(0.,1.-d*d))); float l=.3+.8*max(0.,dot(N,normalize(vec3(-.45,-.6,.65)))),h=pow(max(0.,dot(N,normalize(vec3(-.3,-.42,.86)))),36.)*.55; vec3 k=(b.rgb*l*1.12+h*(.15+lum(b.rgb)))*(1.-smoothstep(.94,1.02,d)); o=vec4(mix(s.rgb,k,smoothstep(0.,.3,amt)),s.a);', { rows: 26 }, mip),
  'minimax': F('matter', 'vec3 b=S(v).rgb; float L=lum(b); for(int i=0;i<72;i++){ float f=(float(i)+.5)/72.,a=float(i)*2.39996; vec3 c=S(v+vec2(cos(a)/A,sin(a))*sqrt(f)*p1*amt,1.).rgb; float l=lum(c); if(p2>0.?l<L:l>L){ L=l; b=c; } } o=vec4(b,S(v).a);', { radius: .05, dark: 0 }, mip),
  'scribble': F('mark', 'vec4 c=S(v); float k=floor(t*12.),s=0.; for(int j=0;j<8;j++){ float f=float(j); if(f>=p1) break; float y=.12+.78*(f+.5)/p1+(h1(vec2(f,p2))-.5)*.07,x0=.06+.26*h1(vec2(f,p2+4.)),x1=x0+.34+.36*h1(vec2(f,p2+8.)),X=v.x*A+(v.y-y)*.55,w=52.+26.*h1(vec2(f,p2+2.)); float E[2]; for(int m=0;m<2;m++){ float x=X+float(m)*.0015; E[m]=(sin(x*w+f*3.)*.6+sin(x*w*1.63+n1(vec2(x*5.,f))*5.)*.4)*(.006+.045*pow(n1(vec2(x*7.,f+p2)),2.))+(n1(vec2(x*2.3,f+30.))-.5)*.05; } float D=(E[1]-E[0])/.0015,d=abs(v.y-y-E[0]-(h1(vec2(f,k))-.5)*.007)/sqrt(1.+D*D),wd=.0016+.0022*n1(vec2(X*16.,f+k)); s=max(s,(1.-smoothstep(wd,wd+.0022,d))*step(x0,v.x)*step(v.x,min(x1,x0+(t*p3-f*.05)*(x1-x0)))*step(.2,n1(vec2(X*4.,f+60.)))); } o=vec4(1.-(1.-c.rgb)*(1.-s*c0*smoothstep(0.,.35,amt)*.94),c.a);', { lines: 5, seed: 3, speed: 3, color: '#ffffff' }, { peek: .8 }),
  'lift-out': F('cut-out', 'vec4 c=S(v); float l=lum(S(v,1.).rgb),e=p2>0.?l-(1.-p1):p1-l,n=clamp((fb(v*vec2(A,1.)*24.)-.25)*2.,0.,1.); float m=smoothstep(0.,.09,e-amt*amt*.12)*smoothstep(amt*1.16-.16,amt*1.16,n); o=vec4(c.rgb,m);', { cut: .4, light: 0 }, { mip: true, mask: true }),
  // space
  'stretch-wipe': F('space', 'vec2 u=v; float L=1.-amt; if(side==1) u.x=min(u.x,L); else if(side==0) u.x=max(u.x,amt); else if(side==3) u.y=min(u.y,L); else u.y=max(u.y,amt); o=S(u);', { side: 'right' }),
  'ripple': F('space', 'vec2 q=(v-at)*vec2(A,1.); float r=length(q),w=t*p2; float a=sin((r-w)*42.)*exp(-abs(r-w)*7.)*exp(-t*.5); o=S(v+normalize(q+1e-5)/vec2(A,1.)*a*.03*p1*amt); o.rgb+=a*.12*amt;', { strength: 1, speed: .55 }, { at: true }),
  'heat': F('space', 'vec2 d=vec2(fb(vec2(v.x*9.,v.y*14.+t*1.7))-.5,fb(vec2(v.x*11.+5.,v.y*12.+t*2.1))-.5)*.022*p1*amt*smoothstep(p2-.25,p2+.4,v.y); o=S(v+d);', { strength: 1, above: .3 }),
  'underwater': F('space', 'vec2 d=vec2(sin(v.y*11.+t*1.3)+sin(v.y*23.-t*.9)*.5,cos(v.x*13.+t*1.1))*.0045*amt; vec4 c=S(v+d,.6*amt); float k=pow(1.-abs(fb(v*vec2(A,1.)*4.+vec2(t*.18,t*.12))-.5)*2.,9.); vec3 r=c.rgb*mix(vec3(1.),c0,.75)+k*.22*(1.-v.y)*c0; o=vec4(mix(c.rgb,r,amt),c.a);', { color: '#6fc6d6' }, mip),
  'fluted': F('space', 'float x=fract(v.x*p1*A),k=(x-.5); o=S(vec2(v.x-k/(p1*A)*1.9*amt,v.y),1.2*amt); o.rgb*=1.-.28*amt*pow(abs(k)*2.,5.);', { ribs: 16 }, mip),
  'slices': F('space', 'float i=side<2?floor(v.y*p1):floor(v.x*p1); float s=mod(i,2.)*2.-1.; float d=s*(.35+.65*h1(vec2(i,3.)))*amt; vec2 u=v+(side<2?vec2(d,0.):vec2(0.,d)); vec2 b=step(vec2(0.),u)*step(u,vec2(1.)); o=S(u); o.a*=b.x*b.y; o.rgb*=b.x*b.y;', { count: 9, side: 'left' }, { mask: true }),
  'tiles': F('space', 'float n=mix(1.,p1,amt); vec2 q=(v-.5)*n+.5; float r=floor(q.y); q.x+=mod(r,2.)*p2*t*amt; o=S(fract(q),max(0.,log2(n)));', { count: 3, drift: .1 }, mip),
  'swirl': F('space', 'vec2 q=(v-at)*vec2(A,1.); float r=length(q)/size.y,a=p1*amt*pow(max(0.,1.-r),2.); float c=cos(a),s=sin(a); o=S(at+mat2(c,s,-s,c)*q/vec2(A,1.));', { turn: 5, size: [.9, .9] }, { at: true }),
  'tunnel': F('space', 'vec2 q=(v-at)*vec2(A,1.); float r=log(length(q)+1e-4),s=log(p1); float k=floor((r-r*0.+t*p2)/s+1.); vec4 c=S(v); float z=mod(r+t*p2,s); vec2 u=at+normalize(q)*exp(z-s)*.5/vec2(A,1.)*1.9; o=mix(c,S(u,1.),amt);', { step: 2.2, speed: .7 }, { mip: true, at: true }),
  'stretch': F('space', 'float d=side<2?abs(v.x-p1):abs(v.y-p1); float m=side==0?step(v.x,p1):side==1?step(p1,v.x):side==2?step(v.y,p1):step(p1,v.y); vec2 u=side<2?vec2(p1,v.y):vec2(v.x,p1); o=mix(S(v),S(u),m*step(d,amt*1.02));', { line: .5, side: 'right' }),
  // marks
  'detect': F('mark', 'vec2 q=abs((v-at)*vec2(A,1.)),b=size*.5; float w=.0028,l=.045; float e=max(q.x-b.x,q.y-b.y); float on=step(abs(e),w)*(step(b.x-l,q.x)*step(q.x,b.x+w)+step(b.y-l,q.y)*step(q.y,b.y+w)); float thin=step(abs(e),w*.35); vec4 c=S(v); o=vec4(mix(c.rgb,c0,clamp(on+thin*.7,0.,1.)*amt),c.a);', { size: [.3, .3], color: '#ff6a1a' }, { at: true }),
  'redact': F('mark', 'vec2 d=(v-at)*vec2(A,1.)/size+.5; float m=step(0.,d.x)*step(d.x,amt)*step(0.,d.y)*step(d.y,1.); vec4 c=S(v); o=vec4(mix(c.rgb,c0,m),c.a);', { size: [.3, .06], color: '#0b0b0c' }, { at: true }),
  // time that must remember the frames before
  'echo': F('time', 'vec4 c=S(v); vec4 p=texture(H,vec2(v.x,1.-v.y)); vec3 q=p.rgb*p1; o=vec4(mix(c.rgb,p2>0.?min(c.rgb,1.-(1.-p.rgb)*p1):max(c.rgb,q),amt),c.a);', { keep: .9, dark: 0 }, { hist: true }),
  'ghost': F('time', 'vec4 c=S(v); vec4 p=texture(H,vec2(v.x,1.-v.y)); o=vec4(mix(c.rgb,p.rgb,p1*amt),c.a);', { keep: .82 }, { hist: true }),
};
/** Time effects that need no picture: the clock of the shot itself */
const CLOCK = { 'stutter': { group: 'time', p: { fps: 8 } }, 'freeze': { group: 'time', p: { at: 1, hold: .5 } } };
const FX_NAMES = [...Object.keys(FX), ...Object.keys(CLOCK)];
const SIDE = { left: 0, right: 1, top: 2, bottom: 3 };

/** The seconds a shot shows when it stutters or freezes. t: seconds since the shot began */
function clock(s, t) { for (const f of s.fx || []) { if (!f) continue; if (f.type === 'freeze') { const a = f.at ?? 1, d = f.hold ?? .5; if (t > a) t = t < a + d ? a : t - d; } else if (f.type === 'stutter' && t >= (f.from || 0) && t < (f.to ?? 1e9)) { const n = f.fps || 8; t = Math.floor(t * n + 1e-6) / n; } } return t; }

/** Runs the chain on S.shotF and leaves the result there. extra: the effect of a transition */
function applyFx(S, s, t, extra, first, { val, hex }) {
  const gl = S.gl, u = t / s.dur, list = [...(s.fx || []).filter(f => f && !CLOCK[f.type]), ...(extra ? [extra] : [])]; let done = false;
  for (const f of list) {
    const D = FX[f.type]; if (!D) throw Error(`Unknown effect "${f.type}" in shot "${s.id}". Use: ${FX_NAMES.join(', ')}`); const a = f._live ? f._t0 || 0 : f.from ?? 0, b = f.to ?? s.dur; if (!f._live && (t < a || t > b)) continue;
    let amt = f._live ? f._live : val(f.amount, t, u, 1); if (!f._live) { if (f.in) amt *= Math.min(1, (t - a) / f.in); if (f.out) amt *= Math.min(1, Math.max(0, (b - t) / f.out)); } if (!(amt > .0005) && !D.mask) continue; amt = Math.min(1, Math.max(0, amt));
    if (!S.fxA) { const mk = () => { const w = S.ow, h = S.oh, x = gl.createTexture(), n = Math.floor(Math.log2(Math.max(w, h))) + 1; gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, n, gl.RGBA8, w, h); for (const [p, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, q); const F = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, F); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return { f: F, t: x, w, h }; }; S.fxA = mk(); }
    const P = S.P['fx:' + f.type] || (S.P['fx:' + f.type] = S.prog(S.VQ, HEAD + 'void main(){ ' + D.body + ' }')); gl.disable(gl.BLEND);
    // the source: a copy of the shot with its smaller versions
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.shotF.f); S.tex(0, S.fxA.t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, S.ow, S.oh); if (D.mip) gl.generateMipmap(gl.TEXTURE_2D);
    const keys = Object.keys(D.p).filter(q => !['size', 'soft', 'side', 'color', 'color2', 'angle'].includes(q)), g = q => val(f[q] ?? D.p[q], t - a, u, 0), pt = (q, d) => { const w = f[q] ?? D.p[q] ?? d; return typeof w === 'function' ? w(t, u) : Array.isArray(w) && Array.isArray(w[0]) ? val(w, t - a, u) : typeof w === 'number' ? [w, w] : w; };
    if (D.hist) { S.hist = S.hist || {}; if (!S.hist[s.id] || S.hist[s.id].T > t) { const h = S.hist[s.id] || { ...S.fbo(S.ow, S.oh) }; S.hist[s.id] = h; h.T = t; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.shotF.f); S.tex(1, h.t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, S.ow, S.oh); } S.tex(1, S.hist[s.id].t); }
    S.bind(S.shotF); S.tex(0, S.fxA.t); S.use(P, { T: 0, H: 1, px: [1 / S.ow, 1 / S.oh], A: S.W / S.H, lodk: S.oh, amt, t: t - a, at: pt('at', [.5, .5]), size: pt('size', [.3, .3]), soft: val(f.soft ?? D.p.soft, t - a, u, .3), ang: val(f.angle ?? D.p.angle, t - a, u, 0) * Math.PI / 180, p1: +g(keys[0]) || 0, p2: +g(keys[1]) || 0, p3: +g(keys[2]) || 0, side: SIDE[f.side || D.p.side || 'left'] ?? 0, c0: hex(f.color || D.p.color || '#fff'), c1: hex(f.color2 || D.p.color2 || '#000') }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); done = true;
    if (D.hist && first) { const h = S.hist[s.id]; h.T = t; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.shotF.f); S.tex(1, h.t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, S.ow, S.oh); }
  }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return done;
}
const isMask = f => !!(f && FX[f.type] && FX[f.type].mask);

CMO_ENGINE.fx = { FX, CLOCK, FX_NAMES, clock, applyFx, isMask };
})();
(() => {
// The gaffer's second lighting, masks.json: soft shapes that take light away from what steals the eye and give it to who counts. Under the look, over the footage, never over the words.
// A mask: { shape:'ellipse'|'gradient'|'box'|'path'|'all', at:[x,y] or [[second,[x,y]],..], size:[half width, half height], side, reach, soft, angle, points, invert, but:{shape..}, only:'lights'|'mids'|'darks'|'skin'|'warm'|'cool'|[lo,hi]|{hue:[from,to],out:true} (one colour of the wheel, in degrees: [345,15] is red; out = everything but that colour, so do:{sat:-1} leaves one colour alive), amount, do:{ light, contrast, sat, warm, lights, darks }, why }
// Positions are 0..1 from the top left corner, sizes are shares of the picture HEIGHT, light is in stops (1 = twice the light). A fixed "at" rides with the camera and the pan of the shot; it is read at the middle of the shot unless "read" gives another second.
const SHAPES = ['ellipse', 'gradient', 'box', 'path', 'all'], KEYS = { lights: [.58, 1.1, .16], mids: [.24, .62, .14], darks: [-.1, .3, .14], skin: 1, warm: 2, cool: 3 }, DOES = ['light', 'contrast', 'sat', 'warm', 'lights', 'darks'];
const FRAME = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080], '4:5': [1080, 1350] }, MAX = 8, PTS = 72, SIDE = { left: 0, right: 1, top: 2, bottom: 3 }, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const maskRow = (P, id) => ((P && P.shots) || []).find(r => r.shot === id) || null;
/** A shot without masks in film.js takes those of the plan */
function planMasks(film, P) { for (const s of film.shots) { const r = !s.overlay && maskRow(P, s.id); if (r && !s.masks && r.masks && r.masks.length) { s.masks = r.masks.map(m => ({ ...m })); s._maskPlanned = true; s._maskFrom = FRAME[P.format || '16:9'] || FRAME['16:9']; } } }

const FM = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec2 px; uniform float A,seed; uniform int n,show; uniform vec4 Ma[8],Mb[8],Mc[8],Md[8],Ke[8],Ba[8],Bb[8]; uniform vec2 Pt[72]; uniform vec4 Po[8];
vec4 S(vec2 u,float l){ return textureLod(T,vec2(u.x,1.-u.y),l); } float lum(vec3 c){ return dot(c,vec3(.2126,.7152,.0722)); }
float h1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ss(float a,float b,float x){ float t=clamp((x-a)/max(b-a,1e-4),0.,1.); return t*t*t*(t*(t*6.-15.)+10.); }
float poly(vec2 p,int a,int c){ float d=1e9,s=1.; for(int i=0;i<c;i++){ vec2 q=Pt[a+i]*vec2(A,1.),r=Pt[a+(i+c-1)%c]*vec2(A,1.),e=r-q,w=p-q,b=w-e*clamp(dot(w,e)/max(dot(e,e),1e-6),0.,1.); d=min(d,dot(b,b)); bvec3 k=bvec3(p.y>=q.y,p.y<r.y,e.x*w.y>e.y*w.x); if(all(k)||all(not(k))) s=-s; } return s*sqrt(d); }
vec2 V; float form(vec4 a,vec4 b,vec2 po){ int k=int(b.x+.5); float c=cos(b.z),s=sin(b.z),f=b.y; mat2 R=mat2(c,-s,s,c); vec2 q=R*((V-a.xy)*vec2(A,1.));
  if(k==1) return 1.-ss(1.-f*.7,1.+f*1.8,length(q/max(a.zw,vec2(.002))));
  if(k==2){ vec2 g=R*((V-.5)*vec2(A,1.))/vec2(A,1.)+.5; int d=int(b.w+.5); float x=d==0?g.x:d==1?1.-g.x:d==2?g.y:1.-g.y; return 1.-ss(a.z-f*.5,a.z+f*.5,x); }
  if(k==3){ vec2 d=abs(q)-a.zw; return 1.-ss(-f*.14,f*.34+.002,length(max(d,0.))+min(max(d.x,d.y),0.)); }
  if(k==4) return 1.-ss(-f*.12,f*.3+.002,poly(V*vec2(A,1.),int(po.x+.5),int(po.y+.5)));
  return 1.; }
float mask(int i,vec2 at){ V=at; float m=form(Ma[i],Mb[i],Po[i].xy); if(Md[i].z>.5) m=1.-m; if(Bb[i].x>.5) m*=1.-form(Ba[i],Bb[i],Po[i].zw); return m; }
float key(vec4 k,vec3 c,vec3 w){ int m=int(k.x+.5); if(m==0) return 1.; if(m==1){ float l=lum(w); return smoothstep(k.y-k.w,k.y+k.w,l)*(1.-smoothstep(k.z-k.w,k.z+k.w,l)); }
  float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),d=a-b,h=0.; if(d>1e-4) h=a==c.r?mod((c.g-c.b)/d,6.):a==c.g?(c.b-c.r)/d+2.:(c.r-c.g)/d+4.; h*=60.; float t=d/max(a,1e-3);
  if(m==2) return smoothstep(2.,12.,h)*(1.-smoothstep(38.,52.,h))*smoothstep(.1,.2,t)*(1.-smoothstep(.7,.85,t))*smoothstep(.12,.24,a);
  if(m==3) return (1.-smoothstep(55.,80.,h)+smoothstep(325.,345.,h))*smoothstep(.08,.22,t); if(m>3){ float g=k.y<=k.z?smoothstep(k.y-k.w,k.y+k.w,h)*(1.-smoothstep(k.z-k.w,k.z+k.w,h)):max(smoothstep(k.y-k.w,k.y+k.w,h),1.-smoothstep(k.z-k.w,k.z+k.w,h)); g*=smoothstep(.34,.52,t)*smoothstep(.07,.16,a); return m==4?g:1.-g; } return smoothstep(150.,175.,h)*(1.-smoothstep(265.,290.,h))*smoothstep(.06,.2,t); }
void main(){ vec4 s=S(v,0.); vec3 c=s.rgb,w=S(v,3.).rgb,near=S(v,1.5).rgb,mark=vec3(0.); float line=0.,fill=0.;
  for(int i=0;i<n;i++){ float m=mask(i,v),e=m; m*=key(Ke[i],near,w)*Md[i].w; float L=Mc[i].x,W=Mc[i].w,l;
    if(show>0){ vec3 q=L<-.01||(abs(L)<.01&&Md[i].x<0.)?vec3(.25,.62,1.):L>.01?vec3(1.,.82,.2):vec3(.35,1.,.6); float g=max(length(vec2(mask(i,v+vec2(px.x,0.)),mask(i,v+vec2(0.,px.y)))-e),1e-5),d=min(abs(e-.5)/g,abs(e-.06)/g*1.4); float hp=1./(px.y*1080.); float k=(1.-smoothstep(2.4*hp,3.6*hp,d))*step(.4,fract((gl_FragCoord.x+gl_FragCoord.y)*.028/hp)); if(int(Mb[i].x+.5)==0) k=0.; if(k>line){ line=k; mark=q; } c=mix(c,q,m*.16); continue; }
    vec3 g=vec3(1.+.32*W,1.,1.-.38*W); g/=lum(g); vec3 r=pow(max(c,0.),vec3(2.2))*exp2(L*m)*mix(vec3(1.),g,m); r=pow(r,vec3(1./2.2)); vec3 u=mix(r,vec3(.82)+.18*(1.-exp(-(r-.82)/.18)),step(.82,r)); c=mix(r,u,clamp(m*max(L,0.)*2.5,0.,1.));
    c=mix(c,(c-.4)*(1.+Mc[i].y)+.4,m); l=lum(c); c=max(mix(vec3(l),c,1.+Mc[i].z*m),0.); c*=1.+Md[i].x*m*.55*smoothstep(.45,.95,l); c+=(1.-c)*Md[i].y*m*.16*(1.-smoothstep(0.,.5,l)); }
  if(show>0) c=mix(c,mark,line); c+=(h1(gl_FragCoord.xy+seed)-.5)/255.*1.2; o=vec4(clamp(c,0.,1.)*step(1e-4,s.a),s.a); }`;

const uvOf = (S, L, t, u, val, k, w = L.w, h = L.h) => { const c = L.clip || L.img; if (!c || !c.width || L.crop || L.aim) return null; const lt = t - (L.at || 0), b = L.pan ? k(L.pan, lt) : [0, 0, 1], a = Math.max(w / c.width, h / c.height) * (b[2] || 1), su = w / (c.width * a), sv = h / (c.height * a), f = typeof L.focus === 'function' ? L.focus(lt, u) : Array.isArray(L.focus && L.focus[0]) ? k(L.focus, lt) : L.focus || [.5, .5]; return [(1 - su) * clamp(f[0] + b[0]), (1 - sv) * clamp(f[1] + b[1]), su, sv]; };
/** Where a point of the picture read at second a stands at second b: the mask rides with the camera of the shot and the pan of the clip. Returns { to(x,y), z } */
function ride(S, s, a, b, { val, k }) {
  // a plan drawn on another format is carried over through the source: same point of the clip, same size on the thing
  const L = (s.layers || []).find(q => q && (q.kind === 'clip' || q.kind === 'image') && q.w >= S.W * .6) || null, from = s._maskFrom || [S.W, S.H], full = L && Math.abs(L.w - S.W) < 2 && Math.abs(L.h - S.H) < 2, W0 = full ? from[0] : S.W, H0 = full ? from[1] : S.H, at = (t, W, H) => { const u = t / s.dur, c = S.cam(s, t), z = L ? val(L.z, t, u, 0) : 0, D0 = Math.max(W, H) * c.lens / 36; return { c, k: D0 / Math.max(40, D0 / c.zoom - (z - c.z)), q: L && uvOf(S, L, t, u, val, k, full ? W : L.w, full ? H : L.h), x: L ? val(L.x, t, u, 0) : 0, y: L ? val(L.y, t, u, 0) : 0, s: L ? val(L.s, t, u, 1) : 1 }; }, A = at(a, W0, H0), B = at(b, S.W, S.H), w = L ? L.w : S.W, h = L ? L.h : S.H, w0 = full ? W0 : w, h0 = full ? H0 : h;
  const back = (x, y) => { let p = [((x - .5) * W0 / A.k + A.c.x - A.x) / A.s / w0 + .5, ((y - .5) * H0 / A.k + A.c.y - A.y) / A.s / h0 + .5]; if (A.q) p = [A.q[0] + p[0] * A.q[2], A.q[1] + p[1] * A.q[3]]; return p; }, go = p => { if (B.q) p = [(p[0] - B.q[0]) / B.q[2], (p[1] - B.q[1]) / B.q[3]]; return [(((p[0] - .5) * w) * B.s + B.x - B.c.x) * B.k / S.W + .5, (((p[1] - .5) * h) * B.s + B.y - B.c.y) * B.k / S.H + .5]; };
  return { to: (x, y) => go(back(x, y)), z: B.k * B.s / (A.k * A.s) * (A.q && B.q ? A.q[3] / B.q[3] : 1) };
}

/** Lights S.shotF again with the masks of the shot. S.maskView: 'off' leaves the picture alone, 'lines' draws where the masks are */
function applyMasks(S, s, t, { val, k }) {
  if (S.maskView === 'off') return; const gl = S.gl, u = t / s.dur, M = s.masks.slice(0, MAX); if (!S.mkA) { const w = S.ow, h = S.oh, x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, w, h); for (const [p, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, q); S.mkA = x; S.P.masks = S.prog(S.VQ, FM); }
  const P = S.P.masks, F = { Ma: [], Mb: [], Mc: [], Md: [], Ke: [], Ba: [], Bb: [], Po: [] }, pts = [], cache = {}, rideFrom = r => cache[r] || (cache[r] = ride(S, s, r, t, { val, k }));
  const one = (m, read) => { const kind = SHAPES.indexOf(m.shape || 'ellipse'), moving = Array.isArray(m.at) && Array.isArray(m.at[0]), g = m.pin || kind === 1 || kind === 4 ? null : rideFrom(moving ? t : m.read ?? read ?? s.dur / 2), z = g ? g.z : 1; let at = moving ? k(m.at, t) : m.at || [.5, .5], sz = m.size == null ? [.3, .3] : typeof m.size === 'number' ? [m.size, m.size] : Array.isArray(m.size[0]) ? k(m.size, t) : m.size; if (g) at = g.to(at[0], at[1]); let po = [0, 0]; if (kind === 3) { const mv = m.move ? k(m.move, t) : [0, 0], L = (m.points || []).slice(0, PTS - pts.length).map(p => g ? g.to(p[0], p[1]) : p).map(p => [p[0] + mv[0], p[1] + mv[1]]); po = [pts.length, L.length]; pts.push(...L); }
    return { a: kind === 1 ? [0, 0, val(m.reach, t, u, .4), 0] : [at[0], at[1], sz[0] * z, sz[1] * z], b: [kind === 4 ? 0 : kind + 1, val(m.soft, t, u, .5), val(m.angle, t, u, 0) * Math.PI / 180, SIDE[m.side || 'left'] ?? 0], po }; };
  for (const m of M) { const x = one(m), y = m.but ? one({ shape: 'ellipse', soft: .5, ...m.but }, m.read) : null, d = m.do || {}, q = KEYS[m.only]; F.Ma.push(...x.a); F.Mb.push(...x.b); F.Mc.push(val(d.light, t, u, 0), d.contrast || 0, d.sat || 0, val(d.warm, t, u, 0)); F.Md.push(d.lights || 0, d.darks || 0, m.invert ? 1 : 0, clamp(val(m.amount, t, u, 1))); F.Ke.push(...(Array.isArray(m.only) ? [1, m.only[0], m.only[1], m.only[2] ?? .1] : m.only && m.only.hue ? [m.only.out ? 5 : 4, m.only.hue[0], m.only.hue[1], m.only.soft ?? 8] : Array.isArray(q) ? [1, ...q] : q ? [q + 1, 0, 0, 0] : [0, 0, 0, 0])); F.Ba.push(...(y ? y.a : [0, 0, 0, 0])); F.Bb.push(...(y ? [y.b[0] || 0, ...y.b.slice(1)] : [0, 0, 0, 0])); F.Po.push(...x.po, ...(y ? y.po : [0, 0])); }
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, S.shotF.f); S.tex(0, S.mkA); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, S.ow, S.oh); gl.generateMipmap(gl.TEXTURE_2D); S.bind(S.shotF); S.tex(0, S.mkA); S.use(P, { T: 0, px: [1 / S.ow, 1 / S.oh], A: S.W / S.H, n: M.length, show: S.maskView === 'lines' ? 1 : 0, seed: Math.floor(t * 24) % 61 });
  for (const q in F) if (P.u[q + '[0]']) gl.uniform4fv(P.u[q + '[0]'][0], new Float32Array(F[q])); if (pts.length && P.u['Pt[0]']) gl.uniform2fv(P.u['Pt[0]'][0], new Float32Array(pts.flat())); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}

const sum = m => { const d = m.do || {}; return (typeof d.light === 'number' ? d.light : 0) * (m.only && !d.light ? 0 : 1) + (d.lights || 0) * .4; };
/** What the masks of a shot say, in one line: also its answer in the sieve */
const saidOf = r => !r ? '' : r.masks && r.masks.length ? `${r.first || ''}, light from ${r.source || '?'}: ${r.masks.map(m => `${m.shape || 'ellipse'} ${Object.entries(m.do || {}).map(([q, x]) => `${q} ${Array.isArray(x) ? 'moving' : x}`).join(' ')}${m.why ? ' (' + m.why + ')' : ''}`).join('; ')}` : r.none ? 'none: ' + r.none : '';
/** From one second up, a picture is lit again or says why not */
const needsMask = s => s.end - s.start >= .995 && !s.type;

function checkMasks({ film, list, plan, bad, soft }) {
  if (film.masks === false) return soft('masks.json is switched off (masks: false)'); const S = list.filter(needsMask); if (!S.length) return; if (!plan || !Array.isArray(plan.shots)) return bad('masks', `masks.json is missing: ${S.length} shots of a second or more have only the light they were filmed with (agents/look-room.md, "Light and shadow")`);
  if (!plan.light) bad('masks', 'masks.json has no light: one sentence on who the light belongs to in this film'); const miss = S.filter(s => !maskRow(plan, s.id)); if (miss.length) bad('masks', `no light decided for: ${miss.map(s => s.id).join(', ')} (a second or longer)`); const same = {}, whys = {}; let none = 0, shot = 0;
  for (const s of list) { const r = maskRow(plan, s.id); if (!r) continue; const E = [], raw = film.shots.find(q => q.id === s.id && !q.overlay) || {}, filmed = s.src && s.src.length, M = r.masks || []; if (needsMask(s) && filmed) shot++;
    if (!M.length) { if (!needsMask(s)) continue; if (filmed) none++; if (!r.none || r.none.length < 15) E.push('no mask and no reason ("none": what was tried, and why the light was already right)'); if (E.length) bad('masks:' + s.id, `${s.id}: ${E.join('; ')}`); continue; }
    if (!r.first) E.push('it does not say who must be seen first ("first")'); if (!r.source) E.push('it does not say where the light of the place comes from ("source")'); if (M.length > MAX) E.push(`${M.length} masks: eight are drawn`);
    M.forEach((m, i) => { const n = `mask ${i + 1}`, d = m.do || {}, k = Object.keys(d), sh = m.shape || 'ellipse'; if (!SHAPES.includes(sh)) E.push(`${n}: "${sh}" is not a shape (${SHAPES.join(', ')})`); if (!k.length) E.push(`${n} does nothing ("do")`); for (const q of k) if (!DOES.includes(q)) E.push(`${n}: "${q}" is not a correction (${DOES.join(', ')})`); if (!m.why || m.why.length < 12) E.push(`${n} has no reason`); else (whys[m.why.trim().toLowerCase()] = whys[m.why.trim().toLowerCase()] || []).push(s.id); if (['ellipse', 'box'].includes(sh) && !m.at) E.push(`${n} does not say where ("at")`); if (sh === 'path' && !((m.points || []).length > 2)) E.push(`${n}: a path needs three points or more`); if (m.only && !Array.isArray(m.only) && !m.only.hue && !KEYS[m.only]) E.push(`${n}: only "${m.only}" is not known (${Object.keys(KEYS).join(', ')}, or [from, to])`); if (sh === 'all' && !m.only && !(Array.isArray(m.amount) && m.amount.length > 1)) E.push(`${n} covers the whole picture: that is a grade, write it in colour.json (only a light that changes while we watch, with keys in amount, may cover it all)`);
      const L = typeof d.light === 'number' ? d.light : 0; if (Math.abs(L) > 2.2) E.push(`${n}: ${L} stops: the light of the place cannot do that`); else if (Math.abs(L) > 1.5) soft(`${s.id}, ${n}: ${L} stops: look at its border on the big screen`); if (sh !== 'all' && !m.edge && (m.soft ?? .5) < .2 && Math.abs(L) > .35) E.push(`${n} has a hard border (soft ${m.soft}): the viewer sees the mask ("edge": the real edge it follows)`); });
    if (M.length && M.every(m => sum(m) > .05)) E.push('every mask adds light and none takes it away: lower what competes first'); if (M.length === 1 && M[0].invert && (M[0].shape || 'ellipse') === 'ellipse' && JSON.stringify(M[0].at) === '[0.5,0.5]') E.push('one ellipse in the middle is a vignette: it was not placed for this picture'); const sig = JSON.stringify(M.map(m => [m.shape, m.at, m.size, m.side, m.reach])); (same[sig] = same[sig] || []).push(s.id); if (raw.masks && !raw._maskPlanned && raw.masks.length !== M.length) E.push('film.js and masks.json do not carry the same masks');
    if (needsMask(s) && s.end - s.start > 3.5 && M.some(m => (m.shape || 'ellipse') === 'ellipse' && m.at && !Array.isArray(m.at[0]) && Math.max(...[].concat(m.size || .3)) < .3)) soft(`${s.id} lasts ${(s.end - s.start).toFixed(1)} s with a small fixed mask: does the subject stay in it? (at: [[0,[x,y]],[2,[x,y]]])`); if (E.length) bad('masks:' + s.id, `${s.id}: ${E.join('; ')}`); }
  for (const q of Object.values(same)) if (q.length > 2) bad('masks-habit', `the same masks on ${q.join(', ')}: the light was not looked at, it was pasted`); for (const w in whys) if (new Set(whys[w]).size > 3) bad('masks-why', `the same reason for the masks of ${[...new Set(whys[w])].join(', ')}`); if (shot > 3 && none / shot > .34) bad('masks-none', `${none} of ${shot} filmed shots were left as they were: at most one in three`);
}

/** The light of a frame in numbers: 24 x 14 cells; the brightest place, and how bright the first subject is */
function weigh(cv, who, a) { a.drawImage(cv, 0, 0, 96, 56); const d = a.getImageData(0, 0, 96, 56).data, g = []; for (let y = 0; y < 14; y++) for (let x = 0; x < 24; x++) { let l = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const p = ((y * 4 + j) * 96 + x * 4 + i) * 4; l += (d[p] * .2126 + d[p + 1] * .7152 + d[p + 2] * .0722) / 4080; } g.push({ x: (x + .5) / 24, y: (y + .5) / 14, l }); } const A = cv.width / cv.height, inn = who && who.at ? g.filter(q => { const z = [].concat(who.size || .2); return Math.hypot((q.x - who.at[0]) * A / z[0], (q.y - who.at[1]) / (z[1] ?? z[0])) <= 1; }) : [], out = g.filter(q => !inn.includes(q)), mean = L => L.length ? L.reduce((n, q) => n + q.l, 0) / L.length : null, top = [...out].sort((p, q) => q.l - p.l).slice(0, 5); return { who: mean(inn), rest: mean(out), top: mean(top), at: top[0] }; }
const place = p => `${p.y < .36 ? 'top ' : p.y > .64 ? 'bottom ' : ''}${p.x < .36 ? 'left' : p.x > .64 ? 'right' : 'middle'}`, pc = x => x == null ? '?' : Math.round(x * 100) + '%';

/** out/masks.jpg: every long shot as graded, with its masks drawn, and lit; then its first and last instant, to see whether the masks still follow */
async function maskSheet({ S, film, io, log, png, only, list }) {
  const want = only ? only.split(',').map(q => q.trim()) : null, L = list.filter(s => want ? want.includes(s.id) : needsMask(s)), tall = S.H > S.W, cw = tall ? 300 : 480, ch = Math.round((cw - 6) * S.H / S.W), cols = 5, per = Math.max(1, Math.floor(2300 / (ch + 30))), a = new OffscreenCanvas(96, 56).getContext('2d', { willReadFrequently: true }), say = [], files = [], plan = film._masks; a.imageSmoothingQuality = 'high'; const forget = () => { for (const h of Object.values(S.hist || {})) h.T = 1e9; }; if (!L.length) return log('no shot of a second or more: nothing to light again');
  for (let p = 0; p < L.length; p += per) { const part = L.slice(p, p + per), o = new OffscreenCanvas(cw * cols, part.length * (ch + 30)), x = o.getContext('2d'); x.fillStyle = '#17171a'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.font = '600 17px sans-serif';
    for (const [i, s] of part.entries()) { const d = s.end - s.start, r = maskRow(plan, s.id), m = s.start + d * .5, y = i * (ch + 30), put = (c, name, col = '#ffe14d') => { x.drawImage(S.cv, c * cw + 3, y + 26, cw - 6, ch); x.fillStyle = col; x.fillText(name, c * cw + 5, y + 19); }; let b, z;
      try { forget(); S.maskView = 'off'; await S.frame(m, film.fps, 1); put(0, `${s.id}  ${d.toFixed(1)} s, as it was`); b = weigh(S.cv, r && r.who, a); forget(); S.maskView = 'lines'; await S.frame(m, film.fps, 1); put(1, r && r.masks && r.masks.length ? 'blue takes light away, yellow gives it' : 'no mask yet', '#8fc7ff'); forget(); S.maskView = null; await S.frame(m, film.fps, 1); put(2, 'lit again'); z = weigh(S.cv, r && r.who, a); const w = (film.shots.find(q => q.id === s.id && !q.overlay) || {}).in; await S.frame(s.start + Math.max(d * .06, w && w.type !== 'cut' ? Math.min(d * .45, (w.dur || .4) + .03) : 0), film.fps, 1); put(3, 'first instant', '#cfcfd4'); forget(); await S.frame(s.end - d * .06, film.fps, 1); put(4, 'last instant', '#cfcfd4'); } finally { S.maskView = null; }
      say.push(`${s.id}: ${r && r.who ? `${r.first || 'the subject'} ${pc(b.who)} \u2192 ${pc(z.who)}; ` : ''}brightest elsewhere ${pc(b.top)} at the ${place(b.at)} \u2192 ${pc(z.top)}; everything else ${pc(b.rest)} \u2192 ${pc(z.rest)}${r && r.who && z.top > z.who + .12 && z.top > b.top - .05 ? '  <- the eye still goes to the ' + place(z.at) : ''}${!r ? '  <- not decided' : r.masks && r.masks.length && Math.abs(z.rest - b.rest) + Math.abs((z.who || 0) - (b.who || 0)) < .012 ? '  <- the masks change almost nothing' : ''}`); }
    const f = L.length > per ? `masks-${p / per + 1}.jpg` : 'masks.jpg'; await io.save(f, await png(o)); files.push('out/' + f); }
  await log(`saved ${files.join(', ')}\n${say.join('\n')}`);
}

CMO_ENGINE.masks = { SHAPES, maskRow, planMasks, ride, applyMasks, saidOf, needsMask, checkMasks, maskSheet };
})();
(() => {
// Powers: springs that change their mind, a camera that follows, things that hop, shapes that become other shapes,
// solid letters in studio light, dust that forms a picture, a picture that breaks. Written here; methods studied in sources/README.md.
// Everything is a pure function of time. A drawn power is a layer of kind 'draw' with `gpu(S, L, {t,u,d})`, which paints L._w on the film's own graphics
// context; its `fn` only says to the overlap check which words are on the screen, and where. `busy(t)` = the inside moves now: paint it for every shutter sample.
const D2R = Math.PI / 180, SCREEN = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`; // first row of the texture = top of the picture
const HEAD = `#version 300 es
precision highp float; precision highp int; `;
const HASH = `vec2 h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
`;

// ---------- the studio: soft boxes in a dark room, and a bevelled solid ----------
const SOLID = HEAD + `in vec2 v; out vec4 o; uniform sampler2D T,T2; uniform vec4 reg,reg2,bb; uniform vec2 lay; uniform float E,pit,D,r,R0,fy,crown,rough,metal,expo,la,grain,pass,mo,swell,gloss,coat; uniform vec3 Q0,Q1,Q2,off,f0,base,key; uniform int AA,stand;
` + HASH + `float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+1.).x,f.x),f.y); }
vec3 fd(vec2 q){ vec2 u=vec2(q.x-reg.x,-q.y-reg.y)/reg.zw+.5; vec3 a=textureLod(T,u,0.).xyz; if(mo>0.){ vec2 w=vec2(q.x-reg2.x,-q.y-reg2.y)/reg2.zw+.5; a=mix(a,textureLod(T2,w,0.).xyz,mo); a.x-=swell; } a.z=-a.z; return a; }
float zz(float z){ return stand==2?z:abs(z); }
float sd(vec3 p){ vec2 w=vec2(fd(p.xy).x+r,zz(p.z)-D+r); return min(max(w.x,w.y),0.)+length(max(w,0.))-r; }
vec3 nor(vec3 p){ vec3 f=fd(p.xy); vec2 w=vec2(f.x+r,zz(p.z)-D+r); float s=p.z<0.&&stand!=2?-1.:1.; if(w.x>0.&&w.y>0.) return normalize(vec3(f.yz*w.x,s*w.y+.0001)); return w.x>w.y?normalize(vec3(f.yz,.0001)):vec3(0.,0.,s); }
float bx(vec3 p,vec3 d,vec3 c,vec3 h,out float far){ vec3 i=1./(d+vec3(1e-6)),a=(c-h-p)*i,b=(c+h-p)*i,m=min(a,b),M=max(a,b); far=min(min(M.x,M.y),M.z); return max(max(m.x,m.y),m.z); }
float hit(vec3 p,vec3 d,int n,float pix,out float near){ float f; near=1e5; vec3 h=vec3(bb.zw+swell+2.,D+1.); float t=max(bx(p,d,vec3(bb.x,-bb.y,0.),h,f),0.); if(t>=f) return -1.; for(int i=0;i<n;i++){ float q=sd(p+d*t); if(q<.05*pix) return t+q; near=min(near,q); t+=max(q*.97,.05*pix); if(t>f) return -1.; } return near<pix?t:-1.; }
float sf(float x,float e){ return 1.-smoothstep(1.-e,1.+e,abs(x)); }
vec3 card(vec3 p,vec3 d,vec3 c,vec3 n,vec3 u,vec2 hs,float e,vec3 col){ n=normalize(n); float q=dot(d,n); if(q>-.002) return vec3(0.); float t=dot(c-p,n)/q; vec3 h=p+d*t-c; u=normalize(u-n*dot(u,n)); vec2 a=vec2(dot(h,u),dot(h,cross(n,u)))/hs, s=vec2(e*t+.02)/hs; return col*sf(a.x,s.x)*sf(a.y,s.y)*exp(-.36*dot(min(abs(a),1.3),min(abs(a),1.3))); }
vec3 turn(vec3 p){ float c=cos(la),s=sin(la); return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z); }
vec3 env(vec3 p,vec3 d,float k){ p=turn(p/R0); d=turn(d); float e=k*.9+.01; vec3 c=mix(vec3(.007,.007,.009),vec3(.075,.078,.085),smoothstep(-.5,.9,d.y))+vec3(.032,.03,.028)*exp(-pow((d.y+.12)/(.10+k),2.));
 c+=card(p,d,vec3(-.5,2.5,1.2),vec3(.15,-1.,-.35),vec3(1,0,0),vec2(2.6,.75),e,vec3(3.1,3.1,3.15));
 c+=card(p,d,vec3(-2.7,.35,1.5),vec3(1.,-.05,-.5),vec3(0,1,0),vec2(1.9,.34),e,vec3(3.4,3.42,3.5));
 c+=card(p,d,vec3(2.9,.1,.7),vec3(-1.,0.,-.25),vec3(0,1,0),vec2(1.7,.2),e,vec3(2.3,2.25,2.15));
 vec3 sl=vec3(.34,1.,0.); c+=card(p,d,vec3(-1.75,.9,4.6),vec3(.2,-.1,-1.),sl,vec2(2.7,.62),e,vec3(1.9,1.92,1.98)); c+=card(p,d,vec3(-.35,.9,4.6),vec3(0.,-.1,-1.),sl,vec2(2.6,.09),e,vec3(1.7)); c+=card(p,d,vec3(2.1,.8,4.4),vec3(-.2,-.1,-1.),sl,vec2(2.5,.36),e,vec3(1.45,1.42,1.36));
 c+=card(p,d,vec3(1.3,.9,-2.6),vec3(-.4,-.25,1.),vec3(1,0,0),vec2(1.5,.5),e,vec3(1.9,1.6,1.3)); return c*key; }
vec3 area(vec3 p,vec3 n,vec3 c,vec3 ln,float A,vec3 col){ vec3 l=c-p; float q=dot(l,l); l/=sqrt(q); return col*A*max((dot(n,l)+.18)/1.18,0.)*max(dot(-l,normalize(ln)),.15)/(q*3.1416+A); }
vec3 soak(vec3 p,vec3 n,float sh){ p=turn(p/R0); n=turn(n); vec3 c=mix(vec3(.10,.095,.09),vec3(.2,.205,.215),n.y*.5+.5); c+=area(p,n,vec3(-.9,2.3,1.9),vec3(.3,-1.,-.7),6.,vec3(3.,2.95,2.85))*sh; c+=area(p,n,vec3(-2.7,.5,1.6),vec3(1.,0.,-.5),2.6,vec3(1.5,1.55,1.65)); c+=area(p,n,vec3(2.9,.3,.9),vec3(-1.,0.,-.3),1.8,vec3(.9,.85,.8)); return c*key; }
float jt; float shade(vec3 p,vec3 d,float k){ if(d.z<.02) return 1.; float a=max((-D-p.z)/d.z,0.),b=(D-p.z)/d.z,s=1.; if(b<=0.) return 1.; for(int i=0;i<14;i++){ float t=mix(a,b,(float(i)+jt)/14.),w=k*t+1.2,z=max(p.z+d.z*t-D+r,0.); s=min(s,smoothstep(-w,w,fd(p.xy+d.xy*t).x+r-sqrt(max(r*r-z*z,0.)))); } return s; }
float hy; vec3 tone(vec3 c); vec4 look(vec3 ro,vec3 rd,mat3 Q,float pix,bool small){ vec3 p=ro*Q+off,d=rd*Q; float near; float t=hit(p,d,small?26:44,pix,near); if(t<0.) return vec4(0.); float cov=near<1e4&&sd(p+d*t)>.12*pix?clamp(1.-near/(.6*pix),0.,1.):1.; if(cov<=0.) return vec4(0.);
 vec3 q=p+d*t,n=nor(q); vec3 no=n; n.xy+=crown*(q.xy-vec2(bb.x,-bb.y))/vec2(max(bb.z,bb.w))*step(.5,abs(n.z)); float g=n2(q.xy*.35+q.z*.31)+n2(q.xy*.9+7.+q.z*.7)*.6-.8; if(grain>0.) n+=grain*vec3(n2(q.xy*.55+q.z)-.5,n2(q.yx*.6+q.z+9.)-.5,0.); n=normalize(n); vec3 N=Q*n, P=ro+rd*t, V=-rd; hy=P.y; float nv=clamp(dot(N,V),0.,1.);
 float ao=1.; for(int i=1;i<4;i++){ float h=D*.16*float(i); ao-=.42/float(i)*clamp(1.-sd(q+no*h)/h,0.,1.); } ao=clamp(ao,0.,1.); vec3 R=reflect(rd,N); float ro2=clamp(rough*(1.+.1*g),.004,1.), own=1.; if(!small){ vec3 rq=R*Q,s0=q+no*2.; float w=D*.12,f; bx(s0,rq,vec3(bb.x,-bb.y,0.),vec3(bb.zw+2.,D+1.),f); for(int i=0;i<12;i++){ if(w>f) break; float h=sd(s0+rq*w); own=min(own,h/(w*.16)+.0); if(own<=0.) break; w+=max(h*.9,D*.07); } own=.14+.86*smoothstep(0.,1.,own); }
 vec3 F=f0+(max(vec3(1.-ro2),f0)-f0)*pow(1.-nv,5.), c=env(P,R,ro2)*F*mix(own,1.,.12)*mix(1.,ao,.5*metal); if(coat>0.) c+=env(P,R,.012)*(.04+.96*pow(1.-nv,5.))*coat*own;
 if(metal<1.){ vec3 L=normalize(Q*vec3(0.)+vec3(-.38,.8,.62)); L=vec3(cos(la)*L.x+sin(la)*L.z,L.y,-sin(la)*L.x+cos(la)*L.z); float sh=small?1.:shade(q+no*1.5,L*Q,.16); vec3 b=base*(1.+grain*.22*g), sk=soak(P,N,sh); c+=(1.-metal)*b*sk*mix(vec3(ao),vec3(1.),b*.45); } return vec4(tone(c),cov); }
vec3 tone(vec3 c){ c*=expo; c=mix(c,c*.86+.14*dot(c,vec3(.3,.6,.1)),.3); vec3 a=c*(1.+c*.16)/(1.+c*.62); return mix(12.92*a,1.055*pow(max(a,1e-5),vec3(1./2.4))-.055,step(.0031,a)); }
void main(){ mat3 Q=mat3(Q0,Q1,Q2); vec3 up=vec3(0.,cos(pit),-sin(pit)),fw=vec3(0.,sin(pit),cos(pit)),ro=fw*E; float pix=max(length(vec2(dFdx(v.x),dFdy(v.x)))*lay.x,length(vec2(dFdx(v.y),dFdy(v.y)))*lay.y); vec4 s=vec4(0.); float j0=h2(gl_FragCoord.xy).x; int A=pass<.5?AA:gloss>0.||stand==2?4:1;
 for(int i=0;i<A;i++){ jt=fract(j0+float(i)*.618); vec2 j=A==1?vec2(0.):vec2(fract(.125+float(i)*.618),(float(i)+.5)/float(A))-.5; vec2 q=(v-.5)*lay*vec2(1.,-1.)+j*pix; vec3 rd=normalize(vec3(q.x,0.,0.)+up*q.y-ro);
  if(pass<.5){ vec4 c=look(ro,rd,Q,pix/sqrt(float(A)),false); s+=vec4(c.rgb*c.a,c.a); }
  else if(stand==1){ if(rd.y>-1e-4) continue; float t=(fy-ro.y)/rd.y; vec3 P=ro+rd*t; vec2 e=(P.xz-vec2(bb.x,0.))/vec2(bb.z+D*2.5,D*7.); float fd=exp(-dot(e,e)*.9); vec3 L=normalize(vec3(-.25,1.,.42)); L=vec3(cos(la)*L.x+sin(la)*L.z,L.y,-sin(la)*L.x+cos(la)*L.z); vec3 p=(P+vec3(0,.8,0))*Q+off; float sh=1.-shade(p,L*Q,.55), am=0.; for(int j=1;j<4;j++){ float g=D*.35*float(j); am+=clamp(1.-sd(p+vec3(0,g,0)*Q)/(g*1.3),0.,1.)*.4; } float a=clamp(sh*.62+am*.5,0.,.93)*smoothstep(.02,.35,fd)*smoothstep(.5,.36,abs(v.x-.5)); vec4 c=vec4(0.); if(gloss>0.){ vec3 rr=reflect(rd,vec3(0,1,0)); rr=normalize(rr+(vec3(jt,fract(j0*7.+float(i)*.754),0.)-.5)*vec3(.03,.02,0.)); hy=fy; c=look(P+vec3(0,.6,0),rr,Q,pix*1.6,true); float up2=(hy-fy)/(bb.w*2.); c.a*=exp(-up2*2.6)*(1.-smoothstep(.45,.95,up2))*gloss; } s+=vec4(c.rgb*c.a,max(a,c.a)); }
  else if(stand==2){ mat3 W=Q; vec3 p=ro*W+off,d=rd*W; if(d.z>-1e-4) continue; float t=(-D-p.z)/d.z; vec3 P=p+d*t; vec3 L=normalize(vec3(-.42,.72,.62)); L=vec3(cos(la)*L.x+sin(la)*L.z,L.y,-sin(la)*L.x+cos(la)*L.z); float sh=1.-shade(P+vec3(0,0,1.),L*W,.13); float m=clamp(1.-max(fd(P.xy).x,0.)/(D*1.3),0.,1.), a=1.-(1.-.34*m*m*m)*(1.-sh*.46); s+=vec4(vec3(.13,.09,.075)*a,a); } }
 s/=float(A); if(s.a<=.002){ o=vec4(0.); return; } o=s; }`;
/** f0: what it reflects head on. base: its own colour. rough 0..1. crown: how much the flat faces are really flat (a polished face never is) */
const MATERIALS = {
  chrome: { f0: [.83, .845, .87], base: [0, 0, 0], rough: .045, metal: 1, crown: .16, expo: 1.05 },
  gold: { f0: [1.0, .66, .26], base: [0, 0, 0], rough: .15, metal: 1, crown: .15, expo: 1.15 },
  clay: { f0: [.035, .035, .035], base: '#e6ddd0', rough: .55, metal: 0, crown: .05, grain: .035, expo: 1.55 },
  paper: { f0: [.02, .02, .02], base: '#f3efe6', rough: .95, metal: 0, crown: 0, grain: .10, expo: 2.1 },
  'glass-dark': { f0: [.055, .056, .06], base: '#050608', rough: .012, metal: 0, crown: .13, coat: .5, expo: 1.25 },
};

// ---------- one shape becomes another ----------
const MORPH = HEAD + `in vec2 v; out vec4 o; uniform sampler2D T,T2; uniform vec4 reg,reg2,A,B; uniform vec2 lay; uniform float p,sw,px,melt; uniform vec3 ca,cb;
float f(sampler2D t,vec4 g,vec2 q){ vec2 u=(q-g.xy)/g.zw+.5,c=clamp(u,.002,.998); return textureLod(t,c,melt*max(4.*p*(1.-p),0.)).x+length((u-c)*g.zw); }
void main(){ vec2 P=(v-.5)*lay; vec4 M=mix(A,B,p); vec2 n=(P-M.xy)/M.zw; float a=f(T,reg,n*A.zw+A.xy)*mix(1.,min(M.z/A.z,M.w/A.w),.5), b=f(T2,reg2,n*B.zw+B.xy)*mix(1.,min(M.z/B.z,M.w/B.w),.5), d=mix(a,b,p)-sw; float w=max(fwidth(d),px*.5); float al=clamp(.5-d/w,0.,1.); o=vec4(mix(ca,cb,smoothstep(.1,.9,p))*al,al); }`;

// ---------- dust ----------
const CLOCK = `uniform float t,dt,dur,rat,rdur,stp,dot_; uniform vec2 half_,dir,rdir; uniform vec4 org; uniform int ctr;
` + HASH + `float front(vec2 h,vec2 d){ return ctr==1?clamp(length(h/half_)*.72,0.,1.):clamp(dot(h/half_,d)/(abs(d.x)+abs(d.y)+1e-4)*.5+.5,0.,1.); }
vec2 cell(vec2 h){ return h2(floor(h/stp)+17.); }
vec2 arrive(vec2 h,vec2 c){ float s=front(h,dir)*.52*dur+c.x*.12*dur; return vec2(s,s+dur*(.24+.12*c.y)); }
float leave(vec2 h,vec2 c){ return rat+front(h,rdir)*.5*rdur+c.x*.14*rdur; }
`;
const DOTS_V = HEAD + `in vec2 a; uniform sampler2D G,C; uniform vec2 lay; uniform float amp,swirl,fly,aa; out vec4 k; out vec3 q; flat out float R; ` + CLOCK + `
vec2 at(vec2 h,vec2 c,float T,out float al,out float big){ vec2 w=arrive(h,c); float p=clamp((T-w.x)/(w.y-w.x),0.,1.),e=1.-pow(1.-p,3.),i=1.-e; float an=c.y*6.2832+c.x*3.; vec2 o=vec2(cos(an),sin(an))*amp*(.3+.7*c.x); o+=vec2(sin(h.y*.011+c.y*2.),cos(h.x*.009+c.x*2.))*amp*.35; float s=sin(swirl*i),z=cos(swirl*i); o=mat2(z,s,-s,z)*o; vec2 far=org.z>0.?mix(o,org.xy+(c-.5)*org.w-h,.93):o; vec2 P=h+far*i+vec2(-far.y,far.x)*.22*sin(3.1416*p)*(c.y-.3);
 big=1.+i*c.y*1.3; al=smoothstep(0.,.18,p)*(1.-smoothstep(w.y+dur*.03,w.y+dur*.09,T)); if(rat>0.){ float r=leave(h,c),x=clamp((T-r)/(rdur*.42),0.,1.); if(x>0.){ P+=rdir*fly*x*x*(.45+c.y)+vec2(-rdir.y,rdir.x)*fly*.42*x*(sin(c.x*6.28+x*3.4)+(c.y-.5)); al=max(al,1.-smoothstep(.35,1.,x)); big=mix(1.,.45,x); } } return P; }
void main(){ ivec2 i=ivec2(gl_InstanceID%textureSize(G,0).x,gl_InstanceID/textureSize(G,0).x); vec2 h=texelFetch(G,i,0).xy,c=cell(h); float A,B,z,y; vec2 p=at(h,c,t,A,z),p0=at(h,c,t-dt,B,y); vec2 d=p-p0; float L=length(d); d=L>.01?d/L:vec2(1.,0.); R=dot_*z*(.62+.5*c.y); float al=A; if(al<.004){ gl_Position=vec4(2.); return; } vec2 e=vec2(-d.y,d.x); float r=R+aa; vec2 P=(p+p0)*.5+d*a.x*(L*.5+r)+e*a.y*r; q=vec3(a.x*(L*.5+r),a.y*r,L*.5); vec4 col=texelFetch(C,i,0); al*=clamp(2.4*R/(L+2.4*R)+.25,0.,1.); k=vec4(col.rgb,1.)*al; gl_Position=vec4(P/lay*2.,0.,1.); }`;
const DOTS_F = HEAD + `in vec4 k; in vec3 q; flat in float R; out vec4 o; uniform float aa; void main(){ float d=length(vec2(max(abs(q.x)-q.z,0.),q.y))-R; o=k*(1.-smoothstep(-aa,aa,d)); }`;
const DUSTED = HEAD + `in vec2 v; out vec4 o; uniform sampler2D T; uniform vec2 lay,size; ` + CLOCK + `
void main(){ vec2 h=(v-.5)*lay; vec2 u=h/size+.5; if(u.x<0.||u.y<0.||u.x>1.||u.y>1.){ o=vec4(0.); return; } vec2 c=cell(h); float m=smoothstep(0.,dur*.085,t-arrive(h,c).y); float g=length(fract(h/stp)-.5); m=clamp((m*1.75-g)*3.,0.,1.); if(rat>0.) m*=1.-smoothstep(0.,rdur*.03,t-leave(h,c)); o=texture(T,u)*m; }`;

// ---------- broken ----------
const BREAK_V = HEAD + `in vec3 a; in vec2 C; in vec3 N; in float e; in vec4 k; uniform vec2 lay,hit,size; uniform float t,E,spd,force,grav,hang,spin,rise; out vec2 u; out vec3 n; out float ed,z,cr; out vec3 w;
mat3 rot(vec3 x,float g){ float c=cos(g),s=sin(g),q=1.-c; return mat3(c+x.x*x.x*q,x.x*x.y*q+x.z*s,x.x*x.z*q-x.y*s, x.x*x.y*q-x.z*s,c+x.y*x.y*q,x.y*x.z*q+x.x*s, x.x*x.z*q+x.y*s,x.y*x.z*q-x.x*s,c+x.z*x.z*q); }
void main(){ vec2 r=C-hit; float l=length(r),R=length(size)*.5,near=exp(-l/(R*.42)); float c0=t-l/spd; cr=smoothstep(0.,.03,t-length(C+a.xy-hit)/spd); float T=max(0.,c0-hang*(.15+.85*k.x)*(.35+l/R)); vec2 d=l>1.?r/l:vec2(0.,-1.); vec3 V=vec3(d*force*(.25+.9*near)*(.55+.9*k.y),force*rise*(near*1.1+.18)*(.3+k.z)); V.y-=force*.16*k.w; vec3 ax=normalize(vec3(-d.y+k.x-.5,d.x+k.y-.5,(k.z-.5)*1.1)); float g=spin*(.35+near)*(.4+k.w)*T+step(.001,c0)*(k.z-.5)*.02*min(1.,c0*20.);
 mat3 M=rot(ax,g); vec3 P=M*a+vec3(C,0.)+V*T+vec3(0.,grav,0.)*.5*T*T; P.xy+=step(.001,c0)*(k.xy-.5)*2.2*min(1.,c0*20.); n=M*N; u=(C+a.xy)/size+.5; ed=e; z=N.z; w=P; float q=E-P.z; if(q<60.) q=60.; gl_Position=vec4(P.xy*2./lay*E,-P.z/6000.*q,q); }`;
const BREAK_F = HEAD + `in vec2 u; in vec3 n; in float ed,z,cr; in vec3 w; out vec4 o; uniform sampler2D T; uniform float gloss,on; uniform vec3 edge; uniform float px;
void main(){ vec3 N=normalize(n); vec4 c=texture(T,clamp(u,0.,1.)); vec3 L=normalize(vec3(-.35,-.6,.72)); float f=dot(N,L)/L.z, side=step(.5,abs(z)); vec3 col=c.rgb; if(z<-.5) col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),.7)*.42; float l=clamp(f,-.4,1.5); col*=mix(1.,.22+.78*max(l,0.),step(.0001,1.-abs(N.z)*side+0.)*smoothstep(0.,.02,1.-abs(N.z))); vec3 V=normalize(vec3(-w.xy,2600.-w.z)); float s=pow(max(dot(reflect(-L,N),V),0.),26.); col+=s*gloss*.9*smoothstep(.0004,.01,1.-abs(N.z)); if(side<.5) col=edge*(.35+.75*max(f,0.)+s)+c.rgb*.18; else if(on>0.){ float a=1.-smoothstep(px*.5,px*1.6,ed), b=1.-smoothstep(px*1.6,px*4.5,ed); col=mix(col,col*.55,b*cr*.5); col=mix(col,edge*1.05+.1,a*cr*.8); } o=vec4(clamp(col,0.,1.)*c.a,c.a); }`;

const default_ = function powers(Stage, { val, E: curve, clamp, lerp, rng, hex, spring }) {
  const P = Stage.prototype, USUAL = ['x', 'y', 'z', 's', 'rx', 'ry', 'rz', 'o', 'id', 'starts', 'says', 'order', 'until', 'blur', 'blend', 'role', 'pop', 'tint', 'tintA', 'wipe', 'wipeDir', 'density', 'name', 'over'], usual = o => { const r = {}; for (const k of USUAL) if (o[k] !== undefined) r[k] = o[k]; return r; };
  const plain = c => { const [r, g, b] = hex(c); return [r, g, b]; }, lin = c => plain(c).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4), prog = (S, name, v, f) => (S._pw || (S._pw = {}))[name] || (S._pw[name] = S.prog(v, f)), pen = c => Object.hasOwn(c, 'fillText');
  const layer = (S, o, w, h, says, tell, gpu, more = {}) => ({ kind: 'draw', w, h, ...usual(o), says: o.says ?? (says || undefined), gpu, fn: (c, q) => { if (pen(c)) tell(c, q); }, ...more });
  const canvasOf = (S, L, d, w = L.w, h = L.h) => { S.live = S.live || new Set(); const k = Math.min(d, S.maxT / w, S.maxT / h), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)); if (!L._w || L._w.w !== W || L._w.h !== H) { if (L._w) S.free(L); L._w = S.fbo(W, H); } S.live.add(L); return k; };
  const done = S => { const g = S.gl; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); S.bind(S.shotF); }, quad = S => S.gl.drawArrays(S.gl.TRIANGLE_STRIP, 0, 4), wipeOut = (S, F) => { S.bind(F); S.gl.clearColor(0, 0, 0, 0); S.gl.clear(S.gl.COLOR_BUFFER_BIT); };
  const floats = (S, w, h, data, smooth) => { const g = S.gl, t = g.createTexture(); S.tex(0, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, smooth ? g.RGBA16F : g.RGBA32F, w, h, 0, g.RGBA, g.FLOAT, data); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const f = smooth ? g.LINEAR : g.NEAREST, mip = smooth && S.f16; if (mip) g.generateMipmap(g.TEXTURE_2D); for (const [p, v] of [[g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : f], [g.TEXTURE_MAG_FILTER, f], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, p, v); return t; };

  // ---------- 1. values that change their mind ----------
  const STEP = { morph: [15, .84], press: [27, .86], camera: [7.5, 1], heavy: [9, .72], soft: [6, 1] };
  /** how far a spring of frequency w (rad/s) and damping z has gone, x seconds after it was told to go from 0 to 1 */
  const step = (x, w, z) => { if (x <= 0) return 0; if (z >= .999) return 1 - Math.exp(-w * x) * (1 + w * x); const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(d * x) + z * w / d * Math.sin(d * x)); };
  /** S.track(0, [[.4, 300, 15, .84], [1.1, 120, 'press']]): at .4 s it goes to 300, at 1.1 s, still moving or not, it changes its mind and goes to 120. No jump in place or speed. Lists give lists: S.track([0, 0], [[.4, [300, 80]]]).x */
  P.track = (start, keys) => {
    const many = Array.isArray(start), K = [...keys].sort((a, b) => a[0] - b[0]).map(([t, v, f, z]) => { const p = typeof f === 'string' ? STEP[f] || (() => { throw Error(`track(): no preset "${f}": ${Object.keys(STEP).join(', ')}`); })() : [f || 15, z ?? .84]; return [t, v, p[0], p[1]]; });
    const one = i => { let last = many ? start[i] : start; const C = K.map(([t, v, w, z]) => { const to = many ? v[i] : v, d = to - last; last = to; return [t, d, w, z]; }), s0 = many ? start[i] : start; return t => { let x = s0; for (const [a, d, w, z] of C) { if (t <= a) break; x += d * step(t - a, w, z); } return x; }; };
    if (!many) return one(0); const F = start.map((_, i) => one(i)), f = t => F.map(g => g(t)); return Object.assign(f, { x: F[0], y: F[1], z: F[2] });
  };
  const pointer = (S, q) => { if (typeof q === 'function') return q; if (Array.isArray(q)) { const a = q; return t => val(a, t); } return t => [val(q.x, t, 0), val(q.y, t, 0)]; };
  /** The camera chases somebody: S.chase(hero, { dur, freq: 6, lead: .15, share: .6, stations: [[0, 1.2, [0, 0], .7]] }) -> { x, y, zoom } for `camera`. stations: from, to, the place it would rather look at, how strongly (0..1). Simulated once at 1/240 s, then only read */
  P.chase = function (who, { dur = 10, freq = 6, lead = .15, share = 1, stations = [], breathe = 0, max } = {}) {
    const f = pointer(this, who), N = Math.ceil(dur * 240) + 2, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), dt = 1 / 240, want = t => { const a = f(Math.max(0, t)), b = f(Math.max(0, t - .02)), v = [(a[0] - b[0]) / .02, (a[1] - b[1]) / .02]; let x = (a[0] + v[0] * lead) * share, y = (a[1] + v[1] * lead) * share; for (const [s, e, p, w = .7] of stations) { const k = w * clamp((t - s) / .25) * clamp((e - t) / .25); x += (p[0] - x) * k; y += (p[1] - y) * k; } if (max) { x = clamp(x, -max[0], max[0]); y = clamp(y, -max[1], max[1]); } return [x, y]; };
    let [x, y] = want(0), vx = 0, vy = 0, z = 0; for (let i = 0; i < N; i++) { X[i] = x; Y[i] = y; Z[i] = z; const [tx, ty] = want(i * dt); vx += (freq * freq * (tx - x) - 2 * freq * vx) * dt; vy += (freq * freq * (ty - y) - 2 * freq * vy) * dt; x += vx * dt; y += vy * dt; z += (Math.min(1, Math.hypot(vx, vy) / 1800) - z) * dt * 4; }
    const read = A => t => { const q = clamp(t * 240, 0, N - 1.001), i = q | 0; return A[i] + (A[i + 1] - A[i]) * (q - i); }, zz = read(Z); return { x: read(X), y: read(Y), zoom: t => 1 - breathe * zz(t) };
  };
  /** A body that jumps from place to place and lands on the beat: S.hop([[x,y],...], [t,...], { h: height of the body }) -> { x, y, sx, sy, rz, contacts }. The points are where its feet touch */
  P.hop = (points, times, { h = 0, gravity = 5200, hold = .07, squash = .22, stretch = .14, lean = 0, height } = {}) => {
    if (points.length !== times.length) throw Error('hop(): one time for every point'); const n = points.length, G = i => height ? 8 * height / Math.max(.05, times[i + 1] - times[i] - hold) ** 2 : gravity;
    const at = t => { let i = 0; while (i < n - 1 && t >= times[i + 1]) i++; const a = points[i], d = t - times[i], land = i > 0 || t >= times[0]; let sq = 0; if (land && d >= 0) { const hit = i ? clamp((times[i] - times[i - 1]) / .45, .5, 1.25) : .0, w = 30; sq = squash * hit * (d < .034 ? Math.sin(Math.PI / 2 * d / .034) : Math.exp(-(d - .034) * 13) * Math.cos((d - .034) * w * .62)); }
      if (i === n - 1 || d < 0) return { x: a[0], y: a[1], sq, st: 0, vx: 0 }; const b = points[i + 1], T = times[i + 1] - times[i], up = T - hold, q = clamp((d - hold) / up), g = G(i), pre = d < hold ? .5 * squash * Math.sin(Math.PI * clamp(d / hold)) * (i ? .4 : 1) : 0, vy = (b[1] - a[1]) / up - g * up / 2 * (1 - 2 * q), v = d < hold ? 0 : Math.abs(vy) / (g * up / 2 + 1);
      return { x: lerp(a[0], b[0], q), y: lerp(a[1], b[1], q) - g * up * up / 2 * q * (1 - q), sq: d < hold ? sq + pre : sq * Math.exp(-(d - hold) * 26), st: stretch * v * clamp((d - hold) / .05), vx: d < hold ? 0 : (b[0] - a[0]) / up * (1 - Math.abs(2 * q - 1)) }; };
    const sy = t => { const q = at(t); return 1 - q.sq + q.st; }; return { x: t => at(t).x, y: t => at(t).y - h / 2 * sy(t), sy, sx: t => 1 / Math.max(.3, sy(t)), rz: t => lean * clamp(at(t).vx / 1500, -1, 1), contacts: times.slice(1), _span: [times[0], times[n - 1]] };
  };

  // ---------- what a power is made of: a word, a picture with a transparent ground, or a drawing ----------
  P.matterOf = function (src, o = {}) {
    if (src && src.matter) return src; const S = this, c = S.mctx;
    if (typeof src === 'string') { const z = o.size || 300, F = `${o.style || 'normal'} ${o.weight || 700} ${z}px "${o.font || 'Inter Tight'}", sans-serif`, tr = (o.tracking ?? -.02) * z + 'px', L = src.replace(/[*{}]/g, '').split('\n'), lh = z * (o.lead || 1.04); const set = x => { x.font = F; x.letterSpacing = tr; x.fontKerning = 'normal'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }; set(c); const m = c.measureText('x'), wd = L.map(l => c.measureText(l).width), w = o.w || Math.ceil(Math.max(...wd)), h = o.h || Math.ceil(lh * L.length), base = i => h / 2 - lh * L.length / 2 + lh * (i + .5) + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2, k = Math.min(1, w / Math.max(...wd));
      const glyphs = []; L.forEach((l, i) => [...l].forEach((ch, j, a) => { if (!ch.trim()) return; const x = (w - wd[i]) / 2 + c.measureText(a.slice(0, j + 1).join('')).width - c.measureText(ch).width; glyphs.push({ ch, line: i, x, y: base(i), w: c.measureText(ch).width }); }));
      return { matter: 1, w, h, says: src.replace(/\n/g, ' '), pad: z * .3, unit: z, glyphs, paint: (x, col = '#000') => { x.save(); set(x); x.fillStyle = col; if (k < 1) { x.translate(w / 2, 0); x.scale(k, 1); x.translate(-w / 2, 0); } L.forEach((l, i) => x.fillText(l, (w - wd[i]) / 2, base(i))); x.restore(); }, glyph: (x, g, col = '#000') => { x.save(); set(x); x.fillStyle = col; x.fillText(g.ch, g.x, g.y); x.restore(); } }; }
    if (src && src.width) { const w = o.w || 600, h = o.h || w * src.height / src.width, k = o.fit === 'cover' ? Math.max(w / src.width, h / src.height) : Math.min(w / src.width, h / src.height); return { matter: 1, w, h, says: '', pad: Math.min(w, h) * .1, unit: h, picture: true, paint: x => { x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip(); x.imageSmoothingQuality = 'high'; x.drawImage(src, (w - src.width * k) / 2, (h - src.height * k) / 2, src.width * k, src.height * k); x.restore(); } }; }
    if (typeof src !== 'function') throw Error('a power needs a word, a picture from S.load(), or a drawing (ctx, {w,h}) => {}'); const w = o.w || 600, h = o.h || 600; return { matter: 1, w, h, says: o.says || '', pad: Math.min(w, h) * .12, unit: Math.min(w, h), paint: (x, col = '#000') => { x.save(); x.fillStyle = x.strokeStyle = col; src(x, { w, h, t: 0, u: 0 }); x.restore(); } };
  };
  const pass = (f, n, at, by, I, v, z, F) => { let k = 0; for (let q = 0; q < n; q++) F[q] = f[at + q * by]; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (F[q] + q * q - F[r] - r * r) / (2 * (q - r)); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; f[at + q * by] = (q - r) * (q - r) + F[r]; I[at + q * by] = r; } };
  /** Distance of every point from the outline (negative inside), in units: what morphs and solids are cut from. S.field('WORD', { font, weight, size }) or S.field((ctx, {w,h}) => {...}, { w, h }) or S.field(await S.load('assets/logo.png'), { w }) */
  P.field = function (src, o = {}) {
    if (src && src.data && src.reg) return src; const m = this.matterOf(src, o), S = this, g = o.glyph, pad = Math.max(24, m.pad), x0 = g ? g.x - pad : -pad, y0 = -pad, w = g ? g.w + pad * 2 : m.w + pad * 2, h = m.h + pad * 2, k = Math.min((o.res || 2048) / Math.max(w, h), 1.7), W = Math.max(8, Math.ceil(w * k)), H = Math.max(8, Math.ceil(h * k));
    const c = new OffscreenCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.scale(W / w, H / h); x.translate(-x0, -y0); g ? m.glyph(x, g) : m.paint(x); const A = x.getImageData(0, 0, W, H).data, n = W * H, f = new Float64Array(n), ex = new Float32Array(n), ey = new Float32Array(n), al = (X, Y) => A[(clamp(Y, 0, H - 1) * W + clamp(X, 0, W - 1)) * 4 + 3] / 255; let l = W, r = -1, t = H, b = -1;
    for (let i = 0; i < n; i++) { const a = A[i * 4 + 3], X = i % W, Y = i / W | 0; if (a > 127) { if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; if (Y > b) b = Y; } const edge = (a > 4 && a < 251) || (a >= 251 && Math.min(al(X - 1, Y), al(X + 1, Y), al(X, Y - 1), al(X, Y + 1)) < .02); if (!edge) { f[i] = 1e12; continue; } const gx = al(X - 1, Y - 1) + 1.414 * al(X - 1, Y) + al(X - 1, Y + 1) - al(X + 1, Y - 1) - 1.414 * al(X + 1, Y) - al(X + 1, Y + 1), gy = al(X - 1, Y - 1) + 1.414 * al(X, Y - 1) + al(X + 1, Y - 1) - al(X - 1, Y + 1) - 1.414 * al(X, Y + 1) - al(X + 1, Y + 1), g = Math.hypot(gx, gy) || 1; ex[i] = gx / g; ey[i] = gy / g; }
    if (r < 0) throw Error('field(): nothing was drawn' + (m.says ? ` for "${m.says}"` : ' (draw with the fill colour you are given, on a transparent ground)'));
    const q = Math.max(W, H) + 2, V = new Int32Array(q), Z = new Float64Array(q), F = new Float64Array(q), Iy = new Int32Array(n), Ix = new Int32Array(n), s = new Float32Array(n); for (let i = 0; i < W; i++) pass(f, H, i, W, Iy, V, Z, F); for (let i = 0; i < H; i++) pass(f, W, i * W, 1, Ix, V, Z, F);
    for (let i = 0; i < n; i++) { const X = i % W, Y = i / W | 0, cx = Ix[i], cy = Iy[Y * W + cx], j = cy * W + cx, a = A[j * 4 + 3] / 255, nx = ex[j], ny = ey[j], vx = X - cx - nx * (a - .5), vy = Y - cy - ny * (a - .5), u = vx * nx + vy * ny, w2 = Math.max(0, Math.abs(vx * ny - vy * nx) - .8), D = Math.sqrt(u * u + w2 * w2); s[i] = (j === i ? u : A[i * 4 + 3] > 127 ? -D : D) / k; }
    const T = new Float32Array(n);
    for (let e = 0; e < 5; e++) { for (let y = 0; y < H; y++) for (let X = 0, i = y * W; X < W; X++, i++) T[i] = (s[X ? i - 1 : i] + 2 * s[i] + s[X < W - 1 ? i + 1 : i]) / 4; for (let y = 0; y < H; y++) for (let X = 0, i = y * W; X < W; X++, i++) s[i] = (T[y ? i - W : i] + 2 * T[i] + T[y < H - 1 ? i + W : i]) / 4; } // the steps of the pixels would show in a mirror
    const data = new Float32Array(n * 4); for (let y = 0, i = 0; y < H; y++) for (let X = 0; X < W; X++, i++) { data[i * 4] = s[i]; data[i * 4 + 1] = (s[X < W - 1 ? i + 1 : i] - s[X ? i - 1 : i]) * k / 2; data[i * 4 + 2] = (s[y < H - 1 ? i + W : i] - s[y ? i - W : i]) * k / 2; data[i * 4 + 3] = 1; }
    const X = p => x0 + p / k - m.w / 2, Y = p => y0 + p / k - m.h / 2, bl = X(l), br = X(r + 1), bt = Y(t), bd = Y(b + 1); return { matter: m, w: m.w, h: m.h, says: m.says, paint: m.paint, W, H, k, data, reg: [x0 + w / 2 - m.w / 2, y0 + h / 2 - m.h / 2, w, h], bb: [(bl + br) / 2, (bt + bd) / 2, (br - bl) / 2, (bd - bt) / 2], glyph: g, tex: () => (S._ft || (S._ft = new Map())).get(data) || (() => { const y = floats(S, W, H, data, true); S._ft.set(data, y); return y; })(), at: (px, py) => { const u = clamp((px - (x0 - m.w / 2)) * k, 0, W - 1) | 0, vv = clamp((py - (y0 - m.h / 2)) * k, 0, H - 1) | 0; return s[vv * W + u]; } };
  };

  // ---------- 2. morph ----------
  const outlines = f => { // the outline of a field as closed lines, by walking its zero level
    const { W, H, k, reg } = f, D = i => f.data[i * 4], st = Math.max(1, Math.round(Math.max(W, H) / 700)), nx = Math.floor((W - 1) / st), ny = Math.floor((H - 1) / st), next = new Map(), pt = new Map(), key = (x, y, v) => (y * (nx + 2) + x) * 2 + v, put = (x, y, v) => { const id = key(x, y, v); if (!pt.has(id)) { const i = y * st * W + x * st, j = v ? i + st * W : i + st, a = D(i), q = a / (a - D(j)); pt.set(id, [(x * st + (v ? 0 : q * st) + .5) / k + reg[0] - reg[2] / 2, (y * st + (v ? q * st : 0) + .5) / k + reg[1] - reg[3] / 2]); } return id; };
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * st * W + x * st, c = (D(i) < 0 ? 1 : 0) | (D(i + st) < 0 ? 2 : 0) | (D(i + st * W + st) < 0 ? 4 : 0) | (D(i + st * W) < 0 ? 8 : 0); if (!c || c === 15) continue; const t = () => put(x, y, 0), r = () => put(x + 1, y, 1), b = () => put(x, y + 1, 0), l = () => put(x, y, 1), go = (p, q) => next.set(p, q); ({ 1: () => go(l(), t()), 2: () => go(t(), r()), 3: () => go(l(), r()), 4: () => go(r(), b()), 5: () => { go(l(), t()); go(r(), b()); }, 6: () => go(t(), b()), 7: () => go(l(), b()), 8: () => go(b(), l()), 9: () => go(b(), t()), 10: () => { go(t(), r()); go(b(), l()); }, 11: () => go(b(), r()), 12: () => go(r(), l()), 13: () => go(r(), t()), 14: () => go(t(), l()) })[c](); }
    const out = [], seen = new Set(); for (const s of next.keys()) { if (seen.has(s)) continue; const L = []; let p = s; while (p != null && !seen.has(p)) { seen.add(p); L.push(pt.get(p)); p = next.get(p); } if (L.length > 8) { let a = 0; L.forEach((q, i) => { const w = L[(i + 1) % L.length]; a += q[0] * w[1] - w[0] * q[1]; }); if (Math.abs(a) > 60) out.push({ L, a: a / 2, c: L.reduce((m, q) => [m[0] + q[0] / L.length, m[1] + q[1] / L.length], [0, 0]) }); } } return out;
  };
  const even = (L, n) => { const d = [0]; for (let i = 1; i <= L.length; i++) d.push(d[i - 1] + Math.hypot(L[i % L.length][0] - L[i - 1][0], L[i % L.length][1] - L[i - 1][1])); const T = d[L.length], o = []; let j = 0; for (let i = 0; i < n; i++) { const s = T * i / n; while (d[j + 1] < s) j++; const q = (s - d[j]) / Math.max(1e-6, d[j + 1] - d[j]), a = L[j], b = L[(j + 1) % L.length]; o.push([lerp(a[0], b[0], q), lerp(a[1], b[1], q)]); } return o; };
  const marry = (A, B) => { // every outline finds its partner; the ones left over are born from, or die into, a point of the nearest
    const N = 360, pair = []; for (const sign of [1, -1]) { const a = A.filter(q => Math.sign(q.a) === sign).sort((p, q) => p.c[0] - q.c[0]), b = B.filter(q => Math.sign(q.a) === sign).sort((p, q) => p.c[0] - q.c[0]), n = Math.max(a.length, b.length), m = Math.min(a.length, b.length); for (let i = 0; i < n; i++) { const pa = a.length === n ? a[i] : m ? a[Math.floor(i * m / n)] : null, pb = b.length === n ? b[i] : m ? b[Math.floor(i * m / n)] : null, first = (s, j, own) => own.length === n || j === 0 || Math.floor((j - 1) * m / n) !== Math.floor(j * m / n); let u = pa && first(0, i, a) ? even(pa.L, N) : null, v = pb && first(0, i, b) ? even(pb.L, N) : null; if (!u && !v) continue; if (!u) { const c = pa ? pa.c : pb.c; u = v.map(q => [c[0] + (q[0] - pb.c[0]) * .02, c[1] + (q[1] - pb.c[1]) * .02]); } if (!v) { const c = pb ? pb.c : pa.c; v = u.map(q => [c[0] + (q[0] - pa.c[0]) * .02, c[1] + (q[1] - pa.c[1]) * .02]); }
      const ca = u.reduce((s, q) => [s[0] + q[0] / N, s[1] + q[1] / N], [0, 0]), cb = v.reduce((s, q) => [s[0] + q[0] / N, s[1] + q[1] / N], [0, 0]); let best = 1e30, o = 0; for (let k = 0; k < N; k += 2) { let s = 0; for (let j = 0; j < N; j += 6) { const q = v[(j + k) % N]; s += (u[j][0] - ca[0] - q[0] + cb[0]) ** 2 + (u[j][1] - ca[1] - q[1] + cb[1]) ** 2; } if (s < best) { best = s; o = k; } } pair.push([u, u.map((_, j) => v[(j + o) % N])]); } } return pair;
  };
  /** One drawn thing becomes another: S.morph('NOISE', 'ONE', { at, dur, ease, mode: 'auto'|'field'|'outline', color: ['#111','#e4572e'], font, weight, size, a:{}, b:{} }). At .5 the ink is the average of the two, never less */
  P.morph = function (a, b, o = {}) {
    const S = this, A = S.field(a, { ...o, ...(o.a || {}) }), B = S.field(b, { ...o, ...(o.b || {}) }), at = o.at ?? .3, dur = o.dur ?? .55, e = curve(o.ease || 'swift'), born = o.on || 0, prog01 = t => clamp((t + born - at) / dur), C = [].concat(o.color || '#111'), c0 = C[0], c1 = C[1] || c0, w = Math.max(A.reg[2] + Math.abs(A.reg[0]) * 2, B.reg[2] + Math.abs(B.reg[0]) * 2), h = Math.max(A.reg[3] + Math.abs(A.reg[1]) * 2, B.reg[3] + Math.abs(B.reg[1]) * 2) * 1.02;
    const oa = o.mode === 'field' ? [] : outlines(A), ob = o.mode === 'field' ? [] : outlines(B), mode = o.mode || (oa.length === ob.length && oa.length <= 2 ? 'outline' : 'field'), put = (c, F, col, al = 1) => { c.save(); c.globalAlpha *= al; c.translate((w - F.w) / 2, (h - F.h) / 2); F.paint(c, col); c.restore(); }, tell = (c, { t }) => { const p = e(prog01(t)); if (p < .35) put(c, A, '#000'); else if (p > .65) put(c, B, '#000'); };
    const more = { at: born, starts: o.starts ?? at, busy: t => t + born > at - .02 && t + born < at + dur }, says = [A.says, B.says].filter(Boolean).join(' ');
    if (mode === 'outline') { const M = marry(oa, ob), ra = hex(c0), rb = hex(c1); return Object.assign(layer(S, o, w, h, says, tell, null, more), { gpu: undefined, fn: (c, q) => { if (pen(c)) return tell(c, q); const x = prog01(q.t), p = e(x); if (x <= 0) return put(c, A, c0); if (x >= 1) return put(c, B, c1); const col = clamp((p - .1) / .8); c.fillStyle = `rgb(${ra.map((v, i) => Math.round(lerp(v, rb[i], col) * 255)).join(',')})`; c.translate(w / 2, h / 2); c.beginPath(); for (const [u, v] of M) { u.forEach((s, i) => { const X = lerp(s[0], v[i][0], p), Y = lerp(s[1], v[i][1], p); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); } c.fill('nonzero'); } }); }
    // how much to swell at every point of the way, so that the ink goes from one amount to the other in a straight line
    const melt = S.f16 ? o.melt ?? 5.4 : 0, G = 72, soft = (F, x, y, r) => r < 1 ? F.at(x, y) : (F.at(x, y) + F.at(x - r, y) + F.at(x + r, y) + F.at(x, y - r) + F.at(x, y + r)) / 5, share = F => { let n = 0; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (F.at(F.bb[0] + ((x + .5) / G * 2.4 - 1.2) * F.bb[2], F.bb[1] + ((y + .5) / G * 2.4 - 1.2) * F.bb[3]) < 0) n++; return n; }, na = share(A), nb = share(B), need = [...Array(21)].map((_, i) => { const p = i / 20; if (!i || i === 20) return 0; const M = A.bb.map((v, j) => lerp(v, B.bb[j], p)), bl = 2 ** (melt * 4 * p * (1 - p)) * .55, ka = lerp(1, Math.min(M[2] / A.bb[2], M[3] / A.bb[3]), .5), kb = lerp(1, Math.min(M[2] / B.bb[2], M[3] / B.bb[3]), .5), v = []; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const X = (x + .5) / G * 2.4 - 1.2, Y = (y + .5) / G * 2.4 - 1.2; v.push(lerp(soft(A, A.bb[0] + X * A.bb[2], A.bb[1] + Y * A.bb[3], bl / A.k) * ka, soft(B, B.bb[0] + X * B.bb[2], B.bb[1] + Y * B.bb[3], bl / B.k) * kb, p)); } v.sort((p, q) => p - q); return v[Math.round(lerp(na, nb, p))]; }), swell = p => { const q = p * 20, i = Math.min(19, q | 0); return lerp(need[i], need[i + 1], q - i); };
    return layer(S, o, w, h, says, tell, (S, L, { t, d }) => { const p = e(prog01(t)), key = p + '|' + d; if (L._w && L._key === key) return; const k = canvasOf(S, L, Math.min(d, S.px * 1.5)); L._key = key; wipeOut(S, L._w); S.gl.disable(S.gl.BLEND); const ta = A.tex(), tb = B.tex(); S.tex(1, tb); S.tex(0, ta); S.use(prog(S, 'morph', SCREEN, MORPH), { T: 0, T2: 1, reg: A.reg, reg2: B.reg, A: A.bb, B: B.bb, lay: [w, h], p: clamp(p), sw: swell(clamp(p)) + (p > 1 ? (p - 1) * 40 : 0), px: 1 / k, melt, ca: plain(c0), cb: plain(c1) }); quad(S); done(S); }, more);
  };

  // ---------- 3. solid ----------
  /** A word or a mark cut out of a real material, in a small studio of soft boxes. Numbers may be functions of t or keyframes: yaw pitch roll light (degrees, turns the room) bevel depth.
      material: chrome gold clay paper glass-dark, or { base: 'clay', color: '#e4572e', rough } ; stand: 'floor' | 'wall' | null ; letters: { stagger, dur, from } = they get up one by one */
  P.solid = function (src, o = {}) {
    const S = this, spec = typeof o.material === 'object' ? o.material : { base: o.material || 'chrome' }, base = MATERIALS[spec.base || 'chrome']; if (!base) throw Error(`solid(): no material "${spec.base}": ${Object.keys(MATERIALS).join(', ')}`); const tint = o.color || spec.color, M = { grain: 0, coat: 0, ...base, ...spec, base: base.metal ? base.base : lin(tint || base.base), f0: base.metal && tint ? lin(tint) : spec.f0 || base.f0 }, m = S.matterOf(src, o), flip = o.letters && m.glyphs ? { stagger: .09, dur: .8, from: -96, at: 0, ease: spring(.16), ...(o.letters === true ? {} : o.letters) } : null, depth = o.depth ?? m.unit * .2, bevel = o.bevel ?? m.unit * .022, stand = o.stand === undefined ? 'floor' : o.stand, parts = flip ? m.glyphs.map(g => S.field(m, { ...o, glyph: g })) : [S.field(m, o)], to = o.into && S.field(o.into.to, { ...o, ...o.into }), into = to && stand === 'floor' ? (dy => ({ tex: to.tex, reg: [to.reg[0], to.reg[1] + dy, to.reg[2], to.reg[3]], bb: [to.bb[0], to.bb[1] + dy, to.bb[2], to.bb[3]] }))(parts[0].bb[1] + parts[0].bb[3] - to.bb[1] - to.bb[3]) : to;
    const bb = parts.reduce((b, f) => [Math.min(b[0], f.bb[0] - f.bb[2]), Math.min(b[1], f.bb[1] - f.bb[3]), Math.max(b[2], f.bb[0] + f.bb[2]), Math.max(b[3], f.bb[1] + f.bb[3])], into ? [into.bb[0] - into.bb[2], into.bb[1] - into.bb[3], into.bb[0] + into.bb[2], into.bb[1] + into.bb[3]] : [1e9, 1e9, -1e9, -1e9]), Dm = typeof depth === 'number' ? depth : m.unit * .3, far = Math.max(Dm * 2.2, stand === 'floor' ? (bb[3] - bb[1]) * .5 : 0), w = o.canvas ? o.canvas[0] : (bb[2] - bb[0]) * 1.12 + far * 2, h = o.canvas ? o.canvas[1] : (bb[3] - bb[1]) * (o.gloss ? 2.7 : 1.3) + Dm * 3.2, E = o.distance || 2400, R0 = Math.max(bb[2] - bb[0], (bb[3] - bb[1]) * 1.4) * .56, n = (v, t, d) => val(v, t, 0, d), born = o.at || 0;
    const L0 = layer(S, o, w, h, m.says, c => { c.save(); c.translate((w - m.w) / 2, (h - m.h) / 2); m.paint(c); c.restore(); }, (S, L, { t, d }) => {
      const gl = S.gl, k = Math.min(d, S.px * (o.sharp || 1)), yaw = n(o.yaw, t, 0) * D2R, pit = n(o.pitch, t, stand === 'floor' ? 7 : 0) * D2R, rol = n(o.roll, t, 0) * D2R, la = n(o.light, t, 0) * D2R, D = Math.max(1, n(depth, t) / 2), r = Math.min(n(bevel, t), D * .98), mo = into ? curve(into.ease || o.into.ease || 'swift')(clamp((t - (o.into.at || 0)) / (o.into.dur || .8))) : 0;
      const open = flip ? parts.map((_, i) => flip.from * (1 - curve(flip.ease)(clamp((t - flip.at - i * flip.stagger) / flip.dur)))) : [0], key = [k, yaw, pit, rol, la, D, r, mo, ...open].map(x => +x.toFixed(5)).join(); if (L._w && L._key === key) return; const kk = canvasOf(S, L, k); L._key = key; wipeOut(S, L._w);
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cz = Math.cos(rol), sz = Math.sin(rol), O = [[cy * cz, sz, -sy * cz], [-cy * sz, cz, sy * sz], [sy, 0, cy]], pr = prog(S, 'solid', SCREEN, SOLID), up = [0, Math.cos(pit), -Math.sin(pit)], fw = [0, Math.sin(pit), Math.cos(pit)], fy = -bb[3], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const U = parts.map((f, i) => { const a = open[i] * D2R, c = Math.cos(a), s = Math.sin(a), H = [0, -f.bb[1] - f.bb[3], 0], mul = q => [0, 1, 2].map(j => O[0][j] * q[0] + O[1][j] * q[1] + O[2][j] * q[2]), Q = [O[0], mul([0, c, s]), mul([0, -s, c])], off = [0, H[1] - c * H[1], s * H[1]], hb = mo ? [bb[0] + (bb[2] - bb[0]) / 2, bb[1] + (bb[3] - bb[1]) / 2, (bb[2] - bb[0]) / 2, (bb[3] - bb[1]) / 2] : f.bb; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let j = 0; j < 8; j++) { const p = [hb[0] + (j & 1 ? 1 : -1) * (hb[2] + 3), -hb[1] + (j & 2 ? 1 : -1) * (hb[3] + 3), (j & 4 ? 1 : -1) * (D + 2)].map((v, i) => v - off[i]), w3 = [0, 1, 2].map(j => Q[0][j] * p[0] + Q[1][j] * p[1] + Q[2][j] * p[2]), z = E / Math.max(50, E - dot(w3, fw)), X = w3[0] * z, Y = -dot(w3, up) * z; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } return { f, hb, Q, off, box: [x0, y0, x1, y1], hid: open[i] < -91 }; });
      const cut = b => { const W = L._w.w, H = L._w.h, x = Math.max(0, Math.floor((b[0] + w / 2) * kk) - 2), y = Math.max(0, Math.floor((b[1] + h / 2) * kk) - 2); gl.scissor(x, y, Math.max(0, Math.min(W, Math.ceil((b[2] + w / 2) * kk) + 2) - x), Math.max(0, Math.min(H, Math.ceil((b[3] + h / 2) * kk) + 2) - y)); }, all = (pass, q) => { S.tex(1, into ? into.tex() : q.f.tex()); S.tex(0, q.f.tex()); S.use(pr, { T: 0, T2: 1, reg: q.f.reg, reg2: into ? into.reg : q.f.reg, bb: q.hb, lay: [w, h], E, pit, D, r, R0, fy, crown: M.crown, rough: M.rough, metal: M.metal, expo: M.expo * (o.exposure || 1), la, grain: M.grain, pass, mo, swell: into ? 4 * mo * (1 - mo) * m.unit * .07 : 0, gloss: stand === 'floor' ? o.gloss ?? 0 : 0, coat: M.coat, Q0: q.Q[0], Q1: q.Q[1], Q2: q.Q[2], off: q.off, f0: M.f0, base: M.base, key: o.key ? lin(o.key) : [1, 1, 1], AA: o.rays || 4, stand: stand === 'floor' ? 1 : stand === 'wall' ? 2 : 0 }); quad(S); };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); if (stand) for (const q of U) if (!q.hid) { const b = q.box, z = far; cut(stand === 'floor' ? [b[0] - z, Math.min(b[3] - Dm * 2, b[1] + (b[3] - b[1]) * .55), b[2] + z, b[3] + Math.max(Dm * 4.4, o.gloss ? (b[3] - b[1]) : 0)] : [b[0] - z, b[1] - z, b[2] + z, b[3] + z]); all(1, q); } for (const q of U) if (!q.hid) { cut(q.box); all(0, q); } gl.disable(gl.SCISSOR_TEST); done(S);
    }, { at: born, lands: flip ? born + flip.at + flip.dur + flip.stagger * (parts.length - 1) : undefined, floorY: bb[3] }); return L0;
  };

  // ---------- 4. gather ----------
  const SIDE = { left: [1, 0], right: [-1, 0], top: [0, 1], bottom: [0, -1], centre: [1, 0], center: [1, 0] };
  /** Dust that becomes a word, a mark or a photograph, and then is that thing: S.gather('SALT', { font, size, color, at, dur: 2.2, from: 'left'|'right'|'top'|'bottom'|'center', origin: [x, y], scatter: .22, release: { at, dur, to: 'right' } }). at = first grain moves, release.at in seconds of the shot */
  P.gather = function (src, o = {}) {
    const S = this, m = S.matterOf(src, { fit: 'cover', ...o }), dur = o.dur ?? 2.2, born = o.at || 0, col = [].concat(o.colors || o.color || '#111'), rel = o.release ? { dur: 1.6, to: 'right', ...o.release } : null, st = o.step || Math.max(o.max ? 0 : 3.4, Math.sqrt(m.w * m.h * (m.picture ? 1 : .34) / (o.max || 9000))), gw = Math.ceil((m.w + m.pad * 2) / st / 2) * 2, gh = Math.ceil((m.h + m.pad * 2) / st / 2) * 2, c = new OffscreenCanvas(gw, gh), x = c.getContext('2d', { willReadFrequently: true }), r = rng(o.seed || 5), short = Math.min(S.W, S.H);
    x.setTransform(1 / st, 0, 0, 1 / st, gw / 2 - m.w / 2 / st, gh / 2 - m.h / 2 / st); x.imageSmoothingQuality = 'high'; m.paint(x, col[0]); const I = x.getImageData(0, 0, gw, gh).data, H = [], K = [], C = col.map(plain); for (let i = 0; i < gw * gh; i++) { const a = I[i * 4 + 3]; if (a < 90) continue; H.push(((i % gw) - gw / 2 + .5) * st, ((i / gw | 0) - gh / 2 + .5) * st, 0, 0); if (m.picture) K.push(I[i * 4] / 255, I[i * 4 + 1] / 255, I[i * 4 + 2] / 255, 1); else K.push(...C[Math.floor(r() * C.length)], 1); } const n = H.length / 4, tw = 256, th = Math.max(1, Math.ceil(n / tw)), full = A => { const f = new Float32Array(tw * th * 4); f.set(A); return f; }; if (!n) throw Error('gather(): nothing was drawn');
    const amp = (o.scatter ?? .2) * short, w = o.canvas ? o.canvas[0] : Math.min(m.w + (amp + 90) * 2, S.W * 1.1), h = o.canvas ? o.canvas[1] : Math.min(m.h + (amp + 90) * 2, S.H * 1.1), big = rel || o.origin, lw = big ? Math.max(w, S.W) : w, lh = big ? Math.max(h, S.H * .9) : h, end = dur * 1.02, D = SIDE[o.from || 'left'], RD = rel ? Array.isArray(rel.to) ? rel.to : { right: [1, -.12], left: [-1, -.12], up: [.1, -1], down: [.05, 1] }[rel.to] : [1, 0], ra = rel ? rel.at - born : 0; if (!D || !RD) throw Error('gather(): from left right top bottom center; release.to left right up down or [x, y]');
    return layer(S, o, lw, lh, m.says, (c, { t }) => { if (t < dur * .75 || (rel && t > ra + rel.dur * .3)) return; c.save(); c.translate((lw - m.w) / 2, (lh - m.h) / 2); m.paint(c); c.restore(); }, (S, L, { t, d }) => {
      const gl = S.gl, still = t > end && (!rel || t < ra), gone = rel && t > ra + rel.dur * 1.1, key = still ? 'still' + d : gone ? 'gone' : ''; if (key && L._w && L._key === key) return; const k = canvasOf(S, L, Math.min(d, S.px * 1.25)); L._key = key; wipeOut(S, L._w); if (gone) return done(S); S._gt = S._gt || new Map(); let q = S._gt.get(m); if (!q || q.st !== st) { const cr = S.raster(m.w, m.h, Math.min(d, S.px * 1.5), x => m.paint(x, col[0]), m.pad); q = { st, g: floats(S, tw, th, full(H)), c: floats(S, tw, th, full(K)), pic: S.upload(cr) }; S._gt.set(m, q); }
      const V = { t, dt: Math.max(1e-4, S.dt || 1 / 60), dur, rat: rel ? ra : -1, rdur: rel ? rel.dur : 1, stp: st, dot_: o.dot || st * .5, half_: [m.w / 2, m.h / 2], dir: D, rdir: RD, org: o.origin ? [o.origin[0], o.origin[1], 1, o.originSize || 60] : [0, 0, 0, 0], ctr: /^cent/.test(o.from || '') ? 1 : 0, lay: [lw, lh] };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (o.settle !== false) { S.tex(0, q.pic.t); S.use(prog(S, 'dusted', SCREEN, DUSTED), { ...V, T: 0, size: [m.w + m.pad * 2, m.h + m.pad * 2] }); quad(S); } if (!still) { S.tex(1, q.c); S.tex(0, q.g); S.use(prog(S, 'dots', DOTS_V, DOTS_F), { ...V, G: 0, C: 1, amp, swirl: o.swirl ?? .9, fly: rel ? rel.far || short * .55 : 1, aa: .75 / k }); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); } done(S);
    }, { at: born, lands: born + dur, dots: n, busy: t => t < end || (rel && t > ra - .02 && t < ra + rel.dur * 1.1) });
  };

  // ---------- 5. shatter ----------
  const clipTo = (P, nx, ny, c) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], p = a[0] * nx + a[1] * ny - c, q = b[0] * nx + b[1] * ny - c; if (p <= 0) o.push(a); if ((p < 0 && q > 0) || (p > 0 && q < 0)) { const s = p / (p - q); o.push([lerp(a[0], b[0], s), lerp(a[1], b[1], s)]); } } return o; };
  const shards = (w, h, hit, o, r) => {
    const R = Math.hypot(w / 2 + Math.abs(hit[0]), h / 2 + Math.abs(hit[1])), box = P => clipTo(clipTo(clipTo(clipTo(P, 1, 0, w / 2), -1, 0, w / 2), 0, 1, h / 2), 0, -1, h / 2), out = [], n = o.pieces || 90;
    if (o.style === 'stone') { const s = [...Array(n)].map((_, i) => { if (i < n * .4) { const a = r() * 6.28, d = r() ** .7 * R * .3; return [clamp(hit[0] + Math.cos(a) * d, -w / 2, w / 2), clamp(hit[1] + Math.sin(a) * d, -h / 2, h / 2)]; } return [(r() - .5) * w, (r() - .5) * h]; }); s.forEach((a, i) => { let P = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]; s.forEach((b, j) => { if (i === j || !P.length) return; const x = b[0] - a[0], y = b[1] - a[1]; P = clipTo(P, x, y, (b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2) / 2); }); if (P.length > 2) out.push(P); }); return out; }
    const rays = Math.max(7, Math.round(Math.sqrt(n * 1.9))), rings = Math.max(3, Math.round(n / rays / 1.25)), A = [...Array(rays)].map((_, i) => (i + (r() - .5) * .75) / rays * 6.2832 + r() * .02), grid = [...Array(rings + 1)].map((_, j) => A.map(a => { const q = j === 0 ? 0 : j === rings ? 1.6 : (j / rings) ** 1.75 * (1 + (r() - .5) * .5), b = a + (j && j < rings ? (r() - .5) * .22 / Math.sqrt(j) : 0); return [hit[0] + Math.cos(b) * q * R, hit[1] + Math.sin(b) * q * R]; }));
    for (let j = 0; j < rings; j++) for (let i = 0; i < rays; i++) { const k = (i + 1) % rays, q = j ? [grid[j][i], grid[j + 1][i], grid[j + 1][k], grid[j][k]] : [grid[0][i], grid[1][i], grid[1][k]], cutIt = q.length === 4 && r() < (j === rings - 1 ? .85 : .4), T = cutIt ? r() < .5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]] : [q]; for (const t of T) { const P = box(t); if (P.length > 2) out.push(P); } } return out;
  };
  /** A picture breaks where it is hit: S.shatter(await S.load('assets/app.png'), { w, h, at: 1.2, hit: [80, -140], pieces: 90, style: 'glass'|'stone', force, gravity, hang, slow }). The source may also be a drawing (ctx,{t,w,h}) => {} or a static draw layer. Whole until `at`; hit in units from its centre. slow: (s) => s turns seconds after the hit into seconds of physics */
  P.shatter = function (src, o = {}) {
    const S = this, isL = src && typeof src.fn === 'function', w = o.w || (isL && src.w) || 800, h = o.h || (isL && src.h) || (src && src.width ? w * src.height / src.width : 800), at = o.at ?? 1, born = o.on || 0, hit = o.hit || [0, 0], r = rng(o.seed || 11), glass = (o.style || 'glass') === 'glass', th = (o.thick ?? (glass ? 7 : 16)) / 2, says = o.says || (isL && src.says) || '', paint = isL ? c => src.fn(c, { t: src.still ?? at, u: 0, w, h, dur: 1 }) : typeof src === 'function' ? c => src(c, { t: at, u: 0, w, h }) : S.matterOf(src, { w, h, fit: 'cover' }).paint, polys = shards(w, h, hit, { style: o.style, pieces: o.pieces }, r), V = [];
    for (const P of polys) { let A = 0, cx = 0, cy = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = p[0] * q[1] - q[0] * p[1]; A += k; cx += (p[0] + q[0]) * k; cy += (p[1] + q[1]) * k; }); if (Math.abs(A) < 30) continue; cx /= 3 * A; cy /= 3 * A; const s = [r(), r(), r(), r()], Q = A > 0 ? P : [...P].reverse(), put = (x, y, z, n, e) => V.push(x - cx, y - cy, z, cx, cy, ...n, e, ...s); for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = Math.abs((b[0] - a[0]) * (a[1] - cy) - (a[0] - cx) * (b[1] - a[1])) / l; for (const z of [th, -th]) { const N = [0, 0, Math.sign(z)]; put(cx, cy, z, N, e); put(a[0], a[1], z, N, 0); put(b[0], b[1], z, N, 0); } const N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]; for (const [p, z] of [[a, th], [b, th], [b, -th], [a, th], [b, -th], [a, -th]]) put(p[0], p[1], z, N, 9); } }
    const X = typeof o.x === 'number' ? Math.abs(o.x) : 0, Y = typeof o.y === 'number' ? Math.abs(o.y) : 0, lw = o.canvas ? o.canvas[0] : Math.max(w, S.W + X * 2), lh = o.canvas ? o.canvas[1] : Math.max(h, S.H + Y * 2), last = o.last ?? 3, data = new Float32Array(V), count = V.length / 13, tell = (c, { t }) => { if (t + born > at + .12) return; c.save(); c.translate((lw - w) / 2, (lh - h) / 2); paint(c); c.restore(); };
    return layer(S, o, lw, lh, says, tell, (S, L, { t, d }) => {
      const gl = S.gl, T = t + born - at, key = T <= 0 ? 'whole' + d : T > last ? 'gone' : ''; if (key && L._w && L._key === key) return; const k = canvasOf(S, L, Math.min(d, S.px * (o.sharp || 1))), W = L._w.w, H = L._w.h; L._key = key; wipeOut(S, L._w); if (T > last) return done(S); S._br = S._br || new Map(); let q = S._br.get(data); const pr = prog(S, 'break', BREAK_V, BREAK_F);
      if (!q) { q = { vao: gl.createVertexArray(), b: gl.createBuffer(), pic: S.upload(S.raster(w, h, Math.min(d, S.px * 1.5), paint)) }; gl.bindVertexArray(q.vao); gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); let f = 0; for (const [n, c] of [['a', 3], ['C', 2], ['N', 3], ['e', 1], ['k', 4]]) { const l = gl.getAttribLocation(pr.p, n); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 52, f * 4); } f += c; } gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, S.vb); S._br.set(data, q); }
      const ms = S._ms && S._ms.w === W && S._ms.h === H ? S._ms : (() => { if (S._ms) { gl.deleteFramebuffer(S._ms.f); gl.deleteRenderbuffer(S._ms.c); gl.deleteRenderbuffer(S._ms.z); } const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), M = { w: W, h: H, f: gl.createFramebuffer(), c: gl.createRenderbuffer(), z: gl.createRenderbuffer() }; gl.bindRenderbuffer(gl.RENDERBUFFER, M.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, W, H); gl.bindRenderbuffer(gl.RENDERBUFFER, M.z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, M.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, M.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, M.z); return S._ms = M; })();
      S.bind(ms); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); S.tex(0, q.pic.t); const f = o.force ?? 900; S.use(pr, { T: 0, lay: [lw, lh], hit, size: [w, h], t: T <= 0 ? -1 : o.slow ? o.slow(T) : T, E: 2600, spd: Math.hypot(w, h) / (o.crack ?? .22), force: f, grav: o.gravity ?? 2600, hang: o.hang ?? .12, spin: o.spin ?? 3.4, rise: o.rise ?? 1.1, gloss: o.gloss ?? (glass ? .8 : .12), on: T > 0 ? 1 : 0, edge: plain(o.edge || (glass ? '#dff1ee' : '#8d8478')), px: 1 / k }); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, count); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, L._w.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); done(S);
    }, { at: born, starts: o.starts ?? at, shards: polys.length, busy: t => t + born > at - .02 && t + born < at + last });
  };

  // ---------- 6. the movement of something in a clip, given to a layer of ours ----------
  /** S.clone(await S.json('out/track-ref.json'), { dur, amount: 1, still: true, smooth: .2 }) -> { x, y, s, rz }: the path, the timing and the weight of the reference, none of its pictures. still: without the movement of its camera */
  P.clone = function (j, { dur, amount = 1, still = true, smooth = .2, size = this.H, at = 0 } = {}) {
    const K0 = (still && j.still) || j.keys, last = K0[K0.length - 1][0] - K0[0][0], n = Math.round(smooth * 10), K = K0.map((q, i) => { const r = Math.min(n, i, K0.length - 1 - i), a = [0, 0, 0, 0]; let w = 0; for (let d = -r; d <= r; d++) { const g = r + 1 - Math.abs(d); w += g; for (let c = 0; c < 4; c++) a[c] += K0[i + d][c + 1] * g; } return a.map(v => v / w); }), rate = (dur || last) / last;
    const get = c => t => { const q = clamp((t - at) / rate / last, 0, 1) * (K.length - 1), i = Math.min(K.length - 2, q | 0), f = q - i, p = K[Math.max(0, i - 1)][c], a = K[i][c], b = K[i + 1][c], e = K[Math.min(K.length - 1, i + 2)][c]; return a + .5 * f * (b - p + f * (2 * p - 5 * a + 4 * b - e + f * (3 * (a - b) + e - p))); }, X = get(0), Y = get(1), Z = get(2), R = get(3);
    return { x: t => X(t) * size * amount, y: t => Y(t) * size * amount, s: t => 1 + (Z(t) - 1) * amount, rz: t => R(t) * amount, dur: dur || last, _span: [at, at + (dur || last)] };
  };
}

/** Follows what is inside a box (shares of the picture: centre x, y, width, height), frame by frame. frame(t) -> picture. motion = globalMotion of edit.js */
async function trackObject({ frame, width, height, fps, from, to, box, motion, eases }) {
  const A = height / width, bw = box[2], bh = box[3] * A, tw = 72, th = Math.max(36, Math.min(130, Math.round(tw * bh / bw))), cv = (w, h) => new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }), W = cv(tw, th), S = cv(72, 72), F = cv(160, Math.round(160 * A / 2) * 2), grey = c => { const { width: w, height: h } = c.canvas, d = c.getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0; i < g.length; i++) g[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; return g; };
  const cut = (c, pic, x, y, ww, r) => { const w = c.canvas.width, h = c.canvas.height, k = w / ww; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(-r); c.scale(k, k); c.translate(-x, -y); c.imageSmoothingQuality = 'high'; c.drawImage(pic, 0, 0, 1, A); return grey(c); }; // units: the width of the picture is 1
  const alike = (a, b) => { let ma = 0, mb = 0, n = a.length; for (let i = 0; i < n; i++) { ma += a[i]; mb += b[i]; } ma /= n; mb /= n; let s = 0, p = 1e-6, q = 1e-6; for (let i = 0; i < n; i++) { const u = a[i] - ma, v = b[i] - mb; s += u * v; p += u * u; q += v * v; } return s / Math.sqrt(p * q); };
  let x = box[0], y = box[1] * A, s = 1, r = 0, vx = 0, vy = 0, pic = await frame(from), ref = cut(W, pic, x, y, bw, 0), base = { s: 1, r: 0 }, prev, cam = { x: 0, y: 0, z: 1, r: 0 }, lost = null, weak = 0; F.drawImage(pic, 0, 0, F.canvas.width, F.canvas.height); prev = grey(F); let sd = 0, m0 = 0; for (const v of ref) m0 += v / ref.length; for (const v of ref) sd += (v - m0) ** 2 / ref.length; if (Math.sqrt(sd) < 6) throw Error('track: the box is almost flat, there is nothing to follow. Put it on something with edges or texture');
  const keys = [[0, 0, 0, 1, 0, 1]], still = [[0, 0, 0, 1, 0]], poses = [[from, x, y, 1, 0]], x0 = x, y0 = y, N = Math.round((to - from) * fps), T = 24, small = g => { const o = new Float32Array(T * T); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) o[j * T + i] = g[Math.floor((j + .5) / T * th) * tw + Math.floor((i + .5) / T * tw)]; return o; };
  for (let f = 1; f <= N; f++) { const t = from + f / fps; pic = await frame(t); F.setTransform(1, 0, 0, 1, 0, 0); F.drawImage(pic, 0, 0, F.canvas.width, F.canvas.height); const full = grey(F), c = motion(prev, full, F.canvas.width, F.canvas.height); prev = full; cam = { x: cam.x * c.zoom + c.x, y: cam.y * c.zoom + c.y, z: cam.z * c.zoom, r: cam.r + c.roll };
    let nx = x + vx, ny = y + vy; const sq = Math.sqrt(bw * bh) * s, wide = cut(S, pic, nx, ny, sq * 3, r), tpl = small(ref); let best = -2, bx = 0, by = 0; for (let j = -24; j <= 24; j += 2) for (let i = -24; i <= 24; i += 2) { const o = new Float32Array(T * T); for (let b = 0; b < T; b++) for (let a = 0; a < T; a++) o[b * T + a] = wide[Math.min(71, Math.max(0, 36 + j + Math.round((b + .5 - T / 2) * bh / Math.sqrt(bw * bh)))) * 72 + Math.min(71, Math.max(0, 36 + i + Math.round((a + .5 - T / 2) * bw / Math.sqrt(bw * bh))))]; const q = alike(tpl, o) - Math.hypot(i, j) * .003; if (q > best) { best = q; bx = i; by = j; } } const ux = bx / 24 * sq, uy = by / 24 * sq; nx += Math.cos(r) * ux - Math.sin(r) * uy; ny += Math.sin(r) * ux + Math.cos(r) * uy; let ns = s, nr = r, ok = alike(ref, cut(W, pic, nx, ny, bw * ns, nr));
    for (let k = 0; k < 4; k++) { const m = motion(ref, cut(W, pic, nx, ny, bw * ns, nr), tw, th), q = [nx + (Math.cos(nr) * m.x - Math.sin(nr) * m.y) * bw * ns, ny + (Math.sin(nr) * m.x + Math.cos(nr) * m.y) * bw * ns, ns * Math.min(1.25, Math.max(.8, m.zoom)), nr + Math.max(-.3, Math.min(.3, m.roll))], g = alike(ref, cut(W, pic, q[0], q[1], bw * q[2], q[3])); if (!(g > ok + 1e-4)) break; [nx, ny, ns, nr] = q; ok = g; }
    weak = ok < .55 ? weak + 1 : 0; if (weak > 3 || nx < -.1 || nx > 1.1 || ny < -.1 * A || ny > 1.1 * A) { lost = +(t - weak / fps).toFixed(2); const n = Math.max(2, keys.length - weak + 1); keys.length = still.length = poses.length = n; break; } vx = nx - x; vy = ny - y; x = nx; y = ny; s = ns; r = nr; if (ok > .7 && ok < .9 && f % 8 === 0) ref = cut(W, pic, x, y, bw * s, r); // it has changed face: this is what it looks like now
    const R4 = v => +v.toFixed(5), deg = v => +(v * 180 / Math.PI).toFixed(3), q = [(x - .5 - cam.x) / cam.z, (y - A / 2 - cam.y) / cam.z]; keys.push([R4(f / fps), R4((x - x0) / A), R4((y - y0) / A), R4(s), deg(r), +ok.toFixed(3)]); still.push([R4(f / fps), R4((q[0] - x0 + .5) / A), R4((q[1] - y0 + A / 2) / A), R4(s / cam.z), deg(r - cam.r)]); poses.push([t, x, y, s, r]); }
  return { fps, from, to: +(from + keys[keys.length - 1][0]).toFixed(3), box, keys, still, lost, reading: readMove(still, fps, eases), poses };
}
/** Words for an animator: when it goes fastest, whether it goes past its place, which curve it is */
function readMove(K, fps, eases = {}) {
  const v = K.map((q, i) => i ? Math.hypot(q[1] - K[i - 1][1], q[2] - K[i - 1][2]) : 0), sm = v.map((_, i) => (v[Math.max(0, i - 1)] + 2 * v[i] + v[Math.min(v.length - 1, i + 1)]) / 4), top = Math.max(...sm), pk = sm.indexOf(top), end = K[K.length - 1], net = [end[1], end[2]], L = Math.hypot(...net), way = sm.reduce((a, b) => a + b, 0), out = { peakFrame: pk, peakSecond: K[pk][0], peakSpeed: +(top * fps).toFixed(3), distance: +L.toFixed(3), path: +way.toFixed(3) }; if (top * fps < .02) return { ...out, says: 'it hardly moves: there is no movement to copy here' };
  if (L < .02 || L < way * .3) return { ...out, says: `it comes and goes (${way.toFixed(2)} heights of path, ${L.toFixed(2)} from start to end), fastest at frame ${pk}: use its keys, no single curve describes it` };
  let a = sm.findIndex(q => q > top * .06), b = sm.length - 1; while (b > a + 3 && sm[b] < top * .06) b--; a = Math.max(0, a - 1); let best = null; const fit = (a, b) => { const p0 = K[a], ax = K[b][1] - p0[1], ay = K[b][2] - p0[2], P = K.slice(a, b + 1).map(q => ((q[1] - p0[1]) * ax + (q[2] - p0[2]) * ay) / (ax * ax + ay * ay)); return { P, over: Math.max(...P) - 1 }; };
  for (const a1 of [a, a + 1]) for (let b1 = b; b1 <= Math.min(K.length - 1, b + Math.round((b - a) * .8)); b1++) { const { P } = fit(a1, b1); for (const n in eases) { const e = P.reduce((s, q, i) => s + Math.abs(q - eases[n](i / (P.length - 1))), 0) / P.length; if (!best || e < best[1] - .0005) best = [n, e, b1, a1]; } } if (best && best[1] < .03) { a = best[3]; b = best[2]; } const { over } = fit(a, b), frames = b - a, pf = pk - a;
  return { ...out, start: K[a][0], frames, overshoot: +Math.max(0, over).toFixed(3), ease: best ? best[0] : null, error: best ? +best[1].toFixed(3) : null, says: `moves for ${frames} frames from ${K[a][0].toFixed(2)} s, fastest at frame ${pf} of ${frames} (${Math.round(pf / frames * 100)}%), ${over > .015 ? `goes ${Math.round(over * 100)}% past its place` : 'does not go past its place'}, ${best && best[1] < .03 ? `it is "${best[0]}"` : `nearest curve "${best ? best[0] : '-'}" but ${Math.round((best ? best[1] : 1) * 100)}% away: use its keys`}` };
}

CMO_ENGINE.powers = { trackObject, default: default_ };
})();
(() => {
// cmo-studio film engine: WebGL2 compositor with a real 3D camera, shutter motion blur,
// depth of field, multi-viewport shots, transitions, per-shot grading and a lens pass.
// World units: 1 unit = 1 px of a 1080-class frame. x right, y down, z toward the viewer, origin = centre.

const { renderWorld } = CMO_ENGINE.world;
const { openClip } = CMO_ENGINE.footage;
const { applyFx, clock, isMask } = CMO_ENGINE.fx;
const { applyMasks } = CMO_ENGINE.masks;
const powers = CMO_ENGINE.powers.default;
const { toWords, cutList, timeline, borrowCamera, followFocus, placeScore } = CMO_ENGINE.edit;

// ---------- math, easing, keyframes ----------
const R = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const map = (x, a, b, c = 0, d = 1) => lerp(c, d, clamp((x - a) / (b - a)));
const rng = seed => { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const noise = (t, seed = 0) => { const h = n => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); }; const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(h(i), h(i + 1), u) * 2 - 1; };
const bez = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; let a = 0, b = 1, s = t; for (let i = 0; i < 24; i++) { const x = 3 * s * (1 - s) * (1 - s) * x1 + 3 * s * s * (1 - s) * x2 + s * s * s; if (x < t) a = s; else b = s; s = (a + b) / 2; } return 3 * s * (1 - s) * (1 - s) * y1 + 3 * s * s * (1 - s) * y2 + s * s * s; };
const ease = {
  linear: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, inOut: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2,
  sine: t => .5 - Math.cos(Math.PI * t) / 2, outQuart: t => 1 - (1 - t) ** 4, outQuint: t => 1 - (1 - t) ** 5, inQuart: t => t ** 4, outExpo: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t), inExpo: t => t <= 0 ? 0 : 2 ** (10 * t - 10),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2,
  back: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, spring: t => t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t),
  apple: bez(.28, .11, .32, 1), swift: bez(.4, 0, .1, 1), ramp: bez(.85, 0, .15, 1), glide: bez(.65, 0, .35, 1), settle: bez(.16, 1, .3, 1), launch: bez(.7, 0, .84, 0), slam: bez(.83, 0, .17, 1), hold: t => t >= 1 ? 1 : 0,
};
/** A real spring. It goes past by 1.7% at .3 (glass), 3.8% at .4 (a card), 6.8% at .5 (a button), 15% at .7 (rubber); none under .2. It is at rest at the end of the move */
const spring = (bounce = .3) => { const z = Math.max(.25, 1 - clamp(bounce) * .7), w = 5.6 / z, d = w * Math.sqrt(Math.max(1e-6, 1 - z * z)); const f = z > .995 ? t => 1 - Math.exp(-w * t) * (1 + w * t) : t => 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)), left = 1 - f(1); return t => t <= 0 ? 0 : t >= 1 ? 1 : f(t) + left * t ** 5; };
/** A small move the other way before the big one: amount .06 = 6% of the travel, over the first `part` of the time */
const windup = (amount = .06, part = .22, then = 'outExpo') => t => t <= 0 ? 0 : t < part ? -amount * Math.sin(Math.PI / 2 * t / part) : lerp(-amount, 1, E(then)((t - part) / (1 - part)));
const strange = new Set(), E = e => { if (typeof e === 'function') return e; if (e && !ease[e] && !strange.has(e)) { strange.add(e); throw new Error(`no curve called "${e}": use ${Object.keys(ease).join(', ')}`); } return ease[e] || ease.inOut; };
/** The same movement, later: what is attached follows the body. x: lag(bodyX, .08) */
const lag = (v, by = .08) => (t, u) => val(v, t - by, u);
/** A drawn path as movement: const p = along('M0 0 C200 -300 600 -300 800 0', { at, dur, ease }); layer: { x: p.x, y: p.y, rz: p.turn } */
const along = (d, { at = 0, dur = 1, ease: e = 'swift', x = 0, y = 0 } = {}) => { const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', d); const L = q.getTotalLength(), P = t => clamp(E(e)(clamp((t - at) / dur))) * L; return { x: t => x + q.getPointAtLength(P(t)).x, y: t => y + q.getPointAtLength(P(t)).y, turn: t => { const l = P(t), a = q.getPointAtLength(Math.max(0, l - 2)), b = q.getPointAtLength(Math.min(L, l + 2)); return Math.atan2(b.y - a.y, b.x - a.x) / R; }, _span: [at, at + dur] }; };
/** keyframes: [[time, value, easeIntoThisKey], ...] */
function k(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [t0, a] = keys[i - 1], [t1, b, e] = keys[i], p = E(e)((t - t0) / (t1 - t0));
    return Array.isArray(a) ? a.map((x, j) => lerp(x, b[j], p)) : lerp(a, b, p);
  }
  return keys[keys.length - 1][1];
}
const val = (v, t, u, d = 0) => v == null ? d : typeof v === 'function' ? v(t, u) : Array.isArray(v) ? k(v, t) : v;
const hex = c => { if (Array.isArray(c)) return c; let h = String(c).replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); const n = parseInt(h.slice(0, 6), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// ---------- grades (per shot colour) + lens (whole film) ----------
const G0 = { exposure: 0, contrast: 1, pivot: .44, sat: 1, temp: 0, tint: 0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], shadow: [.5, .5, .5], high: [.5, .5, .5], split: 0, fade: 0, mono: 0, neg: 0, infra: 0, map: null, mapA: 0 };
const L0 = { grain: .02, bloom: 0, thresh: .75, halation: 0, vignette: 0, ca: 0, bars: 0 };
const GRADES = {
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
void main(){ vec2 q=(v-rect.xy)/rect.zw; vec2 px=(q-.5)*rect.zw*out_; float d=sd(px,rect.zw*out_*.5,rad); float al=1.-smoothstep(-.75,.75,d); if(al<=0.) discard;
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
class Stage {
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
    const gl = this.gl, t = T - s.start, u = t / s.dur; let r = !s.view ? [0, 0, 1, 1] : typeof s.view === 'function' ? s.view(t, u) : Array.isArray(s.view[0]) ? k(s.view, t) : s.view; const x = { op: val(s.o, t, u, 1), mk: 0, mp: 0, rot: 0, zm: 1, off: [0, 0], flash: 0, split_: val(s.rgb, t, u, 0) * .004, mc: [0, 0] };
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
    if (sub <= 1) return 1; let mv = 0; for (const s of A) {
      if (s.motionBlur === false) continue; const t = T - s.start, a = t, b = t + sh; if ((s.in && s.in.type !== 'cut' && t < s.in.dur) || T >= s.end) return sub; if (s.view) { const g = q => typeof s.view === 'function' ? s.view(q, q / s.dur) : Array.isArray(s.view[0]) ? k(s.view, q) : s.view, p = g(a), r = g(b); if (p.some((v, i) => Math.abs(v - r[i]) > .0004)) return sub; }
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

CMO_ENGINE.core = { clamp, lerp, map, rng, noise, ease, spring, windup, lag, along, k, hex, GRADES, Stage };
})();
(() => {
// Ready-made props: interface pieces, data, layouts. Every function returns a layer or a list of layers.
// All sizes are world units (1080-class pixels). Style them with the brand's values; defaults are neutral.
const { clamp, ease, lerp, rng, k } = CMO_ENGINE.core;
const { hear, impact } = CMO_ENGINE.edit;

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const font = (o, d = 28) => `${o.weight || 500} ${o.size || d}px "${o.font || 'Inter Tight'}"`;

const default_ = S => {
  S.hear = src => hear(S.root || '', src, S.log); S.impact = impact; // the sound of a recording for S.talk({ ear }); a gesture that lands on a drum
  const K = {
    rr,
    /** Pointer. path: [[t,x,y],...] eased between points; clicks: [t,...] */
    cursor({ path, clicks = [], size = 54, color = '#0b0b0c', edge = '#fff', ...o }) {
      const pos = i => path.map(p => [p[0], p[i], p[3] || 'swift']);
      return S.draw(size * 2.4, size * 2.4, (c, { t }) => {
        const hit = clicks.reduce((m, q) => t >= q && t < q + .45 ? (t - q) / .45 : m, -1), pr = clicks.some(q => t > q - .09 && t < q + .1) ? .84 : 1; c.translate(size * 1.2, size * 1.2);
        if (hit >= 0) { c.beginPath(); c.arc(0, 0, size * (.2 + ease.out(hit) * .85), 0, 7); c.strokeStyle = color; c.globalAlpha = (1 - hit) * .55; c.lineWidth = size * .07; c.stroke(); c.globalAlpha = 1; }
        c.scale(size / 24 * pr, size / 24 * pr); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 17.5); c.lineTo(4.3, 13.6); c.lineTo(7.1, 20); c.lineTo(10, 18.7); c.lineTo(7.2, 12.5); c.lineTo(13, 12.5); c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2.4; c.strokeStyle = edge; c.stroke(); c.fillStyle = color; c.fill();
      }, { x: pos(1), y: pos(2), order: 900, ...o });
    },
    /** App or browser window. fn(ctx,{w,h,t}) paints the content, or pass image */
    window({ w = 1200, h = 750, title = '', dark = false, image, fn, bar = 52, radius = 18, line, ...o }) {
      const paper = o.paper || (dark ? '#141416' : '#fff'), rule = line || (dark ? '#2a2a2e' : '#e9e9ec');
      return S.draw(w, h, (c, a) => { c.fillStyle = paper; c.fillRect(0, 0, w, h); if (bar) { c.fillStyle = dark ? '#1c1c20' : '#f7f7f8'; c.fillRect(0, 0, w, bar); c.fillStyle = rule; c.fillRect(0, bar - 1, w, 1); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(28 + i * 22, bar / 2, 6, 0, 7); c.fillStyle = dark ? '#3a3a40' : '#d9d9de'; c.fill(); } if (title) { c.fillStyle = dark ? '#8d8d95' : '#77777f'; c.font = font(o, 19); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(title, w / 2, bar / 2); } }
        c.save(); c.beginPath(); c.rect(0, bar, w, h - bar); c.clip(); c.translate(0, bar); if (image) { const s = w / image.width; c.drawImage(image, 0, 0, w, image.height * s); } if (fn) fn(c, { ...a, w, h: h - bar }); c.restore(); }, { radius, shadow: { size: 60, o: .22 }, static: !fn || o.static, ...o });
    },
    /** Neutral phone body around an image or fn */
    phone({ h = 860, image, fn, color = '#0c0c0e', ...o }) {
      const w = h * .487, b = h * .013, R = h * .07; return S.draw(w, h, (c, a) => { c.fillStyle = color; rr(c, 0, 0, w, h, R); c.fill(); c.save(); rr(c, b, b, w - b * 2, h - b * 2, R - b); c.clip(); c.fillStyle = o.paper || '#fff'; c.fillRect(0, 0, w, h); if (image) { const s = Math.max(w / image.width, h / image.height); c.drawImage(image, (w - image.width * s) / 2, 0, image.width * s, image.height * s); } if (fn) { c.translate(b, b); fn(c, { ...a, w: w - b * 2, h: h - b * 2 }); } c.restore(); }, { radius: R, shadow: { size: 80, o: .3 }, static: !fn, ...o });
    },
    /** Input that types itself. Returns layer with .typed (seconds until finished) */
    prompt({ w = 1000, h = 120, text, start = .3, cps = 24, bg = '#fff', color = '#111', accent = '#111', hint = '', button = true, size = 40, ...o }) {
      const typed = start + text.length / cps; return Object.assign(S.draw(w, h, (c, { t }) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); const n = Math.floor(clamp((t - start) * cps, 0, text.length)), s = text.slice(0, n), B = h * .5; c.font = font({ ...o, size }); c.textBaseline = 'middle'; c.save(); c.beginPath(); c.rect(h * .32, 0, w - h * .5 - (button ? B * 1.35 : 0), h); c.clip(); const tw = c.measureText(s).width, room = w - h * .75 - (button ? B * 1.35 : 0), dx = Math.min(0, room - tw); c.fillStyle = n ? color : '#9a9aa2'; c.fillText(n ? s : hint, h * .34 + dx, h / 2 + 2); if (t < typed || Math.floor(t * 2) % 2 === 0) { c.fillStyle = accent; c.fillRect(h * .34 + dx + tw + 5, h * .28, 3.5, h * .44); } c.restore(); if (button) { const on = n >= text.length; c.fillStyle = on ? accent : '#c9c9cf'; c.beginPath(); c.arc(w - h / 2, h / 2, B / 2, 0, 7); c.fill(); c.strokeStyle = bg; c.lineWidth = 4.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w - h / 2, h / 2 + B * .2); c.lineTo(w - h / 2, h / 2 - B * .2); c.moveTo(w - h / 2 - B * .16, h / 2 - B * .04); c.lineTo(w - h / 2, h / 2 - B * .2); c.lineTo(w - h / 2 + B * .16, h / 2 - B * .04); c.stroke(); } }, { radius: h * .3, shadow: { size: 50, o: .16 }, ...o }), { typed });
    },
    /** Rolling number. fmt(n) -> string */
    counter({ from = 0, to, dur = 1.4, start = 0, fmt = n => Math.round(n).toLocaleString('en-US'), size = 260, color = '#111', w = 1500, align = 'center', e = 'outExpo', tracking = -.045, ...o }) {
      return S.draw(w, size * 1.15, (c, { t }) => { const n = lerp(from, to, ease[e](clamp((t - start) / dur))); c.font = font({ ...o, size }); c.letterSpacing = tracking * size + 'px'; c.fontVariantNumeric = 'tabular-nums'; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(fmt(n), align === 'center' ? w / 2 : align === 'right' ? w : 0, size * .6); }, o);
    },
    /** Line chart that draws itself. data: numbers */
    chart({ w = 1000, h = 480, data, color = '#111', fill = true, dur = 1.6, start = .1, width = 6, dot = true, grid = 'rgba(128,128,128,.18)', ...o }) {
      const mn = Math.min(...data), mx = Math.max(...data), P = data.map((v, i) => [i / (data.length - 1) * (w - 40) + 20, h - 24 - (v - mn) / (mx - mn || 1) * (h - 60)]);
      return S.draw(w, h, (c, { t }) => { const p = ease.inOut(clamp((t - start) / dur)); c.strokeStyle = grid; c.lineWidth = 1.5; if (grid) for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 20 + i * (h - 44) / 4); c.lineTo(w, 20 + i * (h - 44) / 4); c.stroke(); } const X = 20 + p * (w - 40); const trace = () => { c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length; i++) { const m = (P[i - 1][0] + P[i][0]) / 2; c.bezierCurveTo(m, P[i - 1][1], m, P[i][1], ...P[i]); } }; c.save(); c.beginPath(); c.rect(0, 0, X, h); c.clip(); if (fill) { trace(); c.lineTo(P[P.length - 1][0], h); c.lineTo(P[0][0], h); c.closePath(); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = .18; c.fillStyle = g; c.fill(); c.globalAlpha = 1; } trace(); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.stroke(); c.restore();
        if (dot && p > 0) { const f = p * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), q = f - i; let a = 0, b = 1, s = q; const x0 = P[i][0], x1 = P[i + 1][0], m = (x0 + x1) / 2; for (let j = 0; j < 14; j++) { const x = (1 - s) ** 3 * x0 + 3 * (1 - s) ** 2 * s * m + 3 * (1 - s) * s * s * m + s ** 3 * x1; if (x < X) a = s; else b = s; s = (a + b) / 2; } const y = (1 - s) ** 2 * (1 + 2 * s) * P[i][1] + s * s * (3 - 2 * s) * P[i + 1][1]; c.beginPath(); c.arc(X, y, width * 1.9, 0, 7); c.fillStyle = color; c.fill(); } }, o);
    },
    /** Ruled or dotted construction grid */
    grid({ step = 120, color = 'rgba(0,0,0,.09)', dots = false, w = S.W * 1.4, h = S.H * 1.4, width = 1.5, ...o }) { return S.draw(w, h, c => { c.strokeStyle = c.fillStyle = color; c.lineWidth = width; const ox = (w / 2) % step, oy = (h / 2) % step; if (dots) for (let x = ox; x < w; x += step) for (let y = oy; y < h; y += step) { c.beginPath(); c.arc(x, y, width * 1.6, 0, 7); c.fill(); } else { c.beginPath(); for (let x = ox; x < w; x += step) { c.moveTo(x, 0); c.lineTo(x, h); } for (let y = oy; y < h; y += step) { c.moveTo(0, y); c.lineTo(w, y); } c.stroke(); } }, { static: true, z: -1, ...o }); },
    /** Selection frame with corner handles around a box {x,y,w,h} */
    handles(b, { color = '#2b6cff', pad = 14, size = 13, start = 0, ...o } = {}) { const w = b.w + pad * 2, h = b.h + pad * 2, m = size; return S.draw(w + m * 2, h + m * 2, (c, { t }) => { const p = ease.outExpo(clamp((t - start) / .5)); c.globalAlpha = clamp(p * 2); c.translate(w / 2 + m, h / 2 + m); c.scale(lerp(1.12, 1, p), lerp(1.3, 1, p)); c.strokeStyle = color; c.lineWidth = 2.5; c.strokeRect(-w / 2, -h / 2, w, h); for (const x of [-1, 1]) for (const y of [-1, 1]) { c.fillStyle = '#fff'; c.fillRect(x * w / 2 - size / 2, y * h / 2 - size / 2, size, size); c.strokeRect(x * w / 2 - size / 2, y * h / 2 - size / 2, size, size); } }, { x: b.x, y: b.y, ...o }); },
    /** Highlighter behind a word box */
    marker(b, { color = '#ffe14d', at = 0, dur = .4, padX = 14, padY = 0, ...o } = {}) { return S.rect({ x: b.x, y: b.y, w: b.w + padX * 2, h: b.h * .82 + padY * 2, color, at, wipe: [[0, 0], [dur, 1, 'outQuart']], order: -.5, ...o }); },
    /** Notification / chat bubble */
    toast({ w = 640, h = 132, title, body, icon = '#111', bg = '#fff', color = '#111', ...o }) { return S.draw(w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = icon; rr(c, 26, h / 2 - 38, 76, 76, 20); c.fill(); if (o.glyph) o.glyph(c, 64, h / 2); c.textBaseline = 'alphabetic'; c.fillStyle = color; c.font = font({ ...o, weight: 650, size: 29 }); c.fillText(title, 126, h / 2 - 8); c.globalAlpha = .62; c.font = font({ ...o, weight: 450, size: 26 }); c.fillText(body, 126, h / 2 + 30); }, { radius: 34, static: true, shadow: { size: 46, o: .2 }, pop: {}, ...o }); },
    /** Checklist whose items tick at given times. items: [[label, t],...] */
    checklist({ items, w = 900, row = 104, size = 52, color = '#111', accent = '#111', off = '#c4c4ca', ...o }) { return S.draw(w, row * items.length, (c, { t }) => items.forEach(([s, q], i) => { const p = ease.back(clamp((t - q) / .3)), on = t >= q, y = row * (i + .5), b = size * .92; c.lineWidth = 4; c.strokeStyle = off; rr(c, 4, y - b / 2, b, b, b * .26); c.stroke(); if (on) { c.save(); c.translate(4 + b / 2, y); c.scale(p, p); c.fillStyle = accent; rr(c, -b / 2, -b / 2, b, b, b * .26); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = b * .12; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-b * .2, 0); c.lineTo(-b * .05, b * .16); c.lineTo(b * .22, -b * .16); c.stroke(); c.restore(); } c.fillStyle = on ? color : off; c.font = font({ ...o, size }); c.textBaseline = 'middle'; c.fillText(s, b + 36, y + 2); }), o); },
    /** Rotating dotted sphere */
    globe({ r = 420, color = '#111', n = 1500, speed = .35, size = 3.2, land = true, ...o }) { const g = rng(5), P = [...Array(n)].map((_, i) => { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996; return [a, y]; }).filter(([a, y]) => { if (!land) return true; const q = Math.sin(a * 2.1 + y * 3) + Math.sin(a * 3.7 - y * 5.3) * .6 + Math.cos(y * 7 + a) * .5; return q > .05 || g() < .06; }); return S.draw(r * 2 + 20, r * 2 + 20, (c, { t }) => { c.translate(r + 10, r + 10); c.fillStyle = color; for (const [a, y] of P) { const q = a + t * speed, m = Math.sqrt(1 - y * y), z = Math.cos(q) * m; if (z < -.05) continue; c.globalAlpha = clamp(.18 + z); c.beginPath(); c.arc(Math.sin(q) * m * r, y * r, size * (.5 + z * .7), 0, 7); c.fill(); } }, o); },
    /** Curves between nodes, drawn on over time. links: [[x1,y1,x2,y2,t],...] */
    links({ links, color = '#111', w = S.W, h = S.H, width = 2.5, dur = .7, bend = .5, dash, ...o }) { return S.draw(w, h, (c, { t }) => { c.translate(w / 2, h / 2); c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; for (const [a, b, x, y, q = 0] of links) { const p = ease.inOut(clamp((t - q) / dur)); if (p <= 0) continue; const L = Math.hypot(x - a, y - b) * 1.35; c.setLineDash(dash && p >= 1 ? dash : [L * p, L * 2]); c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a, lerp(b, y, bend), x, lerp(y, b, bend), x, y); c.stroke(); } }, o); },
    /** Drifting dust, sparks or stars */
    particles({ n = 90, color = '#fff', size = 4, w = S.W * 1.2, h = S.H * 1.2, speed = 18, seed = 3, ...o }) { const g = rng(seed), P = [...Array(n)].map(() => [g() * w, g() * h, .3 + g() * .7, g() * 6]); return S.draw(w, h, (c, { t }) => { c.fillStyle = color; for (const [x, y, d, f] of P) { c.globalAlpha = d * (.45 + .4 * Math.sin(t * 1.3 + f)); c.beginPath(); c.arc(((x + Math.sin(t * .4 + f) * 14) % w + w) % w, ((y - t * speed * d) % h + h) % h, size * d, 0, 7); c.fill(); } }, o); },
    /** Layouts for many images: positions for image()/rect() layers */
    wall({ n, cols = 6, w = 320, h = 220, gap = 24, stagger = 0 }) { const rows = Math.ceil(n / cols); return [...Array(n)].map((_, i) => { const c = i % cols, r = Math.floor(i / cols); return { x: (c - (cols - 1) / 2) * (w + gap), y: (r - (rows - 1) / 2) * (h + gap) + (c % 2 ? stagger : -stagger), w, h, i, c, r }; }); },
    ring({ n, r = 420, rx = r, ry = r, spin = 0 }) { return [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2 + spin; return { x: Math.cos(a) * rx, y: Math.sin(a) * ry, a: a * 180 / Math.PI, i }; }); },
    scatter({ n, w = S.W * .9, h = S.H * .8, seed = 4, keep = 0 }) { const g = rng(seed), P = []; let tries = 0; while (P.length < n && tries++ < 6000) { const p = { x: (g() - .5) * w, y: (g() - .5) * h, z: g() * 600 - 400, rz: (g() - .5) * 10 }; const m = Math.max(40, Math.sqrt(w * h / n) * .72 * (1 - tries / 7000)); if (Math.abs(p.x) < keep && Math.abs(p.y) < keep * .4) continue; if (P.every(q => Math.hypot(q.x - p.x, q.y - p.y) > m)) P.push({ ...p, i: P.length }); } return P; },
    /** Word-by-word captions. lines: [{id, at}] from the voice command, or [{words, at}] from S.words / S.talk (whose words are already on the film clock: at 0) ; mode 'word' | 'phrase' */
    captions(lines, { mode = 'phrase', max = 4, size = S.pick(46, 64, 54), y = S.pick(400, 330, 380), color = '#fff', bg, font: f = 'Inter Tight', weight = 700, emph, pause = .5, on, box, fill = false, upper = false, edge = 'rgba(0,0,0,.75)', ...o } = {}) {
      // on: colour of the spoken word; box: a plate behind it; fill: words light up and stay lit. Any of these draws the phrase word by word
      const small = /^(il|lo|la|i|gli|le|un|uno|una|di|a|da|in|con|su|per|tra|fra|de[il]|dell[aeo]|al|ai|all[aeo]|dal|dall[aeo]|nel|nell[aeo]|sul|sull[aeo]|e|ed|o|che|chi|non|si|mi|ci|the|an|of|to|and|or|for|with|in|on|at|is)$/i;
      const group = W => { if (mode === 'word') return W.map(w => [w]); const G = []; let run = []; W.forEach((w, i) => { const n = W[i + 1]; run.push(w); if (n && !/[.,!?;:]$/.test(w.w) && n.s - w.e <= pause) return; for (let a = 0; a < run.length;) { const left = run.length - a; let q = Math.ceil(left / Math.ceil(left / max)); while (q > 1 && q < left && small.test(run[a + q - 1].w)) q--; G.push(run.slice(a, a += q)); } run = []; }); return G; };
      const live = (g, at, until) => { const T = g.map(q => upper ? q.w.toLocaleUpperCase() : q.w), L = S.draw(o.maxW || S.pick(1100, 820, 860), size * 1.7, (x, { t, w, h }) => { x.font = `${weight} ${size}px "${f}"`; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .16; x.strokeStyle = edge; const gap = size * .3, M = T.map(q => x.measureText(q).width), all = M.reduce((p, q) => p + q, 0) + gap * (g.length - 1), z = Math.min(1, w * .94 / all), now = at + t; let px = -all / 2; x.translate(w / 2, h / 2); x.scale(z, z); g.forEach((q, j) => { const lit = now >= q.s - .03 && (fill || !g[j + 1] || now < g[j + 1].s - .03); if (box && lit) { x.fillStyle = box; x.beginPath(); x.roundRect(px - size * .14, -size * .62, M[j] + size * .28, size * 1.2, size * .2); x.fill(); } else if (edge) x.strokeText(T[j], px, 0); x.globalAlpha = fill && !lit ? .4 : 1; x.fillStyle = lit && on ? on : color; x.fillText(T[j], px, 0); x.globalAlpha = 1; px += M[j] + gap; }); }, { y, at, until, order: 800, ...o }); L.role = 'caption'; return L; };
      const out = []; for (const L of lines) { const v = L.words ? L : S.vo[L.id]; if (!v || !v.words) continue; const at = L.at || 0, G = group(v.words.map(w => ({ w: w.w, s: w.s + at, e: w.e + at }))); G.forEach((g, i) => { const a = g[0].s, b = Math.min(g[g.length - 1].e + .25, G[i + 1] ? G[i + 1][0].s : 1e9); if (on || box || fill || (!bg && !emph && mode !== 'word')) return out.push(Object.assign(live(g, a, b), { font: f, fontSize: size, chars: g.map(q => q.w).join(' ').length })); let t = g.map(w => w.w).join(' '); if (upper) t = t.toLocaleUpperCase();
        const T = S.text(emph && emph.test(t) ? t.replace(emph, m => `*${m}*`) : t, { font: f, weight, size, color, at: a, dur: .16, stagger: 0, split: 'none', enter: mode === 'word' ? 'scale' : 'fade', ease: 'out', maxW: S.pick(1100, 820, 860), y, until: b, order: 800, role: 'caption', shadow: !bg, ...o }); if (bg) out.push(S.rect({ y, w: T.w + size * .9, h: T.h + size * .45, radius: size * .3, color: bg, at: a, until: b, order: 799 })); out.push(T); }); } return out;
    },
  };
  return K;
};

CMO_ENGINE.kit = { default: default_ };
})();
(() => {
// From the board's frame plan (frames.json) to shots, plus the documentary scenes and `place` (a world with words).
const { bars } = CMO_ENGINE.footage;
const { clamp, lerp, ease } = CMO_ENGINE.core;
const { SKIES } = CMO_ENGINE.world;

const LUM = h => { const n = parseInt(String(h).replace('#', '').slice(0, 6), 16); return (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; };
/** Library camera words -> world camera. handheld adds shake, the zooms drive the lens */
const camOf = (move, d, a = 1) => ({ locked: { move: 'locked' }, rack: { move: 'locked' }, handheld: { move: 'locked', shake: .5 }, push: { move: 'push', amount: a }, steadicam: { move: 'push', amount: 1.3 * a }, 'slow-zoom': { move: 'locked', cam: { lens: [[0, 26], [d, 26 + 9 * a, 'linear']] } }, fpv: { move: 'push', amount: 2.2 * a }, pull: { move: 'pull', amount: a }, track: { move: 'track', amount: a }, pan: { move: 'track', amount: .7 * a }, parallax: { move: 'track', amount: 1.3 * a }, whip: { move: 'track', amount: 2 * a }, crane: { move: 'crane', amount: a }, orbit: { move: 'orbit', amount: a }, snorri: { move: 'orbit', amount: .5 * a }, tilt: { move: 'tilt', amount: a }, 'top-shot': { move: 'hawk', amount: a }, hawk: { move: 'hawk', amount: a }, low: { move: 'low', amount: a }, 'crash-zoom': { move: 'locked', cam: { lens: [[0, 24], [.12, 24], [.5, 62, 'outExpo']] } }, 'dolly-zoom': { move: 'locked', cam: { lens: [[0, 44], [d, 20, 'inOut']], dz: [[0, 0], [d, -.55, 'inOut']] } } }[move] || (() => { throw Error(`Unknown move "${move}"`); })());

const default_ = (S, kit, lib, h) => {
  const { B, T, label, list } = lib, { shot, push } = h, W = S.W, H = S.H, Y = S.safe.y, SW = S.safe.w, sl = S.safe.l - W / 2 + 14, sb = S.safe.b - H / 2, st = S.safe.t - H / 2;
  const left = (l, x = sl) => { l.x = x + l.w / 2; return l; }, chip = (l, o = {}) => [S.rect({ x: l.x, y: l.y, w: l.w + 36, h: l.h + 18, radius: 8, color: '#0b0b0c', o: .62, at: (o.at ?? .4) + .1, until: o.until, order: 609 }), Object.assign(l, { order: 610 })], tag = (s, o = {}) => s && chip(left(label(s, { size: S.pick(36, 46, 38), y: sb - 28, at: .4, ...o, color: '#fff' }), sl + 18));

  /** A place made in code, with words. world: S.world options · place: centre|lower|upper|left · depth: words stand behind the building · note: small honest label */
  lib.place = o => {
    const w = { sky: 'dusk', ...o.world }, c = camOf(o.move || w.move || 'push', o.dur, o.amount ?? 1), sky = { ...SKIES[w.sky], ...(w.light || {}) }; const layer = S.world({ ...w, ...c, cam: { ...(c.cam || {}), ...(w.cam || {}) } }), light = LUM(sky.top) * .6 + LUM(sky.hor) * .4 > .57, dark = LUM(B.ink) < .4 ? B.ink : '#101114', pale = LUM(B.paper) > .6 ? B.paper : '#f6f3ec', col = o.color || (light ? dark : pale), sub = o.sub;
    const big = o.size || Math.min(S.pick(150, 118, 112), o.text ? lib.fit(o.text.replace(/\n/g, ' ').length > 26 ? o.text.slice(0, 26) : o.text, SW * .92, H * .3) : 100), P = { centre: [0, Y], lower: [0, H * S.pick(.29, .22, .27)], upper: [0, -H * S.pick(.29, .27, .29)], left: [null, S.pick(H * .2, H * .2, H * .2)] }[o.place || 'lower'], tt = o.text && T(o.text, { size: big, y: P[1], color: col, at: .15, shadow: !light && !o.depth, ...(P[0] === null ? { align: 'left', maxW: S.pick(SW * .55, SW, SW) } : {}), em: { color: o.emColor || B.accent, ...(B.alt ? { font: B.alt, style: 'italic', weight: 400 } : {}) }, ...o.type }); if (tt && P[0] === null) left(tt);
    if (tt && o.depth) tt.order = 400; const s2 = sub && label(sub, { color: col, y: P[1] + (tt ? tt.h / 2 + 52 : 0), at: .5, o: .92 }); if (s2) { s2.order = 600; if (P[0] === null) left(s2); }
    const veil = tt && !o.depth && o.veil !== false && Object.assign(S.draw(W * 1.3, H * 1.3, (c, { w, h }) => { const y = h / 2 + P[1], r = Math.max(tt.h * 1.5, H * .2), g = c.createLinearGradient(0, y - r, 0, o.place === 'upper' || o.place === 'centre' ? y + r : y + r * .7), k = light ? '246,243,236' : '8,9,12', e = o.place === 'upper' || o.place === 'centre' ? 0 : .62; g.addColorStop(0, `rgba(${k},0)`); g.addColorStop(.5, `rgba(${k},.5)`); g.addColorStop(1, `rgba(${k},${e})`); c.fillStyle = g; c.fillRect(0, y - r, w, h - y + r); }, { static: true }), { order: 300 }); if (veil && tt.order == null) tt.order = 500;
    const n = tag(o.note); return list([shot('place', { ...o, move: undefined }, { bg: '#000', camera: { shake: c.shake || 0, ...(o.camera || {}) }, layers: [layer, veil, tt, o.depth && S.front(layer, o.depth === true ? 300 : o.depth), s2, n] })]);
  };

  // ---- documentary -------------------------------------------------------
  /** Chapter card: a pause that names what comes next. n: number or time, text, line */
  lib.chapter = o => { const dark = o.dark !== false, c = dark ? B.paper : B.ink, t = T(o.text, { size: o.size || S.pick(112, 96, 92), color: c, y: Y, enter: 'fade', dur: .8, stagger: .08, align: 'left', maxW: SW * .8 }); left(t); const n = o.n != null && left(label(String(o.n), { color: B.accent, y: Y - t.h / 2 - 56, at: .1 })), l = o.line && left(label(o.line, { color: c, o: .7, y: Y + t.h / 2 + 56, at: .5 })); return list([shot('chapter', o, { bg: o.bg || (dark ? B.ink : B.paper), camera: { zoom: push(o.dur, 1, 1.02) }, layers: [n, t, l] })]); };

  /** Name strap over another shot. Only real people who agreed. name, role */
  lib.lower = o => { if (!o.name) throw Error('lib.lower() needs name'); const n = T(o.name, { size: S.pick(46, 50, 44), color: '#fff', at: .1, dur: .4, stagger: .02, shadow: true }), r = label(o.role || '', { color: '#fff', at: .25, y: sb - 34 }); n.y = sb - 90; left(n, sl + 28); left(r, sl + 28); return list([{ id: 'lower', overlay: true, start: o.at, end: o.at + o.dur, layers: [S.rect({ x: sl + 3, y: sb - 64, w: 6, h: 104, color: B.accent, wipe: [[0, 0], [.35, 1, 'outExpo']] }), n, r] }]); };

  /** Evidence on the table: a page made from real text, the camera finds one line and a marker crosses it. lines: strings, mark: index, source required */
  lib.evidence = o => {
    if (!o.source) throw Error('lib.evidence() needs `source`: a document without a source does not go on screen'); const w = S.pick(1180, 860, 860), pad = 84, fs = S.pick(38, 40, 36), lh = fs * 1.62, hd = 150, L = o.lines, ph = Math.max(S.pick(820, 1180, 900), hd + L.length * lh + pad * 1.4), my = -ph / 2 + hd + (o.mark + .5) * lh, m0 = o.dur * .42; let mw = 0;
    const page = S.draw(w, ph, (c, { t }) => { c.fillStyle = o.paper || '#f7f3e9'; c.fillRect(0, 0, w, ph); c.fillStyle = '#1c1b19'; c.textBaseline = 'middle'; c.font = `600 ${fs * .8}px "${B.mono}"`; c.fillText(o.title || '', pad, 82); c.fillRect(pad, 116, w - pad * 2, 2); c.font = `400 ${fs}px "${o.font || B.text || B.head}"`; mw = c.measureText(L[o.mark]).width; const p = ease.inOut(clamp((t - m0) / .7)); if (p > 0) { c.fillStyle = o.marker || '#ffe14d'; c.globalAlpha = .85; c.fillRect(pad - 10, hd + o.mark * lh + lh * .12, (mw + 20) * p, lh * .76); c.globalAlpha = 1; } c.fillStyle = '#1c1b19'; L.forEach((s, i) => { c.globalAlpha = i === o.mark ? 1 : lerp(1, .42, p); c.fillText(s, pad, hd + (i + .5) * lh); }); c.globalAlpha = 1; }, { rz: -1.4, shadow: { size: 70, o: .35 } });
    return list([shot('evidence', o, { bg: o.bg || B.ink, camera: { zoom: [[0, 1], [m0 - .1, 1.04, 'linear'], [m0 + .8, S.pick(1.5, 1.14, 1.3), 'swift'], [o.dur, S.pick(1.56, 1.18, 1.35), 'linear']], y: [[0, 0], [m0 - .1, 0], [m0 + .8, my * .8, 'swift']], x: [[0, 0], [m0 - .1, 0], [m0 + .8, S.pick(-120, 0, -40), 'swift']] }, layers: [page], sfx: [[m0, 'tape', { gain: .35 }]] }), { id: (o.id || 'evidence') + 'Src', overlay: true, start: o.at, end: o.at + o.dur, layers: [tag(o.source)].flat().filter(Boolean) }]);
  };

  /** A picture held long enough to be read. img: await S.load(...), caption, credit (required), from/to: [x, y, zoom] */
  lib.plate = o => { if (!o.credit) throw Error('lib.plate() needs `credit`: who made or owns the picture, or "Reconstruction"'); const f = o.from || [0, 0, 1.02], g = o.to || [0, -30, 1.12], im = o.img && S.image(o.img, { w: W * 1.12, h: H * 1.12, look: o.look, focus: o.focus }); return list([shot('plate', o, { bg: '#0b0b0c', camera: { x: [[0, f[0]], [o.dur, g[0], 'sine']], y: [[0, f[1]], [o.dur, g[1], 'sine']], zoom: [[0, f[2]], [o.dur, g[2], 'sine']] }, layers: [im] }), { id: (o.id || 'plate') + 'Cap', overlay: true, start: o.at, end: o.at + o.dur, layers: [o.caption && left(T(o.caption, { size: S.pick(46, 48, 44), color: '#fff', y: sb - 84, at: .4, shadow: true, align: 'left', maxW: SW * .8 })), tag(o.credit)].flat().filter(Boolean) }]); };

  /** Real footage with optional words. clip: await S.footage(...), from (second in the source), speed, focus, pan, credit (small label), text, sub, place: lower|centre|upper, veil: false for none */
  lib.footage = o => {
    if (!o.clip) throw Error("lib.footage() needs clip: await S.footage('assets/x.mp4'), or its path in frames.json"); const y = { centre: Y, upper: -H * S.pick(.29, .27, .29), lower: H * S.pick(.27, .2, .25) }[o.place || 'lower'], c = o.clip, sp = o.speed || 1, left_ = c.duration - (o.from || 0) - o.dur * sp; if (left_ < -.05) throw Error(`Frame ${o.id || "footage"}: the clip has ${(c.duration - (o.from || 0)).toFixed(1)} s from there, the shot needs ${(o.dur * sp).toFixed(1)}`);
    const t = o.text && T(o.text, { size: o.size || Math.min(S.pick(132, 108, 104), lib.fit(o.text.replace(/\n/g, ' ').slice(0, 30), SW * .92, H * .3)), y, color: '#fff', at: .15, shadow: true, order: 500, ...o.type }), sub = o.sub && label(o.sub, { color: '#fff', y: y + (t ? t.h / 2 + 52 : 0), at: .5, o: .94, order: 501 }); if (t && (o.credit || o.note) && y > 0) { const up = Math.max(0, y + t.h / 2 + (sub ? 90 : 0) - (sb - 110)); t.y -= up; if (sub) sub.y -= up; } // the credit keeps the last line for itself
    const veil = t && o.veil !== false && Object.assign(S.draw(W * 1.2, H * 1.2, (g, { w, h }) => { const r = Math.max(t.h * 1.7, H * .24), m = h / 2 + y, a = g.createLinearGradient(0, m - r, 0, m + r), low = (o.place || 'lower') === 'lower'; a.addColorStop(0, 'rgba(6,7,9,0)'); a.addColorStop(.5, 'rgba(6,7,9,.5)'); a.addColorStop(1, low ? 'rgba(6,7,9,.6)' : 'rgba(6,7,9,0)'); g.fillStyle = a; g.fillRect(0, m - r, w, low ? h - m + r : r * 2); }, { static: true }), { order: 300 });
    return list([shot('footage', { ...o, clip: undefined }, { bg: '#000', camera: { zoom: push(o.dur, 1, 1 + .035 * (o.amount ?? 1)) }, layers: [S.clip(c, { crop: o.crop !== false, from: o.from || 0, speed: sp, focus: o.focus || [.5, .5], ...(o.pan ? { pan: o.pan } : {}), ...(o.time ? { time: o.time } : {}) }), veil] }), /* words sit above the grade: a black and white look must not swallow the accent */ ...(t || sub || o.credit || o.note ? [{ id: (o.id || 'footage') + 'Cap', overlay: true, start: o.at, end: o.at + o.dur, layers: [t, sub, (o.credit || o.note) && tag(o.credit || o.note)].flat().filter(Boolean) }] : [])]);
  };

  /** Real words of a real person. who and source are required */
  lib.quote = o => { if (!o.who || !o.source) throw Error('lib.quote() needs who and source: real words only'); const t = T(o.text, { size: o.size || S.pick(92, 82, 78), y: Y - 30, align: 'left', maxW: SW * .86, dur: .5, stagger: .06, enter: 'fade' }); left(t); return list([shot('quote', o, { bg: o.bg || B.paper, camera: { zoom: push(o.dur, 1, 1.03) }, layers: [t, left(label(o.who, { y: Y + t.h / 2 + 30, at: .7, color: B.ink })), tag(o.source)] })]); };

  /** Two or three places at once, same clock. worlds: [S.world options], moves shared */
  lib.split = o => { const n = o.worlds.length, v = S.format !== 'wide', out = o.worlds.map((w, i) => { const c = camOf(o.move || 'push', o.dur, o.amount ?? 1), f = v ? [0, i / n, 1, 1 / n] : [i / n, 0, 1 / n, 1], g = v ? [i % 2 ? 1 : -1, f[1], 1, f[3]] : [f[0], i % 2 ? 1 : -1, f[2], 1]; return shot('split', { ...o, id: `${o.id || 'split'}${i + 1}`, in: undefined, sfx: undefined, grade: w.grade || o.grade }, { bg: '#000', view: [[0, g], [.4 + i * .12, f, 'outExpo']], layers: [S.world({ ...w, ...c, cam: { ...(c.cam || {}), ...(w.cam || {}) } }), o.labels && o.labels[i] && chip(Object.assign(label(o.labels[i], { color: '#fff', y: (v ? H / n : H) / 2 - S.pick(90, 60, 60), at: .5 }), { x: 0 }), { at: .5 })], sfx: [[.1 + i * .12, 'whoosh', { gain: .35, dur: .4 }]] }); }); return list(out); };

  // ---- the plan ----------------------------------------------------------
  /** frames.json -> film. custom: {frameId: (args, S, kit, lib) => shots} replaces single frames with hand-made scenes */
  lib.plan = async (p, custom = {}) => {
    if (!p.frames || !p.frames.length) throw Error('The plan has no frames'); lib.brand({ ...(p.look && p.look.brand) }); if (B.alt === '') B.alt = null; const shots = [], energy = [], hush = []; let t = p.start || 0;
    for (const [i, f] of p.frames.entries()) { const name = f.scene || (f.world ? 'place' : f.clip ? 'footage' : 'statement'), extra = { ...(f.opts || {}) }; if (typeof extra.image === 'string') extra.image = await S.load(extra.image); if (typeof extra.img === 'string') extra.img = await S.load(extra.img); const cl = f.clip || extra.clip; if (typeof cl === 'string') { extra.clip = await S.footage(cl); await bars(extra.clip); } else if (cl) extra.clip = cl; for (const k of ['from', 'speed', 'credit', 'place', 'focus']) if (f[k] != null && extra[k] == null) extra[k] = f[k]; if (name === 'footage' && p.score && !extra.place) extra.place = 'upper'; /* captions own the lower third */ const w = f.world && { ...f.world }; if (w && w.sign) w.sign = await Promise.all([].concat(w.sign).map(async s => ({ font: B.head, weight: B.weight, ...s, ...(typeof s.image === 'string' ? { image: await S.load(s.image) } : {}) })));
      const a = { at: t, dur: +f.dur, id: f.id || 'f' + (i + 1), text: f.text, sub: f.sub, note: f.note, world: w, move: f.move, grade: f.grade, in: f.in, sfx: f.sfx, source: f.source, ...extra }; for (const k in a) if (a[k] === undefined) delete a[k]; if (!lib[name] && !custom[f.id]) throw Error(`Frame ${a.id}: unknown scene "${name}"`); if (name !== 'place' && name !== 'split' && typeof a.move === 'string') delete a.move;
      let r; try { r = custom[f.id] ? custom[f.id](a, S, kit, lib) : lib[name](a); } catch (e) { throw Error(`Frame ${a.id} (${name}): ${e.message}`); } shots.push(...r); if (f.energy != null) energy.push([+t.toFixed(2), f.energy]); if (/^silence/i.test(f.sound || '')) hush.push([+t.toFixed(2), +(t + +f.dur).toFixed(2)]); t += +f.dur; }
    const m = { style: 'cinema', energy: energy.length ? energy : [[0, .25], [t * .75, .85], [t, .5]], ...(p.music || {}) }; if (hush.length && !m.silence) m.silence = hush; const say = p.score ? await S.score() : null; const cues = p.cues || await S.json('cues.json').then(c => c.cues, () => undefined); return { cues, type: p.type, own: p.own, allow: p.allow, talk: p.talk, title: p.title || 'Untitled', slug: p.slug || 'film', fps: p.fps || 24, bpm: p.bpm || 96, lens: p.lens, grade: p.look && p.look.brand && p.look.brand.grade, shots, audio: p.audio || (say ? { voice: say.voice, sfx: say.sfx, beds: say.beds, music: say.music || m } : { music: m, voice: p.voice }) };
  };
  return lib;
};

CMO_ENGINE.plan = { camOf, default: default_ };
})();
(() => {
// Scene library: visual techniques as ready-to-cut shots. Every scene takes {at, dur, ...} and returns an
// array of shots, so a film is [...lib.statement({...}), ...lib.converge({...})]. Copy a scene into film.js
// and change it when the idea needs something this file does not do: these are starting points, not a style.
const { clamp, ease, lerp, k, rng, noise } = CMO_ENGINE.core;
const addPlan = CMO_ENGINE.plan.default;

const default_ = (S, kit) => {
  const W = S.W, H = S.H, tall = S.format === 'tall', Y = S.safe.y, SW = S.safe.w;
  const B = { paper: '#f4f1ea', ink: '#121214', accent: '#ff4a1c', soft: '#8b8880', head: 'Geist', weight: 500, tracking: -.035, alt: null, mono: 'Geist Mono', grade: 'clean-daylight' };
  const T = (s, o = {}) => S.text(s, { font: B.head, weight: B.weight, tracking: B.tracking, color: B.ink, size: S.pick(120, 104, 96), maxW: SW, em: { color: B.accent, ...(B.alt ? { font: B.alt, style: 'italic', weight: 400 } : {}) }, ...o });
  const label = (s, o = {}) => S.text(s, { font: B.mono, weight: 400, tracking: 0, size: S.pick(34, 44, 36), color: B.soft, enter: 'fade', dur: .3, stagger: 0, split: 'none', maxW: SW, ...o });
  /** Largest size at which a string fits a box */
  const fit = (s, w = SW, h = H * .5, o = {}) => { const t = T(s, { size: 100, maxW: 1e5, ...o }); return Math.min(100 * w / t.w, 100 * h / t.h); };
  const boxOf = (t, re) => { const b = t.box(re); return b && { ...b, x: b.x + (typeof t.x === 'number' ? t.x : 0), y: b.y + (typeof t.y === 'number' ? t.y : 0) }; };
  /** Text on a solid plate: stays readable over anything */
  const plate = (s, o = {}) => { const t = T(s, { size: S.pick(58, 58, 52), color: B.paper, dur: .4, ...o }), P = { x: o.x || 0, y: o.y || 0, w: t.w + 76, h: t.h + 44, radius: 26, color: o.plate || B.ink, at: Math.max(0, (o.at || 0) - .06), pop: { from: .9 }, order: 898 }; if (o.until != null) P.until = o.until; t.order = 899; return [S.rect(P), t]; };
  let n = 0; const shot = (name, o, s) => ({ id: o.id || name + ++n, start: o.at, end: o.at + o.dur, grade: o.grade || B.grade, _auto: !o.grade && !(s.grade && s.grade !== B.grade), ...(o.in ? { in: typeof o.in === 'string' ? { type: o.in, dur: .4 } : o.in } : {}), ...(o.lens ? { lens: o.lens } : {}), ...s, sfx: [...(s.sfx || []), ...(o.sfx || [])], layers: [...s.layers.flat(3).filter(Boolean), ...(o.layers || [])] });
  const push = (dur, a = 1, b = 1.05) => [[0, a], [dur, b, 'linear']];
  const list = (shots, t = {}) => Object.assign(shots, { end: Math.max(...shots.map(s => s.end)), t });

  const L = {
    B, T, label, plate, fit, boxOf, list,
    /** Set the film's look once: {paper, ink, accent, soft, head, weight, alt, mono, grade} */
    brand(b) { return Object.assign(B, b); },

    /** One sentence, one idea. handles:true frames the *emphasis* like a selected object in a design tool */
    statement(o) {
      const h = T(o.text, { y: Y, color: o.color || B.ink, exit: o.exit === false ? undefined : { type: 'rise', dur: .25 }, ...o.type }), b = o.handles && boxOf(h);
      return list([shot('statement', o, { bg: o.bg || B.paper, camera: o.camera || { zoom: push(o.dur, 1, o.push || 1.05) }, layers: [o.grid && kit.grid({ step: 120, color: 'rgba(128,128,128,.13)' }), h, b && kit.handles(b, { color: B.accent, start: h.inDur * .6, until: o.exit === false ? undefined : o.dur - .2 }), o.label && label(o.label, { y: Y + h.h / 2 + 80, at: .25 })] })]);
    },

    /** Cut-driven type: the words stand still, the cut moves. words: 'word' | ['word', seconds]. Colours invert on every cut */
    burst(o) {
      const step = o.step || 60 / (o.bpm || 120) / 2, C = o.colors || [[B.ink, B.paper], [B.paper, B.ink], [B.accent, B.ink]]; let t = o.at; const out = [];
      o.words.forEach((q, i) => { const [w, d] = Array.isArray(q) ? q : [q, step], c = C[(o.hold ? Math.floor(i / o.hold) : i) % C.length], big = Math.min(fit(w, SW * (o.fill || .9), H * .42), o.max || S.pick(460, 330, 320)); out.push(shot('burst', { ...o, id: undefined, at: t, dur: d, in: i ? undefined : o.in, sfx: undefined }, { bg: c[0], motionBlur: false, layers: [T(w, { size: o.same || big, y: Y, color: c[1], enter: 'none', em: { color: c[0] === B.accent ? B.paper : B.accent }, maxW: 1e5, role: o.role || 'burst' })], sfx: [[0, 'tick', { gain: .5, pitch: 1 + i % 3 * .12 }]] })); t += d; });
      return list(out);
    },

    /** Words behind, subject in the middle, small caption in front: a real depth sandwich with rack focus */
    depth(o) {
      const s = Math.min(fit(o.back, W * .92, H * .6), S.pick(620, 420, 420));
      return list([shot('depth', o, { bg: o.bg || B.ink, camera: { x: [[0, -90], [o.dur, 90, 'sine']], zoom: push(o.dur, 1, 1.07), yaw: [[0, -5], [o.dur, 5, 'sine']], blur: o.blur ?? .35, focus: [[0, -420], [o.dur * .35, -420], [o.dur * .5, 0, 'swift']] }, layers: [T(o.back, { size: s * 1.12, maxW: 1e5, z: -420, y: Y * .5, color: o.backColor || B.accent, enter: 'fade', role: 'texture' }), o.mid || [], o.front && T(o.front, { size: S.pick(64, 60, 56), z: 160, y: S.pick(330, 330, 330), color: o.color || B.paper, at: o.dur * .4, shadow: true })] })]);
    },

    /** Converging timelines. strands: [{label, bg, color, scene:({i, w, h, story, size}) => layers}]; story(t) runs 0..1 on that strand's own clock.
     *  Split screen, then an intercut that accelerates, a hard silence, and one event where every strand is the same frame. */
    converge(o) {
      const n = o.strands.length, D = o.dur, a = D * (o.split || .34), quiet = o.silence ?? .5, ev = D * (o.event || .26), c = D - a - quiet - ev, out = [], story = i => { const kk = [1, .55, .3, .8][i % 4], tot = a + c; return t => clamp(1 - (1 - clamp(t / tot)) * (kk + .15)); };
      const pan = i => tall || S.format === 'square' ? [0, i / n, 1, 1 / n] : [i / n, 0, 1 / n, 1], pw = tall || S.format === 'square' ? W : W / n, ph = tall || S.format === 'square' ? H / n : H;
      o.strands.forEach((s, i) => { const st = story(i), side = i / (n - 1) - .5, f = pan(i); const from = tall || S.format === 'square' ? [i % 2 ? 1 : -1, f[1], 1, f[3]] : [f[0], i % 2 ? 1 : -1, f[2], 1];
        out.push(shot('strand', { ...o, id: `strand${i + 1}`, dur: a, in: undefined, sfx: undefined }, { bg: s.bg, grade: s.grade || o.grade || B.grade, view: [[0, from], [.35 + i * .1, f, 'outExpo']], camera: { x: tall ? [[0, side * 50], [a, side * -50, 'linear']] : 0, y: tall ? 0 : [[0, side * 60], [a, side * -60, 'linear']], zoom: push(a, 1, 1.12) }, layers: [s.scene({ i, w: pw, h: ph, story: st, size: Math.min(pw, ph), wide: false }), s.label && label(s.label, { color: s.color || '#fff', y: ph / 2 - S.pick(120, 64, 64), at: .5 + i * .1, size: S.pick(34, 40, 34) })], sfx: [[.1 + i * .1, 'whoosh', { gain: .4, dur: .4 }]] })); });
      const N = o.cuts || Math.max(6, Math.round(c / .32)), r = o.ratio || .84, first = c * (1 - r) / (1 - r ** N); let t = o.at + a;
      for (let j = 0; j < N; j++) { const d = first * r ** j, i = (j < N * .5 ? j : j * 2 + 1) % n, s = o.strands[i], el = t - o.at, st = story(i), z = 1.05 + (j / N) * 1.1 + (j % 2) * .25; out.push(shot('cut', { ...o, id: `cut${j + 1}`, at: t, dur: d, in: undefined, sfx: undefined }, { bg: s.bg, grade: s.grade || o.grade || B.grade, camera: { zoom: [[0, z], [d, z * 1.08, 'linear']], x: (i - (n - 1) / 2) * -30, roll: (j % 2 ? 1 : -1) * j * .35 }, layers: [s.scene({ i, w: W, h: H, story: q => st(q + el), size: Math.min(W, H) * .62, wide: true })], sfx: [[0, 'tick', { gain: .5 + j / N * .5, pitch: 1 + j * .05 }]] })); t += d; }
      const q = o.at + a + c; out.push(shot('silence', { ...o, id: 'silence', at: q, dur: quiet, in: undefined, sfx: undefined }, { bg: o.dark || '#000', layers: [] }));
      const E0 = q + quiet; out.push(shot('event', { ...o, id: 'event', at: E0, dur: ev, in: { type: 'flash', dur: .35 }, sfx: undefined }, { bg: o.eventBg || B.paper, camera: { zoom: [[0, 1.12], [ev, 1, 'outExpo']] }, layers: [o.eventLayers || [], o.eventText && T(o.eventText, { y: Y, at: .05, ...(o.eventType || {}) })], sfx: [[0, 'impact'], [.02, 'sub', { gain: .6 }], ...(o.sfx || [])] }));
      out[0].sfx.push([a + c, 'riser', { dur: Math.min(c, 3), gain: .8 }]); return list(out, { split: o.at, cut: o.at + a, silence: q, event: E0 });
    },

    /** The reflection that disobeys. Both halves say `text`; at breakAt the mirror turns round and says `truth` */
    mirror(o) {
      const br = o.breakAt || o.dur * .45, v = tall || S.format === 'square', A = v ? [0, 0, 1, .5] : [0, 0, .5, 1], C = v ? [0, .5, 1, .5] : [.5, 0, .5, 1], w = (v ? SW : W / 2 * .8), sz = o.size || Math.min(fit(o.text, w, H * .3), fit(o.truth, w, H * .3), S.pick(120, 110, 100)), flip = v ? { rx: 180 } : { ry: 180 }, key = v ? 'rx' : 'ry';
      const half = (id, view, bg, layers, extra) => shot(id, { ...o, id }, { bg, view, camera: { zoom: push(o.dur, 1, 1.08) }, layers, ...extra });
      return list([half('mirrorA', A, o.bg || B.paper, [T(o.text, { size: sz, maxW: w })]),
        half('mirrorB', C, o.bg2 || B.ink, [T(o.text, { size: sz, maxW: w, color: o.color2 || B.paper, ...flip, [key]: [[0, 180], [br, 180], [br + .22, 90, 'in']], until: br + .22 }), T(o.truth, { size: sz, maxW: w, color: o.truthColor || B.accent, at: br + .2, enter: 'none', [key]: [[br + .2, -90], [br + .75, 0, 'back']] })], { in: undefined, fisheye: [[0, 0], [br, 0], [br + .12, .35, 'out'], [br + .8, 0, 'spring']], rgb: [[0, 0], [br, 0], [br + .08, 5], [br + .6, 0, 'out']], sfx: [[br - .02, 'tape', { gain: .5 }], [br + .2, 'impact', { gain: .5 }]] })]);
    },

    /** Infinite mirror: the film falls into its own previous frame */
    infinite(o) { return list([shot('infinite', o, { bg: o.bg || B.ink, layers: [S.feedback({ s: o.scale || .74, rz: o.turn ?? 1.6, radius: 14, y: Y * .3 }), T(o.text, { size: S.pick(110, 100, 90), y: S.pick(-H * .38, -H * .3, -H * .38), color: o.color || B.paper, enter: 'mask' })], sfx: [[0, 'swell', { gain: .5 }]] })]); },

    /** Attention test with an honest replay. A tile changes while everyone watches something else; then we rewind and show it.
     *  copy: {task, miss, reveal}. The change stays on screen for over a second in the first pass, so the replay is fair. */
    attention(o) {
      const cp = { task: 'Count the orange dots.', miss: 'You missed something.', reveal: 'It was here the whole time.', ...o.copy }, d1 = o.dur * .42, d2 = o.dur * .18, d3 = o.dur - d1 - d2, cols = S.pick(9, 5, 7), rows = S.pick(4, 7, 5), s = S.pick(150, 150, 124), g = 24, odd = o.odd ?? Math.round(cols * rows * .72), gw = cols * (s + g), gh = rows * (s + g), oy = S.pick(70, 40, 60), pos = i => [(i % cols - (cols - 1) / 2) * (s + g), (Math.floor(i / cols) - (rows - 1) / 2) * (s + g) + oy], order = rng(9), when = [...Array(cols * rows)].map(() => order());
      const paint = tm => S.draw(gw, gh, (c, { t }) => { const u = tm(t); for (let i = 0; i < cols * rows; i++) { const x = (i % cols) * (s + g) + g / 2, y = Math.floor(i / cols) * (s + g) + g / 2, on = i !== odd && when[i] < .3, p = clamp((u * 1.25 - when[i] * 2.4) * 6); c.fillStyle = 'rgba(20,20,22,.07)'; kit.rr(c, x, y, s, s, 28); c.fill(); if (on && p > 0) { c.fillStyle = B.accent; c.beginPath(); c.arc(x + s / 2, y + s / 2, s * .24 * ease.back(p), 0, 7); c.fill(); } if (i === odd && u > .38) { c.fillStyle = B.ink; c.font = `600 ${s * .5}px "${B.head}"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(o.secret || '?', x + s / 2, y + s / 2 + 4); } } }, { y: oy });
      const top = S.pick(-H * .4, -H * .33, -H * .42), [ox, oyy] = pos(odd);
      return list([shot('look', { ...o, id: 'look', dur: d1 }, { bg: B.paper, camera: { zoom: push(d1, 1, 1.03) }, layers: [T(cp.task, { size: S.pick(84, 80, 72), y: top, dur: .4 }), paint(t => t / d1)], sfx: when.map((q, i) => q < .3 && i !== odd ? [Math.min(d1 - .1, q * 2.4 / 1.25 * d1), 'pop', { gain: .5, pitch: .8 + q * 2 }] : null).filter(Boolean) }),
        shot('miss', { ...o, id: 'miss', at: o.at + d1, dur: d2, in: undefined, sfx: undefined }, { bg: B.ink, layers: [T(cp.miss, { color: B.paper, y: Y, enter: 'none' })], sfx: [[0, 'sub', { gain: .6 }]] }),
        shot('replay', { ...o, id: 'replay', at: o.at + d1 + d2, dur: d3, in: undefined, sfx: undefined }, { bg: B.paper, camera: { zoom: [[0, 1], [.7, 1], [1.5, 1.55, 'swift']], x: [[0, 0], [.7, 0], [1.5, ox * .55, 'swift']], y: [[0, 0], [.7, 0], [1.5, oyy * .45, 'swift']] }, layers: [paint(t => t < .7 ? lerp(1, .36, ease.inOut(t / .7)) : lerp(.36, 1, (t - .7) / d1)), S.rect({ x: ox, y: oyy, w: s + 40, h: s + 40, radius: 46, color: B.accent, stroke: 7, at: 1, pop: { from: 1.7, ease: 'outExpo' } }), plate(cp.reveal, { size: S.pick(46, 46, 42), x: ox * .55, y: oyy + S.pick(-170, 190, -150), at: 1.35, maxW: S.pick(900, 520, 600) })], sfx: [[.05, 'tape', { gain: .7 }], [1, 'notify', { gain: .7 }]] })]);
    },

    /** Someone types, the camera leans in, the send button fires */
    prompt(o) {
      const w = S.pick(1240, 900, 940), p = kit.prompt({ w, h: 132, size: o.size || S.pick(46, 42, 42), font: B.head, accent: B.accent, text: o.text, start: .25, cps: o.cps || Math.max(18, o.text.length / (o.dur - 1)), y: Y }), keys = [...o.text].map((c, i) => i % 2 ? null : [.25 + i / (o.text.length / (p.typed - .25)), 'key', { gain: .55 }]).filter(Boolean), z = o.zoom || S.pick(1.7, 1.25, 1.35), e = p.typed, half = W / 2 / z, x0 = Math.min(0, half - w / 2 - 50), x1 = clamp(-w / 2 + 45 + o.text.length * (o.size || S.pick(46, 42, 42)) * .5 - half * .45, x0, -x0);
      return list([shot('prompt', o, { bg: o.bg || B.paper, camera: { zoom: [[0, z], [e, z], [e + .45, 1, 'swift']], x: [[0, x0], [e, x1, 'linear'], [e + .45, 0, 'swift']], y: Y * (1 - 1 / z) }, layers: [p, o.label && label(o.label, { y: Y - 130, at: e + .2 })], sfx: [...keys, [e + .3, 'click']] })], { sent: o.at + e + .3 });
    },

    /** Product tour: one continuous camera, the cursor is the actor. stops: [{t, x, y, zoom, say}] in window coordinates from the centre */
    tour(o) {
      const st = o.stops, w = o.w || S.pick(1500, 960, 980), h = o.h || S.pick(900, 1180, 900), win = kit.window({ w, h, title: o.title || '', image: o.image, fn: o.fn, dark: o.dark, font: B.head }), kz = [[0, st[0].zoom || 1]], kx = [[0, st[0].x * .8]], ky = [[0, st[0].y * .8]], path = [[0, st[0].x + 160, st[0].y + 140]], clicks = [];
      for (const s of st) { const g = Math.min(.75, s.t); kz.push([Math.max(kz[kz.length - 1][0], s.t - g), kz[kz.length - 1][1]], [s.t, s.zoom || 1, 'swift']); kx.push([kz[kz.length - 2][0], kx[kx.length - 1][1]], [s.t, s.x * (1 - .25 / (s.zoom || 1)), 'swift']); ky.push([kz[kz.length - 2][0], ky[ky.length - 1][1]], [s.t, s.y * (1 - .25 / (s.zoom || 1)), 'swift']); path.push([s.t, s.x, s.y]); if (s.click !== false) clicks.push(s.t + .08); path.push([s.t + .3, s.x, s.y]); }
      const out = [shot('tour', o, { bg: o.bg || B.paper, camera: { zoom: kz, x: kx, y: ky }, layers: [win, kit.cursor({ path, clicks, size: 46 })], sfx: clicks.map(c => [c, 'click']) })];
      if (st.some(s => s.say)) out.push({ id: 'tourSay' + n, overlay: true, start: o.at, end: o.at + o.dur, layers: st.map((s, i) => { return s.say ? plate(s.say, { at: s.t + .1, y: S.pick(H * .36, H * .22, H * .34), until: st[i + 1] ? st[i + 1].t - .1 : o.dur }) : null; }).flat().filter(Boolean) }); return list(out);
    },

    /** A tilted wall of cards: from one card to the whole wall. card(i, {w,h}) returns a layer factory's options or a layer */
    wall(o) {
      const N = o.n || S.pick(35, 35, 35), cw = o.w || S.pick(420, 340, 340), ch = o.h || S.pick(270, 420, 300), P = kit.wall({ n: N, cols: S.pick(7, 5, 6), w: cw, h: ch, gap: 34, stagger: 60 }), hero = o.hero ?? Math.floor(N / 2);
      return list([shot('wall', o, { bg: o.bg || B.ink, camera: { yaw: [[0, 0], [o.dur, -26, 'inOut']], pitch: [[0, 0], [o.dur, 16, 'inOut']], roll: [[0, 0], [o.dur, -7, 'inOut']], zoom: [[0, o.from || 2.4], [o.dur * .75, o.to || S.pick(.72, .62, .66), 'swift'], [o.dur, (o.to || S.pick(.72, .62, .66)) * .95, 'linear']], x: [[0, P[hero].x], [o.dur * .75, 0, 'swift']], y: [[0, P[hero].y], [o.dur * .75, 0, 'swift']], blur: .15 }, layers: P.map((p, i) => { const l = o.card(i, { w: cw, h: ch, hero: i === hero }); return { ...l, x: p.x, y: p.y, w: cw, h: ch, z: i === hero ? 30 : 0 }; }), sfx: [[o.dur * .4, 'whoosh', { dur: 1, gain: .7 }]] })]);
    },

    /** Numbered steps on one drawn line; the camera travels it. items: [[title, detail, layer?], ...] */
    steps(o) {
      const v = tall, gap = v ? 1250 : 1500, m = o.items.length, seg = o.dur / m, pos = i => v ? [0, i * gap] : [i * gap, i % 2 ? 120 : -40], kx = [[0, 0]], ky = [[0, pos(0)[1]]], sfx = [];
      for (let i = 1; i < m; i++) { const t = i * seg; kx.push([t - .32, pos(i - 1)[0]], [t + .22, pos(i)[0], 'ramp']); ky.push([t - .32, pos(i - 1)[1]], [t + .22, pos(i)[1], 'ramp']); sfx.push([t, 'whoosh', { dur: .5, gain: .6 }]); }
      const line = v ? S.rect({ x: -SW / 2 + 30, y: (m - 1) * gap / 2, w: 5, h: (m - 1) * gap + 900, color: B.accent, z: -1 }) : S.rect({ x: (m - 1) * gap / 2, y: 330, w: (m - 1) * gap + 2400, h: 5, color: B.accent, z: -1, wipe: [[0, .1], [o.dur, 1, 'linear']] });
      return list([shot('steps', o, { bg: o.bg || B.paper, camera: { x: kx, y: ky }, layers: [line, ...o.items.map(([t, d, extra], i) => { const [x, y] = pos(i), a = i * seg + (i ? .05 : 0), h = T(t, { x, y: y - 20 + Y * .3, at: a, size: S.pick(130, 104, 100), maxW: v ? SW - 90 : SW }); return [T(String(i + 1), { x: x - (v ? SW / 2 - 90 : 700) + (v ? 60 : 0), y: y - (v ? 330 : 270) + Y * .3, at: a, size: 130, color: B.accent, font: B.alt || B.head, enter: 'scale', stagger: 0 }), h, d && label(d, { x, y: y + h.h / 2 + 60 + Y * .3, at: a + .3, color: B.soft }), extra && { ...extra, x: x + (extra.x || 0), y: y + (extra.y || 0), at: a + (extra.at || .2) }]; })], sfx })]);
    },

    /** Two worlds, one frame. before/after: {text, bg, color, grade, layers}. The better world takes the frame at takeAt */
    compare(o) {
      const v = tall || S.format === 'square', tk = o.takeAt || o.dur * .6, half = (q, id, r0, r1) => shot(id, { ...o, id, in: undefined, sfx: undefined }, { bg: q.bg, grade: q.grade || B.grade, view: [[0, r0], [tk, r0], [tk + .45, r1, 'ramp']], camera: { zoom: push(o.dur, 1, 1.06) }, layers: [q.layers || [], q.text && T(q.text, { size: Math.min(fit(q.text, v ? SW : W * .4, H * .3), S.pick(110, 104, 96)), maxW: v ? SW : W * .42, color: q.color, at: q.at || 0 })] });
      const a = half({ grade: 'bleach-truth', bg: '#b9b7b2', color: '#2a2a2c', ...o.before }, 'before', v ? [0, 0, 1, .5] : [0, 0, .5, 1], v ? [0, 0, 1, .001] : [0, 0, .001, 1]), b = half({ bg: B.accent, color: B.ink, at: .5, ...o.after }, 'after', v ? [0, .5, 1, .5] : [.5, 0, .5, 1], [0, 0, 1, 1]);
      b.sfx = [[tk + .2, 'whoosh', { dur: .5 }], [tk + .42, 'impact', { gain: .6 }]]; return list([a, b]);
    },

    /** The moment of realisation: the subject keeps its size while the space behind it stretches away */
    dolly(o) {
      const F = [...Array(16)].map((_, i) => S.rect({ w: W * 1.25, h: H * 1.25, z: -i * 260 - 60, radius: 10, color: i % 4 === 3 ? B.accent : o.line || B.soft, stroke: 5, o: 1 - i / 18 }));
      return list([shot('dolly', o, { bg: o.bg || B.ink, camera: { lens: [[0, 120], [o.dur * .15, 120], [o.dur * .85, 17, 'inOut']], zoom: push(o.dur, 1, 1.04) }, layers: [F, T(o.text, { color: o.color || B.paper, y: Y, z: 1, order: 5 })], sfx: [[o.dur * .8, 'riser', { dur: o.dur * .7, gain: .55 }]] })]);
    },

    /** Hawk-eye: straight down on one object, then up until it is one of many */
    hawk(o) {
      const c = S.pick(17, 11, 13), r = S.pick(11, 17, 13), s = 170, g = 36, me = Math.floor(c * r / 2), rnd = rng(o.seed || 3);
      return list([shot('hawk', o, { bg: o.bg || '#e9e6de', camera: { zoom: [[0, o.from || 4.2], [o.dur * .8, .62, 'inOut'], [o.dur, .58, 'linear']], roll: [[0, -18], [o.dur, 6, 'inOut']], pitch: [[0, 0], [o.dur, 10, 'inOut']] }, layers: [...Array(c * r)].map((_, i) => { const x = (i % c - (c - 1) / 2) * (s + g), y = (Math.floor(i / c) - (r - 1) / 2) * (s + g), m = i === me, z = m ? 60 : rnd() * 46; return S.rect({ x, y, z, w: s, h: s, radius: 26, color: m ? B.accent : o.tile || '#fbfaf6', shadow: { size: 34 + z * .3, o: .2 } }); }).concat(o.text ? T(o.text, { size: S.pick(230, 170, 170), z: 170, at: o.dur * .5, color: B.ink, y: S.pick(-400, -480, -400), order: 999 }) : []), sfx: [[o.dur * .5, 'whoosh', { dur: 1.4, gain: .6 }]] })]);
    },

    /** One number that matters, with its source on screen. Never call it without a real source */
    number(o) {
      if (!o.source) throw Error('lib.number() needs `source`: a number without a source does not go on screen'); const sz = o.size || S.pick(420, 300, 290);
      return list([shot('number', o, { bg: o.bg || B.accent, camera: { zoom: push(o.dur, 1, 1.05) }, layers: [kit.counter({ to: o.to, from: o.from || 0, fmt: o.fmt, dur: o.roll || .9, size: sz, w: W, color: o.color || B.ink, font: B.head, weight: B.weight, y: Y - 40 }), o.label && T(o.label, { size: S.pick(64, 60, 54), y: Y + sz * .55, color: o.color || B.ink, at: .3 }), label(o.source, { y: S.pick(H * .4, H * .24, H * .38), color: o.color || B.ink, at: .5, o: .75 })], sfx: [[.05, 'shutter', { gain: .5 }], [.75, 'impact', { gain: .45 }]] })]);
    },

    /** Museum label: hairlines from details to short notes. notes: [{x,y,tx,ty,text}] (points on the picture -> label position) */
    annotate(o) {
      const s0 = .5, gap = Math.min(.55, (o.dur - 1.2) / o.notes.length), note = (q, at) => { const l = label(q.text, { y: q.ty, at, color: o.line || B.ink }); l.x = q.tx + (q.side === 'left' ? -1 : 1) * (l.w / 2 + 18); const m = (S.safe.r - S.safe.l) / 2 - l.w / 2; l.x = clamp(l.x, -Math.max(0, m), Math.max(0, m)); return l; }; return list([shot('annotate', o, { bg: o.bg || B.paper, camera: { zoom: push(o.dur, 1, 1.06) }, layers: [o.subject, kit.links({ links: o.notes.map((q, i) => [q.x, q.y, q.tx, q.ty, s0 + i * gap]), color: o.line || B.ink, width: 2.2, dur: .35, bend: 0 }), o.notes.map((q, i) => [S.rect({ x: q.x, y: q.y, w: 16, h: 16, radius: 'round', color: B.accent, at: s0 + i * gap, pop: {} }), note(q, s0 + i * gap + .2)])], sfx: o.notes.map((_, i) => [s0 + i * gap, 'tick']) })]);
    },

    /** The film shows its own edit: the real shot list as a timeline, a live playhead and the picture inside the picture */
    exposed(o) {
      const w = S.pick(1640, 980, 1000), h = S.pick(260, 330, 260), pv = S.pick(.47, .36, .47), pal = o.colors || [B.accent, B.paper, B.soft];
      const tl = S.draw(w, h, (c, { t }) => { const F = S.film.shots.filter(s => !s.overlay), D = S.duration, now = o.at + t, X = q => q / D * w; c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(0, 0, w, h); const rows = 3, rh = (h - 50) / rows; F.forEach((s, i) => { const x = X(s.start), ww = Math.max(2, X(s.end) - x - 2.5), y = 44 + (i % rows) * rh; c.globalAlpha = s.start <= now ? 1 : .32; c.fillStyle = pal[i % pal.length]; kit.rr(c, x, y, ww, rh - 8, Math.min(6, ww / 2)); c.fill(); }); c.globalAlpha = 1; c.fillStyle = B.soft; c.font = `400 22px "${B.mono}"`; for (let q = 0; q <= D; q += D > 30 ? 5 : 2) { c.fillRect(X(q), 24, 1.5, 10); c.fillText(q + 's', X(q) + 6, 32); } c.fillStyle = '#fff'; c.fillRect(X(now) - 2, 0, 4, h); c.beginPath(); c.moveTo(X(now) - 13, 0); c.lineTo(X(now) + 13, 0); c.lineTo(X(now), 18); c.fill(); }, { y: S.pick(330, 205, 330), radius: 14 });
      return list([shot('exposed', o, { bg: o.bg || '#0d0d0f', motionBlur: true, camera: { zoom: [[0, S.pick(1.9, 2.1, 1.9)], [.9, 1, 'swift'], [o.dur, 1.04, 'linear']], y: [[0, S.pick(-150, -190, -150)], [.9, 0, 'swift']] }, layers: [S.feedback({ s: pv, y: S.pick(-120, -330, -130), radius: 18 }), S.rect({ w: W * pv + 8, h: H * pv + 8, y: S.pick(-120, -330, -130), radius: 14, color: B.accent, stroke: 4 }), tl, o.text && T(o.text, { size: o.size || S.pick(54, 54, 48), color: B.paper, y: S.pick(-456, 455, -446), at: .8, maxW: W * .9 })], sfx: [[.3, 'whoosh', { gain: .5, dur: .9 }]] })]);
    },

    /** Close: name, one line, one address. Everything else has already been said */
    end(o) {
      if (!o.name && o.text) o = { ...o, name: o.text, line: o.line || o.sub }; if (!o.name) throw Error('end needs a name: in frames.json write "opts": {"name": "...", "line": "...", "url": "..."}');
      const nm = T(o.name, { size: o.size || Math.min(fit(o.name, SW * .8, H * .24), S.pick(200, 150, 140)), y: Y - 50, color: o.color || B.ink, enter: 'mask', stagger: .06 });
      return list([shot('end', o, { bg: o.bg || B.paper, camera: { zoom: push(o.dur, 1, 1.03) }, layers: [o.mark, nm, o.line && T(o.line, { size: o.lineSize || S.pick(56, 56, 50), y: Y - 50 + nm.h / 2 + 70 + ((o.lineSize || 56) - 56) * .5, color: o.color || B.ink, at: .35, em: { color: o.color ? o.color : B.accent } }), o.url && label(o.url, { y: Y - 50 + nm.h / 2 + S.pick(170, 230, 180), at: .7, color: o.color || B.ink })], sfx: [[.02, 'impact', { gain: .6 }], [.35, 'shimmer', { gain: .6 }]] })]);
    },
  };
  return addPlan(S, kit, L, { shot, push });
};

CMO_ENGINE.scenes = { default: default_ };
})();
