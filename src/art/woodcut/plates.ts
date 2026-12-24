/** The two halves of the woodcut look: materials that carve light into flat plates, and a print pass that inks the whole picture like a hand-pulled print. */
import * as THREE from 'three';
import { tones, type Tone } from './theme';
import type { Cut } from './cuts';

const rgb = (t: Tone) => { const n = parseInt(tones[t].slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255] as const; };
const vec = (t: Tone) => `vec3(${rgb(t).map((v) => v.toFixed(4)).join(',')})`;
const COLORS = (Object.keys(tones) as Tone[]).map((t) => `const vec3 ${t}C=${vec(t)};`).join('\n');
/** Straight-line noise: every edge it makes is an angular cut, never a soft blob. */
const NOISE = `
float h1(float n){return fract(sin(n*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float tri(float x){return abs(fract(x)-.5)*2.;}
float jag(vec2 p){return tri(p.x+tri(p.y*.73)*.6)*.5+tri(p.x*1.7-p.y*1.3+tri(p.x*.9)*.5)*.32+tri(p.y*2.9+p.x*2.1)*.18;}
// Knife strokes: u runs along the stroke, v across. t is how much is cut away. Each one is a wedge.
float gouge(float u,float v,float t){float i=floor(v),r=h1(i+3.);float s=fract(u+r*7.);float w=t*(s<.3?s/.3:(1.-s)/.7)*(.55+.9*h1(i*1.7+floor(u+r*7.)));return step(abs(fract(v)-.5)*2.,w);}
float coast(float a){a/=6.2831853;return 20.+2.2*tri(a*3.+.2)+1.4*tri(a*7.+.6)+.6*tri(a*17.)+.35*tri(a*41.);}
`;
const tri = (x: number) => Math.abs(x - Math.floor(x) - .5) * 2;
export const coast = (angle: number) => { const a = angle / (Math.PI * 2); return 20 + 2.2 * tri(a * 3 + .2) + 1.4 * tri(a * 7 + .6) + .6 * tri(a * 17) + .35 * tri(a * 41); };

/** Shared by every material: one clock, one heat, one camera turn. */
export const shared = { uTime: { value: 0 }, uHeat: { value: 0 }, uLava: { value: .12 }, uBill: { value: new THREE.Matrix3() }, uCrater: { value: new THREE.Vector2(.5, .6) }, uAspect: { value: 1.6 }, uNight: { value: 0 }, uStage: { value: 0 }, uBlast: { value: 0 }, uShock: { value: -1 } };

