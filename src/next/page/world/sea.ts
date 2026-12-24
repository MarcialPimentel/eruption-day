/** The sea: one flat sheet, cut in long wedge strokes that move a few times a second. Foam walks in to the shore, the eruption's glow lies on it in broken slabs, and the shock ring goes out. */
import * as THREE from 'three';
import { sky as SKY, world as W } from '../look';
import { BULGE, C, corner, KNIFE, type Ground, type Heat } from './cut';
import { SAND, SEA, SHORE } from './land';

export function makeSea(scene: THREE.Scene) {
  const U = { uTime: { value: 0 }, uMul: { value: 1 }, uGlow: { value: 0 }, uShock: { value: -50 }, uShockAmp: { value: 0 }, uV: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2(1, 1) }, uRound: { value: 2 }, uStorm: { value: 0 }, stormCol: { value: C(SKY.storm.horizon) }, uFront: { value: 0 }, uExtra: { value: 0 },
    shallow: { value: C(W.seaShallow) }, mid: { value: C(W.sea) }, deep: { value: C(W.seaDeep) }, foam: { value: C(W.foam) }, lite: { value: C(W.grassLight) }, inkCol: { value: C(W.ink) }, glowCol: { value: C(SKY.glow) } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
    fragmentShader: `uniform vec3 shallow, mid, deep, foam, lite, inkCol, glowCol; uniform float uTime, uMul, uGlow, uShock, uShockAmp; uniform vec2 uV, uMid, uHalf; uniform float uRound, uFront, uExtra, uStorm; uniform vec3 stormCol; varying vec3 vP; ${BULGE} ${KNIFE}
      void main(){
        // How far out from the shore, following the island's rounded edge.
        vec2 o = vP.xz - uMid, b = abs(o) - (uHalf - uRound); float r = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - uRound - bulge(atan(o.y, o.x)) - ${SAND.toFixed(2)} - uExtra * smoothstep(uFront - 8.0, uFront - 1.0, vP.z);
        vec2 p = vP.xz; float a = atan(o.x, o.y), t = floor(uTime * 5.0) / 5.0, near = 1.0 - smoothstep(25.0, 110.0, r), n = jag(vec2(p.x * 0.026, p.y * 0.055));
        vec3 c = mix(n > 0.6 ? mid : mix(mid, shallow, 0.35), deep, smoothstep(60.0, 160.0, r)); if (r < 2.5 + 3.0 * jag(vec2(a * 3.0, 1.0))) c = mix(shallow, lite, 0.4);
        c = mix(c, mix(shallow, lite, 0.35), near * gouge(p.x * 0.08 + t * 0.03, p.y * 1.0, 0.36 * step(0.54, jag(p * vec2(0.045, 0.09) + t * 0.015))));
        c = mix(c, foam, near * gouge(p.x * 0.055 - t * 0.04 + 0.4, p.y * 0.72 + 0.5, 0.22 * step(0.72, jag(p * vec2(0.035, 0.08) + 4.0 - t * 0.01))));
        float ink = near * gouge(p.x * 0.055 + 0.2, p.y * 0.6 + 0.3, 0.55 * step(jag(p * vec2(0.035, 0.07) + 9.0), 0.33));
        // The edge of the water: a broken line of foam with a black cut behind it, and a thinner one further out.
        float w = 0.75 + 0.35 * sin(t * 1.3) + 0.9 * (jag(vec2(a * 9.0, t * 0.12)) - 0.4); if (r < w) { c = foam; ink = 0.0; } else if (r < w + 0.2) ink = 1.0;
        float w2 = w + 1.5 + jag(vec2(a * 12.0, 3.0)) * 1.1; if (abs(r - w2) < 0.15 * step(0.35, jag(vec2(a * 8.0, t * 0.2 + 2.0)))) { c = lite; ink = 0.0; }
        c = mix(c, inkCol * 0.3, ink) * uMul;
        // Under the eruption's sky the sea takes the sky's green-black, most of all far out.
        c = mix(c, stormCol * 0.55, uStorm * (0.45 + 0.5 * smoothstep(10.0, 120.0, r)));
        // The fire on the water: broken strokes in a road toward and away from the eye. The rest of the sea stays cool.
        float gd = length(p - uV), road = exp(-abs(p.x - uV.x) * 0.16) * exp(-gd * 0.02);
        c += glowCol * uGlow * road * max(gouge(p.x * 0.07 + t * 0.06, p.y * 0.9 + 0.2, 0.6), 0.03) * 0.8;
        c += foam * step(abs(gd - uShock - jag(vec2(a * 10.0, 1.0)) * 1.6), 0.8) * uShockAmp * 0.8;
        gl_FragColor = vec4(c, 1.0);
      }`,
  }));
  sea.position.y = SEA; sea.frustumCulled = false; scene.add(sea);
  return {
    cut(g: Ground) { U.uMid.value.set((g.left + g.right) / 2, (g.back + g.front) / 2); U.uHalf.value.set((g.right - g.left) / 2, (g.front - g.back) / 2); U.uRound.value = corner(g); U.uFront.value = g.front; U.uExtra.value = g.beach ? SHORE : 1.2; U.uV.value.set(g.x, g.z); },
    /** `light` is how bright the sea is: 1 by day, about a third at night. */
    update(t: number, h: Heat, light: number) { U.uTime.value = t; U.uMul.value = light; U.uGlow.value = h.glow + h.charge * 0.3; U.uShock.value = h.shock; U.uShockAmp.value = h.shockAmp; U.uStorm.value = h.storm; },
  };
}
