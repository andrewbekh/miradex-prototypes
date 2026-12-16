/* Блок акции в трёх местах: главная, каталог, карточка товара.
   Баннер встаёт в [data-slot=promo] или в сетку каталога, короткая строка в [data-slot=after-buy] под кнопкой покупки. */
(function () {
  const S = window.Shop, to = '../promo-page/index.html', make = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.firstChild; };
  const banner = () => make(`<a class="promo" href="${to}"><img src="${S.root}photos/atlas-wood-street.jpg" alt=""><span class="promo__k">&minus;15%</span><span class="promo__t">Двулицеви огради с отстъпка</span><span class="promo__d">Цвят от двете страни на оградата</span><span class="btn">Виж предложенията</span></a>`);
  const line = () => make(`<a class="promo promo--line" href="${to}"><b>&minus;15%</b><span>Още цветове и покрития на Sigma с отстъпка</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></a>`);
  const slot = S.$('[data-slot=promo]'), buy = S.$('[data-slot=after-buy]');
  if (slot) slot.append(banner());
  if (buy) buy.append(line());

  /* каталог: после четвёртого товара, но всегда после целого ряда, чтобы не было пустых мест */
  let grid = null;
  function place() {
    const old = S.$('.promo', grid); if (old) old.remove();
    const cards = S.$$('.card', grid), cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length, n = Math.ceil(4 / cols) * cols;
    if (cards.length > n) cards[n - 1].after(banner());
  }
  S.on('cards', (g) => { grid = g; place(); });
  ['(min-width:768px)', '(min-width:960px)'].forEach((q) => matchMedia(q).addEventListener('change', () => grid && place()));
})();
