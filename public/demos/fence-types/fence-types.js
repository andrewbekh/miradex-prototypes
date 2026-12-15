(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  /* id разделов те же, что на сайте: /vidove-ogradi/#79 */
  const M = [
    [79, 'Atlas', 'atlas', 'Хоризонтални метални ламели, разположени една върху друга. Осигуряват пълно уединение, а разстоянията между тях пазят добрата вентилация и благоприятния микроклимат за растенията в двора.',
      [['cover', 'Покритие', 'Различни покрития, еднолицеви или двулицеви. Хоризонталните профили са разпределени равномерно и изглеждат спретнато от двете страни.'], ['height', 'Височина на паното', 'От 0.745 m (7 ламелни профила) до 3.145 m, на стъпки от 10 cm. Височината на профила преди монтаж е 11.2 cm.'], ['step', 'Разстояние за монтаж', 'Стандартно 10 cm. Можете да го промените според предпочитанията си.'], ['width', 'Ширина на паното', 'От 0.40 m до 2.50 m, с корекция на всеки 1 cm. Дълбочината на паното е 35 mm.']]],
    [69, 'Sigma', 'sigma', 'Плътни хоризонтални ламели, през които не се вижда, но въздухът минава свободно. Подходяща за двор, в който искате уединение и здрави растения.',
      [['cover', 'Покритие', 'Еднолицеви и двулицеви покрития. Ламелите са разпределени равномерно и изглеждат спретнато от двете страни.'], ['height', 'Височина на паното', 'От 0.78 m (9 ламели) до 3.10 m, на стъпки от 8 cm.'], ['width', 'Ширина на паното', 'От 0.40 m до 2.50 m, с корекция на всеки 1 cm. Дълбочината е 56 mm.'], ['step', 'Разстояние за монтаж', 'Ламелите се монтират на 8 cm една от друга.']]],
    [155, 'Piramida', 'piramida', 'Симетричен модел с пълна непрозрачност и отлична вентилация. Изглежда еднакво и от двора, и от улицата.',
      [['sym', 'Симетрия', 'Изглежда еднакво отвътре и отвън. Цветът е един и същ от двете страни, независимо от покритието.'], ['height', 'Височина на паното', 'От 0.775 m (11 ламели) до 3.050 m, на стъпки от 6.5 cm.'], ['width', 'Ширина на паното', 'От 0.40 m до 2.50 m, с корекция на всеки 1 cm. Дълбочината е 93 mm.'], ['step', 'Разстояние за монтаж', 'Ламелите се монтират през 6.5 cm.']]]
  ];
  root.innerHTML = window.Ruler.strip + S.header() + `<main class="wrap"><nav class="crumbs" aria-label="Път"><span>Начало</span><span>Видовете огради</span></nav>
    ${M.map(([id, n, k, t, l]) => `<section class="ft" id="${id}"><h2>Ограда ${n}</h2><p class="ft__t">${t}</p><img class="ft__img" src="${S.root}types/${k}-scheme.jpg" width="542" height="707" alt="Схема на пано ${n} с размери">
      <details class="ft__i"><summary>Разберете повече</summary><ul class="ft__l">${l.map(([i, h, p]) => `<li><span class="ic"><img src="${S.root}types/${i}.svg" width="24" height="24" alt=""></span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></details></section>`).join('')}</main>` + S.footer();
  /* на компьютере пункты всегда раскрыты, на телефоне под кнопкой, как сейчас */
  const mq = matchMedia('(min-width:960px)'), set = () => S.$$('.ft__i').forEach((d) => { d.open = mq.matches; }); mq.addEventListener('change', set); set();
  window.Ruler.init(() => S.$$('.ft').flatMap((s, n) => {
    const R = (e) => e.getBoundingClientRect(), g = [], h = R(s.querySelector('h2')), t = R(s.querySelector('.ft__t')), m = R(s.querySelector('.ft__img')), d = R(s.querySelector('.ft__i')), li = [...s.querySelectorAll('.ft__l li')];
    if (n) g.push([h.left, h.width, R(s).top, h.top]);
    g.push([t.left, t.width, h.bottom, t.top]); const up = m.width && m.left < t.right ? m.bottom : t.bottom; if (up !== t.bottom) g.push([m.left, m.width, t.bottom, m.top]); g.push([d.left, Math.min(d.width, t.width), up, d.top]);
    if (s.querySelector(".ft__i").open) li.forEach((x, i) => { const y = li.slice(i + 1).find((z) => Math.abs(R(z).left - R(x).left) < 2); if (y) g.push([R(x).left, R(x).width, R(x).bottom, R(y).top]); });
    return g;
  }));
})();
