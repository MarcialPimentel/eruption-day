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
  };
}
