// Six scenes above the clouds: the three pillars, the Atlas software, operations, security, the AI path, and who owns what.
import * as T from 'three';
import { iconPath } from '../icons.js';
import { LAYERS } from '../content.js';
import { DELIVERY } from '../pillars.js';
import { canvasTex, cardGeo, cyl, faceGeo, make, rb, smooth, tube, V } from './kit.js';
import { mini, step } from './ui.js';
import { frost, labelMat, neon, neonGeo, slabGeo } from './glass.js';

const { sin, cos, PI, min, max, abs } = Math, lerp = T.MathUtils.lerp, MINT = new T.Color(0x6fd6c8), PALE = new T.Color(0xdffaf5);
const cyc = (t, s, o = 0) => (((t / s + o) % 1) + 1) % 1;

/* parts share one timing: e[i] is how far part i has arrived, hot[i] how much it is in focus */
class Shot {
  constructor(cam, n, low) {
    this.g = new T.Group(); this.cam = cam; this.parts = Array.from({ length: n }, () => ({ g: this.g, anchor: V() })); this.e = Array(n).fill(0); this.hot = Array(n).fill(0); this.mats = {}; this.low = low;
    this.fm = frost(low, { thickness: 0.6, roughness: 0.26 }); this.pk = new T.MeshBasicMaterial({ color: PALE.clone().multiplyScalar(1.15) });
  }
  m(k) { return typeof k !== 'string' ? k : k === 'frost' ? this.fm : k === 'pk' ? this.pk : (this.mats[k] ??= make(k)); }
  add(geo, k, x = 0, y = 0, z = 0, p = this.g) { const o = new T.Mesh(geo, this.m(k)); o.position.set(x, y, z); const solid = k !== 'frost' && typeof k === 'string' && k !== 'pk' && k !== 'glass'; o.castShadow = solid; o.receiveShadow = solid; if (k === 'frost' || k === 'glass') o.renderOrder = 2; p.add(o); return o; }
  grp(x = 0, y = 0, z = 0, p = this.g) { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; }
  /** glass sheet with a lit edge; returns the edge material so it can be brightened */
  sheet(w, h, d, r, x, y, z, p, k = 'frost') { const g = this.grp(x, y, z, p), nm = neon(); this.add(slabGeo(w, h, d, r), k, 0, 0, 0, g); this.add(neonGeo(w + 0.04, d + 0.04, r + 0.01, 0.012), nm, 0, h + 0.02, 0, g); return { g, nm }; }
  text(s, w, { px = 46, col = '#fff', cw = 1024, al = 'center' } = {}) { const tx = canvasTex(cw, 96, (c) => { c.font = `600 ${px}px Metropolis,sans-serif`; c.textAlign = al; c.fillStyle = col; c.fillText(s, al === 'center' ? cw / 2 : 4, 64); }), o = new T.Mesh(new T.PlaneGeometry(w, w * 96 / cw), labelMat(tx)); o.renderOrder = 6; return o; }
  glyph(n, s) { const o = new T.Mesh(new T.PlaneGeometry(s, s), labelMat(canvasTex(256, 256, (c) => { c.translate(28, 28); c.scale(200 / 256, 200 / 256); c.fillStyle = '#e9fffb'; c.fill(new Path2D(iconPath(n))); }))); o.renderOrder = 6; return o; }
  base(w, d, y, h = 0.5) { this.add(rb(w, h, d, 0.06), 'slab', 0, y - h / 2, 0).castShadow = false; const nm = neon(); nm.color.multiplyScalar(0.9); this.add(neonGeo(w + 0.02, d + 0.02, 0.07, 0.012), nm, 0, y - 0.03, 0); return nm; }
  /** n lights running along a path */
  run(pts, n, sp, p, r = 0.05) { const cv = new T.CatmullRomCurve3(pts.map((q) => V(...q)), false, 'catmullrom', 0.08), geo = new T.SphereGeometry(r, 14, 10), a = Array.from({ length: n }, () => this.add(geo, 'pk', 0, 0, 0, p)); return (t) => a.forEach((o, i) => o.position.copy(cv.getPoint(cyc(t, sp, i / n)))); }
  update(step, open, active, t, dt, still) {
    const k = still ? 1 : 1 - Math.exp(-dt * 6), n = this.parts.length; this.step = still ? n + 1 : step;
    for (let i = 0; i < n; i++) { this.e[i] = smooth((this.step - i + 0.55) / 0.85); this.hot[i] += ((active === i ? 1 : 0) - this.hot[i]) * k; }
    this.draw(still ? 1.3 : t, this.e, this.hot, active);
  }
}
const grow = (o, e, y = o.userData.y ??= o.position.y) => { o.visible = e > 0.01; o.scale.setScalar(max(0.001, 0.7 + 0.3 * e)); o.position.y = y + (1 - e) * 0.5; };
const glowTo = (nm, v, c = MINT) => nm.color.copy(c).multiplyScalar(v);

