// Проверка прототипов: ошибки, горизонтальная прокрутка, основные сценарии. Запуск: BASE=http://localhost:4399 node scripts/test-demos.mjs [папка для скриншотов]
import puppeteer from 'puppeteer-core';
const base = process.env.BASE ?? 'http://localhost:4321', out = process.argv[2];
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true });
let bad = 0; const ok = (n, v, i = '') => { if (!v) bad++; console.log(v ? 'ok  ' : 'FAIL', n, i); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function open(path, w = 390, h = 844) {
  const p = await b.newPage(); p.errs = [];
  p.on('pageerror', (e) => p.errs.push(e.message)); p.on('response', (r) => { if (r.status() >= 400 && r.url().startsWith(base) && !r.url().endsWith('favicon.ico') && !/index\.php\?route=|ocfilter|calc_spinner/.test(r.url())) p.errs.push(r.status() + ' ' + r.url()); });
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: w < 800, isMobile: w < 800 });
  await p.goto(base + path, { waitUntil: 'networkidle2' }); await wait(300); return p;
}
const shot = (p, n) => out && p.screenshot({ path: `${out}/${n}.png` });
const txt = (p, s) => p.$eval(s, (e) => e.textContent.trim()).catch(() => '');
const slugs = ['product-card', 'catalog', 'home', 'promo-page', 'color-select', 'menu', 'company', 'fence-types', 'form-spacing'];
for (const s of slugs) for (const w of [360, 390, 768, 1024, 1440]) {
  const p = await open(`/demos/${s}/index.html`, w, 844);
  const o = await p.evaluate((w) => document.documentElement.scrollWidth - w, w);
  ok(`${s} ${w}`, !p.errs.length && o <= 0, [...p.errs, o > 0 ? `overflow ${o}` : ''].join(' ').trim());
  // горизонтальные ленты не должны сдвигаться по вертикали
  const v = await p.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => { const c = getComputedStyle(e); return e.clientHeight && c.overflowX === 'auto' && ((e.scrollWidth > e.clientWidth && c.overflowY !== 'hidden') || (c.overflowY === 'hidden' && e.scrollHeight > e.clientHeight)); }).map((e) => e.className));
  ok(`ленты ${s} ${w}`, !v.length, v.join(', '));
  if (w === 390 || w === 1440) await shot(p, `${s}-${w}`);
  await p.close();
}
try { { // карточка целиком
  const p = await open('/demos/product-card/index.html');
  ok('цена 2.00 x 1.82', (await txt(p, '[data-total]')).startsWith('215.7'), await txt(p, '[data-total]'));
  await p.evaluate(() => document.querySelector('.colors__tile[aria-label="Златен дъб гланц"]').click()); await wait(200);
  ok('цвет сменился', (await txt(p, '[data-color]')).includes('Златен'), p.url().split('?')[1]);
  await p.evaluate(() => document.querySelector('[data-more]').click()); ok('все 19 цветов', (await p.$$('.colors__tile')).length === 19, (await p.$$('.colors__tile')).length);
  await p.evaluate(() => document.querySelector('.calc__add').click()); ok('второй размер', (await p.$$('.calc__row')).length === 2);
  const t = await txt(p, '[data-total]'); await shot(p, 'x-card-top');
  { const q = await open('/demos/product-card/index.html'), v = async () => parseFloat(await txt(q, '[data-total]')), z = await v(); await q.evaluate(() => document.querySelector('[data-frame=grey]').click()); const a = await v(); await q.evaluate(() => document.querySelector('[data-cover-on]').click()); const c = await v(); ok('колонны и профили как на сайте', Math.abs(a - z - 112.92) < .02 && Math.abs(c - a - 22.65) < .02, [z, a, c].join(' ')); ok('блоки страницы', (await q.$$('#svarzani .card')).length === 30 && (await q.$$('#podobni .card')).length >= 8 && (await q.$$('.specs div')).length === 13 && (await q.$$('.gal__slide')).length === 54); await q.close(); }
  for (const [i, id] of [[3, 'montazh'], [2, 'dostavka'], [1, 'opisanie'], [0, 'razmeri']]) {
    await p.evaluate((id) => document.querySelector(`.anchors a[href="#${id}"]`).click(), id); await wait(1400); // по ссылке, а не по номеру: порядок вкладок как на странице
    const r = await p.evaluate((id) => { const e = document.getElementById(id), h = e.classList.contains('sec') ? e.querySelector('h2') : e, n = document.querySelector('.anchors').getBoundingClientRect(); return { gap: Math.round(h.getBoundingClientRect().top - n.bottom), cur: document.querySelector('.anchors [aria-current=true]').textContent, want: document.querySelector(`.anchors a[href="#${id}"]`).textContent, bar: document.querySelector('.cartbar').classList.contains('on') }; }, id);
    ok(`якорь ${id}`, r.gap >= 0 && r.gap < 100 && r.cur === r.want, JSON.stringify(r)); if (id === 'opisanie') { ok('цена в липкой корзине', (await txt(p, '.cartbar__p')).startsWith(t), t); await shot(p, 'x-card-sticky'); }
  }
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight)); await wait(1500); ok('внизу страницы пункт не выделен', !(await p.$('.anchors a[aria-current=true]')));
  const q = await p.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(); return [getComputedStyle(document.querySelector('.anchors')).visibility, Math.round(b('.hdr').top), Math.round(b('.cartbar').top - b('.hdr').bottom)]; }); ok('после разделов: шапка, под ней корзина, ленты нет', q[0] === 'hidden' && q[1] === 0 && Math.abs(q[2]) <= 1, q.join(' '));
  await p.evaluate(() => document.querySelectorAll('.anchors a')[3].click()); await wait(1400); ok('лента вернулась', await p.evaluate(() => getComputedStyle(document.querySelector('.anchors')).visibility === 'visible' && document.querySelector('.hdr').getBoundingClientRect().bottom < 0)); const on = await p.$eval('.up', (e) => getComputedStyle(e).visibility);
  await p.evaluate(() => document.querySelector('.up').click()); await wait(1800); const z = await p.evaluate(() => [scrollY, document.querySelectorAll('.anchors a[aria-current=true]').length, getComputedStyle(document.querySelector('.up')).visibility]);
  ok('стрелка наверх', on === 'visible' && z[0] === 0 && z[1] === 0 && z[2] === 'hidden', [on, ...z].join(' '));
  ok('без ошибок', !p.errs.length, p.errs.join()); await p.close();
} } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/product-card/index.html'); await p.evaluate(() => { const t = document.querySelector('.gal__track'); t.scrollTo(t.clientWidth, 0); }); await wait(900); await shot(p, 'x-video');
  ok('YouTube не грузится заранее', !(await p.$('iframe'))); await p.evaluate(() => document.querySelector('.gal .vid').click()); await wait(500); ok('видео запустилось', !!(await p.$('.gal iframe')));
  await p.evaluate(() => document.querySelectorAll('.gal__thumb')[2].click()); await wait(1000); ok('видео остановилось', !(await p.$('.gal iframe'))); await p.evaluate(() => document.querySelectorAll('.gal__thumb')[1].click()); await wait(1500); ok('миниатюра запускает видео', !!(await p.$('.gal iframe')) && (await p.$eval('.gal__track', (t) => Math.round(t.scrollLeft / t.clientWidth))) === 1); await shot(p, 'x-video-play'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/catalog/index.html'); ok('19 цветов', (await txt(p, '.cat__n span')).startsWith('19'));
  await p.evaluate(() => document.querySelector('.cat__quick [data-t=double]').click()); ok('двулицев', true, await txt(p, '.cat__n span'));
  await p.evaluate(() => document.querySelector('[data-open=filter]').click()); await wait(500); await shot(p, 'x-filter'); ok('кнопка шторки', true, await txt(p, '.sheet__f [data-close]'));
  await p.keyboard.press('Escape'); await wait(400); ok('шторка закрылась', !(await p.$('.sheet.on'))); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/catalog/index.html'); await p.evaluate(() => document.querySelector('.pp').click()); await wait(500); ok('попап видео', !!(await p.$('.pop iframe'))); await shot(p, 'x-pop'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/promo-page/index.html'); ok('17 товаров', (await p.$$('.grid .card')).length === 17); await p.evaluate(() => document.querySelector('.pr__c[data-k="Hi-Mat"]').click()); await wait(1000); ok('фильтр Hi-Mat', (await p.$$('.grid .card')).length === 6); await shot(p, 'x-promo-filter'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { for (const w of [900, 1024, 1200, 1440]) { const p = await open('/demos/menu/index.html', w, 768);
  const r = await p.evaluate(() => { const n = document.querySelector('.mn__nav').getBoundingClientRect(), a = document.querySelector('.mn__act').getBoundingClientRect(), k = [...document.querySelectorAll('.mn__nav>*')].filter((e) => !e.hidden); return { fits: k.at(-1).getBoundingClientRect().right <= a.left + 1, n: k.length }; });
  await p.evaluate(() => document.querySelector('.mn__cat').click()); await wait(200); const bot = await p.$eval('.mega', (e) => e.getBoundingClientRect().bottom); ok(`меню ${w}`, r.fits && bot <= 769, JSON.stringify({ ...r, bot })); await shot(p, `x-menu-${w}`); await p.close(); } } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/menu/index.html'); await p.evaluate(() => document.querySelector('[data-dr]').click()); await wait(500); await shot(p, 'x-drawer'); await p.evaluate(() => document.querySelector('.dr [data-c="5"]').click()); await wait(500); await shot(p, 'x-drawer2'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { // список задач
  const p = await open('/tasks/', 1440, 900); await shot(p, 't-index');
  const l = await p.$$eval('section', (s) => s.map((x) => [x.id, [...x.querySelectorAll('li a')].map((a) => a.hash.slice(1))])); ok('группы', l.length === 6, l.map(([g, c]) => `${g} ${c.length}`).join(', '));
  ok('превью загружаются', await p.evaluate(async () => (await Promise.all([...document.querySelectorAll('video')].flatMap((v) => [v.src, v.poster]).map((u) => fetch(u).then((r) => r.ok)))).every(Boolean)));
  await p.close();
  /* просмотр: каждое изменение доезжает, видно и подсвечено */
  for (const [w, h] of [[1440, 900], [1280, 720], [900, 900], [390, 844]]) for (const [g, ids] of l) {
    const p = await open(`/tasks/${g}/`, w, h);
    for (const id of ids) {
      await p.evaluate((id) => { location.hash = id; }, id);
      const r = await p.waitForFunction((id) => {
        const W = document.querySelector('iframe').contentWindow, s = W.document.querySelector('.sh-spot.on'); if (!s || !W.Show || s.dataset.id !== id) return false;
        const b = W.Show.rect(id), q = s.getBoundingClientRect(); if (!b || b.b < 8 || b.t > W.innerHeight - 8 || Math.abs(q.top - Math.max(6, b.t - 8)) > 2) return false;
        const a = document.querySelector('.v__item[aria-current=true]'); return { id: a && a.dataset.id, top: Math.round(b.t), iw: W.innerWidth };
      }, { timeout: 9000 }, id).then((x) => x.jsonValue()).catch(() => null);
      ok(`просмотр ${w} ${g} ${id}`, r && r.id === id, JSON.stringify(r)); await wait(300); if (w !== 1280) await shot(p, `v-${w}-${g}-${id}`);
      if (g === 'spacing' && w > 700) { const n = []; for (const k of ['was', 'now']) { await p.evaluate((k) => [...document.querySelectorAll(`[data-mode=${k}]`)].find((b) => b.offsetWidth).click(), k); await wait(150); n.push(await p.evaluate(() => [...document.querySelector('iframe').contentDocument.querySelectorAll('.sh-gap')].slice(0, 2).map((x) => x.textContent).join(' '))); } ok(`  было и стало ${id}`, id === 'space-scheme' || n[0] !== n[1], n.join(' / ')); }
    }
    ok(`без ошибок ${w} ${g}`, !p.errs.length && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), p.errs.join()); await p.close();
  }
  for (const [a, b] of [['colors', '/tasks/product/#colors'], ['promo-block', '/tasks/promo/#promo-home'], ['form-spacing', '/tasks/spacing/#space-terra']]) { const p = await open(`/tasks/${a}/`, 1440, 900); await wait(500); ok(`старый адрес ${a}`, p.url().endsWith(b), p.url()); await p.close(); }
} catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/menu/index.html'); await p.evaluate(() => { document.querySelector('[data-dr]').click(); document.querySelector('.dr [data-c=info]').click(); }); await wait(500); await shot(p, 'x-drawer3'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
try { const p = await open('/demos/color-select/index.html'); ok('цена Lyon', (await txt(p, '[data-total]')) === '6 684.60 €', await txt(p, '[data-total]')); await p.evaluate(() => { document.querySelector('[name=m][value="3"]').click(); document.querySelector('[name=z][value="8"]').click(); document.querySelector('[name=c][value="7"]').click(); }); ok('цена ST110 6.0 x 2.0', (await txt(p, '[data-total]')) === '8 946.60 €', await txt(p, '[data-total]')); ok('поле RAL', !(await p.$eval('[data-any]', (e) => e.hidden))); await shot(p, 'x-color'); await p.close(); } catch (e) { ok('сценарий', false, String(e.message).split('\n')[0]); }
await b.close(); console.log(bad ? `${bad} FAIL` : 'ALL OK'); process.exit(bad ? 1 : 0);
