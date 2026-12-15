/* Только для показа: переключатель "Было / Стало" и линейка. На сайт переносится один company.css */
(function () {
  const S = window.Shop, $$ = S.$$;
  S.$('#hdr').innerHTML = S.header(); S.$('#ftr').innerHTML = S.footer();
  let ruler = false;
  function draw() {
    $$('.gap').forEach((e) => e.remove()); if (!ruler) return;
    const put = (x, w, y1, y2) => { const h = Math.round(y2 - y1); if (h < 2) return; const d = document.createElement('div'); d.className = 'gap'; d.style.cssText = `left:${x}px;width:${w}px;top:${y1 + scrollY}px;height:${h}px`; d.innerHTML = `<b>${h}</b>`; document.body.append(d); };
    const R = (e) => e.getBoundingClientRect();
    $$('[data-gap]').forEach((e) => { const p = e.previousElementSibling; if (!p) return; const a = R(p), b = R(e); if (b.top >= a.bottom - 1) put(b.left, Math.min(b.width, 560), a.bottom, b.top); });
    $$('[data-gap-in]').forEach((e) => { const a = R(e); put(a.left, a.width, a.top, a.top + parseFloat(getComputedStyle(e).paddingTop)); });
    $$('[data-gap-info]').forEach((e) => {
      const t = R(e.parentElement.querySelector('.lead')), a = R(e), img = R(e.previousElementSibling.lastElementChild);
      put(a.left, Math.min(a.width, 560), img.top < a.top && img.left < t.right ? img.bottom : Math.max(t.bottom, img.left > a.right - 1 ? 0 : Math.min(img.bottom, a.top)), a.top);
      const li = [...e.children]; li.forEach((x, i) => { const n = li.slice(i + 1).find((y) => Math.abs(R(y).left - R(x).left) < 2); if (n) put(R(x).left, R(x).width, R(x).bottom, R(n).top); });
    });
    if (document.body.classList.contains('was')) $$('.info li').forEach((l) => { const a = R(l.children[0]), b = R(l.children[1]); put(b.left, b.width, a.bottom, b.top); });
  }
  S.$('.demo').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v) { document.body.classList.toggle('was', b.dataset.v === 'was'); $$('[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }
    else { ruler = !ruler; b.setAttribute('aria-pressed', ruler); }
    draw();
  });
  addEventListener('resize', draw); addEventListener('load', draw); document.fonts.ready.then(draw);
})();
