"""Достаёт данные из сохранённого ответа браузера.
python3 scripts/live-save.py vendor <file>  : стили, скрипты, шрифты miradex.bg в public/demos/_live
python3 scripts/live-save.py pages <file>   : снятые страницы, JSON {папка: html} -> public/demos/<папка>/live.html
"""
import base64, json, os, re, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "demos") + "/"
R = D + '_live/'
kind, src = sys.argv[1], sys.argv[2]
raw = json.load(open(src, encoding='utf8'))
t = ''.join(x.get('text', '') for x in raw)
t = json.JSONDecoder().raw_decode(t[t.index('"'):])[0]
if kind == 'vendor':
    d = json.loads(t[t.index('VENDOR') + 6:t.rindex('ENDVENDOR')])
    for k, v in d['files'].items():
        assert not v.startswith('ERR'), k
        p = R + k
        os.makedirs(os.path.dirname(p), exist_ok=True)
        if p.endswith('.css'):
            v = re.sub(r",\s*url\(['\"]?[^)'\"]+\.(?:woff|ttf|otf)['\"]?\)\s*format\(['\"]?(?:woff|truetype|opentype)['\"]?\)", '', v)
        open(p, 'w', encoding='utf8').write(v)
        print(len(v), k)
    for n, v in d['fonts'].items():
        st, b = v.split(':', 1)
        assert st == '200', n
        p = R + 'catalog/view/theme/qweb/fonts/' + n + '.woff2'
        open(p, 'wb').write(base64.b64decode(b))
        print(os.path.getsize(p), n)
elif kind == 'pages':
    d = json.loads(t[t.index('PAGES') + 5:t.rindex('ENDPAGES')])
    for name, h in d.items():
        os.makedirs(D + name, exist_ok=True)
        open(D + name + '/live.html', 'w', encoding='utf8').write(h)
        print(len(h), name)
