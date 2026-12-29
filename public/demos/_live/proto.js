/* Только для показа. Страница снята с miradex.bg: загрузчики аналитики убраны, их вызовы здесь ничего не делают. */
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function () {};
window.fbq = window.fbq || function () {};
window.eS = window.eS || function () {};
window.clarity = window.clarity || function () {};
window.umami = window.umami || { track: function () {} };
window.grecaptcha = window.grecaptcha || { ready: function (f) { f(); }, execute: function () { return Promise.resolve(''); } };
/* Изменения задач перестраивают часть страницы уже после запуска анимаций сайта (AOS),
   и такие блоки оставались невидимыми. Пересчитываем AOS после загрузки и когда появляются новые блоки. */
addEventListener('DOMContentLoaded', function () {
  if (!window.AOS) return;
  var t; var go = function () { clearTimeout(t); t = setTimeout(function () { AOS.refreshHard(); }, 120); };
  addEventListener('load', go); go();
  new MutationObserver(function (m) { if (m.some(function (r) { return [].some.call(r.addedNodes, function (n) { return n.nodeType === 1 && (n.matches('[data-aos]') || n.querySelector('[data-aos]')); }); })) go(); })
    .observe(document.body, { childList: true, subtree: true });
});
