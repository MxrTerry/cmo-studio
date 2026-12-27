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
  async bytes(i) { const m = this.m; if (!this.buf || m.pos[i] < this.b0 || m.pos[i] + m.size[i] > this.b0 + this.buf.byteLength) { const next = this.buf && m.pos[i] >= this.b0 && m.pos[i] <= this.b0 + this.buf.byteLength + 4e6; this.step = !this.blob.remote ? 8e6 : next ? Math.min(8e6, this.step * 2) : 6e5; /* a still far away costs little, a run of frames is read in bigger pieces */ this.b0 = m.pos[i]; this.buf = await this.blob.slice(this.b0, this.b0 + Math.max(m.size[i], this.step)).arrayBuffer(); } return new Uint8Array(this.buf, m.pos[i] - this.b0, m.size[i]); }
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
  if (Array.isArray(d)) return d.map(x => ({ w: String(x.w ?? x.word ?? x.text ?? '').trim(), s: +(x.s ?? x.start), e: +(x.e ?? x.end) })).filter(x => x.w && x.e >= x.s); throw Error('Transcript not understood');
}

const plain = w => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}' ]/gu, '');
const FILLERS = { en: ['um', 'uh', 'uhm', 'erm', 'hmm', 'mmm', 'ah'], it: ['ehm', 'eh', 'mmm', 'uhm', 'mh', 'emm'] };
/** Words -> parts of the source to keep. gap: a pause longer than this is cut; pad: air left around speech; drop: words to remove;
 *  remove: [[from,to],...] in source seconds; keep: only these ranges. Repeated takes are a judgement: list them in `remove`. */
