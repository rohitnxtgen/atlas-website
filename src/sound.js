// Music, narration and interface sounds. Silent until a visitor turns sound on, as browsers and good manners require.
import { $$ } from './site.js';
import { CUES } from './cues.js';

/* levels: the music stays well under the voice */
const MUSIC = 0.13, DUCKED = 0.055, FX = { whoosh: 0.14, reveal: 0.07, click: 0.16, sub: 0.26 }, FILES = ['music', 'voice', 'whoosh', 'reveal', 'click', 'sub', 'pillars', 'pillar1'], FILE = { pillars: 'voice-pillars.mp3', pillar1: 'voice-pillar1.mp3' };

export function createSound() {
  let ctx, out, mg, vg, on = false, loading = null, cur = null, place = -1, since = 0; const buf = {}, said = new Set(), btns = $$('[data-sound]');
  const ramp = (p, v, s) => { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); };
  const node = (g, to) => { const n = ctx.createGain(); n.gain.value = g; n.connect(to); return n; };

  function open() {
    ctx = new AudioContext(); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 8; lim.connect(ctx.destination); out = node(0, lim); mg = node(MUSIC, out);
    /* a little more chest and presence for the narrator */
    const low = ctx.createBiquadFilter(), air = ctx.createBiquadFilter(), comp = ctx.createDynamicsCompressor(); low.type = 'lowshelf'; low.frequency.value = 130; low.gain.value = 2.5; air.type = 'peaking'; air.frequency.value = 3200; air.gain.value = 2; comp.threshold.value = -22; comp.ratio.value = 3;
    vg = node(1, low); low.connect(air); air.connect(comp); comp.connect(out);
    return Promise.all(FILES.map(async (n) => { buf[n] = await ctx.decodeAudioData(await (await fetch(`./audio/${FILE[n] || `${n}.m4a`}`)).arrayBuffer()); }));
  }
  /* each pass of the track fades into the next, so it never stops or clicks */
  function music() { const b = buf.music, t = ctx.currentTime, len = b.duration - 7, n = ctx.createBufferSource(), g = node(0, mg); n.buffer = b; n.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 5); g.gain.setValueAtTime(1, t + len - 5); g.gain.linearRampToValueAtTime(0, t + len); n.start(t); n.stop(t + len);
    const next = ctx.createConstantSource(), z = node(0, out); next.connect(z); next.onended = music; next.start(t); next.stop(t + len - 5); }
  function hush() { if (!cur) return; const { n, g } = cur; cur = null; ramp(g.gain, 0, 0.35); n.stop(ctx.currentTime + 0.4); ramp(mg.gain, MUSIC, 1.5); }
  function say(i) { const c = CUES[i]; if (!c || !buf.voice) return; hush(); said.add(i); const n = ctx.createBufferSource(), g = node(1, vg), me = { n, g }; n.buffer = buf[c[2] || 'voice']; n.connect(g); n.start(ctx.currentTime + 0.25, c[0], c[1] - c[0]); cur = me; ramp(mg.gain, DUCKED, 0.6); n.onended = () => { if (cur === me) { cur = null; ramp(mg.gain, MUSIC, 1.8); } }; }

  async function set(v) {
    on = v; btns.forEach((b) => { b.setAttribute('aria-pressed', v); const s = b.querySelector('span'); if (s) s.textContent = v ? 'Sound on' : 'Play with sound'; });
    if (!v) { if (ctx) { hush(); ramp(out.gain, 0, 0.5); } return; }
    try { const first = !loading; loading ??= open(); if (!document.hidden) await ctx.resume(); await loading; if (first) music(); if (!on) return; ramp(out.gain, 1, 1.2); said.clear(); since = 0; }
    catch (e) { console.error(e); on = false; btns.forEach((b) => b.setAttribute('aria-pressed', false)); }
  }
  btns.forEach((b) => { b.onclick = () => set(!on); });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-sound]') && e.target.closest('a,button')) fx('click'); });
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : on && ctx.resume(); });

  function fx(n) { if (!on || !buf[n] || ctx.state !== 'running') return; const s = ctx.createBufferSource(); s.buffer = buf[n]; s.connect(node(FX[n], out)); s.start(); }
  /** Called every frame with the scene on screen. A line is spoken once the visitor has settled there, and once per visit. */
  function at(i, now) { if (i !== place) { place = i; since = now; if (cur) hush(); } if (on && i >= 0 && buf.voice && !said.has(i) && now - since > 500) say(i); }
  return { fx, at, get state() { return { on, place, speaking: !!cur, said: [...said], ctx: ctx?.state, level: mg?.gain.value }; } };
}
