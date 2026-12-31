import '@fontsource/metropolis/latin-400.css';
import '@fontsource/metropolis/latin-500.css';
import '@fontsource/metropolis/latin-600.css';
import { LAYERS } from './content.js';
import { MODEL } from './pillars.js';
import { LAYER_ICONS } from './detail.js';
import { icon } from './icons.js';
import { $, $$, JOURNEY, build, behave } from './site.js';
import { createSound } from './sound.js';
import { createEnquiry } from './enquire.js';

const still = matchMedia('(prefers-reduced-motion:reduce)').matches || (import.meta.env.DEV && location.search === '?still');
const low = matchMedia('(pointer:coarse)').matches || innerWidth < 861;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (x) => x * x * (3 - 2 * x);

/* Scroll budget per 3D scene, in viewport heights. The last 1 of each is the climb to the next scene. */
const LEAD = 0.75, PER = 0.5, OUT = 0.45, N = LAYERS.length, END = N + 2 + MODEL.length;
const partsOf = (k) => (k >= 1 && k <= N ? LAYERS[k - 1] : MODEL[k - N - 2])?.parts, dwell = (k) => k > N + 1 ? 0.62 : PER, scene3 = (l, i, per) => LEAD + l.parts.length * per + OUT + 1;
const heights = [3.3, ...LAYERS.map((l, i) => scene3(l, i, PER)), 3, ...MODEL.map((l, i) => scene3(l, i, 0.62))];

build();
$('.rail').innerHTML = LAYERS.map((l, i) => `<button data-i="${i + 1}" aria-label="Layer ${i + 1}: ${l.short}"><span>${l.short}</span><i></i></button>`).join('');

const secs = $$('.scene').map((el, i) => ({ el, i, pin: $('.pin', el), li: $$('.parts>li', el), top: 0, len: 1 }));
const lead = $('#lead'), path = $('path', lead), fade = $('linearGradient', lead), dots = $$('circle', lead), tag = $('#tag'), rail = $('.rail'), railB = $$('button', rail), gl = $('#gl'), cover = $('#jump'), dimEl = $('#dim'), scrim = $('.scrim');
const ht = $('.hero-text'), arr = $('.arrive'), ask = $('.ask'), st = $('.st', ask), fin = $('#finale'), ft = $('.fin-text');
let vh = 1, total = 1, world = null, vhLocked = 0, lastW = 0;

function layout() {
  const w = innerWidth, nh = innerHeight;
  // Phone toolbars change the height while scrolling: ignore that, or the page jumps.
  if (w !== lastW || Math.abs(nh - vhLocked) > 160 || !low) { vhLocked = nh; lastW = w; }
  vh = vhLocked;
  let y = 0; secs.forEach((s) => { s.len = heights[s.i] * vh; s.el.style.height = `${s.len}px`; s.top = y; y += s.len; });
  total = y; world?.resize(w, nh);
}

const landing = (el) => { const sc = secs.find((s) => s.el === el); return el.getBoundingClientRect().top + scrollY + (sc?.i ? vh * 0.4 : el === fin ? vh * 1.1 : 0); };
function goTo(el) {
  const land = () => { scrollTo({ top: landing(el), behavior: 'instant' }); el.tabIndex = -1; el.focus({ preventScroll: true }); };
  if (still) return land();
  cover.classList.add('on'); setTimeout(() => { land(); setTimeout(() => cover.classList.remove('on'), 140); }, 260);
}
/* the technology cards get their 3D scenes once the page is ready */
let explain = null, layerNow = null;
behave({ goTo, onLayer: (i, cells) => { layerNow = [i, cells]; explain?.show(i, cells); } });
const sound = createSound(), enquiry = createEnquiry({ sound, still, low }); let lastAct = '', inCloud = false, grew = false;

