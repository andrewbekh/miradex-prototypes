# Отступы в форме Terra

Между рядами полей было 0 px, стало 20 px на телефоне и 24 px от 768 px.

Посмотреть: https://andrewbekh.github.io/miradex-prototypes/tasks/form-spacing/

## Что взять

* `form-spacing.css`
* `form-spacing.js`

## Как работает

* Вся правка это две первые строки form-spacing.css, классы те же, что на сайте:

```css
.form-calculator__row{row-gap:20px}
@media (min-width:768px){.form-calculator__row{row-gap:24px}}
```
* Проверено на странице Terra Pro на ширине 375 и 1440 px. Класс общий для всех калькуляторов: после вставки посмотрите другие модели.

## Только для показа, на сайт не переносить

* Всё остальное в папке.

Открыть локально: `index.html` двойным кликом, папка `_page` должна лежать рядом.
