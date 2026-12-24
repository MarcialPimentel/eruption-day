/**
 * The island's own cuts: four marks invented for this game from things in it, not taken from any real people's designs.
 * rise = the eruption going up, ring = the crater seen from above, weave = a field of plots, ash = ash falling.
 * The same drawings are used on huts, posts and sails in the world and on the edges of the menus.
 */
export type Cut = 'rise' | 'ring' | 'weave' | 'ash';

export function tile(cut: Cut, fg: string, bg: string, s = 64): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, s, s); g.strokeStyle = g.fillStyle = fg; g.lineWidth = s * 0.1; g.lineCap = 'square'; g.lineJoin = 'miter';
  if (cut === 'rise') for (const y of [0.42, 0.92, 1.42]) { g.beginPath(); g.moveTo(-0.1 * s, y * s); g.lineTo(0.5 * s, (y - 0.42) * s); g.lineTo(1.1 * s, y * s); g.stroke(); }
  if (cut === 'ring') { for (const r of [0.34, 0.16]) { g.beginPath(); g.arc(s / 2, s / 2, r * s, 0, 7); g.stroke(); } for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.fillRect(x * s - s * 0.08, y * s - s * 0.08, s * 0.16, s * 0.16); }
  if (cut === 'weave') for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * s / 2, y = j * s / 2, w = s * 0.34, t = s * 0.1; if ((i + j) % 2) g.fillRect(x + (s / 2 - t) / 2, y + (s / 2 - w) / 2, t, w); else g.fillRect(x + (s / 2 - w) / 2, y + (s / 2 - t) / 2, w, t); }
  if (cut === 'ash') for (const [x, y, r] of [[0.2, 0.2, 0.07], [0.7, 0.15, 0.05], [0.45, 0.55, 0.08], [0.85, 0.7, 0.06], [0.15, 0.8, 0.05]]) { g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill(); }
  return c;
}

/** Bands of cuts stacked up a post or along a sail. */
export function bands(rows: [Cut, string, string][], s = 64): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = s * 4; c.height = s * rows.length;
  const g = c.getContext('2d')!;
  rows.forEach(([cut, fg, bg], j) => { const t = tile(cut, fg, bg, s); for (let i = 0; i < 4; i++) g.drawImage(t, i * s, j * s); g.fillStyle = fg; g.fillRect(0, j * s, s * 4, s * 0.06); });
  return c;
}
export const cssUrl = (c: HTMLCanvasElement) => `url(${c.toDataURL()})`;
