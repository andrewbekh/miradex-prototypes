/* Ссылки на блог. Какие статьи показывать, задаётся для модели: первая идёт в баннер.
   В OpenCart это список id статей у товара или категории. */
(function () {
  const S = window.Shop, after = S.$('#montazh'); if (!after) return;
  const B = 'https://miradex.bg/';
  const posts = [
    ['ograda-shora-ili-romb-kakva-e-razlikata-i-kakvo-da-izberete', 'RombGrande_Mahon_2.png', 'Ограда Щора или Ромб: каква е разликата и какво да изберете?'],
    ['zakrivash-profil-ograda-ss-skriti-krepezhni-elementi', 'zakrivasht-profil/1.webp', 'Закриващ профил: ограда със скрити крепежни елементи'],
    ['ograda-mezhdu-ssedi-zasho-e-vazhno-da-izberete-pravilnoto-reshenie', 'profile-picture-blog.jpg', 'Ограда между съседи: защо е важно да изберете правилното решение']
  ];
  const img = (p) => `<img src="/demos/_img/catalog/blog/${p[1]}" alt="" loading="lazy">`, at = (p) => `href="${B + p[0]}" target="_blank" rel="noopener"`;
  const sec = document.createElement('section'); sec.className = S.live ? 'section bl' : 'sec bl'; sec.id = 'blog'; after.after(sec);
  const inner = (h) => (S.live ? `<div class="container bl">${h.replace('<h2>', '<h2 class="title title-md">')}</div>` : h);
  const draw = (v) => { sec.innerHTML = inner(`<h2>Полезно преди покупка</h2><div class="bl__row">${posts.map((p) => `<a class="bl__c" ${at(p)}>${img(p)}<b>${p[2]}</b><span>Прочети</span></a>`).join('')}</div>`); };
  draw('row');
})();