/* 1. Glass, metal and a turning tower: three different pillars, one slab across the top */
function pillars(low, mark) {
  const s = new Shot({ az: [-0.52, 0.26], el: [0.2, 0.13], r: [16.4, 15.6], y: 0.35 }, 3, low), X = [-3, 0, 3], Y0 = -2.5, H = 4.35, segs = [[], [], []];
  s.base(8.9, 3, Y0, 0.66);
  X.forEach((x, i) => { const l = s.text(['1   Atlas software', '2   NxtGen Operations', '3   NxtGen AI & Engineering'][i], 3.5, { px: 58 }); l.position.set(x, Y0 - 0.33, 1.515); s.g.add(l); s.parts[i].anchor = null; });
  const put = (i, g, y, nms, spin = 0) => { g.position.set(X[i], y, 0); segs[i].push({ g, y, nms, spin }); };
  for (let j = 0; j < 8; j++) { const { g, nm } = s.sheet(1.85, 0.38, 1.85, 0.2, 0, 0, 0); s.add(rb(0.5, 0.44, 0.5, 0.04), 'glow', 0, 0.22, 0, g); put(0, g, Y0 + 0.02 + j * (H / 8), [nm]); }
  for (let j = 0; j < 5; j++) {
    const g = s.grp(), h = H / 5; s.add(rb(1.2, h, 1.2, 0.03), 'dark', 0, h / 2, 0, g); s.add(rb(1.85, 0.11, 1.85, 0.03), 'light', 0, h - 0.06, 0, g);
    const fin = new T.InstancedMesh(rb(0.05, h - 0.12, 0.28, 0.015), s.m('mid'), 24), o = new T.Object3D(); for (let q = 0; q < 24; q++) { const a = floorSide(q); o.position.set(a[0], h / 2 - 0.05, a[1]); o.rotation.y = a[2]; o.updateMatrix(); fin.setMatrixAt(q, o.matrix); } fin.castShadow = true; g.add(fin);
    const nm = neon(); s.add(neonGeo(1.24, 1.24, 0.04, 0.016), nm, 0, h - 0.17, 0, g); put(1, g, Y0 + j * h, [nm]);
  }
  const FL = 30, fh = H / FL, plate = slabGeo(1.5, fh * 0.42, 1.5, 0.1), edge = neonGeo(1.53, 1.53, 0.11, 0.012), core = s.add(cyl(0.44, H, 48), 'glow', X[2], Y0 + H / 2, 0);
  for (let j = 0; j < FL; j++) { const g = s.grp(), sixth = j % 5 === 4, nm = sixth ? neon() : null; s.add(plate, sixth ? 'light' : 'teal', 0, 0.03, 0, g); if (nm) s.add(edge, nm, 0, fh * 0.6, 0, g); put(2, g, Y0 + j * fh, nm ? [nm] : [], (j / FL) * 1.45 - 0.35); }
  const top = s.sheet(8.6, 0.24, 2.5, 0.22, 0, 0, 0), one = s.grp(0, 0, 0); mark.scale.setScalar(0.62); mark.children[0].material = Object.assign(make('white')); mark.children[1].material = make('teal'); one.add(mark);
  s.draw = (t, e, hot) => {
    const L = smooth((s.step - 2.5) / 0.75), wave = (y) => L > 0.98 ? max(0, 1 - abs(cyc(t, 5) * 9 - (Y0 + H - y)) * 1.1) : 0;
    segs.forEach((a, i) => a.forEach(({ g, y, nms, spin }, j) => { const x = smooth(e[i] * 1.8 - (j / a.length) * 0.8); g.visible = x > 0.01; g.position.y = y + (1 - x) * 1.5; g.rotation.y = spin * x + (1 - x) * 0.6; nms.forEach((nm) => glowTo(nm, 0.45 + 0.75 * hot[i] + wave(y) * 1.1)); }));
    core.scale.y = max(0.001, e[2]); core.position.y = Y0 + H * e[2] / 2; core.visible = e[2] > 0.01;
    top.g.visible = one.visible = L > 0.01; top.g.position.y = Y0 + H + 0.1 + (1 - L) * 2.6; one.position.y = top.g.position.y + 0.24; glowTo(top.nm, 0.5 + 0.8 * L);
  };
  return s;
}
function floorSide(q) { const side = q >> 2 >> 0, k = q % 6, a = Math.floor(q / 6), u = -0.5 + k * 0.2, R = 0.74; return [[u, R, 0], [R, u, PI / 2], [u, -R, 0], [-R, u, PI / 2]][a]; }

