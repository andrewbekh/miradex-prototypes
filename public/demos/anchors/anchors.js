/* Якоря: плавный переход к блоку, подсветка текущего блока при прокрутке */
(function () {
  const S = window.Shop, slot = S.$('[data-slot=anchors]');
  if (!slot) return;
  document.body.classList.add('hdr-free'); // шапка уезжает, чтобы не собирать этажерку из трёх полос
  const items = [['obshto', 'Общо'], ['razmeri', 'Размери и цена'], ['opisanie', 'Описание'], ['harakteristiki', 'Характеристики'], ['montazh', 'Монтаж'], ['mostri', 'Мостра'], ['podobni', 'Подобни']];
  slot.innerHTML = `<nav class="anchors" aria-label="Раздели на страницата"><div class="anchors__row">${items.map(([id, t], i) => `<a href="#${id}" aria-current="${!i}">${t}</a>`).join('')}</div></nav>`;
  const nav = slot.firstChild, row = nav.firstChild, links = [...row.children], secs = items.map(([id]) => document.getElementById(id));
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lock = 0, cur = 0;
  const pad = (el) => (el.classList.contains('sec') ? parseFloat(getComputedStyle(el).paddingTop) - 24 : -16);
  const stick = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick')) || 0;
  function set(i) {
    if (i === cur) return; cur = i;
    links.forEach((a, k) => a.setAttribute('aria-current', k === i));
    row.scrollTo({ left: links[i].offsetLeft - row.clientWidth / 2 + links[i].offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' });
  }
  row.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return; e.preventDefault();
    const i = links.indexOf(a), el = secs[i];
    // если после прокрутки кнопка "Купить" окажется выше экрана, появится липкая корзина: сразу оставляем ей место
    const bar = document.querySelector('.cartbar'), bh = bar ? bar.offsetHeight : 0, buy = document.querySelector('[data-buy]');
    const top = el.getBoundingClientRect().top + scrollY + pad(el) - nav.offsetHeight;
    const go = () => (bh && buy.getBoundingClientRect().bottom + scrollY <= top ? top - bh : top);
    lock = Date.now() + 1200; set(i);
    scrollTo({ top: i ? go() : 0, behavior: calm ? 'auto' : 'smooth' });
  });
  addEventListener('scrollend', () => { lock = 0; });
  addEventListener('wheel', () => { lock = 0; }, { passive: true }); addEventListener('touchstart', () => { lock = 0; }, { passive: true });
  addEventListener('scroll', () => {
    if (Date.now() < lock) return;
    const y = stick() + nav.offsetHeight + 80; let i = 0;
    secs.forEach((s, k) => { if (s.getBoundingClientRect().top + Math.max(0, pad(s)) <= y) i = k; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) i = secs.length - 1;
    set(i);
  }, { passive: true });
})();
