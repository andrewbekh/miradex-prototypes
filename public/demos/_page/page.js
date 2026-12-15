/* Декорации прототипа и общее состояние Shop. На живом сайте вместо Shop работают данные OpenCart. */
(function () {
  const PG = (document.currentScript.src.replace(/page\.js.*$/, ''));
  const ic = {
    cart: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l2.6 12.4a1.5 1.5 0 0 0 1.5 1.1h8.6a1.5 1.5 0 0 0 1.5-1.2L21 7H6"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>',
    burger: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    play: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/></svg>',
    doc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h8l5 5v13H6zM14 3v5h5"/></svg>'
  };
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const eur = (n) => n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  const P = window.PRODUCTS;

  /* Состав комплекта и цена. Формула восстановлена по ценам miradex.bg (Sigma, Mat Double), расхождение не больше 2 центов.
     Для других покрытий металл пересчитан пропорционально базовой цене панели 2.00 x 1.82 m. */
  const K = { lam: 3.387, u: 6.46, lath: 6.57, corner: 3.33, rivets: 6.8, screws: 1.39 };
  function kit(w, h) {
    const n = Math.round((h - 0.06) / 0.08), laths = w >= 2.1 ? 2 : w >= 1.3 ? 1 : 0;
    const packs = Math.ceil(n * (4 + laths) / 100);
    return { n, laths, rivets: packs * 100, packs, lamM: n * w, uM: 2 * h + w, lathM: laths * h };
  }
  function price(p, w, h) {
    const k = kit(w, h), fix = k.laths * K.corner + k.packs * K.rivets + K.screws;
    const metal = k.lamM * K.lam + k.uM * K.u + k.lathM * K.lath;
    return Math.round((metal * (p.base - 18.32) / (215.75 - 18.32) + fix) * 100) / 100;
  }
  const heights = []; for (let h = 78; h <= 310; h += 8) heights.push(h / 100);

  const ev = {};
  const Shop = window.Shop = {
    $, $$, ic, eur, kit, price, heights, root: PG, products: P,
    product: P.find((p) => p.id === new URLSearchParams(location.search).get('p')) || P[3],
    rows: [{ w: 2, h: 1.82, q: 1 }], cart: 0,
    on(e, f) { (ev[e] = ev[e] || []).push(f); },
    emit(e, d) { (ev[e] || []).forEach((f) => f(d)); },
    name: (p) => p.cover + ', ' + p.mm,
    img: (f) => PG + 'img/' + f + '.webp', sw: (p) => PG + 'sw/' + p.sw + '.jpg',
    total(p) { p = p || Shop.product; return Shop.rows.reduce((s, r) => s + price(p, r.w, r.h) * r.q, 0); },
    old(p) { p = p || Shop.product; return p.sale ? Shop.total(p) / 0.85 : null; },
    setProduct(p) {
      if (p === Shop.product) return;
      Shop.product = p;
      const u = new URL(location.href); u.searchParams.set('p', p.id);
      try { history.replaceState(null, '', u); } catch (e) { /* file:// */ }
      Shop.emit('product', p); Shop.emit('price');
    },
    setRows(r) { Shop.rows = r; Shop.emit('price'); },
    add() { Shop.cart += Shop.rows.reduce((s, r) => s + r.q, 0); $$('[data-cart-n]').forEach((e) => { e.textContent = Shop.cart; }); Shop.emit('cart'); Shop.toast('Добавено в количката'); },
    toast(t) { let e = $('.toast'); if (!e) { e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; requestAnimationFrame(() => e.classList.add('on')); clearTimeout(Shop._t); Shop._t = setTimeout(() => e.classList.remove('on'), 2200); },
    header: () => `<div class="top">Доставка на метални огради до адрес</div>
      <header class="hdr"><div class="wrap hdr__in"><a class="hdr__logo" href="#"><img src="${PG}logo.svg" alt="MIRADEX"></a>
      <button class="hdr__cart" type="button" aria-label="Количка">${ic.cart}<span data-cart-n>0</span></button><button class="hdr__ic" type="button" aria-label="Меню">${ic.burger}</button></div></header>`,
    footer: () => `<footer class="ftr"><div class="wrap">MIRADEX, метални огради</div></footer>`,
    card(p, extra) {
      return `<a class="card" href="../product-card/index.html?p=${p.id}"><span class="card__img"><img src="${Shop.img(p.img[0])}" alt="" loading="lazy">${p.sale ? '<span class="tag">Отстъпка 15%</span>' : ''}${extra || ''}</span>
        <span class="card__b"><span class="card__cover">${Shop.name(p)}</span><span class="card__name">Sigma, ${p.color}</span><span class="card__price">${p.m2.toFixed(2)} €/m²${p.sale ? `<s>${p.oldM2.toFixed(2)} €</s>` : ''}</span></span></a>`;
    }
  };

  if (document.body.dataset.page !== 'product') return;

  /* ---------- страница товара ---------- */
  const root = document.createElement('div');
  document.body.prepend(root);
  root.innerHTML = Shop.header() + `<main class="wrap">
    <nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Щора</span><span>Sigma</span></nav>
    <h1 class="pd__title">Пано за ограда Sigma, <em data-color></em></h1><p class="pd__cover" data-cover></p>
    <div data-slot="anchors"></div>
    <div class="pd__grid" id="obshto">
      <div><div class="gal"><span class="tag" data-sale>Отстъпка 15%</span><div class="gal__track" tabindex="0" aria-label="Снимки"></div><div class="gal__thumbs"></div></div></div>
      <div class="pd__side"><div data-slot="colors"></div>
        <div class="buy" id="razmeri"><div data-slot="form"></div><div class="price" aria-live="polite"><b data-total></b><s data-old></s></div>
        <button class="btn btn--wide" type="button" data-buy>Добави в количка</button></div>
        <div data-slot="after-buy"></div></div>
    </div>
    <section class="sec" id="opisanie"><h2>Описание</h2><p>Оградни секции Sigma са подредени метални пана. Разстоянието между ламелите пропуска въздух и пази двора от чужди погледи.</p><p>Поцинкована стомана от KG Dongbu Steel, Южна Корея. Не изисква пребоядисване и специална поддръжка.</p></section>
    <section class="sec" id="harakteristiki"><h2>Характеристики</h2><dl class="specs"></dl></section>
    <section class="sec" id="montazh"><h2>Монтаж</h2><div data-slot="video"></div><a class="doc" href="https://miradex.bg/image/catalog/documents/pdf/Miradex-Rukovodstvo-za-montazh-Sigma.pdf" target="_blank" rel="noopener">${ic.doc}PDF ръководство за инсталиране</a></section>
    <section class="sec" id="mostri"><h2>Безплатна мостра</h2><div class="samples"><p>Преценете текстурата, цвета и качеството на място, на сянка и на слънце. Транспортът е за наша сметка.</p><button class="btn" type="button" data-sample>Поръчай безплатна мостра</button></div></section>
    <section class="sec" id="podobni"><h2>Подобни продукти</h2><div class="grid" data-similar></div></section>
  </main>` + Shop.footer();

  const track = $('.gal__track'), thumbs = $('.gal__thumbs');
  Shop.gallery = { track, thumbs, go(i, smooth) { track.scrollTo({ left: i * track.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' }); } };
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) Shop.gallery.go([...thumbs.children].indexOf(b)); });
  let cur = -1;
  const mark = () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i === cur) return; cur = i; [...thumbs.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); const t = thumbs.children[i]; if (t) thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + 32, behavior: 'smooth' }); Shop.emit('slide', i); };
  track.addEventListener('scroll', mark, { passive: true });

  function product() {
    const p = Shop.product;
    $('[data-color]').textContent = p.color; $('[data-cover]').textContent = Shop.name(p) + (p.double ? ', двулицев' : ', еднолицев'); $('[data-sale]').hidden = !p.sale;
    track.innerHTML = p.img.map((f, i) => `<div class="gal__slide"><img src="${Shop.img(f)}" alt="Sigma, ${p.color}, снимка ${i + 1}"></div>`).join('');
    thumbs.innerHTML = p.img.map((f, i) => `<button class="gal__thumb" type="button" aria-label="Снимка ${i + 1}"><img src="${Shop.img(f)}" alt=""></button>`).join('');
    $('.specs').innerHTML = [['Разстояние между профилите', '8 cm'], ['Ширина на профила', '100 mm'], ['Покритие', Shop.name(p)], ['Тип покритие', p.double ? 'Двулицев' : 'Еднолицев'], ['Цвят', p.color], ['Дебелина на пано', '56 mm']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('[data-similar]').innerHTML = P.filter((x) => x !== p && x.group === p.group && x.color !== p.color).slice(0, 4).map((x) => Shop.card(x)).join('');
    Shop.emit('gallery', p); cur = -1; track.scrollLeft = 0; mark();
  }
  function prices() { const o = Shop.old(); $('[data-total]').textContent = eur(Shop.total()); $('[data-old]').textContent = o ? eur(o) : ''; }

  /* простая форма, как сейчас на сайте; блок калькулятора её заменяет */
  const r = Shop.rows[0];
  $('[data-slot=form]').innerHTML = `<div style="display:grid;gap:12px"><div class="fld"><label for="f-w">Ширина на паното (m)</label><input class="inp" id="f-w" inputmode="decimal" value="2.00"></div>
    <div class="fld"><label for="f-h">Височина на паното (m)</label><select class="inp" id="f-h">${heights.map((h) => `<option${h === r.h ? ' selected' : ''}>${h.toFixed(2)}</option>`).join('')}</select></div>
    <div class="fld"><label for="f-q">Брой пана</label><input class="inp" id="f-q" type="number" min="1" max="1000" value="1"></div></div>`;
  $('[data-slot=form]').addEventListener('change', () => {
    if (!$('#f-w')) return;
    const w = Math.min(2.5, Math.max(0.4, parseFloat($('#f-w').value.replace(',', '.')) || 2)), q = Math.min(1000, Math.max(1, parseInt($('#f-q').value, 10) || 1));
    $('#f-w').value = w.toFixed(2); $('#f-q').value = q; Shop.setRows([{ w, h: +$('#f-h').value, q }]);
  });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-buy]')) Shop.add(); if (e.target.closest('[data-sample]')) Shop.toast('Мострата е добавена: ' + Shop.product.color); });
  Shop.on('product', product); Shop.on('price', prices);
  document.addEventListener('DOMContentLoaded', () => { product(); prices(); Shop.emit('ready'); });
})();
