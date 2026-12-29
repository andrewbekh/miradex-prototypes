(function () {
  'use strict';
  var rows = document.querySelectorAll('[data-category-tiles]');
  rows.forEach(function (row) {
    if (row.dataset.ready) return;
    row.dataset.ready = '1';
    var viewport = row.querySelector('.category-tiles__viewport');
    var track = row.querySelector('.category-tiles__track');
    var controls = row.querySelector('.category-tiles__controls');
    var prev = row.querySelector('.category-tiles__prev');
    var next = row.querySelector('.category-tiles__next');
    function update() {
      var max = viewport.scrollWidth - viewport.clientWidth;
      controls.hidden = max < 2;
      prev.disabled = viewport.scrollLeft < 2;
      next.disabled = viewport.scrollLeft >= max - 2;
    }
    function move(direction) {
      var tile = track.firstElementChild;
      if (!tile) return;
      var step = tile.offsetWidth + parseFloat(getComputedStyle(track).gap);
      var max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      var target = Math.max(0, Math.min(max, viewport.scrollLeft + direction * step));
      if (direction > 0 && max - target < 2) target = max;
      if (direction < 0 && target < 2) target = 0;
      viewport.scrollTo({left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
    }
    prev.addEventListener('click', function () { move(-1); });
    next.addEventListener('click', function () { move(1); });
    viewport.addEventListener('scroll', update, {passive: true});
    // Touch keeps the browser's native scrolling. Mouse/pen can drag the same row.
    var pointer = null;
    var dragged = false;
    viewport.addEventListener('pointerdown', function (event) {
      dragged = false;
      if (event.pointerType === 'touch' || event.button !== 0) return;
      pointer = {id: event.pointerId, x: event.clientX, left: viewport.scrollLeft};
    });
    viewport.addEventListener('pointermove', function (event) {
      if (!pointer || pointer.id !== event.pointerId) return;
      var delta = event.clientX - pointer.x;
      if (!dragged && Math.abs(delta) < 6) return;
      if (!dragged) {
        dragged = true;
        if (viewport.setPointerCapture) viewport.setPointerCapture(event.pointerId);
        viewport.classList.add('is-dragging');
      }
      event.preventDefault();
      viewport.scrollLeft = pointer.left - delta;
    });
    function endDrag(event) {
      if (!pointer || pointer.id !== event.pointerId) return;
      pointer = null;
      viewport.classList.remove('is-dragging');
      if (viewport.hasPointerCapture && viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
      update();
    }
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('dragstart', function (event) { event.preventDefault(); });
    viewport.addEventListener('click', function (event) {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
      dragged = false;
    }, true);
    if (window.ResizeObserver) new ResizeObserver(update).observe(viewport);
    else window.addEventListener('resize', update);
    update();
  });
  if (window.__categoryTilesHint) return;
  window.__categoryTilesHint = true;
  if (!matchMedia('(max-width: 767px)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hintKey = 'categoryTilesHintV2:' + window.location.pathname.replace(/\/+$/, '');
  try { if (localStorage.getItem(hintKey + ':done')) return; } catch (e) {}
  if (!window.IntersectionObserver) return;
  var done = false;
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var row = entry.target;
      var viewport = row.querySelector('.category-tiles__viewport');
      if (done || !entry.isIntersecting || row.querySelectorAll('.category-tile').length < 3 || viewport.scrollWidth <= viewport.clientWidth) return;
      done = true;
      observer.disconnect();
      var track = row.querySelector('.category-tiles__track');
      function stop() { track.classList.remove('is-hinting'); }
      function remember() { stop(); try { localStorage.setItem(hintKey + ':done', '1'); } catch (e) {} }
      viewport.addEventListener('pointerdown', stop, {once: true, passive: true});
      viewport.addEventListener('scroll', remember, {once: true, passive: true});
      track.addEventListener('animationend', stop, {once: true});
      track.classList.add('is-hinting');
      var count = 0;
      try { count = Number(localStorage.getItem(hintKey + ':views') || 0) + 1; localStorage.setItem(hintKey + ':views', String(count)); if (count >= 3) localStorage.setItem(hintKey + ':done', '1'); } catch (e) {}
    });
  }, {threshold: .6});
  rows.forEach(function (row) { observer.observe(row); });
}());
