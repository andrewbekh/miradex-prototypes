/* Три варианта места для блока акций, переключатель сверху */
(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  const names = { a: 'Главная', b: 'Каталог', c: 'Карточка товара' };
  let v = new URLSearchParams(location.search).get('v') || 'b'; if (!names[v]) v = 'b';
  const to = '../promo-page/index.html';
  const banner = () => `<a class="promo" href="${to}"><img src="${S.root}photos/atlas-wood-street.jpg" alt=""><span class="promo__k">&minus;15%</span><span class="promo__t">Двулицеви огради с отстъпка</span><span class="promo__d">Цвят от двете страни на оградата</span><span class="btn">Виж предложенията</span></a>`;
  const line = () => `<a class="promo promo--line" href="${to}"><b>&minus;15%</b><span>Още цветове и покрития на Sigma с отстъпка</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>`;
  const views = {
    a: () => `<main class="wrap"><div class="home__hero"><img src="${S.root}photos/sigma-red-house.jpg" alt=""><h1>Метални огради и фасадна облицовка</h1></div>${banner()}<div class="home__cats"><a href="../catalog-mobile/index.html">Метални огради</a><a href="../catalog-mobile/index.html">Фасадна облицовка</a><a href="../catalog-mobile/index.html">Врати и портали</a></div></main>`,
    b: () => `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Sigma</span></nav><h1 class="pd__title" style="margin-bottom:16px">Ограда Sigma</h1><div class="grid">${S.products.slice(0, 4).map((p) => S.card(p)).join('')}${banner()}${S.products.slice(4, 12).map((p) => S.card(p)).join('')}</div></main>`,
    c: () => { const p = S.products[2]; return `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Sigma</span></nav><h1 class="pd__title">Пано за ограда Sigma, <em>${p.color}</em></h1><p class="pd__cover">${S.name(p)}</p><div class="pd__grid"><div class="gal"><div class="gal__slide"><img src="${S.img(p.img[0])}" alt="" style="border-radius:8px"></div></div><div class="pd__side"><div class="buy"><div class="price"><b>${S.eur(S.price(p, 2, 1.82))}</b></div><button class="btn btn--wide" type="button" data-add>Добави в количка</button></div>${line()}</div></div></main>`; }
  };
  function draw() { root.innerHTML = `<div class="demo" role="group" aria-label="Варианты"><span>Где блок:</span>${Object.entries(names).map(([k, t]) => `<button type="button" data-v="${k}" aria-pressed="${k === v}">${t}</button>`).join('')}</div>` + S.header() + views[v]() + S.footer(); }
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { v = b.dataset.v; draw(); scrollTo(0, 0); root.querySelector(`[data-v=${v}]`).focus(); } if (e.target.closest('[data-add]')) S.add(); });
  draw();
})();
