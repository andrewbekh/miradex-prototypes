/* Только для показа, на сайт не переносится. Подключается страницей просмотра и записью превью.
   Show.focus(id): прокрутить к изменению и подсветить. Show.mode(id, key): другой вид. Show.ruler(on): размеры отступов. */
(function () {
  const S = window.Shop, $ = S.$, $$ = S.$$, body = document.body;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const R = (e) => e.getBoundingClientRect(), click = (s) => { const e = $(s); if (e) e.click(); };

  /* отступы: [x, ширина, верх, низ, подпись слева] */
  const below = (list) => list.flatMap((x, i) => { const n = list.slice(i + 1).find((y) => Math.abs(R(y).left - R(x).left) < 2); return n ? [[R(x).left, R(x).width, R(x).bottom, R(n).top]] : []; });
  const terra = () => below($$('.form-calculator__col'));
  const company = () => {
    const info = $('.info'), a = R(info), t = R($('.adv .lead')), img = R($('.adv .ph')), side = img.left > a.right - 1; // фото сбоку на всю высоту
    const top = side ? t.bottom : img.top < a.top ? Math.max(img.bottom, t.bottom) : t.bottom;
    return [[a.left, Math.min(a.width, 640), top, a.top], ...below([...info.children])];
  };
  const sec = () => $('.ft:nth-of-type(2)');
  const fenceInfo = () => { const s = sec(), t = R($('.ft__t', s)), m = R($('.ft__img', s)), d = R($('.ft__i', s)), up = m.width && m.left < t.right ? m.bottom : t.bottom; return [[d.left, Math.min(d.width, t.width), up, d.top], ...($('.ft__i', s).open ? below($$('.ft__l li', s)) : [])]; };
  const fenceLine = () => { const s = sec(), h = R($('h2', s)), p = [...s.parentElement.querySelectorAll('.ft')][0], last = Math.max(...$$($('.ft__i', p).open ? '.ft__l li,.ft__i,.ft__img' : '.ft__i,.ft__img', p).map((e) => R(e).bottom)); return [[h.left, R(s).width, last, R(s).top], [h.left, R(s).width, R(s).top + s.clientTop, h.top, 1]]; };

  const lines = () => $$('.descr li').map((p) => { const b = R(p), h = parseFloat(getComputedStyle(p).lineHeight); return [b.left, b.width, b.top + h, b.top + 2 * h]; }); // вторая строка текста

  /* el: что подсветить (можно несколько), go: подготовить страницу, fixed: элемент уже на экране, undo: вернуть как было */
  const F = {
    colors: { el: '.colors' },
    anchors: { el: '.anchors', fixed: 1, go: () => click('.anchors a[href="#montazh"]'), wait: 900 },
    calculator: { el: '.calc' },
    covers: { el: '.calc [data-d=cov]', go: () => { $('.calc [data-d=cov]').open = true; }, undo: () => { $('.calc [data-d=cov]').open = false; } },
    'sticky-cart': { el: '.cartbar', fixed: 1, go: () => scrollTo({ top: R($('.specs')).top + scrollY - 160, behavior: calm ? 'auto' : 'smooth' }), wait: 900 },
    video: { el: '.gal', go: () => S.gallery.go(1) },
    'video-guide': { el: '#montazh .vids' },
    blog: { el: '#blog', mode: (k) => $('#blog').dispatchEvent(new CustomEvent('view', { detail: k })) },
    'promo-product': { el: '.promo--line' },
    cards: { el: '.grid .card' },
    quick: { el: '.cat__quick' },
    filters: { el: '.sheet__p', fixed: 1, go: () => click('[data-open=filter]'), wait: 450 },
    play: { el: '.card:has(.pp)' },
    'promo-catalog': { el: '.grid .promo' },
    'promo-cards': { el: '.pr__list' },
    'promo-filter': { el: '.pr__tabs', fixed: 1, go: () => click('.pr__c[data-k="Hi-Mat"]'), wait: 900, undo: () => click('.pr__tabs [data-k=all]') },
    'promo-home': { el: '.promo' },
    'lyon-color': { el: '.cs__g:nth-of-type(1)' },
    'lyon-ral': { el: '.cs__g:nth-of-type(1)', go: () => click('[name=c][value="7"]'), undo: () => click('[name=c][value="0"]') },
    'lyon-size': { el: ['.cs__g:nth-of-type(2)', '.cs__g:nth-of-type(3)'] },
    'menu-phone': { el: '.dr__v', fixed: 1, top: 1, go: () => click('[data-dr]'), wait: 450 },
    'menu-desktop': { el: '.mega', fixed: 1, top: 1, go: () => click('.mn__cat'), wait: 200 },
    'menu-more': { el: '.mn__nav', fixed: 1, top: 1, go: () => click('[data-more] .chev'), wait: 200 },
    'space-company': { el: '.info', gaps: company },
    'space-fence': { el: '.ft:nth-of-type(2) .ft__i', gaps: fenceInfo, go: () => { const d = $('.ft__i', sec()); d.dataset.was = d.open ? 1 : ''; d.open = true; }, undo: () => { const d = $('.ft__i', sec()); d.open = !!d.dataset.was; } },
    'space-line': { el: '.ft:nth-of-type(2) h2', gaps: fenceLine },
    'space-scheme': { el: ['.ft .ft__t', '.ft .ft__img'] },
    'space-text': { el: '.descr ul', gaps: lines },
    'space-terra': { el: '.form-calculator__row', gaps: terra }
  };

  const spot = document.createElement('div'); spot.className = 'sh-spot'; body.append(spot);
  let cur = null, run = 0, rule = true;
  const box = (f) => { const r = [].concat(f.el).map((s) => $(s)).filter(Boolean).map(R).filter((x) => x.width && x.height); return r.length && { l: Math.min(...r.map((x) => x.left)), t: Math.min(...r.map((x) => x.top)), r: Math.max(...r.map((x) => x.right)), b: Math.max(...r.map((x) => x.bottom)) }; };
  function stick(f, id) {
    const b = box(f); if (id !== run) return;
    if (b) { const l = Math.max(6, b.l - 8), t = Math.max(6, b.t - 8), w = document.documentElement.clientWidth; spot.style.cssText = `left:${l}px;top:${t}px;width:${Math.min(w - 6, b.r + 8) - l}px;height:${Math.max(0, Math.min(innerHeight - 6, b.b + 8) - t)}px`; }
    if (spot.classList.contains('on')) requestAnimationFrame(() => stick(f, id));
  }
  function bring(f, smooth) {
    const b = box(f); if (!b) return;
    const bar = $('.hdr') && getComputedStyle($('.hdr')).position === 'sticky' ? $('.hdr').offsetHeight : 0, h = b.b - b.t, room = innerHeight - bar;
    const top = scrollY + b.t - bar - (h < room - 48 ? (room - h) / 2 : 24);
    scrollTo({ top: Math.max(0, top), behavior: smooth && !calm ? 'smooth' : 'auto' });
  }
  const leave = () => { if (!cur) return; dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); if (F[cur].undo) F[cur].undo(); body.classList.remove('was'); cur = null; draw(); };
  async function focus(id, o) {
    const f = F[id], me = ++run; o = o || {}; if (!f) return; spot.classList.remove('on'); leave(); cur = id; draw();
    if (f.top) scrollTo(0, 0);
    if (f.go) f.go();
    if (f.wait) await wait(calm ? 60 : f.wait);
    if (me !== run) return;
    if (!f.fixed) { bring(f, !o.quick); await wait(calm || o.quick ? 60 : 650); }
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
    mode(id, k) { spot.classList.remove('on'); if (F[id].mode) F[id].mode(k); else body.classList.toggle('was', k === 'was'); bring(F[id], false); draw(); },
    ruler(on) { rule = on; draw(); }
  };
  addEventListener('resize', draw); document.addEventListener('toggle', draw, true); document.fonts.ready.then(draw);
  /* человек сам начал листать: подсветка не мешает */
  ['wheel', 'touchstart', 'pointerdown'].forEach((e) => addEventListener(e, () => spot.classList.remove('on'), { passive: true }));
})();
