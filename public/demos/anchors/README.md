# Навигация по якорям

Прилипающая лента разделов с подсветкой текущего.

Посмотреть: https://andrewbekh.github.io/miradex-prototypes/tasks/product/#anchors

## Что взять

* `anchors.css`
* `anchors.js`

## Как работает

* Нужны id у разделов: obshto, razmeri, opisanie, harakteristiki, montazh, mostri, podobni. Список в массиве items.
* Если на странице есть липкая корзина, лента встаёт под неё: высота приходит в CSS переменной --stick.
* Шапка сайта на странице товара перестаёт быть липкой (класс hdr-free), иначе сверху собирается три полосы.

Открыть локально: `../product-card/index.html`, там эта часть стоит на полной странице.
