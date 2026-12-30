// 3B motor: model paketi, tek ortak malzeme, karakter, araba, parçacık, sahne yöneticisi
import * as T from 'three'; import { Hat, hafif } from './gorsel.js';
export { T };
export const U = { night: { value: 0 }, bend: { value: 0 }, bendx: { value: 0 }, time: { value: 0 } };
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(b, a, Math.exp(-k * dt));
let H, buf; const G = {};
export async function loadModels(url, onp) {
  const r = await fetch(url), len = +r.headers.get('content-length') || 5e6; let b;
  if (r.body && onp) { const rd = r.body.getReader(), ch = []; let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; onp(Math.min(1, n / len)); } b = new Uint8Array(n); let o = 0; for (const c of ch) { b.set(c, o); o += c.length; } b = b.buffer; } else b = await r.arrayBuffer();
  const n = new DataView(b).getUint32(0, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); buf = b.slice(4 + n);
}
export const has = t => !!H.m[t];
export const tags = () => Object.keys(H.m);
function decode(r) {
  const p = new Uint16Array(buf, r.P, r.v * 3), P = new Float32Array(r.v * 3); for (let i = 0; i < r.v * 3; i++) P[i] = r.lo[i % 3] + p[i] / 65535 * r.s;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(buf, r.N, r.v * 3), 3, true)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(buf, r.C, r.v * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(buf, r.I, r.i), 1));
  if (r.J) { const j = new Uint8Array(buf, r.J, r.v), J = new Uint8Array(r.v * 4), W = new Uint8Array(r.v * 4); for (let i = 0; i < r.v; i++) { J[i * 4] = j[i]; W[i * 4] = 255; } g.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); }
  g.computeBoundingSphere(); g.computeBoundingBox(); g.keep = true; return g;
}
export function geo(t) { if (!H.m[t]) { console.warn('model yok', t); t = 'car/box'; } return G[t] ||= decode(H.m[t]); }
export function size(t) { const g = geo(t); return g.boundingBox.getSize(new T.Vector3()); }
// ---- malzeme
function patch(m, win) {
  m.onBeforeCompile = s => { hafif(s);
    s.uniforms.uNight = U.night; s.uniforms.uBend = U.bend; s.uniforms.uBendX = U.bendx;
    s.vertexShader = 'uniform float uBend,uBendX;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR_ALPHA\nvColor.rgb=pow(vColor.rgb,vec3(2.2));\n#endif').replace('#include <project_vertex>', '#include <project_vertex>\nfloat bz=mvPosition.z*mvPosition.z;mvPosition.y-=bz*uBend;mvPosition.x+=bz*uBendX;gl_Position=projectionMatrix*mvPosition;');
    if (win) s.fragmentShader = 'uniform float uNight;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.0,.72,.34)*step(.5,vColor.a)*uNight*.95;');
  }; m.customProgramCacheKey = () => 'kd' + win; return m;
}
export const MAT = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), 1);
export const CMAT = patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .38 }), 0);
export const GLOW = (c, o = 1) => { const m = new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: 2 }); return patch(m, 0); };
export const FLAT = c => patch(new T.MeshStandardMaterial({ color: c, roughness: .6 }), 0);
export function mesh(t, s = 1, shadow = true) { const m = new T.Mesh(geo(t), /^(car|sea|gun|chr|food|pir|road)/.test(t) ? CMAT : MAT); m.scale.setScalar(s); m.castShadow = shadow; m.receiveShadow = true; return m; }
// Çok sayıda durağan modeli tek geometriye çevirir. items: [tag,x,y,z,ry,s,tint?]
const _m = new T.Matrix4(), _q = new T.Quaternion(), _v = new T.Vector3(), _s = new T.Vector3(), _n = new T.Matrix3(), _e = new T.Euler();
export function merge(items, mat = MAT) {
  let nv = 0, ni = 0; for (const it of items) { const g = geo(it[0]); nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint8Array(nv * 4), I = new Uint32Array(ni); let o = 0, k = 0;
  for (const [t, x, y, z, ry = 0, s = 1, tint] of items) {
    const g = geo(t), p = g.attributes.position, n = g.attributes.normal.array, c = g.attributes.color.array, sc = Array.isArray(s) ? s : [s, s, s];
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(...sc)); const cs = Math.cos(ry), sn = Math.sin(ry), tc = tint && new T.Color(tint);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(_m); P[(o + i) * 3] = _v.x; P[(o + i) * 3 + 1] = _v.y; P[(o + i) * 3 + 2] = _v.z;
      const a = n[i * 3], b = n[i * 3 + 2]; N[(o + i) * 3] = a * cs + b * sn; N[(o + i) * 3 + 1] = n[i * 3 + 1]; N[(o + i) * 3 + 2] = -a * sn + b * cs;
      for (let q = 0; q < 4; q++) C[(o + i) * 4 + q] = c[i * 4 + q];
      if (tc) { const L = (c[i * 4] * .3 + c[i * 4 + 1] * .59 + c[i * 4 + 2] * .11) / 255, sat = Math.max(c[i * 4], c[i * 4 + 1], c[i * 4 + 2]) - Math.min(c[i * 4], c[i * 4 + 1], c[i * 4 + 2]); if (sat < 46 && L > .5 && !c[i * 4 + 3]) { const l = L * 1.22; C[(o + i) * 4] = Math.min(255, tc.r ** .4545 * 255 * l); C[(o + i) * 4 + 1] = Math.min(255, tc.g ** .4545 * 255 * l); C[(o + i) * 4 + 2] = Math.min(255, tc.b ** .4545 * 255 * l); } }
    }
    const ix = g.index.array; for (let i = 0; i < ix.length; i++) I[k++] = ix[i] + o; o += p.count;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 4, true)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere();
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}
// büyük birleşik modeli karelere böler (köşe verisi ortak, yalnız dizin ayrılır): kameranın görmediği kareler çizilmez, görüntü aynı kalır
export function karele(m, b = 4) {
  const g = m.geometry, P = g.attributes.position.array, I = g.index.array, K = new Map(); for (let i = 0; i < I.length; i += 3) { const x = Math.floor((P[I[i] * 3] + P[I[i + 1] * 3] + P[I[i + 2] * 3]) / 3 / b), z = Math.floor((P[I[i] * 3 + 2] + P[I[i + 1] * 3 + 2] + P[I[i + 2] * 3 + 2]) / 3 / b), k = x + ',' + z; let l = K.get(k); if (!l) K.set(k, l = []); l.push(I[i], I[i + 1], I[i + 2]); }
  const G = new T.Group(); for (const l of K.values()) { const q = new T.BufferGeometry(), B = new T.Box3(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(new T.BufferAttribute(new Uint32Array(l), 1)); for (const i of l) B.expandByPoint(_v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); q.boundingBox = B; q.boundingSphere = B.getBoundingSphere(new T.Sphere()); const n = new T.Mesh(q, m.material); n.castShadow = n.receiveShadow = true; G.add(n); }
  Object.defineProperty(G, 'material', { get: () => G.children[0].material, set: v => G.children.forEach(n => n.material = v) }); return G;
}
// ---- araç
const TG = {};
export function tinted(t, color) {
  if (!color) return geo(t); const k = t + color; if (TG[k]) return TG[k];
  const g = geo(t).clone(); g.keep = true; const c = g.attributes.color.array.slice(), tc = new T.Color(color), h = {}, o = {}; tc.getHSL(h, T.SRGBColorSpace);
  for (let i = 0; i < c.length; i += 4) if (c[i + 3] > 128) { const x = new T.Color().setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, T.SRGBColorSpace); x.getHSL(o, T.SRGBColorSpace); x.setHSL(h.h, h.s, clamp(o.l * (h.l / .5) + (h.l < .25 ? .02 : 0)), T.SRGBColorSpace); x.getRGB(_s, T.SRGBColorSpace); c[i] = x.r ** (1 / 2.2) * 255; c[i + 1] = x.g ** (1 / 2.2) * 255; c[i + 2] = x.b ** (1 / 2.2) * 255; }
  g.setAttribute('color', new T.BufferAttribute(c, 4, true)); return TG[k] = g;
}
export class Car extends T.Group {
  constructor(t, color, s = 1) {
    super(); this.tag = t; this.body = new T.Mesh(tinted(t, color), CMAT); this.body.castShadow = true; this.add(this.body); this.wh = [];
    for (const [n, p, r] of H.m[t]?.w || []) { const w = new T.Mesh(G[t + n] ||= decode(r), CMAT); w.position.set(...p); w.front = /front/.test(n); w.rotation.order = 'YXZ'; w.castShadow = true; this.add(w); this.wh.push(w); }
    this.scale.setScalar(s); this.tilt = 0;
  }
  spin(v, steer = 0, dt = .016) { for (const w of this.wh) { w.rotation.x += v * dt / .3; if (w.front) w.rotation.y = steer; } this.body.rotation.z = damp(this.body.rotation.z, clamp(steer * .25, -.12, .12), 8, dt); }
}
// ---- karakter
const CL = {};
function clip(n) {
  if (CL[n]) return CL[n]; const tr = H.clips[n].map(([b, p, t, v]) => p === 'r' ? new T.QuaternionKeyframeTrack(b + '.quaternion', t, v) : new T.VectorKeyframeTrack(b + '.position', t, v)); return CL[n] = new T.AnimationClip(n, -1, tr);
}
export class Char extends T.Group {
  constructor(name, s = 1) {
    super(); const r = H.m['chr/character-' + name], g = geo('chr/character-' + name); this.mdl = name;
    const bones = r.b.map(([n, , p, q]) => { const b = new T.Bone(); b.name = n; b.position.set(...p); b.quaternion.set(...q); return b; }), inv = r.b.map(x => { const m = new T.Matrix4(); if (x[4]) m.fromArray(x[4]); return m; });
    this.m = new T.SkinnedMesh(g, CMAT); r.b.forEach((x, i) => x[1] >= 0 ? bones[x[1]].add(bones[i]) : this.m.add(bones[i])); this.b = Object.fromEntries(bones.map(b => [b.name, b]));
    this.m.bind(new T.Skeleton(bones, inv), new T.Matrix4()); this.m.castShadow = true; this.m.frustumCulled = false; this.add(this.m); this.mx = new T.AnimationMixer(this.m); this.scale.setScalar(s); this.cur = null;
  }
  play(n, once = false, sp = 1, fade = .12) {
    if (this.cn === n && !once) { this.cur.timeScale = sp; return; } const a = this.mx.clipAction(clip(n)); a.reset(); a.timeScale = sp; a.setLoop(once ? T.LoopOnce : T.LoopRepeat); a.clampWhenFinished = true;
    if (this.cur && this.cur !== a) { this.cur.fadeOut(fade); a.fadeIn(fade); } a.play(); this.cur = a; this.cn = n; return a;
  }
  hold(tag, s = .55, both) { if (this.gun) this.gun.removeFromParent(); if (!tag) return; const g = this.gun = new T.Mesh(geo(tag), CMAT); g.scale.setScalar(s); g.position.set(-.13, -.04, .12); g.rotation.set(0, 0, 0); this.b['arm-right'].add(g); g.castShadow = true; }
  update(dt) { this.mx.update(dt); }
}
// ---- parçacık: tek InstancedMesh
export class Bits {
  constructor(scene, n = 260, g) {
    this.n = n; this.i = 0; this.p = []; this.m = new T.InstancedMesh(g || new T.BoxGeometry(1, 1, 1), patch(new T.MeshBasicMaterial(), 0), n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for (let i = 0; i < n; i++) { this.p.push({ l: 0 }); this.m.setMatrixAt(i, _m.makeScale(0, 0, 0)); this.m.setColorAt(i, new T.Color(1, 1, 1)); } scene.add(this.m);
  }
  add(x, y, z, vx, vy, vz, c, s = .12, life = .7, grav = 9, grow = 0) { const p = this.p[this.i]; Object.assign(p, { x, y, z, vx, vy, vz, s, l: life, L: life, g: grav, gr: grow, r: rnd(6) }); this.m.setColorAt(this.i, _c.set(c)); this.m.instanceColor.needsUpdate = true; this.i = (this.i + 1) % this.n; }
  burst(x, y, z, c, n = 14, v = 4, s = .13, life = .7, g = 9) { for (let i = 0; i < n; i++) { const a = rnd(6.28), u = rnd(.3, 1) * v; this.add(x, y, z, Math.cos(a) * u, rnd(.4, 1.2) * v, Math.sin(a) * u, Array.isArray(c) ? pick(c) : c, s * rnd(.6, 1.3), life * rnd(.6, 1.2), g); } }
  smoke(x, y, z, c = '#d8d2e0', s = .25) { this.add(x + rnd(-.1, .1), y, z, rnd(-.4, .4), rnd(.3, .9), rnd(-.4, .4), c, s, .6, -1, 1.2); }
  update(dt) { this.p.forEach((p, i) => { if (p.l <= 0) return; p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .03 && p.g > 0) { p.y = .03; p.vy *= -.4; p.vx *= .7; p.vz *= .7; } const k = Math.max(0, p.l / p.L), s = p.s * (p.gr ? (1 + (1 - k) * p.gr) * Math.sqrt(k) : Math.min(1, k * 2.5)); _m.compose(_v.set(p.x, p.y, p.z), _q.setFromEuler(_e.set(p.r + p.l * 6, p.r, p.l * 4)), _s.set(s, s, s)); this.m.setMatrixAt(i, _m); }); this.m.instanceMatrix.needsUpdate = true; }
}
const _c = new T.Color();
// ---- görüntüleyici
export const V = { r: null, w: 0, h: 0, dpr: 1, stage: null, slow: 0, fps: 60 };
export function initView(cv) {
  V.r = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); V.r.shadowMap.enabled = true; V.r.shadowMap.type = T.PCFSoftShadowMap; const mob = matchMedia('(pointer: coarse)').matches; if (mob) V.r.shadowMap.type = T.PCFShadowMap; V.hat = new Hat(V.r, { ad: 'kose', tel: mob, isik: [.42, 1.45], a: { ao: .9, aoR: .5, bloom: .5, esik: 1.1, poz: 1.04, doy: 1.02, kon: .1 } }); V.hat.g.eleme = 0; /* dünya gölgelendiricide bükülüyor, kutu testi yanılır */ resize(); addEventListener('resize', resize);
}
export function resize() { V.w = innerWidth; V.h = innerHeight; const mw = Math.min(V.w, V.h * .72); V.w = Math.round(V.w > mw * 1.02 ? mw : V.w); V.hat.boyut(V.w, V.h); document.documentElement.style.setProperty('--vw', V.w / 100 + 'px'); V.stage?.resize?.(); if (V.stage) fit(V.stage); }
function fit(s) { s.cam.aspect = V.w / V.h; s.cam.updateProjectionMatrix(); }
export class Stage {
  constructor({ sky = '#8fd3ff', fog, fov = 50, sun = 2.4, hemi = 1.5, shadow = 14, dir = [6, 12, 5], far = 260, ground = '#c9b6a0' } = {}) {
    this.scene = new T.Scene(); this.scene.background = new T.Color(sky); if (fog) this.scene.fog = new T.Fog(fog[2] || sky, fog[0], fog[1]); this.cam = new T.PerspectiveCamera(fov, V.w / V.h, .1, far);
    this.hemi = new T.HemisphereLight('#eaf3ff', ground, hemi); this.scene.add(this.hemi); const s = this.sun = new T.DirectionalLight('#fff0d4', sun); this.sdir = new T.Vector3(...dir); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); const c = s.shadow.camera; c.left = c.bottom = -shadow; c.right = c.top = shadow; c.far = 60; s.shadow.bias = -.0012; s.shadow.normalBias = .03; this.scene.add(s, s.target); V.hat.cevre(this.scene, { ust: sky, ufuk: '#' + new T.Color(sky).lerp(new T.Color('#ffffff'), .5).getHexString(), yer: ground, gun: '#fff0d4', yon: new T.Vector3(...dir), g: .6 }); this.bits = new Bits(this.scene); this.sh = 0; this.t = 0; this.follow(0, 0, 0);
  }
  follow(x, y, z) { x = Math.round(x / 2) * 2; z = Math.round(z / 2) * 2; this.sun.target.position.set(x, y, z); this.sun.position.set(x, y, z).add(this.sdir.clone().multiplyScalar(2)); }
  shake() { } // ekran sarsıntısı bilerek yok (mide bulantısı)
  tick(dt) { this.t += dt; this.update?.(dt); this.bits.update(dt); if (this.sh > 0) { this.cam.position.x += rnd(-1, 1) * this.sh * .3; this.cam.position.y += rnd(-1, 1) * this.sh * .3; this.sh = Math.max(0, this.sh - dt * 2.2); } }
  project(x, y, z) { _v.set(x, y, z).applyMatrix4(this.cam.matrixWorldInverse); const bz = _v.z * _v.z; _v.y -= bz * U.bend.value; _v.x += bz * U.bendx.value; _v.applyMatrix4(this.cam.projectionMatrix); return [(_v.x + 1) / 2 * V.w, (1 - _v.y) / 2 * V.h, _v.z < 1]; }
  dispose() { this.onDispose?.(); this.scene.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.skeleton) o.skeleton.dispose(); }); this.sun.shadow.map?.dispose(); }
}
export function setStage(s) { V.stage = s; V.sf = 0; U.bend.value = s.bend || 0; U.bendx.value = 0; s.resize?.(); fit(s); }
export function frame(dt) {
  const s = V.stage; if (!s) return; U.time.value += dt; s.tick(dt); { const sm = V.r.shadowMap; sm.autoUpdate = !s.lazy; if (s.lazy && (V.sf = (V.sf || 0) + 1) % s.lazy === 1) sm.needsUpdate = true; V.hat.kilit = V.lock; V.hat.ciz(s.scene, s.cam, s.sun); };
  V.fps = lerp(V.fps, 1 / Math.max(dt, .001), .03);
}
export const ray = new T.Raycaster();
export function hitPlane(s, x, y, h = 0) { ray.setFromCamera(new T.Vector2(x / V.w * 2 - 1, 1 - y / V.h * 2), s.cam); const d = ray.ray; const k = (h - d.origin.y) / d.direction.y; return k > 0 ? d.origin.clone().addScaledVector(d.direction, k) : null; }