function cutList(words, { gap = .55, pad = .09, drop = [...FILLERS.en, ...FILLERS.it], remove = [], keep = null, min = .25 } = {}) {
  const bad = new Set(drop.map(plain)), W = words.filter(x => !bad.has(plain(x.w)) && !remove.some(([a, b]) => (x.s + x.e) / 2 >= a && (x.s + x.e) / 2 < b) && (!keep || keep.some(([a, b]) => x.s >= a - .02 && x.e <= b + .02))); if (!W.length) throw Error('Nothing left after the cuts'); const out = [];
  const gone = words.filter(x => !W.includes(x)); let c = null; for (const x of W) { const hole = c && gone.some(g => g.s >= c.last - .01 && g.e <= x.s + .01); if (c && !hole && x.s - c.last <= gap) { c.last = x.e; c.n++; } else { if (c) out.push(c); c = { first: x.s, last: x.e, n: 1 }; } } out.push(c);
  const S = out.map(o => ({ from: o.first - pad, to: o.last + pad })); for (const s of S) { for (const g of gone) { if (g.e <= s.from + pad + .01 && g.e > s.from) s.from = Math.min(g.e + .01, s.from + pad); if (g.s >= s.to - pad - .01 && g.s < s.to) s.to = Math.max(g.s - .01, s.to - pad); } s.from = Math.max(0, s.from); }
  for (let i = 1; i < S.length; i++) if (S[i].from < S[i - 1].to) { const m = (S[i].from + S[i - 1].to) / 2; S[i].from = S[i - 1].to = m; } return S.filter(s => s.to - s.from >= min).map(s => ({ from: +s.from.toFixed(3), to: +s.to.toFixed(3) }));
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
  for (const l of score.lines || []) {
    const v = vo[l.id], raw = String(l.text).split(/\s+/).filter(Boolean), at = l.at ?? clock, B = (v && v.from) || 0, W = v && v.words && v.words.length ? v.words.map(x => ({ w: x.w, s: x.s - B, e: x.e - B })) : spread(l.text, 0, (v && v.dur) || raw.length / 2.5), gaps = (l.gaps || []).map(([n, s]) => [n, s]).filter(([n, s]) => n > 0 && n < W.length && s > 0).sort((a, b) => a[0] - b[0]);
    const cut = []; let from = 0, k = 0, shift = 0; const mine = []; for (const [n, sec] of [...gaps, [W.length, 0]]) { const last = n >= W.length, to = last ? null : (W[n - 1].e + W[n].s) / 2; cut.push({ from, to, at: at + from + shift }); for (; k < n; k++) mine.push({ w: W[k].w, s: at + W[k].s + shift, e: at + W[k].e + shift }); if (!last) { from = to; shift += Math.max(0, sec - (W[n].s - W[n - 1].e)); } }
    const end = mine[mine.length - 1].e; line[l.id] = { at, end, words: mine, emotion: l.emotion, intent: l.intent, estimated: !v }; words.push(...mine); if (at < clock - .02 && voice.length + todo.length) late.push(l.id); clock = end + (l.after ?? .35);
    if (v) for (const c of cut) voice.push({ src: 'voice/' + v.file, at: c.at, from: c.from + B, ...(c.to == null ? { to: Math.min(W[W.length - 1].e + (l.tail ?? .35) + B, v.to ?? 1e9), trim: true } : { to: c.to + B }), gain: l.gain, cut: true }); else todo.push(l.id);
  }
  const sfx = [], beds = []; for (const x of score.sfx || []) { const src = `assets/sound/${x.id}.mp3`; if (!have(src)) { todo.push(x.id); continue; } if (x.loop) beds.push({ src, at: x.at || 0, to: x.to, gain: x.gain }); else for (const at of [].concat(x.at)) sfx.push({ at, src, gain: x.gain, peak: x.peak }); }
  const M = score.music, ms = M && `assets/sound/${M.id || 'music'}.mp3`; return { voice, words, line, sfx, beds, music: M && have(ms) ? { src: ms, gain: M.gain, silence: M.silence, loop: false } : null, end: clock, todo, late };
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
/** Keeps a moving subject in a narrower frame without nervous pans: holds still inside the dead zone, then eases over */
function followFocus(subject, { dead = .09, ease = 'inOut', dur = .7, start = [.5, .5] } = {}) {
  if (!subject || !subject.length) return start; let c = [subject[0][1], subject[0][2]], busy = 0; const K = [[0, [...c]]]; for (const [t, x, y] of subject) if (t >= busy && (Math.abs(x - c[0]) > dead || Math.abs(y - c[1]) > dead * 1.6)) { K.push([t, [...c]]); c = [x, y]; busy = t + dur; K.push([busy, [...c], ease]); } return K;
}

CMO_ENGINE.edit = { toWords, FILLERS, cutList, timeline, placeScore, sliceTake, snapLines, findSpeech, syncOffset, globalMotion, readCamera, borrowCamera, followFocus };
})();
(() => {
// cmo-studio film engine: WebGL2 compositor with a real 3D camera, shutter motion blur,
// depth of field, multi-viewport shots, transitions, per-shot grading and a lens pass.
// World units: 1 unit = 1 px of a 1080-class frame. x right, y down, z toward the viewer, origin = centre.

const { renderWorld } = CMO_ENGINE.world;
const { openClip } = CMO_ENGINE.footage;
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
  sine: t => .5 - Math.cos(Math.PI * t) / 2, outQuart: t => 1 - (1 - t) ** 4, outExpo: t => t >= 1 ? 1 : 1 - 2 ** (-10 * t), inExpo: t => t <= 0 ? 0 : 2 ** (10 * t - 10),
  inOutExpo: t => t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? 2 ** (20 * t - 10) / 2 : (2 - 2 ** (-20 * t + 10)) / 2,
  back: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, spring: t => t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(9 * t),
  apple: bez(.28, .11, .32, 1), swift: bez(.4, 0, .1, 1), ramp: bez(.85, 0, .15, 1), hold: t => t >= 1 ? 1 : 0,
};
const E = e => typeof e === 'function' ? e : ease[e] || ease.inOut;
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
const G0 = { exposure: 0, contrast: 1, pivot: .44, sat: 1, temp: 0, tint: 0, lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1], shadow: [.5, .5, .5], high: [.5, .5, .5], split: 0, fade: 0, mono: 0 };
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
const gradeOf = g => { const b = typeof g === 'string' ? GRADES[g] : g && g.base ? { ...GRADES[g.base], ...g } : g; if (typeof g === 'string' && !b) throw Error(`Unknown grade "${g}". Use: ${Object.keys(GRADES).join(', ')}`); return { ...G0, ...(b || {}) }; };

