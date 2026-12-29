/* Главная снята с miradex.bg (home/live.html). Место под блок акции [data-slot=promo]: сразу под первым экраном сайта.
   В режиме "Было" блока нет. */
(function () {
  const hero = document.querySelector('.home-hero'); if (!hero) return;
  const sec = document.createElement('section'); sec.className = 'section lv-home';
  sec.innerHTML = '<div class="container"><div data-slot="promo"></div></div>';
  hero.after(sec);
})();
