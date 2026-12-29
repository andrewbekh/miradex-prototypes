/* Hörmann Lyon: цвет, модель и размер плитками вместо трёх выпадающих списков.
   Страница снята с miradex.bg (live.html). Плитки ставят значение в те же select сайта
   (option[4215] цвет, option[4217] модель, option[4216] размер), цену дальше считает код сайта.
   В режиме "Было" плитки прячутся и видны списки сайта. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const root = (document.currentScript && document.currentScript.src.replace(/color-select\/color-select\.js.*$/, '')) || '../';
  const sc = $('#input-option4215'), sm = $('#input-option4217'), sz = $('#input-option4216');
  if (!sc || !sm || !sz) return;
  const HEX = { 'RAL 7016': '#26353a', 'RAL 9005': '#0a0a0a', 'RAL 9006': '#b2b2b2', 'RAL 9007': '#7f7c77', 'RAL 9010': '#fffef9', 'RAL 7030': '#939388', 'RAL 6005': '#114232' };
  const PIC = { 'ST32': 'st32', 'ST32 fine': 'st32-fine', 'ST65': 'st65', 'ST110': 'st110' };
  const opts = (sel) => [...sel.options];
  const r = (n, o, i) => `<input type="radio" name="cs-${n}" value="${o.value}"${o.selected ? ' checked' : ''}`;
  const colors = opts(sc).map((o, i) => {
    const [k, n] = o.text.split(/\s+[–-]\s+/), hex = HEX[k];
    return hex ? `<label class="cs__t">${r('c', o, i)} aria-label="${k}, ${n}"><i style="background:${hex}"></i>${k}</label>`
      : `<label class="cs__t">${r('c', o, i)} aria-label="Специален RAL цвят по поръчка"><i class="cs__any">RAL</i>По поръчка</label>`;
  }).join('');
  const models = opts(sm).map((o, i) => `<label class="cs__p">${r('m', o, i)} aria-label="${o.text}"><img src="${root}_page/lyon/${PIC[o.text.trim()] || 'st32'}.jpg" alt="">${o.text.trim()}</label>`).join('');
  const sizes = opts(sz).map((o, i) => { const t = `${(+o.dataset.hollerWidth).toFixed(1)} x ${(+o.dataset.hollerHeight).toFixed(1)}`; return `<label>${r('z', o, i)} aria-label="${t} m"><span>${t}</span></label>`; }).join('');
  const box = document.createElement('div'); box.className = 'cs';
  box.innerHTML = `<fieldset class="cs__g"><div class="cs__h">Цвят<span data-c aria-live="polite"></span></div><div class="cs__c">${colors}</div>
      <div class="cs__fld" data-any hidden><label for="cs-ral">Номер на цвета по RAL</label><input class="form-control" id="cs-ral" inputmode="numeric" maxlength="4" placeholder="3005" autocomplete="off"></div></fieldset>
    <fieldset class="cs__g"><div class="cs__h">Модел</div><div class="cs__m">${models}</div></fieldset>
    <fieldset class="cs__g"><div class="cs__h">Ширина x височина (m)</div><div class="cs__s">${sizes}</div></fieldset>`;
  const row = sc.closest('.form-calculator__row');
  row.before(box);
  [sc, sm, sz].forEach((s) => s.closest('.form-calculator__col').classList.add('cs-off'));
  const ral = $('#cs-ral', box), any = opts(sc).find((o) => !HEX[o.text.split(/\s+[–-]\s+/)[0]]);
  function draw() {
    const o = sc.selectedOptions[0], isAny = o === any, v = ral.value.trim();
    $('[data-any]', box).hidden = !isAny;
    $('[data-c]', box).textContent = isAny ? (v ? 'RAL ' + v + ', по поръчка' : 'По поръчка') : o.text.replace(/\s+[–-]\s+/, ', ');
  }
  box.addEventListener('input', (e) => {
    const t = e.target; if (t.type === 'radio') {
      const sel = { 'cs-c': sc, 'cs-m': sm, 'cs-z': sz }[t.name];
      sel.value = t.value; sel.dispatchEvent(new Event('change', { bubbles: true })); if (window.jQuery) window.jQuery(sel).trigger('change');
      if (sel === sc && sc.selectedOptions[0] === any) ral.focus();
    }
    draw();
  });
  /* списки сайта могут поменяться и сами (в режиме "Было"): плитки за ними следуют */
  [sc, sm, sz].forEach((s, k) => s.addEventListener('change', () => { const n = ['c', 'm', 'z'][k], i = $(`[name=cs-${n}][value="${s.value}"]`, box); if (i) i.checked = true; draw(); }));
  /* специальный цвет без номера в корзину не идёт */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#button-cart')) return;
    if (!document.body.classList.contains('was') && sc.selectedOptions[0] === any && !/^\d{4}$/.test(ral.value.trim())) { e.preventDefault(); e.stopImmediatePropagation(); ral.focus(); ral.reportValidity && (ral.setCustomValidity('Въведете четирите цифри на цвета по RAL'), ral.reportValidity(), setTimeout(() => ral.setCustomValidity(''), 2000)); }
  }, true);
  draw();
})();
/* Липкая корзина, как на карточке Sigma: пока выбираете цвет, модель и размер, сверху видно выбор, цену и кнопку.
   Цену берём из блока сайта (.price-new), кнопка нажимает кнопку сайта #button-cart. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const main = $('#button-cart'), cs = $('.cs'), price = $('.price-new');
  if (!main || !cs || !price) return;
  const root = (document.currentScript && document.currentScript.src.replace(/color-select\/color-select\.js.*$/, '')) || '../';
  const PIC = { 'ST32': 'st32', 'ST32 fine': 'st32-fine', 'ST65': 'st65', 'ST110': 'st110' };
  const sc = $('#input-option4215'), sm = $('#input-option4217'), sz = $('#input-option4216');
  const bar = document.createElement('div');
  bar.className = 'cartbar cs-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Поръчка');
  bar.innerHTML = '<div class="container cartbar__in"><img alt=""><div style="min-width:0"><div class="cartbar__t"></div><div class="cartbar__p" aria-live="polite"></div></div><button class="btn" type="button">Добави</button></div>';
  document.body.append(bar);
  function draw() {
    const m = sm.selectedOptions[0].text.trim(), z = sz.selectedOptions[0], c = sc.selectedOptions[0].text.split(/\s+[–-]\s+/)[0];
    const ral = ($('#cs-ral') || {}).value, col = /^RAL \d/.test(c) ? c : ral ? 'RAL ' + ral.trim() : 'RAL по поръчка';
    $('img', bar).src = `${root}_page/lyon/${PIC[m] || 'st32'}.jpg`;
    $('.cartbar__t', bar).textContent = `${m}, ${(+z.dataset.hollerWidth).toFixed(1)} x ${(+z.dataset.hollerHeight).toFixed(1)} m, ${col}`;
    $('.cartbar__p', bar).textContent = price.textContent.trim();
  }
  /* полоса видна, когда кнопка сайта за экраном: и пока вы выбираете выше неё, и когда прокрутили ниже */
  let on = null;
  const check = () => {
    const b = main.getBoundingClientRect(), ph = (document.querySelector('.main-product__images .slider-main-product') || document.querySelector('.main-product__images')) || main, now = !document.body.classList.contains('was') && ph.getBoundingClientRect().bottom < (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 0); // как на Sigma: когда название и фото ушли под шапку
    if (now === on) return; on = now; bar.classList.toggle('on', on);
  };
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check);
  new MutationObserver(check).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(draw).observe(price, { childList: true, characterData: true, subtree: true });
  [sc, sm, sz].forEach((s) => s.addEventListener('change', () => setTimeout(draw)));
  document.addEventListener('input', (e) => { if (e.target.id === 'cs-ral') draw(); });
  bar.querySelector('.btn').addEventListener('click', () => main.click());
  draw(); check();
})();
