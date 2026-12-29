(function () {
  /* На странице сайта (menu/live.html, главная) новое меню встаёт на место шапки сайта .header-main и .header-mobile,
     вся страница под ней остаётся как на сайте. В режиме "Было" видна шапка сайта. */
  const S = window.Shop, site = document.querySelector('.header-main'), root = document.createElement('div');
  if (site) { root.className = 'lv-mn'; (document.querySelector('.header-mobile') || site).before(root); } else document.body.prepend(root);
  /* [название, короткое имя для рейки, картинка, подразделы [название, картинка]]. Картинки: _page/menu/<имя>.jpg и .svg */
  const cat = [
    ['Метални огради', [
      ['Щора', 'Щора', 'metalna-ograda-shtora', [['Atlas', 'atlas'], ['Sigma', 'sigma'], ['Piramida', 'piramida'], ['Gamma', 'pano-gamma']]],
      ['Ромб', 'Ромб', 'metalni-pana-za-ograda-romb', [['Romb Mini', 'pano-za-ograda-romb-mini'], ['Romb Pro', 'pano-za-ograda-romb-pro'], ['Romb Max', 'pano-za-ograda-romb-max'], ['Romb Grande', 'pano-za-ograda-romb-grande']]],
      ['Ранчо', 'Ранчо', 'metalni-pana-za-ograda-tip-rancho', [['Terra Pro', 'pano-za-ograda-terra'], ['Terra Max', 'pano-za-ograda-terra-max'], ['Terra Grande', 'terra-grande']]],
      ['Метални летви', 'Летви', 'metalni-letvi-sa-ograda', [['Tisa', 'tisa'], ['Simetrica', 'simetrica']]],
      ['Оградни пана', 'Оградни пана', 'ogradni-pana', [['Premium 3D', 'premium-3d'], ['Classic 3D', 'classic-3d'], ['Pro 2D', 'pro-2d']]],
      ['Алуминиеви системи Hörmann', 'Hörmann', 'aluminievi-ogradni-sistemi-hormann', ['Lyon', 'Basel', 'Zurich', 'Prague', 'Vienna', 'Rome', 'Dresden'].map((n) => [n, 'aluminievi-ogradi-hormann-' + n.toLowerCase()])]]],
    ['Метални облицовки', [
      ['Декоративни панели Sena', 'Sena', 'dekorativni-metalni-paneli-sena', [44, 82, 146, 194, 253].map((n) => ['Sena ' + n, 'sena-' + n])],
      ['Метален сайдинг', 'Сайдинг', 'sajding', [['Saturn', 'sayding-saturn'], ['Jupiter', 'sajding-jupiter'], ['Venus', 'sajding-venus'], ['Допълнителни елементи', 'profil-za-sajding']]],
      ['Ламарина', 'Ламарина', 'lamarina', []]]],
    ['Системи за огради', [
      ['Колони и конструкции', 'Колони', 'metalni-koloni', [['Метални колони', 'metalni-koloni'], ['Елементи за Tisa и Simetrica', 'elementi-za-montazh-na-tisa-i-simetrica'], ['Аксесоари', 'aksesoari'], ['Закриващи профили', 'zakrivashti-profili']]],
      ['Бетонови блокчета', 'Блокчета', 'betonni-blokove', [['Пълдин', 'pldin'], ['Филстон', 'filston'], ['Roma Mega', 'roma-mega'], ['Roma Nova', 'roma-nova'], ['Аксесоари', 'aksesoari-i-konsumativi-za-betonni-blokove']]],
      ['Врати и портали', 'Врати', 'vrati-i-portali-1', [['Двукрили врати', 'vrati-i-portali-1'], ['Еднокрили врати', 'vrati-i-portali-2'], ['Плъзгащи релсови', 'plzgashi-relsovi-vrati'], ['Плъзгащи конзолни', 'plzgashi-konzolni-vrati']]]]],
    ['За двора', [
      ['Боядисване на метал', 'Бои', 'boi-za-metal', [['Бои', 'boi-za-metal'], ['Грундове', 'grundove-za-metal'], ['Разредители', 'razrediteli-za-boi']]],
      ['Системи за съхранение', 'Съхранение', 'metalni-gradinski-kashtichki', [['Градински къщички', 'metalni-gradinski-kashtichki'], ['Градински кутии', 'gradinski-kutii-za-sahranenie'], ['Навеси за дърва', 'navesi-za-darva']]]]]
  ];
  const pic = (n) => `<img src="${S.root}menu/${n}.jpg" width="120" height="120" alt="" loading="lazy">`;
  const tile = ([t, i]) => `<a class="tl" href="#">${pic(i)}<span>${t}</span></a>`;
  const flat = cat.flatMap(([, l]) => l);
  const nav = [['Галерия'], ['Калкулатор'], ['Полезна информация', ['За видовете огради', 'Монтажни инструкции', 'Често задавани въпроси', 'Варианти за приложение', 'Каталог по цветове', 'Видове монтаж', 'Блог']], ['За нас', ['Компания', 'Производство', 'Отзиви', 'Контакти']], ['Партньорство']];
  const phone = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>';
  const a = (t) => `<a href="#">${t}</a>`;
  root.innerHTML = `<header class="mn"><div class="wrap mn__in"><a class="mn__logo" href="#"><img src="${S.root}logo.svg" alt="MIRADEX"></a>
    <button class="btn mn__cat chev" type="button" aria-expanded="false">Каталог</button>
    <nav class="mn__nav" aria-label="Основно меню">${nav.map(([t, l], i) => (l ? `<div data-i="${i}"><button class="chev" type="button" aria-expanded="false">${t}</button><div class="drop" hidden>${l.map(a).join('')}</div></div>` : `<div data-i="${i}">${a(t)}</div>`)).join('')}<div data-more hidden><button class="chev" type="button" aria-expanded="false">Още</button><div class="drop r" hidden></div></div></nav>
    <div class="mn__act"><a class="btn btn--soft mn__call" href="tel:+359899000915" aria-label="Заяви обаждане">${phone}<span>Заяви обаждане</span></a><button class="hdr__cart" type="button" style="height:44px" aria-label="Количка">${S.ic.cart}0</button><button class="hdr__ic mn__m" type="button" aria-label="Меню" data-dr>${S.ic.burger}</button></div></div>
    <div class="mega" hidden><div class="wrap mega__in"><div class="mega__l" role="tablist" aria-orientation="vertical">${cat.map(([t, l]) => `<b>${t}</b>` + l.map((x) => `<button type="button" role="tab" data-c="${flat.indexOf(x)}"><img src="${S.root}menu/${x[2]}.svg" width="24" height="24" alt="">${x[0]}</button>`).join('')).join('')}</div><div class="mega__r" role="tabpanel"></div></div></div></header>
    <div class="dr" role="dialog" aria-modal="true" aria-label="Меню"><div class="dr__h"><img src="${S.root}logo.svg" alt="MIRADEX" width="120"><button class="dr__x" type="button" aria-label="Затвори">&times;</button></div>
      <div class="dr__v"><div class="dr__rail" role="tablist" aria-orientation="vertical" aria-label="Раздели">${flat.map((x, i) => `<button type="button" role="tab" data-c="${i}">${pic(x[2])}<span>${x[1]}</span></button>`).join('')}<button type="button" role="tab" data-c="info"><i>i</i><span>Инфо</span></button></div><div class="dr__pane" role="tabpanel"></div></div>
      <div class="dr__f"><a class="btn btn--soft" href="tel:+359899000915">Обади се</a><a class="btn" href="../catalog/index.html">Всички огради</a></div></div>` + (site ? '' : `
    <main class="wrap" style="padding-top:32px"><h1 class="pd__title" style="margin-bottom:16px">Ограда Sigma</h1><div class="grid">${S.products.slice(0, 12).map((p) => S.card(p)).join('')}</div></main>` + S.footer());

  /* строка: что не влезло, уходит в "Още" */
  const bar = S.$('.mn__nav'), items = S.$$('.mn__nav>[data-i]'), more = S.$('[data-more]'), md = S.$('.drop', more);
  function fit() {
    items.forEach((i) => { i.hidden = false; }); more.hidden = true; closeAll();
    if (!bar.clientWidth) return;
    const gap = 4, w = items.map((i) => i.offsetWidth + gap), total = w.reduce((x, y) => x + y, 0) - gap;
    if (total <= bar.clientWidth) return;
    more.hidden = false; let room = bar.clientWidth - more.offsetWidth, n = 0;
    while (n < w.length && room - w[n] >= 0) { room -= w[n]; n++; }
    items.forEach((i, k) => { i.hidden = k >= n; });
    md.innerHTML = nav.slice(n).map(([t, l]) => (l ? `<b>${t}</b>${l.map(a).join('')}` : a(t))).join('');
    md.style.maxHeight = `calc(100dvh - 88px)`; md.style.overflow = 'auto';
  }
  const mega = S.$('.mega'), mc = S.$('.mn__cat');
  function closeAll(keep) { S.$$('.mn .chev').forEach((b) => { if (b === keep) return; b.setAttribute('aria-expanded', 'false'); if (b !== mc) b.nextElementSibling.hidden = true; }); if (keep !== mc) mega.hidden = true; }
  const all = (x) => `<a class="mn-all" href="../catalog/index.html" aria-label="Всички: ${x[0]}">Всички<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4.2 10h11.6M10.8 5l5 5-5 5" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`; // ссылка на всю категорию рядом с заголовком, не синяя кнопка
  function show(i) { S.$$('.mega__l button').forEach((b) => { const on = +b.dataset.c === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); const x = flat[i]; S.$('.mega__r').innerHTML = `<div class="mega__h"><h3>${x[0]}</h3>${all(x)}</div><div class="tls">${(x[3].length ? x[3] : [[x[0], x[2]]]).map(tile).join('')}</div>`; S.$('.mega__r').scrollTop = 0; }
  show(0);
  const list = S.$('.mega__l');
  if (matchMedia('(hover:hover)').matches) { let tm; list.addEventListener('pointerover', (e) => { const b = e.target.closest('button'); clearTimeout(tm); if (b) tm = setTimeout(() => show(+b.dataset.c), 90); }); list.addEventListener('pointerleave', () => clearTimeout(tm)); }
  list.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const i = (+S.$('[aria-selected=true]', list).dataset.c + d + flat.length) % flat.length; show(i); S.$(`[data-c="${i}"]`, list).focus(); });

  /* телефон: слева рейка разделов, справа плитки выбранного раздела */
  const dr = S.$('.dr'), rail = S.$('.dr__rail'), pane = S.$('.dr__pane');
  function pick(k) {
    S.$$('button', rail).forEach((b) => { const on = b.dataset.c === String(k); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    const x = flat[k];
    pane.innerHTML = x ? `<div class="mega__h"><h3>${x[0]}</h3>${all(x)}</div><div class="tls">${(x[3].length ? x[3] : [[x[0], x[2]]]).map(tile).join('')}</div>` : nav.map(([t, l]) => (l ? `<b>${t}</b>${l.map(a).join('')}` : a(t))).join('');
    pane.classList.toggle('info', !x); pane.scrollTop = 0;
  }
  pick(0);
  rail.addEventListener('keydown', (e) => { const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0; if (!d) return; e.preventDefault(); const l = S.$$('button', rail), n = l[(l.indexOf(document.activeElement) + d + l.length) % l.length]; pick(n.dataset.c); n.focus(); });
  const drawer = (on) => { dr.classList.toggle('on', on); document.body.classList.toggle('noscroll', on); S.$(on ? '.dr__x' : '[data-dr]').focus(); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'), l = e.target.closest('a[href="#"]'); if (l) e.preventDefault();
    if (b && b.closest('.dr')) return b.classList.contains('dr__x') ? drawer(false) : pick(b.dataset.c);
    if (b && 'dr' in b.dataset) return drawer(true);
    if (b && b.closest('.mega__l')) return show(+b.dataset.c);
    if (b && b.classList.contains('chev')) { const on = b.getAttribute('aria-expanded') !== 'true'; closeAll(b); b.setAttribute('aria-expanded', on); if (b === mc) mega.hidden = !on; else b.nextElementSibling.hidden = !on; return; }
    if (l) S.toast('Отваря се: ' + l.textContent.trim());
    if (!e.target.closest('.mega,.drop')) closeAll();
  });
  addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (dr.classList.contains('on')) return drawer(false); const b = S.$('.mn .chev[aria-expanded=true]'); closeAll(); if (b) b.focus(); });
  new ResizeObserver(fit).observe(S.$('.mn__in')); document.fonts.ready.then(fit);
})();
