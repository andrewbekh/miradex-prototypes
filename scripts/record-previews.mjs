// Записывает анимированные превью изменений: public/previews/<id>.mp4 и .jpg. Нужны Chrome и ffmpeg.
// Запуск: node scripts/record-previews.mjs [id id ...]
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';

const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = createServer((q, r) => { try { const p = new URL(q.url, 'http://x').pathname; const d = readFileSync('public' + decodeURI(p)); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }).end(d); } catch { r.writeHead(404).end(); } });
await new Promise((r) => srv.listen(0, r)); const base = `http://localhost:${srv.address().port}/demos/`;
mkdirSync('public/previews', { recursive: true });
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--disable-site-isolation-trials', '--disable-features=IsolateOrigins,site-per-process'] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* Сцена: страница, размер квадрата, что выставить до записи и что проиграть. t это помощник с курсором. */
const top = (sel, off = 16) => (t) => t.to(sel, off, false);
const spacing = (size, off = 24) => ({ size, prep: async (t) => { await t.show(true); await t.frame(off); }, play: async (t) => { await t.label('Было'); await wait(1500); await t.morph(); await t.label('Стало'); await wait(2000); } });
const wide = (off) => ({ ...spacing([1100, 720], off), crop: [0, 720] });
const V = {
  // bars: оставить липкие полосы. crop: [x, ширина] вырезать квадрат из широкой страницы. poster: доля длины для статичного кадра
  colors: { page: 'product-card', prep: top('.colors', 14), play: async (t) => { for (const i of [5, 2, 7]) { await t.tap(`.colors__list>:nth-child(${i})`); await wait(700); } } },
  anchors: { bars: 1, page: 'product-card', prep: top('.anchors', 0), play: async (t) => { for (const i of [2, 4]) { await t.tap(`.anchors a:nth-child(${i})`); await wait(1150); } await t.tap('.up'); await wait(1150); } },
  calculator: { page: 'product-card', size: 420, prep: top('.calc', 16), play: async (t) => { await t.tap('.calc__size:nth-child(2)'); await wait(600); await t.tap('.calc__qty button:last-child'); await wait(250); await t.tap('.calc__qty button:last-child'); await wait(400); await t.to('.calc__row', 8); await wait(500); } },
  covers: { page: 'product-card', size: 420, prep: async (t) => { await t.run(() => { document.querySelector('[data-d=cov]').open = true; }); await t.to('[data-d=cov]', 12, false); }, play: async (t) => { await wait(500); for (const i of [4, 2]) { await t.tap(`.calc__cov button:nth-child(${i})`); await wait(900); } } },
  'sticky-cart': { bars: 1, page: 'product-card', prep: top('.main-product__images', 40), play: async (t) => { await wait(500); await t.to('#opisanie', 80); await wait(700); await t.tap('.cartbar .btn'); await wait(1200); } },
  video: { poster: 0.04, page: 'product-card', size: 410, prep: top('.main-product__left', 8), play: async (t) => { await wait(500); await t.run(() => window.Shop.gallery.go(1)); await wait(4200); } },
  'video-guide': { page: 'product-card', size: 420, prep: top('#montazh', 16), play: async (t) => { await wait(700); await t.to('#montazh .vids>:nth-child(2)', 130); await wait(900); await t.to('#montazh', 16); await wait(300); } },
  blog: { page: 'product-card', size: 400, prep: top('#blog h2', 20), play: async (t) => { await wait(600); await t.slide('.bl__row', 300); await wait(800); await t.slide('.bl__row', 620); await wait(900); } },
  'promo-product': { page: 'product-card', prep: top('.calc__row', 20), play: async (t) => { await wait(400); await t.to('[data-buy]', 150); await wait(600); await t.tap('.promo--line', false); await wait(900); } },
  cards: { page: 'catalog', prep: top('.grid', 12), play: async (t) => { await wait(300); await t.tap('.card:nth-child(1) .card__covers button:last-child'); await wait(900); await t.tap('.card:nth-child(2) .card__covers button:last-child'); await wait(900); } },
  quick: { bars: 1, page: 'catalog', prep: top('.cat__bar', 56), play: async (t) => { await wait(300); await t.tap('.cat__quick [data-t=sale]'); await wait(800); await t.tap('.cat__quick [data-t=double]'); await wait(800); await t.tap('.cat__n [data-reset]'); await wait(700); } },
  filters: { poster: 0.5, page: 'catalog', size: 440, prep: top('.cat__bar', 0), play: async (t) => { await wait(300); await t.tap('[data-open=filter]'); await wait(900); await t.tap('.opts [data-cover="Mat Double"]'); await wait(600); await t.inner('.sheet__b', 190); await wait(400); await t.tap('.swf button:not(:disabled):nth-of-type(2)'); await wait(700); await t.tap('.sheet__f [data-close]'); await wait(700); } },
  play: { poster: 0.04, page: 'catalog', prep: top('.grid', 12), play: async (t) => { await wait(700); await t.tap('.pp'); await wait(4200); } },
  'promo-catalog': { page: 'catalog', prep: top('.grid .card:nth-child(1)', 12), play: async (t) => { await wait(500); await t.to('.grid .promo', 85); await wait(1500); } },
  'card-shadow': { page: 'catalog', ...spacing(430, 16) },
  'sort-labels': { page: 'promo-page', ...spacing(430, 24) },
  'header-overlap': { bars: 1, page: 'home', size: 400, prep: async (t) => { await t.show(true); await t.run(() => scrollTo(0, 100)); }, play: spacing(400).play },
  'btn-text': { page: 'home', size: 400, ...spacing(400, 24) },
  'card-phone': { page: 'home', ...spacing(400, 24) },
  'gallery-scroll': { page: 'home', ...spacing(400, 24) },
  'lyon-tidy': { page: 'color-select', ...spacing(400, 16) },
  'sample-invite': { page: 'product-card', ...spacing(400, 16) },
  'docs-tiles': { page: 'product-card', ...spacing(400, 16) },
  'calc-block': { page: 'catalog', ...spacing(400, 16) },
  'top-gap': { page: 'product-card', ...spacing(400, 16) },
  'footer-menu': { page: 'product-card', ...spacing(560, 200) },
  'fence-kit': { page: 'product-card', ...spacing(560, 'center'), play: async (t) => { await t.label('Было'); await wait(1500); await t.morph(); await t.label('Стало'); await wait(1500); await t.run(() => window.Shop.kitOpen()); await wait(900); await t.run(() => document.querySelector('.kit__opt:nth-child(2)').click()); await wait(2500); } },
  'help-list': { page: 'product-card', ...spacing(400, 16) },
  'sample-gap': { page: 'product-card', ...spacing(400, 16), prep: async (t) => { await t.run(() => document.querySelector('.info-block.aos-init:not(.lv-off) .info-block__title.active')?.click()); await wait(700); await t.show(true); await t.frame(16); } },
  'banner-text': { page: 'product-card', ...spacing(400, 16) },
  'perks-indent': { page: 'product-card', ...spacing(400, 16), prep: async (t) => { await wait(3000); await t.run(() => { const b = document.querySelector('.info-block.aos-init:not(.lv-off) .info-block__title'); if (b && !b.classList.contains('active')) b.click(); }); await wait(900); await t.show(true); await t.frame(16); } },
  'photo-labels': { page: 'product-card', ...spacing(400, 16) },
  'promo-cards': { page: 'promo-page', size: 430, prep: top('.pr__h2', 16), play: async (t) => { await wait(600); await t.to('.pr__list', 8); await wait(700); await t.by(170); await wait(1000); } },
  'promo-filter': { page: 'promo-page', size: 410, prep: top('.pr__list', 10), play: async (t) => { await wait(400); await t.tap('.pr__c[data-k="Hi-Mat"]'); await wait(1500); await t.tap('.pr__tabs [data-k="Wood Double"]'); await wait(1300); } },
  'promo-home': { page: 'home', size: 400, prep: async (t) => t.run(() => scrollTo(0, 0)), play: async (t) => { await wait(600); await t.to('.promo', 90); await wait(1600); } },
  'lyon-color': { page: 'color-select', prep: top('.cs__c', 70), play: async (t) => { for (const i of [3, 7, 5]) { await t.tap(`.cs__t:nth-child(${i})`); await wait(750); } } },
  'lyon-ral': { page: 'color-select', prep: top('.cs__c', 60), play: async (t) => { await wait(300); await t.tap('label:has([name=cs-c][value="16688"])'); await wait(500); await t.p.type('#cs-ral', '3005', { delay: 220 }); await wait(1300); } },
  'lyon-size': { page: 'color-select', size: 430, prep: top('.cs__m', 50), play: async (t) => { for (const s of ['.cs__p:nth-child(3)', '.cs__p:nth-child(4)', '.cs__s label:nth-child(5)', '.cs__s label:nth-child(9)']) { await t.tap(s); await wait(600); } } },
  'menu-phone': { bars: 1, page: 'menu', size: 480, prep: async () => {}, play: async (t) => { await wait(300); await t.tap('[data-dr]'); await wait(800); for (const i of [2, 5, 4]) { await t.tap(`.dr__rail button:nth-child(${i})`); await wait(850); } } },
  'menu-desktop': { bars: 1, page: 'menu', size: [960, 740], crop: [0, 740], prep: async () => {}, play: async (t) => { await wait(300); await t.tap('.mn__cat'); await wait(700); for (const i of [5, 2, 1]) { await t.tap(`.mega__l [data-c="${i}"]`); await wait(800); } } },
  'menu-more': { bars: 1, page: 'menu', size: [1400, 660], crop: [290, 660], prep: async () => {}, play: async (t) => { await wait(600); for (let w = 1400; w >= 1000; w -= 10) { await t.width(w); } await wait(500); await t.tap('[data-more] .chev'); await wait(1600); } },
  'space-company': { page: 'company', ...wide(0) },
  'space-fence': { page: 'fence-types', ...wide(0) },
  'space-line': { page: 'fence-types', ...wide('center') },
  'space-scheme': { page: 'fence-types', ...spacing(480, 0) },
  'space-text': { page: 'product-card', ...spacing(390, 64) },
  'space-terra': { page: 'form-spacing', ...spacing(440, 64) },
};

