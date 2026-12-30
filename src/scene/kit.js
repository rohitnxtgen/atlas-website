import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = { navy: 0x0a1119, panel: 0x172a35, teal: 0x028285, mint: 0x6fd6c8, white: 0xf3f8f8 };
export const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* ---------- materials ---------- */
const DEF = {
  dark: { color: 0x3a4d59, metalness: 0.6, roughness: 0.4 },
  mid: { color: 0x748b97, metalness: 0.65, roughness: 0.34 },
  light: { color: 0xd8e4e8, metalness: 0.6, roughness: 0.3 },
  white: { color: 0xe6eeee, metalness: 0.05, roughness: 0.45 },
  board: { color: 0x0d3a40, metalness: 0.2, roughness: 0.6 },
  teal: { color: C.teal, metalness: 0.35, roughness: 0.38 },
  mint: { color: 0x8fe3d7, metalness: 0.2, roughness: 0.35 },
  glow: { color: 0x0a2a2c, emissive: C.mint, emissiveIntensity: 1.15, roughness: 0.5 },
};
const addFresnel = (m) => {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);
      float st=smoothstep(.55,1.,sin(vViewPosition.x*.9-vViewPosition.y*.55+normal.x*3.))*.5+smoothstep(.9,1.,sin(vViewPosition.x*2.1-vViewPosition.y*1.2+1.))*.5;
      gl_FragColor.rgb+=vec3(.16,.42,.41)*fr*.55+vec3(.35,.62,.62)*st*.35;
      gl_FragColor.a=clamp(gl_FragColor.a+fr*.45+st*.13,0.,1.);`);
  };
  return m;
};
export function make(kind) {
  let m;
  if (kind === 'glass') m = addFresnel(new T.MeshStandardMaterial({ color: 0x9fd9d6, metalness: 0.1, roughness: 0.06, transparent: true, opacity: 0.055, side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.7 }));
  else if (kind === 'rim') m = new T.MeshStandardMaterial({ color: 0x7fd8cf, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false, emissive: 0x2a8f8c, emissiveIntensity: 0.35, envMapIntensity: 1.8 });
  else if (kind === 'line') m = new T.LineBasicMaterial({ color: 0xb6f0e8, transparent: true, opacity: 0.6 });
  else m = new T.MeshStandardMaterial(DEF[kind]);
  m.userData = { kind, color: m.color.clone(), op: m.opacity, em: m.emissive?.clone(), ei: m.emissiveIntensity };
  return m;
}

/* ---------- geometry ---------- */
export const rb = (w, h, d, r = 0.035) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const cyl = (r, h, s = 48, r2 = r) => new T.CylinderGeometry(r2, r, h, s);
export const tube = (pts, r = 0.03, seg = 40) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 8);

/* ---------- canvas textures ---------- */
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const pcb = () => canvasTex(1024, 640, (g, w, h) => {
  const r = seeded(77);
  g.fillStyle = '#0c3136'; g.fillRect(0, 0, w, h);
  g.lineWidth = 2;
  for (let i = 0; i < 150; i++) {
    let x = r() * w, y = r() * h; g.strokeStyle = `rgba(111,214,200,${0.1 + r() * 0.25})`; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) { const l = 20 + r() * 90, a = Math.floor(r() * 8) * Math.PI / 4; x += Math.cos(a) * l; y += Math.sin(a) * l; g.lineTo(x, y); }
    g.stroke(); g.fillStyle = 'rgba(190,235,228,.55)'; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill();
  }
});
const bg = (g, w, h) => { g.fillStyle = '#0f1f29'; g.fillRect(0, 0, w, h); };
const bar = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, Math.min(h / 2, 8)); g.fill(); };
export const SCREENS = {
  app(g, w, h) {
    bg(g, w, h); bar(g, 0, 0, w, 56, '#1c3440'); [30, 56, 82].forEach((x) => { g.fillStyle = '#4b6a78'; g.beginPath(); g.arc(x, 28, 7, 0, 7); g.fill(); });
    bar(g, 130, 16, w - 260, 24, '#0f1f29'); bar(g, 30, 90, 150, h - 120, '#162a35');
    for (let i = 0; i < 6; i++) bar(g, 50, 115 + i * 48, 105, 13, i === 1 ? '#6FD6C8' : '#35505d');
    bar(g, 210, 90, 330, 24, '#e8f1f1'); bar(g, 210, 130, 220, 12, '#4b6a78');
    for (let i = 0; i < 3; i++) { bar(g, 210 + i * 262, 170, 240, 120, '#1a323e'); bar(g, 230 + i * 262, 192, 80, 12, '#4b6a78'); bar(g, 230 + i * 262, 220, 130, 30, i === 1 ? '#6FD6C8' : '#d9e6e6'); }
    for (let i = 0; i < 5; i++) { bar(g, 210, 320 + i * 54, w - 240, 42, '#162a35'); bar(g, 230, 335 + i * 54, 200 + (i * 67) % 160, 12, '#89a3ae'); bar(g, w - 150, 333 + i * 54, 90, 16, i % 2 ? '#028285' : '#35505d'); }
  },
  code(g, w, h) {
    bg(g, w, h); bar(g, 0, 0, 70, h, '#162a35'); const r = seeded(9);
    for (let i = 0; i < 15; i++) { let x = 110 + [0, 1, 1, 2, 2, 1, 0][i % 7] * 40; bar(g, 28, 34 + i * 40, 16, 10, '#35505d'); for (let k = 0; k < 2 + r() * 3; k++) { const l = 40 + r() * 130; bar(g, x, 32 + i * 40, l, 13, ['#6FD6C8', '#d9e6e6', '#4b6a78', '#028285'][Math.floor(r() * 4)]); x += l + 16; } }
  },
  chart(g, w, h) {
    bg(g, w, h); bar(g, 40, 40, 220, 22, '#e8f1f1'); bar(g, 40, 78, 140, 12, '#4b6a78');
    g.strokeStyle = '#24404d'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(40, 160 + i * 90); g.lineTo(w - 40, 160 + i * 90); g.stroke(); }
    [0.4, 0.55, 0.48, 0.7, 0.82, 0.76, 0.95].forEach((v, i) => bar(g, 60 + i * (w - 110) / 7, h - 50 - v * 380, 50, v * 380, i === 6 ? '#6FD6C8' : '#028285'));
  },
  table(g, w, h) {
    bg(g, w, h); bar(g, 0, 0, w, 70, '#028285');
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) bar(g, 36 + k * (w - 50) / 4, 104 + i * 54, (w / 4 - 50) * (0.5 + ((i * 7 + k * 3) % 5) / 10), 16, k === 0 ? '#d9e6e6' : '#4b6a78');
  },
  search(g, w, h) {
    bg(g, w, h); bar(g, 36, 40, w - 72, 60, '#24404d'); g.strokeStyle = '#6FD6C8'; g.lineWidth = 6; g.beginPath(); g.arc(72, 68, 13, 0, 7); g.moveTo(82, 78); g.lineTo(92, 88); g.stroke();
    for (let i = 0; i < 4; i++) { bar(g, 36, 140 + i * 118, w - 72, 96, '#162a35'); bar(g, 60, 162 + i * 118, 220, 16, '#d9e6e6'); bar(g, 60, 194 + i * 118, 320, 11, '#4b6a78'); }
  },
  chat(g, w, h) {
    bg(g, w, h); bar(g, 0, 0, w, 90, '#1c3440'); bar(g, 150, 38, 212, 18, '#e8f1f1');
    [[150, 130, 322, 90, '#028285'], [40, 250, 380, 190, '#1f3a47'], [210, 470, 262, 70, '#028285'], [40, 570, 350, 230, '#1f3a47']].forEach(([x, y, a, b, c], i) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, a, b, 24); g.fill(); for (let k = 0; k < Math.floor(b / 45); k++) bar(g, x + 28, y + 28 + k * 36, (a - 56) * (k % 2 ? 0.65 : 0.95), 12, i % 2 ? '#a9bfc8' : '#e8f1f1'); });
    bar(g, 40, 880, w - 80, 70, '#24404d');
  },
};
export function screenMesh(part, type, w, h, tw, th) {
  const m = new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: canvasTex(tw, th, SCREENS[type]), emissiveIntensity: 0.8, roughness: 0.25 });
  m.userData = { kind: 'screen', color: m.color.clone(), em: m.emissive.clone(), ei: 0.8, op: 1 };
  part.own.push(m);
  return new T.Mesh(new T.PlaneGeometry(w, h), m);
}

/* ---------- a part: assembled at `a`, revealed at `b` ---------- */
export class Part {
  constructor(a, b, anchor, opt = {}) {
    this.g = new T.Group(); this.a = a; this.b = b; this.anchor = anchor; this.opt = opt; this.m = {}; this.own = []; this.spreads = []; this.hot = 0; this.dim = 0;
  }
  mat(k) { return (this.m[k] ??= make(k)); }
  add(geo, k, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new T.Mesh(geo, Array.isArray(k) ? k.map((q) => this.mat(q)) : this.mat(k));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = k !== 'glass' && k !== 'glow'; m.receiveShadow = true; this.g.add(m); return m;
  }
  put(obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { obj.position.set(x, y, z); obj.rotation.set(rx, ry, rz); this.g.add(obj); return obj; }
  inst(geo, k, list, parent = this.g) {
    const m = new T.InstancedMesh(geo, this.mat(k), list.length), o = new T.Object3D();
    list.forEach(([x, y, z, rx = 0, ry = 0, rz = 0, s = 1], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = k !== 'glow'; m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
  }
  glass(w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const min = Math.min(w, h, d), f = [w, w, h, h, d, d].map((s) => (s === min && !(w === h && h === d) ? 'glass' : 'rim'));
    const geo = new T.BoxGeometry(w, h, d), cube = w === h && h === d;
    const m = this.add(geo, cube ? 'glass' : f, x, y, z, rx, ry, rz); m.castShadow = false; m.renderOrder = 2;
    m.add(new T.LineSegments(new T.EdgesGeometry(geo), this.mat('line')));
    return m;
  }
  group(x = 0, y = 0, z = 0) { const g = new T.Group(); g.position.set(x, y, z); this.g.add(g); return g; }
  into(group, fn) { const keep = this.g; this.g = group; fn(); this.g = keep; return group; }
  spread(obj, x, y, z) { this.spreads.push([obj, obj.position.clone(), V(x, y, z)]); return obj; }
  apply(e, hot, dim) {
    this.g.position.lerpVectors(this.a, this.b, e);
    if (this.opt.pop) { this.g.visible = e > 0.004; this.g.scale.setScalar(0.25 + 0.75 * e); }
    for (const [o, p, d] of this.spreads) o.position.copy(p).addScaledVector(d, e);
    if (Math.abs(hot - this.hot) < 0.002 && Math.abs(dim - this.dim) < 0.002 && this.done) return;
    this.hot = hot; this.dim = dim; this.done = true;
    for (const m of [...Object.values(this.m), ...this.own]) {
      const u = m.userData, k = 1 - 0.4 * dim;
      m.color.copy(u.color).multiplyScalar(k);
      if (u.kind === 'line') m.opacity = u.op * k + hot * 0.4;
      else if (u.kind === 'glow' || u.kind === 'screen' || u.kind === 'rim') m.emissiveIntensity = u.ei * k * (1 + hot * 0.35);
      else if (m.emissive) { m.emissive.setHex(C.teal); m.emissiveIntensity = hot * 0.2; }
    }
  }
}

export class Stage {
  constructor(cam) { this.g = new T.Group(); this.parts = []; this.extra = []; this.cam = cam; this.tick = null; }
  part(...a) { const p = new Part(...a); this.parts.push(p); this.g.add(p.g); return p; }
  /** An unlabelled piece that opens together with part number `at` (or stays put). */
  base(a = V(), b = a, at = 0) { const p = new Part(a, b, null); p.at = at; this.extra.push(p); this.g.add(p.g); return p; }
  /** step: 0..n while parts reveal; open: 1 = open, 0 = closed again */
  update(step, open, active, t, dt, still) {
    const k = 1 - Math.exp(-dt * 6);
    const go = (p, i) => {
      const e = still ? 1 : smooth((step - i + 0.55) / 0.85) * open;
      const on = active === i && p.anchor, dim = active >= 0 && !on ? 1 : 0;
      p.apply(e, p.hot + ((on ? 1 : 0) - p.hot) * k, p.dim + (dim - p.dim) * k);
    };
    this.parts.forEach(go); this.extra.forEach((p) => go(p, p.at));
    if (this.tick && !still) this.tick(t);
  }
}
