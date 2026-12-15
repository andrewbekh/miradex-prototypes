/* Декорации: форма Terra Pro как на сайте. Переносится только первая часть form-spacing.css */
(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  const f = (t, v, dis) => `<div class="form-calculator__col"><div class="form-label-wrapper"><label class="form-label" for="t${v[0]}">${t}</label></div><input class="inp" id="t${v[0]}" inputmode="decimal" value="${v[1]}"${dis ? ' disabled' : ''}></div>`;
  root.innerHTML = window.Ruler.strip + S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Каталог</span><span>Ранчо</span><span>Terra Pro</span></nav>
    <h1 class="pd__title">Пано за ограда Terra Pro, <em>Орех гланц</em></h1><p class="pd__cover">Wood, 0.40 mm</p>
    <div class="pd__grid"><img class="fs__img" src="${S.root}terra/01.jpg" alt="Terra Pro, орех гланц">
    <div><div class="fs"><div class="title">Въведете вашите индивидуални размери</div><div class="form-calculator__row">
      ${f('Ширина на паното (m)', [1, '2.0'])}${f('Желана височина (m)', [2, '1.54'])}${f('Реална височина (m)', [3, '1.54'], 1)}${f('Разстояние м/у ламели (cm)', [4, '2'])}${f('Разстояние от основата (cm)', [5, '2'])}${f('Брой пана (бр.)', [6, '1'])}</div>
      <div class="fs__sw"><label><input type="radio" name="k" checked>Без колони</label><label><input type="radio" name="k">Сива конструкция</label><label><input type="radio" name="k">Кафява конструкция</label></div></div></div></div></main>` + S.footer();
  window.Ruler.init(() => { const c = S.$$('.form-calculator__col'), R = (e) => e.getBoundingClientRect(); return c.flatMap((x, i) => { const n = c.slice(i + 1).find((y) => Math.abs(R(y).left - R(x).left) < 2); return n ? [[R(x).left, R(x).width, R(x).bottom, R(n).top]] : []; }); });
})();
