/** What each thing in the sky looks like. One without a drawing here fails a test. */
import * as THREE from 'three';
import { look, world as W } from '../look';
import { patch } from './cut';
import { ball, box, cone, shape, tube, type Part } from './shapes';

// Each keeps half its own color whatever the light, so nothing up there goes flat grey, and none gets as bright as fire, which the print would turn orange.
/** The things in the sky by their id in numbers.json, about 4 units wide, drawn where they hang. */
export function skyThings(): Record<string, THREE.Group> {
  const vc = () => patch(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), 'sky-thing', {}, ['', []], ['', [['emissivemap_fragment', 'totalEmissiveRadiance += diffuseColor.rgb * 0.5;'], ['opaque_fragment', 'gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(1.0));']]]), of = (...p: Part[]) => { const g = new THREE.Group(); g.add(new THREE.Mesh(shape(...p), vc())); return g; };
  const wing = (c: string): Part[] => [[box(2, 0.08, 0.9, -1.9), c], [box(2, 0.08, 0.9, 1.9), c]];
  const film = new THREE.Group(); film.add(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.25, 40), new THREE.MeshBasicMaterial({ color: look.film, transparent: true, opacity: 0.55 })));
  return {
    // The first thing to hit was the treetops, and saves still call it that. It's a seagull now.
    treetops: of([ball(0.62).scale(1.5, 0.85, 0.9), look.cloud], [ball(0.42, 1.0, 0.42), look.cloud], [cone(0.14, 0.6, 1.62, 0.36, 0, 5).translate(-1.62, -0.36, 0).rotateZ(-Math.PI / 2).translate(1.62, 0.36, 0), W.ripe], [ball(0.07, 1.22, 0.56, 0.34), look.ink], [ball(0.07, 1.22, 0.56, -0.34), look.ink], [box(0.8, 0.1, 0.6, -1.15, 0.08), look.cloud],
      ...[1, -1].flatMap((s): Part[] => [[box(0.95, 0.1, 1.3).rotateX(-0.5 * s).translate(0, 0.62, 0.95 * s), look.cloud], [box(0.75, 0.1, 1.1).rotateX(0.15 * s).translate(-0.12, 0.84, 2.05 * s), look.cloud], [box(0.5, 0.11, 0.5).rotateX(0.3 * s).translate(-0.2, 0.72, 2.75 * s), look.ink]])),
    kite: of([new THREE.OctahedronGeometry(1.3).scale(0.8, 1.2, 0.1), look.kite], [box(0.05, 2.6, 0.05, 0, -2.4), look.ink], [box(0.5, 0.2, 0.05, 0, -2), look.corn], [box(0.5, 0.2, 0.05, 0, -2.8), look.corn]),
    clouds: of([ball(1.3), look.cloud], [ball(1, 1.5, -0.2), look.cloud], [ball(1, -1.5, -0.2), look.cloud], [ball(0.8, 0.6, 0.7), look.cloud]),
    mountain: of([cone(2.4, 2.6, 0, 0, 0, 6), W.basaltLight], [cone(1.75, 1.3, 0, 0.1, 0, 6), W.jungle], [cone(0.95, 1.05, 0, 0.85, 0, 6), look.cloud]),
    jet: of([new THREE.CapsuleGeometry(0.45, 3.2, 4, 10).rotateZ(Math.PI / 2), look.cloud], [box(0.9, 0.08, 4.6), W.shell], [box(0.5, 1.1, 0.08, -1.8, 0.7), look.mars], [box(2.6, 0.14, 0.95, 0.2, 0.1), W.seaDeep], [box(0.3, 0.3, 0.3, 1.9, 0.05), W.seaDeep]),
    balloon: of([ball(1.3, 0, 0.9), look.cloud], [tube(1.0, 0.75, 0.5, 0, 0.3), look.mars], [tube(0.03, 0.03, 1.6, 0, -0.9), look.ink], [box(0.6, 0.5, 0.6, 0, -1.8), W.thatch]),
    edge: film,
    station: of([new THREE.CapsuleGeometry(0.5, 2.2, 4, 10).rotateZ(Math.PI / 2), W.shell], [tube(0.4, 0.4, 1.8, 0, 0, 0), W.thatch], ...[-2.6, 2.6].flatMap((x): Part[] => [[box(1.1, 2.1, 0.06, x, 1.2), W.seaDeep], [box(1.1, 2.1, 0.06, x, -1.2), W.seaDeep], [box(1.2, 0.08, 0.1, x, 0), W.ripe]])),
    glove: of([ball(0.75), look.glove], ...[-0.55, -0.18, 0.18, 0.55].map((x): Part => [new THREE.CapsuleGeometry(0.17, 0.8, 3, 8).translate(x, 1, 0), look.glove]), [new THREE.CapsuleGeometry(0.17, 0.6, 3, 8).rotateZ(1).translate(-0.9, 0.2, 0), look.glove], [tube(0.6, 0.65, 0.5, 0, -0.9), look.erupt]),
    spy: of([tube(0.55, 0.55, 2, 0, 0, 0), W.thatch], [tube(0.57, 0.57, 0.3, 0, 0.5, 0), W.shell], [cone(0.8, 0.6, 0, -1.3), look.ink], [ball(0.28, 0, -1.55), W.lantern], ...wing(W.seaDeep)),
    // Further out, for the Big One (src/next/big).
    luna: of([ball(1.7), W.shell], [ball(0.5, 0.7, 0.8, 1.1), look.ashHead], [ball(0.38, -0.8, 0.1, 1.35), look.ashHead], [ball(0.3, 0.1, -0.9, 1.3), look.ashHead]),
    comet: of([ball(0.9, 1.1, 0), W.shell], [cone(0.85, 3.4).rotateZ(Math.PI / 2).translate(-0.9, 0, 0), look.film], [cone(0.45, 4.4).rotateZ(Math.PI / 2).translate(-1.2, 0.1, 0.3), look.cloud]),
    mars: of([ball(1.7), look.mars], [ball(0.6, 0.6, 0.4, 1.15), look.marsDark], [ball(0.45, -0.7, -0.6, 1.15), look.marsDark], [ball(0.55, 0, 1.4), look.cloud]),
    saturn: of([ball(1.4), look.corn], [tube(1.42, 1.42, 0.25, 0, 0.15, 0, 14), W.thatch], [new THREE.TorusGeometry(2.35, 0.3, 4, 24).scale(1, 1, 0.25).rotateX(1.25).rotateZ(0.25), look.hay]),
    // Further still, for the one chain (src/next/chain).
    sun: of([ball(1.6), look.corn], ...Array.from({ length: 10 }, (_, i): Part => [cone(0.3, 0.9, 0, 2, 0, 5).rotateZ(i * 0.628), look.hay])),
    neptune: of([ball(1.7), look.neptune], [tube(1.72, 1.72, 0.22, 0, 0.35, 0, 14), look.neptuneDark], [ball(0.4, 0.8, -0.5, 1.2), look.neptuneDark]),
    nextstar: of([new THREE.OctahedronGeometry(1).scale(0.55, 2.4, 0.55), look.corn], [new THREE.OctahedronGeometry(1).scale(2.4, 0.55, 0.55), look.corn], [ball(0.8), look.cloud]),
    milkyway: of([ball(0.75).scale(1, 0.7, 1), look.corn], ...Array.from({ length: 22 }, (_, i): Part => { const a = i * 0.42 + (i % 2) * Math.PI, r = 0.8 + i * 0.085; return [ball(0.42 - i * 0.012, Math.cos(a) * r, Math.sin(a) * r * 0.45, Math.sin(a) * r * 0.5), i % 3 ? look.film : look.cloud]; })),
    universe: of([new THREE.TorusGeometry(2.1, 0.22, 5, 28), look.film], [ball(1.9).scale(1, 1, 0.1), look.ink], ...Array.from({ length: 9 }, (_, i): Part => { const a = i * 2.4, r = 0.35 + i * 0.16; return [ball(0.1 + (i % 3) * 0.06, Math.cos(a) * r, Math.sin(a) * r, 0.25), i % 2 ? look.cloud : look.corn]; })),
    // For growing the volcano (src/next/grow): the first thing a sandcastle can reach, and the last thing there is to break.
    dragonfly: of([new THREE.CapsuleGeometry(0.16, 2.2, 3, 8).rotateZ(Math.PI / 2), look.neptune], [ball(0.34, 1.35, 0.05), look.ink], ...[1, -1].flatMap((s): Part[] => [[box(0.7, 0.05, 1.9).rotateX(-0.25 * s).translate(0.55, 0.3, 1.05 * s), look.cloud], [box(0.55, 0.05, 1.6).rotateX(-0.12 * s).translate(-0.25, 0.2, 0.9 * s), look.film]])),
    jupiter: of([ball(1.8), look.hay], [tube(1.82, 1.82, 0.3, 0, 0.55, 0, 16), look.trunk], [tube(1.82, 1.82, 0.26, 0, -0.35, 0, 16), look.mars], [tube(1.5, 1.5, 0.2, 0, 1.05, 0, 16), look.cloud], [ball(0.42, 0.9, -0.35, 1.5), look.cloud]),
    // Your own things, left hanging up there by a Big One.
    'old-feeder': of([box(2, 1, 1.3), look.hay], [box(2.1, 0.2, 1.4, 0, 0.1), look.trunk], [tube(0.22, 0.26, 1, 0.3, 0.9), look.corn], [tube(0.22, 0.26, 1, -0.4, 0.9), look.corn]),
    'old-coop': of([tube(1.1, 1.2, 1.1, 0, -0.4, 0, 8), W.woodLight], [tube(1.2, 1.2, 0.15, 0, 0.05, 0, 8), W.teal], [cone(1.7, 1.5, 0, 0.9, 0, 8), W.thatch], [ball(0.4, 0, 1.8), look.chicken], [box(0.12, 0.22, 0.2, 0, 2.2, 0.1), look.comb]),
    'old-pen': of([box(3, 0.15, 2, 0, -0.8), W.woodDark], ...[-1.4, 0, 1.4].flatMap((x): Part[] => [[box(0.15, 1, 0.15, x, -0.3, 0.9), look.fence], [box(0.15, 1, 0.15, x, -0.3, -0.9), look.fence]]), [box(3, 0.12, 0.1, 0, 0, 0.9), look.fence], [box(3, 0.12, 0.1, 0, 0, -0.9), look.fence], [box(0.7, 0.7, 1.2, 0, 0), look.goat], [box(0.5, 0.55, 0.5, 0, 0.55, 0.7), look.goat]),
    'old-hut': of([tube(1.2, 1.3, 1.2, 0, -0.4, 0, 8), W.woodLight], [cone(1.8, 1.6, 0, 0.9, 0, 8), W.fibre], [box(0.6, 0.9, 0.12, 0, -0.5, 1.2), W.woodDark], [ball(0.3, 1.5, 1.3), look.ashHead]),
    'old-barn': of([box(2, 1.5, 2.2), look.barn], [new THREE.CylinderGeometry(1.4, 1.4, 2.4, 3).rotateX(Math.PI / 2).scale(1, 0.6, 1).translate(0, 1.1, 0), look.marsDark], [box(0.75, 0.9, 0.1, 0, -0.3, 1.12), look.patch]),
    'old-flag': of([tube(0.09, 0.09, 4, -1), W.woodDark], [box(2, 1.2, 0.1, 0.1, 1.2), look.lavaHot], [box(0.7, 0.4, 0.12, 0.1, 1.2), look.ink]),
  };
}