const VERT = `
in vec3 tint; in float glow; in float edge; uniform mat3 uBill; uniform float uSeed; out vec3 vW; out vec3 vL; out vec3 vTint; out float vGlow; out float vEdge; flat out float vId;
void main(){
  mat4 m=modelMatrix; float s=uSeed;
  #ifdef USE_INSTANCING
  m=modelMatrix*instanceMatrix; s+=float(gl_InstanceID)*.6180339;
  #endif
  vId=fract(s)*.9+.05; vTint=tint; vGlow=glow; vEdge=edge; vL=position;
  #ifdef STANDS
  vec4 w=vec4(m[3].xyz+uBill*(mat3(m)*position),1.);
  #else
  vec4 w=m*vec4(position,1.);
  #endif
  vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;
}`;
const HEAD = `precision highp float; layout(location=0) out vec4 oColor; layout(location=1) out vec4 oInfo;
in vec3 vW; in vec3 vL; in vec3 vTint; in float vGlow; in float vEdge; flat in float vId;
uniform float uTime,uHeat,uLava,uAspect,uNight,uStage,uBlast,uShock,uKeep; uniform vec2 uCrater,uRes;
${COLORS}${NOISE}
// oColor is the colour plate. oInfo: r = black key block, g = which object, b = keeps its own light
void put(vec3 c,float ink,float glow){oColor=vec4(c,1.);oInfo=vec4(ink,vId,glow,1.);}
`;
const FRAG = {
  cuts: `void main(){float ink=step(distance(vTint,inkC),.02);float ripe=step(distance(vTint,ripeC),.02)*.49;put(mix(vTint,deepC,ink),ink,max(max(vGlow,ripe),uKeep*uHeat));oInfo.a=0.;}`,
  shadow: `void main(){put(deepC,1.,0.);}`,
  ground: `void main(){
    vec2 p=vW.xz; float r=length(p-vec2(0.,-9.)); float a=atan(p.x,p.y+9.);
    if(vW.y<-.06){float f=jag(vec2(a*14.,vW.y*.6));put(tealC,step(.32,f+vW.y*.16+.12),0.);return;}
    // The village stands in a light clearing so people read against it; under the trees it is dark
    float open=length((p-vec2(0.,8.))/vec2(16.5,9.5))+(jag(p*.12)-.5)*.34; vec3 c=open<1.?mix(jadeC,mintC,.22):leafC; float n=jag(p*.085+3.); if(open<1.){if(n>.62)c=mix(jadeC,mintC,.42);if(n<.26)c=jadeC;}else if(n<.4)c=deepC;
    float g=gouge(r*.13,a*24.,.3*step(.46,jag(p*.13)));c=open<1.?mix(c,mintC,g):mix(c,tealC,g);
    float ink=gouge(r*.11+.3,a*17.+.3,(open<1.?.26:.6)*step(jag(p*.1+1.),open<1.?.3:.5)); if(abs(open-1.)<.035)ink=1.;
    // The beach: paper left uncut, with a broken edge
    float b=vEdge+(jag(p*.22)-.5)*.5; if(b>.52){c=mix(boneC,mintC,.38);float s=gouge(a*5.,r*1.5,.42);c=mix(c,jadeC,s*.8);ink=0.;if(b<.6)ink=1.;}
    // Ash paths of the blast
    put(c,ink,0.);}`,
  sea: `void main(){
    vec2 p=vW.xz; p.x/=1.18; float a=atan(p.x,p.y),r=length(p),d=r-coast(a); float t=floor(uTime*5.)/5.;
    vec3 c=mix(tealC,jadeC,.35); float n=jag(vec2(p.x*.014,p.y*.03)); if(n>.6)c=tealC; if(d<5.+4.*jag(vec2(a*3.,1.)))c=mix(jadeC,mintC,.45);
    float far=smoothstep(20.,130.,-p.y); float v=p.y*.62;
    float g=gouge(p.x*.045+t*.02,v,.34*step(.56,jag(p*vec2(.024,.05)+t*.015))*(1.-far*.6));c=mix(c,mix(jadeC,mintC,.35),g);
    g=gouge(p.x*.03-t*.03+.4,v*.7+.5,.24*step(.7,jag(p*vec2(.018,.045)+4.-t*.01))*(1.-far));c=mix(c,boneC,g);
    float ink=gouge(p.x*.03+.2,v*.55+.3,.62*step(jag(p*vec2(.02,.04)+9.),.36)*(1.-far*.7));
    float w=1.1+.5*sin(t*1.3)+1.1*(jag(vec2(a*9.,t*.12))-.4); if(d<w&&d>-1.){c=boneC;ink=0.;} if(d>w&&d<w+.32)ink=1.;
    float w2=w+2.3+jag(vec2(a*12.,3.))*1.4; if(abs(d-w2)<.22*step(.35,jag(vec2(a*8.,t*.2+2.)))){c=mintC;ink=0.;}
    if(uShock>0.){float s=abs(d-uShock-jag(vec2(a*10.,1.))*3.);if(s<1.1){c=boneC;ink=0.;}else if(s<1.8)ink=1.;}
    put(c,ink,0.);}`,
  volcano: `void main(){
    vec3 N=normalize(cross(dFdx(vW),dFdy(vW))); float h=vL.y,a=atan(vL.x,vL.z)/6.2831853; float R=length(vL.xz);
    float lit=dot(N,normalize(vec3(-.72,.42,.56)));
    vec3 c=lit>.8?jadeC:(lit>.6?tealC:deepC); float ink=0.;
    // Shadow side is solid black, opened up by strokes that run downhill
    float sh=lit+(jag(vec2(a*22.,h*.16))-.5)*.34; float cutN=gouge(h*.17,a*72.,clamp(sh*1.1+.12,0.,.8));
    if(sh<.66)ink=1.-cutN*step(.3,jag(vec2(a*12.,h*.1+2.))); if(sh<.3)ink=1.-gouge(h*.11,a*40.,.16);
    if(sh>.72)c=mix(c,mintC,gouge(h*.17,a*54.,.36));
    // Lava: a few jagged channels, crimson outside, bright inside
    float k=1e3; float hh=h/13.; for(int i=0;i<7;i++){float fi=float(i);float ca=-.29+fi*.097+(h1(fi*3.)-.5)*.03+(tri(h*.21+fi*.37)-.5)*.045*(1.2-hh);float len=.35+.65*h1(fi*5.+1.);float reach=1.-uLava*1.25*len;float w=(.010+.012*uLava)*(1.-hh*.45)*step(reach,hh)*min(1.,(hh-reach)*7.);if(w>0.)k=min(k,abs(a-ca)/w);}
    k+=(jag(vec2(a*50.,h*.7))-.5)*.55; float gl=0.;
    if(k<1.75)ink=1.; if(k<1.35){ink=0.;c=crimsonC;gl=1.;} if(k<1.02)c=magmaC; if(k<.66)c=orangeC; if(k<.28)c=mix(emberC,coreC,step(.5,uLava));
    float rim=h+(tri(a*17.)*.9+tri(a*7.3)*1.1)*(1.+uLava); if(rim>13.6-uLava*1.2){c=crimsonC;ink=0.;gl=1.;} if(rim>14.-uLava*1.2){c=magmaC;} if(rim>14.5-uLava*1.2)c=orangeC;
    put(c,ink,gl);}`,
  crater: `void main(){float n=jag(vW.xz*.7+floor(uTime*6.)*.17);put(n>.5?coreC:(n>.3?emberC:orangeC),0.,1.);}`,
  sky: `void main(){
    vec2 q=gl_FragCoord.xy/uRes-uCrater;q.x*=uAspect;float r=length(q),a=atan(q.x,q.y)/6.2831853;float t=floor(uTime*8.)/8.;
    vec3 c=mix(mintC,boneC,.28);float ink=0.;
    // Slabs swing out from the crater, like the strokes behind a woodcut sun
    float n=tri(a*7.+jag(vec2(r*1.4,a*3.))*.32); if(n>.5+r*.1)c=mintC; if(n>.8-r*.12)c=mix(mintC,jadeC,.55);
    float edge=r+jag(vec2(a*6.,r*.6))*.5; if(edge>1.28)c=mix(jadeC,mintC,.3); if(edge>1.5)c=jadeC;
    float g=gouge(r*1.7,a*64.,.34*step(.45,jag(vec2(a*9.,r*2.))));c=mix(c,boneC,g);
    g=gouge(r*1.3+.5,a*46.,.3*step(.58,jag(vec2(a*8.+4.,r*1.7))));c=mix(c,mix(jadeC,tealC,.4),g);
    vec2 s=q-vec2(-.62,.2);float sr=length(s)+(jag(vec2(atan(s.x,s.y)*2.2,1.))-.5)*.035;if(sr<.115){c=boneC;}else if(sr<.128)c=tealC;
    if(uBlast>.01){float st=floor(r*3.4-t*1.7+tri(a*23.)*.8);float b=tri(a*13.+h1(st)*.13+tri(a*5.)*.4);if(b>1.-uBlast*.34)c=boneC;else if(b>1.-uBlast*.6)c=mix(jadeC,tealC,.2);if(b<uBlast*(.34+.14*h1(st+9.)+r*.07))ink=1.;}
    put(c,ink,0.);}`,
  fire: `void main(){
    // A column of flame cut fresh ten times a second
    float t=floor(uTime*11.)/11.;float y=vL.y,x=vL.x;float open=uBlast;if(open<.02)discard;
    float w=(1.5+y*.17+1.7*pow(y/30.,2.)*3.)*(.35+.65*open);float side=x>0.?1.:0.;
    float saw=jag(vec2(y*.19-t*3.1+side*3.7,side*2.+t*.4))*1.0+tri(y*.42-t*5.+side*.5)*.55; float e=abs(x+(jag(vec2(y*.07-t*1.4,2.))-.5)*1.6)/(w*(.52+saw*.62));
    float top=30.*open;float tip=y+abs(x)*1.1+jag(vec2(x*.4,t*2.))*5.;if(tip>top)e+=(tip-top)*.32;
    if(e>1.16)discard;float ink=0.;vec3 c=crimsonC;if(e>1.02)ink=1.;if(e<.88)c=magmaC;if(e<.66)c=orangeC;if(e<.42)c=emberC;if(e<.2)c=coreC;
    float g=gouge(y*.13-t*1.6,x*1.5+20.,.4);if(e>.3&&e<.85&&g>.5){c=e<.6?emberC:orangeC;} g=gouge(y*.1-t*1.9+.4,x*1.1+9.,.4);if(e>.35&&g>.5)ink=1.;
    put(c,ink,1.);}`,
};
export type Kind = keyof typeof FRAG;
export const uRes = { value: new THREE.Vector2(1, 1) };
export function plate(kind: Kind, o: { stands?: boolean; seed?: number; keep?: boolean } = {}): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, side: THREE.DoubleSide, defines: o.stands ? { STANDS: 1 } : {}, uniforms: { ...shared, uRes, uSeed: { value: o.seed ?? Math.random() }, uKeep: { value: o.keep ? 1 : 0 } }, vertexShader: VERT, fragmentShader: HEAD + FRAG[kind], depthWrite: kind !== 'sky', depthTest: kind !== 'sky' });
}

