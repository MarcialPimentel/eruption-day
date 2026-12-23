import { BUILDINGS, THINGS, UPGRADES, play, random, type Plan, type Purchase, type Rules } from './model';

export const STYLES = ['feedAll', 'balanced', 'hoard', 'buildThenHoard', 'burst'] as const;
export type Style = (typeof STYLES)[number];
export const STYLE_NAMES: Record<Style | 'search', string> = {
  feedAll: 'Feed everything', balanced: 'Balanced', hoard: 'Hoard until the last year',
  buildThenHoard: 'Build up, then hoard', burst: 'Burst hoarding', search: 'Search player',
};

const row = (v: number) => THINGS.map(() => v);

/** The settings a style may tune. Every style sends everything in the last year. */
export function styleOptions(style: Style, years: number): number[] {
  if (style === 'balanced') return [0.25, 0.4, 0.5, 0.6, 0.75];
  if (style === 'buildThenHoard') return Array.from({ length: years - 2 }, (_, i) => i + 1);
  if (style === 'burst') return Array.from({ length: Math.min(9, years - 2) - 1 }, (_, i) => i + 2);
  return [0];
}

export function styleShares(style: Style, years: number, option: number): number[][] {
  return Array.from({ length: years }, (_, y) => {
    if (y === years - 1 || style === 'feedAll') return row(1);
    if (style === 'balanced') return row(option);
    if (style === 'hoard') return row(0);
    if (style === 'buildThenHoard') return row(y < option ? 1 : 0);
    return row((years - 1 - y) % option === 0 ? 1 : 0); // burst: everything goes in every `option` years
  });
}

export interface Found { score: number; plan: Plan; option?: number }

export function shopFor(r: Rules): Purchase[] {
  const builds = BUILDINGS.filter((b, i) => b === 'hut' || r.allowed[i]);
  return [...builds, ...builds, ...UPGRADES, ...builds.map((b) => `clear:${b}` as Purchase)];
}

/**
 * Simulated annealing over the shopping list and, for the free player, how much of each thing to feed each year.
 * Every style gets the same search for its shopping list, so styles differ only in how they feed.
 */
export function search(r: Rules, style: Style | null, evals: number, seed: number, warm: Found[] = []): Found {
  const rng = random(seed);
  const int = (n: number) => Math.floor(rng() * n);
  const shop = shopFor(r);
  const cfg = r.n.search;
  const len = r.years <= 5 ? cfg.queueShort : cfg.queueFull;
  const options = style ? styleOptions(style, r.years) : [0];
  const shares = style ? options.map((o) => styleShares(style, r.years, o)) : [];
  const evaluate = (p: Plan) => play(r, p).score;
  let best: Found | null = null;

  for (let restart = 0; restart < cfg.restarts; restart++) {
    let opt = int(options.length);
    const from = warm.length ? warm[restart % warm.length].plan : null;
    let list: Purchase[] = from ? from.list.slice() : Array.from({ length: len }, () => shop[int(shop.length)]);
    if (!from) for (let i = 0; i < 3; i++) list[i] = 'farm';
    let share = style ? shares[opt] : from ? from.share.map((x) => x.slice()) : Array.from({ length: r.years }, () => row(0).map(() => int(5) / 4));
    let score = evaluate({ list, share });
    if (!best || score > best.score) best = { score, plan: { list, share }, option: options[opt] };
    const steps = Math.floor(evals / cfg.restarts);
    for (let i = 0; i < steps; i++) {
      const heat = 0.15 * (1 - i / steps) ** 2 + 1e-4;
      let l2 = list, s2 = share, o2 = opt;
      const roll = rng();
      if (style ? options.length > 1 && roll < 0.05 : roll < 0.4) {
        if (style) { o2 = int(options.length); s2 = shares[o2]; }
        else {
          s2 = share.slice();
          const y = int(r.years);
          const v = int(5) / 4;
          if (rng() < 0.4) s2[y] = row(v);
          else { s2[y] = share[y].slice(); s2[y][int(THINGS.length)] = v; }
        }
      } else {
        l2 = list.slice();
        const at = int(len), kind = int(5);
        if (kind === 0) l2[at] = shop[int(shop.length)];
        else if (kind === 1) { l2.splice(at, 0, shop[int(shop.length)]); l2.length = len; }
        else if (kind === 2) { l2.splice(at, 1); l2.push(shop[int(shop.length)]); }
        else if (kind === 3) { const b = int(len); [l2[at], l2[b]] = [l2[b], l2[at]]; }
        else { const b = shop[int(shop.length)]; for (let k = at; k < Math.min(len, at + 1 + int(5)); k++) l2[k] = b; }
      }
      const sc = evaluate({ list: l2, share: s2 });
      if (sc >= score || rng() < Math.exp((sc / Math.max(score, 1) - 1) / heat)) {
        list = l2; share = s2; opt = o2; score = sc;
        if (sc > best.score) best = { score: sc, plan: { list, share }, option: options[opt] };
      }
    }
  }
  return best!;
}

export type Comparison = Record<Style | 'search', Found>;

export function compare(r: Rules, evals: number, seed: number): Comparison {
  const out = {} as Comparison;
  STYLES.forEach((s, i) => { out[s] = search(r, s, evals, seed * 100 + i); });
  // The free player starts from the best styles, so it can only match or beat them; and once from scratch.
  const warm = STYLES.map((s) => out[s]).sort((a, b) => b.score - a.score).slice(0, r.n.search.restarts);
  const a = search(r, null, evals * 2, seed * 100 + 50, warm);
  const b = search(r, null, evals * 2, seed * 100 + 51);
  out.search = a.score >= b.score ? a : b;
  return out;
}
