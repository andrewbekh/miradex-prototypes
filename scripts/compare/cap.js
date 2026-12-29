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

(async()=>{const P={"catalog": "https://miradex.bg/sigma/", "color-select": "https://miradex.bg/avtomatichna-plazgashta-vrata-lyon/", "company": "https://miradex.bg/company/", "fence-types": "https://miradex.bg/vidove-ogradi/", "form-spacing": "https://miradex.bg/pano-za-ograda-terra-oreh-glanc-040/", "home": "https://miradex.bg/", "product-card": "https://miradex.bg/pano-za-ograda-sigma-grafitno-sivo-ral7024-05/", "promo-page": "https://miradex.bg/specials/"};const r=await capture(P);const V={};for(const f of ["catalog/view/javascript/common.js", "catalog/view/javascript/holler-pricing.js", "catalog/view/javascript/jquery/jquery.inputmask.bundle.min.js", "catalog/view/theme/qweb/css/bootstrap.min.css", "catalog/view/theme/qweb/css/fence-extras.css", "catalog/view/theme/qweb/css/home-refresh.css", "catalog/view/theme/qweb/css/category-tiles.css", "catalog/view/theme/qweb/css/custom.css", "catalog/view/theme/qweb/css/sena-presentation.css", "catalog/view/theme/qweb/css/home-hero.css", "catalog/view/theme/qweb/css/style.css", "catalog/view/theme/qweb/css/site-search.css", "catalog/view/theme/qweb/js/rtop.videoPlayer.1.0.2.js", "catalog/view/theme/qweb/js/jquery.validate.min.js", "catalog/view/theme/qweb/js/sena-calculator.js", "catalog/view/theme/qweb/js/countries.js", "catalog/view/theme/qweb/js/jquery-3.6.0.min.js", "catalog/view/theme/qweb/js/jquery.psgTimer.js", "catalog/view/theme/qweb/js/tippy-bundle.iife.min.js", "catalog/view/theme/qweb/js/swiper-bundle.min.js", "catalog/view/theme/qweb/js/bootstrap.bundle.min.js", "catalog/view/theme/qweb/js/custom.js", "catalog/view/theme/qweb/js/simplebar.min.js", "catalog/view/theme/qweb/js/jquery.fancybox.min.js", "catalog/view/theme/qweb/js/jquery-migrate-1.4.1.min.js", "catalog/view/theme/qweb/js/fence-extras.js", "catalog/view/theme/qweb/js/category-tiles.js", "catalog/view/theme/qweb/js/site-search.js", "catalog/view/theme/qweb/js/aos.js", "catalog/view/theme/qweb/js/popper.min.js", "catalog/view/theme/qweb/js/jquery.selectric.js"]){try{const x=await fetch('/'+f);V[f]=x.status==200?await x.text():'ERR'+x.status}catch(e){V[f]='ERR'}}
const b=JSON.stringify({pages:r,need:window._NEED,vendor:V});const f=document.createElement('form');f.method='POST';f.enctype='text/plain';f.action='http://127.0.0.1:4499/?n=capture';const t=document.createElement('textarea');t.name='J';t.value=b;f.append(t);document.body.append(f);setTimeout(()=>f.submit(),50);return 'sent '+b.length+' need '+window._NEED.length})()