(function () {
  /* На странице сайта (promo-page/live.html) карточки акций и вкладки встают под заголовок "Акции",
     а список товаров сайта заменяется товарами с отстъпка в той же разметке карточек сайта. В режиме "Было" виден список сайта. */
  const S = window.Shop, site = document.querySelector('.section-catalog__content'), root = document.createElement('div');
  if (site) root.className = 'lv-pr'; else document.body.prepend(root);
  const sale = S.products.filter((p) => p.sale);
  const tabs = [['all', 'Всички'], ['Mat Double', 'Mat Double'], ['Hi-Mat', 'Hi-Mat'], ['Wood Double', 'Wood Double'], ['Galvanum', 'Galvanum']];
  let cur = 'all';
  const n = (k) => sale.filter((p) => k === 'all' || p.cover === k).length;
  const word = (k) => n(k) + (n(k) === 1 ? ' цвят' : ' цвята');
  /* Акции. end: последний день, после него карточка сама пропадает. Даты здесь для примера. */
  const promos = [
    { k: 'Wood Double', t: 'Дърво от двете страни', img: S.root + 'photos/atlas-wood-street.jpg', end: '2026-12-31' },
    { k: 'Mat Double', t: 'Мат от двете страни', img: S.img('03-2'), end: '2027-01-15' },
    { k: 'Hi-Mat', t: 'Hi-Mat', img: S.img('13-2'), end: '2027-01-15' },
    { k: 'Galvanum', t: 'Galvanum', img: S.img(sale.find((p) => p.cover === 'Galvanum').img[2]), end: '2027-01-31' }
  ];
  const days = (d) => Math.round((new Date(d + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const left = (n) => (n === 0 ? 'Последен ден' : n === 1 ? 'Остава <b>1 ден</b>' : `Остават <b>${n} дни</b>`);
  const live = promos.filter((p) => days(p.end) >= 0);
  const INNER = `<div class="pr__list">${live.map((p) => `<button class="pr__c" type="button" data-k="${p.k}"><span class="pr__i"><img src="${p.img}" alt=""><i>&minus;15%</i></span><span class="pr__t">${p.t}</span><span class="pr__f"><span class="pr__d">${left(days(p.end))}</span><span class="pr__m">${word(p.k)}</span></span></button>`).join('')}</div>
    <h2 class="pr__h2">Всички продукти с отстъпка</h2>
    <div class="pr__tabs" role="group" aria-label="Покритие"></div><div class="grid" aria-live="polite"></div>`;
  if (site) {
    root.innerHTML = INNER.replace('<div class="grid" aria-live="polite"></div>', '');
    site.querySelector('h1').after(root);
    root.after(root.querySelector('.pr__tabs')); /* табы вне блока акций: липнут на всём списке товаров, а не только внутри блока */
    const list = site.querySelector('.products-list'); list.classList.add('lv-pr-off');
    const g = document.createElement('div'); g.className = 'products products-list lv-pr'; g.innerHTML = '<div class="row grid" aria-live="polite"></div>'; list.after(g);
  } else root.innerHTML = S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Промоции</span></nav><h1 class="pr__h">Промоции</h1>
    ` + INNER + `</main>` + S.footer();
  /* карточка товара в разметке сайта */
  const siteCard = (p) => `<div class="col-12 col-sm-6 col-md-6 col-lg-4 col-x2l-3"><a href="../product-card/index.html?p=${p.id}" class="product"><div class="product__labels"><span class="product__label product__label--red">Отстъпка&nbsp;15%</span></div><div class="product__image"><img src="${S.img(p.img[0])}" width="328" height="375" alt="Пано за ограда Sigma, ${p.color}" loading="lazy"></div><div class="product__content pc_template templatedvfg"><div class="templatedvfg1"><div class="product__tag">${p.cover}</div><div class="product__title text-xl">Пано за ограда Sigma</div><div class="product__subtitle">${p.color}</div></div><div class="templatedvfg2"><div class="product__pricesnew text-lg"><div class="products-item__price "><span class="product__prices--old">${p.oldM2.toFixed(2)} €</span><span class="product__prices--new">${p.m2.toFixed(2)} €</span></div></div><div class="product__price-notice">за m²</div></div></div></a></div>`;
  const bar = S.$('.pr__tabs');
  function draw() {
    const x = bar.scrollLeft;
    bar.innerHTML = tabs.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t}, ${n(k)}</button>`).join(''); bar.scrollLeft = x;
    const a = bar.querySelector('[aria-pressed=true]'); bar.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
    S.$('.grid').innerHTML = sale.filter((p) => cur === 'all' || p.cover === cur).map((p) => (site ? siteCard(p) : S.card(p))).join('');
  }
  (site ? document : root).addEventListener('click', (e) => { if (site && !e.target.closest('.lv-pr,.pr__tabs')) return; const t = e.target.closest('[data-k]'); if (!t) return; cur = t.dataset.k; draw(); const y = S.$('.grid').getBoundingClientRect().top + scrollY - bar.offsetHeight - (site ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0) : S.$('.hdr').offsetHeight) - 16; scrollTo({ top: y, behavior: 'smooth' }); });
  draw();
})();
/* крошки как на остальных страницах сайта: без серой плашки, со стрелками. На странице акций сайт показывает стандартные крошки Bootstrap */
document.addEventListener('DOMContentLoaded', () => {
  const ol = document.querySelector('ol.breadcrumb'); if (!ol) return;
  const ul = document.createElement('ul'); ul.className = 'breadcrumbs d-flex lv-bc';
  ul.innerHTML = [...ol.children].map((li) => { const a = li.querySelector('a'); return a ? `<li class="breadcrumbs-item"><a href="${a.getAttribute('href')}" class="breadcrumbs-item__link">${a.textContent.trim()}</a></li>` : `<li class="breadcrumbs-item" aria-current="page">${li.textContent.trim()}</li>`; }).join('');
  ol.after(ul);
});
