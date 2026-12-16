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
  /* Конструкция и закрывающие профили, снято с miradex.bg 16.12.2026. Колонн на одну больше, чем панелей. Скидка на них не действует. */
  const post = (h) => (h <= 1.2 ? { l: '1.2', p: 41.88 } : h <= 1.5 ? { l: '1.5', p: 47.04 } : { l: '2', p: 56.46 });
  const profM = (r) => (4 * r.h + kit(r.w, r.h).laths * (r.h - 0.005)) * r.q;
  const heights = []; for (let h = 78; h <= 310; h += 8) heights.push(h / 100);

  const ev = {};
  const Shop = window.Shop = {
    $, $$, ic, eur, kit, price, post, profM, heights, root: PG, products: P,
    product: P.find((p) => p.id === new URLSearchParams(location.search).get('p')) || P[3],
    rows: [{ w: 2, h: 1.82, q: 1 }], cart: 0, frame: 'none', cover: false,
    on(e, f) { (ev[e] = ev[e] || []).push(f); },
    emit(e, d) { (ev[e] || []).forEach((f) => f(d)); },
    name: (p) => p.cover + ', ' + p.mm,
    img: (f) => PG + 'img/' + f + '.webp', sw: (p) => PG + 'sw/' + p.sw + '.jpg',
    panels(p) { return Shop.rows.reduce((s, r) => s + price(p || Shop.product, r.w, r.h) * r.q, 0); },
    extras() { return { frame: Shop.frame === 'none' ? 0 : Shop.rows.reduce((s, r) => s + post(r.h).p * (r.q + 1), 0), prof: Shop.cover ? Math.round(Shop.rows.reduce((s, r) => s + profM(r), 0) * 249) / 100 : 0 }; },
    extra() { const x = Shop.extras(); return x.frame + x.prof; },
    total(p) { return Shop.panels(p) + Shop.extra(); },
    old(p) { p = p || Shop.product; return p.sale ? Shop.panels(p) / 0.85 + Shop.extra() : null; },
    area() { return Shop.rows.reduce((s, r) => s + r.w * r.h * r.q, 0); },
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
  const full = { head: `<div class="top">Доставка на метални огради до адрес<b><a href="tel:+359899000915">+359 899 000 915</a><a href="tel:+359899000940">+359 899 000 940</a></b></div>
      <header class="hdr"><div class="wrap hdr__in"><a class="hdr__logo" href="#"><img src="${PG}logo.svg" alt="MIRADEX"></a>
      <button class="hdr__ic" type="button" aria-label="Търсене"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/></svg></button><button class="hdr__cart" type="button" aria-label="Количка">${ic.cart}<span data-cart-n>0</span></button><button class="hdr__ic" type="button" aria-label="Меню">${ic.burger}</button></div>
      <div class="hdr__sub"><span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.5 2.6 3.5 5.5"/></svg> Сътрудничество</span><span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3z"/></svg> Заяви обаждане</span></div></header>`,
    foot: `<footer class="ftr ftr--full"><div class="wrap"><div class="ftr__c"><b>МИРАДЕКС БЪЛГАРИЯ ООД</b><span>ЕИК: 208881852, VAT: BG208881852</span><span>Седалище: гр. София (1715), р-н Младост, ул. Бизнес парк София, 1, сграда 2, офис 302А</span><span>Склад и шоурум: 1320 Банкя, ул. „София“ № 130</span><span>Понеделник до петък: 09:00 до 18:00</span><span>Поръчки през сайта: 24/7</span><span>+359 899 000 915</span><span>info@miradex.bg</span></div><div class="ftr__c"><b>Каталог</b><span>Всички модели</span><span>Метални пана за ограда тип Щора</span><span>Метални пана за ограда тип Ромб</span><span>Метални пана за ограда тип Ранчо</span><span>Метални летви за ограда</span><span>Оградни пана</span><span>Колони и конструкции за ограда</span><span>Фасадна облицовка Метален сайдинг</span><span>Ламарина</span><span>Декоративни метални панели Sena</span><span>Бетонови блокчета за ограда</span><span>Метални врати и портали</span><span>Боядисване на метал</span><span>Градински системи за съхранение</span><span>Алуминиеви системи Hörmann</span></div><div class="ftr__c"><b>За нас</b><span>Компания</span><span>Производство</span><span>Сътрудничество</span><span>Контакти</span></div><div class="ftr__c"><b>Полезна информация</b><span>Калкулатор</span><span>Видове монтаж</span><span>Каталог по цветове</span><span>Често задавани въпроси</span><span>Блог</span><span>За видовете огради</span><span>Монтажни инструкции</span><span>Варианти за приложение</span></div><div class="ftr__c"><b>Юридическа информация</b><span>Общи условия</span><span>Политика за поверителност</span><span>Политика на бисквитките</span><span>Доставка и плащане</span><span>Връщане и замяна</span><span>Формуляр за връщане</span><span>Сертификат за оторизиран дистрибутор</span></div></div></footer><nav class="tabbar" aria-label="Бързо меню"><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h3l1.5 5-2 1.5a12 12 0 0 0 6 6l1.5-2 5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3z"/></svg>Контакти</span><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>Галерия</span><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>Каталог</span><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v16M8 4v16M12 5h8v4h-8zM12 10h8v4h-8zM12 15h8v4h-8z"/></svg>Огради</span><span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6a7 7 0 1 0 0 12M3 10h10M3 14h10"/></svg>Калкулатор</span></nav><button class="chat" type="button" aria-label="Чат"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h16v12H9l-5 4z"/></svg></button>` };
  const rail = (l) => `<div class="rail">${l.map(([u, n, v, c, o, i]) => `<a class="card" href="${u}" target="_blank" rel="noopener"><span class="card__img"><img src="${i}" alt="" loading="lazy" onerror="this.remove()">${o ? '<span class="tag">Отстъпка 15%</span>' : ''}</span><span class="card__b"><span class="card__cover">${v}</span><span class="card__name">${n}</span><span class="card__price">${c}${o ? `<s>${o}</s>` : ''}</span></span></a>`).join('')}</div>`;
  root.innerHTML = full.head + `<main class="wrap">
    <nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Метални пана за ограда тип Щора</span><span>Sigma</span><span data-crumb></span></nav>
    <h1 class="pd__title">Пано за ограда Sigma, <em data-color></em></h1><p class="pd__cover" data-cover></p>
    <div data-slot="anchors"></div>
    <div class="pd__grid" id="obshto">
      <div><div class="gal"><span class="tag" data-sale>Отстъпка 15%</span><div class="gal__track" tabindex="0" aria-label="Снимки"></div><span class="gal__two" data-two>Двулицев</span><div class="gal__nav"><button type="button" data-go="-1" aria-label="Предишна снимка"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" data-go="1" aria-label="Следваща снимка"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg></button></div><div class="gal__thumbs"></div></div></div>
      <div class="pd__side"><div data-slot="colors"></div>
        <div class="buy" id="razmeri"><div data-slot="form"></div><dl class="m2"><div><dt>Цена за m²</dt><dd data-m2></dd></div><div><dt>Обща площ</dt><dd data-area></dd></div></dl><div class="price" aria-live="polite"><b data-total></b><s data-old></s></div>
        <button class="btn btn--wide" type="button" data-buy>Добави в количка</button>
        <button class="btn btn--mint btn--wide" type="button" data-sample>Поръчай безплатна мостра</button>
        <p class="note">Всички крепежни елементи, необходими за монтажа на паната, са включени в пакета. Нуждаете се от помощ или съвет? <a href="https://miradex.bg/contact-us/" target="_blank" rel="noopener">Свържете се с нашите експерти</a></p></div>
        <div data-slot="after-buy"></div></div>
    </div>
    <section class="sec" id="opisanie"><h2>Описание</h2><div class="descr"><div class="descr__t"><p>Оградни секции SIGMA са подредени метални пана, произведени по модерна технология, за да се гарантира високо качество и прецизност.</p><ul><li><b>Уединение и вентилация</b>Непрозрачните огради с разстояние между ламелите създават оптимален микроклимат и осигуряват уединение.</li><li><b>Висококачествени суровини</b>Суровините за производство се доставят от утвърдения южнокорейски производител в областта на металургията KG DONGBU STEEL.</li><li><b>Издръжливост</b>Поцинкована стомана, над 50 години експлоатация, устойчива на корозия и UV лъчи.</li><li><b>Лесна поддръжка</b>Не изисква специална поддръжка, устойчива на плесени и насекоми, не е необходимо пребоядисване.</li><li><b>Стабилност на цвета</b>Запазва яркостта и дълбочината на цвета в продължение на много години.</li><li><b>Цена и качество</b>Подходящ избор в средната ценова категория с отлично съотношение между цена и качество.</li></ul></div><dl class="specs"></dl></div></section>
    <section class="sec" id="dostavka"><h2>Доставка и гаранция</h2><div class="terms">
      <div><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h12v11H9.5M4.5 17H2v-4M14 9.5h4l4 4V17h-2.5M14.5 17H14"/><circle cx="7" cy="17.5" r="2.2"/><circle cx="17" cy="17.5" r="2.2"/></svg><h3>Безплатна доставка</h3><p>Ние поемаме всички разходи за доставка. Доставката се извършва от куриери.</p></div>
      <div><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v5.5c0 4.6-3.2 8-8 9.5-4.8-1.5-8-4.9-8-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg><h3>Гаранция от производителя</h3><dl><div><dt>Техническа</dt><dd>30 години</dd></div><div><dt>Естетическа</dt><dd>15 години</dd></div></dl></div></div>
      <div class="docs"><a class="doc" href="https://miradex.bg/image/catalog/documents/pdf/Garantionni_usloviya.pdf" target="_blank" rel="noopener">${ic.doc}PDF гаранционен сертификат</a><a class="doc" href="https://miradex.bg/image/catalog/documents/pdf/Sertifikat.pdf" target="_blank" rel="noopener">${ic.doc}PDF декларация (DoP)</a></div></section>
    <section class="sec" id="montazh"><h2>Монтаж</h2><div data-slot="video"></div><a class="doc" href="https://miradex.bg/image/catalog/documents/pdf/Miradex-Rukovodstvo-za-montazh-Sigma.pdf" target="_blank" rel="noopener">${ic.doc}PDF ръководство за инсталиране</a><div class="help"><div><h3>Научете как да монтирате оградата си</h3><p>Не сте сигурни как правилно да монтирате новата си ограда? Научете за различните методи за монтаж, подходящи за вашия тип ограда.</p></div><a class="btn" href="https://miradex.bg/instructions/" target="_blank" rel="noopener">Ръководство за монтаж</a></div></section>
    <section class="sec" id="mostri"><h2>Безплатна мостра</h2><div class="samples"><p>За да избегнем недоразумения при избора на цвят и текстура, ви предлагаме уникалната възможност да поръчате безплатни мостри. Преценете текстурата, цвета и качеството на бъдещата си ограда както на сянка, така и на слънце.</p><p>Изпращаме ги с грижа за вас, а транспортът е изцяло за наша сметка. И ако въпреки нашите усилия по някаква причина не сте сигурни в избора си, не се притеснявайте! Ние няма да настояваме, а Вие можете да задържите мострите и да помислите в свободното си време.</p><ul><li>Мостри за всички видове огради</li><li>Изберете от различни цветови варианти</li><li>Безплатна доставка</li></ul><button class="btn" type="button" data-sample>Поръчай безплатна мостра</button></div></section>
    <section class="sec" id="svarzani"><h2>Свързани продукти</h2>${rail(window.RELATED)}</section>
    <section class="sec" id="podobni"><h2>Подобни продукти</h2>${rail(window.SIMILAR)}</section>
    <section class="sec" id="vaprosi"><div class="help"><div><h2>Имате въпроси?</h2><p>Не се колебайте да се свържете с нас, нашият екип с радост ще Ви помогне!</p></div><a class="btn" href="https://miradex.bg/contact-us/" target="_blank" rel="noopener">Контакти</a></div></section>
  </main>` + full.foot;

  const track = $('.gal__track'), thumbs = $('.gal__thumbs');
  Shop.gallery = { track, thumbs, go(i, smooth) { track.scrollTo({ left: i * track.clientWidth, behavior: smooth === false ? 'auto' : 'smooth' }); } };
  thumbs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) Shop.gallery.go([...thumbs.children].indexOf(b)); });
  $('.gal__nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { const n = track.children.length; Shop.gallery.go((Math.max(cur, 0) + +b.dataset.go + n) % n); } });
  let cur = -1;
  const mark = () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i === cur) return; cur = i; [...thumbs.children].forEach((b, k) => b.setAttribute('aria-current', k === i)); const t = thumbs.children[i]; if (t) thumbs.scrollTo({ left: t.offsetLeft - thumbs.clientWidth / 2 + 32, behavior: 'smooth' }); Shop.emit('slide', i); };
  track.addEventListener('scroll', mark, { passive: true });

  function product() {
    const p = Shop.product;
    $('[data-color]').textContent = p.color; $('[data-cover]').textContent = Shop.name(p) + (p.double ? ', двулицев' : ', еднолицев'); $('[data-sale]').hidden = !p.sale; $('[data-two]').hidden = !p.double; $('[data-crumb]').textContent = p.cover + ' ' + p.mm;
    track.innerHTML = p.img.map((f, i) => `<div class="gal__slide"><img src="${Shop.img(f)}" alt="Sigma, ${p.color}, снимка ${i + 1}"></div>`).join('');
    thumbs.innerHTML = p.img.map((f, i) => `<button class="gal__thumb" type="button" aria-label="Снимка ${i + 1}"><img src="${Shop.img(f)}" alt=""></button>`).join('');
    const ral = (p.color.match(/RAL (\d{4})/) || [])[1], bare = p.color.replace(/ RAL \d{4}/, '');
    $('.specs').innerHTML = [['Разстояние между ламелните профили', '8 cm'], ['Ширина на ламелния профил', '100 mm'], ['Материал', 'Поцинкована стоманена ламарина (Южна Корея)'], ['Покритие', Shop.name(p)], ['Тип покритие', p.double ? 'Двулицев' : 'Еднолицев'], ['Дебелина', p.mm], ['Дебелина на пано', '56 mm'], ['Цвят на лицевата страна', p.color], p.double && ['Цвят на вътрешната страна', bare], ral && ['Цвят по RAL', ral], ral === '7024' && ['Цвят на нитове', 'RAL 7024 (Сив)'], ['Гаранция (техническа)', '30 години'], ['Гаранция (естетична)', '15 години']].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    Shop.emit('gallery', p); cur = -1; track.scrollLeft = 0; mark();
  }
  function prices() { const o = Shop.old(); $('[data-total]').textContent = eur(Shop.total()); $('[data-old]').textContent = o ? eur(o) : ''; const a = Shop.area(); $('[data-m2]').innerHTML = eur(Shop.total() / a) + (o ? `<s>${eur(o / a)}</s>` : ''); $('[data-area]').textContent = a.toFixed(2) + ' m²'; }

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
