// Eight exploding diagrams, one per Atlas layer. Part order must match src/content.js.
import * as T from 'three';
import { Stage, V, rb, cyl, tube, pcb, screenMesh, canvasTex } from './kit.js';

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const grid = (nx, nz, sx, sz, y = 0) => range(nx * nz, (i) => [((i % nx) - (nx - 1) / 2) * sx, y, (Math.floor(i / nx) - (nz - 1) / 2) * sz]);

/* 01. A GPU server */
function server() {
  const s = new Stage({ az: [0.75, 0.2], el: [0.42, 0.62], r: [14.5, 14.5], y: 0.3 });
  const b = s.base();
  b.add(rb(6.6, 0.1, 3.9), 'dark', 0, -1.3, 0);
  b.add(rb(6.6, 0.95, 0.07), 'mid', 0, -0.85, 1.92); b.add(rb(6.6, 0.95, 0.07), 'mid', 0, -0.85, -1.92);
  const board = b.add(rb(5, 0.06, 3.6), 'board', 0.6, -1.2, 0); board.material.map = pcb(); board.material.color.set(0xffffff); board.material.userData.color.set(0xffffff);
  [-1.05, 1.05].forEach((z) => { b.add(rb(0.75, 0.12, 0.75), 'mid', -1.0, -1.12, z); b.add(rb(0.62, 0.1, 0.62), 'light', -1.0, -1.02, z); });
  b.inst(rb(0.05, 0.34, 0.72, 0.01), 'teal', [-1.05, 1.05].flatMap((z) => [-1.62, -1.5, -0.52, -0.4].map((x) => [x, -1.0, z])));
  const fans = range(5, (i) => {
    const f = b.group(-2.2, -0.85, -1.48 + i * 0.74);
    b.into(f, () => { b.add(rb(0.22, 0.72, 0.68), 'dark'); b.add(new T.TorusGeometry(0.29, 0.02, 8, 36), 'light', -0.12, 0, 0, 0, Math.PI / 2); });
    const r = new T.Group(); r.position.x = -0.13; f.add(r);
    b.into(r, () => range(7, (k) => { const a = k / 7 * 6.283; b.add(rb(0.02, 0.24, 0.1, 0.008), 'mid', 0, Math.cos(a) * 0.15, Math.sin(a) * 0.15, -a, 0.5, 0); }));
    return r;
  });
  const lid = s.base(V(0, -0.33, 0), V(0, 3.0, 0), 0); lid.glass(6.6, 0.07, 3.9);

  const gpu = s.part(V(1.0, -1.02, 0), V(1.0, 0.75, 0), V(0.65, 0.35, 0.45));
  range(8, (i) => {
    const m = gpu.group((i % 2 ? 0.62 : -0.62), 0, -1.35 + Math.floor(i / 2) * 0.9);
    gpu.into(m, () => { gpu.add(rb(1.12, 0.06, 0.78), 'board'); gpu.add(rb(1.02, 0.1, 0.68), 'mid', 0, 0.08, 0); gpu.inst(rb(0.025, 0.34, 0.66, 0.006), 'light', range(15, (k) => [-0.46 + k * 0.066, 0.29, 0])); gpu.add(rb(1.0, 0.03, 0.05, 0.01), 'glow', 0, 0.13, 0.35); });
    gpu.spread(m, (i % 2 ? 0.12 : -0.12), (i % 2) * 0.16, (Math.floor(i / 2) - 1.5) * 0.1);
  });
  const nic = s.part(V(2.85, -0.95, 0), V(4.0, -0.75, 0), V(0.2, 0.25, 0.5));
  range(4, (i) => { const z = -1.2 + i * 0.8; nic.add(rb(0.7, 0.42, 0.07), 'board', 0, 0, z); nic.add(rb(0.3, 0.26, 0.14), 'light', 0.38, 0, z); nic.add(rb(0.2, 0.2, 0.1), 'mid', -0.05, 0.02, z + 0.07); nic.add(tube([[0.5, 0, z], [1.1, 0, z], [1.5, -0.5, z * 0.6], [2.2, -0.75, z * 0.4]], 0.045), i % 2 ? 'glow' : 'teal'); });
  const dr = s.part(V(-2.85, -0.85, 0), V(-4.1, -0.7, 0), V(-0.3, 0.3, 0.5));
  range(8, (i) => { const m = dr.group(0, 0, -1.58 + i * 0.45); dr.into(m, () => { dr.add(rb(0.85, 0.66, 0.36), 'mid'); dr.add(rb(0.04, 0.6, 0.3), 'dark', -0.44, 0, 0); dr.add(rb(0.03, 0.05, 0.16, 0.01), 'glow', -0.47, 0.22, 0); }); dr.spread(m, (i % 2) * -0.35, 0, 0); });
  const sec = s.part(V(-1.0, -1.12, 0), V(-1.35, 0.95, 0.3), V(0, 0.2, 0));
  sec.add(rb(0.62, 0.1, 0.62), 'dark'); sec.add(rb(0.44, 0.05, 0.44), 'light', 0, 0.07, 0);
  sec.add(new T.TorusGeometry(0.09, 0.022, 10, 30, Math.PI), 'teal', 0, 0.11, -0.06, -Math.PI / 2, 0, 0); sec.add(rb(0.24, 0.03, 0.17, 0.01), 'teal', 0, 0.11, 0.04);
  sec.inst(rb(0.02, 0.05, 0.07, 0.005), 'light', range(7, (i) => [-0.24 + i * 0.08, -0.03, 0.34]).concat(range(7, (i) => [-0.24 + i * 0.08, -0.03, -0.34])));
  sec.glass(0.95, 0.95, 0.95, 0, 0.1, 0);
  s.tick = (t) => fans.forEach((f, i) => { f.rotation.x = t * 5 + i; });
  return s;
}

