// The visitor's own Atlas, built piece by piece from the enquiry answers. Everything here follows `state`:
// run (what), place (where), care (who), time (when), the engraved name, and the eight layers that arrive at the end.
import * as T from 'three';
import { Part, V, C, rb, cyl, tube, canvasTex, smooth } from './kit.js';
import { neonGeo } from './glass.js';
import { environment } from './world.js';
import { step } from './ui.js';
import { LAYERS } from '../content.js';
import { iconPath as ICON } from '../icons.js';

const { sin, cos, min, max, PI, exp, round } = Math, lerp = T.MathUtils.lerp;
const W = 4.8, D = 3.2, H = 0.56, SLOT = { apps: [-1.45, -0.72], data: [0, -0.72], cloud: [1.45, -0.72], ai: [-1.45, 0.76], models: [0, 0.76], gpu: [1.45, 0.76] };
/* camera for each step: turn, height, distance, look-at height */
const CAM = { run: [0.52, 0.46, 13.2, 0.3], place: [0.7, 0.36, 15, 0.45], care: [0.2, 0.3, 14.4, 0.35], time: [0.36, 0.78, 15.8, -0.55], sign: [0.1, 0.22, 12.4, 0.15], done: [0.6, 0.3, 17.5, -0.55] };
const PART = { now: 1, soon: 0.68, later: 0.4, explore: 0.16 };

