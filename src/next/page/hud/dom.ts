/** Small helpers for every part of the screen. */
export const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
export const text = (e: Element, t: string) => { if (e.textContent !== t) e.textContent = t; };
export const touch = matchMedia('(pointer: coarse)').matches, Tap = touch ? 'Tap' : 'Click', Swipe = touch ? 'Swipe over' : 'Hold and sweep over';
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