/* 02. One physical host becoming a cloud */
function cloud() {
  const s = new Stage({ az: [-0.75, -0.3], el: [0.34, 0.5], r: [14.5, 15.5], y: 0 });
  const bm = s.part(V(0, -1.4, 0), V(0, -1.4, 0), V(-1.6, 0.1, 1.35));
  range(3, (i) => { const y = -0.42 + i * 0.4; bm.add(rb(4.3, 0.34, 2.6), 'dark', 0, y, 0); bm.inst(rb(0.42, 0.2, 0.05, 0.01), 'mid', range(7, (k) => [-1.85 + k * 0.5, y, 1.31])); bm.inst(rb(0.06, 0.06, 0.05, 0.01), 'glow', [[1.72, y, 1.32], [1.86, y, 1.32]]); });
  const net = s.part(V(0, -0.8, 0), V(0, 0.15, 0), V(1.9, 0.05, 1.1));
  net.glass(4.3, 0.05, 2.6);
  const nodes = [[-1.9, -1], [-0.6, -1], [0.7, -1], [1.9, -1], [-1.9, 1], [-0.6, 1], [0.7, 1], [1.9, 1], [-1.25, 0], [0, 0], [1.3, 0]];
  net.inst(new T.SphereGeometry(0.085, 20, 14), 'mint', nodes.map(([x, z]) => [x, 0.09, z]));
  [[0, 8], [1, 8], [4, 8], [5, 8], [8, 9], [1, 9], [2, 9], [5, 9], [6, 9], [9, 10], [2, 10], [3, 10], [6, 10], [7, 10]].forEach(([a, b]) => net.add(tube([[nodes[a][0], 0.07, nodes[a][1]], [nodes[b][0], 0.07, nodes[b][1]]], 0.018, 2), 'glow'));
  const vm = s.part(V(0, -0.35, 0), V(0, 1.55, 0), V(1.35, 0.42, 0.65));
  const cores = grid(4, 2, 1.06, 1.24).map(([x, , z], i) => { const g = vm.group(x, 0, z); let c; vm.into(g, () => { vm.glass(0.82, 0.82, 0.82); c = vm.add(rb(0.36, 0.36, 0.36), i % 3 === 1 ? 'mint' : 'teal'); vm.add(rb(0.6, 0.03, 0.6), 'light', 0, -0.3, 0); }); vm.spread(g, x * 0.12, (i % 2) * 0.22, z * 0.2); return c; });
  const blk = s.part(V(-1, -1.4, 0), V(-3.5, -1.2, 1.0), V(0, 0.62, 0.3), { pop: 1 });
  blk.inst(rb(0.34, 0.34, 0.34), 'light', range(27, (i) => [((i % 3) - 1) * 0.4, (Math.floor(i / 9) - 1) * 0.4, (Math.floor(i / 3) % 3 - 1) * 0.4]).filter((_, i) => i % 5 !== 2));
  blk.inst(rb(0.34, 0.34, 0.34), 'teal', range(27, (i) => [((i % 3) - 1) * 0.4, (Math.floor(i / 9) - 1) * 0.4, (Math.floor(i / 3) % 3 - 1) * 0.4]).filter((_, i) => i % 5 === 2));
  const fo = s.part(V(1, -1.4, 0), V(3.6, -1.2, 0.6), V(0, 0.7, 0.2), { pop: 1 });
  range(4, (i) => { fo.add(rb(1.1, 0.82, 0.06), i === 3 ? 'teal' : 'light', -0.1, 0.05 - i * 0.05, -0.45 + i * 0.2, -0.12); fo.add(rb(0.42, 0.14, 0.06), i === 3 ? 'teal' : 'light', -0.42, 0.5 - i * 0.05, -0.5 + i * 0.2, -0.12); });
  fo.add(cyl(0.33, 0.62), 'mid', 0.75, -0.2, 0.55); fo.add(cyl(0.335, 0.05), 'glow', 0.75, -0.05, 0.55);
  const pf = s.part(V(0, -1.5, 0.5), V(0.2, -1.55, 2.9), V(0, 0.3, 0), { pop: 1 });
  pf.inst(rb(3.2, 0.14, 0.18), 'mid', range(5, (i) => [0, 0, -0.5 + i * 0.25]));
  const runs = pf.inst(rb(0.5, 0.05, 0.1, 0.02), 'glow', range(10, (i) => [0, 0.09, 0])), o = new T.Object3D();
  s.tick = (t) => { cores.forEach((c, i) => { c.rotation.y = t * 0.35 + i; }); range(10, (i) => { o.position.set(((t * 0.7 + i * 0.37 + (i % 5) * 0.21) % 1) * 2.7 - 1.35, 0.09, -0.5 + (i % 5) * 0.25); o.updateMatrix(); runs.setMatrixAt(i, o.matrix); }); runs.instanceMatrix.needsUpdate = true; };
  return s;
}