const show = (el, o, y = 0) => { el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; el.style.transform = still ? '' : `translateY(${y}px)`; };
let s = scrollY, vel = 0, shown = '', hideAt = 0, last = performance.now(), ready = 0, odd = 0, stage = '';
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now; const t = (now - ready) / 1000;
  if (document.body.classList.contains('building')) { sound.at(-1, now); return; } // the enquiry has the screen, so this scene rests
  // A critically damped spring: wheel steps blend into one glide, with no jerk at the start and no overshoot.
  if (still || Math.abs(scrollY - s) > vh * 4) { s = scrollY; vel = 0; }
  else { const w = 12, d = s - scrollY, j = (vel + w * d) * dt, x = Math.exp(-w * dt); s = scrollY + (d + j) * x; vel = (vel - w * j) * x; if (Math.abs(s - scrollY) < 0.05 && Math.abs(vel) < 1) { s = scrollY; vel = 0; } }
  let k = secs.findIndex((c) => s < c.top + c.len); const end = k < 0; if (end) k = END;
  const c = secs[k], x = end ? 0 : Math.max(0, s - c.top) / vh, pinLen = end ? 0 : heights[k] - 1;
  const q = end ? 0 : clamp(x / Math.max(0.01, pinLen)), tr = end ? 0 : clamp(x - pinLen);
  const f = { k, q, tr, step: -2, open: 0, active: -1, arch: k === N + 1 ? q : 0, close: 0, veil: 0, enter: still ? 9 : t * 0.45 };

  if (partsOf(k)) {
    const n = partsOf(k).length; f.step = (x - LEAD) / dwell(k); f.open = 1 - clamp((x - (pinLen - OUT * 0.55)) / (OUT * 0.55));
    if (f.step >= 0 && x < pinLen - OUT * 0.45) f.active = Math.min(n - 1, Math.floor(f.step));
  } else if (k === N + 1 && q > 0.42 && tr < 0.05) f.active = q > 0.66 ? 1 : 0;
  // Cloud closes over the camera between scenes, so text and diagrams change out of sight.
  const m = Math.sin(Math.PI * tr); f.veil = tr > 0 ? m * (still ? 1 : 0.5) : 0;

  let dim = k === END - 1 ? tr : 0;
  if (end) {
    const fTop = fin.offsetTop, fl = fin.offsetHeight - vh; f.q = clamp((s - total) / Math.max(1, fTop - total));
    f.close = clamp((s - fTop + vh * 0.75) / (fl + vh * 0.35)); dim = 1 - 0.84 * clamp((s - fTop + vh * 0.8) / (vh * 0.7));
    const o = still ? +(f.close > 0.3) : ease(clamp((f.close - 0.38) / 0.2)); show(ft, o, (1 - o) * 36); ft.classList.toggle('on', o > 0.2);
  }
  dimEl.style.opacity = dim;

  secs.forEach((sec) => {
    const on = sec.i === k && tr < 0.12, op = sec.i === k ? 1 - clamp(tr / 0.16) : 0;
    if (Math.abs(sec.i - k) > 1 && sec.op === 0) return;
    // The next panel is held back until its scene has arrived.
    sec.el.classList.toggle('on', on); sec.pin.style.opacity = sec.op = op; sec.pin.style.visibility = op > 0.01 ? 'visible' : 'hidden';
    if (sec.i === k) sec.li.forEach((li, i) => { li.classList.toggle('act', world?.tall && f.active < 0 ? i === (f.step < 0 ? 0 : sec.li.length - 1) : i === f.active); li.classList.toggle('seen', k !== N + 1 ? i <= f.step : i <= f.active); });
  });
  if (k === 0) { const o = 1 - clamp((q - 0.16) / 0.16), a = ease(clamp((q - 0.4) / 0.18)); show(ht, o, -(1 - o) * 40); show(arr, a * (1 - clamp(tr / 0.16)), (1 - a) * 40); }
  scrim.style.opacity = end ? 0.85 * ease(clamp((f.close - 0.2) / 0.3)) : k === END - 1 ? 1 - tr : k === 0 ? 0.8 : 1 - 0.7 * m;
  rail.classList.toggle('show', k >= 1 && k <= N); railB.forEach((b, i) => b.setAttribute('aria-current', i + 1 === k));

  /* sound follows the camera: a sweep between scenes, a soft tick per part, one spoken line per scene */
  if (tr > 0.12 && tr < 0.88) { if (!inCloud) sound.fx('whoosh'); inCloud = true; } else inCloud = false;
  const act = f.active >= 0 ? `${k}.${f.active}` : ''; if (act && act !== lastAct) sound.fx('reveal'); lastAct = act;
  if (end && f.close > 0.3) { if (!grew) sound.fx('sub'); grew = true; } else if (f.close < 0.1) grew = false;
  sound.at(end ? (f.close > 0.45 ? END : -1) : tr < 0.12 ? k : -1, now);

  /* Behind the reading sections the scene is dimmed, so a third of the frames are enough. */
  if (end && f.close === 0 && (odd = (odd + 1) % 3)) return;
  const a = world?.render(f, t, dt), lit = a && tr < 0.05 && (k === N + 1 || f.open !== 0) && a[0] > 0 && a[0] < innerWidth && a[1] > 84 && a[1] < innerHeight - 10;
  if (k === 0 && world) follow(q, f.enter);
  // The label fades out where it is, then in at the next part, rather than jumping across the model.
  if (lit && act !== shown) { if (!shown) shown = act; else if (!hideAt) hideAt = now; else if (now - hideAt > 200) { shown = act; hideAt = 0; } } else hideAt = 0;
  if (!lit && !act && shown && !hideAt) shown = '';
  const live = lit && act === shown; lead.style.opacity = live ? 1 : 0; tag.style.opacity = live && !(world.tall && k > N + 1) ? 1 : 0;
  if (live) {
    const li = c.li[f.active], r = $('h3', li).getBoundingClientRect(); dots.forEach((d) => { d.setAttribute('cx', a[0]); d.setAttribute('cy', a[1]); });
    if (world.tall || k > N + 1) path.setAttribute('d', ''); else { const x0 = li.getBoundingClientRect().right + 10, y0 = r.top + r.height / 2; fade.setAttribute('x1', x0); fade.setAttribute('x2', a[0]); path.setAttribute('d', `M${x0} ${y0}H${Math.max(x0 + 20, a[0] - Math.abs(a[1] - y0) * 0.6 - 12)}L${a[0]} ${a[1]}`); }
    tag.textContent = $('h3', li).textContent; const w = tag.offsetWidth; tag.style.transform = `translate(${a[0] + 26 + w > innerWidth - (world.tall ? 24 : 96) ? Math.max(8, a[0] - 18 - w) : a[0] + 18}px,${a[1] - 40}px)`;
  }
}

