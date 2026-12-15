/* Видео: второй слайд галереи плюс блок в разделе "Монтаж". YouTube грузится только после нажатия.
   Миниатюра с play сразу запускает видео. Если до слайда долистали, на нём стоп кадр и play. */
(function () {
  const S = window.Shop;
  if (!S.gallery) return;
  const vids = [['acPhQIxzZyA', 'Ръководство за монтаж на ограда Sigma'], ['LCffV7xo6Vk', 'Инструкция за монтаж на ограда Sigma']];
  const tpl = ([id, t]) => `<button class="vid" type="button" data-yt="${id}" data-t="${t}" aria-label="Пусни видео: ${t}"><img src="${S.root}img/yt-${id}.jpg" alt=""><span class="play">${S.ic.play}</span><span class="vid__t">${t}</span></button>`;
  const stop = (root) => S.$$('.vid[data-on]', root).forEach((v) => { const d = document.createElement('div'); d.innerHTML = tpl([v.dataset.yt, v.dataset.t]); if (v.closest('.gal')) d.querySelector('.vid__t').remove(); v.replaceWith(d.firstChild); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button.vid'); if (b) start(b);
  });
  function start(b) {
    stop(document); // одновременно играет одно видео
    const d = document.createElement('div'); d.className = 'vid'; d.dataset.on = 1; d.dataset.yt = b.dataset.yt; d.dataset.t = b.dataset.t;
    d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&playsinline=1&rel=0" title="${b.dataset.t}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    b.replaceWith(d);
  }
  S.on('gallery', () => {
    const s = document.createElement('div'); s.className = 'gal__slide'; s.innerHTML = tpl(vids[0]); s.querySelector('.vid__t').remove(); // в галерее только кадр и play
    S.gallery.track.children[0].after(s);
    const t = document.createElement('button'); t.className = 'gal__thumb'; t.type = 'button'; t.setAttribute('aria-label', 'Пусни видео: ' + vids[0][1]);
    t.innerHTML = `<img src="${S.root}img/yt-${vids[0][0]}.jpg" alt=""><span class="play">${S.ic.play}</span>`;
    t.addEventListener('click', (e) => {
      e.stopPropagation(); // без плавной прокрутки: сразу на слайд и играть
      S.gallery.go(1, false); const b = s.querySelector('button.vid'); if (b) start(b);
    });
    S.gallery.thumbs.children[0].after(t);
  });
  S.on('slide', (i) => { if (i !== 1) stop(S.gallery.track); });
  S.$('[data-slot=video]').innerHTML = `<div class="vids">${vids.map((v) => `<div>${tpl(v)}</div>`).join('')}</div>`;
})();
