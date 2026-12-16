// Прототипы по задачам miradex.bg. Группа это одна задача: полный прототип и список изменений в нём.
// id изменения совпадает с ключом в public/demos/_show/show.js и с файлом превью public/previews/<id>.mp4
export type Status = 'На согласовании' | 'Утверждено' | 'Доработать';
export type View = 'phone' | 'tablet' | 'desktop';
/** page: папка страницы, на которой стоит изменение. code: папка с кодом для разработчика. view: на каком устройстве открыть. wide: на телефоне этого изменения нет, там страница показана уменьшенной. */
export interface Change { id: string; title: string; text: string; about: string; page: string; code: string; view?: View; wide?: boolean; modes?: [string, string][]; ruler?: boolean; status?: Status }
export interface Group { slug: string; title: string; text: string; open: string; status: Status; changes: Change[] }

const wasNow: [string, string][] = [['was', 'Было'], ['now', 'Стало']];

export const groups: Group[] = [
  { slug: 'product', title: 'Карточка товара', open: 'Карточка целиком', status: 'На согласовании',
    text: 'Страница Sigma, где все изменения работают вместе.',
    changes: [
      { id: 'colors', page: 'product-card', code: 'colors', title: 'Плитки цветов', text: 'Выбор цвета плитками с фактурой, затем покрытие',
        about: 'Сейчас каждый цвет это отдельный товар, и из карточки нельзя перейти к другому. Теперь сначала выбирают цвет, потом покрытие. Фото, название и цена меняются сразу.' },
      { id: 'anchors', page: 'product-card', code: 'anchors', title: 'Навигация по якорям', text: 'Лента разделов, которая прилипает и показывает, где вы',
        about: 'Четыре раздела о товаре всегда под рукой. Описание и характеристики объединены в один. Нажатие ведёт к разделу, а при прокрутке активный раздел меняется сам. Когда разделы о товаре закончились, лента прячется, а над корзиной возвращается шапка сайта. Наверх ведёт стрелка в углу.' },
      { id: 'calculator', page: 'product-card', code: 'calculator', title: 'Калькулятор', text: 'Размеры и комплект прямо в карточке',
        about: 'Один калькулятор рядом с ценой вместо двух. Готовые размеры, до пяти разных размеров в заказе и состав комплекта. Колонны и закрывающие профили добавляются там же и сразу входят в цену.' },
      { id: 'covers', page: 'product-card', code: 'calculator', title: 'Сравнение покрытий', text: 'Цена того же размера в других покрытиях',
        about: 'Видно, сколько стоит этот же размер в каждом покрытии. Нажатие сразу переключает товар.' },
      { id: 'sticky-cart', page: 'product-card', code: 'sticky-cart', title: 'Липкая корзина', text: 'Цена и кнопка сверху, когда основная кнопка ушла с экрана',
        about: 'Купить можно из любого места страницы. Пока видна основная кнопка, вторая спрятана.' },
      { id: 'video', page: 'product-card', code: 'video', title: 'Видео в галерее', text: 'Второй слайд: стоп кадр и кнопка play',
        about: 'Нажатие на миниатюру сразу запускает видео. Если долистать до него, виден стоп кадр и play. YouTube загружается только после нажатия и не замедляет страницу.' },
      { id: 'video-guide', page: 'product-card', code: 'video', title: 'Видео в разделе «Монтаж»', text: 'Две инструкции рядом с PDF руководством',
        about: 'Сейчас видео спрятано за ссылкой на отдельную страницу. Теперь оба ролика стоят прямо в разделе.' },
      { id: 'blog', page: 'product-card', code: 'blog-links', title: 'Ссылки на блог', text: 'Статьи после раздела «Монтаж»', modes: [['row', 'Лента'], ['ban', 'Баннер']],
        about: 'Два вида: лента из трёх статей или баннер одной. Рекомендация: лента. Купить она не мешает и отвечает на вопросы, с которыми человек ушёл бы искать дальше.' },
      { id: 'promo-product', page: 'product-card', code: 'promo-block', title: 'Акция в карточке', text: 'Короткая строка под кнопкой покупки',
        about: 'Одно из трёх мест для блока акций. Здесь он небольшой, чтобы не спорить с кнопкой покупки.' },
    ] },
  { slug: 'hormann', title: 'Карточка ворот Hörmann', open: 'Карточка целиком', status: 'На согласовании',
    text: 'Страница Lyon. Цены и варианты взяты с сайта.',
    changes: [
      { id: 'lyon-color', page: 'color-select', code: 'color-select', title: 'Цвет плитками', text: 'Сам цвет вместо названия в списке',
        about: 'Сейчас цвет выбирают по названию в выпадающем списке. Теперь его видно сразу. Фото по цвету не меняется: таких фото на сайте нет.' },
      { id: 'lyon-ral', page: 'color-select', code: 'color-select', title: 'Свой цвет по RAL', text: 'Плитка «По поръчка» и поле для номера',
        about: 'Нестандартный цвет стоит рядом с остальными. После нажатия появляется поле для номера RAL.' },
      { id: 'lyon-size', page: 'color-select', code: 'color-select', title: 'Модель и размер', text: 'Фото моделей и все размеры на виду',
        about: 'Модель выбирают по фото, размер в одно нажатие. Цена меняется сразу.' },
    ] },
  { slug: 'catalog', title: 'Каталог', open: 'Каталог целиком', status: 'На согласовании',
    text: 'Наполнена модель Sigma: 30 товаров стали 19 карточками.',
    changes: [
      { id: 'cards', page: 'catalog', code: 'catalog-mobile', title: 'Одна карточка на цвет', text: 'Покрытия переключаются внутри карточки',
        about: 'Вместо 30 похожих карточек на трёх страницах получается 19 цветов. Покрытие и цена меняются прямо в карточке.' },
      { id: 'quick', page: 'catalog', code: 'catalog-mobile', title: 'Быстрые фильтры', text: 'Скидка, двусторонние и покрытия в один тап',
        about: 'Самые частые фильтры стоят над товарами и остаются сверху при прокрутке.' },
      { id: 'filters', page: 'catalog', code: 'catalog-mobile', title: 'Все фильтры', text: 'Шторка, где цвет показан плиткой',
        about: 'Кнопка заранее показывает, сколько найдётся. Варианты без результата выключены.' },
      { id: 'play', page: 'catalog', code: 'play-preview', title: 'Play на превью', text: 'Видео открывается поверх каталога',
        about: 'Нажатие на play открывает видео, на саму карточку ведёт в товар. Иконку стоит ставить только там, где есть видео этого товара. Здесь она стоит на нескольких карточках для примера.' },
      { id: 'promo-catalog', page: 'catalog', code: 'promo-block', title: 'Акция в каталоге', text: 'Баннер после четвёртого товара',
        about: 'Рекомендация: ставить блок акций здесь, человек уже выбирает. Где кликают чаще, нужно проверить в Clarity или Analytics.' },
    ] },
  { slug: 'promo', title: 'Акции', open: 'Страница акций целиком', status: 'На согласовании',
    text: 'Отдельная страница и три места, откуда на неё попадают.',
    changes: [
      { id: 'promo-cards', page: 'promo-page', code: 'promo-page', title: 'Карточки со сроком', text: 'Сколько дней осталось до конца акции',
        about: 'Остаток дней считается сам, после срока карточка пропадает. Даты стоят для примера, нужны настоящие.' },
      { id: 'promo-filter', page: 'promo-page', code: 'promo-page', title: 'Товары акции', text: 'Карточка акции фильтрует список под ней',
        about: 'Ниже стоят 17 товаров Sigma, у которых на сайте сейчас скидка 15%. Нажатие на акцию оставляет только её товары.' },
      { id: 'promo-home', page: 'home', code: 'promo-block', title: 'Блок на главной', text: 'Баннер под первым экраном',
        about: 'Первое из трёх мест. Здесь блок видят все, но человек ещё не выбирает.' },
      { id: 'promo-catalog', page: 'catalog', code: 'promo-block', title: 'Блок в каталоге', text: 'Баннер после четвёртого товара',
        about: 'Второе место, его рекомендую: человек уже выбирает. Где кликают чаще, нужно проверить в Clarity или Analytics.' },
      { id: 'promo-product', page: 'product-card', code: 'promo-block', title: 'Блок в карточке товара', text: 'Короткая строка под кнопкой покупки',
        about: 'Третье место. Блок небольшой, чтобы не спорить с кнопкой покупки.' },
    ] },
  { slug: 'menu', title: 'Меню', open: 'Меню целиком', status: 'На согласовании',
    text: 'Слева разделы, справа картинки подразделов.',
    changes: [
      { id: 'menu-phone', page: 'menu', code: 'menu', view: 'phone', title: 'Меню на телефоне', text: 'Разделы и картинки на одном экране',
        about: 'Слева все разделы, справа картинки выбранного. Не нужно ходить по вложенным спискам туда и обратно.' },
      { id: 'menu-desktop', page: 'menu', code: 'menu', view: 'desktop', wide: true, title: 'Каталог на компьютере', text: 'Помещается в экран ноутбука',
        about: 'Сейчас список каталога длиннее экрана. Теперь тот же принцип, что на телефоне: разделы слева, картинки справа.' },
      { id: 'menu-more', page: 'menu', code: 'menu', view: 'tablet', wide: true, title: 'Строка меню не съезжает', text: 'Лишние пункты уходят в «Още»',
        about: 'Сейчас на ширине около 1024 px строка падает вниз. Теперь то, что не поместилось, само уходит в «Още».' },
    ] },
  { slug: 'spacing', title: 'Отступы на сайте', open: 'Открыть страницы', status: 'На согласовании',
    text: 'Одни стандарты отступов на разных страницах. Пока показаны четыре: «Компания», «Видове огради», форма Terra Pro и карточка товара.',
    changes: [
      { id: 'space-company', page: 'company', code: 'company', view: 'desktop', modes: wasNow, ruler: true, title: '«Компания»: текст и инфографика', text: 'Было 10 px, стало 48 px',
        about: 'От текста до инфографики было 10 px, а между её пунктами 64 px, поэтому блок разваливался. Новое правило: расстояние между блоками всегда больше, чем внутри блока. На телефоне стало 32 px.' },
      { id: 'space-fence', page: 'fence-types', code: 'fence-types', view: 'desktop', modes: wasNow, ruler: true, title: '«Видове огради»: текст и пункты', text: 'Было 10 px, стало 48 px',
        about: 'Те же стандарты, что на странице «Компания»: 48 px от текста до пунктов, 40 px между пунктами. На телефоне 16 и 24 px.' },
      { id: 'space-line', page: 'fence-types', code: 'fence-types', view: 'desktop', modes: wasNow, ruler: true, title: '«Видове огради»: разделы', text: 'Заголовок больше не прилипает к линии',
        about: 'Раздел начинался вплотную к линии. Теперь до линии и после неё одинаково, по 48 px. На телефоне по 32 px.' },
      { id: 'space-scheme', page: 'fence-types', code: 'fence-types', view: 'phone', modes: wasNow, title: '«Видове огради»: схема на телефоне', text: 'Схему с размерами теперь видно',
        about: 'Сейчас на телефоне схема не показывается совсем. Теперь она стоит сразу под текстом.' },
      { id: 'space-terra', page: 'form-spacing', code: 'form-spacing', modes: wasNow, ruler: true, title: 'Форма Terra: ряды полей', text: 'Было 0 px, стало 24 px, на телефоне 20 px',
        about: 'Между рядами было 0 px, и подпись второго ряда касалась поля первого. Правка это две строки CSS, она проверена на странице Terra Pro.' },
      { id: 'space-text', page: 'product-card', code: 'text-lines', view: 'phone', modes: wasNow, ruler: true, title: 'Короткие тексты: межстрочный', text: 'Было 24 px, стало 22 px',
        about: 'В баннерах и карточках текст на две или три строки, и 24 px между строками для него много. Теперь 22 px. У длинных текстов остаётся 24 px, так их легче читать.' },
    ] },
];

/** Прежние адреса отдельных задач ведут в группу на нужное изменение */
export const moved: Record<string, string> = {
  'product-card': 'product/', colors: 'product/#colors', anchors: 'product/#anchors', calculator: 'product/#calculator', 'sticky-cart': 'product/#sticky-cart', video: 'product/#video', 'blog-links': 'product/#blog',
  'color-select': 'hormann/', 'catalog-mobile': 'catalog/', 'play-preview': 'catalog/#play', 'promo-block': 'promo/#promo-home', 'promo-page': 'promo/',
  company: 'spacing/#space-company', 'fence-types': 'spacing/#space-fence', 'form-spacing': 'spacing/#space-terra',
};
export const REPO = 'https://github.com/andrewbekh/miradex-prototypes';
