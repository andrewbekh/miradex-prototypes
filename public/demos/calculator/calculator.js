/* Калькулятор: заменяет форму размеров. До 5 размеров, комплект, сравнение покрытий. */
(function () {
  const S = window.Shop, box = S.$('[data-slot=form]');
  if (!box) return;
  const MAX = 5, pop = [[2, 1.5], [2, 1.18], [1.8, 1.82], [1.8, 1.5], [1.6, 1.74], [2, 1.98], [1, 1.98]];
  const f = (n) => n.toFixed(2);
  const opened = { kit: false, cov: false };
  let own = true; // первая кнопка «Ваш размер» выбрана сразу; стандартный размер выбирается кнопкой
  box.innerHTML = `<div class="calc"><h2 class="calc__title">Калкулатор</h2><div class="calc__sizes" aria-label="Често поръчвани размери"></div><div class="calc__rows" style="display:grid;gap:12px"></div>
    <button class="calc__add" type="button">+ Добави друг размер</button>
    <fieldset class="calc__ex"><legend>Добавете конструкция за ограда</legend><div class="calc__frame">${[['none', 'Без колони'], ['grey', 'Сива'], ['brown', 'Кафява']].map(([k, t]) => `<button type="button" data-frame="${k}">${t}</button>`).join('')}</div>
    <label class="calc__cover"><input type="checkbox" data-cover-on><span>Закриващи профили, за да скриете нитовете</span></label><a href="https://miradex.bg/zakrivash-profil-ograda-ss-skriti-krepezhni-elementi" target="_blank" rel="noopener">Научете повече</a><dl class="calc__kit" data-ex></dl></fieldset>
    <details data-d="kit"><summary>Какво включва комплектът</summary><dl class="calc__kit"></dl></details>
    <details data-d="cov"><summary>Сравни цената в други покрития</summary><ul class="calc__how"><li>Въведете параметрите на вашата ограда и сравнете цените в наличните покрития за този модел.</li><li>Можете да добавите избрания цвят в количката или да преминете към друг вид покритие, за да разгледате наличните цветове на този модел във всяко покритие.</li></ul><div class="calc__cov"></div></details>
    <p class="calc__all">Ако желаете да сравните всички модели, използвайте <a href="https://miradex.bg/calculator/" target="_blank" rel="noopener">основния калкулатор</a></p></div>`;
  const rowsEl = S.$('.calc__rows', box), chips = S.$('.calc__sizes', box), add = S.$('.calc__add', box);

  function rows() {
    rowsEl.innerHTML = S.rows.map((r, i) => `<div class="calc__row" data-i="${i}">
      ${S.rows.length > 1 ? `<div class="calc__rowhead">Размер ${i + 1}<button type="button" data-del>Премахни</button></div>` : ''}
      <div class="fld"><label for="w${i}">Ширина (m)</label><input class="inp" id="w${i}" data-k="w" inputmode="decimal" placeholder="0.00" value="${r.w ? f(r.w) : ''}" aria-describedby="e${i}"></div>
      <div class="fld"><label for="h${i}">Височина (m)</label><select class="inp" id="h${i}" data-k="h">${r.h ? '' : '<option value="0" selected disabled>0.00</option>'}${S.heights.map((h) => `<option value="${h}"${h === r.h ? ' selected' : ''}>${f(h)}</option>`).join('')}</select></div>
      <div class="fld"><label for="q${i}">Брой пана</label><div class="calc__qty"><button type="button" data-step="-1" aria-label="По-малко">&minus;</button><input id="q${i}" data-k="q" type="number" inputmode="numeric" min="1" max="1000" value="${r.q}"><button type="button" data-step="1" aria-label="Повече">+</button></div></div>
      <div class="calc__err" id="e${i}" style="grid-column:1/-1" role="alert" hidden></div>
      ${S.rows.length > 1 ? '<div class="calc__sum"><span></span><b></b></div>' : ''}</div>`).join('');
    sums();
  }
  function sums() {
    const p = S.product;
    S.$$('.calc__row', box).forEach((el, i) => { const r = S.rows[i], s = S.$('.calc__sum', el); if (s) { s.children[0].textContent = `${f(r.w * r.h * r.q)} m²`; s.children[1].textContent = S.eur(S.price(p, r.w, r.h) * r.q); } });
    const one = S.rows.length === 1 && S.rows[0];
    chips.innerHTML = `<button class="calc__size" type="button" data-own aria-pressed="${own}">Ваш размер</button>` + pop.map(([w, h]) => `<button class="calc__size" type="button" data-w="${w}" data-h="${h}" aria-pressed="${!own && !!one && one.w === w && one.h === h}">${f(w)} x ${f(h)}</button>`).join('');
    chips.hidden = S.rows.length > 1; add.hidden = S.rows.length >= MAX;
    const t = S.rows.reduce((a, r) => { const k = S.kit(r.w, r.h), q = r.q; a.n += k.n * q; a.lam += k.lamM * q; a.v += 2 * r.h * q; a.hz += r.w * q; a.la += k.lathM * q; a.c += k.laths * q; a.r += k.rivets * q; a.q += q; return a; }, { n: 0, lam: 0, v: 0, hz: 0, la: 0, c: 0, r: 0, q: 0 });
    const none = S.rows.some((r) => !(r.w > 0 && r.h > 0));
    S.$('[data-d=kit] .calc__kit', box).innerHTML = none ? '<div><dt>Въведете ширина и височина, за да видите комплекта</dt></div>' : [['Ламелен профил', `${t.n} бр., ${f(t.lam)} m`], ['Вертикален П профил', f(t.v) + ' m'], ['Хоризонтален П профил', f(t.hz) + ' m'], t.c && ['Поддържаща лайсна', f(t.la) + ' m'], t.c && ['Ъгъл за лайсна', t.c + ' бр.'], ['Нитове', t.r + ' бр.'], ['Самонарезни винтове', t.q * 10 + ' бр.']].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    const x = S.extras(), by = {}; S.rows.forEach((r) => { const l = S.post(r.h).l; by[l] = (by[l] || 0) + r.q + 1; });
    S.$$('[data-frame]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.frame === S.frame)); S.$('[data-cover-on]', box).checked = S.cover;
    S.$('[data-ex]', box).innerHTML = [x.frame && [`Колони 60x40x2 mm, ${S.frame === 'grey' ? 'RAL 7016' : 'RAL 8017'}<br>${Object.entries(by).map(([l, n]) => `${n} бр. по ${l} m`).join(', ')}`, '+' + S.eur(x.frame)], x.prof && [`Закриващи профили<br>${f(S.rows.reduce((a, r) => a + S.profM(r), 0))} m`, '+' + S.eur(x.prof)]].filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    const seen = {}; S.products.forEach((x) => { if (!seen[x.cover] || x.color === p.color) seen[x.cover] = x; }); seen[p.cover] = p;
    S.$('.calc__cov', box).innerHTML = Object.values(seen).sort((a, b) => a.base - b.base).map((x) => `<button type="button" data-p="${x.id}" aria-pressed="${x === p}"><span>${S.name(x)}${x.color !== p.color ? `<br><small style="color:var(--grey);font-weight:400">${x.color}</small>` : ''}</span><span>${S.eur(S.total(x))}</span></button>`).join('');
  }
  box.addEventListener('change', (e) => {
    if (e.target.matches('[data-cover-on]')) { S.cover = e.target.checked; S.emit('price'); return; }
    const k = e.target.dataset.k; if (!k) return;
    const el = e.target.closest('.calc__row'), i = +el.dataset.i, r = { ...S.rows[i] }, err = S.$('.calc__err', el);
    let v = parseFloat(String(e.target.value).replace(',', '.')); err.hidden = true;
    if (k === 'w' && String(e.target.value).trim() === '') { v = 0; e.target.value = ''; }
    else if (k === 'w') { if (!(v >= 0.4 && v <= 2.5)) { err.textContent = 'Ширината е от 0.40 до 2.50 m. За по-дълга ограда добавете пана.'; err.hidden = false; v = Math.min(2.5, Math.max(0.4, v || r.w)); } v = Math.round(v * 100) / 100; e.target.value = f(v); }
    if (k === 'q') { v = Math.min(1000, Math.max(1, Math.round(v) || 1)); e.target.value = v; }
    if (k !== 'q') own = true;
    r[k] = v; S.setRows(S.rows.map((x, j) => (j === i ? r : x)));
  });
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const el = b.closest('.calc__row');
    if (b.dataset.frame) { S.frame = b.dataset.frame; S.emit('price'); return; }
    if (b.dataset.step) { const inp = S.$('[data-k=q]', el); inp.value = Math.max(1, +inp.value + +b.dataset.step); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    if (b.dataset.own !== undefined) { own = true; S.rows = [{ w: 2, h: 1.82, q: S.rows[0].q }]; rows(); S.emit('price'); S.$('#w0', box).focus(); return; } // свой размер начинается с самого частого 2.00 x 1.82, его отдельной кнопки нет
    if (b.dataset.w) { own = false; const r = { w: +b.dataset.w, h: +b.dataset.h, q: S.rows[0].q }, x = chips.scrollLeft; S.rows = [r]; rows(); chips.scrollLeft = x; S.emit('price'); }
    if (b.dataset.del !== undefined) { S.rows = S.rows.filter((_, j) => j !== +el.dataset.i); rows(); S.emit('price'); }
    if (b === add) { S.rows = [...S.rows, { ...S.rows[S.rows.length - 1], q: 1 }]; rows(); S.emit('price'); S.$(`#w${S.rows.length - 1}`).focus(); }
    if (b.dataset.p) S.setProduct(S.products.find((p) => p.id === b.dataset.p));
  });
  S.on('price', sums); S.on('ready', rows);
})();
