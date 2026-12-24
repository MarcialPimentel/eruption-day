const short = (n: number) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : String(Math.round(n * 10) / 10));
export const height = (m: number): string => (m < 1000 ? `${Math.round(m)} m` : m < 1e9 ? `${short(m / 1000)} km` : m < 1e12 ? `${short(m / 1e9)} million km` : `${short(m / 1e12)} billion km`);
export const count = (n: number): string => (n < 1e5 ? Math.round(n).toLocaleString('en-US') : n < 1e6 ? `${Math.round(n / 1e3)}K` : `${(n / 1e6).toFixed(1)}M`);
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
