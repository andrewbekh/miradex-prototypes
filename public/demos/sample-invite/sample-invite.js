/* ПРЕДЛОЖЕНИЕ «Мостра: приглашение вместо второй кнопки». Кнопка сайта «Поръчай безплатна мостра» стоит над «Добави в количка»
   и выглядит как вторая главная кнопка. Ставим под покупкой спокойную строку с понятным приглашением. Ссылка открывает то же окно сайта */
document.addEventListener('DOMContentLoaded', () => {
  const site = document.querySelector('.popupsamplebtn'), btns = site && site.closest('.main-product__btns');
  if (!btns) return;
  const box = document.createElement('div'); box.className = 'si';
  box.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.667" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 13.333V6.666a1.667 1.667 0 0 0-.833-1.441L10.833 1.89a1.666 1.666 0 0 0-1.666 0L3.333 5.225A1.667 1.667 0 0 0 2.5 6.666v6.667a1.667 1.667 0 0 0 .833 1.442l5.834 3.333a1.666 1.666 0 0 0 1.666 0l5.834-3.333a1.667 1.667 0 0 0 .833-1.442Z"/><path d="M2.725 5.8 10 10.008 17.275 5.8M10 18.4V10"/></svg>
    <p>Не сте сигурни за цвета? Изпращаме мостра безплатно, за да го видите на живо. <a href="#">Заявете мостра</a></p>`;
  btns.after(box);
  // клик: мостра добавлена в корзину, строка меняется на подтверждение, «Отмени» возвращает приглашение
  const ask = box.innerHTML, color = (document.querySelector('.main-product__title h1 span')?.textContent || '').trim();
  const done = `<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.667" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="8.333"/><path d="m6.667 10 2.5 2.5 4.166-5"/></svg>
    <p>Добавихме безплатна мостра${color ? ` „${color}“` : ''} в количката. <a href="#">Отмени</a></p>`;
  box.addEventListener('click', (e) => {
    if (!e.target.closest('a')) return; e.preventDefault();
    const on = !box.classList.contains('si--done');
    box.classList.toggle('si--done', on); box.innerHTML = on ? done : ask;
    box.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 250, easing: 'ease-out' });
  });
});