// ---------- shaders ----------
const VS = `#version 300 es
in vec2 a; uniform mat4 M; uniform vec2 size; uniform float pad; out vec2 p;
void main(){ p = a*(size*.5+pad); gl_Position = M*vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 p; out vec4 o;
uniform vec2 size,texPx; uniform sampler2D T; uniform int kind; uniform vec4 col,uv,clip; uniform float op,blur,rad,tintA,soft,stroke,zc; uniform vec3 tint;
float sd(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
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
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; uniform vec4 rect; uniform vec2 out_,foc; uniform float vz,op,rad,mk,mp,rot,zm,fish,split_,flash; uniform vec2 off,mc; uniform int mirror,ovl; uniform float mirN,mirA;
uniform float exposure,contrast,pivot,sat,temp,tint,splitT,fade,mono; uniform vec3 lift,gam,gain,shadow,high;
float sd(vec2 q,vec2 b,float r){ vec2 d=abs(q)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
vec3 grade(vec3 c){ c*=exp2(exposure); c*=vec3(1.+temp*.5,1.+tint*.3,1.-temp*.5); c=pow(max(c*gain+lift*(1.-c),0.),1./gam); c=(c-pivot)*contrast+pivot; float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,sat*(1.-mono)); l=clamp(l,0.,1.); vec3 s=mix(shadow,high,smoothstep(.15,.85,l)); vec3 k=clamp(c,0.,1.); vec3 sl=mix(2.*k*s+k*k*(1.-2.*s),2.*k*(1.-s)+sqrt(k)*(2.*s-1.),step(.5,s)); c=mix(c,sl,splitT); return c*(1.-fade)+fade*.55; }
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
 al*=m*op; o=vec4(clamp(c,0.,1.)*al,ovl==1?s0.a*al:al); }`;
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
  /** Photo/screenshot already loaded with S.load(). look: 'mono' | 'duo:#dark,#light' | 'halftone:#dark,#light' | 'print' */
  image(img, o = {}) { if (!img || !img.width) throw Error('image(): pass the result of await S.load(url)'); const w = o.w || 800, h = o.h || w * img.height / img.width; return { kind: 'image', img, w, h, radius: 0, focus: [.5, .5], ...o }; }
  /** Real footage: const c = await S.footage('assets/x.mp4'); S.clip(c, {from, speed | time:[[t,sourceSecond],..], w, h, focus:[x,y], pan:[[t,[x,y,zoom]],..], radius, loop}). Fills the frame unless w and h are given */
  async footage(url) { this.clips = this.clips || {}; if (this.clips[url]) return this.clips[url]; const r = await fetch(/^(https?:|data:|blob:)/.test(url) ? url : this.root + url); if (!r.ok) throw Error(`Footage not found (${r.status}): ${url}`); return this.clips[url] = await openClip(await r.blob(), url); }
  clip(c, o = {}) { if (!c || !c.reader) throw Error('clip(): pass the result of await S.footage(url)'); return { kind: 'clip', clip: c, w: this.W, h: this.H, radius: 0, focus: [.5, .5], from: 0, speed: 1, ...o }; }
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
    if (!this.clips) return; const go = async (Ls, s, t, d) => { for (const L of Ls || []) { if (!L) continue; const lt = t - (L.at || 0); if (lt < 0 || (L.until != null && t > L.until)) continue; if (L.kind === 'group') { await go(L.layers, s, lt, d - (L.at || 0)); continue; } if (L.kind !== 'clip') continue;
      const c = L.clip, end = c.duration - .5 / (c.fps || 25); let q = L.time ? val(L.time, lt, lt / d) : L.from + lt * L.speed; q = L.loop ? ((q % end) + end) % end : clamp(q, 0, Math.max(0, end)); L._r = L._r || c.reader(); const f = await L._r.at(q); const id = f.timestamp ?? q; if (L._t && L._id === id) continue; L._t = this.upload(f, L._t); L._id = id; this.live.add(L); } };
    this.live = this.live || new Set(); for (const s of this.active(T)) await go(s.layers, s, Math.max(0, T - s.start), s.dur);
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
    S.forEach((s, i) => { if (!(s.end > s.start)) throw Error(`Shot "${s.id || i}" needs start < end`); s.dur = s.end - s.start; s.i = i; s.id = s.id || 'shot' + i; s.tail = s.end; s.g = gradeOf(s.grade || film.grade || 'none'); });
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
    this.use(this.P.layer, { M: new Float32Array(m.m), size: [w, h], pad, T: 0, zc: o.zc || 0, kind: o.kind ?? (o.tex ? 1 : 0), col: o.col || [0, 0, 0, 1], uv: o.uv || [0, 0, 1, 1], clip: o.clip || [0, 0, 1, 1], texPx: o.tex ? [o.tex.w, o.tex.h] : [1, 1], op: o.op, blur, rad: o.rad ?? -1, tint: o.tint || [0, 0, 0], tintA: o.tintA || 0, soft: o.soft || 0, stroke: o.stroke || 0 });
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
    if (L.kind === 'rect') { const c = L.colorFn ? L.colorFn(lt, u) : L.color; return this.quad(V, L, w * val(L.sx, lt, u, 1), h * val(L.sy, lt, u, 1), M, { ...q, col: [...hex(c), 1], stroke: L.stroke || 0, soft: L.soft || 0 }); }
    if (L.kind === 'feedback') { if (!this.prev) return; const zz = val(L.zoom, lt, u, 1); return this.quad(V, L, w, h, M, { ...q, tex: this.prev, uv: [.5 - .5 / zz, .5 + .5 / zz, 1 / zz, -1 / zz] }); }
    const d = this.dens(L, L._shot || s);
    if (L.kind === 'world') { const src = L.of || L; if (!L.of && (!L._w || (!L.static && first))) { renderWorld(this, L, lt, u, val, L.dur || s.dur); this.live.add(L); } if (!src._w) return; const zz = val(L.zoom, lt, u, 1); return this.quad(V, L, w, h, M, { ...q, rad: L.radius ? rad : -1, kind: 2, zc: val(L.near, lt, u, 0), tex: src._w, uv: [.5 - .5 / zz, .5 + .5 / zz, 1 / zz, -1 / zz] }); }
    if (L.kind === 'image') { if (!L._t) { L._t = this.upload(this.imageTex(L, d)); this.live.add(L); } const kb = L.pan ? k(L.pan, lt) : null, zz = kb ? kb[2] : 1, room = 1 - 1 / zz; if (!L.radius) q.rad = 0; return this.quad(V, L, w, h, M, { ...q, tex: L._t, uv: kb ? [room * (.5 + kb[0]), room * (.5 + kb[1]), 1 / zz, 1 / zz] : [0, 0, 1, 1] }); }
    if (L.kind === 'clip') { if (!L._t) return; const c = L.clip, kb = L.pan ? k(L.pan, lt) : [0, 0, 1], bx = (L.crop && c.box) || [0, 0, 1, 1], Bw = bx[2] - bx[0], Bh = bx[3] - bx[1], a = Math.max(w / (c.width * Bw), h / (c.height * Bh)) * kb[2], su = w / (c.width * a), sv = h / (c.height * a); if (!L.radius) q.rad = 0; const fo = typeof L.focus === 'function' ? L.focus(lt, u) : Array.isArray(L.focus[0]) ? k(L.focus, lt) : L.focus, put = (f, z, i) => clamp(f - z / 2, bx[i], bx[i + 2] - z); return this.quad(V, L, w, h, M, { ...q, tex: L._t, uv: [L.aim ? put(fo[0], su, 0) : bx[0] + (Bw - su) * clamp(fo[0] + kb[0]), L.aim ? put(fo[1], sv, 1) : bx[1] + (Bh - sv) * clamp(fo[1] + kb[1]), su, sv] }); }
    if (L.kind === 'draw') { if (!L._t || (!L.static && first)) { const pad = L.pad || 0; const c = this.raster(w, h, Math.min(d, L.static ? 99 : this.px * 1.5), X => L.fn(X, { t: lt, u, w, h, dur: s.dur }), pad); L._t = this.upload(c, L._t); this.live.add(L); } return this.quad(V, L, w + (L.pad || 0) * 2, h + (L.pad || 0) * 2, M, { ...q, rad: L.radius ? rad : -1, tex: L._t }); }
    throw Error('Unknown layer kind ' + L.kind);
  }
  textLayer(V, s, L, t, T, blurOf) {
    const st = L.st, sz = st.size, ex = st.exit, d = this.dens(L, L._shot || s), sc = T.sc;
    const A = Stage.axes(T.rx, T.ry, T.rz, sc);
    for (const u of L.units) {
      const t0 = st.at + u.ord * st.stagger, p0 = clamp((t - t0) / st.dur); if (t < t0 && st.enter !== 'none') continue; const p = E(st.ease)(p0); let dx = 0, dy = 0, dz = 0, us = 1, op = 1, bl = 0, rx = 0, clip = null, alt = -1, en = st.enter;
      const fx = (n, q, dir) => { const i = 1 - q; if (n === 'rise') { dy += i * sz * .55 * dir; op *= clamp(q * 1.8); } else if (n === 'mask') { dy += i * sz * 1.05 * dir; clip = [0, 0, 1, 1]; clip.cut = dir > 0 ? 1 : -1; clip.k = i; } else if (n === 'blur') { bl += i * sz * .16; op *= q; us *= lerp(1.06, 1, q); } else if (n === 'fade') op *= q; else if (n === 'scale') { us *= lerp(.4, 1, q); op *= clamp(q * 2.5); } else if (n === 'slam') { us *= lerp(2.6, 1, q); op *= clamp(q * 3); bl += i * sz * .05; } else if (n === 'flip') { rx += i * -92; op *= clamp(q * 3); } else if (n === 'depth') { dz += i * -900; op *= q; } else if (n === 'type') op *= q > 0 ? 1 : 0; else if (n === 'decode') { if (q < 1) alt = Math.floor(t * 18 + u.x) & 3; op *= clamp(q * 6); } else if (n === 'left') { dx += -i * sz * 1.4 * dir; op *= clamp(q * 2); } else if (n !== 'none') throw Error('Unknown text animation: ' + n); };
      fx(en, en === 'decode' || en === 'type' ? p0 : p, 1);
      if (ex) { const e0 = (ex.at ?? s.dur - (ex.dur || .35)) + u.ord * (ex.stagger ?? .015), q = clamp((t - e0) / (ex.dur || .35)); if (q > 0) fx(ex.type || 'rise', 1 - E(ex.ease || 'in')(q), -1); }
      if (op <= .003) continue; const X = (u.x + dx), Y = (u.y + dy), P = [T.x + A.ax[0] * X + A.ay[0] * Y, T.y + A.ax[1] * X + A.ay[1] * Y, T.z + A.ax[2] * X + A.ay[2] * Y + dz], ax = rx ? Stage.axes(T.rx + rx, T.ry, T.rz, sc * us) : { ax: A.ax.map(v => v * us), ay: A.ay.map(v => v * us) };
      const M = this.matrix(V, { p: P, ...ax }); if (M.d < 25) continue; const pad = u.inl ? 0 : sz * .34, w = u.w + pad * 2, h = u.h + pad * 2;
      const key = u.inl ? 'i' : 'a' + alt; u.tx = u.tx || {}; if (!u.tx[key]) {
        const G = 'ABCDEFGHKLMNPRSTUVXYZabcdefhkmnorstuvxz0123456789#%&/+=<>', q = u.q, str = u.inl ? '' : alt < 0 ? u.s : [...u.s].map((_, i) => G[(u.s.charCodeAt(i) * 7 + i * 13 + alt * 29) % G.length]).join('');
        u.tx[key] = this.upload(this.raster(u.w, u.h, d, c => { if (u.inl) return u.inl.draw(c, u.w, u.h); c.font = `${q.style} ${q.weight} ${q.size}px "${q.font}", sans-serif`; c.letterSpacing = q.tracking * q.size + 'px'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; const m = c.measureText('x'); const by = u.h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; if (q.gradient) { const g = c.createLinearGradient(0, 0, q.gradient.v ? 0 : u.w, q.gradient.v ? u.h : 0); (q.gradient.stops || q.gradient).forEach((cc, i, a) => g.addColorStop(i / (a.length - 1), cc)); c.fillStyle = g; } else c.fillStyle = q.color; if (q.outline) { c.strokeStyle = q.color; c.lineWidth = q.outline; c.strokeText(str, 0, by); } else if (alt >= 0) { c.textAlign = 'center'; c.letterSpacing = '0px'; const mw = c.measureText(str).width; const f = Math.min(1, u.w / mw); c.translate(u.w / 2, by); c.scale(f, 1); c.fillText(str, 0, 0); } else c.fillText(str, 0, by); }, pad)); this.live.add(L); }
      if (clip) { const e = u.h * .5 + sz * .12; if (clip.cut > 0) { const c = (h / 2 + e - dy) / h; clip = [0, 0, 1, clamp(c, 0, 1)]; } else { const c = (h / 2 - e - dy) / h; clip = [0, clamp(c, 0, 1), 1, 1]; } }
      this.quad(V, L, w, h, M, { tex: u.tx[key], op: op * T.o, blur: bl + blurOf(M.d) / sc, clip, blend: L.blend });
    }
  }
  bgOf(s, t) { const b = val(typeof s.bg === 'function' ? s.bg : null, t, t / s.dur, null) || (typeof s.bg === 'function' ? '#000' : s.bg) || this.film.bg || '#fff'; if (typeof b === 'string' || (Array.isArray(b) && typeof b[0] === 'number')) return { kind: 0, c0: hex(b), c1: hex(b), c2: hex(b), c3: hex(b) }; const c = b.colors.map(hex); return { kind: { linear: 1, radial: 2, mesh: 3 }[b.type] || 0, c0: c[0], c1: c[1] || c[0], c2: c[2] || c[0], c3: c[3] || c[1] || c[0], ang: (b.angle ?? 90) * R, amt: b.size || .75, sp: b.speed ?? 1 }; }
  renderShot(s, t, first) {
    const gl = this.gl; this.bind(this.shotF); this.tex(0, this.blank.t); gl.disable(gl.BLEND); const b = this.bgOf(s, t); this.use(this.P.bg, { ...b, t: t * (b.sp || 1) * 2 + s.i * 7, ar: this.W / this.H, clr: s.overlay ? 1 : 0 }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const V = this.view(this.cam(s, t)); const Ls = s.layers || []; const zof = L => val(L.z, t - (L.at || 0), t / s.dur, 0); const ord = Ls.map((L, i) => [L, L.order ?? zof(L), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]); for (const [L] of ord) if (L) this.layer(V, s, L, t, first, null);
  }
  composite(s, T, target) {
    const gl = this.gl, t = T - s.start, u = t / s.dur; let r = !s.view ? [0, 0, 1, 1] : typeof s.view === 'function' ? s.view(t, u) : Array.isArray(s.view[0]) ? k(s.view, t) : s.view; const x = { op: val(s.o, t, u, 1), mk: 0, mp: 0, rot: 0, zm: 1, off: [0, 0], flash: 0, split_: val(s.rgb, t, u, 0) * .004, mc: [0, 0] };
    const tr = (I, p, inn) => { const e = E(I.ease || 'swift')(p), i = inn ? 1 - e : e, dir = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[(I.type.match(/^(?:whip|push)([LRUD])$/) || [])[1] || 'L']; const ty = I.type.replace(/[LRUD]$/, '');
      if (ty === 'fade') { if (inn) x.op *= e; } else if (ty === 'whip' || ty === 'push') { const q = ty === 'whip' ? E('inOutExpo')(p) : e; x.off = dir.map(v => v * (inn ? q - 1 : q)); } else if (ty === 'zoom') { if (inn) { x.zm = lerp(.35, 1, e); x.op *= clamp(p * 2.2 - .5); } else x.zm = lerp(1, 4, E('in')(p)); } else if (ty === 'pull') { if (inn) { x.zm = lerp(2.4, 1, e); x.op *= clamp(p * 2); } else x.zm = lerp(1, .3, e); } else if (ty === 'flash') { x.flash = Math.max(x.flash, inn ? 1 - E('out')(p) : 0); if (!inn) x.op = 0; } else if (ty === 'spin') { x.rot = (inn ? -(1 - e) : e) * 1.6; x.zm *= 1 + i * .8; if (inn) x.op *= clamp(p * 3 - 1); } else if (inn) { x.mk = { wipe: 1, wipeY: 2, iris: 3, blinds: 4, blocks: 5 }[I.type]; if (!x.mk) throw Error('Unknown transition: ' + I.type); x.mp = e; if (I.type === 'iris') x.mc = I.at ? [(I.at[0]) / this.H, (I.at[1]) / this.H] : [0, 0]; } };
    if (s.in && s.in.type !== 'cut') { const p = t / s.in.dur; if (p < 1) tr(s.in, clamp(p), true); } if (s.out && T >= s.end) tr(s.out, clamp((T - s.end) / s.out.dur), false);
    if (x.op <= 0) return; const m = s.mirror, mode = m ? { right: 1, left: 2, floor: 3, quad: 4, kaleido: 5 }[m.type || m] : 0, g = s.g; const mc = mode ? [(val(m.x, t, u, 0)) / this.H, (val(m.y, t, u, 0)) / this.H] : x.mc;
    this.bind(target); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); this.tex(0, this.shotF.t);
    this.use(this.P.comp, { T: 0, rect: r, out_: [this.ow, this.oh], foc: s.focusAt ? [s.focusAt[0], s.focusAt[1]] : [0, 0], vz: val(s.viewZoom, t, u, 1), rad: val(s.viewRadius, t, u, 0) * this.px, fish: val(s.fisheye, t, u, 0), ovl: s.overlay ? 1 : 0, mirror: mode, mirN: (m && m.n) || 6, mirA: val(m && m.angle, t, u, 0) * R, ...x, mc, exposure: val(g.exposure, t, u), contrast: g.contrast, pivot: g.pivot, sat: val(g.sat, t, u, 1), temp: g.temp, tint: g.tint, splitT: g.split, fade: g.fade, mono: val(g.mono, t, u), lift: g.lift, gam: g.gamma, gain: g.gain, shadow: g.shadow, high: g.high }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  active(T) { return this.film.shots.filter(s => T >= s.start - 1e-6 && T < s.tail - 1e-6); }
  /** How many shutter samples this frame needs: still frames cost one pass, fast ones the full count */
  samples(A, T, sh, sub) {
    if (sub <= 1) return 1; let mv = 0; for (const s of A) {
      if (s.motionBlur === false) continue; const t = T - s.start, a = t, b = t + sh; if ((s.in && s.in.type !== 'cut' && t < s.in.dur) || T >= s.end) return sub; if (s.view) { const g = q => typeof s.view === 'function' ? s.view(q, q / s.dur) : Array.isArray(s.view[0]) ? k(s.view, q) : s.view, p = g(a), r = g(b); if (p.some((v, i) => Math.abs(v - r[i]) > .0004)) return sub; }
      const V0 = this.view(this.cam(s, a)), V1 = this.view(this.cam(s, b)); const at = (V, L, q, dx, dy, G) => { const lt = q - (L.kind === 'text' ? 0 : L.at || 0), u = q / s.dur, sc = val(L.s, lt, u, 1), ax = Stage.axes(val(L.rx, lt, u), val(L.ry, lt, u), val(L.rz, lt, u), sc); const P = [0, 1, 2].map(i => [val(L.x, lt, u), val(L.y, lt, u), val(L.z, lt, u)][i] + ax.ax[i] * dx + ax.ay[i] * dy); return this.matrix(V, { p: G ? P.map((v, i) => v * G.s + [G.x, G.y, G.z][i]) : P, ax: [1, 0, 0], ay: [0, 1, 0] }); };
      const visit = (L, G) => { if (!L || mv > 40) return; if (L.kind === 'group') { const lt = a - (L.at || 0), l2 = b - (L.at || 0), g = q => ({ x: val(L.x, q, q / s.dur), y: val(L.y, q, q / s.dur), z: val(L.z, q, q / s.dur), s: val(L.s, q, q / s.dur, 1) }), g0 = g(lt), g1 = g(l2); mv = Math.max(mv, (Math.abs(g0.x - g1.x) + Math.abs(g0.y - g1.y) + Math.abs(g0.s - g1.s) * 500 + Math.abs(val(L.rz, lt, 0) - val(L.rz, l2, 0)) * 8) * this.px); L.layers.forEach(c => visit(c, g0)); return; }
        if (a < (L.kind === 'text' ? L.st.at : L.at || 0) || (L.until != null && a > L.until)) return; if (L.kind === 'text') { const st = L.st, e = st.exit, e0 = e ? (e.at ?? s.dur - (e.dur || .35)) : 1e9; if ((!['fade', 'type', 'none', 'decode'].includes(st.enter) && a < st.at + L.inDur) || (a > e0 && e.type !== 'fade')) { mv = 99; return; } } else if (L.pop && a - (L.at || 0) < (L.pop.dur || .45)) { mv = 99; return; }
        for (const [x, y] of [[-1, -1], [1, 1], [0, 0]]) { const p = at(V0, L, a, x * L.w / 2, y * L.h / 2, G), q = at(V1, L, b, x * L.w / 2, y * L.h / 2, G); if (p.d > 25 && q.d > 25) mv = Math.max(mv, Math.hypot(p.sx - q.sx, p.sy - q.sy) * this.px); } };
      (s.layers || []).forEach(L => visit(L)); if (mv > 40) return sub; }
    return mv < 1.2 ? 1 : Math.min(sub, Math.max(2, Math.ceil(mv / 2.5)));
  }
  render(T, fps, sub = this.sub) {
    const gl = this.gl; this.live = this.live || new Set(); const A0 = this.active(T); const sh = (this.film.shutter ?? 180) / 360 / fps, N = this.samples(A0, T, sh, sub); this.bind(this.acc); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    for (let i = 0; i < N; i++) { const t = T + (N > 1 ? i / N * sh : 0), A = A0.filter(s => t < s.tail); this.bind(this.frameF); const mb = hex(this.film.matte || '#000'); gl.clearColor(mb[0], mb[1], mb[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
      for (const s of A.sort((a, b) => (a.order ?? (a.overlay ? 1e3 : 0) + a.i) - (b.order ?? (b.overlay ? 1e3 : 0) + b.i))) { this.renderShot(s, Math.max(0, t - s.start), i === 0); this.composite(s, t, this.frameF); }
      this.bind(this.acc); gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, this.f16 ? 1 / N : 1 / (i + 1)); gl.blendFunc(gl.CONSTANT_ALPHA, this.f16 ? gl.ONE : gl.ONE_MINUS_CONSTANT_ALPHA); this.tex(0, this.frameF.t); this.blit(); gl.disable(gl.BLEND); }
    const l = { ...this.lens }; const top = A0.filter(s => !s.overlay).pop(); if (top && top.lens) Object.assign(l, top.lens); for (const q in l) l[q] = val(l[q], T, 0);
    if (l.bloom + l.halation > 0) { this.bind(this.b1); this.tex(0, this.acc.t); this.use(this.P.down, { T: 0, mode: 0, th: l.thresh, dir: [2 / this.ow, 2 / this.oh] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); for (const r of [1, 2.6]) { this.bind(this.b2); this.tex(0, this.b1.t); this.use(this.P.down, { T: 0, mode: 1, dir: [r / this.b1.w * this.b1.h / 180, 0] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.bind(this.b1); this.tex(0, this.b2.t); this.use(this.P.down, { T: 0, mode: 1, dir: [0, r / 180] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } }
    this.bind(null); gl.disable(gl.BLEND); this.tex(1, this.b1.t); this.tex(0, this.acc.t); this.use(this.P.fin, { T: 0, B: 1, px: [1 / this.ow, 1 / this.oh], one: Math.max(1, this.px * .8), ar: this.W / this.H, seed: Math.floor(T * 24) % 97 + 1, ...l }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (this.wantsPrev) { if (!this.prev) { this.prev = { ...this.fbo(this.ow, this.oh) }; } this.tex(0, this.prev.t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, this.ow, this.oh); }
    for (const L of this.live) { const s = L._s; if (s && T > s.tail + .05) this.free(L); }
  }
  blit() { if (!this.P.copy) this.P.copy = this.prog(VQ, `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D T; void main(){ o=vec4(texture(T,vec2(v.x,1.-v.y)).rgb,1.); }`); this.use(this.P.copy, { T: 0 }); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
  free(L) { const gl = this.gl; if (L._r) { L._r.close(); L._r = null; L._id = null; } if (L._w) { gl.deleteTexture(L._w.t); gl.deleteFramebuffer(L._w.f); L._w = L._t = null; } if (L._t) { gl.deleteTexture(L._t.t); L._t = null; } if (L.units) for (const u of L.units) { for (const q in u.tx || {}) gl.deleteTexture(u.tx[q].t); u.tx = null; } this.live.delete(L); }
  own() { const walk = (L, s) => { if (!L) return; L._s = L._s && L._s.tail > s.tail ? L._s : s; if (Array.isArray(L.layers)) L.layers.forEach(c => walk(c, s)); }; for (const s of this.film.shots) (s.layers || []).forEach(L => walk(L, s)); }
  /** projected bounds of a text layer (px, 1080-class) for lint */
  bounds(s, L, t) { const V = this.view(this.cam(s, t)), u = t / s.dur, sc = val(L.s, t, u, 1), M = this.matrix(V, { p: [val(L.x, t, u), val(L.y, t, u), val(L.z, t, u)], ...Stage.axes(0, 0, 0, sc) }); return { x: M.sx + this.W / 2, y: M.sy + this.H / 2, w: L.w * M.sc * sc, h: L.h * M.sc * sc, k: M.sc * sc }; }
}
const PROPS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'blur', 'blend', 'until', 'order', 'density', 'role'];
function pickProps(o) { const r = {}; for (const p of PROPS) if (o[p] !== undefined) r[p] = o[p]; return r; }

CMO_ENGINE.core = { clamp, lerp, map, rng, noise, ease, k, hex, GRADES, Stage };
})();
(() => {
// Ready-made props: interface pieces, data, layouts. Every function returns a layer or a list of layers.
// All sizes are world units (1080-class pixels). Style them with the brand's values; defaults are neutral.
const { clamp, ease, lerp, rng, k } = CMO_ENGINE.core;

const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const font = (o, d = 28) => `${o.weight || 500} ${o.size || d}px "${o.font || 'Inter Tight'}"`;

const default_ = S => {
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
      const live = (g, at, until) => { const T = g.map(q => upper ? q.w.toLocaleUpperCase() : q.w), L = S.draw(S.pick(1100, 820, 860), size * 1.7, (x, { t, w, h }) => { x.font = `${weight} ${size}px "${f}"`; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .16; x.strokeStyle = edge; const gap = size * .3, M = T.map(q => x.measureText(q).width), all = M.reduce((p, q) => p + q, 0) + gap * (g.length - 1), z = Math.min(1, w * .94 / all), now = at + t; let px = -all / 2; x.translate(w / 2, h / 2); x.scale(z, z); g.forEach((q, j) => { const lit = now >= q.s - .03 && (fill || !g[j + 1] || now < g[j + 1].s - .03); if (box && lit) { x.fillStyle = box; x.beginPath(); x.roundRect(px - size * .14, -size * .62, M[j] + size * .28, size * 1.2, size * .2); x.fill(); } else if (edge) x.strokeText(T[j], px, 0); x.globalAlpha = fill && !lit ? .4 : 1; x.fillStyle = lit && on ? on : color; x.fillText(T[j], px, 0); x.globalAlpha = 1; px += M[j] + gap; }); }, { y, at, until, order: 800, ...o }); L.role = 'caption'; return L; };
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
  let n = 0; const shot = (name, o, s) => ({ id: o.id || name + ++n, start: o.at, end: o.at + o.dur, grade: o.grade || B.grade, ...(o.in ? { in: typeof o.in === 'string' ? { type: o.in, dur: .4 } : o.in } : {}), ...(o.lens ? { lens: o.lens } : {}), ...s, sfx: [...(s.sfx || []), ...(o.sfx || [])], layers: [...s.layers.flat(3).filter(Boolean), ...(o.layers || [])] });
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