/* The first pillar opens: eight floors slide out like drawers, two at a time. Requests come in from Atlas Control, health goes out to Atlas Assurance. */
function software(low) {
  const s = new Shot({ az: [0.62, 0.36], el: [0.36, 0.3], r: [16, 15.6], y: 0.2, wide: 1.1 }, 6, low), W = 3.7, D = 2.5, tick = [];
  s.base(8.6, 3.9, -2.72, 0.3); s.parts.forEach((p) => { p.anchor = null; });
  const fl = LAYERS.map((l, i) => {
    const g = s.grp(), nm = neon(), k = s.grp(0, 0.1, 0, g); s.add(slabGeo(W, 0.07, D, 0.12), 'frost', 0, 0, 0, g); s.add(neonGeo(W + 0.04, D + 0.04, 0.13, 0.012), nm, 0, 0.09, 0, g);
    s.add(rb(W - 0.1, 0.27, 0.07, 0.03), 'dark', 0, -0.03, D / 2 + 0.03, g); const t = s.text(`0${i + 1}   ${l.short}`, 3.3, { px: 62, cw: 1140, al: 'left' }); t.position.set(0, -0.03, D / 2 + 0.07); g.add(t); return { g, nm, k };
  });
  const k = fl.map((f) => f.k), Z = 0.62;
  /* 1 servers and accelerators */
  for (let i = 0; i < 5; i++) { const x = -1.45 + i * 0.36; s.add(rb(0.3, 0.36, 0.6, 0.02), 'mid', x, 0.18, Z, k[0]); for (let j = 0; j < 3; j++) s.add(rb(0.22, 0.022, 0.01, 0.004), 'glow', x, 0.09 + j * 0.095, Z + 0.302, k[0]); }
  for (let i = 0; i < 3; i++) { s.add(rb(0.42, 0.04, 0.52, 0.012), 'board', 0.55 + i * 0.5, 0.03, Z, k[0]); s.add(rb(0.24, 0.06, 0.24, 0.012), 'light', 0.55 + i * 0.5, 0.08, Z, k[0]); s.add(rb(0.12, 0.02, 0.12, 0.005), 'glow', 0.55 + i * 0.5, 0.115, Z, k[0]); }
  /* 2 virtual machines cut from one host */
  for (let i = 0; i < 6; i++) { const w = i < 2 ? 0.62 : 0.36, x = [-1.4, -0.66, -0.02, 0.46, 0.94, 1.42][i]; s.add(rb(w, 0.34, 0.6, 0.04), 'glass', x, 0.18, Z, k[1]); s.add(rb(w * 0.55, 0.15, 0.3, 0.03), i % 3 === 1 ? 'mint' : 'teal', x, 0.12, Z, k[1]); }
  /* 3 a scheduled grid: some slots are running */
  const cells = []; for (let i = 0; i < 24; i++) { const m = new T.MeshStandardMaterial({ color: 0x0d3a40, emissive: MINT.clone(), emissiveIntensity: 0, roughness: 0.4 }); s.add(rb(0.22, 0.13, 0.22, 0.03), m, -1.54 + (i % 12) * 0.28, 0.08, Z - 0.14 + Math.floor(i / 12) * 0.28, k[2]); cells.push(m); }
  /* 4 traffic, state and background work round one gateway */
  s.add(rb(0.5, 0.3, 0.5, 0.05), 'teal', 0, 0.16, Z, k[3]); for (const x of [-1.35, 1.35]) { for (let i = 0; i < 2; i++) { s.add(cyl(0.26, 0.13, 40), 'light', x, 0.08 + i * 0.17, Z, k[3]); s.add(cyl(0.245, 0.03, 40), 'glow', x, 0.155 + i * 0.17, Z, k[3]); } const p = [[x * 0.8, 0.16, Z], [x * 0.5, 0.2, Z], [x * 0.17, 0.16, Z]]; s.add(tube(p, 0.014), 'glow', 0, 0, 0, k[3]); tick.push(s.run(p, 2, 2.4, k[3], 0.04)); }
  /* 5 many sources become one body of data */
  [[-1.5, 0.35], [-1.5, 0.65], [-1.5, 0.95]].forEach(([x, z], i) => { s.add(rb(0.34, 0.16, 0.2, 0.03), ['light', 'mid', 'mint'][i], x, 0.09, z, k[4]); const p = [[x + 0.2, 0.1, z], [-0.5, 0.12, z], [0.1, 0.14, 0.65], [0.6, 0.14, 0.65]]; s.add(tube(p, 0.012), 'glow', 0, 0, 0, k[4]); tick.push(s.run(p, 2, 3 + i * 0.4, k[4], 0.04)); });
  s.add(cyl(0.44, 0.2, 48), 'teal', 1.08, 0.11, 0.65, k[4]); s.add(cyl(0.44, 0.03, 48), 'glow', 1.08, 0.225, 0.65, k[4]); s.add(cyl(0.44, 0.1, 48), 'light', 1.08, 0.29, 0.65, k[4]);
  /* 6 versions of a model, the last one released */
  for (let i = 0; i < 5; i++) { const x = -1.44 + i * 0.72, h = 0.1 + i * 0.055; s.add(rb(0.5, h, 0.5, 0.04), i === 4 ? 'pk' : i % 2 ? 'light' : 'teal', x, h / 2 + 0.01, Z, k[5]); if (i < 4) s.add(rb(0.24, 0.014, 0.02, 0.005), 'glow', x + 0.36, 0.06, Z, k[5]); }
  /* 7 tokens streaming off the accelerators */
  for (let i = 0; i < 4; i++) { const z = 0.3 + i * 0.22; s.add(rb(0.5, 0.12, 0.17, 0.02), i % 2 ? 'light' : 'teal', -1.4, 0.07, z, k[6]); const p = [[-1.12, 0.08, z], [0, 0.08, z], [1.62, 0.08, z]]; s.add(tube(p, 0.007), 'teal', 0, 0, 0, k[6]); tick.push(s.run(p, 6, 2.6 + i * 0.35, k[6], 0.035)); }
  /* 8 applications, and an agent waiting for approval */
  for (let i = 0; i < 4; i++) { const x = -1.35 + i * 0.9, a = s.grp(x, 0.3, Z - 0.1, k[7]); a.rotation.x = -0.24; s.add(rb(0.78, 0.54, 0.05, 0.025), i === 3 ? 'teal' : 'light', 0, 0, 0, a); s.add(faceGeo(0.73, 0.49, 0.04), new T.MeshBasicMaterial({ toneMapped: false, map: canvasTex(380, 256, step(...[['app-window', 'Web app'], ['code', 'API'], ['chat-circle', 'Assistant'], ['robot', 'Agent', '', 1]][i])) }), 0, 0, 0.028, a); }
  /* the two shared services */
  const side = [-1, 1].map((d) => { const g = s.grp(d * 3.1), nm = neon(), a = s.add(rb(0.12, 5.1, 2.7, 0.05), 'frost', 0, 0, 0, g); a.renderOrder = 3; const n = s.add(neonGeo(5.12, 2.72, 0.08, 0.014), nm, d * -0.07, 0, 0, g); n.rotation.z = PI / 2;
    const l = s.text(d < 0 ? 'Atlas Control' : 'Atlas Assurance', 2.2, { px: 78, cw: 720 }); l.position.set(0, 2.86, 0); l.rotation.y = 0.45; g.add(l); return { g, nm, l, d }; });
  const ports = [0, 1].map((q) => fl.map((_, i) => { const d = q ? 1 : -1, o = s.add(new T.SphereGeometry(0.06, 16, 12), 'pk'), m = neon(), w = s.add(rb(1.12, 0.02, 0.02, 0.007), m); return { o, w, m, d, i }; })).flat();
  s.draw = (t, e, hot) => {
    const E = smooth((s.step + 1.35) / 1.1), y = (i) => lerp(-1.85 + i * 0.44, -2.42 + i * 0.65, E);
    fl.forEach(({ g, nm, k: kit }, i) => { const p = i >> 1, low2 = i % 2 === 0; g.position.set(0, y(i), hot[p] * (low2 ? 1.5 : 0.75)); glowTo(nm, 0.35 + 0.25 * e[p] + 0.8 * hot[p]); kit.visible = e[p] > 0.01; kit.scale.set(1, max(0.001, e[p]), 1); });
    cells.forEach((m, i) => { m.emissiveIntensity = 0.12 + 0.95 * smooth(0.5 + 1.4 * sin(t * 0.9 + i * 1.9)); });
    side.forEach(({ g, nm, l, d }, i) => { const x = smooth(e[4 + i] * 1.2); g.visible = x > 0.01; g.position.x = d * (3.1 + (1 - x) * 2.6); glowTo(nm, 0.45 + 0.8 * hot[4 + i]); l.material.opacity = x; });
    ports.forEach(({ o, w, m, d, i }) => { const x = smooth((e[d < 0 ? 4 : 5] - 0.6) / 0.4), c = cyc(t, 2.4, i * 0.13), a = d < 0 ? -3 + c * 1.1 : 1.9 + c * 1.1; o.visible = w.visible = x > 0.01; o.position.set(a, y(i) + 0.05, 0.5); o.scale.setScalar(max(0.001, x * sin(PI * c))); w.position.set(d * 2.46, y(i) + 0.05, 0.5); w.scale.x = max(0.001, x); glowTo(m, 0.35 + 0.5 * hot[d < 0 ? 4 : 5]); });
    tick.forEach((f) => f(t));
  };
  return s;
}

