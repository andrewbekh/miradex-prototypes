/* Только для показа, на сайт не переносится. Подключается страницей просмотра и записью превью.
   Show.focus(id): прокрутить к изменению и подсветить. Show.mode(id, key): другой вид. Show.ruler(on): размеры отступов. */
(function () {
  const S = window.Shop || {}, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], body = document.body;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (e) => e.getBoundingClientRect(), click = (s) => { const e = $(s); if (e) e.click(); };

  /* отступы: [x, ширина, верх, низ, подпись слева] */
  const below = (list) => list.flatMap((x, i) => { const n = list.slice(i + 1).find((y) => Math.abs(R(y).left - R(x).left) < 2); return n ? [[R(x).left, R(x).width, R(x).bottom, R(n).top]] : []; });
  const terra = () => below($$('.form-calculator__col'));
  /* «Компания» на коде сайта: от текста до первого пункта и между пунктами в колонке */
  const company = () => {
    const L = $('.section-advantages__left'), t = R($('.text', L)), it = $$('.advantages-item', L).filter((e) => R(e).height && e.textContent.trim()), a = R(it[0]);
    const rows = [...new Set(it.map((e) => Math.round(R(e).top)))].map((y) => it.filter((e) => Math.round(R(e).top) === y).reduce((m, e) => (R(e).bottom > R(m).bottom ? e : m)));
    return [[a.left, Math.min(R(L).width, 640), t.bottom, a.top], ...rows.slice(0, -1).map((e, i) => [R(e).left, R(e).width, R(e).bottom, R(rows[i + 1]).top])];
  };
  /* «Видове огради» на коде сайта: вторая модель (#69) и линия перед ней */
  const sec = () => $('[id="69"]'), vis = (e) => e && R(e).height > 0;
  const fenceInfo = () => {
    const s = sec(), t = $('.section-advantages__left .text', s), next = [$('.section-advantages__right', s), $('.js-about-toggle', s), $('.about-hidden .advantages-item', s)].filter(vis).sort((a, b) => R(a).top - R(b).top).find((e) => R(e).top >= R(t).bottom - 1);
    const it = $$('.advantages-item', s).filter((e) => vis(e) && e.textContent.trim()), rows = [...new Set(it.map((e) => Math.round(R(e).top)))].map((y) => it.filter((e) => Math.round(R(e).top) === y).reduce((m, e) => (R(e).bottom > R(m).bottom ? e : m)));
    if (!next) return [];
    const first = it[0] && next !== it[0] && R(it[0]).top > R(next).bottom ? [[R(it[0]).left, R(it[0]).width, R(next).bottom, R(it[0]).top]] : [];
    return [[R(t).left, Math.min(R(t).width, 640), R(t).bottom, R(next).top], ...first, ...rows.slice(0, -1).map((e, i) => [R(e).left, R(e).width, R(e).bottom, R(rows[i + 1]).top])];
  };
  const fenceLine = () => { const p = $('[id="79"] .section--border:not(.section-advantages)'), h = R($('.section-advantages__left .title', sec())), line = R(p).bottom, last = Math.max(...$$('.product', p).map((e) => R(e).bottom)), w = Math.min(R(p).width, 640); return [[h.left, w, last, line], [h.left, w, line, h.top, 1]]; };
  const aboutOpen = () => { const b = $('.js-about-toggle', sec()); if (vis(b) && !b.classList.contains('active')) { b.dataset.was = 1; b.click(); } };
  const aboutBack = () => { const b = $('.js-about-toggle', sec()); if (b && b.dataset.was) { delete b.dataset.was; b.click(); } };

  const lines = () => $$('.main-product-text li').map((p) => { const b = R(p), h = parseFloat(getComputedStyle(p).lineHeight); return [b.left, b.width, b.top + h, b.top + 2 * h]; }); // вторая строка текста

  /* el: что подсветить (можно несколько), go: подготовить страницу, fixed: элемент уже на экране, undo: вернуть как было */
  const F = {
    colors: { el: '.colors' },
    anchors: { el: '.anchors', fixed: 1, go: () => click('.anchors a[href="#razmeri"]'), wait: 900 },
    calculator: { el: '.calc' },
    covers: { el: '.calc [data-d=cov]', go: () => { $('.calc [data-d=cov]').open = true; }, undo: () => { $('.calc [data-d=cov]').open = false; } },
    'sticky-cart': { el: '.cartbar', fixed: 1, go: () => scrollTo({ top: R($('#opisanie')).top + scrollY - 160, behavior: calm ? 'auto' : 'smooth' }), wait: 900 },
    video: { el: '.main-product__left', go: () => S.gallery.go(1) },
    'video-guide': { el: '#montazh .vids' },
    blog: { el: '#blog' },
    'promo-product': { el: '.promo--line' },
    cards: { el: '.grid .card' },
    quick: { el: '.cat__quick' },
    filters: { el: '.sheet__p', fixed: 1, go: () => click('[data-open=filter]'), wait: 450 },
    play: { el: '.card:has(.pp)' },
    'promo-catalog': { el: '.grid .promo' },
    'card-shadow': { el: '.grid .card' },
    'sort-labels': { el: '.filter-sort' },
    'header-overlap': { el: '.refresh-mobile-links' },
    'btn-text': { el: '.promo .btn' },
    'card-phone': { el: '.swiper-slide-active .product' },
    'gallery-scroll': { el: '.gallery-feature .gallery-wrapperright' },
    'lyon-tidy': { el: '.main-product__help.aos-init' },
    'sample-invite': { el: '.main-product__btns' },
    'docs-tiles': { el: '.buttonslink1234' },
    'calc-block': { el: '.block-calculator-text' },
    'top-gap': { el: '.breadcrumbs' },
    'sample-gap': { el: '.info-block.aos-init:not(.lv-off)' },
    'banner-text': { el: '.vidovebanner' },
    'footer-menu': { el: '.footer__right', go: () => { const c = document.querySelector('.footer__right .row > .col-12'); if (c) c.classList.add('fm--open'); }, undo: () => document.querySelectorAll('.fm--open').forEach((c) => c.classList.remove('fm--open')) },
    'fence-kit': { el: '.main-product__btns' },
    'help-list': { el: '.main-product__help:has(.hl)', go: () => { const h = [...document.querySelectorAll('.hl')].find((e) => e.offsetHeight); if (h) h.open = true; }, undo: () => document.querySelectorAll('.hl').forEach((h) => { h.open = false; }) },
    'perks-indent': { el: '.main-product-text__left .items-like' },
    'photo-labels': { el: '.main-product__images .slider-wrapper' },
    'promo-cards': { el: '.pr__list' },
    'promo-filter': { el: '.pr__tabs', fixed: 1, go: () => click('.pr__c[data-k="Hi-Mat"]'), wait: 900, undo: () => click('.pr__tabs [data-k=all]') },
    'promo-home': { el: '.promo' },
    'lyon-color': { el: '.cs__g:nth-of-type(1)' },
    'lyon-ral': { el: '.cs__g:nth-of-type(1)', go: () => click('[name=cs-c][value="16688"]'), undo: () => click('[name=cs-c][value="16681"]') },
    'lyon-size': { el: ['.cs__g:nth-of-type(2)', '.cs__g:nth-of-type(3)'] },
    'menu-phone': { el: '.dr__v', fixed: 1, top: 1, go: () => click('[data-dr]'), wait: 450 },
    'menu-desktop': { el: '.mega', fixed: 1, top: 1, go: () => click('.mn__cat'), wait: 200 },
    'menu-more': { el: '.mn__nav', fixed: 1, top: 1, go: () => click('[data-more] .chev'), wait: 200 },
    'space-company': { el: '.section-advantages__left', gaps: company },
    'space-fence': { el: ['[id="69"] .section-advantages__left .text', '[id="69"] .about-hidden'], gaps: fenceInfo, go: aboutOpen, wait: 500, undo: aboutBack },
    'space-line': { el: '[id="69"] .section-advantages__left .title', gaps: fenceLine },
    'space-scheme': { el: ['[id="79"] .section-advantages__left .text', '[id="79"] .section-advantages__right'] },
    'space-text': { el: '.main-product-text ul', gaps: lines },
    'space-terra': { el: '.form-calculator__row', gaps: terra }
  };

  const spot = document.createElement('div'); spot.className = 'sh-spot'; body.append(spot);
  let cur = null, run = 0, rule = true;
  const box = (f) => { const r = [].concat(f.el).map((s) => $$(s).find((e) => e.offsetWidth) || $(s)).filter(Boolean).map(R).filter((x) => x.width && x.height); return r.length && { l: Math.min(...r.map((x) => x.left)), t: Math.min(...r.map((x) => x.top)), r: Math.max(...r.map((x) => x.right)), b: Math.max(...r.map((x) => x.bottom)) }; };
  function stick(f, id) {
    const b = box(f); if (id !== run) return;
    if (b) { const l = Math.max(6, b.l - 8), t = Math.max(6, b.t - 8), w = document.documentElement.clientWidth; spot.style.cssText = `left:${l}px;top:${t}px;width:${Math.min(w - 6, b.r + 8) - l}px;height:${Math.max(0, Math.min(innerHeight - 6, b.b + 8) - t)}px`; }
    if (spot.classList.contains('on')) requestAnimationFrame(() => stick(f, id));
  }
  function bring(f, smooth) {
    const b = box(f); if (!b) return;
    const hd = [$('.hdr'), $('.header-mobile'), $('.header-main')].find((e) => e && e.offsetParent && /sticky|fixed/.test(getComputedStyle(e).position)), bar = hd ? Math.min(hd.offsetHeight, 160) : 0, h = b.b - b.t, room = innerHeight - bar;
    const top = scrollY + b.t - bar - (h < room - 48 ? (room - h) / 2 : 24);
    scrollTo({ top: Math.max(0, top), behavior: smooth && !calm ? 'smooth' : 'auto' });
  }
  const leave = () => { if (!cur) return; dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); if (F[cur].undo) F[cur].undo(); body.classList.remove('was'); cur = null; draw(); };
  async function focus(id, o) {
    const f = F[id], me = ++run; o = o || {}; if (!f) return; spot.classList.remove('on'); leave(); cur = id; draw();
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true })); // страница сайта догружает картинки и слайдеры
    if (me !== run) return;
    if (f.top) scrollTo(0, 0);
    if (f.go) f.go();
    if (f.wait) await wait(calm ? 60 : f.wait);
    if (me !== run) return;
    if (!f.fixed) { bring(f, !o.quick); await wait(calm || o.quick ? 60 : 650); if (me === run) bring(f, false); }
    if (me !== run || o.silent) return;
    spot.dataset.id = id; spot.classList.add('on'); stick(f, me);
    await wait(o.hold || 1900); if (me === run) spot.classList.remove('on');
  }
  function draw() {
    $$('.sh-gap').forEach((e) => e.remove());
    const g = cur && F[cur].gaps; if (!g || !rule) return;
    g().forEach(([x, w, a, b, left]) => { const h = Math.round(b - a); if (!w) return; const d = document.createElement('div'); d.className = 'sh-gap'; d.style.cssText = `left:${x}px;width:${w}px;top:${a + scrollY}px;height:${Math.max(h, 2)}px`; d.innerHTML = `<b${left ? ' style="right:auto;left:6px"' : ''}>${Math.max(h, 0)} px</b>`; body.append(d); });
  }
  window.Show = {
    focus, leave, draw, bring: (id) => bring(F[id], false), rect: (id) => box(F[id]),
    mode(id, k) { spot.classList.remove('on'); if (F[id].mode) F[id].mode(k); else body.classList.toggle('was', k === 'was'); bring(F[id], false); draw(); setTimeout(() => { if (cur === id) { bring(F[id], false); draw(); } }, 350); }, // после смены режима страница выше меняет высоту: доводим ещё раз
    ruler(on) { rule = on; draw(); }
  };
  addEventListener('resize', draw); document.addEventListener('toggle', draw, true); document.fonts.ready.then(draw);
  /* метки отступов считаются по координатам: когда страница ниже сдвигается (догрузились картинки, наши блоки встали выше), пересчитываем */
  let raf = 0; const redraw = () => { if (!rule) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  new ResizeObserver(redraw).observe(document.body); addEventListener('load', redraw);
  /* человек сам начал листать: подсветка не мешает */
  ['wheel', 'touchstart', 'pointerdown'].forEach((e) => addEventListener(e, () => spot.classList.remove('on'), { passive: true }));
})();
