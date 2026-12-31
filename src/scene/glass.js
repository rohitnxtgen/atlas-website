// The frosted glass pieces that open and close the site: the eight-layer stack, and the one workload that grows into a platform.
import * as T from 'three';
import { LAYERS } from '../content.js';
import { LAYER_ICONS } from '../detail.js';
import { iconPath } from '../icons.js';
import { canvasTex, cyl, make, rb, smooth, V } from './kit.js';

const N = LAYERS.length, MINT = new T.Color(0x6fd6c8);
export const frost = (low, o = {}) => low
  ? new T.MeshStandardMaterial({ color: 0x86b9bd, roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.34, depthWrite: false, envMapIntensity: 1.3 })
  : new T.MeshPhysicalMaterial({ color: 0xd4efef, transmission: 1, roughness: 0.36, thickness: 0.7, ior: 1.32, metalness: 0, attenuationColor: new T.Color(0x4fa9ab), attenuationDistance: 2.2, envMapIntensity: 1.1, specularIntensity: 1, emissive: new T.Color(0x1d5a5e), emissiveIntensity: 0.4, ...o });

function rounded(w, d, r) {
  const s = new T.Shape(), x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
export const slabGeo = (w, h, d, r) => { const g = new T.ExtrudeGeometry(rounded(w, d, r), { depth: h, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g; };
export const neonGeo = (w, d, r, t = 0.013) => { const p = rounded(w, d, r).getSpacedPoints(120).map((v) => V(v.x, 0, v.y)); p.pop(); return new T.TubeGeometry(new T.CatmullRomCurve3(p, true), 200, t, 6, true); };
export const neon = () => new T.MeshBasicMaterial({ color: MINT.clone() });

/* icon and name, drawn once per layer */
const label = (i, two) => two
  ? canvasTex(384, 384, (g) => {
    g.save(); g.translate(136, 40); g.scale(0.44, 0.44); g.fillStyle = '#8ff0e2'; g.fill(new Path2D(iconPath(LAYER_ICONS[i]))); g.restore();
    g.fillStyle = '#fff'; g.font = '600 47px Metropolis,sans-serif'; g.textAlign = 'center'; const w = LAYERS[i].short.split(' '), rows = w.length > 2 ? [w[0], w.slice(1).join(' ')] : w; rows.forEach((x, k) => g.fillText(x, 192, 226 + k * 56));
  })
  : canvasTex(1024, 128, (g) => {
    g.save(); g.translate(4, 12); g.scale(0.4, 0.4); g.fillStyle = '#8ff0e2'; g.fill(new Path2D(iconPath(LAYER_ICONS[i]))); g.restore();
    g.fillStyle = '#fff'; g.font = '600 68px Metropolis,sans-serif'; g.fillText(LAYERS[i].short, 136, 88);
  });
export const labelMat = (map) => new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false });

/* a few small objects that say what each layer is */
function trinkets(i, mats) {
  const g = new T.Group(), put = (geo, m, x, y, z) => { const o = new T.Mesh(geo, mats[m]); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  if (i === 0) for (let k = 0; k < 3; k++) { put(rb(0.24, 0.34, 0.3), 'dark', k * 0.32, 0.17, 0); for (let j = 0; j < 3; j++) put(rb(0.18, 0.02, 0.01), 'glow', k * 0.32, 0.09 + j * 0.09, 0.152); }
  if (i === 1) [[0, 0.3], [0.34, 0.22], [0.64, 0.16]].forEach(([x, s]) => put(rb(s, s, s, 0.05), 'mint', x, s / 2, 0));
  if (i === 2) for (let k = 0; k < 6; k++) put(rb(0.2, 0.13, 0.26), k % 3 ? 'mid' : 'teal', (k % 3) * 0.26, 0.065 + Math.floor(k / 3) * 0.15, 0);
  if (i === 3) for (let k = 0; k < 6; k++) put(rb(0.19, 0.05, 0.19, 0.04), k === 1 || k === 5 ? 'glow' : 'light', (k % 3) * 0.26, 0.03, Math.floor(k / 3) * 0.26 - 0.13);
  if (i === 4) for (let k = 0; k < 3; k++) for (let j = 0; j <= k; j++) put(cyl(0.12, 0.09, 24), j === k ? 'mint' : 'mid', k * 0.3, 0.05 + j * 0.11, 0);
  if (i === 5) [[0, 0.1], [0.3, 0.3], [0.3, 0.05], [0.6, 0.18]].forEach(([x, y], k) => put(new T.SphereGeometry(0.075, 16, 12), k === 3 ? 'glow' : 'light', x, y + 0.05, 0));
  if (i === 6) for (let k = 0; k < 2; k++) { put(rb(0.34, 0.05, 0.34), 'board', k * 0.44, 0.03, 0); put(rb(0.18, 0.05, 0.18), k ? 'glow' : 'light', k * 0.44, 0.08, 0); }
  return g;
}

/** Eight sheets of glass. One request drops through them and the answer comes back up. */
export function heroStack(low) {
  const g = new T.Group(), W = 5, D = 3.1, mats = Object.fromEntries(['dark', 'mid', 'light', 'teal', 'mint', 'board', 'glow'].map((k) => [k, make(k)]));
  const sg = slabGeo(W, 0.09, D, 0.34), ng = neonGeo(W + 0.03, D + 0.03, 0.35), fm = frost(low);
  const slabs = LAYERS.map((_, i) => {
    const s = new T.Group(), body = new T.Mesh(sg, fm), nm = neon(), edge = new T.Mesh(ng, nm); edge.position.y = 0.1; body.renderOrder = 2;
    const lm = labelMat(label(i)), t = new T.Mesh(new T.PlaneGeometry(3.36, 0.42), lm); t.rotation.x = -Math.PI / 2; t.position.set(-W / 2 + 1.94, 0.125, D / 2 - 0.36); t.renderOrder = 4;
    const tr = trinkets(i, mats); tr.position.set(W / 2 - 1.05, 0.12, D / 2 - 0.4); s.add(body, edge, t, tr); g.add(s); return { s, nm, lm, hot: 0 };
  });
  const orb = new T.Mesh(new T.SphereGeometry(0.2, 24, 18), new T.MeshBasicMaterial({ color: new T.Color(0xbffcf2).multiplyScalar(2.2) })); g.add(orb);
  const beam = new T.Mesh(cyl(0.02, 1, 8), new T.MeshBasicMaterial({ color: MINT.clone().multiplyScalar(1.1) })); g.add(beam);
  const light = new T.PointLight(0x8ff0e2, 14, 7, 1.8); g.add(light);
  const top = V(), out = { ask: 0, layer: -1, done: false, top };
  const CYC = 12.5, A = 1.6, B = 7.6, C = 8.6;
  function update(enter, q, t, dt, still) {
    const gap = 0.5 + 0.34 * smooth(q * 1.4), c = still ? C + 1 : t % CYC, y = (i) => 0.75 + i * gap, topY = y(N - 1) + 0.9;
    let oy = topY; if (c > A && c <= B) oy = T.MathUtils.lerp(topY, y(0) + 0.1, (c - A) / (B - A)); else if (c > B && c < C) oy = T.MathUtils.lerp(y(0) + 0.1, topY, smooth((c - B) / (C - B)));
    let near = -1; slabs.forEach(({ s, nm, lm }, i) => {
      const e = smooth((enter * 1.5 - i * 0.09) / 0.7), d = Math.abs(oy - y(i) - 0.1); if (d < gap * 0.55) near = i;
      const o = slabs[i], tg = c > A && c < B && d < gap * 0.55 ? 1 : c >= C ? 0.35 : 0; o.hot += (tg - o.hot) * (1 - Math.exp(-dt * 9));
      s.position.set(0, y(i) + (1 - e) * (3 + i * 0.5), 0); s.rotation.y = (1 - e) * 0.7; s.visible = e > 0.01;
      s.position.z = o.hot > 0.4 ? (o.hot - 0.4) * 0.22 : 0; nm.color.copy(MINT).multiplyScalar(0.42 + o.hot * 1.5); lm.opacity = e * (0.82 + 0.18 * o.hot);
    });
    const on = enter > 0.7 && c > A - 0.4 && c < C + 0.2; orb.visible = beam.visible = on; orb.position.y = light.position.y = oy; light.intensity = on ? 14 : 0;
    const len = Math.max(0.01, topY - oy); beam.scale.y = len; beam.position.y = oy + len / 2;
    top.set(0, y(N - 1) + 0.45, 0); out.ask = c; out.layer = c > A && c < B ? near : -1; out.done = c >= C; return out;
  }
  return { g, update };
}

/** One lit workload on the eight layers. As p goes 0 to 1 it spreads: paths run out, eight more rise around it, and new plots open beyond. */
const NEAR = [[0, 1, 'app-window', 0.95], [1, 1, 'database', 0.7], [1, 0, 'brain', 1.35], [1, -1, 'lightning', 1.05], [0, -1, 'cloud', 1.6], [-1, -1, 'chart-line-up', 1.25], [-1, 0, 'robot', 1.1], [-1, 1, 'sparkle', 0.75]];
export function expansion(low, mark) {
  const g = new T.Group(), P = 1.72, W = 5.7, fm = frost(low, { thickness: 0.8, roughness: 0.28 }), sheets = [], sg = slabGeo(W, 0.07, W, 0.42), ng = neonGeo(W + 0.03, W + 0.03, 0.43, 0.012);
  const sm = new T.MeshStandardMaterial({ color: 0x1b5a60, roughness: 0.25, metalness: 0.35 });
  for (let i = 0; i < N; i++) { const s = new T.Group(), nm = neon(); s.add(new T.Mesh(sg, i === N - 1 ? sm : fm)); const e = new T.Mesh(ng, nm); e.position.y = 0.08; s.add(e); g.add(s); sheets.push({ s, nm }); }
  const topY = (N - 1) * 0.2 + 0.11, city = new T.Group(); city.position.y = topY; g.add(city);
  const face = (n) => canvasTex(256, 256, (c) => { c.translate(40, 40); c.scale(176 / 256, 176 / 256); c.fillStyle = '#fff'; c.fill(new Path2D(iconPath(n))); });
  const block = (h, w, core, n) => {
    const b = new T.Group(), body = new T.Mesh(slabGeo(w, h, w, 0.16), fm), cm = new T.MeshBasicMaterial({ color: MINT.clone() }), c = new T.Mesh(rb(w * core, h * 0.72, w * core, 0.06), cm), nm = neon(), e = new T.Mesh(neonGeo(w + 0.03, w + 0.03, 0.17, 0.012), nm);
    c.position.y = h * 0.44; e.position.y = h + 0.02; b.add(body, c, e); body.renderOrder = 2;
    if (n) { const im = labelMat(face(n)), t = new T.Mesh(new T.PlaneGeometry(0.72, 0.72), im); t.rotation.x = -Math.PI / 2; t.position.y = h + 0.035; t.renderOrder = 5; b.add(t); }
    city.add(b); return { b, cm, nm };
  };
  const one = block(1.5, 1.12, 0.46), rest = NEAR.map(([x, z, n, h]) => { const o = block(h, 1, 0.3, n); o.b.position.set(x * P, 0, z * P); return o; });
  const pm = new T.MeshBasicMaterial({ color: new T.Color(0xbffcf2).multiplyScalar(0.85) }), pg = rb(0.045, 0.02, 1, 0.009);
  const paths = NEAR.map(([x, z]) => { const m = new T.Mesh(pg, pm); m.rotation.y = Math.atan2(x, z); city.add(m); return { m, x, z, L: Math.hypot(x, z) * P }; });
  /* plots waiting beyond the first eight */
  const plots = []; const og = neonGeo(1, 1, 0.16, 0.012);
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { if (Math.max(Math.abs(a), Math.abs(b)) < 2) continue; const m = new T.Mesh(og, new T.MeshBasicMaterial({ color: MINT.clone(), transparent: true, opacity: 0 })); m.position.set(a * P, topY - 0.05, b * P); g.add(m); plots.push({ m, d: (a + b + 4) / 8 }); }
  const lamp = new T.PointLight(0x8ff0e2, 3, 8, 1.7); lamp.position.y = topY + 1.2; g.add(lamp);
  mark.scale.setScalar(0.5); g.add(mark);
  const mt = make('white'), tl = make('glow'); mt.emissive.setHex(0x9fd9d6); mt.emissiveIntensity = 0.04; tl.emissiveIntensity = 0.7; mark.children[0].material = mt; mark.children[1].material = tl;
  function update(p, t, px, still) {
    const tt = still ? 0 : t, join = smooth(p / 0.3);
    sheets.forEach(({ s, nm }, i) => { s.position.y = i * 0.2 - (N - 1 - i) * 0.12 * (1 - join); const run = still ? 0.5 : 0.5 + 0.5 * Math.sin(tt * 1.6 - i * 0.7); nm.color.copy(MINT).multiplyScalar(0.3 + join * (0.25 + 0.45 * run)); });
    one.cm.color.copy(MINT).multiplyScalar(0.92 + 0.1 * Math.sin(tt * 1.5)); one.nm.color.copy(MINT).multiplyScalar(1.25);
    paths.forEach(({ m, x, z, L }, i) => { const e = smooth((p - 0.24 - i * 0.025) / 0.16), a = 0.5, len = Math.max(0.001, (L - a) * e); m.scale.z = len; m.position.set((x * P / L) * (a + len / 2), 0.02, (z * P / L) * (a + len / 2)); m.visible = e > 0.01; });
    rest.forEach(({ b, cm, nm }, i) => { const e = smooth((p - 0.34 - i * 0.035) / 0.2); b.visible = e > 0.01; b.scale.set(0.7 + 0.3 * e, Math.max(0.001, e), 0.7 + 0.3 * e); cm.color.copy(MINT).multiplyScalar(0.35 + 0.5 * e + 0.12 * Math.sin(tt * 1.3 - i)); nm.color.copy(MINT).multiplyScalar(0.7); });
    plots.forEach(({ m, d }) => { const e = smooth((p - 0.66 - d * 0.14) / 0.18); m.visible = e > 0.01; m.scale.setScalar(0.5 + 0.5 * e); m.material.opacity = e * (0.3 + 0.22 * Math.sin(tt * 1.2 - d * 6)); });
    mark.position.set(0, topY + 2.2 + 0.05 * Math.sin(tt * 1.1), 0); mark.rotation.y = 0.62 + px * 0.4;
  }
  return { g, update };
}
