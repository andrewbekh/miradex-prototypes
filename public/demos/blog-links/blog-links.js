/* Ссылки на блог. Какие статьи показывать, задаётся для модели: первая идёт в баннер.
   В OpenCart это список id статей у товара или категории. */
(function () {
  const S = window.Shop, after = S.$('#montazh'); if (!after) return;
  const B = 'https://miradex.bg/';
  const posts = [
    ['ograda-shora-ili-romb-kakva-e-razlikata-i-kakvo-da-izberete', 'shora-romb', 'Ограда Щора или Ромб: каква е разликата и какво да изберете?'],
    ['zakrivash-profil-ograda-ss-skriti-krepezhni-elementi', 'profil', 'Закриващ профил: ограда със скрити крепежни елементи'],
    ['ograda-mezhdu-ssedi-zasho-e-vazhno-da-izberete-pravilnoto-reshenie', 'sasedi', 'Ограда между съседи: защо е важно да изберете правилното решение']
  ];
  const img = (p) => `<img src="${S.root}blog/${p[1]}.jpg" alt="" loading="lazy">`, at = (p) => `href="${B + p[0]}" target="_blank" rel="noopener"`;
  const sec = document.createElement('section'); sec.className = 'sec bl'; sec.id = 'blog'; after.after(sec);
  const draw = (v) => { sec.innerHTML = v === 'ban' ? `<a class="bl__ban" ${at(posts[0])}>${img(posts[0])}<b>${posts[0][2]}</b><span class="btn">Прочети статията</span></a>` : `<h2>Полезно преди покупка</h2><div class="bl__row">${posts.map((p) => `<a class="bl__c" ${at(p)}>${img(p)}<b>${p[2]}</b><span>Прочети</span></a>`).join('')}</div>`; };
  draw('row');
  sec.addEventListener('view', (e) => draw(e.detail)); // второй вид: 'ban'
})();