/* 03. Containers, accelerators and a job queue */
function container(p, k) {
  p.add(rb(1.7, 0.74, 0.76, 0.015), k);
  p.inst(rb(0.045, 0.62, 0.8, 0.008), k, range(15, (i) => [-0.74 + i * 0.106, 0, 0]));
  p.inst(rb(1.72, 0.05, 0.82, 0.01), 'mid', [[0, 0.36, 0], [0, -0.36, 0]]);
  p.add(rb(0.03, 0.6, 0.64), 'light', 0.86, 0, 0); p.inst(cyl(0.014, 0.6, 8), 'dark', [-0.2, -0.07, 0.07, 0.2].map((z) => [0.89, 0, z]));
}
function runtime() {
  const s = new Stage({ az: [0.55, 0.95], el: [0.36, 0.5], r: [14.5, 15], y: -0.1 });
  const b = s.base(); b.add(rb(7.2, 0.14, 4.6), 'dark', 0, -1.95, 0);
  b.inst(rb(7.0, 0.015, 0.02, 0.004), 'teal', range(9, (i) => [0, -1.87, -2 + i * 0.5]));
  const cr = s.part(V(-1.6, -1.45, -0.6), V(-1.7, -1.2, -0.6), V(0.4, 1.9, 0.6));
  range(8, (i) => { const g = cr.group((i % 2) * 1.78 - 0.89, Math.floor(i / 4) * 0.8, (Math.floor(i / 2) % 2) * 0.86 - 0.43); cr.into(g, () => container(cr, ['teal', 'light', 'mid', 'teal', 'light', 'teal', 'teal', 'mid'][i])); cr.spread(g, (i % 2 ? 0.14 : -0.14), Math.floor(i / 4) * 0.75, (Math.floor(i / 2) % 2 ? 0.2 : -0.2)); });
  const ac = s.part(V(2.1, -1.78, -0.9), V(2.2, 0.75, -0.9), V(0.7, 0.2, 0.6));
  ac.add(rb(2.5, 0.08, 2.0), 'board');
  grid(2, 2, 1.15, 0.92, 0.1).forEach(([x, y, z], i) => { ac.add(rb(0.95, 0.1, 0.76), 'mid', x, y, z); const n = [1, 4, 2, 7][i]; ac.inst(rb(0.84 / n - 0.03, 0.07, 0.64, 0.01), i % 2 ? 'glow' : 'light', range(n, (k) => [x - 0.42 + 0.84 / n * (k + 0.5), y + 0.08, z])); });
  const q = s.part(V(0.6, -1.75, 1.3), V(0.6, -1.5, 2.3), V(1.2, 0.55, 0));
  q.inst(rb(6, 0.07, 0.07), 'mid', [[0, 0, -0.32], [0, 0, 0.32]]); q.inst(cyl(0.05, 0.64, 14), 'light', range(20, (i) => [-2.85 + i * 0.3, 0, 0, Math.PI / 2]));
  const jobs = range(6, (i) => q.add(rb([0.5, 0.7, 0.42][i % 3], [0.42, 0.34, 0.56][i % 3], 0.5), ['mint', 'light', 'teal'][i % 3], 0, 0.07 + [0.21, 0.17, 0.28][i % 3], 0));
  const ra = s.part(V(2.2, -1.5, 0.4), V(3.4, -1.1, 0.75), V(0, 0.55, 0), { pop: 1 });
  ra.glass(0.95, 0.95, 0.95); ra.add(rb(0.52, 0.52, 0.52), 'light'); ra.add(cyl(0.17, 0.05), 'teal', 0, 0, 0.28, Math.PI / 2);
  ra.add(rb(0.05, 0.13, 0.03, 0.01), 'white', -0.045, -0.015, 0.315, 0, 0, 0.75); ra.add(rb(0.05, 0.22, 0.03, 0.01), 'white', 0.045, 0.02, 0.315, 0, 0, -0.6);
  s.tick = (t) => jobs.forEach((j, i) => { j.position.x = ((t * 0.32 + i * 0.95) % 5.7) - 2.85; });
  return s;
}

