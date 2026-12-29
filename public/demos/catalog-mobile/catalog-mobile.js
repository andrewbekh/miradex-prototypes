/* Каталог: одна карточка на цвет, покрытия внутри карточки. Быстрые фильтры, шторка, "Покажи още". */
(function () {
  const S = window.Shop, P = S.products, STEP = 8;
  const st = { cover: new Set(), color: new Set(), double: false, sale: false, sort: 'pop', n: STEP };
  const pick = {}; // выбранное покрытие в карточке цвета
  const sorts = { pop: 'Популярни продукти', up: 'Първо по-евтини', down: 'Първо по-скъпи' };
  /* На странице сайта (catalog/live.html) встаём на место списка товаров и фильтров сайта, шапка, заголовок и всё остальное остаются как на сайте */
  const live = document.querySelector('.rowcatalog');
  const root = document.createElement('div');
  if (live) { root.className = 'lv-cat'; live.after(root); live.classList.add('lv-cat-off'); const so = document.querySelector('.title-block__sort'); if (so) so.classList.add('lv-cat-off'); } else document.body.prepend(root);
  const SHEET = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh"><div class="sheet__bg" data-close></div><div class="sheet__p"><div class="sheet__h"><span id="sh"></span><button type="button" data-close aria-label="Затвори">&times;</button></div><div class="sheet__b"></div><div class="sheet__f"></div></div></div>`;
  if (live) { root.innerHTML = `<div class="cat__bar"><div class="cat__tools"><button type="button" data-open="filter">Филтри <i hidden></i></button><button type="button" data-open="sort"></button></div><div class="cat__quick"></div></div>
    <div class="cat__n" aria-live="polite"></div><div class="grid"></div><button class="btn btn--soft btn--wide cat__more" type="button"></button>`; document.body.insertAdjacentHTML('beforeend', SHEET); }
  else root.innerHTML = S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Щора</span></nav>
    <h1 class="cat__h">Огради тип Щора</h1><div class="cat__models">${['Sigma', 'Atlas', 'Piramida', 'Gamma'].map((m, i) => `<button type="button" aria-pressed="${!i}">${m}</button>`).join('')}</div>
    <div class="cat__bar"><div class="cat__tools"><button type="button" data-open="filter">Филтри <i hidden></i></button><button type="button" data-open="sort"></button></div><div class="cat__quick"></div></div>
    <div class="cat__n" aria-live="polite"></div><div class="grid"></div><button class="btn btn--soft btn--wide cat__more" type="button"></button></main>` + S.footer() + SHEET;
  const sheet = S.$('.sheet'), grid = S.$('.grid', root);
  let mode = '', from = null, allColors = false; // в фильтре сначала 8 цветов и плитка «+N», по ней остальные

  const ok = (p, skip) => (skip === 'cover' || !st.cover.size || st.cover.has(p.cover)) && (skip === 'color' || !st.color.size || st.color.has(p.color)) && (!st.double || p.double) && (!st.sale || p.sale);
  const groups = () => {
    const m = new Map(); P.filter((p) => ok(p)).forEach((p) => { if (!m.has(p.color)) m.set(p.color, []); m.get(p.color).push(p); });
    const a = [...m.values()], low = (g) => Math.min(...g.map((p) => p.m2));
    if (st.sort === 'up') a.sort((x, y) => low(x) - low(y)); if (st.sort === 'down') a.sort((x, y) => low(y) - low(x));
    return a;
  };
  const count = () => st.cover.size + st.color.size + st.double + st.sale;

  function card(g) {
    const p = g.find((x) => x.cover === pick[g[0].color]) || g[0];
    return `<article class="card" data-c="${p.color}"><a class="card__img" href="../product-card/index.html?p=${p.id}" aria-label="Sigma, ${p.color}"><img src="${S.img(p.img[0])}" alt="" loading="lazy">${p.sale ? '<span class="tag">Отстъпка 15%</span>' : ''}</a>
      <div class="card__b"><a class="card__name" href="../product-card/index.html?p=${p.id}">${p.color}</a>
      <div class="card__covers">${g.map((x) => `<button type="button" data-v="${x.cover}" aria-pressed="${x === p}">${x.cover}</button>`).join('')}</div>
      <div class="card__price">${p.m2.toFixed(2)} €/m²${p.sale ? `<s>${p.oldM2.toFixed(2)} €</s>` : ''}</div></div></article>`;
  }
  function draw() {
    const g = groups(), c = count(), i = S.$('.cat__tools i');
    i.hidden = !c; i.textContent = c; S.$('[data-open=sort]').textContent = sorts[st.sort];
    const q = S.$('.cat__quick'), x = q.scrollLeft;
    q.innerHTML = `<button class="pill" type="button" data-t="sale" aria-pressed="${st.sale}">С отстъпка</button><button class="pill" type="button" data-t="double" aria-pressed="${st.double}">Двулицев</button>` + [...new Set(P.map((p) => p.cover))].map((v) => `<button class="pill" type="button" data-cover="${v}" aria-pressed="${st.cover.has(v)}">${v}</button>`).join('');
    q.scrollLeft = x;
    const word = g.length === 1 ? 'цвят' : 'цвята';
    S.$('.cat__n').innerHTML = `<span>${g.length} ${word}</span>${c ? '<button type="button" data-reset>Изчисти филтрите</button>' : ''}`;
    grid.innerHTML = g.slice(0, st.n).map(card).join('') || '<div class="cat__empty">Няма продукти с тези филтри<button class="btn" type="button" data-reset>Изчисти филтрите</button></div>';
    const left = g.length - st.n, more = S.$('.cat__more'); more.hidden = left <= 0; more.textContent = `Покажи още ${Math.min(left, STEP)}`;
    S.emit('cards', grid); // сюда подключаются иконка play и блок акции
    if (mode) panel();
  }
  function panel() {
    const b = S.$('.sheet__b'), f = S.$('.sheet__f'), y = b.scrollTop;
    S.$('#sh').textContent = mode === 'filter' ? 'Филтри' : 'Подреждане'; f.hidden = mode !== 'filter';
    if (mode === 'sort') { b.innerHTML = `<div class="sort">${Object.entries(sorts).map(([k, t]) => `<button type="button" data-sort="${k}" aria-pressed="${k === st.sort}">${t}</button>`).join('')}</div>`; return; }
    const n = (fn, skip) => P.filter((p) => ok(p, skip) && fn(p)).length;
    b.innerHTML = `<div><h3>Покритие</h3><div class="opts">${[...new Set(P.map((p) => p.cover))].map((v) => { const k = n((p) => p.cover === v, 'cover'); return `<button class="pill" type="button" data-cover="${v}" aria-pressed="${st.cover.has(v)}"${k || st.cover.has(v) ? '' : ' disabled'}>${v} <small>${k}</small></button>`; }).join('')}</div></div>
      <div><h3>Цвят</h3><div class="swf">${(() => { const all = [...new Set(P.map((p) => p.color))], MAX = 9; if (allColors || all.length <= MAX) return all; const a = all.slice(0, MAX - 1); st.color.forEach((v) => { if (!a.includes(v)) a.push(v); }); return a; })().map((v) => { const k = n((p) => p.color === v, 'color'); return `<button type="button" data-color="${v}" aria-pressed="${st.color.has(v)}"${k || st.color.has(v) ? '' : ' disabled'}><img src="${S.sw(P.find((p) => p.color === v))}" alt="">${v}</button>`; }).join('')}</div></div>
      <div><h3>Други</h3><div class="opts"><button class="pill" type="button" data-t="double" aria-pressed="${st.double}">Двулицев</button><button class="pill" type="button" data-t="sale" aria-pressed="${st.sale}">С отстъпка</button></div></div>`;
    const sw = S.$('.swf', b), left = new Set(P.map((p) => p.color)).size - sw.children.length;
    if (left > 0) sw.insertAdjacentHTML('beforeend', `<button class="swf__more" type="button" data-allc aria-label="Покажи още ${left} цвята"><span>+${left}</span></button>`);
    const g = groups().length;
    f.innerHTML = `<button class="btn btn--soft" type="button" data-reset>Изчисти</button><button class="btn" type="button" data-close>Покажи ${g} ${g === 1 ? 'цвят' : 'цвята'}</button>`;
    b.scrollTop = y;
  }
  function toggle(m) {
    if (m) { from = document.activeElement; mode = m; sheet.dataset.mode = m; panel(); S.$('.sheet__b').scrollTop = 0; sheet.classList.add('on'); document.body.classList.add('noscroll'); S.$('.sheet__h button').focus(); } else { mode = ''; sheet.classList.remove('on'); document.body.classList.remove('noscroll'); if (from) from.focus({ preventScroll: true }); }
  }
  const flip = (set, v) => (set.has(v) ? set.delete(v) : set.add(v));
  (live ? document : root).addEventListener('click', (e) => {
    const b = e.target.closest('button,[data-close]'); if (!b || (live && !b.closest('.lv-cat,.sheet'))) return; const d = b.dataset;
    if ('allc' in d) { allColors = true; panel(); const n = S.$$('.swf [data-color]')[8]; if (n) n.focus({ preventScroll: true }); return; }
    if (d.open) { allColors = false; return toggle(d.open); }
    if ('close' in d) return toggle('');
    if (b.closest('.cat__models')) { if (b.getAttribute('aria-pressed') !== 'true') S.toast('В прототипе наполнена только модель Sigma'); return; }
    if (b.classList.contains('cat__more')) { st.n += STEP; return draw(); }
    if (d.v) { pick[b.closest('.card').dataset.c] = d.v; return draw(); }
    const bar = S.$('.cat__bar'), inBar = !b.closest('.sheet') && b.closest('.cat__bar');
    if (d.cover) flip(st.cover, d.cover); else if (d.color) flip(st.color, d.color); else if (d.t) st[d.t] = !st[d.t]; else if (d.sort) st.sort = d.sort;
    else if ('reset' in d) { st.cover.clear(); st.color.clear(); st.double = st.sale = false; } else return;
    st.n = STEP; draw(); if (d.sort) toggle('');
    if (inBar) { const top = live ? root.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(bar).top) || 0) : bar.parentElement.offsetTop + S.$('.cat__models').offsetTop + S.$('.cat__models').offsetHeight - 56; if (scrollY > top) scrollTo({ top }); }
  });
  addEventListener('keydown', (e) => {
    if (!mode) return; if (e.key === 'Escape') toggle('');
    if (e.key === 'Tab') { const f = S.$$('.sheet__p button:not(:disabled)'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  draw();
})();