/* 2. A five-floor service tower. One workload climbs it and the support model goes with it. */
function operations(low) {
  const s = new Shot({ az: [0.62, 0.3], el: [0.34, 0.27], r: [15.6, 15.2], y: 0.35 }, 5, low), Y = (i) => -2.5 + i * 1.3, W = 5, D = 2.9;
  const decks = [0, 1, 2, 3, 4].map((i) => { const d = s.sheet(W, 0.07, D, 0.2, 0, 0, 0, undefined, i ? 'frost' : 'dark'); d.kit = s.grp(0, 0.1, 0, d.g); s.parts[i].g = d.g; s.parts[i].anchor = V(1.7, 0.35, 0.9); return d; });
  const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => s.add(cyl(0.025, 1, 12), 'light', a * (W / 2 - 0.16), 0, b * (D / 2 - 0.16)));
  const k = decks.map((d) => d.kit), tick = [];
  /* site, GPU fleet, storage */
  for (let i = 0; i < 6; i++) { const x = -2 + i * 0.42; s.add(rb(0.34, 0.84, 0.6, 0.02), 'mid', x, 0.42, -0.5, k[0]); for (let j = 0; j < 6; j++) s.add(rb(0.26, 0.025, 0.01, 0.004), 'glow', x, 0.12 + j * 0.125, -0.195, k[0]); }
  for (let i = 0; i < 3; i++) { s.add(rb(0.66, 0.05, 0.5, 0.015), 'board', -1.75 + i * 0.82, 0.03, 0.62, k[0]); s.add(rb(0.34, 0.06, 0.34, 0.015), 'light', -1.75 + i * 0.82, 0.085, 0.62, k[0]); s.add(rb(0.18, 0.02, 0.18, 0.005), 'glow', -1.75 + i * 0.82, 0.12, 0.62, k[0]); }
  for (let i = 0; i < 3; i++) s.add(cyl(0.34, 0.16, 40), i === 1 ? 'mint' : 'light', 1.5, 0.09 + i * 0.21, -0.35, k[0]);
  /* paths, firewall, edge */
  const hub = [[-1.9, -0.6], [-1.9, 0.65], [-0.75, 0], [1.35, -0.7], [1.9, 0], [1.35, 0.75]]; hub.forEach(([x, z], i) => { s.add(cyl(0.2, 0.14, 32), i === 2 ? 'teal' : 'light', x, 0.08, z, k[1]); s.add(cyl(0.09, 0.02, 24), 'glow', x, 0.16, z, k[1]); });
  [[0, 2], [1, 2], [2, 3], [2, 4], [2, 5]].forEach(([a, b], i) => { const p = [[hub[a][0], 0.14, hub[a][1]], [(hub[a][0] + hub[b][0]) / 2, 0.24, (hub[a][1] + hub[b][1]) / 2], [hub[b][0], 0.14, hub[b][1]]]; s.add(tube(p, 0.014), 'glow', 0, 0, 0, k[1]); tick.push(s.run(p, 2, 2.6 + i * 0.3, k[1], 0.045)); });
  const wall = s.add(rb(0.05, 0.85, 1.9, 0.02), 'frost', 0.35, 0.43, 0, k[1]); wall.renderOrder = 3; const wn = neon(); const wf = s.add(neonGeo(0.85, 1.9, 0.04, 0.012), wn, 0.38, 0.43, 0, k[1]); wf.rotation.z = PI / 2;
  /* clusters, databases, pipeline */
  for (let i = 0; i < 12; i++) s.add(rb(0.2, 0.02, 0.2, 0.006), 'glow', -1.95 + (i % 4) * 0.44, 0.275, -0.7 + Math.floor(i / 4) * 0.46, k[2]);
  for (let i = 0; i < 12; i++) s.add(rb(0.36, 0.26, 0.36, 0.03), i % 5 === 1 ? 'light' : 'teal', -1.95 + (i % 4) * 0.44, 0.14, -0.7 + Math.floor(i / 4) * 0.46, k[2]);
  [0.75, 1.6].forEach((x, q) => { for (let i = 0; i < 3; i++) { s.add(cyl(0.3, 0.17, 40), 'light', x, 0.1 + i * 0.22, -0.45, k[2]); s.add(cyl(0.285, 0.04, 40), 'glow', x, 0.2 + i * 0.22, -0.45, k[2]); } });
  const pipe = [[-0.1, 0.2, 0.7], [0.8, 0.2, 0.7], [2.1, 0.2, 0.7]]; s.add(tube(pipe, 0.075), 'glass', 0, 0, 0, k[2]); tick.push(s.run(pipe, 4, 3, k[2], 0.055));
  /* keys, monitoring rings, guarded sides */
  s.add(rb(0.44, 0.44, 0.44, 0.05), 'teal', 0, 0.36, 0, k[3]); const ring = [0.62, 0.86].map((r, i) => { const o = s.add(new T.TorusGeometry(r, 0.016, 10, 90), i ? 'light' : 'glow', 0, 0.38, 0, k[3]); o.rotation.x = PI / 2; return o; });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4, o = s.add(rb(0.62, 0.72, 0.05, 0.02), 'light', cos(a) * 1.75, 0.38, sin(a) * 0.95, k[3]); o.rotation.y = a > PI ? 0 : 0; s.add(rb(0.4, 0.03, 0.01, 0.004), 'glow', cos(a) * 1.75, 0.5, sin(a) * 0.95 + 0.03, k[3]); s.add(rb(0.26, 0.03, 0.01, 0.004), 'glow', cos(a) * 1.75, 0.38, sin(a) * 0.95 + 0.03, k[3]); }
  /* the live service and its protected copies */
  for (let i = 0; i < 4; i++) s.add(rb(0.95, 0.14, 0.95, 0.03), i % 2 ? 'teal' : 'light', -1.5, 0.09 + i * 0.18, 0, k[4]);
  const copies = [0, 1, 2].map((q) => { const g = s.grp(0.15 + q * 0.85, 0, 0, k[4]); for (let i = 0; i < 4; i++) s.add(rb(0.62, 0.14, 0.95, 0.03), 'glass', 0, 0.09 + i * 0.18, 0, g); const nm = neon(); s.add(neonGeo(0.64, 0.97, 0.04, 0.01), nm, 0, 0.72, 0, g); return { g, nm }; });
  const arc = [[1.85, 0.85, 0], [0.6, 1.12, 0], [-1.5, 0.85, 0]]; s.add(tube(arc, 0.012), 'glow', 0, 0, 0, k[4]); tick.push(s.run(arc, 2, 2.8, k[4]));
  /* the workload and its rail */
  const rx = W / 2 + 0.42, rail = s.add(rb(0.03, 1, 0.03, 0.01), 'light', rx, 0, 0.9), lit = s.add(rb(0.05, 1, 0.05, 0.01), 'pk', rx, 0, 0.9), box = s.grp(rx, 0, 0.9); s.add(rb(0.46, 0.46, 0.46, 0.06), 'frost', 0, 0, 0, box); s.add(rb(0.25, 0.25, 0.25, 0.04), 'pk', 0, 0, 0, box); let by = Y(0);
  s.draw = (t, e, hot, act) => {
    const E = smooth((s.step + 1.35) / 1.1); decks.forEach(({ g, nm, kit }, i) => { g.position.y = lerp(-1 + i * 0.2, Y(i), E); glowTo(nm, 0.4 + hot[i] * 1); kit.visible = e[i] > 0.01; kit.scale.set(1, max(0.001, e[i]), 1); });
    const h = lerp(1.1, 5.35, E), b = lerp(-1.1, Y(0), E); posts.forEach((p) => { p.scale.y = h; p.position.y = b + h / 2; });
    const go = Y(act >= 0 ? act : s.step < 0 ? 0 : 4) + 0.42; by += (go - by) * 0.07; if (!s.moved && s.step > 90) by = go; box.position.y = by; box.rotation.y = t * 0.5; box.visible = rail.visible = lit.visible = E > 0.9; rail.scale.y = 5.7; rail.position.y = 0.35; const l = max(0.01, by + 2.5); lit.scale.y = l; lit.position.y = -2.5 + l / 2;
    ring[0].rotation.y = t * 0.6; ring[1].rotation.y = -t * 0.4; ring.forEach((o) => { o.rotation.x = PI / 2 + sin(t * 0.7) * 0.22; }); copies.forEach(({ nm }, i) => glowTo(nm, 0.4 + 0.7 * max(0, sin(t * 1.4 - i)))); glowTo(wn, 0.6 + hot[1] * 0.6); tick.forEach((f) => f(t));
  };
  return s;
}

