(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  const sale = S.products.filter((p) => p.sale);
  const tabs = [['all', 'Всички'], ['Mat Double', 'Mat Double'], ['Hi-Mat', 'Hi-Mat'], ['Wood Double', 'Wood Double'], ['Galvanum', 'Galvanum']];
  let cur = 'all';
  const n = (k) => sale.filter((p) => k === 'all' || p.cover === k).length;
  const word = (k) => n(k) + (n(k) === 1 ? ' цвят' : ' цвята');
  /* Акции. end: последний день, после него карточка сама пропадает. Даты здесь для примера. */
  const promos = [
    { k: 'Wood Double', t: 'Дърво от двете страни', img: S.root + 'photos/atlas-wood-street.jpg', end: '2026-12-31' },
    { k: 'Mat Double', t: 'Мат от двете страни', img: S.img('03-2'), end: '2027-01-15' },
    { k: 'Hi-Mat', t: 'Hi-Mat', img: S.img('13-2'), end: '2027-01-15' },
    { k: 'Galvanum', t: 'Galvanum', img: S.img(sale.find((p) => p.cover === 'Galvanum').img[2]), end: '2027-01-31' }
  ];
  const days = (d) => Math.round((new Date(d + 'T00:00') - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const left = (n) => (n === 0 ? 'Последен ден' : n === 1 ? 'Остава <b>1 ден</b>' : `Остават <b>${n} дни</b>`);
  const live = promos.filter((p) => days(p.end) >= 0);
  root.innerHTML = S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Промоции</span></nav><h1 class="pr__h">Промоции</h1>
    <div class="pr__list">${live.map((p) => `<button class="pr__c" type="button" data-k="${p.k}"><span class="pr__i"><img src="${p.img}" alt=""><i>&minus;15%</i></span><span class="pr__t">${p.t}</span><span class="pr__f"><span class="pr__d">${left(days(p.end))}</span><span class="pr__m">${word(p.k)}</span></span></button>`).join('')}</div>
    <h2 class="pr__h2">Всички продукти с отстъпка</h2>
    <div class="pr__tabs" role="group" aria-label="Покритие"></div><div class="grid" aria-live="polite"></div></main>` + S.footer();
  const bar = S.$('.pr__tabs');
  function draw() {
    const x = bar.scrollLeft;
    bar.innerHTML = tabs.map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t}, ${n(k)}</button>`).join(''); bar.scrollLeft = x;
    const a = bar.querySelector('[aria-pressed=true]'); bar.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
    S.$('.grid').innerHTML = sale.filter((p) => cur === 'all' || p.cover === cur).map((p) => S.card(p)).join('');
  }
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-k]'); if (!t) return; cur = t.dataset.k; draw(); const y = S.$('.grid').getBoundingClientRect().top + scrollY - bar.offsetHeight - S.$('.hdr').offsetHeight - 16; scrollTo({ top: y, behavior: 'smooth' }); });
  draw();
})();