export function createBuilder({ canvas, low, still, pointer }) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 120); scene.environment = environment(R);
  const key = new T.DirectionalLight(0xe9f5f7, 2.5), rim = new T.DirectionalLight(0x6fd6c8, 1.1); key.position.set(4, 9, 6); rim.position.set(-6, 4, -6);
  key.castShadow = true; key.shadow.mapSize.setScalar(low ? 1024 : 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  scene.add(key, rim, new T.HemisphereLight(0x9fc4cc, 0x0a1822, 0.6));

  const p = new Part(V(), V(), null), root = p.g; scene.add(root);
  const group = (x, y, z, fn) => { const g = p.group(x, y, z); p.into(g, fn); return g; };
  const neon = (geo, k = 1) => new T.Mesh(geo, new T.MeshBasicMaterial({ color: new T.Color(C.mint).multiplyScalar(k), transparent: true, toneMapped: false }));

  /* floor: a pool of light with fine rings */
  const floor = new T.Mesh(new T.PlaneGeometry(22, 22), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(1024, 1024, (g) => {
    const f = g.createRadialGradient(512, 512, 40, 512, 512, 500); f.addColorStop(0, 'rgba(24,96,102,.75)'); f.addColorStop(0.45, 'rgba(14,58,66,.4)'); f.addColorStop(1, 'rgba(10,17,25,0)'); g.fillStyle = f; g.fillRect(0, 0, 1024, 1024);
    [205, 262, 330, 410].forEach((r, i) => { g.strokeStyle = `rgba(111,214,200,${0.16 - i * 0.035})`; g.lineWidth = 1.5; g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); }); }) }));
  floor.rotation.x = -PI / 2; scene.add(floor);
  const shade = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: 0.35 })); shade.rotation.x = -PI / 2; shade.receiveShadow = true; scene.add(shade);

  /* the empty platform, with a lit place for each thing they might run */
  p.add(rb(W, H, D, 0.09), 'slab', 0, -H / 2, 0); const edge = neon(neonGeo(W + 0.02, D + 0.02, 0.1, 0.012)); edge.position.y = -0.03; root.add(edge);
  const slots = {}; Object.entries(SLOT).forEach(([id, [x, z]]) => { const o = neon(neonGeo(1.22, 1.22, 0.16, 0.008), 0.55); o.position.set(x, 0.012, z); root.add(o); slots[id] = o; });

  /* engraved front plate */
  const pw = 1536, ph = 160, pc = document.createElement('canvas'); pc.width = pw; pc.height = ph; const pg = pc.getContext('2d'), pt = new T.CanvasTexture(pc); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8;
  const face = new T.Mesh(new T.PlaneGeometry(4.3, 4.3 * ph / pw), new T.MeshBasicMaterial({ map: pt, transparent: true, toneMapped: false })); face.position.set(0, -H / 2, D / 2 + 0.012); root.add(face);
  let written = null;
  function plate(name) {
    const s = (name || '').trim() || 'Your organisation', blank = !(name || '').trim(); if (s === written) return; written = s; pg.clearRect(0, 0, pw, ph); pg.textBaseline = 'middle';
    let px = 84; do { pg.font = `600 ${px}px Metropolis,sans-serif`; px -= 4; } while (pg.measureText(s).width > 1050 && px > 34);
    pg.fillStyle = 'rgba(0,0,0,.6)'; pg.fillText(s, 12, ph / 2 + 1); pg.fillStyle = blank ? 'rgba(217,224,229,.5)' : '#eafffb'; pg.fillText(s, 10, ph / 2 + 4);
    pg.font = '600 36px Metropolis,sans-serif'; pg.textAlign = 'right'; pg.fillStyle = '#6FD6C8'; pg.fillText('Built on Atlas', pw - 10, ph / 2 + 4); pg.textAlign = 'left'; pt.needsUpdate = true;
  }

  /* ---------- what they run ---------- */
  const spin = [], led = [];
  const thing = {
    apps: () => { p.add(rb(0.62, 0.05, 0.36, 0.02), 'mid', 0, 0.025, 0); p.add(rb(0.09, 0.3, 0.07, 0.02), 'mid', 0, 0.18, -0.04); p.card(1.2, 0.78, 'app', 1024, 0, 0.7, 0.02, 'light', 0.05).rotation.y = 0.22; },
    ai: () => { p.add(rb(0.5, 0.07, 0.34, 0.03), 'mid', 0, 0.035, 0); const c = p.card(0.62, 1.24, 'chat', 512, 0, 0.7, 0, 'light', 0.06); c.rotation.set(-0.1, 0.2, 0); },
    data: () => { ['teal', 'light', 'teal', 'light'].forEach((k, i) => p.add(cyl(0.46, 0.2, 56), k, 0, 0.12 + i * 0.235, 0)); for (let i = 0; i < 4; i++) p.add(new T.SphereGeometry(0.022, 10, 8), 'glow', 0.12, 0.12 + i * 0.235, 0.447); const r = p.add(new T.TorusGeometry(0.62, 0.014, 8, 72), 'glow', 0, 0.5, 0); r.rotation.x = PI / 2; spin.push((t) => { r.position.y = 0.48 + 0.34 * sin(t * 1.1); }); },
    cloud: () => [-0.28, 0.28].forEach((x) => { p.add(rb(0.48, 1.24, 0.72, 0.03), 'dark', x, 0.62, 0); for (let i = 0; i < 7; i++) { p.add(rb(0.4, 0.12, 0.03, 0.01), 'mid', x, 0.15 + i * 0.158, 0.365); const l = p.add(rb(0.05, 0.03, 0.02, 0.006), new T.MeshBasicMaterial({ color: C.mint, toneMapped: false }), x + 0.13, 0.15 + i * 0.158, 0.387); led.push(l); } }),
    models: () => { p.add(rb(0.96, 0.08, 0.7, 0.03), 'dark', 0, 0.04, 0); const N = [[-0.36, 3], [0, 4], [0.36, 2]].map(([x, n]) => Array.from({ length: n }, (_, i) => [x, 0.52 + (i - (n - 1) / 2) * 0.23, 0])); const pts = []; N[0].forEach((a) => N[1].forEach((b) => pts.push(V(...a), V(...b)))); N[1].forEach((a) => N[2].forEach((b) => pts.push(V(...a), V(...b))));
      const net = p.group(); p.into(net, () => { net.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), p.mat('line'))); N.forEach((l, i) => l.forEach((q) => p.add(new T.SphereGeometry(0.075, 24, 16), ['light', 'teal', 'mint'][i], ...q))); }); spin.push((t) => { net.rotation.y = 0.42 + sin(t * 0.5) * 0.28; }); },
    gpu: () => { p.add(rb(1.06, 0.06, 0.96, 0.02), 'board', 0, 0.03, 0); [[-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]].forEach(([x, z]) => { p.add(rb(0.4, 0.08, 0.36, 0.02), 'light', x, 0.1, z); p.add(rb(0.2, 0.02, 0.18, 0.008), 'teal', x, 0.15, z); for (let i = 0; i < 6; i++) p.add(rb(0.02, 0.17, 0.3, 0.006), 'mid', x - 0.15 + i * 0.06, 0.23, z); }); for (let i = 0; i < 9; i++) p.add(rb(0.06, 0.025, 0.05, 0.006), 'glow', -0.4 + i * 0.1, 0.06, 0.46); },
  };
  p.mat = ((get) => (k) => (k?.isMaterial ? k : get.call(p, k)))(p.mat);

  /* ---------- where, who ---------- */
  const post = (x, z, h) => p.add(rb(0.05, h, 0.05, 0.014), 'light', x, h / 2, z), X = W / 2 - 0.08, Z = D / 2 - 0.08;
  const where = {
    own: () => { const h = 1.95; [-1, 1].forEach((a) => [-1, 1].forEach((b) => post(a * X, b * Z, h))); const f = neon(neonGeo(X * 2, Z * 2, 0.05, 0.014)); f.position.y = h; p.g.add(f); p.glass(X * 2 - 0.08, h - 0.12, 0.03, 0, h / 2, -Z); [-1, 1].forEach((a) => p.glass(0.03, h - 0.12, Z * 2 - 0.08, a * X, h / 2, 0)); p.card(0.94, 0.3, tag('buildings', 'Your site'), 480, 0, h + 0.02, Z + 0.02, 'light', 0.05); },
    link: () => { p.add(rb(1.2, 0.3, 1.2, 0.06), 'slab', 3.78, -0.41, -1); const e = neon(neonGeo(1.22, 1.22, 0.07, 0.01)); e.position.set(3.78, -0.27, -1); p.g.add(e); [-0.24, 0.24].forEach((x) => { p.add(rb(0.4, 0.95, 0.6, 0.03), 'dark', 3.78 + x, 0.22, -1); for (let i = 0; i < 5; i++) p.add(rb(0.32, 0.1, 0.03, 0.01), 'mid', 3.78 + x, -0.13 + i * 0.16, -0.69); });
      const path = [[W / 2, -0.2, -0.75], [2.65, -0.14, -0.8], [2.95, -0.2, -0.92], [3.2, -0.34, -1]], cv = new T.CatmullRomCurve3(path.map((q) => V(...q))); p.add(tube(path, 0.075), 'glass'); const run = [0, 1, 2].map(() => p.add(new T.SphereGeometry(0.045, 16, 12), new T.MeshBasicMaterial({ color: 0xd9fff8, toneMapped: false }))); spin.push((t) => run.forEach((o, i) => o.position.copy(cv.getPoint((((i & 1 ? -t : t) * 0.3 + i / 3) % 1 + 1) % 1)))); const c = p.card(1.15, 0.3, tag('lock-key', 'Private link'), 590, 3.78, 0.98, -0.72, 'light', 0.05); c.rotation.y = 0.2; },
    sealed: () => { const h = 2.0; p.add(new T.BoxGeometry(X * 2, h, Z * 2), 'glass', 0, h / 2 + 0.01, 0).renderOrder = 2; [-1, 1].forEach((a) => [-1, 1].forEach((b) => p.add(rb(0.03, h, 0.03, 0.008), 'glow', a * X, h / 2, b * Z))); [0.02, h].forEach((y) => { const f = neon(neonGeo(X * 2 + 0.03, Z * 2 + 0.03, 0.05, 0.016)); f.position.y = y; p.g.add(f); }); p.card(1.0, 0.3, tag('lock-key', 'Isolated'), 520, 0, h + 0.02, Z + 0.04, 'teal', 0.05); },
    open: () => { const m = 26; for (let i = 0; i < m; i++) { const a = i / m * PI * 2; p.add(rb(0.05, 0.22, 0.05, 0.014), 'glow', cos(a) * 2.95, -0.42, sin(a) * 2.25); } p.card(1.6, 0.3, tag('chat-circle', 'Decide together'), 820, 0, 1.96, -Z, 'light', 0.05); },
  };
  function tag(n, s) { return (g, w, h) => { g.fillStyle = '#0b2a33'; g.fillRect(0, 0, w, h); g.save(); g.translate(h * 0.18, h * 0.16); g.scale(h * 0.68 / 256, h * 0.68 / 256); g.fillStyle = '#6FD6C8'; g.fill(new Path2D(ICON(n))); g.restore(); g.fillStyle = '#f1f8f8'; g.textBaseline = 'middle'; g.font = `600 ${h * 0.42}px Metropolis,sans-serif`; g.fillText(s, h * 1.02, h * 0.53); }; }
  const person = (n, s, sub, body, x) => { const c = p.card(0.84, 0.99, step(n, s, sub, body === 'teal'), 420, x, 0.06, 0.95, body, 0.07); c.rotation.y = x < 0 ? 0.32 : 0.12; p.add(cyl(0.38, 0.06, 48), 'dark', x, -0.52, 0.93); };
  const who = { us: () => person('user-check', 'Your team', 'Runs it', 'mint', -2.98), nxt: () => person('pulse', 'NxtGen', 'Runs it', 'teal', 2.98), both: () => { person('user-check', 'Your team', 'Decides', 'mint', -2.98); person('pulse', 'NxtGen', 'Operates', 'teal', 2.98); }, open: () => person('chat-circle', 'Not sure', 'Let’s talk', 'light', -2.98) };

  /* everything that can appear shares one behaviour: hover = it floats above its place, chosen = it drops in */
  const items = []; const item = (set, id, fn, x = 0, z = 0) => { const g = group(x, 0, z, fn); g.visible = false; items.push({ set, id, g, e: 0, v: 0, to: 0, lift: set === 'run' ? 1.5 : 1.1, hit: true }); };
  Object.entries(thing).forEach(([id, f]) => item('run', id, f, ...SLOT[id])); Object.entries(where).forEach(([id, f]) => item('place', id, f)); Object.entries(who).forEach(([id, f]) => item('care', id, f));

  /* ---------- when: a ring of light ---------- */
  const circle = new T.CatmullRomCurve3(Array.from({ length: 65 }, (_, i) => { const a = -PI / 2 - i / 64 * PI * 2; return V(cos(a) * 3.72, 0, -sin(a) * 3.72); })), rg = new T.TubeGeometry(circle, 256, 0.035, 8), rn = rg.index.count, ring = neon(rg); const rail = new T.Mesh(new T.TubeGeometry(circle, 160, 0.012, 6), new T.MeshBasicMaterial({ color: 0x2b6a70, transparent: true })), bead = new T.Mesh(new T.SphereGeometry(0.09, 24, 16), new T.MeshBasicMaterial({ color: 0xe9fffb, toneMapped: false })); const dial = new T.Group(); dial.add(rail, ring, bead); dial.position.y = -H + 0.05; root.add(dial); let arc = 0, dialOn = 0;

  /* ---------- the eight layers that arrive when it is sent ---------- */
  const layers = LAYERS.map((l, i) => {
    const n = 7 - i, w = W + 0.1 + n * 0.07, d = D + 0.1 + n * 0.07, g = group(0, 0, 0, () => p.glass(w, 0.2, d)), cw = 1400;
    const f = new T.Mesh(new T.PlaneGeometry(w - 0.06, 0.18), new T.MeshBasicMaterial({ toneMapped: false, transparent: true, map: canvasTex(cw, 52, (c) => { c.fillStyle = 'rgba(10,25,34,.9)'; c.fillRect(0, 0, cw, 52); c.font = '600 33px Metropolis,sans-serif'; c.fillStyle = '#6FD6C8'; c.fillText(`0${i + 1}`, 26, 38); c.fillStyle = '#fff'; c.fillText(l.short, 84, 38); }) })); f.position.z = d / 2 + 0.012; f.renderOrder = 4; g.add(f);
    const line = neon(neonGeo(w, d, 0.03, 0.01), 0.9); line.position.y = 0.1; g.add(line); g.visible = false; return { g, n };
  });
  const beam = new T.Mesh(new T.CylinderGeometry(2.1, 2.5, 7, 64, 1, true), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, map: canvasTex(8, 256, (g) => { const f = g.createLinearGradient(0, 0, 0, 256); f.addColorStop(0, 'rgba(111,214,200,0)'); f.addColorStop(1, 'rgba(111,214,200,.55)'); g.fillStyle = f; g.fillRect(0, 0, 8, 256); }) })); beam.position.y = 3.5; beam.visible = false; root.add(beam);

  /* ---------- running ---------- */
  let at = 'run', state = { run: [], place: '', care: '', time: '' }, hover = {}, done = 0, sent = false, w = 1, h = 1, tall = false, fit = 1, on = false, last = 0, az = 0, el = 0, r = 0, ty = 0, first = true, drag = 0, dragV = 0, T0 = 0, needs = true;
  const chosen = (it) => it.set === 'run' ? state.run.includes(it.id) : state[it.set] === it.id;
  function aim() { items.forEach((it) => { const pick = chosen(it), hv = hover[it.set]; it.to = it.set === 'care' && at === 'sign' ? 0 : it.set === 'run' ? (pick ? 1 : hv === it.id ? 0.5 : 0) : hv ? (hv === it.id ? (pick ? 1 : 0.62) : 0) : pick ? 1 : 0; if (it.to === 1 && it.e < 0.95) it.hit = false; }); needs = true; }
  function resize() { const b = canvas.parentElement; w = b.clientWidth; h = b.clientHeight; if (!w) return; tall = w <= 860 || w / h < 1; R.setPixelRatio(min(devicePixelRatio || 1, low ? 1.5 : 2)); R.setSize(w, h, false); shot(w, h, tall ? 0 : -0.2, tall ? 0.235 : 0, tall ? 0.96 : 0.56); needs = true; }
  function shot(vw, vh, ox, oy, frac) { cam.aspect = vw / vh; fit = max(1, 1 / (cam.aspect * frac)); if (tall && ox === 0) fit = max(fit, 1.9); cam.setViewOffset(vw, vh, ox * vw, oy * vh, vw, vh); cam.updateProjectionMatrix(); }
  function place() { cam.position.set(sin(az) * cos(el) * r * fit, ty + sin(el) * r * fit, cos(az) * cos(el) * r * fit); cam.lookAt(0, ty, 0); }
  let land = () => {};
  function frame(now) {
    if (!on) return; requestAnimationFrame(frame); const dt = min(0.05, (now - last) / 1000); last = now; if (still && !needs) return; needs = false; T0 += dt; const t = still ? 2 : T0;
    const c = CAM[at], k = still || first ? 1 : 1 - exp(-dt * 3.2); drag += dragV * dt; dragV *= exp(-dt * 3); if (!drag0) drag *= exp(-dt * 0.35);
    az = lerp(az, c[0] + (still ? 0 : sin(t * 0.22) * 0.07 + pointer.x * 0.09) + (at === 'done' && !still ? sin(t * 0.16) * 0.35 : 0) + drag, k); el = lerp(el, c[1] - (still ? 0 : pointer.y * 0.04), k); r = lerp(r, c[2] * (state.place === 'link' && at !== 'run' ? (tall ? 1.34 : 1.1) : 1), k); ty = lerp(ty, c[3], k); first = false;
    items.forEach((it) => {
      if (still) it.e = it.to; else { const soft = it.to === 1; it.v += ((it.to - it.e) * (soft ? 95 : 60) - it.v * (soft ? 13 : 15)) * dt; it.e += it.v * dt; }
      if (it.to === 1 && !it.hit && it.e > 0.97) { it.hit = true; land(it.set); if (slots[it.id] && it.set === 'run') slots[it.id].userData.flash = 1; }
      const e = max(0, it.e), up = max(0, 1 - e); it.g.visible = e > 0.015; it.g.position.y = it.set === 'run' ? up * it.lift : it.set === 'care' ? 0 : up * (it.id === 'sealed' ? 2.4 : 0.5); it.g.scale.set(1, 1, 1);
      if (it.set === 'run') it.g.scale.setScalar(min(1, 0.35 + e * 0.8) * min(1, e * 4)); else if (it.id === 'own' || it.id === 'open') it.g.scale.y = max(0.001, min(1.04, e)); else if (it.id === 'link') { it.g.position.set((1 - min(1, e)) * 2.5, 0, 0); } else if (it.set === 'care') { it.g.scale.y = max(0.001, min(1.03, e)); }
    });
    Object.entries(slots).forEach(([id, o]) => { const u = o.userData; u.flash = max(0, (u.flash || 0) - dt * 1.4); const has = state.run.includes(id), v = u.flash ? 0.9 + u.flash * 2 : has ? 0.9 : hover.run === id ? 1.2 : 0.4 + (state.run.length ? 0 : 0.18 * sin(t * 2 + SLOT[id][0])); o.material.color.setHex(C.mint).multiplyScalar(v); o.scale.setScalar(1 + u.flash * 0.12); });
    const goal = PART[hover.time || state.time] || 0; arc = still ? goal : lerp(arc, goal, 1 - exp(-dt * 5)); dialOn = lerp(dialOn, at === 'time' || state.time ? 1 : 0, still ? 1 : 1 - exp(-dt * 4)); dial.visible = dialOn > 0.02; rg.setDrawRange(0, round(rn / 48 * arc) * 48); bead.position.copy(circle.getPointAt(min(0.9999, arc))); bead.visible = ring.visible = arc > 0.01; rail.material.opacity = dialOn; ring.scale.setScalar(1); 
    led.forEach((l, i) => l.material.color.setHex(C.mint).multiplyScalar(0.5 + 0.7 * (0.5 + 0.5 * sin(t * 2.4 + i * 1.9)))); if (!still) spin.forEach((f) => f(t)); else spin.forEach((f) => f(2));
    done = sent ? (still ? 1 : min(1, done + dt / 3.4)) : 0; const drop = smooth(done * 1.6) * 1.86;
    layers.forEach(({ g, n }) => { const e = smooth((done * 3.4 - 0.15 - n * 0.2) / 0.95), s = n % 2 ? 1 : -1; g.visible = e > 0.004; g.position.set(s * (1 - e) * 5.5, -H - 0.13 - n * 0.225, 0); });
    floor.position.y = shade.position.y = -H - 0.01 - drop; dial.position.y = -H + 0.05 - drop; items.forEach((it) => { if (it.set === 'care') it.g.position.y = -drop; }); const b = sent ? smooth((done - 0.72) / 0.28) : 0; beam.visible = b > 0.01; beam.material.opacity = b * (0.2 + 0.05 * sin(t * 1.4)); edge.material.color.setHex(C.mint).multiplyScalar(1 + b * 0.8 + (at === 'sign' ? 0.25 + 0.2 * sin(t * 2) : 0));
    place(); R.render(scene, cam); if (still && !first) needs = false;
  }
  /* turn the model by hand */
  let drag0 = null; canvas.addEventListener('pointerdown', (e) => { drag0 = [e.clientX, performance.now()]; canvas.setPointerCapture(e.pointerId); canvas.classList.add('grab'); });
  canvas.addEventListener('pointermove', (e) => { if (!drag0) return; const dx = (e.clientX - drag0[0]) / 260, n = performance.now(); drag -= dx; dragV = -dx / max(0.008, (n - drag0[1]) / 1000); drag0 = [e.clientX, n]; needs = true; }); ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drag0 = null; canvas.classList.remove('grab'); }));

  /** their build as a picture: the model on the left, the brief in words below */
  function picture(lines, name) {
    const pw = 1600, phh = 1000, c = document.createElement('canvas'); c.width = pw; c.height = phh; const g = c.getContext('2d'), f = g.createRadialGradient(800, 420, 60, 800, 420, 1000); f.addColorStop(0, '#14505a'); f.addColorStop(1, '#0A1119'); g.fillStyle = f; g.fillRect(0, 0, pw, phh);
    const pr = R.getPixelRatio(), keep = [az, el, r, ty]; R.setPixelRatio(1); R.setSize(pw, phh, false); shot(pw, phh, 0, 0.09, 0.8); [az, el, r, ty] = [0.55, 0.3, 14.5, -0.55]; place(); R.render(scene, cam); g.drawImage(canvas, 0, 0); [az, el, r, ty] = keep; R.setPixelRatio(pr); resize(); place(); R.render(scene, cam);
    const s = g.createLinearGradient(0, 700, 0, 1000); s.addColorStop(0, 'rgba(10,17,25,0)'); s.addColorStop(0.5, 'rgba(10,17,25,.92)'); g.fillStyle = s; g.fillRect(0, 700, pw, 300); g.fillStyle = '#fff'; g.font = '600 46px Metropolis,sans-serif'; g.fillText(name, 80, 866, 1440); g.fillStyle = '#D9E0E5'; g.font = '500 25px Metropolis,sans-serif'; let line = '', y = 912; lines.split(' ').forEach((wd) => { if (g.measureText(line + wd).width > 1440) { g.fillText(line, 80, y); y += 36; line = ''; } line += `${wd} `; }); g.fillText(line, 80, y); return c;
  }
  plate(''); resize(); new ResizeObserver(resize).observe(canvas.parentElement);
  return {
    set: (s) => { state = s; aim(); }, hover: (set, id) => { hover = id ? { [set]: id } : {}; aim(); }, step: (s) => { at = s; aim(); }, plate: (s) => { plate(s); needs = true; },
    send: () => { sent = true; at = 'done'; aim(); }, again: () => { sent = false; done = 0; needs = true; }, onLand: (f) => { land = f; }, picture,
    run: (v) => { if (v === on) return; on = v; if (v) { last = performance.now(); needs = true; resize(); requestAnimationFrame(frame); } }, warm: async () => { items.forEach((i) => { i.g.visible = true; }); layers.forEach((l) => { l.g.visible = true; }); await R.compileAsync(scene, cam); },
    get info() { return { at, items: items.filter((i) => i.e > 0.5).map((i) => `${i.set}.${i.id}`), done, arc }; },
  };
}