/* 3. Four gates round one stream. The upper half of each is a platform control, the lower half an operations team. */
function security(low) {
  const s = new Shot({ az: [0.98, 0.7], el: [0.2, 0.25], r: [15.8, 15.8], y: 0, wide: 1.1 }, 5, low), X = [-3.15, -1.05, 1.05, 3.15];
  const half = (r0, r1, a0, a1, d) => { const sh = new T.Shape(); sh.absarc(0, 0, r1, a0, a1, false); sh.absarc(0, 0, r0, a1, a0, true); const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 72 }); g.translate(0, 0, -d / 2); g.rotateY(PI / 2); return g; };
  const line = (r, a0, a1) => { const g = new T.TorusGeometry(r, 0.016, 8, 90, a1 - a0); g.rotateZ(a0); g.rotateY(PI / 2); return g; };
  const up = half(1.5, 1.92, 0.05, PI - 0.05, 0.42), dn = half(1.5, 1.92, PI + 0.05, 2 * PI - 0.05, 0.42), lu = line(1.47, 0.05, PI - 0.05), ld = line(1.47, PI + 0.05, 2 * PI - 0.05), notch = rb(0.46, 0.07, 0.02, 0.01);
  s.base(8.9, 3.6, -2.62, 0.3);
  const gates = X.map((x, i) => {
    const g = s.grp(x), a = s.grp(0, 0, 0, g), b = s.grp(0, 0, 0, g), na = neon(), nb = neon(); s.add(up, 'teal', 0, 0, 0, a); s.add(lu, na, 0, 0, 0, a); s.add(dn, 'light', 0, 0, 0, b); s.add(ld, nb, 0, 0, 0, b);
    for (let q = 1; q < 6; q++) { const w = PI * q / 6; const o = s.add(notch, 'dark', 0, sin(w) * 1.935, cos(w) * 1.935, a); o.rotation.x = -(w - PI / 2); const o2 = s.add(notch, 'dark', 0, -sin(w) * 1.935, cos(w) * 1.935, b); o2.rotation.x = w - PI / 2; }
    const ic = s.glyph(['fingerprint', 'network', 'siren', 'seal-check'][i], 0.62); ic.position.set(0, 2.42, 0); ic.rotation.y = 0.8; a.add(ic); s.parts[i].g = g; s.parts[i].anchor = V(0, 1.75, 0.9); return { g, a, b, na, nb, ic };
  });
  s.add(rb(9.4, 0.03, 0.03, 0.01), 'pk'); const beams = [0, 1, 2, 3].map((i) => { const a = i * PI / 2 + 0.6, r = 0.55, p = [[-4.7, cos(a) * r, sin(a) * r], [0, cos(a) * r, sin(a) * r], [4.7, cos(a) * r, sin(a) * r]]; s.add(tube(p, 0.008), 'glow'); return s.run(p, 5, 7 + i, s.g, 0.035); });
  const box = s.grp(); s.add(rb(0.74, 0.74, 0.74, 0.08), 'frost', 0, 0, 0, box); s.add(rb(0.4, 0.4, 0.4, 0.05), 'pk', 0, 0, 0, box); let bx = -4.2;
  /* the customer's boundary encloses all of it */
  const fr = s.grp(), fm = neon(), bw = 8.7, bh = 5.2, bd = 4.4, r = 0.035; [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { s.add(rb(bw, r, r, 0.012), fm, 0, a * bh / 2, b * bd / 2, fr); s.add(rb(r, bh, r, 0.012), fm, a * bw / 2, 0, b * bd / 2, fr); s.add(rb(r, r, bd, 0.012), fm, a * bw / 2, b * bh / 2, 0, fr); }); fr.position.y = 0.06; s.parts[4].anchor = V(-bw / 2, bh / 2, bd / 2);
  s.draw = (t, e, hot, act) => {
    gates.forEach(({ g, a, b, na, nb, ic }, i) => { const x = smooth(e[i] * 1.2), arr = 0.35 + 0.65 * smooth((s.step + 1.6 - i * 0.12) / 0.8), gap = 0.03 + (1 - arr) * 1.6 + hot[i] * 0.16; a.position.y = gap; b.position.y = -gap; g.visible = arr > 0.36; a.rotation.x = (1 - arr) * 0.9; b.rotation.x = (1 - arr) * 0.9; glowTo(na, 0.25 + x * 0.45 + hot[i] * 0.9); glowTo(nb, 0.25 + x * 0.45 + hot[i] * 0.9, PALE); ic.material.opacity = x * (0.55 + 0.45 * hot[i]); });
    const go = act >= 0 && act < 4 ? X[act] : s.step < 0 ? -4.2 : 4.2; bx += (go - bx) * 0.06; if (s.step > 90 && act < 0) bx = go; box.position.x = bx; box.rotation.set(t * 0.3, t * 0.45, 0); beams.forEach((f) => f(t));
    fr.visible = e[4] > 0.01; fr.scale.setScalar(1.35 - 0.35 * e[4]); glowTo(fm, (0.5 + 0.7 * hot[4]) * e[4], PALE);
  };
  return s;
}

