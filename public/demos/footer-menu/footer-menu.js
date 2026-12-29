/* ПРЕДЛОЖЕНИЕ «Футер на телефоне»: разделы футера раскрываются по нажатию */
document.addEventListener('click', (e) => {
  const t = e.target.closest('.footer__right .footer__title');
  if (!t || innerWidth > 767 || document.body.classList.contains('was')) return;
  t.parentElement.classList.toggle('fm--open');
});
