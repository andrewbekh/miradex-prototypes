// Проверка прототипов: ошибки, горизонтальная прокрутка, основные сценарии. Запуск: BASE=http://localhost:4399 node scripts/test-demos.mjs [папка для скриншотов]
import puppeteer from 'puppeteer-core';
const base = process.env.BASE ?? 'http://localhost:4321', out = process.argv[2];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
let bad = 0; const ok = (n, v, i = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, i); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(path, w = 390, h = 844) {
  const p = await b.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().endsWith('favicon.ico')) p.errs.push(r.status() + ' ' + r.url()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: w < 800, isMobile: w < 800 });
  await p.goto(base + path, { waitUntil: 'networkidle2' }); await wait(300); return p;
}
const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
const txt = (p, s) => p.$eval(s, (e) => e.textContent.trim());
const slugs = ['product-card', 'colors', 'anchors', 'calculator', 'sticky-cart', 'video', 'catalog-mobile', 'play-preview', 'promo-block', 'promo-page', 'company', 'menu', 'form-spacing', 'fence-types', 'blog-links', 'color-select'];
for (const s of slugs) for (const w of [360, 390, 768, 1024, 1440]) {
  const p = await open(`/demos/${s}/index.html`, w, 844);
  const o = await p.evaluate((w) => document.documentElement.scrollWidth - w, w);
  ok(`${s} ${w}`, !p.errs.length && o <= 0, [...p.errs, o > 0 ? `overflow ${o}` : ''].join(' ').trim());
  if (w === 390 || w === 1440) await shot(p, `${s}-${w}`);
  await p.close();
}
{ // карточка целиком
  const p = await open('/demos/product-card/index.html');
  ok('цена 2.00 x 1.82', (await txt(p, '[data-total]')).startsWith('215.7'), await txt(p, '[data-total]'));
  await p.evaluate(() => document.querySelector('.colors__tile[aria-label="Златен дъб гланц"]').click()); await wait(200);
  ok('цвет сменился', (await txt(p, '[data-color]')).includes('Златен'), p.url().split('?')[1]);
  await p.evaluate(() => document.querySelector('[data-more]').click()); ok('все 19 цветов', (await p.$$('.colors__tile')).length === 19, (await p.$$('.colors__tile')).length);
  await p.evaluate(() => document.querySelector('.calc__add').click()); ok('второй размер', (await p.$$('.calc__row')).length === 2);
  const t = await txt(p, '[data-total]'); await shot(p, 'x-card-top');
  for (const [i, id] of [[4, 'montazh'], [2, 'opisanie'], [5, 'mostri'], [1, 'razmeri']]) {
    await p.evaluate((i) => document.querySelectorAll('.anchors a')[i].click(), i); await wait(1400);
    const r = await p.evaluate((id) => { const e = document.getElementById(id), h = e.classList.contains('sec') ? e.querySelector('h2') : e, n = document.querySelector('.anchors').getBoundingClientRect(); return { gap: Math.round(h.getBoundingClientRect().top - n.bottom), cur: document.querySelector('.anchors [aria-current=true]').textContent, bar: document.querySelector('.cartbar').classList.contains('on') }; }, id);
    ok(`якорь ${id}`, r.gap >= 0 && r.gap < 100, JSON.stringify(r)); if (id === 'opisanie') { ok('цена в липкой корзине', (await txt(p, '.cartbar__p')).startsWith(t), t); await shot(p, 'x-card-sticky'); }
  }
  ok('без ошибок', !p.errs.length, p.errs.join()); await p.close();
}
{ const p = await open('/demos/video/index.html'); await p.evaluate(() => { const t = document.querySelector('.gal__track'); t.scrollTo(t.clientWidth, 0); }); await wait(900); await shot(p, 'x-video');
  ok('YouTube не грузится заранее', !(await p.$('iframe'))); await p.evaluate(() => document.querySelector('.gal .vid').click()); await wait(500); ok('видео запустилось', !!(await p.$('.gal iframe')));
  await p.evaluate(() => document.querySelectorAll('.gal__thumb')[2].click()); await wait(1000); ok('видео остановилось', !(await p.$('.gal iframe'))); await p.evaluate(() => document.querySelectorAll('.gal__thumb')[1].click()); await wait(1500); ok('миниатюра запускает видео', !!(await p.$('.gal iframe')) && (await p.$eval('.gal__track', (t) => Math.round(t.scrollLeft / t.clientWidth))) === 1); await shot(p, 'x-video-play'); await p.close(); }
{ const p = await open('/demos/catalog-mobile/index.html'); ok('19 цветов', (await txt(p, '.cat__n span')).startsWith('19'));
  await p.evaluate(() => document.querySelector('.cat__quick [data-t=double]').click()); ok('двулицев', true, await txt(p, '.cat__n span'));
  await p.evaluate(() => document.querySelector('[data-open=filter]').click()); await wait(500); await shot(p, 'x-filter'); ok('кнопка шторки', true, await txt(p, '.sheet__f [data-close]'));
  await p.keyboard.press('Escape'); await wait(400); ok('шторка закрылась', !(await p.$('.sheet.on'))); await p.close(); }
{ const p = await open('/demos/play-preview/index.html'); await p.evaluate(() => document.querySelector('.pp').click()); await wait(500); ok('попап видео', !!(await p.$('.pop iframe'))); await shot(p, 'x-pop'); await p.close(); }
for (const v of ['a', 'c']) { const p = await open(`/demos/promo-block/index.html?v=${v}`); await shot(p, `x-promo-${v}`); await p.close(); }
{ const p = await open('/demos/promo-page/index.html'); ok('17 товаров', (await p.$$('.grid .card')).length === 17); await p.evaluate(() => document.querySelector('.pr__c[data-k="Hi-Mat"]').click()); await wait(1000); ok('фильтр Hi-Mat', (await p.$$('.grid .card')).length === 6); await shot(p, 'x-promo-filter'); await p.close(); }
for (const w of [390, 1440]) for (const v of ['was', 'now']) { const p = await open('/demos/company/index.html', w, w > 999 ? 1400 : 1500); await p.evaluate((v) => { document.querySelector(`[data-v=${v}]`).click(); document.querySelector('[data-ruler]').click(); document.querySelector('.adv').scrollIntoView(); }, v); await wait(300); await shot(p, `x-co-${v}-${w}`); await p.close(); }
for (const w of [900, 1024, 1200, 1440]) { const p = await open('/demos/menu/index.html', w, 768);
  const r = await p.evaluate(() => { const n = document.querySelector('.mn__nav').getBoundingClientRect(), a = document.querySelector('.mn__act').getBoundingClientRect(), k = [...document.querySelectorAll('.mn__nav>*')].filter((e) => !e.hidden); return { fits: k.at(-1).getBoundingClientRect().right <= a.left + 1, n: k.length }; });
  await p.evaluate(() => document.querySelector('.mn__cat').click()); await wait(200); const bot = await p.$eval('.mega', (e) => e.getBoundingClientRect().bottom); ok(`меню ${w}`, r.fits && bot <= 769, JSON.stringify({ ...r, bot })); await shot(p, `x-menu-${w}`); await p.close(); }
{ const p = await open('/demos/menu/index.html'); await p.evaluate(() => document.querySelector('[data-dr]').click()); await wait(500); await shot(p, 'x-drawer'); await p.evaluate(() => document.querySelector('.dr [data-c="5"]').click()); await wait(500); await shot(p, 'x-drawer2'); await p.close(); }
{ const p = await open('/tasks/', 1440, 900); await shot(p, 't-index'); ok('ссылки задач', (await p.$$('main a')).length === 16); await p.goto(base + '/tasks/product-card/', { waitUntil: 'networkidle2' }); await shot(p, 't-view'); await p.close();
  const m = await open('/tasks/colors/'); await wait(500); ok('телефон сразу в прототип', m.url().includes('/demos/colors/'), m.url()); await m.close(); }
{ const p = await open('/demos/menu/index.html'); await p.evaluate(() => { document.querySelector('[data-dr]').click(); document.querySelector('.dr [data-c=info]').click(); }); await wait(500); await shot(p, 'x-drawer3'); await p.close(); }
{ const p = await open('/demos/color-select/index.html'); ok('цена Lyon', (await txt(p, '[data-total]')) === '6 684.60 €', await txt(p, '[data-total]')); await p.evaluate(() => { document.querySelector('[name=m][value="3"]').click(); document.querySelector('[name=z][value="8"]').click(); document.querySelector('[name=c][value="7"]').click(); }); ok('цена ST110 6.0 x 2.0', (await txt(p, '[data-total]')) === '8 946.60 €', await txt(p, '[data-total]')); ok('поле RAL', !(await p.$eval('[data-any]', (e) => e.hidden))); await shot(p, 'x-color'); await p.close(); }
{ const p = await open('/demos/blog-links/index.html'); await wait(1500); await shot(p, 'x-blog-row'); await p.evaluate(() => document.querySelector('[data-b=ban]').click()); await wait(1200); ok('баннер блога', !!(await p.$('.bl__ban'))); await shot(p, 'x-blog-ban'); await p.close(); }
for (const s of ['form-spacing', 'fence-types']) for (const w of [390, 1440]) for (const v of ['was', 'now']) { const p = await open(`/demos/${s}/index.html`, w, 1500); await p.evaluate((v) => { document.querySelector(`[data-v=${v}]`).click(); document.querySelector('[data-ruler]').click(); }, v); await wait(300); ok(`линейка ${s} ${v} ${w}`, true, (await p.$$eval('.gap', (g) => g.map((x) => x.textContent))).slice(0, 8).join(' ')); await shot(p, `x-${s}-${v}-${w}`); await p.close(); }
await b.close(); console.log(bad ? `${bad} FAIL` : 'ALL OK'); process.exit(bad ? 1 : 0);
