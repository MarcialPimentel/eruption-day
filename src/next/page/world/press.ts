/**
 * The print: the last pass over the picture, which makes it look pulled from a carved block (docs/pipeline/03b-woodcut.md).
 * Light becomes a few flat steps, the darkest parts and the outlines become solid black, and the colors sit a little off the black.
 * What burns brighter than white is the volcano's fire, and gets the hot inks.
 * At strength 0 the print is clean: flat steps and black lines, with nothing off its mark.
 */
import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import { world as W } from '../look';
import { glsl } from './cut';

export class PressPass extends Pass {
  readonly uniforms = {
    tColor: { value: null as THREE.Texture | null }, tDepth: { value: null as THREE.Texture | null }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 },
    /** 0 is clean, 1 is a full hand print. */ uRough: { value: 0.5 },
    /** How dark the scene is, 0 to 1, so night and storm don't turn solid black. */ uDark: { value: 0 },
    /** 1 while an eruption runs: the knife redraws the edges a few times a second. */ uBoil: { value: 0 },
  };
  private quad = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: this.uniforms, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D tColor, tDepth; uniform vec2 uRes; uniform float uTime, uRough, uDark, uBoil;
      float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      // Noise with straight creases in place of curves, so every edge it bends looks cut.
      float jag(vec2 p){ vec2 i = floor(p), f = fract(p); float a = h2(i), b = h2(i + vec2(1.0, 0.0)), c = h2(i + vec2(0.0, 1.0)), d = h2(i + vec2(1.0));
        return f.x + f.y < 1.0 ? a + (b - a) * f.x + (c - a) * f.y : d + (c - d) * (1.0 - f.x) + (b - d) * (1.0 - f.y); }
      vec3 seen(vec2 p){ return pow(max(texture2D(tColor, p).rgb, 0.0), vec3(1.0 / 2.2)); }
      float light(vec3 c){ return dot(c, vec3(0.3, 0.59, 0.11)); }
      void main(){
        float k = max(uRes.y / 1080.0, 0.62); vec2 px = k / uRes, g = vUv * uRes / k; float beat = floor(uTime * 8.0) * uBoil;
        vec2 a = vUv + (vec2(jag(g / 58.0 + beat * 0.37), jag(g / 49.0 + 5.0 + beat * 0.21)) - 0.5) * px * 4.5 * uRough;
        vec2 b = a + (vec2(2.6, -2.2) + (vec2(jag(g / 160.0), jag(g / 140.0 + 3.0)) - 0.5) * 3.0) * px * uRough;
        vec3 key = seen(a), c = seen(b); float K = light(key), L = light(c);
        // The black: whatever is darkest, and a few long wedge cuts where the light is nearly gone.
        float low = mix(0.17, 0.04, uDark), mid = mix(0.27, 0.075, uDark), stripe = fract((g.x * 0.42 + g.y) / 17.0 + jag(g / 60.0) * 1.2);
        float ink = max(step(K, low + (jag(g / 24.0) - 0.5) * low * 0.35), step(stripe, (mid - K) / (mid - low) * 0.5 * jag(vec2(g.x / 90.0, g.y / 22.0))) * step(K, mid));
        // Outlines where one thing stands in front of another. A flat surface seen at a slant gives none.
        vec2 d = px * (0.7 + 1.3 * jag(g / 30.0 + 7.0)); float z = texture2D(tDepth, a).x, far = max(1.0 - z, 1e-6);
        float zx = texture2D(tDepth, a + vec2(d.x, 0.0)).x + texture2D(tDepth, a - vec2(d.x, 0.0)).x - 2.0 * z, zy = texture2D(tDepth, a + vec2(0.0, d.y)).x + texture2D(tDepth, a - vec2(0.0, d.y)).x - 2.0 * z;
        float line = smoothstep(0.03, 0.05, max(abs(zx), abs(zy)) / far) * step(0.2 * uRough, jag(g / 44.0 + 1.0));
        ink = max(ink, line);
        // Flat steps of light, each with a cut edge.
        float steps = mix(6.0, 9.0, uDark), flat_ = (floor(L * steps + 0.5 + (jag(g / 34.0) - 0.5) * 0.5) ) / steps; c *= clamp(flat_ / max(L, 0.02), 0.55, 1.5);
        // Fire is brighter than white, and redder than sunlit paper or ripe corn ever gets.
        vec3 raw = texture2D(tColor, b).rgb; float burn = max(raw.r, raw.g), hot = step(1.02, burn) * step(raw.b * 1.35, raw.r) * step(raw.g, raw.r * 0.75), heat = burn + (jag(g / 20.0 + vec2(0.0, -uTime * 2.0)) - 0.5) * 0.9 + raw.g;
        vec3 fire = heat > 3.6 ? ${glsl(W.core)} : heat > 2.5 ? ${glsl(W.lavaHot)} : heat > 1.55 ? ${glsl(W.lava)} : ${glsl(W.lavaRed)};
        ink *= 1.0 - hot;
        // Where the color missed the black, the paper shows. Ink misses in long thin scratches, and leaves specks.
        float miss = step(0.13, abs(K - L)) * step(0.4, jag(g / 38.0 + 2.0)) * step(0.3, uRough) * (1.0 - hot);
        vec3 paper = pow(${glsl(W.shell)}, vec3(1.0 / 2.2)) * mix(1.0, 0.4, uDark);
        c = mix(c, paper, miss * 0.6);
        float dry = step(0.93 - 0.03 * uRough, jag(vec2(g.x * 0.013 + g.y * 0.03, g.y * 0.21 - g.x * 0.05))) * step(0.55, h2(floor(vec2(g.x * 0.09 + g.y * 0.2, g.y * 0.5)))); ink *= 1.0 - dry * 0.72 * uRough;
        c = mix(c, paper, step(0.985 - 0.012 * uRough, h2(floor(g / 1.6))) * 0.45 * uRough * (1.0 - hot));
        vec3 lin = mix(pow(c, vec3(2.2)), fire * 1.06, hot);
        gl_FragColor = vec4(mix(lin, ${glsl(W.ink)}, ink), 1.0);
      }`,
  }));
  dispose() { (this.quad.material as THREE.Material).dispose(); this.quad.dispose(); }
  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget) {
    this.uniforms.tColor.value = readBuffer.texture; this.uniforms.tDepth.value = readBuffer.depthTexture; this.uniforms.uRes.value.set(readBuffer.width, readBuffer.height);
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer); this.quad.render(renderer);
  }
}
