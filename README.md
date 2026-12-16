# Прототипы по задачам miradex.bg

Каждая задача это полный прототип страницы и список изменений в нём. Открывается и на телефоне.

* Список задач: https://andrewbekh.github.io/miradex-prototypes/tasks/
* Код прототипов: [`public/demos`](public/demos), в каждой папке есть README для разработчика
* Задачи, изменения, описания и статусы: `src/data/tasks.ts`
* Анимированные превью: `public/previews`, перезаписать после правок: `node scripts/record-previews.mjs [id]` (нужны Chrome и ffmpeg)
* Проверка: `BASE=<адрес> npm test`

## Запуск

```bash
npm install
npm run dev
```

Сам прототип это обычные HTML, CSS и JS без сборки. Сборка нужна только для страницы со списком. После пуша в `main` сайт публикуется сам.
