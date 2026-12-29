/* ПРЕДЛОЖЕНИЕ «Подсказка калькулятора: список свёрнут». Длинный список возможностей калькулятора прячем в раскрывашку,
   пункты с номерами вровень с абзацем, название пункта отдельной строкой, описание под ним */
document.addEventListener('DOMContentLoaded', () => {
  for (const desc of document.querySelectorAll('.main-product__help .description')) {
    const p = desc.querySelector('p'), ul = desc.querySelector('ul'); if (!p || !ul || desc.nextElementSibling?.classList.contains('hl')) continue;
    const box = document.createElement('details'); box.className = 'hl';
    const items = [...ul.children].map((li) => { const b = li.querySelector('b'); const t = b ? b.textContent.trim().replace(/:$/, '') : ''; const rest = li.textContent.replace(b ? b.textContent : '', '').trim(); return `<li><b>${t}</b><span>${rest}</span></li>`; }).join('');
    box.innerHTML = `<summary>${p.textContent.trim().replace(/:$/, '')}</summary><ol>${items}</ol>`;
    desc.after(box);
  }
});
