/* ПРЕДЛОЖЕНИЕ «Документы плитками». Четыре синие кнопки во всю ширину стоят столбиком и спорят с покупкой.
   Делаем квадратные плитки 2 на 2: значок (видео или PDF), подпись, стрелка. Ссылки сайта те же */
document.addEventListener('DOMContentLoaded', () => {
  const box = document.querySelector('.buttonslink1234');
  if (!box) return;
  box.classList.add('dt');
  const play = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5 3.5-5 3.5z"/></svg>';
  const pdf = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8z"/><path d="M14 2.5V8h5.5M8.5 13h7M8.5 17h5"/></svg>';
  box.querySelectorAll('a').forEach((a) => {
    const t = a.textContent.trim(), ic = document.createElement('span');
    ic.className = 'dt__ic'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = /^Видео/.test(t) ? play : pdf;
    a.prepend(ic);
  });
});
