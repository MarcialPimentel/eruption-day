/**
 * The new game's audio: one limiter, an effects bus and an island bed, recordings, and small parts to build sounds from.
 * Nothing is made until the player presses something, and a hidden tab goes silent. Sound only listens to the game, so chance is fine here.
 */
type Where = { at?: number; pan?: number; bus?: AudioNode };
export interface Loop { set(level: number, hz: number, ease?: number): void }

/** Seconds before a loop comes round again. */
const LONG = 47;

export class Engine {
  ctx: AudioContext | null = null;
  /** Everything goes through here last, so a test can listen in. */
  master!: AudioNode;
  effects!: GainNode; bed!: GainNode;
  private levels = { effects: 0, bed: 0 };
  private takes = new Map<string, AudioBuffer[]>(); private last = new Map<string, number>();
  private noise!: AudioBuffer; private long!: AudioBuffer;
  constructor(private files: Record<string, string[]>) {}

  /** Call from a press: browsers keep a page silent until one. */
  wake(): void {
    if (!this.ctx) {
      try { this.ctx = new AudioContext(); } catch { return; }
      const a = this.ctx, limit = a.createDynamicsCompressor();
      limit.threshold.value = -9; limit.knee.value = 8; limit.ratio.value = 12; limit.attack.value = 0.003; limit.release.value = 0.4;
      // The limiter turns everything up by itself, so this gives the room back: the loudest moment never touches the top.
      const room = a.createGain(); room.gain.value = 0.8; limit.connect(room); room.connect(a.destination); this.master = room;
      this.effects = a.createGain(); this.effects.connect(limit); this.bed = a.createGain(); this.bed.connect(limit);
      this.effects.gain.value = this.levels.effects; this.bed.gain.value = this.levels.bed;
      const n = a.sampleRate * 5; this.noise = a.createBuffer(1, n, a.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // Anything that keeps going needs far more noise than that: the sea used to play the same 5 seconds over and over, and it could be heard. A low rate keeps this small, and is all a rumble or a wave needs.
      const low = 16000, m = low * LONG, same = Math.sqrt(low / a.sampleRate); this.long = a.createBuffer(1, m, low); const l = this.long.getChannelData(0); for (let i = 0; i < m; i++) l[i] = (Math.random() * 2 - 1) * same;
      for (const [name, urls] of Object.entries(this.files)) void this.fetch(name, urls);
    }
    if (this.ctx.state !== 'running' && !document.hidden) void this.ctx.resume().catch(() => {});
  }
  private async fetch(name: string, urls: string[]) {
    const got: AudioBuffer[] = [];
    for (const u of urls) try { got.push(await this.ctx!.decodeAudioData(await (await fetch(u)).arrayBuffer())); } catch { /* the code-made part plays alone */ }
    if (got.length) this.takes.set(name, got);
  }
  loaded = () => this.takes.size;
  /** The context, only while it's running, so nothing piles up before the first press or in a hidden tab. */
  get live(): AudioContext | null { return this.ctx?.state === 'running' ? this.ctx : null; }
  hide(hidden: boolean) { if (this.ctx) void (hidden ? this.ctx.suspend() : this.ctx.resume()).catch(() => {}); }
  /** Sliders from 0 to 1, squared so they feel even to the ear. */
  volume(effects: number, bed: number) {
    this.levels = { effects: effects ** 2, bed: bed ** 2 };
    if (this.ctx) { const t = this.ctx.currentTime; this.effects.gain.setTargetAtTime(this.levels.effects, t, 0.03); this.bed.gain.setTargetAtTime(this.levels.bed, t, 0.03); }
  }

  private out(pan = 0, bus: AudioNode = this.effects): AudioNode {
    if (!pan) return bus;
    const p = this.ctx!.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); p.connect(bus); return p;
  }
  private swell(g: AudioParam, t: number, gain: number, attack: number, dur: number) { g.setValueAtTime(0.0001, t); g.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + attack); g.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.01, dur)); }

  /** A recording, never the same take twice running, at a slightly different pitch each time. */
  take(name: string, gain: number, rate = 1, w: Where = {}): boolean {
    const a = this.live, all = this.takes.get(name);
    if (!a || !all) return false;
    let i = Math.floor(Math.random() * all.length); if (all.length > 1 && i === this.last.get(name)) i = (i + 1) % all.length; this.last.set(name, i);
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = all[i]; s.playbackRate.value = rate * (0.95 + Math.random() * 0.1); g.gain.value = gain;
    s.connect(g).connect(this.out(w.pan, w.bus)); s.start(a.currentTime + (w.at ?? 0)); return true;
  }
  tone(hz: number, to: number, dur: number, gain: number, w: Where & { type?: OscillatorType; attack?: number } = {}) {
    const a = this.live; if (!a) return;
    const t = a.currentTime + (w.at ?? 0), o = a.createOscillator(), g = a.createGain(); o.type = w.type ?? 'sine';
    o.frequency.setValueAtTime(hz, t); if (to !== hz) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    this.swell(g.gain, t, gain, w.attack ?? 0.003, dur); o.connect(g).connect(this.out(w.pan, w.bus)); o.start(t); o.stop(t + dur + 0.03);
  }
  hiss(type: BiquadFilterType, hz: number, to: number, dur: number, gain: number, w: Where & { q?: number; attack?: number; /** Where it ends up, for something flying past. */ panTo?: number } = {}) {
    const a = this.live; if (!a) return;
    const t = a.currentTime + (w.at ?? 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner(); s.buffer = this.noise; s.loop = true;
    f.type = type; f.Q.value = w.q ?? 0.7; f.frequency.setValueAtTime(hz, t); if (to !== hz) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    p.pan.setValueAtTime(w.pan ?? 0, t); if (w.panTo !== undefined) p.pan.linearRampToValueAtTime(w.panTo, t + dur);
    this.swell(g.gain, t, gain, w.attack ?? 0.002, dur); s.connect(f).connect(g).connect(p).connect(w.bus ?? this.effects); s.start(t, Math.random() * 4); s.stop(t + dur + 0.03);
  }
  /** A wooden bar struck with a soft mallet: a round note and a short knock on top. */
  bar(hz: number, gain: number, w: Where = {}, dur = 0.55) {
    this.tone(hz, hz, dur, gain, { ...w, attack: 0.004 }); this.tone(hz * 3.93, hz * 3.93, dur * 0.22, gain * 0.28, { ...w, attack: 0.002 }); this.tone(hz * 9.2, hz * 9.2, 0.035, gain * 0.1, { ...w, attack: 0.001 });
  }
  /** Filtered noise that keeps going, for a rumble or the sea. Its level and pitch glide. */
  loop(bus: 'effects' | 'bed', type: BiquadFilterType, q = 0.7): Loop {
    let g: GainNode | null = null, f: BiquadFilterNode, was = { level: 0, hz: 0 };
    return { set: (level, hz, ease = 0.08) => {
      const a = this.live; if (!a) return;
      if (!g) { const s = a.createBufferSource(); s.buffer = this.long; s.loop = true; f = a.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.value = hz; g = a.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(this[bus]); s.start(0, Math.random() * LONG); }
      // Only when something has really changed: a new glide every frame for hours is work for nothing.
      if (Math.abs(level - was.level) < 0.0005 && Math.abs(hz - was.hz) < 1) return;
      was = { level, hz }; g.gain.setTargetAtTime(level, a.currentTime, ease); f.frequency.setTargetAtTime(hz, a.currentTime, ease);
    } };
  }
}
