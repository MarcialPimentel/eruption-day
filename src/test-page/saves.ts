/**
 * Keeps testing away from real saves. Once this has run, everything the page stores, reads, lists or clears is kept under names of its own,
 * so a game started after it can't see or change a player's save, settings or numbers, whatever that game calls them.
 */
export const TEST_NAMES = 'test scene: ';

export function useTestSaves(Kind: { prototype: Storage } = Storage): void {
  const p = Kind.prototype, { getItem, setItem, removeItem, key } = p, length = Object.getOwnPropertyDescriptor(p, 'length')!.get!;
  const names = (s: Storage) => Array.from({ length: length.call(s) as number }, (_, i) => key.call(s, i)!).filter((k) => k.startsWith(TEST_NAMES));
  p.getItem = function (k) { return getItem.call(this, TEST_NAMES + k); };
  p.setItem = function (k, v) { setItem.call(this, TEST_NAMES + k, v); };
  p.removeItem = function (k) { removeItem.call(this, TEST_NAMES + k); };
  p.key = function (i) { return names(this)[i]?.slice(TEST_NAMES.length) ?? null; };
  p.clear = function () { for (const k of names(this)) removeItem.call(this, k); };
  Object.defineProperty(p, 'length', { configurable: true, get(this: Storage) { return names(this).length; } });
}