/* 04. One application and the services around it */
function services() {
  const s = new Stage({ az: [-0.45, 0.4], el: [0.14, 0.26], r: [14.5, 15.2], y: 0.1 });
  const b = s.base(); b.add(rb(4.1, 2.75, 0.12), 'dark', 0, 0.1, 0); b.put(screenMesh(b, 'app', 3.94, 2.6, 1024, 676), 0, 0.1, 0.066); b.add(rb(0.5, 0.7, 0.1), 'mid', 0, -1.55, -0.1); b.add(rb(1.8, 0.08, 1), 'mid', 0, -1.9, -0.1);
  const pop = { pop: 1 };
  const id = s.part(V(0, 0, -0.3), V(-3.25, 1.45, 0.5), V(0, 0.55, 0), pop);
  id.add(rb(1.0, 0.82, 0.36, 0.1), 'teal', 0, -0.25, 0); id.add(new T.TorusGeometry(0.31, 0.075, 16, 40, Math.PI), 'light', 0, 0.2, 0); id.inst(cyl(0.075, 0.2, 20), 'light', [[-0.31, 0.15, 0], [0.31, 0.15, 0]]); id.add(cyl(0.1, 0.05), 'white', 0, -0.18, 0.19, Math.PI / 2); id.add(rb(0.07, 0.24, 0.05, 0.01), 'white', 0, -0.32, 0.19);
  const db = s.part(V(0, 0, -0.3), V(-3.1, -1.05, 1.0), V(0, 0.75, 0), pop);
  range(3, (i) => { db.add(cyl(0.66, 0.34, 64), i === 1 ? 'light' : 'teal', 0, -0.42 + i * 0.44, 0); db.add(cyl(0.62, 0.06, 64), 'glow', 0, -0.21 + i * 0.44, 0); });
  const ad = s.part(V(0, 0.3, -0.3), V(0, 2.45, 0.1), V(0.3, 0.5, 0.2), pop);
  const globe = ad.group(); ad.into(globe, () => { ad.add(new T.SphereGeometry(0.5, 40, 28), 'teal'); [0, 1, 2].forEach((i) => ad.add(new T.TorusGeometry(0.515, 0.012, 8, 60), 'mint', 0, 0, 0, 0, i * 1.047, 0)); [-0.25, 0, 0.25].forEach((y) => ad.add(new T.TorusGeometry(Math.sqrt(0.265 - y * y), 0.012, 8, 60), 'mint', 0, y, 0, Math.PI / 2)); });
  [-1, 0, 1].forEach((i) => ad.add(tube([[i * 0.25, -0.5, 0], [i * 0.8, -0.72, 0], [i * 1.1, -0.98, 0]], 0.022), 'glow'));
  const no = s.part(V(0, 0, -0.3), V(3.25, 1.45, 0.4), V(0, 0.6, 0), pop);
  const bell = no.group(0, 0, 0); no.into(bell, () => { no.add(new T.LatheGeometry([[0, 0.45], [0.14, 0.43], [0.27, 0.3], [0.32, 0.05], [0.36, -0.18], [0.52, -0.34], [0.5, -0.4], [0, -0.4]].map(([x, y]) => new T.Vector2(x, y)), 48), 'light'); no.add(new T.SphereGeometry(0.12, 20, 14), 'mid', 0, -0.44, 0); no.add(new T.TorusGeometry(0.09, 0.03, 10, 24), 'light', 0, 0.5, 0); }); no.add(new T.SphereGeometry(0.15, 24, 16), 'glow', 0.4, 0.34, 0.2);
  const sj = s.part(V(0, 0, -0.3), V(3.3, -0.55, 0.9), V(0, 0.65, 0), pop);
  sj.add(cyl(0.64, 0.14, 64), 'mid', 0, 0, 0, Math.PI / 2); sj.add(cyl(0.56, 0.02, 64), 'white', 0, 0, 0.075, Math.PI / 2); sj.inst(rb(0.03, 0.1, 0.02, 0.005), 'dark', range(12, (i) => { const a = i / 12 * 6.283; return [Math.sin(a) * 0.46, Math.cos(a) * 0.46, 0.095, 0, 0, -a]; }));
  const hand = (l, w, k) => { const g = sj.group(0, 0, 0.11); sj.into(g, () => sj.add(rb(w, l, 0.02, 0.005), k, 0, l / 2 - 0.05, 0)); return g; }, hh = hand(0.3, 0.05, 'dark'), mh = hand(0.44, 0.035, 'teal');
  const mq = s.part(V(0, -0.5, -0.3), V(0.3, -1.45, 2.2), V(1.1, 0.35, 0), pop);
  const tb = mq.add(cyl(0.27, 3.6, 40), 'glass', 0, 0, 0, 0, 0, Math.PI / 2); tb.renderOrder = 3; [-1.8, 0, 1.8].forEach((x) => mq.add(new T.TorusGeometry(0.28, 0.035, 10, 40), 'light', x, 0, 0, 0, Math.PI / 2));
  const msg = range(6, (i) => { const g = mq.group(); mq.into(g, () => { mq.add(rb(0.36, 0.25, 0.08), i % 2 ? 'mint' : 'white'); mq.add(rb(0.2, 0.015, 0.02, 0.004), 'teal', -0.075, 0.03, 0.045, 0, 0, -0.6); mq.add(rb(0.2, 0.015, 0.02, 0.004), 'teal', 0.075, 0.03, 0.045, 0, 0, 0.6); }); return g; });
  s.tick = (t) => { globe.rotation.y = t * 0.3; bell.rotation.z = Math.sin(t * 2.2) * 0.12; mh.rotation.z = -t * 0.8; hh.rotation.z = -t * 0.8 / 12; msg.forEach((m, i) => { m.position.x = ((t * 0.28 + i * 0.6) % 3.6) - 1.8; }); };
  s.tick(0.7);
  return s;
}

