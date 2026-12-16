/* Декорации главной. Место под блок акции: [data-slot=promo] */
(function () {
  const S = window.Shop, root = document.createElement('div'); document.body.prepend(root);
  root.innerHTML = S.header() + `<main class="wrap"><div class="home__hero"><img src="${S.root}photos/sigma-red-house.jpg" alt=""><h1>Метални огради и фасадна облицовка</h1></div><div data-slot="promo"></div><div class="home__cats"><a href="../catalog/index.html">Метални огради</a><a href="../catalog/index.html">Фасадна облицовка</a><a href="../catalog/index.html">Врати и портали</a></div></main>` + S.footer();
})();
