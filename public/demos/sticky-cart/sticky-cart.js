/* Липкая корзина. Сообщает свою высоту через --stick, чтобы якоря вставали под неё. */
(function () {
  const S = window.Shop, main = S.$('[data-buy]');
  if (!main) return;
  document.body.classList.add('hdr-free');
  const bar = document.createElement('div');
  bar.className = 'cartbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Поръчка');
  bar.innerHTML = '<div class="wrap cartbar__in"><img alt=""><div style="min-width:0"><div class="cartbar__t"></div><div class="cartbar__p"></div></div><button class="btn" type="button" data-buy>Добави</button></div>';
  document.body.append(bar);
  const btn = S.$('.btn', bar);
  function draw() {
    const p = S.product, r = S.rows, o = S.old();
    S.$('img', bar).src = S.sw(p);
    S.$('.cartbar__t', bar).textContent = (r.length > 1 ? `${r.length} размера` : `${r[0].w.toFixed(2)} x ${r[0].h.toFixed(2)} m, ${r[0].q} бр.`) + ', ' + p.color;
    S.$('.cartbar__p', bar).innerHTML = S.eur(S.total()) + (o ? `<s>${S.eur(o)}</s>` : '');
    btn.textContent = 'Добави';
  }
  new IntersectionObserver(([e]) => {
    const on = !e.isIntersecting && e.boundingClientRect.top < 0; // только когда кнопка ушла вверх, а не пока до неё не доскроллили
    bar.classList.toggle('on', on);
    document.documentElement.style.setProperty('--stick', on ? bar.offsetHeight + 'px' : '0px');
  }).observe(main);
  S.on('cart', () => { btn.textContent = 'Добавено'; clearTimeout(bar._t); bar._t = setTimeout(() => { btn.textContent = 'Добави'; }, 2000); });
  S.on('product', draw); S.on('price', draw); S.on('ready', draw);
})();