/* 05. The lakehouse: sources in, products out */
function data() {
  const s = new Stage({ az: [0.35, -0.3], el: [0.3, 0.42], r: [14.8, 15.4], y: 0.1 });
  const o = new T.Object3D(), pop = { pop: 1 };
  const ing = s.part(V(-1.5, -0.8, 0), V(-2.4, -0.75, 0), V(-1.2, 0.45, 0.7));
  const lanes = [-0.75, 0, 0.75]; lanes.forEach((z, i) => { const p = ing.add(cyl(0.17, 2.6, 28), 'glass', -0.6, [0.3, 0, -0.3][i], z, 0, 0, Math.PI / 2); p.renderOrder = 3; ing.add(new T.TorusGeometry(0.18, 0.03, 8, 32), 'light', -1.9, [0.3, 0, -0.3][i], z, 0, Math.PI / 2); ing.add(new T.TorusGeometry(0.18, 0.03, 8, 32), 'light', 0.7, [0.3, 0, -0.3][i], z, 0, Math.PI / 2); });
  const bits = ing.inst(rb(0.2, 0.14, 0.14), 'mint', range(15, () => [0, 0, 0]));
  const lh = s.part(V(0, -1.45, 0), V(0, -1.6, 0), V(0.9, 1.35, 0.9));
  range(5, (i) => { const g = lh.group(0, i * 0.33, 0); lh.into(g, () => { lh.add(cyl(1.35, 0.26, 96), ['mid', 'teal', 'light', 'teal', 'light'][i]); lh.add(cyl(1.3, 0.05, 96), 'glow', 0, 0.15, 0); lh.inst(rb(0.16, 0.05, 0.03, 0.005), 'dark', range(24, (k) => { const a = k / 24 * 6.283; return [Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35, 0, a, 0]; })); }); lh.spread(g, 0, i * 0.14, 0); });
  const pr = s.part(V(0, 0.5, 0), V(0, 2.25, 0), V(0.95, 0.1, 0.4));
  const rings = [1.05, 0.8, 0.55].map((r, i) => { const g = pr.group(0, -i * 0.12, 0); pr.into(g, () => { pr.add(new T.TorusGeometry(r, 0.055, 14, 72), 'light', 0, 0, 0, Math.PI / 2); pr.inst(cyl(0.012, 1, 6), 'mint', range(9, (k) => [(k - 4) * r / 4.8, 0, 0, Math.PI / 2, 0, 0, 2 * Math.sqrt(Math.max(0.01, r * r - ((k - 4) * r / 4.8) ** 2))])); }); pr.spread(g, 0, -i * 0.3, 0); return g; });
  const ct = s.part(V(-0.5, -0.6, 0.5), V(-2.5, 1.45, 0.7), V(0.2, 0.6, 0.3), pop);
  ct.add(rb(1.3, 0.3, 1.1), 'dark', 0, -0.42, 0); range(7, (i) => { ct.add(rb(1.12, 0.8, 0.035), i === 3 ? 'mint' : 'white', 0, i === 3 ? 0.28 : 0, -0.42 + i * 0.14, -0.1); ct.add(rb(0.3, 0.12, 0.04), 'teal', -0.38 + (i % 3) * 0.36, (i === 3 ? 0.28 : 0) + 0.44, -0.46 + i * 0.14, -0.1); });
  const da = s.part(V(0.8, -0.4, 0), V(2.9, 0.65, 0), V(0.6, 0.75, 0.2), pop);
  ['chart', 'table', 'search'].forEach((k, i) => { const g = da.group(i * 0.38, (1 - i) * 0.32, (i - 1) * -0.65 + 0.2); g.rotation.y = -0.15; da.into(g, () => { da.add(rb(1.65, 1.65, 0.06), 'mid'); da.put(screenMesh(da, k, 1.55, 1.55, 600, 600), 0, 0, 0.036); }); });
  const ds = s.part(V(0.6, -1.2, 0.5), V(2.5, -1.55, 1.75), V(0.3, 0.7, 0.2), pop);
  [['light', 3], ['teal', 2], ['mint', 1]].forEach(([k, n], j) => ds.inst(rb(0.42, 0.42, 0.42), k, range(n * n, (i) => [((i % n) - (n - 1) / 2) * 0.47, -0.25 + j * 0.46, (Math.floor(i / n) - (n - 1) / 2) * 0.47])));
  s.tick = (t) => { range(15, (i) => { const l = i % 3; o.position.set(((t * 0.5 + i * 0.173 * 3) % 2.6) - 1.9, [0.3, 0, -0.3][l], lanes[l]); o.rotation.set(t + i, 0, t * 0.6); o.updateMatrix(); bits.setMatrixAt(i, o.matrix); }); bits.instanceMatrix.needsUpdate = true; rings.forEach((r, i) => { r.rotation.y = t * (i % 2 ? -0.25 : 0.25); }); };
  s.tick(0);
  return s;
}

