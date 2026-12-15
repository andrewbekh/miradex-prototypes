/* Плитки цветов: сначала цвет, потом покрытие, в котором этот цвет есть.
   Каждая пара "цвет + покрытие" на сайте это отдельный товар, поэтому плитка это ссылка на товар. */
(function () {
  const S = window.Shop, box = S.$('[data-slot=colors]');
  if (!box) return;
  const ROWS = 2, groups = [['all', 'Всички'], ['ral', 'Едноцветни'], ['wood', 'Дърво'], ['other', 'Други']];
  let group = 'all', open = false;
  const colors = [...new Set(S.products.map((p) => p.color))];
  const variants = (c) => S.products.filter((p) => p.color === c);
  const perRow = () => (matchMedia('(min-width:960px)').matches ? 7 : 5);

  function render() {
    const cur = S.product, list = colors.filter((c) => group === 'all' || variants(c).some((p) => p.group === group));
    const max = perRow() * ROWS;
    let show = list;
    if (!open && list.length > max) {
      show = list.slice(0, max - 1);
      if (!show.includes(cur.color) && list.includes(cur.color)) show[show.length - 1] = cur.color; // выбранный цвет всегда виден
    }
    // при смене цвета оставляем то же покрытие, если оно есть
    const target = (c) => variants(c).find((p) => p.cover === cur.cover) || variants(c)[0];
    const keep = box.querySelector('.colors__tabs') ? box.querySelector('.colors__tabs').scrollLeft : 0;
    box.innerHTML = `<div class="colors">
      <div class="colors__head">Цвят <span>${cur.color}</span></div>
      <div class="colors__tabs">${groups.map(([k, t]) => `<button class="colors__tab" type="button" data-group="${k}" aria-pressed="${k === group}">${t}</button>`).join('')}</div>
      <div class="colors__list">${show.map((c) => { const p = target(c); return `<a class="colors__tile" href="?p=${p.id}" data-id="${p.id}" aria-label="${c}" title="${c}" aria-current="${c === cur.color}"><img src="${S.sw(p)}" alt=""></a>`; }).join('')}
      ${show.length < list.length ? `<button class="colors__more" type="button" data-more aria-label="Покажи още ${list.length - show.length} цвята">+${list.length - show.length}</button>` : ''}</div>
      <div class="colors__head">Покритие</div>
      <div class="colors__covers">${variants(cur.color).map((p) => `<a class="colors__cover" href="?p=${p.id}" data-id="${p.id}" aria-current="${p === cur}"><i></i>${S.name(p)}<small>${p.double ? 'Цвят от двете страни' : 'Цвят от лицевата страна'}</small><b>${p.m2.toFixed(2)} €/m²${p.sale ? `<s>${p.oldM2.toFixed(2)} €</s>` : ''}</b></a>`).join('')}</div></div>`;
    box.querySelector('.colors__tabs').scrollLeft = keep;
  }
  box.addEventListener('click', (e) => {
    const a = e.target.closest('[data-id]'), g = e.target.closest('[data-group]');
    if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); const id = a.dataset.id, cls = a.className; S.setProduct(S.products.find((p) => p.id === id)); const n = box.querySelector(`.${cls}[data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); }
    if (g) { group = g.dataset.group; open = false; render(); box.querySelector(`[data-group=${group}]`).focus({ preventScroll: true }); }
    if (e.target.closest('[data-more]')) { open = true; render(); }
  });
  S.on('product', render); S.on('ready', render);
  matchMedia('(min-width:960px)').addEventListener('change', render);
})();
