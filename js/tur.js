// Tur: araba kendi gider, oyuncu köşeleri döner. Yanan köşeyi dönmek para verir, düz geçmek seriyi bitirir.
import { T, V, Car, GLOW, FLAT, pick, clamp, damp, rnd } from './gfx.js'; import * as D from './db.js'; import * as St from './state.js'; import { P, NX, NZ, wpos, PLACE, DAT } from './city.js';
export const DV = [[1, 0], [0, 1], [-1, 0], [0, -1]], K = { don: .95, keskin: 1.45, gec: .34, sari: 5.5, seri: 12, kose: .0072, teslim: .1, ceza: 6 };
const nid = (i, j) => j * NX + i, ij = n => [n % NX, Math.floor(n / NX)], kis = a => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new T.Matrix4(), _v = new T.Vector3(), _s = new T.Vector3(), _q = new T.Quaternion(), _i = new T.Quaternion(), _u = new T.Vector3(0, 1, 0);
export class Tur {
  constructor(city, o) {
    const S = St.S, st = k => St.carStat(S.car, k); this.c = city; this.o = o; this.t = 0; this.sp = 3.5 + Math.min(12, st('sp')) * .13; this.keskinW = K.keskin + st('gr') * .03; this.F = this.f = 46 + Math.min(14, st('hp')) * 2.2;
    this.para = this.n = this.kes = this.tes = this.kasa = this.seri = this.enS = this.ek = this.sonduT = this.carpt = 0; this.u = St.u() * St.mul('pay'); this.full = St.quota('tur', St.TURQ) > 0 ? 1 : .4; this.mats = {};
    // açık semtlerin çevresindeki yollar
    const ac = (x, z) => { const d = DAT(x, z); return d && !St.lock(D.DIST.find(q => q.id === d).lv); }; this.E = Array.from({ length: NX * NZ }, () => [0, 0, 0, 0]);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) for (let d = 0; d < 4; d++) { const a = i + DV[d][0], b = j + DV[d][1]; if (a < 0 || b < 0 || a >= NX || b >= NZ) continue; const x = (i + a) / 2 * P, z = (j + b) / 2 * P; if (DV[d][0] ? ac(x, z - 1) || ac(x, z + 1) : ac(x - 1, z) || ac(x + 1, z)) this.E[nid(i, j)][d] = 1; }
    this.N = this.E.map((e, n) => ({ n, on: e.some(x => x), l: 0 })); const A = this.A = this.N.filter(x => x.on), yakin = (x, z) => [...A].sort((a, b) => this.uz(a.n, x, z) - this.uz(b.n, x, z))[0].n;
    this.B = {}; for (const i in S.biz) (this.B[yakin(...wpos(PLACE[i]))] ||= []).push(i); // işletmeler en yakın köşede
    this.a = yakin(city.mx, city.mz); this.d = [3, 0, 2, 1].find(d => this.E[this.a][d]); this.s = 0; this.q = this.arc = this.gecti = this.W = this.yuk = null; this.sag = 0;
    const G = this.g = new T.Group(); city.scene.add(G); this.coin = new T.InstancedMesh(new T.CylinderGeometry(.42, .42, .13, 20).rotateX(.5), FLAT('#ffc21a'), A.length); this.coin.material.emissive.set('#8a5200'); this.halka = new T.InstancedMesh(new T.RingGeometry(.52, .72, 26).rotateX(-Math.PI / 2), GLOW('#ffd84a', .85), A.length); for (const m of [this.coin, this.halka]) { m.frustumCulled = false; G.add(m); } this.pul = A.map(() => 0);
    this.fr = new T.Mesh(new T.RingGeometry(.66, .84, 40).rotateX(-Math.PI / 2), GLOW('#3fe07a', .95)); this.fr.renderOrder = 5; this.fr.material.depthTest = false; G.add(this.fr); this.fd = -1;
    this.me = city.me; this.me.scale.setScalar(.43); this.ang = Math.atan2(...DV[this.d]); this.pos = this.w(this.a); this.vis = [...this.pos]; this.wt = S.lv >= 3 ? 9 : 1e9; this.dok = 0; this.P = []; this.paketler(); this.el = o.layer; this.dom(); this.say(0);
  }
  w(n) { const [i, j] = ij(n); return [i * P, j * P]; } uz(n, x, z) { const [a, b] = this.w(n); return Math.hypot(a - x, b - z); } mesafe(a, b) { const [i, j] = ij(a), [k, l] = ij(b); return Math.abs(i - k) + Math.abs(j - l); }
  nx(n, d) { return n + DV[d][0] + DV[d][1] * NX; } get hed() { return this.nx(this.a, this.d); } uclar(n, d) { return [0, 1, 2, 3].filter(q => this.E[n][q] && q !== (d + 2) % 4); }
  paketler() { this.P = []; const js = Object.keys(D.JOBS).filter(i => !St.lock(D.JOBS[i].lv)); for (let k = 0; k < (this.A.length > 9 ? 2 : 1); k++) { const b = this.A.filter(x => this.mesafe(x.n, this.a) >= 2 && !this.P.some(p => p.n === x.n) && !this.B[x.n]); this.P.push({ j: pick(js), n: pick(b.length ? b : this.A).n }); } }
  dom() {
    const L = this.yuk ? [{ n: this.yuk.v, i: this.o.icon(this.yuk.j), c: 'hdf' }] : this.P.map(p => ({ n: p.n, i: this.o.icon(p.j), c: '' })); for (const n in this.B) if (this.B[n].reduce((s, i) => s + St.tickBiz(i).a, 0) > St.u() * .02) L.push({ n: +n, i: this.o.biz(this.B[n][0]), c: 'bz' });
    this.el.innerHTML = L.map(l => `<div class="tp ${l.c}"><div>${this.o.im(l.i)}</div></div>`).join('') + '<div class="yon"><svg viewBox="0 0 24 24"><path d="M3 4l18 8-18 8 4-8z"/></svg></div>'; this.L = L.map((l, i) => ({ ...l, e: this.el.children[i] })); this.okE = this.el.lastChild;
  }
  // ilk turda sırayla dört kısa söz
  say(m) { if (St.S.st['run:tur'] || m <= (this.ms ?? -1)) return; this.ms = m; this.o.msg(['Dönmek istediğin yöne kaydır', 'Yanan köşeyi dön, para kazan', 'Köşedeki paketi al', 'Paketi yeşil yere götür'][m] || ''); }
  // ---- girdi
  down(x, y) { this.dn = [x, y]; } up() { this.dn = null; }
  move(x, y) { const d = this.dn; if (!d) return; const a = x - d[0], b = y - d[1]; if (Math.max(Math.abs(a), Math.abs(b)) < Math.max(16, V.w * .045)) return; this.yon(Math.abs(a) > Math.abs(b) ? (a > 0 ? 0 : 2) : b > 0 ? 1 : 3); this.dn = [x, y]; }
  yon(d) {
    if (this.bit || d === (this.d + 2) % 4) return; if (d === this.d) { this.q = null; return; } if (this.arc) { this.q = { d, r: 9 }; return; }
    if (this.gecti && !this.gecti.dondu && this.s < K.gec && this.E[this.a][d]) { this.seri = this.gecti.seri; this.sonduT = 0; this.don(this.a, d, .14, 1); return; } // köşeyi yeni geçtiyse geç sayılmaz
    this.q = { d, r: P - this.s };
  }
  // ---- köşe
  don(n, d, r, keskin, zor) {
    const [x, z] = this.w(n), a = DV[this.d], b = DV[d], y0 = Math.atan2(...a); this.arc = { n, d, r, a, b, x0: x - a[0] * r, z0: z - a[1] * r, k: 0, L: r * 1.5708, y0, da: kis(Math.atan2(...b) - y0), ks: keskin }; this.q = this.gecti = null; this.odeme(n, keskin, zor); if (keskin) this.o.snd('brake', .9 + rnd(.3));
  }
  odeme(n, keskin, zor) {
    const N = this.N[n]; if (N.l > 0) return; N.l = K.sari + Math.min(4, this.A.length * .12); if (!zor) this.seri++; this.enS = Math.max(this.enS, this.seri); this.n++; if (keskin) this.kes++;
    const m = 1 + Math.min(K.seri, Math.max(0, this.seri - 1)) * .14, v = Math.max(1, Math.round(this.u * K.kose * m * (keskin ? 1.5 : 1) * this.full)), [x, z] = this.w(n); this.para += v; this.c.bits.burst(x, .3, z, ['#ffcf24', '#ffe98a'], keskin ? 14 : 7, keskin ? 4 : 2.8, .12, .6); this.o.snd('coin', 1 + Math.min(12, this.seri) * .055); this.o.yaz('+' + this.o.fmt(v), x, z, keskin ? 2 : this.seri > 4 ? 1 : 0); this.o.hud(this); this.say(this.n > 5 ? 2 : this.n > 1 ? 1 : 0);
  }
  var(n, duz) { // köşeye varış: teslim, paket, kasa, düz geçiş
    const [x, z] = this.w(n);
    if (this.yuk?.v === n) { const J = D.JOBS[this.yuk.j], v = Math.round(this.u * K.teslim * J.p * (.6 + this.yuk.m * .16) * this.full); this.para += v; this.f = Math.min(this.F, this.f + 5.5 * .72 ** this.tes); this.tes++; if (J.mat) this.mats[J.mat[0]] = (this.mats[J.mat[0]] || 0) + J.mat[1] * .25 * this.full; this.yuk = null; this.a0 = n; this.paketler(); this.o.snd('claim'); this.o.yaz('Teslim +' + this.o.fmt(v), x, z, 3); this.c.bits.burst(x, .5, z, ['#3fe07a', '#fff', '#ffcf24'], 26, 4.5, .15, .9); this.say(4); this.dom(); this.o.hud(this); }
    else if (!this.yuk) { const p = this.P.find(p => p.n === n); if (p) { const u = k => this.A.filter(q => this.mesafe(q.n, n) >= k), v = pick(u(3).length ? u(3) : u(2)).n; this.yuk = { j: p.j, v, m: this.mesafe(v, n) }; this.o.snd('power'); this.c.bits.burst(x, .5, z, '#fff', 10, 3, .12, .5); this.say(3); this.dom(); } }
    if (this.B[n]) { let v = 0; for (const i of this.B[n]) if (St.tickBiz(i).a > St.u() * .02) v += St.collect(i)?.c || 0; if (v) { const e = Math.round(v * .2); this.kasa += v; this.ek += e; this.o.snd('cash'); this.o.yaz('Kasa +' + this.o.fmt(v + e), x, z, 3); this.c.bits.burst(x, .8, z, ['#2fb566', '#dff8e8', '#ffcf24'], 34, 5, .16, 1); this.dom(); this.o.hud(this); } }
    if (duz) { this.gecti = { seri: this.seri }; if (this.N[n].l <= 0 && this.seri > 1) { this.seri = 0; this.sonduT = K.gec / this.sp; } }
  }
  // ---- çekici
  cek(dt) {
    this.wt -= dt; if (!this.W) { if (this.wt > 0) return; const u = this.A.filter(q => this.mesafe(q.n, this.a) >= 3); if (!u.length) { this.wt = 4; return; } const a = pick(u).n; this.W = { a, d: this.uclar(a, 9)[0], s: 0, m: new Car('car/truck-flat', '#3a3f4c', .34), r: new T.Mesh(new T.RingGeometry(.7, .92, 30).rotateX(-Math.PI / 2), GLOW('#ff4a3d', .9)) }; this.g.add(this.W.m, this.W.r); }
    const w = this.W; w.s += dt * this.sp * .62; if (w.s >= P) { w.s -= P; w.a = this.nx(w.a, w.d); const o = this.uclar(w.a, w.d); w.d = Math.random() < .5 ? o.sort((x, y) => this.mesafe(this.nx(w.a, x), this.a) - this.mesafe(this.nx(w.a, y), this.a))[0] : pick(o); }
    const [x, z] = this.w(w.a), X = x + DV[w.d][0] * w.s, Z = z + DV[w.d][1] * w.s; w.m.position.set(X, .04, Z); w.m.rotation.y += kis(Math.atan2(...DV[w.d]) - w.m.rotation.y) * Math.min(1, dt * 9); w.m.spin(4, 0, dt); w.r.position.set(X, .08, Z);
    if (this.dok <= 0 && !this.bit && Math.hypot(X - this.pos[0], Z - this.pos[1]) < .85) { this.dok = 2.2; this.seri = 0; this.f = Math.max(.5, this.f - K.ceza); this.carpt++; this.o.snd('crash'); this.o.vib(40); this.c.bits.burst(X, .4, Z, ['#ff6a4d', '#3a3f4c', '#fff'], 24, 4.5, .15, .8); this.o.yaz('Çekiciye çarptın', X, Z, 4); w.m.removeFromParent(); w.r.removeFromParent(); w.r.geometry.dispose(); this.W = null; this.wt = 11; this.o.hud(this); }
  }
  tick(dt) {
    this.t += dt; this.dok -= dt; for (const N of this.A) if (N.l > 0) N.l -= dt; if (this.sonduT > 0 && (this.sonduT -= dt) <= 0) { this.o.yaz('Düz geçtin, seri bitti', ...this.w(this.a), 4); this.o.snd('no'); this.o.hud(this); }
    if (this.bit) { this.bit += dt; this.hz *= Math.exp(-dt * 3.2); if (this.bit > 1.1 && !this.son) { this.son = 1; this.o.done(this); return; } } else { this.f -= dt; if (this.f <= 0) { this.f = 0; this.bit = .001; this.hz = this.sp; this.o.snd('fail'); } else if (this.f < 8 && Math.floor(this.f) !== this.fs) { this.fs = Math.floor(this.f); this.o.snd('tick', this.f < 4 ? 1.4 : 1); } if (this.o.bot) this.robot(); }
    let v = (this.bit ? this.hz : this.sp * (1 + Math.min(12, this.seri) * .014)) * dt;
    while (v > 1e-5) {
      if (this.arc) { const a = this.arc, q = Math.min(v, a.L - a.k); a.k += q; v -= q; const k = a.k / a.L, h = k * 1.5708, s = Math.sin(h) * a.r, c = (1 - Math.cos(h)) * a.r; this.pos = [a.x0 + a.a[0] * s + a.b[0] * c, a.z0 + a.a[1] * s + a.b[1] * c]; this.ang = a.y0 + a.da * k; this.kay = a.ks ? Math.sin(h * 2) * Math.sign(a.da) : 0; if (a.k >= a.L - 1e-6) { this.a = a.n; this.d = a.d; this.s = a.r; this.arc = null; this.kay = a.ks ? Math.sign(a.da) * .8 : 0; } continue; }
      const n = this.hed, rem = P - this.s; let q = this.q && this.E[n][this.q.d] ? this.q : null, zor = 0; if (!q && !this.E[n][this.d] && rem < .5) { q = { d: this.uclar(n, this.d).sort((a, b) => (this.N[this.nx(n, a)].l > 0) - (this.N[this.nx(n, b)].l > 0))[0], r: 9 }; zor = 1; }
      if (q && rem <= K.don + 1e-6) { this.don(n, q.d, clamp(rem, .14, K.don), !zor && q.r <= this.keskinW ? 1 : 0, zor); this.var(n); continue; }
      const step = Math.max(1e-5, Math.min(v, q ? rem - K.don : rem)); this.s += step; v -= step; const [x, z] = this.w(this.a); this.pos = [x + DV[this.d][0] * this.s, z + DV[this.d][1] * this.s]; this.ang = Math.atan2(...DV[this.d]); if (this.s > .9) this.kay = 0; if (this.s >= P - 1e-6) { this.a = n; this.s = 0; this.var(n, 1); this.o.hud(this); }
    }
    this.cek(dt); this.ciz(dt);
  }
  ciz(dt) {
    const c = this.c, m = this.me, b = Math.exp(-26 * dt); this.vis[0] = this.pos[0] + (this.vis[0] - this.pos[0]) * b; this.vis[1] = this.pos[1] + (this.vis[1] - this.pos[1]) * b; this.sag = damp(this.sag, (this.kay || 0) * .62, 12, dt); m.position.set(this.vis[0], .05, this.vis[1]); m.rotation.y = this.ang + this.sag; m.spin(9, this.sag * -.7, dt); c.mx = this.vis[0]; c.mz = this.vis[1];
    if (Math.abs(this.sag) > .12) for (const k of [-.14, .14]) c.bits.smoke(this.vis[0] - Math.sin(this.ang) * .3 + Math.cos(this.ang) * k, .08, this.vis[1] - Math.cos(this.ang) * .3 - Math.sin(this.ang) * k, this.seri > 5 ? '#ffcf8a' : '#ffffff', .085);
    this.A.forEach((N, i) => { const h = N.l > 0 ? 0 : 1, k = Math.max(1e-4, this.pul[i] = damp(this.pul[i], h, h ? 7 : 18, dt)), [x, z] = this.w(N.n); _m.compose(_v.set(x, .62 + Math.sin(this.t * 2.4 + i) * .07, z), _q.setFromAxisAngle(_u, this.t * 2.2 + i), _s.setScalar(k)); this.coin.setMatrixAt(i, _m); _m.compose(_v.set(x, .07, z), _i, _s.setScalar(k)); this.halka.setMatrixAt(i, _m); }); this.coin.instanceMatrix.needsUpdate = this.halka.instanceMatrix.needsUpdate = true;
    const fd = Math.ceil(this.f / this.F * 40); if (fd !== this.fd) { this.fd = fd; this.fr.geometry.dispose(); this.fr.geometry = new T.RingGeometry(.66, .84, Math.max(3, fd), 1, Math.PI / 2, Math.max(.001, fd / 40 * 6.283)).rotateX(-Math.PI / 2); this.fr.material.color.set(fd > 14 ? '#3fe07a' : fd > 7 ? '#ffb02e' : '#ff5a45'); } this.fr.position.set(this.vis[0], .1, this.vis[1]);
    c.tx = clamp(this.vis[0] + DV[this.d][0] * 1.1, 2, 18); c.tz = clamp(this.vis[1] + DV[this.d][1] * 1.3, 1, 26); // kamera dönmez, yumuşak izler
    for (const t of c.cars) { const y = Math.hypot(t.position.x - this.vis[0], t.position.z - this.vis[1]) < 1.05; t.kc = damp(t.kc || 0, y ? .36 : 0, y ? 12 : 3, dt); }
  }
  yer() { // iğneler ve yön oku
    const c = this.c; let en = null; c.cam.updateMatrixWorld(); for (const l of this.L) { const [x, z] = this.w(l.n), [a, b] = c.project(x, 1.1, z), dis = a < 14 || a > V.w - 14 || b < V.h * .18 || b > V.h - 10, u = this.uz(l.n, ...this.pos); l.e.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; l.e.style.opacity = dis ? 0 : 1; if (l.c !== 'bz' && (!en || u < en.u)) en = { u, a, b, dis, h: l.c }; }
    if (en?.dis) { const [mx, mz] = c.project(this.vis[0], .3, this.vis[1]), A = Math.atan2(en.b - mz, en.a - mx), r = V.w * .19; this.okE.style.cssText = `opacity:1;transform:translate(${mx + Math.cos(A) * r}px,${mz + Math.sin(A) * r}px) rotate(${A}rad);color:${en.h ? '#3fe07a' : '#fff'}`; } else this.okE.style.opacity = 0;
  }
  // ---- sınama robotu: beceri 0-1
  robot() {
    const n = this.hed, rem = P - this.s, sk = this.o.bot, key = n + '/' + this.a; if (this.arc || this.rb === key || rem > (sk > .6 ? 1.3 : 2.6)) return; this.rb = key; const hd = this.yuk ? [this.yuk.v] : this.P.map(p => p.n);
    const ara = (n, d, der, tt, yak) => { let b = [-1e9, d]; for (const q of this.uclar(n, d)) { const lit = this.N[n].l <= tt && !yak.includes(n), m = this.nx(n, q); let v = lit ? (q !== d ? 1 : -1.6) : 0; if (hd.includes(m)) v += 4 / (1 + tt * .3); if (this.W && (this.W.a === m || this.nx(this.W.a, this.W.d) === m)) v -= 4 / (1 + tt); if (this.B[m]) v += .5; if (der) v += ara(m, q, der - 1, tt + P / this.sp, lit && q !== d ? [...yak, n] : yak)[0] * .92; v -= Math.min(...hd.map(h => this.mesafe(m, h))) * .06; if (v > b[0]) b = [v, q]; } return b; };
    const y = Math.random() < sk * .5 + .5 ? ara(n, this.d, sk > .6 ? 6 : 2, 0, [])[1] : pick([0, 1, 2, 3]); if (y !== this.d) this.yon(y);
  }
  dispose() { const c = this.c; c.tur = null; this.g.removeFromParent(); this.g.traverse(o => { if (o.geometry && !o.geometry.keep) o.geometry.dispose(); }); this.coin.dispose(); this.halka.dispose(); this.me.scale.setScalar(.24); this.me.body.rotation.z = 0; this.me.rotation.y = this.ang; for (const t of c.cars) t.kc = 0; this.el.innerHTML = ''; c.path = []; }
}