/* 06. A neural network being trained, tested and registered */
function foundry() {
  const s = new Stage({ az: [-0.55, 0.15], el: [0.24, 0.36], r: [14.8, 15.4], y: 0.1 });
  const pop = { pop: 1 };
  const ws = s.part(V(-1.6, -1.8, 0.8), V(-3.1, -1.75, 1.5), V(0, 1.1, -0.4), pop);
  ws.add(rb(1.9, 0.09, 1.25), 'light', 0, 0, 0); ws.inst(rb(0.12, 0.03, 0.1, 0.01), 'dark', range(44, (i) => [-0.75 + (i % 11) * 0.15, 0.055, -0.35 + Math.floor(i / 11) * 0.135])); ws.add(rb(0.6, 0.012, 0.35, 0.005), 'mid', 0, 0.05, 0.4);
  const scr = ws.group(0, 0.03, -0.6); scr.rotation.x = -0.24; ws.into(scr, () => { ws.add(rb(1.9, 1.25, 0.06), 'light', 0, 0.63, 0); ws.put(screenMesh(ws, 'code', 1.78, 1.13, 1000, 636), 0, 0.63, 0.034); });
  const pl = s.part(V(0, -1.7, -0.6), V(0.4, -1.75, 1.9), V(0.55, 0.45, 0), pop);
  pl.add(tube([[-1.5, 0, 0], [2.4, 0, 0]], 0.05, 4), 'mid'); range(4, (i) => { pl.add(rb(0.62, 0.62, 0.62, 0.08), ['light', 'teal', 'light', 'mint'][i], -1.0 + i * 1.05, 0, 0); pl.add(new T.TorusGeometry(0.15, 0.03, 10, 32), 'dark', -1.0 + i * 1.05, 0, 0.32); }); const tok = pl.add(new T.SphereGeometry(0.1, 20, 14), 'glow');
  const tr = s.part(V(0, 0.2, -0.3), V(0, 0.55, -0.3), V(0.3, 1.45, 0));
  const L = [5, 7, 7, 4].map((n, l) => range(n * 3, (i) => V((l - 1.5) * 1.05, ((i % n) - (n - 1) / 2) * 0.42, (Math.floor(i / n) - 1) * 0.62)));
  L.forEach((ns, l) => { const g = tr.group(); tr.inst(new T.SphereGeometry(0.105, 20, 14), ['light', 'teal', 'teal', 'mint'][l], ns.map((p) => [p.x, p.y, p.z]), g); });
  const pts = [], cols = []; for (let l = 0; l < 3; l++) L[l].forEach((a, i) => L[l + 1].forEach((c, k) => { if ((i * 5 + k * 3) % 4 === 0) { pts.push(a.x, a.y, a.z, c.x, c.y, c.z); cols.push(l / 3 + (i % 5) * 0.02, (l + 1) / 3 + (i % 5) * 0.02); } }));
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); lg.setAttribute('u', new T.Float32BufferAttribute(cols, 1));
  const lm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float u;varying float v;void main(){v=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform float t;void main(){float p=exp(-pow((fract(v-t)-.5)*7.,2.));gl_FragColor=vec4(mix(vec3(.12,.42,.42),vec3(.75,1.,.95),p),.22+p*.6);}' });
  const lines = new T.LineSegments(lg, lm); lines.renderOrder = 2; tr.g.add(lines);
  const rg = s.part(V(1.5, -0.3, -0.5), V(3.3, 0.15, 0.1), V(0, 1.2, 0.3), pop);
  range(4, (i) => rg.add(rb(1.7, 0.06, 0.7), 'mid', 0, -1.05 + i * 0.72, 0)); rg.inst(rb(0.06, 2.2, 0.7), 'mid', [[-0.85, 0.02, 0], [0.85, 0.02, 0]]);
  range(9, (i) => { rg.add(rb(0.4, 0.44, 0.44), i === 7 ? 'glow' : i % 3 === 1 ? 'teal' : 'light', -0.5 + (i % 3) * 0.5, -0.78 + Math.floor(i / 3) * 0.72, 0); rg.add(rb(0.2, 0.06, 0.02, 0.005), 'dark', -0.5 + (i % 3) * 0.5, -0.85 + Math.floor(i / 3) * 0.72, 0.23); });
  const as = s.part(V(0, 0.55, -0.3), V(0, 0.55, -0.3), V(0, 1.72, 0), pop);
  const scan = as.group(); as.into(scan, () => { as.add(new T.TorusGeometry(1.75, 0.05, 14, 100), 'light', 0, 0, 0, 0, Math.PI / 2); as.add(new T.TorusGeometry(1.66, 0.018, 10, 100), 'glow', 0, 0, 0, 0, Math.PI / 2); as.inst(rb(0.03, 0.14, 0.03, 0.006), 'mint', range(40, (i) => { const a = i / 40 * 6.283; return [0, Math.cos(a) * 1.87, Math.sin(a) * 1.87, a, 0, 0]; })); });
  s.tick = (t) => { lm.uniforms.t.value = t * 0.22; tok.position.set(((t * 0.5) % 3.9) - 1.5, 0.45, 0); scan.position.x = Math.sin(t * 0.55) * 1.9; };
  s.tick(0);
  return s;
}

