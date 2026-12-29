/* Только для показа. Карточка товара снята с miradex.bg (product-card/live.html), изменения задач подключаются поверх неё.
   Этот файл связывает их со страницей сайта: даёт им места (data-slot), данные товара и галерею сайта.
   На сайте вместо него работают шаблон и данные OpenCart. */
(function () {
  const S = window.Shop, $ = S.$, $$ = S.$$;
  S.live = true;
  const P = S.products, start = S.product;
  const big = (u) => (u[0] === '@' ? S.img(u.slice(1)) : u[0] === '!' ? u.slice(1) : '/demos/_img/cache/catalog/' + u);
  const slot = (name, where, el) => { const d = document.createElement('div'); d.dataset.slot = name; el[where](d); return d; };

  /* места для изменений */
  const form = $('.main-product__form'), dims = $(':scope > .main-product__help', form), sizes = $('.reversestandatr .col-12optiom');
  dims.classList.add('lv-off'); if (sizes) sizes.classList.add('lv-off'); // их заменяет калькулятор
  const calc2 = $('#calculator.info-block'); if (calc2) calc2.classList.add('lv-off'); // второй калькулятор ниже по странице
  slot('form', 'before', dims); slot('colors', 'before', $('[data-slot=form]'));
  slot('after-buy', 'after', $('.main-product__btns'));
  slot('anchors', 'after', $('.main-product__title'));
  const buy = $('#button-cart'); buy.dataset.buy = ''; $('.js-popupsample').dataset.sample = '';

  /* разделы для якорей и видео */
  $('.main-product__right .main-product__block').id = 'razmeri';
  $('.attribute-section').id = 'opisanie';
  $('.main-product__block--delivery').id = 'dostavka';
  const mont = $('.installproduct_innerwrap'); mont.id = 'montazh';
  slot('video', 'append', $('.installproduct_inner', mont));

  /* покупка без сервера сайта */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy],[data-sample]'); if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (b.matches('[data-buy]')) S.add(); else S.toast('Мострата е добавена: ' + S.product.color);
  }, true);

  /* галерея сайта: Swiper с loop */
  const main = () => $('.slider-main-product').swiper, nav = () => $('.slider-main-product-nav').swiper;
  const wrapMain = (n) => { if (n.tagName === 'IMG') { const u = n.src; return `<div class="swiper-slide"><a href="${u}" class="slider-main-product__slide js-popup-gallery"><picture><img src="${u}" alt="${n.alt}" width="550" height="550"></picture></a></div>`; } const d = document.createElement('div'); d.className = 'swiper-slide'; const i = document.createElement('div'); i.className = 'slider-main-product__slide lv-media'; i.append(n); d.append(i); return d; };
  const wrapNav = (n) => { if (n.tagName === 'IMG') return `<div class="swiper-slide slider-main-product-nav__slide"><picture><img src="${n.src}" alt=""></picture></div>`; const d = document.createElement('div'); d.className = 'swiper-slide slider-main-product-nav__slide lv-media'; d.append(n); return d; };
  S.gallery = { go(i, smooth) { main().slideToLoop(i, smooth === false ? 0 : 300); } };
  /* слайды меняем без Swiper: снимаем его, правим ленту и создаём заново с теми же настройками, что у сайта */
  const html = (n) => { if (typeof n === 'string') { const d = document.createElement('div'); d.innerHTML = n; return d.firstChild; } return n; };
  function gallery(p, first) {
    const mw = $('.slider-main-product .swiper-wrapper'), nw = $('.slider-main-product-nav .swiper-wrapper');
    main().destroy(true, true); nav().destroy(true, true);
    let ms = [...mw.children].filter((e) => !e.classList.contains('swiper-slide-duplicate') && !e.dataset.lv), ns = [...nw.children].filter((e) => !e.dataset.lv);
    if (!first) {
      const mk = (u, k) => { const im = new Image(); im.src = u; im.alt = `Пано за ограда Sigma, ${p.color}, снимка ${k + 1}`; return im; };
      const pics = window.LIVE[p.id].g.map(big);
      ms = pics.map((u, k) => html(wrapMain(mk(u, k)))); ns = pics.map((u, k) => html(wrapNav(mk(u, k))));
    }
    /* изменения добавляют свои слайды после первого: собираем их во временные ленты */
    const track = document.createElement('div'), thumbs = document.createElement('div');
    track.append(document.createElement('i')); thumbs.append(document.createElement('i'));
    S.gallery.track = track; S.gallery.thumbs = thumbs;
    S.emit('gallery', p);
    const add = [...track.children].slice(1).map((n) => html(wrapMain(n))), addT = [...thumbs.children].slice(1).map((n) => html(wrapNav(n)));
    add.concat(addT).forEach((e) => { e.dataset.lv = 1; });
    ms.splice(1, 0, ...add); ns.splice(1, 0, ...addT);
    mw.replaceChildren(...ms); nw.replaceChildren(...ns);
    const t = new Swiper('.slider-main-product-nav', { loop: false, spaceBetween: 8, slidesPerView: 'auto', watchOverflow: true, watchSlidesProgress: true, preventClicks: false, breakpoints: { 992: { slidesPerView: 'auto' }, 1200: { slidesPerView: 5 } } });
    new Swiper('.slider-main-product', { loop: true, navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' }, thumbs: { swiper: t } });
    $$('.slider-main-product .swiper-slide-duplicate .js-popup-gallery').forEach((e) => e.classList.remove('js-popup-gallery'));
    last = 0; watch();
  }
  let last = 0;
  const watch = () => main().on('realIndexChange', () => { const i = main().realIndex; if (i !== last) { last = i; S.emit('slide', i); } });

  /* товар: заголовок, путь, метки, характеристики */
  function product(first) {
    const p = S.product, live = window.LIVE[p.id];
    $('.main-product__title h1 > span').textContent = p.color;
    $('.main-product__title .product__main-tag').textContent = p.cover + ' | ' + p.mm;
    const crumb = $$('.breadcrumbs-item__link').pop(); crumb.textContent = p.cover + ' ' + p.mm;
    $('.main-product__labels').hidden = !p.sale; $('.main-product__labels_bottom').hidden = !p.double;
    const btnTag = $('.btn-cart .product__label'); if (btnTag) btnTag.hidden = !p.sale;
    $('.main-product__params').innerHTML = live.s.map(([a, b]) => `<div class="complect-item"><span class="complect-item__title">${a}</span><span class="complect-item__value">${String(b).replace(/^([^,<]+), (\d+\.\d+ mm)$/, '$1 | $2')}</span></div>`).join('');
    gallery(p, first);
  }
  /* цена в блоке сайта */
  const money = (n) => n.toFixed(2);
  function prices() {
    const o = S.old(), a = S.area(), t = S.total();
    $('.price-card__row').classList.remove('is-loading');
    $('.price-card .price-card__value .value').textContent = money(a ? t / a : 0);
    $('.price-card .js-old-m2').style.display = o ? '' : 'none'; $('.price-card .js-old-m2 .old-value').textContent = o && a ? money(o / a) : '';
    $('.price-card .area-value').textContent = money(a);
    $('.price-card .total-value').textContent = money(t);
    $('.price-card .js-old-total').style.display = o ? '' : 'none'; $('.price-card .old-total-value').textContent = o ? money(o) : '';
    const bn = $('.btcacurr .price-new .value'), bo = $('.btcacurr .price-old .value');
    if (bn) bn.textContent = money(t); if (bo) { bo.textContent = o ? money(o) : ''; bo.parentElement.style.display = o ? '' : 'none'; }
  }
  S.on('product', () => product(false)); S.on('price', prices);
  S.on('cart', () => $$('.product-counter').forEach((e) => { e.textContent = S.cart; }));
  /* сайт запускает свои слайдеры в jQuery ready: встаём после них */
  window.jQuery(() => {
    S.product = start;
    product(true); prices(); S.emit('ready');
    /* код сайта считает цену по своей скрытой форме (2.00 x 1.82) и пишет её в те же блоки: держим нашу */
    const want = () => money(S.total());
    new MutationObserver(() => { const e = $('.price-card .total-value'); if (e && e.textContent !== want()) prices(); })
      .observe($('.price-card'), { childList: true, characterData: true, subtree: true });
    /* лента якорей: у сайта заголовок и разделы в разных секциях, поэтому sticky не держит её до монтажа. Прилепляем сами */
    const bar = $('.anchors'), keep = document.createElement('div'); bar.before(keep);
    let gap = 0;
    const pin = () => { const on = keep.getBoundingClientRect().top < parseFloat(getComputedStyle(bar).top); if (!bar.classList.contains('lv-fix')) gap = parseFloat(getComputedStyle(bar).marginBottom) || 0; keep.style.height = on ? bar.offsetHeight + gap + 'px' : ''; bar.classList.toggle('lv-fix', on); };
    addEventListener('scroll', pin, { passive: true }); addEventListener('resize', pin); pin();
    /* высота прилипшей шапки сайта считает ../_live/hdr.js */
  });
})();
