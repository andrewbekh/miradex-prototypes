/* Только для показа: полоса "Было / Стало" и линейка отступов. На сайт не переносится.
   Ruler.init(() => [[x, ширина, y1, y2], ...]) рисует красные плашки с размером в px. */
window.Ruler = {
  strip: '<div class="demo" role="group" aria-label="Вид"><button type="button" data-v="was" aria-pressed="false">Было</button><button type="button" data-v="now" aria-pressed="true">Стало</button><button type="button" data-ruler aria-pressed="false">Показать отступы</button></div>',
  init(gaps) {
    const st = document.createElement('style'); st.textContent = ".gap{position:absolute;z-index:20;background:rgb(209 88 79/.22);pointer-events:none}.gap b{position:absolute;right:4px;top:50%;transform:translateY(-50%);background:#fff;color:#8f2d26;border-radius:3px;padding:2px 4px;font:500 12px/1 'CoFo Sans',Arial,sans-serif}"; document.head.append(st);
    let on = false; const all = (s) => [...document.querySelectorAll(s)];
    const draw = () => { all('.gap').forEach((e) => e.remove()); if (on) gaps().forEach(([x, w, a, b]) => { const h = Math.round(b - a); if (h < 0 || !w) return; const d = document.createElement('div'); d.className = 'gap'; d.style.cssText = `left:${x}px;width:${w}px;top:${a + scrollY}px;height:${Math.max(h, 1)}px`; d.innerHTML = `<b>${h}</b>`; document.body.append(d); }); };
    document.querySelector('.demo').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) { document.body.classList.toggle('was', b.dataset.v === 'was'); all('[data-v]').forEach((x) => x.setAttribute('aria-pressed', x === b)); } else { on = !on; b.setAttribute('aria-pressed', on); } draw(); });
    addEventListener('resize', draw); addEventListener('load', draw); document.addEventListener('toggle', draw, true); document.fonts.ready.then(draw);
  }
};