/* 07. An AI accelerator package and its memory tiers */
function inference() {
  const s = new Stage({ az: [0.7, 0.3], el: [0.48, 0.66], r: [14.5, 15.2], y: 0 });
  const o = new T.Object3D(), pop = { pop: 1 };
  const b = s.base(V(0, -1.3, 0)); const sub = b.add(rb(3.7, 0.12, 3.7), 'board'); sub.material.map = pcb(); sub.material.color.set(0xffffff); sub.material.userData.color.set(0xffffff);
  b.inst(new T.SphereGeometry(0.06, 12, 8), 'light', grid(17, 17, 0.21, 0.21, -0.09)); b.inst(rb(0.12, 0.07, 0.07, 0.01), 'light', range(28, (i) => [-1.62 + (i % 14) * 0.25, 0.09, i < 14 ? 1.7 : -1.7]));
  b.add(rb(2.7, 0.05, 2.5), 'mid', 0, 0.09, 0);
  const lid = s.base(V(0, -0.88, 0), V(0, 2.65, 0), 0); lid.add(rb(3.1, 0.12, 2.9, 0.05), 'light'); lid.add(rb(2.3, 0.05, 2.1), 'light', 0, 0.08, 0);
  lid.put(new T.Mesh(new T.PlaneGeometry(1.5, 0.75), new T.MeshStandardMaterial({ transparent: true, roughness: 0.6, metalness: 0.3, map: canvasTex(512, 256, (g) => { g.fillStyle = 'rgba(10,30,38,.75)'; g.font = '600 92px Metropolis,sans-serif'; g.textAlign = 'center'; g.fillText('Atlas', 256, 155); }) })), 0, 0.11, 0, -Math.PI / 2);
  const die = s.part(V(0, -1.12, 0), V(0, 0.55, 0), V(0.45, 0.12, 0.5));
  die.add(rb(1.3, 0.1, 2.1, 0.015), 'mid'); die.inst(rb(0.17, 0.03, 0.17, 0.008), 'glow', grid(5, 9, 0.23, 0.22, 0.065).filter((_, i) => i % 4 === 1)); die.inst(rb(0.17, 0.03, 0.17, 0.008), 'teal', grid(5, 9, 0.23, 0.22, 0.065).filter((_, i) => i % 4 !== 1));
  const gw = s.part(V(-2.2, -1.2, 0), V(-3.4, -0.7, 1.0), V(0, 1.0, 0), pop);
  gw.inst(rb(0.26, 1.7, 0.26), 'light', [[0, 0, -0.7], [0, 0, 0.7]]); gw.add(rb(0.3, 0.24, 1.7), 'light', 0, 0.88, 0); gw.glass(0.05, 1.5, 1.14, 0, 0, 0); gw.add(rb(0.31, 0.04, 1.3, 0.01), 'glow', 0, 0.76, 0);
  const req = gw.inst(new T.SphereGeometry(0.075, 16, 12), 'mint', range(9, () => [0, 0, 0]));
  const di = s.part(V(1.6, -1.3, -0.6), V(3.7, -0.95, -0.9), V(0, 0.45, 0), pop);
  [-0.62, 0.62].forEach((z) => { di.add(rb(1.15, 0.08, 1.05), 'board', 0, 0, z); di.add(rb(0.82, 0.12, 0.76), 'light', 0, 0.1, z); di.add(rb(0.3, 0.03, 0.3), 'teal', 0, 0.17, z); }); [-0.22, 0, 0.22].forEach((x) => di.add(tube([[x, 0.05, -0.2], [x, 0.38, 0], [x, 0.05, 0.2]], 0.025), 'glow')); [-0.3, 0, 0.3].forEach((z) => di.add(tube([[-0.5, 0, z], [-1.1, 0.05, z], [-1.8, -0.2, z]], 0.03), 'glow'));
  const cx = s.part(V(0, -1.12, 0), V(0, -0.35, 0), V(-1.0, 0.75, 1.0));
  range(6, (i) => [i % 2 ? 0.98 : -0.98, (Math.floor(i / 2) - 1) * 0.72]).forEach(([x, z]) => range(5, (k) => { const m = cx.add(rb(0.5, 0.055, 0.58, 0.01), k === 4 ? 'light' : k % 2 ? 'mid' : 'teal', x, k * 0.065, z); cx.spread(m, x * 0.45, k * 0.12, 0); }));
  const mem = cx.group(0, -0.4, -1.4); cx.into(mem, () => range(3, (i) => { cx.add(rb(2.8, 0.55, 0.05, 0.01), 'board', 0, 0, -i * 0.3); cx.inst(rb(0.26, 0.32, 0.05, 0.01), 'dark', range(8, (k) => [-1.16 + k * 0.33, 0.04, -i * 0.3 + 0.04])); })); cx.spread(mem, 0, 0.6, -1.3);
  const mt = s.part(V(0, -1.4, 1.4), V(0.7, -1.7, 2.95), V(0.95, 0.95, 0), pop);
  mt.add(rb(2.6, 0.08, 0.6), 'dark'); const bars = range(8, (i) => mt.add(rb(0.2, 1, 0.3, 0.02), i === 7 ? 'glow' : i % 2 ? 'teal' : 'light', -1.08 + i * 0.31, 0, 0));
  s.tick = (t) => { range(9, (i) => { const u = (t * 0.22 + i / 9) % 1; o.position.set(-1.0 + u * 2.6, -0.1 + ((i * 7) % 5 - 2) * 0.16, ((i * 5) % 7 - 3) * 0.13); o.updateMatrix(); req.setMatrixAt(i, o.matrix); }); req.instanceMatrix.needsUpdate = true; bars.forEach((m, i) => { const h = 0.3 + i * 0.07 + 0.1 * Math.sin(t * 0.9 + i * 1.7); m.scale.y = h; m.position.y = h / 2 + 0.04; }); };
  s.tick(0);
  return s;
}

