/** Draws the new game. The island, sea, sky and fire wear the carved look; the things on it are still plain stand-ins. Each part has its own file; this one puts them together. */
import * as THREE from 'three';
import { app, plotsNow } from '../app';
import { climbY, land, mountain, useWide, type Mountain } from '../layout';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { look } from '../look';
import { makeFire } from './fire';
import { makeLight } from './light';
import { makeCamera } from './camera';
import { makeCrowd } from './crowd';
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
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 2000);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Only what is brighter than white glows, so only the fire does.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.6, 1.0); composer.addPass(bloom); composer.addPass(new OutputPass());
  // Off on phones until a real one has been tried: the glow cost over a quarter of a phone-size frame.
  let glowing = canvas.clientWidth >= 760; bloom.enabled = glowing;
  const size = new THREE.Vector2(), sized = new THREE.Vector2(), eye = new THREE.Vector3();
  scene.background = C(look.sky[0]);
  scene.add(camera);
  const light = makeLight(scene), fire = makeFire(scene);
  const island = makeIsland(scene), models = makeModels(scene), tiles = makePlots(scene), eruption = makeEruption(models), crowd = makeCrowd(scene, models, canvas), sky = makeSky(scene, camera), view = makeCamera(canvas, renderer, camera);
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
    models.start(); tiles.color(frame); drawVillage(models, frame); eruption(frame); tiles.move(frame); models.end(); crowd.draw(frame);
    const G = island.ground(), heat = fire.update(t, stage, frame.tipY, G), seen = view.follow(frame), high = sky.draw(frame, seen, view.tall());
    light.update(t, heat, 0, seen.follow * high, G, eye.set(M.x, 0, 2)); island.heat(t, heat, light.seaLight());
    renderer.getSize(size); if (!size.equals(sized)) { sized.copy(size); composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(size.x, size.y); }
    composer.render();
  }
  return { draw, ground: view.ground, screen: view.screen, unit: view.unit, /** Turns the fire's glow on or off. */ glow(on = !glowing) { bloom.enabled = glowing = on; return on; }, /** How many of each thing are flying right now. */ flying: () => crowd.counts() };
}