/** Turns cut shapes into one flat mesh. Each plate sits a hair in front of the last. `flat` lays them on the ground. */
export function geometry(cs: Cut[], unit = .02, flat = false): THREE.BufferGeometry {
  const pos: number[] = [], tint: number[] = [], glow: number[] = [];
  cs.forEach((c, i) => {
    const pts: THREE.Vector2[] = []; for (let k = 0; k < c.p.length; k += 2) pts.push(new THREE.Vector2(c.p[k] * unit, c.p[k + 1] * unit));
    if (THREE.ShapeUtils.isClockWise(pts)) pts.reverse();
    const col = rgb(c.c), z = i * (flat ? .008 : .012);
    for (const f of THREE.ShapeUtils.triangulateShape(pts, [])) for (const j of f) { const p = pts[j]; if (flat) pos.push(p.x, z, -p.y); else pos.push(p.x, p.y, z); tint.push(...col); glow.push(c.glow ? 1 : 0); }
  });
  return finish(pos, tint, glow);
}
export function finish(pos: number[], tint?: number[], glow?: number[], edge?: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry(), n = pos.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint ?? new Array(n * 3).fill(0), 3)); g.setAttribute('glow', new THREE.Float32BufferAttribute(glow ?? new Array(n).fill(0), 1)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge ?? new Array(n).fill(0), 1)); return g;
}

