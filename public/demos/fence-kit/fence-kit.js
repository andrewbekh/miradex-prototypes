/* ПРЕДЛОЖЕНИЕ «Комплект за оградата» (идея Бекха): колонны, основа «Пълдин» и закрывающие профили одной строкой под ценой.
   Нажал строку, открылась шторка: в каждом пункте один вариант, количество колонн считается по калькулятору.
   Внизу шторки одна кнопка кладёт в корзину пана и весь комплект. Конструкция и профили из калькулятора переехали сюда. */
(() => {
  const init = () => {
    const S = window.Shop, C = window.CARDS;
    const btns = document.querySelector('.main-product__btns');
    if (!S || !C || !btns || document.querySelector('.kit-row')) return;
    const num = (s) => parseFloat(s) || 0;
    const img = (u) => (u[0] === '@' ? S.img(u.slice(1)) : '/demos/_img/cache/catalog/' + u);
    const eur = (n) => n.toFixed(2) + ' €';
    const f2 = (n) => n.toFixed(2);

    /* колонны: один вариант */
    const posts = [
      { k: 'none', t: 'Без колони', s: 'Имате колони или ще ги купите отделно' },
      { k: 'zinc', c: C[0], t: 'Поцинкована 60x40', s: 'С планка и капачка' },
      { k: 'zinc100', c: C[1], t: 'Поцинкована 100x40', s: 'С планка и капачка' },
      { k: 'grey', c: C[2], t: 'Сива', s: 'RAL 7016, с капачка' },
      { k: 'brown', c: C[3], t: 'Кафява', s: 'RAL 8017, с капачка' },
    ].map((p) => ({ ...p, p: p.c ? num(p.c[5]) : 0 }));
    /* основа «Пълдин»: цвета, у каждого блокче и капак */
    const base = {};
    C.forEach((c) => { if (!/Пълдин/.test(c[3])) return; const k = c[2] || c[4]; base[k] = base[k] || { k, color: c[4] }; base[k][/^Капак/.test(c[3]) ? 'cap' : 'block'] = { p: num(c[5]), old: num(c[6]), img: img(c[8]) }; });
    const bases = Object.values(base).filter((b) => b.block && b.cap);

    const K = S.kitx = { post: 'none', postQ: null, base: bases[0]?.k, blocks: 0, caps: 0, cover: !!S.cover };
    const autoQ = () => S.rows.reduce((s, r) => s + (r.w > 0 && r.h > 0 ? r.q + 1 : 0), 0);
    const panels = () => S.rows.reduce((s, r) => s + (r.w > 0 && r.h > 0 ? r.q : 0), 0);
    const postQ = () => (K.post === 'none' ? 0 : K.postQ ?? autoQ());
    const profM = () => S.rows.reduce((a, r) => a + S.profM(r), 0);
    const parts = () => {
      const pp = posts.find((p) => p.k === K.post), b = base[K.base];
      return {
        post: pp.p * postQ(),
        base: b ? b.block.p * K.blocks + b.cap.p * K.caps : 0,
        prof: K.cover ? Math.round(profM() * 249) / 100 : 0,
      };
    };
    /* цена страницы считает комплект вместо конструкции калькулятора */
    S.frame = 'none';
    S.extras = () => { const x = parts(); return { frame: x.post + x.base, prof: x.prof }; };
    S.extra = () => { const x = parts(); return x.post + x.base + x.prof; };
    const count = () => postQ() + K.blocks + K.caps + (K.cover ? 1 : 0);

    /* строка под ценой */
    const row = document.createElement('button');
    row.type = 'button'; row.className = 'kit-row';
    row.innerHTML = '<span class="kit-row__ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V8l3-4 3 4v13M14 21V8l3-4 3 4v13M4 12h16M4 17h16"/></svg></span><span class="kit-row__t"><b>Комплект за оградата</b><small></small></span><span class="kit-row__p"></span><span class="kit-row__ch" aria-hidden="true"></span>';
    btns.before(row);

    /* шторка */
    const sh = document.createElement('div');
    sh.className = 'kit'; sh.hidden = true;
    sh.innerHTML = `<div class="kit__bg" data-close></div><div class="kit__p" role="dialog" aria-modal="true" aria-labelledby="kit-h">
      <div class="kit__head"><h2 id="kit-h">Комплект за оградата</h2><button type="button" class="kit__x" data-close aria-label="Затвори">×</button></div>
      <div class="kit__body">
        <section class="kit__sec" id="kit-posts"><div class="kit__st"><b>Колони</b><small data-rec></small></div>
          <div class="kit__opts">${posts.map((p) => `<label class="kit__opt"><input type="radio" name="kit-post" value="${p.k}">${p.c ? `<img src="${img(p.c[8])}" alt="">` : '<span class="kit__no"></span>'}<span class="kit__ot"><b>${p.t}</b><small>${p.s}</small></span><span class="kit__op">${p.p ? eur(p.p) + '<small> / бр.</small>' : ''}</span></label>`).join('')}</div>
          <div class="kit__line" data-pl><span>Брой колони</span><div class="kit__q" data-q="postQ"><button type="button" data-d="-1" aria-label="По-малко">−</button><input type="number" inputmode="numeric" min="0" aria-label="Брой колони"><button type="button" data-d="1" aria-label="Повече">+</button></div><b data-sum="post"></b></div>
        </section>
        <section class="kit__sec" id="kit-base"><div class="kit__st"><b>Основа от блокчета Пълдин</b><small>По избор</small></div>
          <div class="kit__chips">${bases.map((b) => `<label class="kit__chip"><input type="radio" name="kit-base" value="${b.k}"><img src="${b.block.img}" alt=""><span>${b.k}</span></label>`).join('')}</div>
          <div class="kit__line"><span>Блокче <small data-bp></small></span><div class="kit__q" data-q="blocks"><button type="button" data-d="-1" aria-label="По-малко">−</button><input type="number" inputmode="numeric" min="0" aria-label="Брой блокчета"><button type="button" data-d="1" aria-label="Повече">+</button></div><b data-sum="blocks"></b></div>
          <div class="kit__line"><span>Капак <small data-cp></small></span><div class="kit__q" data-q="caps"><button type="button" data-d="-1" aria-label="По-малко">−</button><input type="number" inputmode="numeric" min="0" aria-label="Брой капаци"><button type="button" data-d="1" aria-label="Повече">+</button></div><b data-sum="caps"></b></div>
        </section>
        <section class="kit__sec"><label class="kit__cover"><input type="checkbox" data-cover><span class="kit__ot"><b>Закриващи профили</b><small data-pm></small></span><b data-sum="prof"></b></label></section>
      </div>
      <div class="kit__foot"><div class="kit__tot"><span data-tl></span><b data-tv></b></div><button type="button" class="btn kit__buy" data-kitbuy></button></div>
    </div>`;
    document.body.append(sh);
    const $ = (s) => sh.querySelector(s);

    const draw = () => {
      const x = parts(), n = panels(), q = postQ(), b = base[K.base];
      sh.querySelectorAll('[name=kit-post]').forEach((r) => { r.checked = r.value === K.post; });
      sh.querySelectorAll('[name=kit-base]').forEach((r) => { r.checked = r.value === K.base; });
      $('[data-rec]').textContent = n ? `Препоръчваме ${autoQ()} бр. за ${n} ${n === 1 ? 'пано' : 'пана'}: по една на всеки край` : 'Въведете размерите в калкулатора';
      $('[data-pl]').hidden = K.post === 'none';
      $('[data-q=postQ] input').value = q; $('[data-q=blocks] input').value = K.blocks; $('[data-q=caps] input').value = K.caps;
      $('[data-bp]').textContent = b ? eur(b.block.p) + ' / бр.' : ''; $('[data-cp]').textContent = b ? eur(b.cap.p) + ' / бр.' : '';
      $('[data-sum=post]').textContent = q ? eur(x.post) : '';
      $('[data-sum=blocks]').textContent = b && K.blocks ? eur(b.block.p * K.blocks) : '';
      $('[data-sum=caps]').textContent = b && K.caps ? eur(b.cap.p * K.caps) : '';
      $('[data-cover]').checked = K.cover; $('[data-pm]').textContent = `Скриват нитовете, ${f2(profM())} m`;
      $('[data-sum=prof]').textContent = K.cover ? eur(x.prof) : '';
      const kit = x.post + x.base + x.prof, all = S.total();
      $('[data-tl]').textContent = `Пана ${eur(all - kit)}${kit ? ' + комплект ' + eur(kit) : ''}`;
      $('[data-tv]').textContent = eur(all);
      $('[data-kitbuy]').textContent = `Добави в количката  ${eur(all)}`;
      /* строка под ценой */
      const bits = [q && `${q} ${q === 1 ? 'колона' : 'колони'}`, K.blocks + K.caps && 'основа Пълдин', K.cover && 'закриващи профили'].filter(Boolean);
      row.querySelector('small').textContent = bits.length ? bits.join(', ') : 'Колони, основа и профили към вашата ограда';
      row.querySelector('.kit-row__p').textContent = kit ? '+' + eur(kit) : 'Добави';
      row.classList.toggle('kit-row--on', !!kit);
    };
    const set = (fn) => { fn(); S.emit('price'); };
    const open = (sec) => { sh.hidden = false; document.documentElement.classList.add('kit-open'); requestAnimationFrame(() => sh.classList.add('on')); if (sec) $(sec)?.scrollIntoView({ block: 'start' }); $('.kit__x').focus({ preventScroll: true }); };
    const close = () => { sh.classList.remove('on'); document.documentElement.classList.remove('kit-open'); setTimeout(() => { sh.hidden = true; }, 200); row.focus({ preventScroll: true }); };
    S.kitOpen = open;
    row.addEventListener('click', () => open());
    sh.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) return close();
      const b = e.target.closest('.kit__q button');
      if (b) { const k = b.closest('.kit__q').dataset.q, cur = k === 'postQ' ? postQ() : K[k]; set(() => { K[k] = Math.max(0, cur + +b.dataset.d); }); return; }
      if (e.target.closest('[data-kitbuy]')) {
        const n = count(); S.add(); if (S.rows.some((r) => !(r.w > 0 && r.h > 0))) return close();
        S.cart += n; document.querySelectorAll('[data-cart-n],.product-counter').forEach((c) => { c.textContent = S.cart; });
        S.toast(n ? 'Добавихме паната и комплекта в количката' : 'Добавено в количката'); close();
      }
    });
    sh.addEventListener('change', (e) => {
      const t = e.target;
      if (t.name === 'kit-post') set(() => { K.post = t.value; K.postQ = null; });
      else if (t.name === 'kit-base') set(() => { K.base = t.value; });
      else if (t.matches('[data-cover]')) set(() => { K.cover = t.checked; S.cover = t.checked; });
      else if (t.closest('.kit__q')) { const k = t.closest('.kit__q').dataset.q; set(() => { K[k] = Math.max(0, Math.round(+t.value) || 0); }); }
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sh.hidden) close(); });

    /* связанные товары: у колонн и «Пълдин» кнопка, которая открывает нужный пункт комплекта */
    document.querySelectorAll('.swiper-slide a.product').forEach((a) => {
      const t = a.querySelector('.product__title')?.textContent || '';
      const sec = /колона/i.test(t) ? '#kit-posts' : /Пълдин/.test(t) ? '#kit-base' : null;
      if (!sec || !a.closest('.container')?.querySelector('.title')?.textContent.includes('Свързани')) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'kit-add'; b.textContent = 'Добави към оградата';
      b.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        const card = a.closest('.swiper-slide'), title = card.querySelector('.product__title').textContent, sub = card.querySelector('.product__subtitle')?.textContent || '';
        if (sec === '#kit-posts') { const pick = posts.find((p) => p.c && p.c[3] === title.trim() && p.c[4] === sub.trim().replace(/\*/g, 'x')); if (pick) set(() => { K.post = pick.k; K.postQ = null; }); }
        else { const tag = card.querySelector('.product__tag')?.textContent.trim(); if (base[tag]) set(() => { K.base = tag; }); }
        open(sec);
      });
      a.after(b);
    });

    S.on('price', draw);
    draw();
  };
  window.jQuery ? window.jQuery(() => setTimeout(init, 0)) : addEventListener('load', init);
})();
