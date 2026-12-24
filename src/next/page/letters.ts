/** The game's own cut capitals, drawn as chisel strokes on a 4 by 6 grid. Use `letters` for words on the page and `write` for ones that change. No font file is needed for titles, buttons and numbers. */
const G: Record<string, string> = {
  A: 'M0 6.6V1.6L2 0 4 1.6V6.6M0 4H4', B: 'M0 0V6H3.2L4 5V3.9L3 2.9 3.8 2V.9L3 0H-.6M0 2.9H3', C: 'M4.2 .9L3.3 0H.8L0 1V5L.8 6H3.3L4.2 5.1', D: 'M-.6 0H2.6L4 1.6V4.4L2.6 6H0V0',
  E: 'M4.2 0H0V6H4.2M0 2.9H3.3', F: 'M4.2 0H0V6.6M0 3H3.3', G: 'M4.2 .8L3.3 0H.8L0 1V5L.8 6H4V3.3H2.2', H: 'M0-.6V6.6M4-.6V6.6M0 3H4', I: 'M0-.6V6.6', J: 'M3-.6V5L2.2 6H-.4', K: 'M0-.6V6.6M4-.4L.6 3 4.1 6.4', L: 'M0-.6V6H4',
  M: 'M0 6.6V0L2.5 3 5 0V6.6', N: 'M0 6.6V.4L4 5.6V-.6', O: 'M.9 0H3.1L4 1V5L3.1 6H.9L0 5V1Z', P: 'M0 6.6V0H3.2L4 .9V2.8L3.2 3.7H0', Q: 'M.9 0H3.1L4 1V5L3.1 6H.9L0 5V1ZM2.4 4.2L4.6 6.8', R: 'M0 6.6V0H3.2L4 .9V2.6L3.2 3.5H0M1.8 3.5L4.2 6.5',
  S: 'M4.1 .8L3.3 0H.8L0 .8V2.1L.8 2.9H3.2L4 3.7V5.2L3.2 6H.8L-.1 5.2', T: 'M-.4 0H4.4M2 0V6.6', U: 'M0-.6V5L.9 6H3.1L4 5V-.6', V: 'M0-.5L2 6 4-.5', W: 'M0-.6V6L2.5 3.4 5 6V-.6', X: 'M0-.4L4 6.4M4-.4L0 6.4', Y: 'M0-.6V1.8L2 3.4 4 1.8V-.6M2 3.4V6.6', Z: 'M-.3 0H4L0 6H4.3',
  0: 'M.9 0H3.1L4 1V5L3.1 6H.9L0 5V1Z', 1: 'M0 1.2L1.4 0V6.6', 2: 'M0 .9L.8 0H3.2L4 .9V2.4L0 6H4.3', 3: 'M0 0H3.8L2 2.6 4 3.6V5L3.1 6H0', 4: 'M3 6.6V0L0 4.3H4.4', 5: 'M4 0H0V2.6H3.2L4 3.5V5.1L3.1 6H-.1', 6: 'M3.6 0L0 2.6V5L.9 6H3.1L4 5V3.8L3.2 3H.4', 7: 'M-.2 0H4L1.4 6.6', 8: 'M.8 0H3.2V2.8H.8ZM.2 2.8H3.8V6H.2Z', 9: 'M.4 6.2L4 3.4V1L3.1 0H.9L0 1V2.3L.8 3.1H4',
  '!': 'M0-.6V3.9M0 5.3V6.7', '.': 'M0 5.3V6.7', ',': 'M.2 5.2L-.2 7.2', '-': 'M0 3H2.4', '+': 'M0 3H3M1.5 1.4V4.6', '/': 'M0 6.6L2.6-.6',
};
const wide = (c: string) => (c === ' ' ? 2.4 : 'MW'.includes(c) ? 5 : 'I!.,'.includes(c) ? 0 : c === '1' ? 1.8 : c === '-' ? 2.4 : c === '+' ? 3 : c === '/' ? 2.6 : c === 'J' ? 3 : 4);
let made = 0;
/** One line of cut capitals as an SVG. The colour plate sits a little off the key block, as on a hand print. */
export function cut(text: string, o: { fill?: string; back?: string; weight?: number; gouge?: number; off?: [number, number]; cls?: string } = {}): string {
  const w = o.weight ?? 1.55, gap = w + .8, off = o.off ?? [.28, .3], id = `c${made++}`;
  let x = w / 2 + .4, body = '', seed = text.length * 7 + 3; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const c of text.toUpperCase()) { const d = G[c], n = wide(c); if (d) body += `<path d="${d}" transform="translate(${x.toFixed(2)} ${(r() * .24 - .12).toFixed(2)}) rotate(${(r() * 3 - 1.5).toFixed(1)} 2 3)"/>`; x += c === ' ' ? n : n + gap; }
  const W = x - gap + w / 2 + .9, H = 6 + w + 1.7, y = -w / 2 - .7;
  // Gouges: thin wedges where the chisel slipped through the letter.
  let cuts = ''; for (let i = 0, n = Math.round(W * (o.gouge ?? .55)); i < n; i++) { const a = r() * W, b = r() * 6.4 - .2, l = .8 + r() * 1.7, t = .09 + r() * .15; cuts += `<path d="M${a.toFixed(2)} ${b.toFixed(2)}l${l.toFixed(2)} ${(-l * .42).toFixed(2)}l${(-l * .8).toFixed(2)} ${(l * .42 + t).toFixed(2)}z"/>`; }
  const S = `fill="none" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="6"`;
  return `<svg class="${o.cls ?? 'cut'}" viewBox="0 ${y.toFixed(2)} ${W.toFixed(2)} ${H.toFixed(2)}" style="aspect-ratio:${(W / H).toFixed(3)}" role="img" aria-label="${text}"><mask id="${id}"><rect x="-5" y="-5" width="${W + 10}" height="20" fill="white"/><g fill="black">${cuts}</g></mask>${o.back ? `<g ${S} stroke="${o.back}" transform="translate(${off[0]} ${off[1]})">${body}</g>` : ''}<g mask="url(#${id})"><g ${S} stroke="${o.fill ?? 'currentColor'}">${body}</g></g></svg>`;
}

type Style = Parameters<typeof cut>[1];
const plain = (t: string) => t.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`);
/** Words in cut capitals, for the page. The real words are still there for screen readers. Words with a mark that isn't cut yet stay in the plain font. */
export function letters(words: string, style: Style = {}): string {
  if ([...words.toUpperCase()].some((c) => c !== ' ' && !G[c])) return plain(words);
  // Each word is its own block, so a long line can wrap.
  return `<span class="letters"><span class="said">${plain(words)}</span>${words.split(' ').map((w) => cut(w, { gouge: 0.4, ...style, cls: 'glyphs' }).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')).join('')}</span>`;
}
/** Puts words in place, and only redraws them when they change. */
export function write(at: HTMLElement, words: string, style: Style = {}): void {
  if (at.dataset.words === words) return;
  at.dataset.words = words; at.innerHTML = letters(words, style);
}
