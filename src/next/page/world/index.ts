/** Draws the new game in plain shapes. Stand-ins only: art direction is step 2. Each part has its own file; this one puts them together. */
import * as THREE from 'three';
import { app, plotsNow } from '../app';
import { climbY, land, mountain, useWide, type Mountain } from '../layout';
import { look } from '../look';
import { makeCamera } from './camera';
import { makeEruption } from './eruption';
import type { Frame, Stage } from './frame';
import { makeIsland, makePlots } from './island';
import { makeModels } from './models';
import { C, clamp } from './shapes';
import { makeSky } from './sky';
import { drawVillage } from './village';

export type { Stage } from './frame';
export function makeWorld(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 500);
  scene.background = C(look.sky[0]);
  scene.add(camera, new THREE.HemisphereLight(look.light, look.bounce, 2.3));
  const sun = new THREE.DirectionalLight(look.sun, 1.7); sun.position.set(12, 25, 16); scene.add(sun);
  const island = makeIsland(scene), models = makeModels(scene), tiles = makePlots(scene), eruption = makeEruption(scene, models), sky = makeSky(scene, camera), view = makeCamera(canvas, renderer, camera);
  let M: Mountain = mountain(0), sizes = 0, before = 0;

  function draw(t: number, stage: Stage | null) {
    const { g, show } = app, plots = plotsNow(), dt = clamp(t - before, 0, 0.1); before = t;
    // The mountain grows once the Big One has played out.
    const grownTo = g.bigOnes - (show?.big && !show.pretend ? 1 : 0); sizes = Math.abs(grownTo - sizes) < 0.01 || view.isFirst() ? grownTo : sizes + (grownTo - sizes) * Math.min(1, dt * 2.5); M = mountain(sizes);
    if (useWide(canvas.clientWidth > canvas.clientHeight * 1.2)) { island.forget(); view.snap(); }
    if (island.build(plots, M, sizes)) { view.refit(); sky.hang(M); }
    view.ease(plots, M, dt);
    const top = (m: number) => climbY(m, M.height), frame: Frame = { t, stage, show, plots, edge: land(plots), M, top, tipY: stage ? top(stage.tip) : 0, rise: stage?.rise ?? 0 };
    sky.label(frame);
    models.start(); tiles.color(frame); drawVillage(models, frame); eruption(frame); tiles.move(frame); island.shake(frame); models.end();
    sky.draw(frame, view.follow(frame), view.tall());
    renderer.render(scene, camera);
  }
  return { draw, ground: view.ground, screen: view.screen, unit: view.unit };
}
