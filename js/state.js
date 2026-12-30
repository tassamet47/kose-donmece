// Oyun durumu ve ekonomi. DOM'a dokunmaz; Node'da da çalışır (tools/sim.mjs).
import * as D from './db.js';
export const env = { now: () => Date.now(), store: null, rnd: Math.random };
const KEY = 'kose-donmece-1', HR = 3600e3; export let S; const L = {};
export const on = (e, f) => (L[e] ||= []).push(f); export const emit = (e, ...a) => (L[e] || []).forEach(f => f(...a));
const R = () => env.rnd(), pick = a => a[Math.floor(R() * a.length)];
export const today = (t = env.now()) => { const d = new Date(t - 4 * HR); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };   // gün 04:00'te değişir
export const tillReset = () => { const d = new Date(env.now() - 4 * HR); d.setHours(24, 0, 0, 0); return d - (env.now() - 4 * HR); };
const fresh = () => ({ v: 1, name: '', cash: 0, dia: 20, xp: 0, lv: 1, st: {}, mat: { hurda: 0, devre: 0, balik: 0, celik: 0 }, cars: { sedan: { k: 5 } }, car: 'sedan', boat: '', fam: {}, cry: 0, guns: { a: 0 }, gun: 'a', vest: 0, pat: {}, crew: {}, mate: '', cards: 1, pity: 0, biz: {}, gates: {}, floor: 0, idle: env.now(), coll: 0, collD: 0, lad: {}, titles: [], title: '', best: {}, spots: {}, streak: 0, streakD: 0, seri: 0, start: env.now(), day: null, hist: [], set: { snd: 1, mus: 1, vib: 1, q: 0 }, tut: 0 });
const newDay = () => ({ d: today(), c: {}, q: {}, ch: 0, spC: 0, spD: 0, rbC: 0, rbD: 0, est: 0, coll: 0, free: 1, sweep: 3, sale: {}, earnC: 0, earnD: 0, earnX: 0, done: 0, xp0: S.xp, lv0: S.lv });
export function load(str) {
  let o = null; try { o = JSON.parse(str ?? env.store?.getItem(KEY)); } catch { } const f = fresh();
  S = o && o.v ? { ...f, ...o, set: { ...f.set, ...o.set }, mat: { ...f.mat, ...o.mat } } : f; roll(); return !!o;
}
export function reset() { S = fresh(); roll(); save(); }
let sv = 0; export const save = () => { S.saved = env.now(); try { env.store?.setItem(KEY, JSON.stringify(S)); } catch { emit('savefail'); } };
export const dirty = () => { emit('change'); if (!env.store) return; clearTimeout(sv); sv = setTimeout(save, 250); };
export const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
export const fromCode = c => { try { const o = JSON.parse(decodeURIComponent(escape(atob(c.trim())))); if (!o.v || !o.cars) return false; load(JSON.stringify(o)); save(); return true; } catch { return false; } };
export function roll() {
  if (S.day && today() <= S.day.d) return false; const old = S.day;
  if (old) { S.hist.push([old.d, pts(old), Math.round(old.earnC), old.earnD]); S.hist = S.hist.slice(-30); }
  S.day = newDay(); S.day.est = dayEst(); emit('day', old); return true;
}
// ---- yardımcı
export const u = () => D.U(S.lv); export const lock = l => S.lv < l;
export const bump = (k, n = 1) => { S.st[k] = (S.st[k] || 0) + n; }; const high = (k, n) => { S.st[k] = Math.max(S.st[k] || 0, n); };
const dc = (k, n = 1) => { S.day.c[k] = (S.day.c[k] || 0) + n; if (pts() >= 100 && !S.day.done) { S.day.done = 1; bump('full'); queueMicrotask(() => emit('full')); } };
export const carLv = id => { const k = S.cars[id]?.k || 0; return k >= 75 ? 3 : k >= 25 ? 2 : k >= 5 ? 1 : 0; };
export const owned = () => Object.keys(S.cars).filter(i => carLv(i));
export const famXp = f => { let x = (S.fam[f]?.x || 0); for (const i in S.cars) if (D.CARS[i].f === f) x += [0, 50, 90, 140][carLv(i)] * (1 + D.CARS[i].r * .5); return x; };
export const famNeed = l => 50 * l * l; export const famLv = f => { const x = famXp(f); let l = 0; while (l < 10 && x >= famNeed(l + 1)) l++; return l; };
export const slots = f => Math.min(6, Math.ceil(famLv(f) / 1.6));
// Toplam yüzde bonus. k: pay biz dmg hp xp mat spd key
export function bonus(k) {
  let v = 0; const own = { sehir: 'pay', is: 'biz', spor: 'xp', gorev: 'hp', deniz: 'mat' };
  for (const i in S.cars) { const c = D.CARS[i], l = carLv(i); if (l && own[c.f] === k) v += D.FAM[c.f][3] * [0, 1, 2, 3.5][l] * (1 + c.r * .4) * (1 + tune(i) * .05); }
  for (const f in S.fam) for (const s of S.fam[f].s || []) if (s && s[0] === k) v += s[1];
  for (let i = 0; i < S.coll; i++) if (D.COLL[i][3] === k) v += D.COLL[i][4];
  return v;
}
export const mul = k => 1 + bonus(k) / 100;
// ---- para hareketi
export function gain(r, src) {
  const o = {}; if (r.c) o.c = Math.round(r.c); if (r.d) o.d = Math.round(r.d); if (r.xp) o.xp = Math.round(r.xp); const lv0 = S.lv;
  if (o.c) { S.cash += o.c; S.day.earnC += o.c; bump('earned', o.c); } if (o.d) { S.dia += o.d; S.day.earnD += o.d; }
  if (r.m) { o.m = [r.m[0], Math.round(r.m[1])]; S.mat[o.m[0]] += o.m[1]; } if (r.x) { S.cry += r.x; o.x = r.x; } if (r.crew) { S.cards += r.crew; o.crew = r.crew; }
  if (r.k) { o.key = giveKeys(randomCar(), r.k); } if (r.key) o.key = giveKeys(r.key[0], r.key[1]); if (r.t && !S.titles.includes(r.t)) { S.titles.push(r.t); S.title ||= r.t; o.t = r.t; }
  if (o.xp) { S.xp += o.xp; S.day.earnX += o.xp; while (S.lv < D.MAXL && S.xp >= D.xpNeed(S.lv)) { S.xp -= D.xpNeed(S.lv); S.lv++; const g = { c: D.nice(u() * 1.5), d: 10 }; S.cash += g.c; S.day.earnC += g.c; S.dia += g.d; emit('level', S.lv, g); } }
  dirty(); return o;
}
export const spec = r => ({ ...r, c: (r.c ? r.c * u() : 0) + (r.cu || 0) * u() });
export const randomCar = () => { const a = Object.keys(D.CARS).filter(i => !lock(D.CARS[i].lv)); const w = a.map(i => [30, 14, 5, 1.5][D.CARS[i].r] * (S.cars[i]?.k >= 75 ? .3 : 1)); let t = R() * w.reduce((x, y) => x + y, 0); for (let i = 0; i < a.length; i++) if ((t -= w[i]) <= 0) return a[i]; return a[0]; };
export function giveKeys(id, n) {
  const c = S.cars[id] ||= { k: 0 }, l0 = carLv(id), room = Math.max(0, 75 - c.k), put = Math.min(room, n); c.k += put; let cry = 0; if (n > put) { cry = (n - put) * (1 + D.CARS[id].r); S.cry += cry; }
  const l1 = carLv(id); high('cars', owned().length); if (l1 > l0) { if (D.CARS[id].f === 'deniz' && !S.boat) S.boat = id; emit('car', id, l1); high('car3', owned().filter(i => carLv(i) > 2).length); } return { id, n, cry, up: l1 > l0 ? l1 : 0 };
}
export const can = (c = 0, d = 0) => S.cash >= c && S.dia >= d;
export function pay(c = 0, d = 0) {
  if (!can(c, d)) { emit('poor', c > S.cash ? 'c' : 'd'); return false; } S.cash -= c; S.dia -= d; S.day.spC += c; S.day.spD += d; bump('spent', c); dirty(); return true;
}
// ---- Harcama iadesi
export function dayEst() { let v = 9 * u(); for (const i in S.biz) v += bizDay(i) * .75; return v; }
const step2 = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
export const rebates = () => D.REB.map(([a, r]) => { const t = step2(a * S.day.est); return [t, step2(t * r / a * .9)]; });
export function rebReady() { const a = rebates().filter((x, i) => S.day.spC >= x[0] && i >= S.day.rbC).length, b = D.REBD.filter((x, i) => S.day.spD >= x[0] && i >= S.day.rbD).length; return a + b; }
export function claimReb(dia) { const list = dia ? D.REBD : rebates(), key = dia ? 'rbD' : 'rbC', sp = dia ? S.day.spD : S.day.spC; let had = S.day[key] ? list[S.day[key] - 1][1] : 0, now = 0, n = S.day[key]; while (n < list.length && sp >= list[n][0]) now = list[n++][1]; if (!now) return null; S.day[key] = n; bump('rebate', dia ? 0 : now - had); return gain(dia ? { d: now - had } : { c: now - had }); }
// ---- Günlük puan
export const tasks = () => { const a = D.TASKS.filter(t => !lock(t.lv || 1)), sum = a.reduce((x, t) => x + t.p, 0); let acc = 0; return a.map((t, i) => { const p = i === a.length - 1 ? 100 - acc : Math.round(t.p / sum * 20) * 5 || 5; acc += p; return { ...t, p }; }); };
export const pts = (d = S.day) => tasks().reduce((s, t) => s + ((d.c[t.k] || 0) >= t.t ? t.p : 0), 0);
export function chest(i) { if (S.day.ch !== i || pts() < D.CHESTS[i][0]) return null; S.day.ch++; return gain(spec(D.CHESTS[i][1])); }
// ---- Oyunlar. id: iş ya da işletme anahtarı
export const quota = (id, n = 2) => Math.max(0, n - (S.day.q[id] || 0)); const useQ = id => S.day.q[id] = (S.day.q[id] || 0) + 1;
export const starMul = s => [.25, .6, .8, 1][s];
// Kusursuz seri: art arda 3 yıldızlı işler ücreti %5'er artırır (en çok %25). Otomatik bitirme seriyi ne artırır ne bozar.
export const serK = () => 1 + Math.min(5, Math.max(0, (S.seri || 0) - 1)) * .05; export const seriBit = () => { S.seri = 0; dirty(); }; const seriSay = st => { S.seri = st === 3 ? (S.seri || 0) + 1 : 0; };
export const jobPay = id => D.nice(u() * D.JOBS[id].p * mul('pay'));
export function doneJob(id, stars, perfect, sweep) {
  if (!sweep) seriSay(stars); const j = D.JOBS[id], full = quota(id, j.q) > 0, f = starMul(stars) * (full ? 1 : .3); useQ(id); if (stars) { bump('run:' + id); dc('job'); if (j.gather) dc('gather'); } if (stars === 3) bump('st3:' + id); if (perfect) bump('perf:' + id); S.best[id] = Math.max(S.best[id] || 0, stars);
  const r = { c: jobPay(id) * f * (sweep ? 1 : serK()), xp: 12 * f * mul('xp') }; if (j.mat) r.m = [j.mat[0], Math.max(1, j.mat[1] * f * mul('mat') * (1 + S.lv * .02))]; if (stars === 3 && full && !S.day.q['d' + id]) { S.day.q['d' + id] = 1; r.d = 4; } return { ...gain(r), full };
}
export const TURQ = 4; export function doneTur(r) { // tur: köşelerden toplanan para
  const full = quota('tur', TURQ) > 0, f = full ? 1 : .4; useQ('tur'); bump('run:tur'); dc('job'); if (r.tes) { bump('teslim', r.tes); if (Object.keys(r.mats).length) dc('gather'); } bump('kose', r.n); bump('keskin', r.kes); high('seri', r.enS);
  const rek = S.st['run:tur'] > 1 && S.turR?.[1] === S.lv && r.para > S.turR[0]; if (rek || S.turR?.[1] !== S.lv) S.turR = [r.para, S.lv]; for (const k in r.mats) S.mat[k] += Math.max(1, Math.round(r.mats[k] * mul('mat')));
  return { ...gain({ c: r.para + r.ek, xp: (6 + Math.min(8, r.n * .16) + r.tes * 1.2) * f * mul('xp') }), full, rek };
}
export const canSweep = id => S.day.sweep > 0 && (S.best[id] || 0) >= 3 && quota(id, D.JOBS[id]?.q ?? 1) > 0;
export function sweep(id) { if (!canSweep(id)) return null; S.day.sweep--; return D.JOBS[id] ? doneJob(id, 2, 0, 1) : doneMission(id, 2, 0, 1); }
// ---- Araç kaçırma: 4 saatlik vardiyalarda haritada 4 hedef
export const shift = () => Math.floor((env.now() - 4 * HR) / (4 * HR)); export const shiftLeft = () => 4 * HR - ((env.now() - 4 * HR) % (4 * HR));
export function targets() { const s = shift(); let h = s * 7919 % 99991; const rr = () => (h = (h * 16807 + 11) % 2147483647) / 2147483647; const a = Object.keys(D.CARS).filter(i => !lock(D.CARS[i].lv)), out = []; rr(); while (out.length < Math.min(4, a.length)) { const i = a[Math.floor(rr() * a.length)]; if (!out.includes(i) && rr() < [1, .8, .5, .25][D.CARS[i].r]) out.push(i); } return out.map(i => ({ id: i, gone: S.spots[s]?.includes(i) })); }
export const STEALS = 3;
export function doneSteal(id, perf) { const full = quota('steal', STEALS) > 0; useQ('steal'); const s = shift(); S.spots = { [s]: [...(S.spots[s] || []), id] }; bump('steals'); dc('steal'); let n = 1 + perf; if (!full) n = R() < .5 ? 1 : 0; if (n && R() < bonus('key') / 100) n *= 2; return { ...gain({ c: u() * .4 * (full ? 1 : .3), xp: 12 * (full ? 1 : .3) * mul('xp'), ...(n ? { key: [id, n] } : {}) }), full }; }
export const carPrice = id => D.CARS[id].price ? D.nice(D.CARS[id].price * D.U(D.CARS[id].lv)) : 0;
export function buyCar(id) { if (carLv(id) || lock(D.CARS[id].lv) || !carPrice(id) || !pay(carPrice(id))) return false; dc('upgrade'); giveKeys(id, 5 - (S.cars[id]?.k || 0)); high('cars', owned().length); dirty(); return true; }
export const rollCost = f => { const n = (S.fam[f]?.s || []).filter(x => x && x[3]).length; return { x: 2 + n * 2, c: D.nice(u() * .15) }; };
export function rollFam(f) {
  const n = slots(f), c = rollCost(f), F = S.fam[f] ||= { x: 0, s: [] }; if (!n || S.cry < c.x || (F.s.filter(x => x && x[3]).length >= n) || !pay(c.c)) return false; S.cry -= c.x; F.x += 12; bump('rolls'); dc('upgrade');
  const lv = famLv(f), ks = Object.keys(D.LINES); for (let i = 0; i < n; i++) { if (F.s[i]?.[3]) continue; const k = pick(ks), g = Math.min(3, Math.floor(R() ** 2.2 * (1.4 + lv * .3))); F.s[i] = [k, +(D.LINES[k][1] * [2, 4, 7, 12][g] * (.8 + R() * .4)).toFixed(1), g, 0]; }
  for (const q in D.FAM) high('fam', famLv(q)); dirty(); return true;
}
export const lockLine = (f, i) => { const s = S.fam[f].s[i]; if (s) s[3] = s[3] ? 0 : 1; dirty(); };
export const TUNE = 15; export const tune = id => S.cars[id]?.t || 0; export const tuneCost = id => ({ c: D.nice(D.U(Math.max(3, D.CARS[id].lv)) * (.6 + D.CARS[id].r * .25) * 1.27 ** tune(id)), m: ['hurda', 3 + tune(id) * 2] });
export function tuneUp(id) { const c = tuneCost(id); if (!carLv(id) || tune(id) >= TUNE || S.mat[c.m[0]] < c.m[1] || !pay(c.c)) return false; S.mat[c.m[0]] -= c.m[1]; S.cars[id].t = tune(id) + 1; bump('tunes'); dc('upgrade'); dirty(); return true; }
export const carStat = (id, k) => D.CARS[id][k] * (1 + tune(id) * .03 + (carLv(id) - 1) * .06) * (k === 'sp' ? 1 + bonus('spd') / 200 : 1);
// Elmasla alınanlar: ek kaçırma izni ve özel araç anahtarı
export const keyDia = id => [0, 20, 40, 90][D.CARS[id].r] || 12; export function buyKeys(id) { if (lock(D.CARS[id].lv) || !pay(0, keyDia(id))) return false; giveKeys(id, 1); high('cars', owned().length); dirty(); return true; }
// ---- Silah
export const gunPrice = id => D.nice(D.GUNS[id].price * D.U(D.GUNS[id].lv)); export const gunPow = (id = S.gun, p = S.guns[id] || 0) => { const g = D.GUNS[id]; return g.dmg * g.n2 * g.rate * D.plusMul(p); };
export function buyGun(id) { if (id in S.guns || lock(D.GUNS[id].lv) || !pay(gunPrice(id))) return false; S.guns[id] = 0; S.gun = id; high('guns', Object.keys(S.guns).length); dc('upgrade'); dirty(); return true; }
export const plusCost = id => { const v = id === 'vest', p = v ? S.vest : S.guns[id] || 0, lv = v ? Math.max(1, S.lv * .8) : D.GUNS[id].lv; return { c: D.nice(D.U(lv) * (.5 + p * .55) * (v ? 1.2 : 1)), m: p < 3 ? ['hurda', 4 + p * 3] : p < 6 ? ['celik', p * 2] : ['devre', p * 2], ch: Math.min(1, D.PLUS[Math.min(8, p)] + (S.pat[id] || 0) * .1) }; };
export function plus(id) { const c = plusCost(id), v = id === 'vest', p = v ? S.vest : S.guns[id]; if (p >= (v ? 30 : 9) || S.mat[c.m[0]] < c.m[1] || !pay(c.c)) return null; S.mat[c.m[0]] -= c.m[1]; dc('upgrade'); const ok = R() < c.ch; if (ok) { v ? S.vest++ : S.guns[id]++; S.pat[id] = 0; if (!v) high('plus', S.guns[id]); } else S.pat[id] = (S.pat[id] || 0) + 1; dirty(); return ok; }
export const power = () => { const m = S.mate && S.crew[S.mate]; return { dmg: mul('dmg') * (1 + S.lv * .035), hp: Math.round((100 + S.lv * 9 + S.vest * 22) * mul('hp')), pow: Math.round(gunPow() * mul('dmg') * (1 + S.lv * .035) * 2 + (100 + S.lv * 9 + S.vest * 22) * mul('hp') * .5 + (m ? (crewSt(S.mate) * 14 + m.l * 5) * (1 + D.CREW[S.mate].r * .3) : 0)) }; };
export const threat = l => 100 * 1.06 ** (Math.min(l, 36) - 1) * 1.045 ** Math.max(0, l - 36) + l * 12;   // rakip gücü
// ---- Ekip
export const crewSt = id => { const n = S.crew[id]?.n || 0; let s = 0; while (s < 5 && n >= D.starNeed(s + 1)) s++; return s; };
export const crewBonus = id => S.crew[id] ? (6 + D.CREW[id].r * 5) * (1 + (crewSt(id) - 1) * .4) + S.crew[id].l * 1.2 : 0;
export function draw(free) {
  if (free) { if (!S.day.free) return null; S.day.free = 0; } else if (S.cards > 0) S.cards--; else if (!pay(0, 30)) return null;
  S.pity++; const x = R(); let r = S.pity >= 40 || x < .025 ? 3 : x < .13 ? 2 : x < .42 ? 1 : 0; if (r === 3) S.pity = 0; const id = pick(Object.keys(D.CREW).filter(i => D.CREW[i].r === r)), nw = !S.crew[id], c = S.crew[id] ||= { n: 0, l: 1 }; let d = 0; if (c.n < 18) c.n++; else gain({ d: d = [3, 6, 15, 60][r] });
  if (!S.mate) S.mate = id; high('crew', Object.keys(S.crew).length); high('cstar', crewSt(id)); dirty(); return { id, nw, r, d };
}
export const crewCost = id => D.nice(D.U(S.crew[id].l) * (1 + D.CREW[id].r * .3) * .8); export function crewUp(id) { if (S.crew[id].l >= S.lv || !pay(crewCost(id))) return false; S.crew[id].l++; dc('upgrade'); dirty(); return true; }
// ---- İşletme
export const bizPrice = id => D.nice(D.BIZ[id].price * D.U(D.BIZ[id].lv));
export const bizDay = id => { const b = D.BIZ[id], s = S.biz[id]; return b.y * D.U(b.lv) * 1.23 ** (s.u.ekip - 1) * mul('biz') * (1 + (s.m ? crewBonus(s.m) : 0) / 100); };
export const capH = id => 8 + (S.biz[id].u.kasa - 1) * 1.8; export const stockH = id => 16 + (S.biz[id].u.usta - 1) * 3.6;
export function tickBiz(id) { const s = S.biz[id], h = Math.max(0, (env.now() - s.t) / HR), run = Math.min(h, s.s, Math.max(0, capH(id) - s.h)); s.h += run; s.s = Math.max(0, s.s - run); s.a = (s.a || 0) + run / 24 * bizDay(id); s.t = env.now(); return s; }
export function buyBiz(id) { if (S.biz[id] || lock(D.BIZ[id].lv) || !pay(bizPrice(id))) return false; S.biz[id] = { u: { ekip: 1, usta: 1, kasa: 1 }, s: 12, h: 0, a: bizPrice(id) * .06, t: env.now(), m: '' }; bump('own:' + id); dc('upgrade'); dirty(); return true; }
export function collect(id) { const s = tickBiz(id), v = Math.floor(s.a); dc('collect'); if (v < 1) return null; s.a = 0; s.h = 0; bump('inc:' + id, v); return gain({ c: v, xp: Math.min(8, v / u() * 4) }); }
export const collectAll = () => { let c = 0; for (const i in S.biz) c += collect(i)?.c || 0; if (!Object.keys(S.biz).length) dc('collect'); dirty(); return c; };
export const stockCost = id => { const s = tickBiz(id), n = stockH(id) - s.s; return n < .5 ? 0 : D.nice(bizDay(id) / 24 * n * .35); };
export function buyStock(id) { const c = stockCost(id); if (!c || !pay(c)) return false; S.biz[id].s = stockH(id); dirty(); return true; }
export const missionPay = id => D.nice(bizDay(id) * .35 + u() * .6);
export function doneMission(id, stars, perfect, sweep) { if (!sweep) seriSay(stars); const s = tickBiz(id), full = quota(id, 1) > 0, f = starMul(stars) * (full ? 1 : .3); useQ(id); if (stars) { s.s = Math.max(s.s, stockH(id) * [0, .6, .8, 1][stars]); bump('run:' + id); dc('mission'); } if (stars === 3) bump('st3:' + id); S.best[id] = Math.max(S.best[id] || 0, stars); return { ...gain({ c: missionPay(id) * f * (sweep ? 1 : serK()), xp: 15 * f * mul('xp'), d: stars === 3 && full ? 3 : 0 }), full, stock: 1 }; }
export const upgCost = (id, k) => { const l = S.biz[id].u[k]; return D.nice(bizPrice(id) * ({ ekip: .34, usta: .12, kasa: .12 })[k] * 1.32 ** (l - 1)); };
export function upg(id, k) { const s = tickBiz(id); if (s.u[k] >= 20 || !pay(upgCost(id, k))) return false; s.u[k]++; dc('upgrade'); high('bmax:' + id, s.u[k]); high('bmin:' + id, Math.min(...Object.values(s.u))); dirty(); return true; }
export function boss(id, c) { for (const i in S.biz) { if (S.biz[i].m === c) { tickBiz(i); S.biz[i].m = ''; } } tickBiz(id); S.biz[id].m = c; if (c) high('boss:' + id, 1); dirty(); }
// ---- Kapılar
export const gate = id => S.gates[id] ||= { p: 0, mul: 1, st: 0, life: 3, c: 0 };
export function spin(id, n = 1) {
  const g = D.GATES[id], s = gate(id), out = []; if (g.link || lock(g.lv) || s.p >= g.parts || !pay(0, g.cost * n)) return null;
  for (let i = 0; i < n; i++) { dc('spin'); bump('spins'); const x = R(), m = s.mul; let r;
    if (x < .36 && s.p < g.parts) { s.p++; bump('part:' + id); r = { part: 1 }; } else if (x < .36) { s.mul = Math.min(5, s.mul + 1); r = { dup: s.mul }; } else {
      const k = R(); r = k < .4 ? { c: u() * .22 * m } : k < .6 ? { m: [pick(Object.keys(S.mat)), Math.ceil((2 + S.lv * .08) * m)] } : k < .76 ? { xp: 5 * m } : k < .88 ? { d: 2 * m } : k < .96 ? { k: m } : { x: 2 * m }; r = gain(r); r.mul = m; s.mul = m > 1 ? 1 : Math.min(3, R() < .25 ? 2 : 1); }
    out.push(r); } dirty(); return out;
}
export const gateReady = id => gate(id).p >= D.GATES[id].parts;
export function gateLose(id) { const s = gate(id); s.life--; s.hit = 1; if (s.life < 0) { s.life = 3; s.st = 0; dirty(); return 'reset'; } dirty(); return s.life; }
export function gateStage(id, stars) {
  const g = D.GATES[id], s = gate(id); s.st++; const r = gain({ c: g.cash * u() * .06 * starMul(stars), d: Math.round(g.back * .06), xp: 12 }); if (s.st < g.st.length) return { ...r, next: 1 };
  const first = !s.c; s.c++; bump('heist:' + id); bump('heists'); if (!s.hit) bump('hperf:' + id); Object.assign(s, { p: 0, st: 0, life: 3, hit: 0 }); if (!g.link) { const d = gate('darphane'); if (d.p < D.GATES.darphane.parts) { d.p++; bump('part:darphane'); } }
  return { ...gain({ c: g.cash * u(), d: g.back + (first ? 25 : 0), xp: 60 + g.lv * 2, key: [g.key, first ? 5 : 3], x: 4 }), end: 1 };
}
// ---- Gökdelen
export const floorLv = f => 2 + f * .85; export const TOW = 3;
export function doneFloor() { S.floor++; high('floor', S.floor); dc('tower'); const b = S.floor % 5 === 0; return gain({ c: u() * (b ? 1.2 : .5), d: b ? 8 : 2, xp: b ? 20 : 8, ...(b ? { crew: S.floor % 10 ? 0 : 1, x: 2 } : {}) }); }
export const tryFloor = () => dc('tower');
export const idleRate = () => u() * (.02 + Math.min(S.floor, 120) * .0016); export const idleH = () => Math.min(12, (env.now() - S.idle) / HR);
export function claimIdle() { const h = idleH(); if (h < .02) return null; S.idle = env.now(); const m = Math.floor(h * (1 + S.floor * .03) * .8); return gain({ c: idleRate() * h, xp: h * .8, ...(m ? { m: [pick(Object.keys(S.mat)), m] } : {}) }); }
// ---- Antikacı, seri, kariyer
export const collCan = () => { const c = D.COLL[S.coll]; return c && !S.day.coll && S.mat[c[0]] >= c[1]; };
export function collGive() { if (!collCan()) return null; const c = D.COLL[S.coll]; S.mat[c[0]] -= c[1]; S.day.coll = 1; S.collD++; let done = 0; if (S.collD >= c[2]) { S.coll++; S.collD = 0; bump('coll'); done = 1; } gain({ xp: 15, c: u() * .5 }); return { done, c }; }
export const streakReady = () => S.streakD !== S.day.d; export function claimStreak() { if (!streakReady()) return null; const r = D.STREAK[S.streak % 7]; S.streak++; S.streakD = S.day.d; return gain(spec(r)); }
export const stat = k => k === 'cars' ? owned().length : S.st[k] || 0;
export const tier = id => S.lad[id] || 0; export const ladder = id => D.LAD.find(l => l.id === id);
export const tierOk = l => { const t = l.t4 || ladder(l.id).tiers[tier(l.id)]; return !!t && t[0].every(g => stat(g[1]) >= g[2]); };
export function claimTier(id) { const l = ladder(id); if (!tierOk(l)) return null; const r = l.tiers[tier(id)][1]; S.lad[id] = tier(id) + 1; bump("tiers"); gain({ xp: 10 + tier(id) * 5 }); if (r.cu) { const bz = id.slice(2); const o = gain({ ...r, cu: 0, c: r.cu * D.U(D.BIZ[bz].lv) }); return o; } return gain(spec(r)); }
export const tierTotal = () => D.LAD.length * 4; export const tierDone = () => Object.values(S.lad).reduce((a, b) => a + b, 0);
export const rank = () => { const p = tierDone() / tierTotal(); return [...D.RANKS].reverse().find(r => p >= r[0])[1]; };
export const ready = () => D.LAD.filter(l => tier(l.id) < 4 && tierOk(l)).length;
export const kills = (n, b) => { bump('kills', n); if (b) bump('bosses', b); };
// Şu an parası ve malzemesi yeten en ucuz geliştirme → [ad, gidilecek panel, resim türü, kimlik]
export function bestUp() {
  const o = [], can = c => c.c <= S.cash && (S.mat[c.m[0]] || 0) >= c.m[1];
  for (const i in S.biz) for (const k of ['ekip', 'usta', 'kasa']) { const c = upgCost(i, k); if (S.biz[i].u[k] < 20 && c <= S.cash) o.push([c, D.BIZ[i].n, 'bizd:' + i, 'biz', i]); }
  const g = S.gun; if (g in S.guns && S.guns[g] < 9 && can(plusCost(g))) o.push([plusCost(g).c, D.GUNS[g].n, 'open:guns', 'gun', g]);
  if (S.vest < 30 && can(plusCost('vest'))) o.push([plusCost('vest').c, 'Çelik yelek', 'open:guns', 'gun', g]);
  for (const i of owned()) if (tune(i) < TUNE && can(tuneCost(i))) o.push([tuneCost(i).c, D.CARS[i].n, 'car:' + i, 'car', i]);
  for (const i in S.crew) if (S.crew[i].l < S.lv && crewCost(i) <= S.cash) o.push([crewCost(i), D.CREW[i].n, 'crew:' + i, 'crew', i]);
  return o.sort((a, b) => a[0] - b[0])[0]?.slice(1) || null;
}
