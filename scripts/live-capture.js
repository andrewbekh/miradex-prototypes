/* Снимок страниц miradex.bg для прототипов. Запускается в консоли браузера на miradex.bg
   (сайт закрыт от ботов, поэтому только из обычного браузера).
   PAGES = {папка: адрес}. Результат: строка 'PAGES{...}ENDPAGES', её разбирает scripts/live-save.py.
   Аналитика: убираются только её загрузчики, вызовы глушатся заглушками в ../_live/proto.js. */
async function capture(PAGES) {
  const bad = /googletagmanager|esputnik|clarity\.ms|connect\.facebook|umami|cloudflare|rocket-loader|recaptcha|doubleclick|cdn-cgi|hotjar|tiktok/i;
  const loader = /googletagmanager|esputnik|clarity|fbq\(|fbevents|umami|__CF\$|cloudflareinsights|statics\.esputnik/i;
  const out = {}, need = new Set();
  for (const [name, url] of Object.entries(PAGES)) {
    const html = await (await fetch(url)).text();
    const d = new DOMParser().parseFromString(html, 'text/html');
    const B = d.querySelector('base')?.getAttribute('href') || url;
    const A = (u) => { try { return new URL(u, B).href; } catch (e) { return u; } };
    const local = (u) => { need.add(u.slice(19).replace(/\?.*$/, '')); return '../_live/' + u.slice(19).replace(/\?.*$/, ''); };
    d.querySelectorAll('script').forEach((s) => {
      const src = s.getAttribute('src');
      if (src ? bad.test(src) : loader.test(s.textContent) && s.textContent.length < 3000) { s.remove(); return; }
      const ty = s.getAttribute('type');
      if (ty && /-text\/javascript$/.test(ty)) s.removeAttribute('type');
      if (src) { const u = A(src); s.setAttribute('src', u.startsWith('https://miradex.bg/catalog/view/') ? local(u) : u); }
    });
    d.querySelectorAll('noscript').forEach((e) => e.remove());
    d.querySelectorAll('link').forEach((l) => {
      const h = l.getAttribute('href'); if (!h) return; const u = A(h);
      if (bad.test(u)) { l.remove(); return; }
      if (l.rel === 'stylesheet' && u.startsWith('https://miradex.bg/catalog/view/')) l.setAttribute('href', local(u)); else l.setAttribute('href', u);
    });
    d.querySelector('base')?.remove();
    const at = ['src', 'href', 'data-src', 'poster', 'action', 'data-bg', 'data-background', 'data-href', 'data-image', 'data-zoom-image', 'data-thumb', 'data-video', 'data-poster'];
    const fixUrls = (t) => t.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => `url(${q}${/^data:/.test(u) ? u : A(u)}${q})`);
    d.querySelectorAll('*').forEach((e) => {
      if (e.tagName === 'SCRIPT' || e.tagName === 'LINK') return;
      for (const a of at) { const v = e.getAttribute(a); if (v && !/^(#|javascript:|tel:|mailto:|data:)/.test(v)) e.setAttribute(a, A(v)); }
      for (const a of ['srcset', 'data-srcset']) { const v = e.getAttribute(a); if (v) e.setAttribute(a, v.split(',').map((p) => { const [u, ...r] = p.trim().split(/\s+/); return [A(u), ...r].join(' '); }).join(', ')); }
      const st = e.getAttribute('style'); if (st && st.includes('url(')) e.setAttribute('style', fixUrls(st));
    });
    d.querySelectorAll('style').forEach((s) => { s.textContent = fixUrls(s.textContent); });
    const meta = d.createElement('meta'); meta.name = 'robots'; meta.content = 'noindex, nofollow'; d.head.prepend(meta);
    const stub = d.createElement('script'); stub.src = '../_live/proto.js'; d.head.prepend(stub);
    d.head.prepend(d.createComment(' Снимок ' + url + ' от ' + new Date().toISOString().slice(0, 10) + '. Загрузчики аналитики убраны, стили и скрипты сайта лежат в ../_live '));
    out[name] = '<!doctype html>\n' + d.documentElement.outerHTML;
  }
  window._NEED = [...need];
  return 'PAGES' + JSON.stringify(out) + 'ENDPAGES';
}
