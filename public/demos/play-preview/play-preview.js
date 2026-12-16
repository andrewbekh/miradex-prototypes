/* Иконка play на карточке каталога: нажатие открывает видео поверх каталога, остальная карточка ведёт в товар */
(function () {
  const S = window.Shop, colors = [...new Set(S.products.map((p) => p.color))];
  const has = (c) => [0, 2, 3, 6].includes(colors.indexOf(c)); // в прототипе видео отмечено у части товаров, чтобы видеть оба состояния
  S.on('cards', (grid) => S.$$('.card', grid).forEach((card) => {
    if (!has(card.dataset.c)) return;
    const box = document.createElement('div'); box.className = 'pp__box'; // кнопка лежит рядом со ссылкой, а не внутри неё
    box.innerHTML = `<button class="pp" type="button" data-name="${card.dataset.c}" data-href="${card.querySelector('a').getAttribute('href')}" aria-label="Видео: Sigma, ${card.dataset.c}">${S.ic.play}</button>`;
    card.append(box);
  }));
  let pop = null, from = null;
  const close = () => { if (!pop) return; pop.remove(); pop = null; document.body.classList.remove('noscroll'); if (from.isConnected) from.focus({ preventScroll: true }); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.pp');
    if (b) {
      from = b;
      pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', 'Видео');
      pop.innerHTML = `<div class="pop__in"><div class="pop__h">Sigma, ${b.dataset.name}<button type="button" data-x aria-label="Затвори">&times;</button></div><div class="pop__v"><iframe src="https://www.youtube-nocookie.com/embed/acPhQIxzZyA?autoplay=1&playsinline=1&rel=0" title="Ръководство за монтаж на ограда Sigma" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div><div class="pop__f"><a class="btn btn--wide" href="${b.dataset.href}">Към продукта</a></div></div>`;
      document.body.append(pop); document.body.classList.add('noscroll'); pop.querySelector('[data-x]').focus(); return;
    }
    if (pop && (e.target === pop || e.target.closest('[data-x]'))) close();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
