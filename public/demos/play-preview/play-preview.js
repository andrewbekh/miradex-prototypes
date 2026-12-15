/* Иконка play: нажатие открывает видео поверх каталога, остальная карточка ведёт в товар */
(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  const has = (i) => [0, 2, 3, 6].includes(i); // в прототипе видео отмечено у части товаров, чтобы видеть оба состояния
  root.innerHTML = S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Щора</span><span>Sigma</span></nav><h1 class="pd__title" style="margin-bottom:16px">Ограда Sigma</h1><div class="grid">${S.products.slice(0, 12).map((p, i) => {
    const c = S.card(p); if (!has(i)) return c;
    // кнопка лежит рядом со ссылкой, а не внутри неё
    return `<div style="position:relative;display:grid">${c}<div style="position:absolute;inset:0 0 auto;aspect-ratio:1;pointer-events:none"><button class="pp" style="pointer-events:auto" type="button" data-i="${i}" aria-label="Видео: Sigma, ${p.color}">${S.ic.play}</button></div></div>`;
  }).join('')}</div></main>` + S.footer();
  let pop = null, from = null;
  const close = () => { if (!pop) return; pop.remove(); pop = null; document.body.classList.remove('noscroll'); from.focus({ preventScroll: true }); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.pp');
    if (b) {
      from = b; const p = S.products[b.dataset.i];
      pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true'); pop.setAttribute('aria-label', 'Видео');
      pop.innerHTML = `<div class="pop__in"><div class="pop__h">Sigma, ${p.color}<button type="button" data-x aria-label="Затвори">&times;</button></div><div class="pop__v"><iframe src="https://www.youtube-nocookie.com/embed/acPhQIxzZyA?autoplay=1&playsinline=1&rel=0" title="Ръководство за монтаж на ограда Sigma" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div><div class="pop__f"><a class="btn btn--wide" href="../product-card/index.html?p=${p.id}">Към продукта</a></div></div>`;
      document.body.append(pop); document.body.classList.add('noscroll'); pop.querySelector('[data-x]').focus(); return;
    }
    if (pop && (e.target === pop || e.target.closest('[data-x]'))) close();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
