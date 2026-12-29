"""Собирает прототип из снятой страницы сайта: public/demos/<папка>/live.html + файлы задачи.
python3 scripts/live-build.py <папка> [файл.css|файл.js ...]
Пишет public/demos/<папка>/index.html. Сама страница не меняется, только подключаются файлы задачи."""
import re, sys
D = 'public/demos/'
name, extra = sys.argv[1], sys.argv[2:]
s = open(D + name + '/live.html', encoding='utf8').read()
s = s.replace('data-video="/image/', 'data-video="https://miradex.bg/image/')
css = '<link rel="stylesheet" href="../_live/proto.css">' + ''.join(f'<link rel="stylesheet" href="{f}">' for f in extra if f.endswith('.css'))
js = ''.join(f'<script src="{f}"></script>' for f in extra if f.endswith('.js'))
i = s.rindex('</head>'); s = s[:i] + css + '\n' + s[i:]
i = s.rindex('</body>'); s = s[:i] + js + '\n' + s[i:]
open(D + name + '/index.html', 'w', encoding='utf8').write(s)
print(name, len(s))
