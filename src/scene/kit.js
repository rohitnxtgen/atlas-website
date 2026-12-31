import * as T from 'three';
import { SCREENS } from './ui.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const C = { navy: 0x0a1119, panel: 0x172a35, teal: 0x028285, mint: 0x6fd6c8, white: 0xf3f8f8 };
export const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

/* ---------- materials ---------- */
/* desktop gets a lacquer coat over the base colour and a faint brushed grain, so edges catch light like machined parts */
const LOW = matchMedia('(pointer:coarse)').matches || innerWidth < 861; let grainT = null;
const grain = () => (grainT ??= (() => { const t = canvasTex(256, 256, (g) => { g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, 256, 256); const r = seeded(31); for (let i = 0; i < 2600; i++) { const v = r() > 0.5 ? 255 : 120; g.fillStyle = `rgba(${v},${v},${v},${r() * 0.16})`; g.fillRect(r() * 256 - 40, r() * 256, 30 + r() * 120, 1); } }); t.colorSpace = T.NoColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t; })());
const COAT = { dark: [0.3, 0.5], mid: [0.3, 0.42], light: [0.25, 0.4], white: [0.4, 0.3], teal: [0.55, 0.28], mint: [0.4, 0.3] };
const DEF = {
  dark: { color: 0x3a4d59, metalness: 0.6, roughness: 0.4 },
  slab: { color: 0x33454f, metalness: 0.3, roughness: 0.62 },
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
  else if (COAT[kind] && !LOW) m = new T.MeshPhysicalMaterial({ ...DEF[kind], clearcoat: COAT[kind][0], clearcoatRoughness: COAT[kind][1], roughnessMap: grain() });
  else m = new T.MeshStandardMaterial(DEF[kind]);
  m.userData = { kind, color: m.color.clone(), op: m.opacity, em: m.emissive?.clone(), ei: m.emissiveIntensity };
  return m;
}

/* ---------- geometry ---------- */
export const rb = (w, h, d, r = 0.035) => new RoundedBoxGeometry(w, h, d, LOW || Math.max(w, h, d) < 0.2 ? 2 : 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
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
export function screenMesh(part, type, w, h, tw, th) {
  const m = new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: canvasTex(tw, th, typeof type === 'function' ? type : SCREENS[type]), emissiveIntensity: 0.92, roughness: 0.16 });
  m.userData = { kind: 'screen', color: m.color.clone(), em: m.emissive.clone(), ei: 0.92, op: 1 };
  part.own.push(m);
  return new T.Mesh(new T.PlaneGeometry(w, h), m);
}

/* an interface card with real thickness: rounded body, bevelled edge, screen on the front */
const round = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2, P = Math.PI; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -P / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, P / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, P / 2, P); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, P, P * 1.5); return s; };
export function cardGeo(w, h, d, r = 0.08) { const g = new T.ExtrudeGeometry(round(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -d); return g; }
export function faceGeo(w, h, r = 0.08) { const g = new T.ShapeGeometry(round(w, h, r), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; }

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
  /** interface card, front face on z */
  card(w, h, type, px, x = 0, y = 0, z = 0, body = 'light', d = 0.07) {
    const g = this.group(x, y, z); this.into(g, () => { this.add(cardGeo(w, h, d), body); const f = screenMesh(this, type, 1, 1, px, Math.round(px * h / w)); f.geometry = faceGeo(w - 0.05, h - 0.05, 0.06); this.put(f, 0, 0, 0.018); }); return g;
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
