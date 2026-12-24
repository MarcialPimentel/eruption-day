/** The + and − buttons. The wheel and a pinch are in input.ts, the camera's side in world/camera.ts. */
import { app } from './app';

export function setupZoom(world: { zoom(by: number, x?: number, y?: number): void; zoomed(): number }): void {
  const box = document.getElementById('zoom')!, most = () => app.N.zoom.most;
  const draw = () => { const [plus, minus] = box.querySelectorAll('button'); plus.disabled = world.zoomed() >= most() - 0.01; minus.disabled = world.zoomed() <= 1.01; };
  box.addEventListener('click', (e) => { const way = (e.target as HTMLElement).closest('button')?.dataset.zoom; if (way) world.zoom(way === 'in' ? app.N.zoom.step ** 2 : app.N.zoom.step ** -2); });
  setInterval(draw, 200); draw();
}
