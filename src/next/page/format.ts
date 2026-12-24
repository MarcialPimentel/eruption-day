/** The new game's numbers in words. Its own copy, so the front page's never changes with it. */
const short = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 10) / 10));
const YEAR = 9.4607e15, UP: [number, string][] = [[1e3, 'km'], [1e9, 'million km'], [1e12, 'billion km'], [YEAR / 10, 'light years'], [YEAR * 1e6, 'million light years'], [YEAR * 1e9, 'billion light years']];
/** Meters, up to the edge of the universe (about 46 billion light years). */
export const height = (m: number): string => {
  let at: [number, string] | null = null;
  for (const step of UP) if (m >= (step[1] === 'km' ? 1e3 : step[0])) at = step;
  return at ? `${short(m / (at[1] === 'light years' ? YEAR : at[0]))} ${at[1]}` : `${Math.round(m)} m`;
};
const BIG = ['M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
export const count = (n: number): string => {
  if (n < 1e5) return Math.round(n).toLocaleString('en-US');
  if (n < 1e6) return `${Math.round(n / 1e3)}K`;
  const i = Math.min(BIG.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9) - 2);
  return `${(n / 10 ** (6 + i * 3)).toFixed(1)}${BIG[i]}`;
};
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