/* 08. Applications, an agent, and the gate it must pass */
function agents() {
  const s = new Stage({ az: [-0.4, 0.3], el: [0.2, 0.34], r: [14.6, 15.2], y: 0 });
  const rt = s.part(V(-1.2, -0.5, -0.8), V(-2.5, -0.35, -0.9), V(-0.9, 1.35, 0.1));
  rt.add(rb(3.1, 2.15, 0.1), 'mid', 0, 0.25, 0); rt.put(screenMesh(rt, 'app', 2.96, 1.98, 1024, 676), 0, 0.25, 0.056); range(2, (i) => { rt.add(rb(3.1, 0.3, 1.1), 'dark', 0, -1.1 - i * 0.35, 0.15); rt.inst(rb(0.3, 0.14, 0.04, 0.01), 'mid', range(7, (k) => [-1.25 + k * 0.36, -1.1 - i * 0.35, 0.71])); rt.add(rb(0.1, 0.06, 0.04, 0.01), 'glow', 1.35, -1.1 - i * 0.35, 0.71); });
  const ai = s.part(V(0, -0.2, -0.2), V(0.35, 0.15, 0.7), V(0.3, 1.25, 0), { pop: 1 });
  ai.add(rb(1.25, 2.4, 0.1, 0.09), 'light'); ai.put(screenMesh(ai, 'chat', 1.13, 2.24, 512, 1015), 0, 0, 0.056);
  const ag = s.part(V(1.4, -0.2, -0.4), V(2.75, 0.55, -0.3), V(0.6, 1.1, 0.6), { pop: 1 });
  ag.glass(1.9, 1.9, 1.9); const core = ag.group(); ag.into(core, () => { ag.add(new T.IcosahedronGeometry(0.4, 1), 'teal'); ag.add(new T.IcosahedronGeometry(0.18, 2), 'glow', 0, 0, 0.3); });
  const orbit = ag.group(); ag.into(orbit, () => { ag.add(new T.TorusGeometry(0.7, 0.012, 8, 80), 'mint', 0, 0, 0, Math.PI / 2); range(4, (i) => { const a = i / 4 * 6.283; ag.add(rb(0.17, 0.17, 0.17), i % 2 ? 'light' : 'mint', Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); }); }); orbit.rotation.x = 0.3;
  const go = s.part(V(0.5, -1.7, 0.8), V(0.6, -1.6, 2.4), V(0.55, 0.5, 0), { pop: 1 });
  go.add(rb(5, 0.08, 0.8), 'dark', 0, -0.25, 0); go.add(tube([[-1.8, -0.18, 0], [1.8, -0.18, 0]], 0.025, 4), 'glow');
  range(4, (i) => { const x = -1.8 + i * 1.2; go.add(cyl(0.34, 0.12, 48), i === 1 ? 'teal' : 'light', x, -0.12, 0); if (i === 1) { go.add(rb(0.34, 0.28, 0.14, 0.03), 'light', x, 0.16, 0); go.add(new T.TorusGeometry(0.11, 0.028, 10, 28, Math.PI), 'light', x, 0.3, 0); } else { go.add(rb(0.07, 0.18, 0.06, 0.015), 'teal', x - 0.08, 0.1, 0, 0, 0, 0.75); go.add(rb(0.07, 0.36, 0.06, 0.015), 'teal', x + 0.07, 0.17, 0, 0, 0, -0.6); } });
  const act = go.add(new T.SphereGeometry(0.1, 20, 14), 'glow');
  s.tick = (t) => { core.rotation.y = Math.sin(t * 0.5) * 0.7; orbit.rotation.y = t * 0.4; const u = (t * 0.16) % 1; act.position.set(-1.8 + 3.6 * u, 0.62 + Math.abs(Math.sin(u * Math.PI * 3)) * 0.14, 0); };
  s.tick(0);
  return s;
}

export const buildStages = () => [server(), cloud(), runtime(), services(), data(), foundry(), inference(), agents()];
