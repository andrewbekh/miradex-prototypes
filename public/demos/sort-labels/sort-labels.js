/* ПРАВКА ДЛЯ САЙТА. Страница «Акции» (miradex.bg/specials/): над полями сортировки стоит одно двоеточие без подписи,
   а варианты написаны по-русски. На сайте это поправить в языковом файле болгарской версии, здесь показано, как будет.
   В режиме «Было» тексты сайта возвращаются. */
(function () {
  const BG = {
    'По умолчанию': 'По подразбиране', 'Название (А - Я)': 'Име (А - Я)', 'Название (Я - А)': 'Име (Я - А)',
    'Цена (низкая > высокая)': 'Цена (ниска > висока)', 'Цена (высокая > низкая)': 'Цена (висока > ниска)',
    'Рейтинг (начиная с высокого)': 'Рейтинг (от най-висок)', 'Рейтинг (начиная с низкого)': 'Рейтинг (от най-нисък)',
    'Модель (А - Я)': 'Модел (А - Я)', 'Модель (Я - А)': 'Модел (Я - А)',
  };
  const TITLE = { sort: 'Подреди по:', limit: 'Покажи:' };
  const items = [...document.querySelectorAll('.filter-sort-item')].filter((it) => it.querySelector('select'));
  if (!items.length) return;
  const orig = new Map(); let last;
  const apply = () => {
    const now = !document.body.classList.contains('was');
    if (now === last) return; last = now;
    items.forEach((it) => {
      const t = it.querySelector('.filter-sort-item__title'), sel = it.querySelector('select');
      if (!orig.has(t)) orig.set(t, t.textContent);
      t.textContent = now ? (it.matches('.filter-sort-item_sort') ? TITLE.sort : TITLE.limit) : orig.get(t);
      [...sel.options].forEach((o) => { if (!orig.has(o)) orig.set(o, o.text); o.text = now ? (BG[orig.get(o)] || orig.get(o)) : orig.get(o); });
      if (window.jQuery && jQuery(sel).data('selectric')) jQuery(sel).selectric('refresh');
    });
  };
  window.jQuery ? jQuery(apply) : addEventListener('load', apply);
  new MutationObserver(apply).observe(document.body, { attributes: true, attributeFilter: ['class'] });
})();
