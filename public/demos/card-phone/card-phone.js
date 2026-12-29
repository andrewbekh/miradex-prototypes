/* ПРЕДЛОЖЕНИЕ «Телефон: карточка товара» (card-phone). Готовит текст для карточки сайта (.product),
   показ решает card-phone.css: только на телефоне и только в режиме «Стало».
   1. «Пано за ограда» одинаково у всех карточек: заворачиваем в .cp-pre, чтобы спрятать.
   2. Покрытие «Mat Double | 0.50 mm» переносим в метку на фото (.cp-tag), старый текст метки в .cp-old. */
(function () {
  const run = () => document.querySelectorAll('.product .templatedvfg1:not([data-cp])').forEach((box) => {
    box.dataset.cp = 1;
    const card = box.closest('.product');
    const t = box.querySelector('.product__title');
    const m = t && t.textContent.trim().match(/^(Пано за \S+)\s+(.+)$/);
    if (m) { const pre = document.createElement('span'); pre.className = 'cp-pre'; pre.textContent = m[1] + ' '; t.textContent = m[2]; t.prepend(pre); }
    const tag = box.querySelector('.product__tag');
    if (!tag || !tag.textContent.trim()) return;
    let st = card.querySelector('.sticker-bottom');
    if (st) {
      [...st.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).forEach((n) => { const s = document.createElement('span'); s.className = 'cp-old'; s.textContent = n.textContent.trim(); n.replaceWith(s); });
    } else {
      const img = card.querySelector('.product__image');
      if (!img) return;
      st = document.createElement('div'); st.className = 'sticker-bottom product__category_label cp-new'; img.append(st);
    }
    const s = document.createElement('span'); s.className = 'cp-tag'; s.textContent = tag.textContent.trim().replace(/\s*\|\s*/, ', '); st.append(s);
  });
  const go = () => { run(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', go) : go();
})();
