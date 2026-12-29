(async (N) => {
  const sl = (t) => new Promise((r) => setTimeout(r, t));
  for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await sl(50); }
  scrollTo(0, 0); await sl(600);
  const P = ['font-family','font-size','font-weight','line-height','letter-spacing','color','background-color','background-image','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-right','margin-bottom','margin-left','border-top-width','border-top-color','border-bottom-width','border-left-width','border-radius','text-transform','display','gap','box-shadow','font-feature-settings','text-align','opacity','position','top','z-index'];
  const skip = /active|show|open|lazy|loaded|selected|hover|visible|fixed|sticky|current|aos|animate|init|ready|swiper-slide-(next|prev|duplicate|visible)/;
  const seen = {}, out = {};
  const key = (e) => { const p = []; for (let n = e; n && n !== document.body; n = n.parentElement) { let s = n.tagName.toLowerCase(); const c = [...n.classList].filter((c) => !skip.test(c)).sort(); if (c.length) s += '.' + c.join('.'); p.unshift(s); } return p.join('>'); };
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    if (/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|BR|TEMPLATE)$/.test(e.tagName)) continue;
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden') continue;
    let k = key(e); seen[k] = (seen[k] || 0) + 1; k += '|' + seen[k];
    const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
    const v = { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), t: own.slice(0, 50) };
    for (const p of P) v[p] = cs.getPropertyValue(p);
    out[k] = v;
  }
  const body = JSON.stringify({ url: location.href, w: innerWidth, els: out });
  try { await fetch('http://127.0.0.1:4499/?n=' + N, { method: 'POST', body }); }
  catch (err) { const f = document.createElement('form'); f.method = 'POST'; f.enctype = 'text/plain'; f.action = 'http://127.0.0.1:4499/?n=' + N; const t = document.createElement('textarea'); t.name = 'J'; t.value = body; f.append(t); document.body.append(f); setTimeout(() => f.submit(), 50); return 'form ' + N + ' ' + Object.keys(out).length; }
  return N + ' ' + Object.keys(out).length;
})
