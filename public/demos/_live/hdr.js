/* Только для показа: --hdr это высота шапки сайта, которая сейчас прилипла сверху (на телефоне .header-mobile, на компьютере .header-main).
   Под неё встают липкие полосы изменений: якоря, корзина, фильтры каталога. */
(function () {
  const pick = () => ['.header-mobile', '.header-main'].map((q) => document.querySelector(q)).find((h) => h && h.offsetParent && h.offsetHeight < 200 && /sticky|fixed/.test(getComputedStyle(h).position));
  let last = -1;
  const set = () => { const h = pick(), v = h ? Math.max(0, Math.round(h.getBoundingClientRect().bottom)) : 0; if (v !== last) { last = v; document.documentElement.style.setProperty('--hdr', v + 'px'); } };
  addEventListener('scroll', set, { passive: true }); addEventListener('resize', set); addEventListener('load', set); set();
})();
