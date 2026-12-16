/* Якоря: плавный переход к блоку, подсветка текущего блока при прокрутке */
(function () {
  const S = window.Shop, slot = S.$('[data-slot=anchors]');
  if (!slot) return;
  document.body.classList.add('hdr-free'); // шапка уезжает, чтобы не собирать этажерку из трёх полос
  const items = [['razmeri', 'Размери и цена'], ['opisanie', 'Описание'], ['dostavka', 'Доставка и гаранция'], ['montazh', 'Монтаж']];
  slot.innerHTML = `<nav class="anchors" aria-label="Раздели на страницата"><div class="anchors__row">${items.map(([id, t]) => `<a href="#${id}" aria-current="false">${t}</a>`).join('')}</div></nav>`;
  const nav = slot.firstChild, row = nav.firstChild, links = [...row.children], secs = items.map(([id]) => document.getElementById(id));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lock = 0, cur = -1; // -1: до первого раздела ещё не дошли
  const pad = (el) => (el.classList.contains('sec') ? parseFloat(getComputedStyle(el).paddingTop) - 24 : -16);
  const stick = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0;
  function set(i) {
    if (i === cur) return; cur = i;
    links.forEach((a, k) => a.setAttribute('aria-current', k === i));
    row.scrollTo({ left: i < 0 ? 0 : links[i].offsetLeft - row.clientWidth / 2 + links[i].offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  row.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const i = links.indexOf(a), el = secs[i];
    // если после прокрутки кнопка "Купить" окажется выше экрана, появится липкая корзина: сразу оставляем ей место
    const bar = document.querySelector('.cartbar'), bh = bar ? bar.offsetHeight : 0, buy = document.querySelector('[data-buy]');
    const top = el.getBoundingClientRect().top + scrollY + pad(el) - nav.offsetHeight;
    const go = () => (bh && buy.getBoundingClientRect().bottom + scrollY <= top ? top - bh : top);
    lock = Date.now() + 1200; set(i);
    scrollTo({ top: go(), behavior: calm ? 'auto' : 'smooth' });
  });
  /* стрелка наверх: появляется после первого экрана */
  const up = document.createElement('button'); up.type = 'button'; up.className = 'up'; up.setAttribute('aria-label', 'Нагоре');
  up.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  document.body.append(up);
  up.addEventListener('click', () => { lock = Date.now() + 1200; set(-1); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
  addEventListener('scroll', () => up.classList.toggle('on', scrollY > innerHeight), { passive: true });
  addEventListener('scrollend', () => { lock = 0; });
  addEventListener('wheel', () => { lock = 0; }, { passive: true }); addEventListener('touchstart', () => { lock = 0; }, { passive: true });
  /* после последнего раздела лента больше не нужна: прячем её и возвращаем шапку сайта над липкой корзиной */
  const past = () => document.body.classList.toggle('past', secs[secs.length - 1].getBoundingClientRect().bottom <= stick() + nav.offsetHeight + 80);
  addEventListener('scroll', () => {
    past();
    if (Date.now() < lock) return;
    const y = stick() + nav.offsetHeight + 80; let i = -1;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top + Math.max(0, pad(s)) <= y) i = k; });
    if (secs[secs.length - 1].getBoundingClientRect().bottom <= y) i = -1; // ниже уже не о товаре: статьи, мостра, похожие
    set(i);
  }, { passive: true });
})();
