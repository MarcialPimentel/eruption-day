/** Draws the new game. The whole picture goes through the print (press.ts); the people and things under it are still the older ones, and change one step at a time. Each part has its own file; this one puts them together. */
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
import { makeModels, type Models } from './models';
import { C, clamp, noise } from './shapes';
import { makeSky } from './sky';
import { PressPass } from './press';
import { drawVillage } from './village';
import { comfort } from './comfort';
import limits from '../../../art/limits.json';
import { makePace } from './pace';

export type { Stage } from './frame';
/** What stands on the island instead of the plots and the village, for the ash loop (src/next/ash). It fills the models once a frame. */
export interface Cast { draw(models: Models, frame: Frame): void; /** How much wider than tall the picture must be for the wide island. */ wideFrom?: number; /** Its own mountain, when it grows one by itself (src/next/grow): asked once a frame. */ mountain?(dt: number): Mountain; /** True if it draws the mountain itself, so the cut one is left out. */ bare?: boolean }
export function makeWorld(canvas: HTMLCanvasElement, cast?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => Cast) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.5, 2000);
  renderer.info.autoReset = false; const cost = { draws: 0, triangles: 0 };
  // A phone gets the written phone settings (src/art/limits.json): no shadows, fewer trees and less ash, and no glow until a real one has been tried.
  const phone = canvas.clientWidth < 760;
  renderer.shadowMap.enabled = !phone; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Only what is brighter than white glows, so only the fire does.
  let clean = false, glowing = !phone, glow = 0.6;
  /**
   * The picture is drawn into its own buffers, then printed, then given its glow. Those buffers are big, and the picture changes size at every eruption on a computer (the panel at the bottom goes away and comes back).
   * Making them all again each time was a late frame, twice an eruption, and a lot of graphics memory handed back and asked for again for hours. So the last few sizes are kept, and going back to one costs nothing.
   * Only the buffer the island is drawn into needs smooth edges and depth. The one the print writes into is a plain picture, which is about half the memory of the two together.
   */
  type Chain = { composer: EffectComposer; drawnInto: THREE.WebGLRenderTarget; press: PressPass; bloom: UnrealBloomPass; passes: { dispose(): void }[]; used: number };
  const chains = new Map<string, Chain>(), KEPT = 2; let turns = 0, made = 0;
  function chainFor(w: number, h: number, by: number): Chain {
    const key = `${w}x${h}@${by}`; let c = chains.get(key);
    if (!c) {
      const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType })), drawnInto = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
      composer.renderTarget2.dispose(); composer.renderTarget2 = composer.readBuffer = drawnInto;
      const first = new RenderPass(scene, camera), press = new PressPass(), bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), glow, 0.6, 1.0), last = new OutputPass(); for (const p of [first, press, bloom, last]) composer.addPass(p);
      composer.setPixelRatio(by); composer.setSize(w, h); chains.set(key, (c = { composer, drawnInto, press, bloom, passes: [first, press, bloom, last], used: ++turns })); made++;
      // The one used longest ago is given back: never the one just made.
      if (chains.size > KEPT) { const [old, gone] = [...chains].sort((a, b) => a[1].used - b[1].used)[0]; chains.delete(old); gone.composer.dispose(); gone.drawnInto.dispose(); for (const p of gone.passes) p.dispose(); }
    }
    c.used = ++turns; c.bloom.enabled = glowing; c.bloom.strength = glow; return c;
  }
  const size = new THREE.Vector2(), eye = new THREE.Vector3();
  scene.background = C(look.sky[0]);
  scene.add(camera);
  const light = makeLight(scene, phone ? 0 : 2048), fire = makeFire(scene, phone ? 1200 : 3000);
  const island = makeIsland(scene, phone ? 140 : 220), models = makeModels(scene), tiles = cast ? null : makePlots(scene), acting = cast?.(scene, camera), eruption = makeEruption(models), crowd = makeCrowd(scene, models, canvas), sky = makeSky(scene, camera), view = makeCamera(canvas, renderer, camera);
  let M: Mountain = mountain(0), sizes = 0, before = 0;
  // When frames keep arriving late the picture is drawn less sharp, then with smaller shadows, and comes back by itself (pace.ts).
  const pace = makePace(limits[phone ? 'phone' : 'laptop'].fps, (step) => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * step.sharp); light.shadows(step.shadow); });

  // Night comes slowly and by itself: about three minutes of day, then dusk, a minute of night, and dawn. The first minutes of a visit are always day.
  let forced: number | null = null;
  const DAY = 300, ss = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  let titled = false;
  const nightAt = (t: number) => { if (forced !== null) return forced; if (titled) return 0.62; const p = (t % DAY) / DAY; return ss(0.58, 0.7, p) * (1 - ss(0.9, 0.99, p)); };

  // On the title screen the mountain grumbles: every few seconds it coughs up sparks, and now and then one of the village's own things. For looks only.
  const THINGS = Object.keys(models.BODY) as (keyof typeof models.BODY)[];
  function toss({ t, M, top }: Frame) {
    const every = 5.5, n = Math.floor(t / every), p = (t % every) / 2.2, y0 = top(M.height);
    if (p >= 1) return;
    const up = 4 * p * (1 - p), side = n % 2 ? 1 : -1;
    for (let i = 0; i < 7; i++) { const a = noise(n * 9 + i) * 6.28, r = p * (0.6 + noise(n + i * 3) * 1.6); models.ember.put(M.x + Math.cos(a) * r, y0 + up * (1.5 + noise(i + n) * 2.5), M.z + Math.sin(a) * r, 0.16 * (1 - p)); }
    if (n % 2 === 0) models.BODY[THINGS[n / 2 % THINGS.length]].put(M.x + side * p * 2.6, y0 - 0.4 + up * 4.2, M.z + p * 1.5, 0.9, t * 5);
  }

  function draw(t: number, stage: Stage | null) {
    renderer.info.reset(); pace.frame(performance.now());
    const { g, show } = app, plots = plotsNow(), dt = clamp(t - before, 0, 0.1); before = t;
    // The mountain grows once the Big One has played out.
    const grownTo = g.bigOnes - (show?.big && !show.pretend ? 1 : 0); sizes = Math.abs(grownTo - sizes) < 0.01 || view.isFirst() ? grownTo : sizes + (grownTo - sizes) * Math.min(1, dt * 2.5); M = acting?.mountain?.(dt) ?? mountain(sizes); island.bare(!!acting?.bare);
    if (useWide(canvas.clientWidth > canvas.clientHeight * (acting?.wideFrom ?? 1.2))) { island.forget(); view.snap(); }
    if (island.build(plots, M, sizes)) { view.refit(); sky.hang(M); }
    view.ease(plots, M, dt);
    const top = (m: number) => climbY(m, M.height), frame: Frame = { t, stage, show, plots, edge: land(plots), M, top, tipY: stage ? top(stage.tip) : 0, rise: stage?.rise ?? 0, night: nightAt(t) };
    sky.label(frame);
    models.start(); if (acting) acting.draw(models, frame); else { tiles!.color(frame); drawVillage(models, frame); } eruption(frame); if (titled && !stage) toss(frame); tiles?.move(frame); models.end(); crowd.draw(frame);
    const G = island.ground(), heat = fire.update(t, stage, frame.tipY, G), seen = view.follow(frame), high = sky.draw(frame, seen, view.tall());
    light.update(t, heat, frame.night, seen.follow * high, G, eye.set(M.x, 0, 2)); island.heat(t, heat, light.seaLight());
    renderer.getSize(size); const { composer, press, drawnInto } = chainFor(size.x, size.y, renderer.getPixelRatio());
    // The numbers file says how strong the print is; a player can ask for a clean one in Settings.
    press.uniforms.uTime.value = t; press.uniforms.uRough.value = clean ? 0 : app.N.print.strength; press.uniforms.uDark.value = Math.max(frame.night, heat.storm); press.uniforms.uBoil.value = show && comfort.shake ? 1 : 0;
    composer.render(); if (composer.readBuffer !== drawnInto) composer.swapBuffers(); /* the island is always drawn into the same one */ cost.draws = renderer.info.render.calls; cost.triangles = renderer.info.render.triangles;
  }
  return { draw, ground: view.ground, screen: view.screen, unit: view.unit, zoom: view.zoom, zoomed: view.zoomed, pan: view.pan, whole: view.whole, /** Keeps the island clear of panels that lie over the picture. */ cover: view.cover, /** Turns the fire's glow on or off. */ glow(on = !glowing) { glowing = on; return on; }, /** A clean print: flat colors and black lines, with nothing off its mark. */ clean(on: boolean) { clean = on; }, /** Less shaking and flashing: no camera shake or tremble, softer rings, and the glow's strength halved. */ calm(on: boolean) { comfort.shake = on ? 0 : 1; comfort.flash = on ? 0.35 : 1; glow = on ? 0.3 : 0.6; }, /** The title screen: dusk, and a mountain that grumbles. */ title(on: boolean) { titled = on; }, /** Holds the time of day for a picture or a test: 0 day, 1 night, null lets it run. */ night(v: number | null) { forced = v; }, /** How many of each thing are flying right now. */ flying: () => crowd.counts(), /** What the last frame cost and how far the crowd has lowered itself, for the budget check. */ cost: () => ({ ...cost, level: crowd.level() }), /** How far the drawing has eased itself off, and holding it at one step for the test scene. */ quality: () => pace.state(), hold: (at: number | null) => pace.hold(at), /** What the graphics card is holding, for the soak test: these should stay flat however long the page is open. */ held: () => ({ geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0, /** How many times the picture's buffers have been made: twice is all a session should need, unless the window changes size. */ buffers: made }) };
}
