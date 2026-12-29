Сверка прототипов с живым miradex.bg (23.12.2026).
1. mkdir -p /tmp/mdx-compare/cmp; python3 recv.py (слушает 127.0.0.1:4499, отдаёт collect.js на GET).
2. Живая страница во встроенном браузере: fetch на localhost там заблокирован, поэтому collect.js в конце шлёт данные формой (POST text/plain). Код можно держать в localStorage.__c на miradex.bg.
3. Прототип: (eval(await (await fetch('http://127.0.0.1:4499/c.js')).text()))('pc-ours-1440'). Для карточки Sigma сначала body.was, иначе включён межстрочный 120%.
4. python3 diff.py pc 1440 и python3 only.py pc 1440.
cap.js: свежий снимок всех страниц и файлов сайта тем же способом.
