import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { buildStages } from './stages.js';
import { Part, V, C, rb, smooth, canvasTex, make } from './kit.js';
import { LAYERS } from '../content.js';
import { heroStack, expansion } from './glass.js';
import { buildModel } from './pillars.js';
import { MODEL } from '../pillars.js';

const lerp = T.MathUtils.lerp;
const N = LAYERS.length, GAP = 18, BASE = 24, TOP = BASE + N * GAP + 6, M = MODEL.length, PIL = TOP + 24, MON = PIL + M * GAP + 8, END = N + 2 + M;
const layerY = (i) => BASE + i * GAP;
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}`;

/* Softbox studio used only for reflections */
export function environment(renderer) {
  const s = new T.Scene(); s.background = new T.Color(0x06101a);
  const box = (w, h, d, x, y, z, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); s.add(m); };
  box(8, 0.2, 5, 0, 9, 0, 0xdcecf0, 6); box(0.2, 9, 3, 9, 2, 2, 0xe8f4f6, 9); box(0.2, 7, 1.2, -9, 2, -3, 0x5cc9bd, 6);
  box(5, 6, 0.2, 3, 3, 10, 0xcfe4ea, 2.2); box(1.2, 8, 0.2, -5, 3, 10, 0xffffff, 5); box(0.5, 8, 0.2, -7, 3, 10, 0xbfe9e6, 3); box(3.4, 0.2, 1, -4, 9, 5, 0xffffff, 8); box(9, 0.6, 0.2, 0, 1, -10, 0x6fd6c8, 4); box(20, 0.2, 20, 0, -6, 0, 0x0c1b24, 1);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose(); return t;
}

/* The Atlas "Architectural Peak" mark in glass; coordinates from the brand SVG */
function peakMark() {
  const g = new T.Group(), f = (a) => a.map(([x, y]) => new T.Vector2((x - 60) / 45, (103 - y) / 45));
  const ex = { depth: 0.36, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 };
  const a = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(f([[10, 103], [47, 12], [73, 12], [110, 103], [89, 103], [60, 31.68], [31, 103]])), ex), make('white'));
  const b = new T.Mesh(new T.ExtrudeGeometry(new T.Shape(f([[35, 103], [42.73, 84], [60, 72], [77.27, 84], [85, 103], [60, 91]])), ex), make('teal'));
  g.add(a, b); g.children.forEach((m) => { m.position.z = -0.18; m.castShadow = true; }); return g;
}

function architecture() {
  const g = new T.Group(), p = new Part(V(), V(), null); g.add(p.g); p.apply(1, 0, 0);
  const slabs = LAYERS.map((l, i) => {
    const s = p.group(), w = 5.8 - i * 0.3, d = 3.5 - i * 0.2;
    p.into(s, () => { p.glass(w, 0.36, d); p.add(rb(w - 0.12, 0.03, d - 0.12, 0.01), i % 2 ? 'teal' : 'mid', 0, -0.15, 0); });
    const lw = w - 0.08, cw = Math.round(lw * 300), tx = canvasTex(cw, 96, (c) => { c.fillStyle = 'rgba(10,25,34,.88)'; c.beginPath(); c.roundRect(0, 0, cw, 96, 14); c.fill(); c.fillStyle = '#6FD6C8'; c.font = '600 54px Metropolis,sans-serif'; c.fillText(`0${i + 1}`, 34, 67); c.fillStyle = '#fff'; c.fillText(l.short, 126, 67); });
    const t = new T.Mesh(new T.PlaneGeometry(lw, 0.32), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false })); t.position.set(0, 0, d / 2 + 0.02); t.renderOrder = 4; s.add(t);
    return s;
  });
  const planes = [-1, 1].map(() => { const s = p.group(); p.into(s, () => { p.glass(0.14, 5.4, 3.9); p.add(rb(0.05, 5.1, 0.05, 0.01), 'glow', 0, 0, 1.9); }); return s; });
  return { g, slabs, planes };
}

export function createWorld(canvas, { low, still }) {
  const R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  R.transmissionResolutionScale = 0.6; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 400);
  scene.environment = environment(R); scene.environmentIntensity = 1.0;
  scene.fog = new T.FogExp2(C.navy, 0.018);
  scene.add(new T.HemisphereLight(0x9fc4cc, 0x0a1822, 0.55));
  const key = new T.DirectionalLight(0xe9f5f7, 2.6); key.castShadow = true; key.shadow.mapSize.setScalar(low ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  const rim = new T.DirectionalLight(0x8fd0cc, 0.4); scene.add(key, key.target, rim, rim.target);

  /* sky */
  const skyU = { uH: { value: 0 }, uFog: { value: new T.Color() } };
  const sky = new T.Mesh(new T.SphereGeometry(260, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform float uH;uniform vec3 uFog;${NOISE}
    void main(){float y=d.y;vec3 hi=mix(vec3(.004,.008,.014),vec3(.008,.035,.055),uH);
    float side=.35+.65*smoothstep(-.4,.9,d.x);
    vec3 ho=mix(vec3(.13,.21,.25),vec3(.30,.47,.47),uH)*side*side;
    vec3 c=mix(ho,hi,smoothstep(-.02,mix(.22,.5,uH),y+.05*(fbm(d.xz*4.+d.y*6.)-.5)));
    c=mix(c,uFog,smoothstep(.04,-.12,y));gl_FragColor=vec4(c,1.);}` }));
  sky.renderOrder = -10; scene.add(sky);

  /* the hall: monolithic piers the camera climbs between */
  const concrete = canvasTex(512, 512, (g) => { g.fillStyle = '#8d9aa0'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '20,30,36'},${Math.random() * 0.06})`; g.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 3, 1 + Math.random() * 12); } g.strokeStyle = 'rgba(10,20,26,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, 512, 512); });
  concrete.wrapS = concrete.wrapT = T.RepeatWrapping; concrete.repeat.set(1, 26);
  const pierM = new T.MeshStandardMaterial({ color: 0x46565f, map: concrete, roughness: 0.82, metalness: 0.05 });
  const H = TOP - 14, piers = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), pierM, 26), o = new T.Object3D(); let n = 0;
  for (let i = 0; i < 13; i++) { const a = -Math.PI * 0.98 + i / 12 * Math.PI * 1.96 + 0.12, r = 24 + (i % 3) * 5, w = 4.5 + (i * 7 % 4) * 1.6; for (const k of [0, 1]) { const h = k ? H * (0.8 + (i * 5 % 7) / 30) : H; o.position.set(Math.sin(a) * -(r + k * 13), h / 2 - 30, -Math.cos(a) * (r + k * 13)); o.rotation.y = -a + k * 0.2; o.scale.set(w + k * 3, h, 3.5); o.updateMatrix(); piers.setMatrixAt(n++, o.matrix); } }
  piers.frustumCulled = false; scene.add(piers);
  const slit = new T.InstancedMesh(new T.BoxGeometry(0.09, 1, 0.09), new T.MeshBasicMaterial({ color: new T.Color(0x16343b) }), 9);
  for (let i = 0; i < 9; i++) { const a = -2.4 + i * 0.62; o.position.set(Math.sin(a) * 21.6, H / 2 - 24, -Math.cos(a) * 21.6); o.rotation.set(0, 0, 0); o.scale.set(1, H - 14, 1); o.updateMatrix(); slit.setMatrixAt(i, o.matrix); }
  slit.frustumCulled = false; scene.add(slit);

  /* opening: the glass stack above a dark floor */
  const intro = new T.Group(); scene.add(intro);
  const hero = heroStack(low); intro.add(hero.g);
  const plinthM = new T.MeshStandardMaterial({ color: 0x16222b, roughness: 0.35, metalness: 0.4 });
  const plinth = new T.Mesh(new T.CylinderGeometry(6.6, 6.6, 0.5, 8), plinthM); plinth.scale.z = 0.62; plinth.position.y = 0.28; plinth.receiveShadow = true; intro.add(plinth);
  const lipM = new T.MeshBasicMaterial({ color: new T.Color(0xbfeee8).multiplyScalar(1.3) });
  const lip = new T.Mesh(new T.CylinderGeometry(6.62, 6.62, 0.035, 8), lipM); lip.scale.z = 0.62; lip.position.y = 0.045; intro.add(lip);
  const floor = new T.Mesh(new T.PlaneGeometry(160, 160), new T.MeshStandardMaterial({ color: 0x0b141b, roughness: 0.6, metalness: 0.1, transparent: true, opacity: 0.84 })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; intro.add(floor);

  /* layers */
  /* lit platform top: a pool of light, fine rings and tick marks, polished enough to pick up reflections */
  const topT = canvasTex(1024, 1024, (g) => {
    const f = g.createRadialGradient(512, 512, 20, 512, 512, 512); f.addColorStop(0, '#8fb2ba'); f.addColorStop(0.45, '#56737d'); f.addColorStop(1, '#22343d'); g.fillStyle = f; g.fillRect(0, 0, 1024, 1024);
    g.strokeStyle = 'rgba(150,235,224,.30)'; g.lineWidth = 1.6; [250, 372, 470].forEach((r) => { g.beginPath(); g.arc(512, 512, r, 0, 7); g.stroke(); });
    for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2, r = i % 10 ? 462 : 450; g.beginPath(); g.moveTo(512 + Math.cos(a) * r, 512 + Math.sin(a) * r); g.lineTo(512 + Math.cos(a) * 470, 512 + Math.sin(a) * 470); g.stroke(); }
  });
  const topG = new T.CircleGeometry(5.52, 8), topM = new (low ? T.MeshStandardMaterial : T.MeshPhysicalMaterial)({ color: 0x64808c, map: topT, roughness: 0.4, metalness: 0.45, ...(low ? {} : { clearcoat: 0.4, clearcoatRoughness: 0.35 }) });
  const stages = buildStages();
  stages.forEach((s, i) => {
    s.y = layerY(i); s.g.position.y = s.y;
    const pl = new T.Mesh(new T.CylinderGeometry(5.6, 5.6, 0.42, 8), plinthM); pl.position.y = -2.32; pl.rotation.y = Math.PI / 8; pl.receiveShadow = true;
    const l = new T.Mesh(new T.CylinderGeometry(5.62, 5.62, 0.03, 8), lipM); l.position.y = -2.5; l.rotation.y = Math.PI / 8;
    const tp = new T.Mesh(topG, topM); tp.rotation.set(-Math.PI / 2, 0, Math.PI / 8); tp.position.y = -2.106; tp.receiveShadow = true;
    s.g.add(pl, l, tp); scene.add(s.g);
  });
  const arch = architecture(); arch.g.position.y = TOP; scene.add(arch.g);
  const mon = expansion(low, peakMark()); mon.g.position.y = MON; scene.add(mon.g);

  const model = buildModel(low, peakMark()); model.forEach((s, i) => { s.y = PIL + i * GAP; s.g.position.y = s.y; scene.add(s.g); });
  const stageAt = (k) => k <= N ? stages[k - 1] : model[k - N - 2];

  /* a sea of cloud at the summit */
  const seaU = { t: { value: 0 }, uFog: skyU.uFog };
  const sea = new T.Group(); sea.position.y = TOP - 4.4; scene.add(sea);
  for (let i = 0; i < 6; i++) {
    const m = new T.Mesh(new T.PlaneGeometry(320, 320), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...seaU, k: { value: i } }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `varying vec3 w;uniform float t,k;uniform vec3 uFog;${NOISE}
      void main(){vec2 p=w.xz*.055+vec2(t*.02+k*.03,k*.11);float f=fbm(p+fbm(p*1.7)*.8);float r=length(w.xz);
      float a=smoothstep(.30+k*.055,.72+k*.03,f)*smoothstep(3.,11.,r)*smoothstep(160.,50.,r);
      gl_FragColor=vec4(mix(uFog*.75,vec3(.42,.6,.62),k/6.*.8+f*.3-.1)*(.55+.45*smoothstep(-60.,60.,w.x)),a*.62);}` }));
    m.rotation.x = -Math.PI / 2; m.position.y = i * 0.42; m.renderOrder = 3; sea.add(m);
  }

  /* post */
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: low ? 2 : 4 });
  const comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(scene, cam));
  if (!low) comp.addPass(new UnrealBloomPass(new T.Vector2(4, 4), 0.22, 0.6, 0.92));
  comp.addPass(new OutputPass());
  const fin = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, veil: { value: 0 }, asp: { value: 1 }, sy: { value: 0 }, col: { value: new T.Color() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse;uniform float t,veil,asp,sy;uniform vec3 col;${NOISE}
    void main(){vec3 c=texture2D(tDiffuse,u).rgb;
    if(veil>.002){vec2 p=vec2(u.x*asp*1.6,u.y*1.9+sy);float f=fbm(p+fbm(p*1.6+t*.05)*.9);float a=smoothstep(1.02-veil*1.25,1.35-veil*1.05,f+.25*veil);c=mix(c,col*(.72+.5*f),clamp(a,0.,1.)*min(1.,veil*1.4));}
    float v=length((u-.5)*vec2(1.05,1.));c*=1.-.42*smoothstep(.35,.85,v);
    c+=(h2(u*vec2(917.,613.)+fract(t))-.5)*.022;gl_FragColor=vec4(c,1.);}` });
  comp.addPass(fin);

  let W = 1, Hh = 1, tall = false, fit = 1;
  function resize(w, h) {
    W = w; Hh = h; tall = w <= 860 || w / h < 1; const pr = Math.min(devicePixelRatio || 1, low ? 1.5 : 2);
    R.setPixelRatio(pr); R.setSize(w, h, false); comp.setPixelRatio(pr); comp.setSize(w, h); cam.aspect = w / h;
    const usable = tall ? w / h : (w / h) * 0.62; fit = Math.max(1, (tall ? 1.14 : 1.34) / usable); fin.uniforms.asp.value = w / h;
    // The hall grows with the camera distance, so its piers never stand between camera and subject.
    const hall = Math.max(1, (fit * 19.6 + 3) / 22); piers.scale.set(hall, 1, hall); slit.scale.set(hall, 1, hall);
  }

  /* camera key for scene k (0 opening, 1..N layers, N+1 architecture, then the delivery model, END close) at q 0..1 */
  const A = { pos: V(), look: V(), ox: 0, oy: 0 }, B = { pos: V(), look: V(), ox: 0, oy: 0 };
  function shot(k, q, out, close = 0) {
    // Slow in, slow out: the camera is nearly at rest when a scene hands over to the next, so there is no kick.
    if (k < END && !still) q -= 0.85 * Math.sin(2 * Math.PI * q) / (2 * Math.PI);
    let az, el, r, y, ox = 0.17, oy = 0.2;
    if (k === 0) { az = lerp(0.5, 0.16, smooth(q)); el = lerp(0.46, 0.4, q); r = lerp(15.6, tall ? 20 : 18, smooth(q)); y = lerp(3.15, 3.5, q); ox = 0.2; oy = lerp(0.17, 0.25, smooth(q)); }
    else if (k <= N || (k > N + 1 && k < END)) { const s = stageAt(k), c = s.cam; az = lerp(...c.az, q); el = lerp(...c.el, q); r = lerp(...c.r, q); y = s.y + c.y - (tall ? (c.drop || 0) * Math.min(1, Math.max(0, fit - 1.5)) : 0); if (tall) r *= c.wide || 1; }
    else if (k === N + 1) { az = lerp(-0.6, -0.36, q); el = lerp(0.24, 0.15, q); r = 17; y = TOP + 1.2; }
    else { const c = smooth(close); az = lerp(-0.5 + 0.6 * q, 0.62, c); el = lerp(0.3, 0.5, c); r = lerp(21, tall ? 21 : 19.5, c); y = MON + lerp(2.2, 1.5, c); ox = 0.2; oy = lerp(0.05, 0.2, c); }
    r *= fit; out.look.set(0, y, 0); out.pos.set(Math.sin(az) * Math.cos(el) * r, y + Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);
    out.ox = tall ? 0 : ox; out.oy = tall ? oy : 0; return out;
  }

  const fogA = new T.Color(0x0a1119), fogB = new T.Color(0x2b5a60), v = V(), ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => { ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  /** f: {k, q, tr, step, open, active, veil, arch, enter} -> screen anchor of the active part, or null */
  function render(f, t, dt) {
    const q = still ? 0.6 : f.q, a = shot(f.k, f.k === END ? f.q : q, A, f.close), e = still ? (f.tr > 0.5 ? 1 : 0) : smooth(f.tr);
    if (e > 0 && f.k < END) { const b = shot(f.k + 1, still && f.k < END - 1 ? 0.6 : 0, B); a.pos.lerp(b.pos, e); a.look.lerp(b.look, e); a.ox = lerp(a.ox, b.ox, e); a.oy = lerp(a.oy, b.oy, e); }
    cam.position.copy(a.pos); cam.up.set(0, 1, 0);
    if (!still) { ptr.x += (ptr.tx - ptr.x) * 0.04; ptr.y += (ptr.ty - ptr.y) * 0.04; cam.position.x += ptr.x * 1.1; cam.position.y -= ptr.y * 0.6; }
    cam.lookAt(a.look); cam.setViewOffset(W, Hh, -a.ox * W, a.oy * Hh, W, Hh);
    const cy = a.look.y, h = smooth((cy - 10) / (TOP - 20));
    skyU.uH.value = h; skyU.uFog.value.copy(fogA).lerp(fogB, h); scene.fog.color.copy(skyU.uFog.value); scene.fog.density = 0.019 / Math.sqrt(fit) * (1 - 0.35 * h);
    sky.position.copy(cam.position);
    key.target.position.set(0, cy, 0); key.position.set(7, cy + 13, 9); rim.target.position.set(0, cy, 0); rim.position.set(-9, cy + 3, -8); key.intensity = 2.4 + h;
    intro.visible = cy < 16;
    if (intro.visible) info = hero.update(f.enter, f.k === 0 ? f.q : 1, t, dt, still);
    stages.forEach((s, i) => {
      s.g.visible = Math.abs(cy - s.y) < 10; if (!s.g.visible) return;
      const cur = f.k === i + 1; s.update(cur ? f.step : -2, cur ? f.open : 0, cur ? f.active : -1, t, dt, still);
    });
    model.forEach((s, i) => { s.g.visible = Math.abs(cy - s.y) < 10; if (!s.g.visible) return; const cur = f.k === i + N + 2; s.update(cur ? f.step : -2, 1, cur ? f.active : -1, t, dt, still); });
    arch.g.visible = cy > TOP - 24 && cy < TOP + 13; sea.visible = cy > TOP - 24;
    sea.position.y = cy < TOP + 12 ? TOP - 4.4 : cy > MON - 12 ? MON - 3.4 : PIL + Math.max(0, Math.min(M - 1, Math.round((cy - PIL) / GAP))) * GAP - 5.6;
    mon.g.visible = cy > MON - 14; if (mon.g.visible) { seaU.t.value = still ? 0 : t; mon.update(f.close, t, still ? 0 : ptr.x, still); }
    if (arch.g.visible) {
      const w = f.arch; seaU.t.value = still ? 0 : t;
      arch.slabs.forEach((s, i) => { const x = smooth(w * 3.4 - i * 0.16); s.position.y = -1.7 + i * 0.56 - (1 - x) * 3; s.visible = x > 0.01; s.scale.setScalar(0.6 + 0.4 * x); });
      arch.planes.forEach((p, i) => { const x = smooth(w * 3.2 - 1.45 - i * 0.65), sgn = i ? 1 : -1; p.position.set(sgn * (3.35 + (1 - x) * 9), 0.4, 0); p.visible = x > 0.01; });
    }
    fin.uniforms.t.value = still ? 0 : t; fin.uniforms.veil.value = f.veil; fin.uniforms.sy.value = cy * 0.11; fin.uniforms.col.value.copy(skyU.uFog.value).convertLinearToSRGB().lerp(v0, 0.22);
    comp.render(dt);

    if (f.active < 0) return null;
    cam.updateMatrixWorld();
    if (f.k !== N + 1 && f.k < END) { const p = stageAt(f.k).parts[f.active]; if (!p?.anchor) return null; p.g.updateWorldMatrix(true, false); v.copy(p.anchor).applyMatrix4(p.g.matrixWorld); }
    else if (f.k === N + 1) { const p = arch.planes[f.active]; v.set(0, 2.2, 1.9); p.updateWorldMatrix(true, false); v.applyMatrix4(p.matrixWorld); }
    else return null;
    v.project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * Hh];
  }
  const v0 = new T.Color(0x9fd0cc); let info = null;
  const project = (p) => { v.copy(p).project(cam); return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * Hh]; };

  /* compile everything up front so no scene stutters when first reached */
  async function warm() { stages.forEach((s) => { s.g.visible = true; s.update(9, 1, -1, 0, 1, false); }); model.forEach((s) => { s.g.visible = true; s.update(9, 1, -1, 1, 1, false); }); hero.update(9, 0, 3, 1, false); mon.update(1, 0, 0, false); await R.compileAsync(scene, cam);
    // Send every screen and model to the graphics card now, then draw each scene once behind the loading cover.
    const seen = new Set(); scene.traverse((o) => { for (const m of [o.material ?? []].flat()) for (const key of ['map', 'emissiveMap', 'roughnessMap']) if (m[key] && !seen.has(m[key])) { seen.add(m[key]); R.initTexture(m[key]); } });
    for (let k = 0; k <= END; k++) { render({ k, q: 0.9, tr: 0, step: 9, open: 1, active: -1, arch: 1, close: k === END ? 1 : 0, veil: 0, enter: 9 }, 1, 0.016); await new Promise((r) => setTimeout(r)); }
  }
  return { render, resize, warm, project, get hero() { return info; }, info: R.info, get tall() { return tall; } };
}