/* 4. Six steps up. One application gains substance at each: outline, data, assembly, proof, live service, next release. */
function engineering(low) {
  const s = new Shot({ az: [-0.5, -0.12], el: [0.27, 0.24], r: [16, 15.8], y: 0.1 }, 7, low), P = 1.46, X = (i) => (i - 2.5) * P, FL = -2.9, Y = (i) => -1.95 + i * 0.44, Z = 1.9;
  const nms = [], obj = [], S = 0.8;
  for (let i = 0; i < 6; i++) {
    const h = Y(i) - FL, nm = neon(); s.add(rb(P - 0.05, h, Z, 0.03), 'slab', X(i), FL + h / 2, 0); s.add(neonGeo(P - 0.06, Z - 0.02, 0.04, 0.012), nm, X(i), Y(i) + 0.005, 0); nms.push(nm);
    const l = s.text(`0${i + 1}`, 1.1, { px: 78, cw: 160 }); l.position.set(X(i), Y(i) - 0.42, Z / 2 + 0.012); s.g.add(l); const g = s.grp(X(i), Y(i) + 0.62, 0); obj.push(g); s.parts[i].g = g; s.parts[i].anchor = V(0.56, 0.56, 0);
  }
  const CW = 1.08, CH = 0.92, bar = (g, k, x, y, w, h, z = 0) => s.add(rb(w, h, 0.02, 0.008), k, x, y, z, g);
  /* 1 the outline of a screen that does not exist yet */
  for (const v of [-1, 1]) { bar(obj[0], 'pk', 0, v * CH / 2, CW, 0.02); bar(obj[0], 'pk', v * CW / 2, 0, 0.02, CH); } bar(obj[0], 'glow', 0, 0.25, CW, 0.01); bar(obj[0], 'glow', 0.14, 0.09, 0.66, 0.01); bar(obj[0], 'glow', 0.14, -0.06, 0.66, 0.01); bar(obj[0], 'glow', -0.14, -0.2, 0.66, 0.01); bar(obj[0], 'glow', -0.14, -0.33, 0.66, 0.01);
  /* 2 loose records settle into rows */
  const dots = new T.InstancedMesh(rb(0.1, 0.07, 0.04, 0.012), s.m('mint'), 64), o3 = new T.Object3D(), seed = Array.from({ length: 64 }, (_, i) => [sin(i * 12.9) * 0.75, 0.25 + cos(i * 7.7) * 0.6, sin(i * 4.1 + 2) * 0.75]); dots.castShadow = true; dots.frustumCulled = false; obj[1].add(dots);
  /* 3 the pieces of the screen slot together */
  s.add(cardGeo(CW, CH, 0.06), 'dark', 0, 0, -0.06, obj[2]); const TILE = [[0, 0.35, 0.96, 0.12, 'light'], [0.17, 0.17, 0.62, 0.15, 'teal'], [-0.17, -0.03, 0.62, 0.15, 'mid'], [0.17, -0.22, 0.62, 0.13, 'teal'], [0, -0.38, 0.96, 0.09, 'mint']], blocks = TILE.map(([x, y, w, h, k]) => s.add(rb(w, h, 0.05, 0.02), k, x, y, 0, obj[2]));
  /* 4 to 6 the finished application: tested, live, then released again */
  const app = (g, tag, ic, body, w = 1) => { const c = s.grp(0, 0, 0, g); s.add(cardGeo(CW * w, CH * w, 0.09), body, 0, 0, 0, c); s.add(faceGeo(CW * w - 0.05, CH * w - 0.05, 0.06), new T.MeshBasicMaterial({ toneMapped: false, map: canvasTex(460, 392, mini(tag, ic)) }), 0, 0, 0.018, c); return c; };
  app(obj[3], 'Checking', 'flask', 'light'); const scan = s.grp(0, 0, 0, obj[3]), sn = neon(); s.add(neonGeo(1.24, 0.34, 0.06, 0.016), sn, 0, 0, 0, scan);
  app(obj[4], 'Live', 'pulse', 'teal'); const waves = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: MINT.clone(), transparent: true, depthWrite: false }), o = s.add(neonGeo(1, 1, 0.12, 0.01), m, 0, -0.58, 0, obj[4]); return { o, m }; });
  const nw = app(obj[5], 'New release', 'rocket-launch', 'mint', 0.92), loop = s.add(new T.TorusGeometry(0.76, 0.014, 10, 110), 'glow', 0, 0, 0, obj[5]), orb = [0, 1].map(() => s.add(new T.SphereGeometry(0.05, 16, 12), 'pk', 0, 0, 0, obj[5]));
  const gates = [0, 1, 2, 3, 4].map((i) => { const g = s.grp((X(i) + X(i + 1)) / 2, Y(i + 1), 0), m = neon(); [-1, 1].forEach((b) => s.add(rb(0.04, 1.42, 0.04, 0.012), m, 0, 0.71, b * 0.88, g)); s.add(rb(0.04, 0.04, 1.8, 0.012), m, 0, 1.42, 0, g); const pl = s.add(rb(0.015, 1.4, 1.74, 0.005), 'glass', 0, 0.7, 0, g); pl.castShadow = false; return { g, m }; }); s.parts[6].g = gates[4].g; s.parts[6].anchor = V(0, 1.42, 0.88);
  s.draw = (t, e, hot) => {
    obj.forEach((g, i) => { grow(g, e[i]); g.rotation.y = -0.2 + sin(t * 0.5 + i * 0.7) * 0.07; glowTo(nms[i], 0.22 + 0.4 * e[i] + 0.8 * hot[i]); });
    const q = smooth(e[1] * 1.6 - 0.55); if (e[1] > 0.01 && q !== s.q) { s.q = q; for (let i = 0; i < 64; i++) { const a = seed[i]; o3.position.set(lerp(a[0], ((i % 8) - 3.5) * 0.132, q), lerp(a[1], ((i >> 3) - 3.5) * 0.112, q), lerp(a[2], 0, q)); o3.rotation.set(a[0] * 3 * (1 - q), a[2] * 3 * (1 - q), 0); o3.updateMatrix(); dots.setMatrixAt(i, o3.matrix); } dots.instanceMatrix.needsUpdate = true; }
    blocks.forEach((b, i) => { b.position.z = 0.03 + (1 - e[2]) * (0.5 + i * 0.22) + (i === 3 ? 0.06 + 0.06 * sin(t * 1.2) : 0); });
    scan.position.y = sin(t * 1.1) * 0.46; glowTo(sn, 1.1); waves.forEach(({ o, m }, i) => { const c = cyc(t, 3, i / 3); o.scale.setScalar(0.8 + c * 0.75); m.opacity = (1 - c) * e[4]; });
    loop.position.z = -0.12; orb.forEach((o, i) => { const a = t * 1.1 + i * PI; o.position.set(cos(a) * 0.76, sin(a) * 0.76, -0.12); }); nw.position.z = 0.05 * sin(t * 1.1);
    gates.forEach(({ g, m }, i) => { const x = smooth(e[6] * 1.7 - i * 0.14); g.visible = x > 0.01; g.scale.y = max(0.001, x); glowTo(m, 0.5 + 0.7 * hot[6], PALE); });
  };
  return s;
}