/* The app card sits on top of the glass stack and reports where the request is. */
function follow(q, enter) {
  const h = world.hero; if (!h) return; const [x, y] = world.project(h.top), w = ask.offsetWidth, o = clamp((enter - 0.75) / 0.2) * (1 - clamp((q - 0.16) / 0.14));
  ask.style.opacity = o; ask.style.visibility = o > 0.01 ? 'visible' : 'hidden';
  ask.style.transform = `translate(${Math.round(clamp(x - w / 2, 12, innerWidth - w - 24))}px,${Math.round(Math.max(world.tall ? 78 : 92, y - ask.offsetHeight))}px)`;
  const key = h.done ? 'done' : h.layer >= 0 ? `l${h.layer}` : h.ask < 1.6 ? 'ask' : stage; if (key === stage) return; stage = key;
  ask.dataset.s = key[0]; if (key[0] === 'l') st.innerHTML = `${icon(LAYER_ICONS[h.layer])}<span>${JOURNEY[h.layer]}</span>`;
}

rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) goTo(secs[+b.dataset.i].el); });
addEventListener('resize', layout);

(async () => {
  await Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 40px Metropolis`))).catch(() => {});
  layout();
  try { const { createWorld } = await import('./scene/world.js'); world = createWorld(gl, { low, still }); layout(); await world.warm(); }
  catch (e) { console.error(e); world = null; document.documentElement.classList.add('no-gl'); }
  document.body.classList.remove('loading');
  if (world) import('./scene/explain.js').then(({ createExplainers }) => { explain = createExplainers({ canvas: $('.tgrid canvas'), low, still }); if (layerNow) explain.show(...layerNow); }).catch((e) => console.error(e));
  if (location.hash.length > 1) { const id = location.hash.slice(1), el = document.getElementById(id === 'platform' ? 'layer-1' : id); if (el && id !== 'top') scrollTo({ top: landing(el), behavior: 'instant' }); }
  if (location.hash === '#enquire') enquiry.open();
  ready = last = performance.now(); s = scrollY; requestAnimationFrame(frame);
  if (import.meta.env.DEV) window.__atlas = { sound, enquiry, secs, world, go: (i, px = 0) => scrollTo({ top: secs[i].top + px * vh, behavior: 'instant' }), at: (id, px = 0) => scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY + px * vh, behavior: 'instant' }) };
})();
