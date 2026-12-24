/** The sea: one flat sheet. Stepped light like chisel marks, foam rings that walk in to the shore, the eruption's glow as a warm road, and the shock ring going out. */
import * as THREE from 'three';
import { sky as SKY, world as W } from '../look';
import { BULGE, C, corner, type Ground, type Heat } from './cut';
import { SAND, SEA, SHORE } from './land';

export function makeSea(scene: THREE.Scene) {
  const U = { uTime: { value: 0 }, uMul: { value: 1 }, uGlow: { value: 0 }, uShock: { value: -50 }, uShockAmp: { value: 0 }, uV: { value: new THREE.Vector2() }, uMid: { value: new THREE.Vector2() }, uHalf: { value: new THREE.Vector2(1, 1) }, uRound: { value: 2 }, uStorm: { value: 0 }, stormCol: { value: C(SKY.storm.horizon) }, uFront: { value: 0 }, uExtra: { value: 0 },
    shallow: { value: C(W.seaShallow) }, mid: { value: C(W.sea) }, deep: { value: C(W.seaDeep) }, foam: { value: C(W.foam) }, glowCol: { value: C(SKY.glow) } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
    fragmentShader: `uniform vec3 shallow, mid, deep, foam, glowCol; uniform float uTime, uMul, uGlow, uShock, uShockAmp; uniform vec2 uV, uMid, uHalf; uniform float uRound, uFront, uExtra, uStorm; uniform vec3 stormCol; varying vec3 vP; ${BULGE}
      void main(){
        // How far out from the shore, following the island's rounded edge.
        vec2 o = vP.xz - uMid, b = abs(o) - (uHalf - uRound); float r = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0) - uRound - bulge(atan(o.y, o.x)) - ${SAND.toFixed(2)} - uExtra * smoothstep(uFront - 8.0, uFront - 1.0, vP.z);
        vec3 c = mix(mix(shallow, mid, smoothstep(0.0, 9.0, r)), deep, smoothstep(8.0, 90.0, r));
        float f = sin(vP.x * 0.55 + uTime * 0.6) * sin(vP.z * 0.7 - uTime * 0.45) + 0.5 * sin((vP.x + vP.z) * 1.3 + uTime);
        float facet = floor(f * 2.0 + 0.5);
        c *= (1.0 + 0.07 * facet * smoothstep(220.0, 20.0, r)) * uMul;
        float ph = r - 0.3 - 0.3 * sin(vP.x * 0.9 + vP.z * 0.7 + uTime * 0.5);
        float ring = smoothstep(0.16, 0.06, abs(fract(ph * 0.42 + uTime * 0.14) - 0.5)) * smoothstep(5.0, 0.3, ph) * step(0.0, ph);
        c = mix(c, foam * (0.35 + 0.65 * uMul), ring * 0.8);
        // Under the eruption's sky the sea takes the sky's green-black, most of all far out.
        c = mix(c, stormCol * 0.55, uStorm * (0.45 + 0.5 * smoothstep(10.0, 120.0, r)));
        // The fire on the water: a soft pool round the island and a road of light toward and away from the eye.
        float gd = length(vP.xz - uV); c += glowCol * uGlow * (exp(-abs(vP.x - uV.x) * 0.1) * exp(-gd * 0.012) * 0.5 + exp(-gd * 0.045) * 0.45) * (0.7 + 0.3 * facet);
        c += foam * smoothstep(1.6, 0.0, abs(length(vP.xz - uV) - uShock)) * uShockAmp * 0.8;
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
