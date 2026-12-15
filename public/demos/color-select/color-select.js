/* Hörmann Lyon: цвет, модель и размер плитками. Цены сняты с сайта 15.12.2026.
   Значения те же, что в option[4215], option[4216], option[4217] на странице товара. */
(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  const C = [['RAL 7016', 'Антрацитно сиво', '#26353a'], ['RAL 9005', 'Смолисто черно', '#0a0a0a'], ['RAL 9006', 'Бял алуминий', '#b2b2b2'], ['RAL 9007', 'Сив алуминий', '#7f7c77'], ['RAL 9010', 'Чисто бяло', '#fffef9'], ['RAL 7030', 'Каменно сиво', '#949993'], ['RAL 6005', 'Мъхесто зелено', '#004e38']];
  const M = [['ST32', 'st32', 0], ['ST32 fine', 'st32-fine', 469.56], ['ST65', 'st65', 469.56], ['ST110', 'st110', 469.56]];
  const Z = [['3.0 x 1.5', 6684.6], ['3.0 x 1.8', 6870.24], ['3.0 x 2.0', 7009.08], ['4.0 x 1.5', 7030.92], ['4.0 x 1.8', 7249.32], ['4.0 x 2.0', 7405.32], ['6.0 x 1.5', 8013.72], ['6.0 x 1.8', 8321.04], ['6.0 x 2.0', 8477.04]];
  const s = { c: 0, m: 0, z: 0 }, r = (n, i) => `<input type="radio" name="${n}" value="${i}"${i ? '' : ' checked'}`;
  root.innerHTML = S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Hörmann</span><span>Lyon</span></nav>
    <h1 class="pd__title">Автоматична плъзгаща врата Lyon, <em data-m></em></h1><p class="pd__cover">Hörmann</p>
    <div class="pd__grid"><div><img class="cs__img" alt="Плъзгаща врата Lyon"></div><form class="cs">
      <fieldset class="cs__g"><div class="cs__h">Цвят<span data-c aria-live="polite"></span></div><div class="cs__c">${C.map(([k, n, h], i) => `<label class="cs__t">${r('c', i)} aria-label="${k}, ${n}"><i style="background:${h}"></i>${k}</label>`).join('')}<label class="cs__t">${r('c', C.length)} aria-label="Специален RAL цвят по поръчка"><i class="cs__any">RAL</i>По поръчка</label></div>
        <div class="fld" data-any hidden><label for="ral">Номер на цвета по RAL</label><input class="inp" id="ral" inputmode="numeric" maxlength="4" placeholder="3005" autocomplete="off"></div></fieldset>
      <fieldset class="cs__g"><div class="cs__h">Модел</div><div class="cs__m">${M.map(([n, f], i) => `<label class="cs__p">${r('m', i)} aria-label="${n}"><img src="${S.root}lyon/${f}.jpg" alt="">${n}</label>`).join('')}</div></fieldset>
      <fieldset class="cs__g"><div class="cs__h">Ширина x височина (m)</div><div class="cs__s">${Z.map(([n], i) => `<label>${r('z', i)} aria-label="${n} m"><span>${n}</span></label>`).join('')}</div></fieldset>
      <div class="buy"><div class="price" aria-live="polite"><b data-total></b></div><button class="btn btn--wide" type="submit">Добави в количка</button></div></form></div></main>` + S.footer();
  const ral = S.$('#ral');
  function draw() {
    const any = s.c === C.length, v = ral.value.trim();
    S.$('[data-any]').hidden = !any;
    S.$('[data-c]').textContent = any ? (v ? 'RAL ' + v + ', по поръчка' : 'По поръчка') : C[s.c][0] + ', ' + C[s.c][1];
    S.$('[data-m]').textContent = M[s.m][0]; S.$('.cs__img').src = `${S.root}lyon/${M[s.m][1]}.jpg`;
    S.$('[data-total]').textContent = S.eur(Z[s.z][1] + M[s.m][2]);
  }
  root.addEventListener('input', (e) => { if (e.target.type === 'radio') { s[e.target.name] = +e.target.value; } draw(); if (e.target.name === 'c' && s.c === C.length) ral.focus(); });
  S.$('.cs').addEventListener('submit', (e) => { e.preventDefault(); if (s.c === C.length && !/^\d{4}$/.test(ral.value.trim())) { ral.focus(); return S.toast('Въведете четирите цифри на цвета по RAL'); } S.add(); });
  draw();
})();