/* shortened from the responsibilities table */
const WHO = [[['Executes', 'lifecycle'], ['Operates', 'systems'], ['Sets access', 'and capacity']], [['Surfaces', 'alerts'], ['Responds', 'and restores'], ['Approves', 'risk decisions']], [['Shows', 'status'], ['Investigates', 'and restores'], ['Approves', 'failover']], [['Controls', 'tool access'], ['Operates', 'the AI service'], ['Approves', 'release']]];
/* 5. Three owners stand side by side and every activity passes through all of them */
function delivery(low) {
  const s = new Shot({ az: [0.86, 0.6], el: [0.24, 0.2], r: [16, 15.8], y: 0.25, drop: 1 }, 4, low), X = [-2.95, 0, 2.95], Y = (i) => 1.5 - i * 1.15;
  s.base(8.9, 3.6, -2.75, 0.3);
  const walls = X.map((x, i) => { const g = s.grp(x), a = s.add(rb(0.12, 4.7, 3, 0.05), 'frost', 0, -0.3, 0, g), nm = neon(), n = s.add(neonGeo(4.72, 3.02, 0.08, 0.014), nm, 0.07, -0.3, 0, g); n.rotation.z = PI / 2; a.renderOrder = 2 + i; const l = s.text(DELIVERY.keys[i], 2.5, { px: 74, cw: 760 }); l.position.set(0, 2.42, 0); l.rotation.y = 0.72; g.add(l); return { g, nm, l }; });
  const rows = [0, 1, 2, 3].map((i) => { const g = s.grp(0, Y(i), 0), m = neon(), beam = s.add(rb(9, 0.03, 0.03, 0.01), m, 0, -0.42, 0, g); const cells = X.map((x, j) => { const c = s.grp(x, 0, 0, g); s.add(rb(0.26, 0.66, 2.3, 0.05), ['teal', 'light', 'mint'][j], 0, 0, 0, c); const nm = neon(); const e = s.add(neonGeo(0.68, 2.32, 0.06, 0.013), nm, 0.145, 0, 0, c); e.rotation.z = PI / 2; const ic = s.glyph([['stack', 'gear-six', 'sliders-horizontal'], ['bell', 'wrench', 'user-check'], ['pulse', 'clock-counter-clockwise', 'seal-check'], ['lock-key', 'brain', 'rocket-launch']][i][j], 0.44); ic.rotation.y = PI / 2; ic.position.set(0.15, 0, 0.8); if (j) ic.material.color.setHex(0x07343a); c.add(ic); WHO[i][j].forEach((w, q) => { const l = s.text(w, 1.6, { px: 74, cw: 660, al: 'left', col: j ? '#07343a' : '#fff' }); l.rotation.y = PI / 2; l.position.set(0.15, 0.1 - q * 0.23, -0.32); c.add(l); }); return { c, nm }; }); s.parts[i].g = g; s.parts[i].anchor = null; return { g, m, beam, cells, run: s.run([[-4.5, -0.42, 0], [0, -0.42, 0], [4.5, -0.42, 0]], 3, 5.5, g, 0.06) }; });
  const link = [-4.5, 4.5].map((x) => { const m = neon(); return { o: s.add(rb(0.05, 3.5, 0.05, 0.015), m, x, Y(1.5) - 0.42, 0), m }; });
  s.draw = (t, e, hot) => {
    const A = [0, 1, 2].map((i) => smooth((s.step + 1.5 - i * 0.22) / 0.8)); walls.forEach(({ g, nm, l }, i) => { g.visible = A[i] > 0.01; g.position.y = -(1 - A[i]) * 1.6; g.scale.y = max(0.001, A[i]); glowTo(nm, 0.55 * A[i]); l.material.opacity = A[i]; });
    rows.forEach(({ g, m, beam, cells, run }, i) => { g.visible = e[i] > 0.01; beam.scale.x = max(0.001, e[i]); glowTo(m, 0.5 + hot[i] * 0.8, PALE); cells.forEach(({ c, nm }, j) => { const x = smooth(e[i] * 1.8 - j * 0.35); c.visible = x > 0.01; c.scale.set(1, x, x); c.position.x = X[j] + hot[i] * 0.12; glowTo(nm, 0.35 + hot[i] * 1.1, PALE); }); run(t + i); });
    const L = smooth((s.step - 3.4) / 0.6); link.forEach(({ o, m }) => { o.visible = L > 0.01; o.scale.y = max(0.001, L); glowTo(m, 1, PALE); });
  };
  return s;
}

export const buildModel = (low, mark) => [pillars(low, mark), software(low), operations(low), security(low), engineering(low), delivery(low)];
