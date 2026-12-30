// Oyunun bütün verisi. Para bedelleri "U" biriminde: U(sv) = o seviyede bir tam mesai işinin kazancı.
export const U = l => 100 * 1.115 ** (l - 1);
export const xpNeed = l => Math.round(6 + l * 9.5 + l * l * .2);
export const MAXL = 80;
export const nice = v => { if (v < 100) return Math.round(v / 5) * 5; const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
export const MAT = { hurda: ['Hurda', '🔩'], devre: ['Devre', '💾'], balik: ['Balık', '🐟'], celik: ['Çelik', '🧱'] };
export const DIST = [
  { id: 'carsi', n: 'Çarşı', lv: 1 }, { id: 'mahalle', n: 'Bahçeli Mahalle', lv: 2 }, { id: 'sahil', n: 'Sahil', lv: 3 }, { id: 'sanayi', n: 'Sanayi', lv: 5 }, { id: 'liman', n: 'Liman', lv: 9 }, { id: 'merkez', n: 'Gökdelenler', lv: 14 }];
// ---- İşler (sabit gelir). g: oyun, c: ayar, q: günlük tam ücret hakkı, p: ücret çarpanı
export const JOBS = {
  pizza: { n: 'Pizza Kuryesi', lv: 1, g: 'drive', c: { mode: 'throw', car: 'delivery', len: 560, theme: 'mahalle' }, q: 2, p: 1, d: 'carsi', how: 'Parmağını kaydırarak sür. Halkalı kapının hizasına gelince dokun, pizzayı fırlat.' },
  taksi: { n: 'Taksi', lv: 2, g: 'drive', c: { mode: 'taxi', car: 'taxi', len: 640, theme: 'sehir' }, q: 2, p: 1.1, d: 'carsi', how: 'Yolcunun olduğu kaldırıma yanaş, sonra yeşil durağa bırak. Çarpma, bahşiş düşer.' },
  balik: { n: 'Balıkçılık', lv: 3, g: 'fish', c: {}, q: 2, p: .7, mat: ['balik', 6], d: 'sahil', gather: 1, how: 'Basılı tutunca yeşil bölge yükselir. Balığı bölgenin içinde tut.' },
  hurda: { n: 'Hurda Ayıklama', lv: 4, g: 'sort', c: {}, q: 2, p: .7, mat: ['hurda', 8], d: 'sanayi', gather: 1, how: 'Metali sola, elektroniği sağa kaydır. Çöpe dokunma, geçsin gitsin.' },
  yikama: { n: 'Araba Yıkama', lv: 5, g: 'wash', c: {}, q: 2, p: 1.1, d: 'carsi', how: 'Parmağını arabanın üstünde gezdir, bütün çamuru temizle.' },
  kargo: { n: 'Kargo Kamyonu', lv: 7, g: 'drive', c: { mode: 'cargo', car: 'truck-flat', len: 620, theme: 'sanayi' }, q: 2, p: 1.25, d: 'sanayi', how: 'Sert dönersen koliler düşer. Yükü yumuşak sür.' },
  vinc: { n: 'Liman Vinci', lv: 9, g: 'stack', c: {}, q: 2, p: 1, mat: ['celik', 5], d: 'liman', gather: 1, how: 'Konteyner tam üstteyken dokun. Tam hizalarsan kule daralmaz.' },
  koruma: { n: 'Koruma', lv: 10, g: 'arena', c: { waves: 2, boss: 0, theme: 'depo' }, q: 2, p: 1.4, d: 'merkez', how: 'Parmağını sürükle, karakter yürür. Durunca kendi kendine ateş eder.' },
  hacker: { n: 'Sistem Sızması', lv: 13, g: 'hack', c: {}, q: 2, p: .8, mat: ['devre', 5], d: 'merkez', gather: 1, how: 'Aynı renkli uçları çizgiyle bağla, bütün devreyi doldur.' },
  yaris: { n: 'Sokak Yarışı', lv: 15, g: 'drive', c: { mode: 'race', len: 900, theme: 'gece', own: 1 }, q: 2, p: 1.5, d: 'merkez', how: 'Kendi arabanla yarış. Rakiplerin dibinden geçersen nitro dolar.' },
  surat: { n: 'Sürat Teknesi', lv: 18, g: 'drive', c: { mode: 'gate', len: 760, theme: 'deniz', own: 'deniz', car: 'boat-speed-a' }, q: 2, p: 1.5, d: 'sahil', how: 'Şamandıra kapılarının içinden geç, kayalara dikkat et.' }
};
// ---- Araçlar: f aile, r nadirlik 0-3, sp/hp/gr 1-10
export const FAM = { sehir: ['Şehir', '#2f7de1', 'iş kazancı', .6], is: ['İş', '#e58a17', 'işletme üretimi', .6], spor: ['Spor', '#e0383e', 'Nam', .6], gorev: ['Görev', '#5b4bd6', 'can', 1], deniz: ['Deniz', '#0fa3a3', 'malzeme', .8] };
const c = (n, f, r, lv, sp, hp, gr, d, price, col) => ({ n, f, r, lv, sp, hp, gr, d, price, col });
export const CARS = {
  sedan: c('Emektar', 'sehir', 0, 1, 3, 4, 4, 'carsi', 7), van: c('Minibüs', 'sehir', 0, 2, 2, 6, 3, 'mahalle', 9), taxi: c('Sarı Taksi', 'sehir', 1, 4, 4, 5, 5, 'carsi', 16), suv: c('Dağ Keçisi', 'sehir', 1, 7, 4, 7, 5, 'mahalle', 20), 'hatchback-sports': c('Çıtır', 'sehir', 1, 9, 6, 4, 6, 'mahalle', 24), 'suv-luxury': c('Makam', 'sehir', 2, 18, 6, 8, 6, 'merkez', 40),
  delivery: c('Dağıtıcı', 'is', 0, 3, 3, 6, 3, 'carsi', 12), 'delivery-flat': c('Kasalı', 'is', 0, 5, 3, 6, 3, 'sanayi', 13), tractor: c('Traktör', 'is', 0, 6, 1, 8, 3, 'mahalle', 14), truck: c('Tır Dayı', 'is', 1, 10, 3, 9, 3, 'sanayi', 24), 'truck-flat': c('Yükçü', 'is', 1, 12, 3, 8, 4, 'liman', 26), 'garbage-truck': c('Süpürge', 'is', 1, 14, 2, 10, 2, 'sanayi', 26), 'tractor-shovel': c('Kepçe', 'is', 2, 20, 2, 10, 3, 'liman', 38),
  'sedan-sports': c('Rüzgâr', 'spor', 1, 8, 7, 4, 7, 'carsi', 26), 'kart-oobi': c('Vızvız', 'spor', 1, 11, 6, 2, 9, 'sahil', 24), 'kart-oopi': c('Cırcır', 'spor', 1, 13, 6, 2, 9, 'sahil', 25), 'kart-oozi': c('Fırfır', 'spor', 2, 17, 7, 3, 10, 'sahil', 34), race: c('Alev', 'spor', 2, 24, 9, 4, 8, 'merkez', 55), 'race-future': c('Yarın', 'spor', 3, 34, 10, 6, 10, 'merkez', 95),
  police: c('Ekip Otosu', 'gorev', 2, 16, 7, 7, 7, 'merkez', 0), ambulance: c('Siren', 'gorev', 2, 19, 5, 8, 5, 'mahalle', 0), firetruck: c('Kızıl Dev', 'gorev', 2, 22, 4, 10, 3, 'sanayi', 0), 'tractor-police': c('Komiser Traktör', 'gorev', 3, 30, 3, 10, 5, 'mahalle', 0),
  'boat-row-small': c('Sandal', 'deniz', 0, 3, 1, 3, 5, 'sahil', 6), 'boat-fishing-small': c('Balıkçı Teknesi', 'deniz', 0, 8, 3, 5, 5, 'sahil', 15), 'boat-sail-a': c('Yelkenli', 'deniz', 1, 12, 4, 4, 6, 'sahil', 24), 'boat-speed-a': c('Sıçrayan', 'deniz', 1, 15, 7, 4, 7, 'sahil', 28), 'boat-tow-a': c('Römorkör', 'deniz', 1, 18, 3, 9, 3, 'liman', 30), 'boat-fan': c('Pervane', 'deniz', 2, 21, 7, 3, 8, 'sahil', 38), 'boat-speed-e': c('Köpekbalığı', 'deniz', 2, 26, 9, 5, 8, 'liman', 52), 'boat-house-a': c('Yüzen Ev', 'deniz', 2, 29, 2, 10, 3, 'liman', 58), 'boat-speed-j': c('Kaptan', 'deniz', 3, 36, 10, 7, 9, 'liman', 98)
};
export const carTag = id => (CARS[id].f === 'deniz' ? 'sea/' : 'car/') + id;
export const KEYT = [0, 5, 25, 75];   // toplam anahtar: sahip ol, 2. ve 3. kademe
export const RAR = [['Sıradan', '#8a97a8'], ['Nadir', '#2f7de1'], ['Destansı', '#9a4be0'], ['Efsane', '#e8a100']];
// Modifiye Panosu satırları (Aion 2'deki tür analizi gibi: çevir, beğendiğini kilitle)
export const LINES = { pay: ['İş kazancı', .5], biz: ['İşletme üretimi', .5], dmg: ['Silah hasarı', .5], hp: ['Can', .6], xp: ['Nam', .4], mat: ['Malzeme', .7], spd: ['Araç hızı', .25], key: ['Çift anahtar şansı', .5] };
// ---- Silahlar
const w = (n, t, lv, dmg, rate, rng, o = {}) => ({ n, t, lv, dmg, rate, rng, pr: o.pr || 1, n2: o.p || 1, sp: o.s ?? .04, pi: o.pi || 0, sz: o.sz || 1, price: o.c || 10, boom: o.b || 0 });
export const GUNS = {
  a: w('Çıtçıt', 'Tabanca', 1, 10, 2.2, 7, { c: 0 }), b: w('Tıkır', 'Tabanca', 5, 15, 2.6, 7.5, { c: 9 }), c: w('Arı Kovanı', 'Hafif makineli', 8, 8, 6.5, 6.5, { s: .14, c: 13 }), g: w('Sopa', 'Pompalı', 11, 9, 1.3, 5.2, { p: 6, s: .38, c: 15 }), e: w('Nöbetçi', 'Tüfek', 14, 17, 4.6, 8, { s: .06, c: 18 }), h: w('Kartal', 'Keskin', 17, 78, .95, 11, { pi: 2, s: 0, c: 20 }), d: w('Çift Dikiş', 'Hafif makineli', 20, 11, 8, 6.8, { p: 1, s: .16, c: 24 }), k: w('Gök Gürültüsü', 'Pompalı', 24, 14, 1.6, 5.8, { p: 8, s: .42, c: 28 }), l: w('Usta', 'Tüfek', 28, 24, 5, 8.6, { s: .05, c: 32 }), p: w('Mancınık', 'Ağır', 32, 95, .85, 8, { b: 1.9, s: 0, c: 38 }), n: w('Şahin', 'Keskin', 37, 150, 1.05, 12, { pi: 4, s: 0, c: 44 }), q: w('Fırtına', 'Ağır', 43, 22, 9, 8, { s: .1, c: 52 }), r: w('Son Söz', 'Efsane', 52, 60, 4.4, 9.5, { pi: 1, p: 2, s: .1, c: 70 })
};
export const PLUS = [1, 1, .9, .8, .7, .6, .5, .4, .3];
export const plusMul = p => 1 + p * .16 + p * p * .012;
// ---- Ekip: r nadirlik, el element (kırmızı>yeşil>mavi>kırmızı), biz: müdürken işletme bonusu, sk: çatışma yeteneği
const k = (n, m, r, el, sk, bio) => ({ n, m, r, el, sk, bio });
export const CREW = {
  ali: k('Aliço', 'male-a', 0, 0, 'atis', 'Mahallenin eli ayağı'), sevgi: k('Sevgi', 'female-a', 0, 1, 'can', 'Hesabı kuruşu kuruşuna tutar'), usta: k('Hasan Usta', 'worker', 0, 2, 'siper', 'Bozuk motor bırakmaz'), derya: k('Derya', 'female-b', 0, 0, 'atis', 'Şehrin en hızlı kuryesi'), murat: k('Murat', 'male-b', 0, 1, 'atis', 'Her sokağı ezbere bilir'), nazan: k('Nazan', 'female-c', 0, 2, 'can', 'Çayı da lafı da demli'),
  kerem: k('Kerem', 'male-c', 1, 1, 'bomba', 'Kapı açmayı sever'), elif: k('Elif', 'female-d', 1, 0, 'can', 'Eski acil hemşiresi'), poyraz: k('Poyraz', 'male-d', 1, 2, 'atis', 'Direksiyonda doğmuş'), asker: k('Komutan', 'soldier', 1, 0, 'siper', 'Geri adım atmaz'), selin: k('Selin', 'female-e', 1, 1, 'atis', 'Uzaktan görür, uzaktan vurur'),
  baron: k('Baron', 'male-g', 2, 2, 'siper', 'Ona borçlu olmayan yok'), raider: k('Çöl Kurdu', 'raider', 2, 0, 'bomba', 'Yolu kumdan geçer'), sude: k('Sude', 'female-f', 2, 1, 'can', 'Kasaların dilinden anlar'), robot: k('Tornavida', 'robot', 2, 2, 'atis', 'Uyumaz, zam istemez'),
  sovalye: k('Son Şövalye', 'knight', 3, 0, 'siper', 'Yanlış yüzyılda, doğru tarafta'), uzayli: k('Misafir', 'alien', 3, 1, 'bomba', 'Nereden geldiğini sorma'), zombi: k('Mesaiciler Kralı', 'zombie', 3, 2, 'can', 'Öldü, yine işe geldi')
};
export const EL = [['Kırmızı', '#e0383e'], ['Yeşil', '#2f9e52'], ['Mavi', '#2f7de1']];
export const SK = { atis: ['Destek atışı', 'Yanında ateş eder'], can: ['İlk yardım', 'Canın düşünce iyileştirir'], siper: ['Kalkan', 'Aralıklarla hasarı keser'], bomba: ['El bombası', 'Kalabalığa bomba atar'] };
export const starNeed = s => [0, 1, 3, 6, 11, 18][s];
// ---- İşletmeler. y: günlük üretim (U), m: görev oyunu
const b = (n, lv, d, price, y, prod, mn, g, cc, how, col, model) => ({ n, lv, d, price, y, prod, mn, g, c: cc, how, col, model });
const H = { gt: JOBS.pizza.how, cg: JOBS.kargo.how, ar: JOBS.koruma.how, ch: 'Peşindekileri atlat. Nitro al, trafiği araya sok.' };
export const BIZ = {
  pizzaci: b('Pizzacı', 3, 'carsi', 9, 2, 'Pizza', 'Malzeme Yetiştir', 'drive', { mode: 'cargo', car: 'delivery-flat', len: 520, theme: 'mahalle' }, H.cg, '#e0383e', 'com/building-f'),
  yikamaci: b('Oto Yıkama', 5, 'carsi', 12, 2.1, 'Yıkama', 'Filo Temizliği', 'wash', { n: 2 }, JOBS.yikama.how, '#2f7de1', 'com/building-c'),
  durak: b('Taksi Durağı', 8, 'mahalle', 15, 2.3, 'Sefer', 'VIP Transfer', 'drive', { mode: 'taxi', car: 'suv-luxury', len: 640, theme: 'gece' }, JOBS.taksi.how, '#f2b705', 'com/building-g'),
  hurdalik: b('Hurdalık', 11, 'sanayi', 18, 2.5, 'Yedek parça', 'Parça Avı', 'sort', { fast: 1 }, JOBS.hurda.how, '#a8622a', 'ind/building-f'),
  balikhane: b('Balıkhane', 14, 'liman', 20, 2.6, 'Taze balık', 'Gece Avı', 'fish', { night: 1 }, JOBS.balik.how, '#0fa3a3', 'ind/building-n'),
  salon: b('Atari Salonu', 17, 'merkez', 23, 2.8, 'Jeton', 'Şenlik Ritmi', 'rhythm', {}, 'Notalar çizgiye gelince o şeride dokun.', '#9a4be0', 'com/building-j'),
  nakliye: b('Nakliye Deposu', 20, 'sanayi', 26, 3, 'Koli', 'Sıcak Kargo', 'drive', { mode: 'chase', car: 'truck', len: 700, theme: 'sanayi' }, H.ch, '#e58a17', 'ind/building-j'),
  kulup: b('Gece Kulübü', 24, 'merkez', 30, 3.2, 'Bilet', 'Kapıda Olay Var', 'arena', { waves: 3, boss: 1, theme: 'kulup' }, H.ar, '#d6389a', 'com/building-n'),
  atolye: b('Silah Atölyesi', 28, 'sanayi', 34, 3.4, 'Sandık', 'Sandık Teslimatı', 'drive', { mode: 'chase', car: 'suv', len: 760, theme: 'kir' }, H.ch, '#5d6b3a', 'ind/building-r'),
  tersane: b('Tersane', 32, 'liman', 38, 3.6, 'Tekne', 'Açık Deniz Teslimatı', 'drive', { mode: 'gate', car: 'boat-tow-a', len: 760, theme: 'deniz' }, JOBS.surat.how, '#12708f', 'ind/building-h'),
  ofis: b('Yazılım Ofisi', 37, 'merkez', 43, 3.8, 'Veri', 'Sunucu Baskını', 'hack', { big: 1 }, JOBS.hacker.how, '#2f9e52', 'com/building-skyscraper-b'),
  holding: b('Holding', 45, 'merkez', 55, 4.4, 'Hisse', 'Düşman Yönetim', 'arena', { waves: 4, boss: 1, theme: 'ofis' }, H.ar, '#23304a', 'com/building-skyscraper-e')
};
export const UPG = { ekip: ['Ekipman', 'Üretim artar'], usta: ['Personel', 'Stok daha uzun yeter'], kasa: ['Kasa', 'Daha çok para birikir'] };
// ---- Kapılar (plan parçası topla, soygunu yap)
export const GATES = {
  kuyumcu: { n: 'Kuyumcu', lv: 6, parts: 8, cost: 5, back: 25, cash: 10, st: [['steal', {}, 'Kilidi aç'], ['arena', { waves: 2, theme: 'depo' }, 'İçeriyi temizle'], ['drive', { mode: 'chase', len: 460, theme: 'sehir', own: 1 }, 'Kaç']], key: 'sedan-sports' },
  banka: { n: 'Şehir Bankası', lv: 12, parts: 14, cost: 6, back: 55, cash: 18, st: [['hack', {}, 'Alarmı sustur'], ['arena', { waves: 3, boss: 1, theme: 'ofis' }, 'Kasaya ulaş'], ['drive', { mode: 'chase', len: 560, theme: 'gece', own: 1 }, 'Kaç']], key: 'police' },
  gemi: { n: 'Kargo Gemisi', lv: 19, parts: 20, cost: 7, back: 95, cash: 27, st: [['drive', { mode: 'gate', len: 520, theme: 'deniz', own: 'deniz', car: 'boat-speed-a' }, 'Gemiye yanaş'], ['arena', { waves: 4, boss: 1, theme: 'liman' }, 'Güverteyi al'], ['stack', {}, 'Yükü indir']], key: 'boat-speed-e' },
  kumarhane: { n: 'Kumarhane', lv: 27, parts: 28, cost: 8, back: 150, cash: 40, st: [['steal', { hard: 1 }, 'Arka kapı'], ['arena', { waves: 4, boss: 1, theme: 'kulup' }, 'Salonu geç'], ['hack', { big: 1 }, 'Kasa dairesi'], ['drive', { mode: 'chase', len: 640, theme: 'gece', own: 1 }, 'Kaç']], key: 'race' },
  ada: { n: 'Özel Ada', lv: 36, parts: 36, cost: 9, back: 220, cash: 60, st: [['drive', { mode: 'gate', len: 620, theme: 'deniz', own: 'deniz', car: 'boat-speed-a' }, 'Adaya sız'], ['arena', { waves: 5, boss: 1, theme: 'ada' }, 'Malikâneyi bas'], ['steal', { hard: 1 }, 'Kasayı aç'], ['drive', { mode: 'chase', len: 700, theme: 'deniz', own: 'deniz', car: 'boat-speed-a' }, 'Kaç']], key: 'boat-speed-j' },
  darphane: { n: 'Darphane', lv: 46, parts: 5, cost: 0, back: 400, cash: 110, link: 1, st: [['hack', { big: 1 }, 'Kameralar'], ['steal', { hard: 1 }, 'Dış kapı'], ['arena', { waves: 6, boss: 2, theme: 'ofis' }, 'Muhafızlar'], ['drive', { mode: 'chase', len: 800, theme: 'gece', own: 1 }, 'Kaç']], key: 'race-future' }
};
// ---- Günlük işler
export const TASKS = [
  { id: 'kasa', n: 'Kasaları topla', k: 'collect', t: 1, p: 10, go: 'biz' }, { id: 'is', n: '3 iş bitir', k: 'job', t: 3, p: 25, go: 'jobs' }, { id: 'kacir', n: '1 araç kaçır', k: 'steal', t: 1, p: 15, go: 'cars', lv: 2 }, { id: 'topla', n: '1 toplama işi yap', k: 'gather', t: 1, p: 10, go: 'jobs', lv: 3 }, { id: 'gorev', n: '1 işletme görevi yap', k: 'mission', t: 1, p: 15, go: 'biz', lv: 3 }, { id: 'kule', n: 'Gökdelende 1 kat çık', k: 'tower', t: 1, p: 10, go: 'tower', lv: 6 }, { id: 'cevir', n: '3 plan çevir', k: 'spin', t: 3, p: 5, go: 'gates', lv: 6 }, { id: 'gelis', n: 'Bir şey geliştir', k: 'upgrade', t: 1, p: 10, go: 'biz' }];
export const CHESTS = [[20, { c: .5, d: 5 }], [40, { c: .8, d: 10, k: 1 }], [60, { c: 1, d: 15, crew: 1 }], [80, { c: 1.3, d: 20, x: 3 }], [100, { c: 2, d: 30, k: 2, xp: 60 }]];
export const STREAK = [{ c: 1, d: 10 }, { k: 3 }, { d: 25 }, { crew: 2 }, { x: 6 }, { d: 40 }, { c: 5, d: 60, k: 5 }];
// Harcama iadesi: günlük gelir tahmininin payı → toplam iade oranı. Üst basamaktan sonrası iade getirmez.
export const REB = [[.2, .06], [.45, .15], [.8, .27]];
export const REBD = [[20, 5], [50, 15], [100, 30]];
// ---- Antikacı (Metin2'deki biyolog gibi: günde bir teslim, kalıcı bonus)
export const COLL = [['balik', 8, 2, 'hp', 4], ['hurda', 10, 2, 'pay', 3], ['balik', 14, 3, 'xp', 3], ['celik', 10, 3, 'biz', 4], ['devre', 10, 3, 'dmg', 5], ['hurda', 24, 4, 'mat', 8], ['celik', 18, 4, 'hp', 8], ['devre', 18, 5, 'pay', 5], ['balik', 40, 5, 'biz', 6], ['hurda', 45, 6, 'dmg', 8], ['devre', 32, 6, 'xp', 6], ['celik', 40, 7, 'pay', 8], ['balik', 70, 7, 'dmg', 10], ['devre', 60, 8, 'biz', 12]];
// ---- Kariyer basamakları. Her basamak: 4 kademe, kademe = [hedefler, ödül]
export const LAD = [];
const add = (id, cat, n, ic, tiers) => LAD.push({ id, cat, n, ic, tiers });
const JT = { pizza: 'Mahalle Kuryesi', taksi: 'Taksimetre Açık', balik: 'Oltacı', hurda: 'Hurdacı', yikama: 'Pırıl Pırıl', kargo: 'Uzun Yol', vinc: 'Vinççi', koruma: 'Koruma', hacker: 'Sızıntı', yaris: 'Asfalt Kralı', surat: 'Dalga Kıran' };
add('tur', 'İşler', 'Köşe Başı', 'tur', [[[['3 tura çık', 'run:tur', 3]], { c: 1, d: 10 }], [[['250 köşe dön', 'kose', 250], ['8 köşelik seri yap', 'seri', 8]], { c: 2, d: 15, k: 2 }], [[['60 teslimat yap', 'teslim', 60], ['400 keskin dönüş yap', 'keskin', 400]], { c: 5, d: 40, k: 3 }], [[['4000 köşe dön', 'kose', 4000], ['25 köşelik seri yap', 'seri', 25]], { c: 14, d: 90, k: 6, t: 'Köşe Başı' }]]);
for (const [i, j] of Object.entries(JOBS)) add('j_' + i, 'İşler', JT[i], '#' + i, [
  [[[`${j.n}: 1 kez bitir`, 'run:' + i, 1]], { c: .8, d: 5 }], [[[`5 kez bitir`, 'run:' + i, 5], [`Bir kez 3 yıldız al`, 'st3:' + i, 1]], { c: 1.5, d: 10, k: 1 }], [[[`20 kez bitir`, 'run:' + i, 20], [`8 kez 3 yıldız al`, 'st3:' + i, 8]], { c: 4, d: 20, k: 2 }], [[[`60 kez bitir`, 'run:' + i, 60], [`Hatasız bitir`, 'perf:' + i, 3]], { c: 10, d: 50, k: 5, t: JT[i] + ' Ustası' }]]);
for (const [i, x] of Object.entries(BIZ)) add('b_' + i, 'İşletmeler', x.n, i, [
  [[[`${x.n} satın al`, 'own:' + i, 1]], { cu: x.price * .15, d: 15 }], [[[`${x.mn} görevini 3 kez yap`, 'run:' + i, 3], [`Bir bölümünü 3'e yükselt`, 'bmax:' + i, 3]], { cu: x.price * .2, d: 20, crew: 1 }], [[[`Bütün bölümler en az 4`, 'bmin:' + i, 4], [`Görevde 5 kez 3 yıldız`, 'st3:' + i, 5]], { cu: x.price * .4, d: 35, k: 3 }], [[[`Bütün bölümler en az 8`, 'bmin:' + i, 8], [`Görevi 30 kez yap`, 'run:' + i, 30], ['Müdür ata', 'boss:' + i, 1]], { cu: x.price, d: 80, k: 8, t: x.n + ' Patronu' }]]);
for (const [i, x] of Object.entries(GATES)) add('g_' + i, 'Soygunlar', x.n, i, [
  [[[x.link ? 'Diğer soygunlardan 2 parça al' : `${Math.ceil(x.parts / 2)} plan parçası bul`, 'part:' + i, Math.ceil(x.parts / 2)]], { d: 10, c: 1 }], [[[`${x.n} soygununu bitir`, 'heist:' + i, 1]], { d: 25, c: 4, k: 3 }], [[[`3 kez bitir`, 'heist:' + i, 3], [`Can kaybetmeden bitir`, 'hperf:' + i, 1]], { d: 50, c: 8, x: 8 }], [[[`10 kez bitir`, 'heist:' + i, 10]], { d: 120, c: 20, key: [x.key, 15], t: x.n + ' Efsanesi' }]]);
add('araba', 'Garaj', 'Koleksiyoncu', 'sedan-sports', [[[['1 araca sahip ol', 'cars', 1]], { c: 1, d: 10 }], [[['6 araca sahip ol', 'cars', 6], ['15 araç kaçır', 'steals', 15]], { c: 3, d: 25, k: 3 }], [[['16 araca sahip ol', 'cars', 16], ['Bir aracı 3. kademeye çıkar', 'car3', 1]], { c: 8, d: 60, x: 15 }], [[['Bütün araçlara sahip ol', 'cars', Object.keys(CARS).length], ['10 aracı 3. kademeye çıkar', 'car3', 10]], { c: 40, d: 250, t: 'Garajın Efendisi' }]]);
add('pano', 'Garaj', 'Modifiyeci', 'suv', [[[['1 pano analizi yap', 'rolls', 1]], { x: 4, d: 10 }], [[['15 analiz yap', 'rolls', 15], ['Bir aileyi 3. seviyeye çıkar', 'fam', 3]], { x: 8, d: 25 }], [[['60 analiz yap', 'rolls', 60], ['Bir aileyi 6. seviyeye çıkar', 'fam', 6]], { x: 20, d: 60 }], [[['200 analiz yap', 'rolls', 200], ['Bir aileyi 10. seviyeye çıkar', 'fam', 10]], { x: 50, d: 150, t: 'Baş Modifiyeci' }]]);
add('silah', 'Cephanelik', 'Silah Ustası', 'gun', [[[['Bir silahı +3 yap', 'plus', 3]], { d: 10, m: ['hurda', 10] }], [[['4 silaha sahip ol', 'guns', 4], ['Bir silahı +6 yap', 'plus', 6]], { d: 25, m: ['celik', 12] }], [[['8 silaha sahip ol', 'guns', 8], ['Bir silahı +8 yap', 'plus', 8]], { d: 60, m: ['devre', 20] }], [[['Bütün silahlara sahip ol', 'guns', 13], ['Bir silahı +9 yap', 'plus', 9]], { d: 200, c: 25, t: 'Cephane Beyi' }]]);
add('nisan', 'Cephanelik', 'Nişancı', 'gun2', [[[['25 rakip indir', 'kills', 25]], { c: 1, d: 10 }], [[['250 rakip indir', 'kills', 250], ['3 patron indir', 'bosses', 3]], { c: 3, d: 25 }], [[['1500 rakip indir', 'kills', 1500], ['25 patron indir', 'bosses', 25]], { c: 8, d: 60 }], [[['6000 rakip indir', 'kills', 6000], ['100 patron indir', 'bosses', 100]], { c: 25, d: 150, t: 'Keskin Göz' }]]);
add('kule', 'Şehir', 'Gökdelen', 'tower', [[[['5. kata çık', 'floor', 5]], { c: 1, d: 10 }], [[['20. kata çık', 'floor', 20]], { c: 4, d: 30, crew: 2 }], [[['50. kata çık', 'floor', 50]], { c: 12, d: 80, crew: 4 }], [[['100. kata çık', 'floor', 100]], { c: 40, d: 250, t: 'Çatının Hâkimi' }]]);
add('ekip', 'Şehir', 'Ekip Kur', 'crew', [[[['3 kişi topla', 'crew', 3]], { crew: 1, d: 10 }], [[['8 kişi topla', 'crew', 8], ['Birini 3 yıldız yap', 'cstar', 3]], { crew: 2, d: 30 }], [[['14 kişi topla', 'crew', 14], ['Birini 4 yıldız yap', 'cstar', 4]], { crew: 4, d: 70 }], [[['Herkesi topla', 'crew', 18], ['Birini 5 yıldız yap', 'cstar', 5]], { crew: 8, d: 200, t: 'Reis' }]]);
add('gun', 'Şehir', 'İstikrar', 'day', [[[['1 günü %100 bitir', 'full', 1]], { d: 20, c: 1 }], [[['7 günü %100 bitir', 'full', 7]], { d: 50, k: 5 }], [[['30 günü %100 bitir', 'full', 30], ['Antikacıya 5 koleksiyon ver', 'coll', 5]], { d: 150, k: 10, crew: 5 }], [[['100 günü %100 bitir', 'full', 100], ['Antikacıyı bitir', 'coll', 14]], { d: 500, c: 60, t: 'Köşeyi Dönmüş' }]]);
export const CATS = ['İşler', 'İşletmeler', 'Garaj', 'Cephanelik', 'Soygunlar', 'Şehir'];
export const RANKS = [[0, 'Çaylak'], [.05, 'Ayakçı'], [.13, 'Esnaf'], [.25, 'Girişimci'], [.4, 'Patron'], [.58, 'Baron'], [.78, 'Kral'], [1, 'Köşeyi Döndü']];
