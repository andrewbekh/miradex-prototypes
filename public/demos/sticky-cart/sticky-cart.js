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
  // считаем при прокрутке, а не через IntersectionObserver: при резком переходе вниз он пропускает момент, когда кнопка ушла вверх
  let on = null;
  const check = () => {
    const ph = (document.querySelector('.main-product__images .slider-main-product') || document.querySelector('.main-product__images')) || main; /* появляется, когда название и фото товара ушли под шапку */
    const now = ph.getBoundingClientRect().bottom < (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0); if (now === on) return; on = now;
    bar.classList.toggle('on', on);
    document.documentElement.style.setProperty('--stick', on ? bar.offsetHeight + 'px' : '0px');
  };
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); check();
  S.on('cart', () => { btn.textContent = 'Добавено'; clearTimeout(bar._t); bar._t = setTimeout(() => { btn.textContent = 'Добави'; }, 2000); });
  S.on('product', draw); S.on('price', draw); S.on('ready', draw);
})();