const only = process.argv.slice(2);
for (const [id, v] of Object.entries(V)) {
  if (only.length && !only.includes(id)) continue;
  try {
  const [W, H] = Array.isArray(v.size) ? v.size : [v.size ?? 390, v.size ?? 390], touch = W < 700, dsf = Math.max(1, 800 / Math.min(W, H) > 1.6 ? 2 : 1);
  const p = await b.newPage(); await p.setViewport({ width: W, height: H, deviceScaleFactor: dsf, isMobile: touch, hasTouch: touch });
  await p.goto(base + v.page + '/index.html', { waitUntil: 'networkidle2' }); await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ url: base + '_show/show.css' }); await p.addScriptTag({ url: base + '_show/show.js' });
  const k = (v.crop?.[1] ?? W) / 390, bars = v.bars ? '' : '.hdr,.top,.anchors,.cartbar,.up,.tabbar,.chat,.header-mobile,.header-nmenu,.header-main,.social-callback{display:none!important}.cat__bar{position:static!important}.pr__tabs{top:0!important}';
  await p.addStyleTag({ content: bars + `button:focus-visible,a:focus-visible,.cs input:focus-visible+*{outline:none!important}.rc{position:fixed;z-index:2147483600;left:0;top:0;width:${34 * k}px;height:${34 * k}px;margin:${-17 * k}px;border-radius:50%;background:rgb(34 42 52/.42);box-shadow:0 0 0 ${2 * k}px rgb(255 255 255/.8);pointer-events:none;opacity:0;transition:transform .38s cubic-bezier(.3,.6,.2,1),opacity .2s}.rl{position:fixed;z-index:2147483600;left:${(v.crop?.[0] ?? 0) + (v.crop?.[1] ?? W) / 2}px;transform:translateX(-50%);bottom:${16 * k}px;box-shadow:0 ${4 * k}px ${20 * k}px rgb(20 26 36/.25);padding:${8 * k}px ${16 * k}px;border-radius:999px;color:#fff;font:500 ${22 * k}px/1.2 'CoFo Sans',Arial}.rec-move .info,.rec-move .ft,.rec-move .ft *,.rec-move .form-calculator__row,.rec-move .adv,.rec-move .lead,.rec-move .adv *{transition:margin .8s cubic-bezier(.5,0,.2,1),padding .8s cubic-bezier(.5,0,.2,1),gap .8s cubic-bezier(.5,0,.2,1)!important}.sh-gap b{font-size:${15 * k}px;padding:${4 * k}px ${7 * k}px}::-webkit-scrollbar{display:none}` });
  await p.evaluate((W) => { const c = document.createElement('div'); c.className = 'rc'; c.style.transform = `translate(${W * 0.75}px,${W * 0.9}px)`; document.body.append(c); }, W);
  const t = {
    p, run: (f, ...a) => p.evaluate(f, ...a),
    to: async (s, off = 16, smooth = true) => { await p.evaluate((s, off, sm) => scrollTo({ top: document.querySelector(s).getBoundingClientRect().top + scrollY - off, behavior: sm ? 'smooth' : 'auto' }), s, off, smooth); await wait(smooth ? 800 : 250); },
    by: async (y) => { await p.evaluate((y) => scrollBy({ top: y, behavior: 'smooth' }), y); await wait(700); },
    slide: async (s, x) => { await p.evaluate((s, x) => document.querySelector(s).scrollTo({ left: x, behavior: 'smooth' }), s, x); await wait(600); },
    inner: async (s, y) => { await p.evaluate((s, y) => document.querySelector(s).scrollTo({ top: y, behavior: 'smooth' }), s, y); await wait(600); },
    width: async (w) => { await p.evaluate((w) => { document.body.style.width = w + 'px'; }, w); await wait(30); },
    tap: async (s, real = true) => {
      const ok = await p.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; let r = e.getBoundingClientRect(); const sc = e.parentElement; if (sc.scrollWidth > sc.clientWidth + 4 && (r.right > innerWidth - 8 || r.left < 8)) { sc.scrollLeft += r.left - innerWidth / 2 + r.width / 2; r = e.getBoundingClientRect(); } const c = document.querySelector('.rc'); c.style.opacity = 1; c.dataset.x = r.left + r.width / 2; c.dataset.y = r.top + r.height / 2; c.style.transform = `translate(${c.dataset.x}px,${c.dataset.y}px)`; return true; }, s);
      if (!ok) throw new Error(`${id}: нет ${s}`); await wait(460);
      await p.evaluate(() => { const c = document.querySelector('.rc'); c.style.transform += ' scale(.7)'; }); await wait(130);
      await p.evaluate((s, real) => { const c = document.querySelector('.rc'); c.style.transform = `translate(${c.dataset.x}px,${c.dataset.y}px)`; if (real) document.querySelector(s).click(); clearTimeout(window._rc); window._rc = setTimeout(() => { c.style.opacity = 0; }, 500); }, s, real);
    },
    show: (was) => p.evaluate(async (id, was) => { await window.Show.focus(id, { silent: true, quick: true }); document.body.classList.toggle('was', was); window.Show.draw(); }, id, was),
    frame: (off) => p.evaluate((id, off) => { const r = window.Show.rect(id); const h = r.b - r.t; const y = off === 'center' ? r.t - innerHeight / 2 + h / 2 : off === 'title' ? document.querySelector(id === 'space-scheme' ? '.ft h2' : '.ft:nth-of-type(2) h2').getBoundingClientRect().top - 36 : off === 'lead' ? document.querySelector('.adv h2').getBoundingClientRect().top - 60 : id === 'space-terra' || id === 'space-text' ? r.t - off : r.t - innerHeight * 0.42; scrollBy(0, y); window.Show.draw(); }, id, off),
    label: (s) => p.evaluate((s) => { let l = document.querySelector('.rl'); if (!l) { l = document.createElement('div'); l.className = 'rl'; document.body.append(l); } l.textContent = s; l.style.background = s === 'Было' ? '#d1584f' : '#3f9a5a'; l.animate([{ opacity: 0.6 }, { opacity: 1 }], 300); }, s),
    morph: () => p.evaluate(async (id) => { const top = () => window.Show.rect(id)?.t; document.body.classList.add('rec-move'); await new Promise((r) => setTimeout(r, 60)); const t0 = top(); document.body.classList.remove('was'); const e = performance.now() + 950; await new Promise((r) => { (function f() { const d = top() - t0; if (t0 != null && Math.abs(d) > 0.5) scrollBy(0, d); window.Show.draw(); if (performance.now() < e) requestAnimationFrame(f); else r(); })(); }); }, id),
  };
  await v.prep(t); await wait(400);
  const dir = mkdtempSync(join(tmpdir(), 'prev-')), shots = []; let on = true;
  const cdp = await p.createCDPSession();
  cdp.on('Page.screencastFrame', (f) => { if (on) shots.push([f.metadata.timestamp, f.data]); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 }); await wait(150);
  await v.play(t); await wait(250); on = false; await cdp.send('Page.stopScreencast');
  const end = Date.now() / 1000; shots.forEach(([, d], i) => writeFileSync(`${dir}/${i}.jpg`, Buffer.from(d, 'base64')));
  writeFileSync(`${dir}/l.txt`, shots.map(([ts], i) => `file '${i}.jpg'\nduration ${Math.max(0.001, (shots[i + 1]?.[0] ?? Math.min(end, ts + 0.9)) - ts).toFixed(4)}`).join('\n') + `\nfile '${shots.length - 1}.jpg'\n`);
  const fit = (v.crop ? `crop=iw*${v.crop[1]}/${W}:ih:iw*${v.crop[0]}/${W}:0,` : '') + 'scale=640:640:flags=lanczos';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', `${dir}/l.txt`, '-vf', `${fit},fps=30,format=yuv420p`, '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-movflags', '+faststart', '-an', `public/previews/${id}.mp4`]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String((v.poster ?? 0.93) * +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `public/previews/${id}.mp4`])), '-i', `public/previews/${id}.mp4`, '-frames:v', '1', '-q:v', '4', `public/previews/${id}.jpg`]);
  console.log(id, shots.length, 'кадров'); await p.close();
  } catch (e) { console.log('FAIL', id, e.message.split('\n')[0]); }
}
await b.close(); srv.close();