/** The press. The key block and the colour plates are pulled a little apart, lines break, ink misses, and heat turns the cool plates hot. */
export class Press {
  readonly uniforms = { tColor: { value: null as THREE.Texture | null }, tInfo: { value: null as THREE.Texture | null }, uRes, uTime: shared.uTime, uHeat: shared.uHeat, uCrater: shared.uCrater, uAspect: shared.uAspect, uNight: shared.uNight, uStage: shared.uStage, uRough: { value: 1 }, uFlash: { value: 0 }, uBoil: { value: 0 } };
  private target: THREE.WebGLRenderTarget; private scene = new THREE.Scene(); private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  constructor(samples: number) {
    this.target = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    for (const t of this.target.textures) t.colorSpace = THREE.NoColorSpace;
    this.uniforms.tColor.value = this.target.textures[0]; this.uniforms.tInfo.value = this.target.textures[1];
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.uniforms, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;in vec2 vUv;layout(location=0) out vec4 o;uniform sampler2D tColor,tInfo;uniform vec2 uRes,uCrater;uniform float uTime,uHeat,uAspect,uNight,uStage,uRough,uFlash,uBoil;
${COLORS}${NOISE}
void main(){
  float k=uRes.y/1080.;k=max(k,.62);vec2 px=k/uRes;vec2 g=vUv*uRes/k;float beat=floor(uTime*8.)*uBoil;
  // The knife wanders: every edge is nudged by straight-line noise
  vec2 wob=vec2(jag(g/58.+beat*.37),jag(g/49.+5.+beat*.21))-.5;vec2 a=vUv+wob*px*4.5*uRough;
  vec2 off=(vec2(2.6,-2.2)+vec2(jag(g/160.)-.5,jag(g/140.+3.)-.5)*3.)*px*uRough;vec2 b=a+off;
  vec4 A=texture(tInfo,a),B=texture(tInfo,b);vec3 c=texture(tColor,b).rgb;float glow=B.b;
  // Where the plates miss each other, the paper shows
  float miss=smoothstep(.012,.03,abs(A.g-B.g))*step(.40,jag(g/38.+2.))*step(.3,uRough);
  float w=(.6+1.9*jag(g/30.+7.))*mix(.75,1.,uRough);vec2 d=px*w;float e=0.;
  e=max(e,abs(texture(tInfo,a+vec2(d.x,0.)).g-A.g));e=max(e,abs(texture(tInfo,a-vec2(d.x,0.)).g-A.g));e=max(e,abs(texture(tInfo,a+vec2(0.,d.y)).g-A.g));e=max(e,abs(texture(tInfo,a-vec2(0.,d.y)).g-A.g));
  // Drawn figures carry their own black; only the land and sea get a line from the press
  float drawn=min(min(texture(tInfo,a+d).a,texture(tInfo,a-d).a),min(texture(tInfo,a+vec2(d.x,-d.y)).a,texture(tInfo,a+vec2(-d.x,d.y)).a));
  float line=smoothstep(.015,.035,e)*step(.2*uRough,jag(g/44.+1.))*step(.5,min(drawn,A.a));
  float ink=max(smoothstep(.35,.65,A.r),line*.96);
  // Dry ink: long thin misses in the black, and grain in the colour
  float dry=step(.93-.03*uRough,jag(vec2(g.x*.013+g.y*.03,g.y*.21-g.x*.05)))*step(.55,h2(floor(vec2(g.x*.09+g.y*.2,g.y*.5))));
  ink*=1.-dry*.72*uRough;
  float grain=h2(floor(g/1.6));
  // Night: the cool plates are printed darker. Glowing plates keep their colour
  float lum=dot(c,vec3(.3,.59,.11));vec3 night=c*vec3(.36,.55,.57)+vec3(.0,.01,.018);c=mix(c,night,uNight*(1.-glow));
  // Early on the plates are thin. Each step of the story adds pigment
  c=mix(mix(vec3(lum),c,.84+.08*uStage),c,max(glow,uNight));
  c=mix(c,mix(boneC,c,.2),miss*(1.-uNight*.7)*(1.-.75*uHeat));
  // Heat: slabs of the picture change temperature, spreading from the crater
  vec2 q=vUv-uCrater;q.x*=uAspect;float r=length(q),an=atan(q.x,q.y)/6.2831853;
  float m=uHeat*1.75-r-.55*(jag(vec2(an*13.,r*1.5+beat*.05))-.2);
  if(m>0.&&glow<.5&&uHeat>.01){vec3 hotc=lum>.66?emberC:(lum>.47?orangeC:(lum>.31?magmaC:crimsonC));float deepm=step(.42,m);c=deepm>.5?hotc:mix(hotc,crimsonC,step(lum,.44));}
  float speck=step(.985-.012*uRough,grain);c=mix(c,boneC*.92,speck*.45*uRough*(1.-uNight*.8));c*=1.-.05*uRough*(h2(floor(vec2(g.x*.5,g.y*.04)))-.3);
  vec3 key=mix(inkC,inkC*.62,uNight);key=mix(key,inkC*.8,uHeat);
  vec3 outc=mix(c,key,ink);
  if(uFlash>.5)outc=ink>.5?coreC:mix(crimsonC,inkC,step(lum,.4));
  o=vec4(outc,1.);}` })));
  }
  size(w: number, h: number) { this.target.setSize(w, h); uRes.value.set(w, h); shared.uAspect.value = w / h; }
  pull(r: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera) { r.setRenderTarget(this.target); r.clear(); r.render(scene, camera); r.setRenderTarget(null); r.render(this.scene, this.camera); }
}
